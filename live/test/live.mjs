// test de bout en bout : organisateur + 2 joueurs humains (automatiques) + adversaires simulés
const B = process.argv[2] || 'http://127.0.0.1:8788';
const login = async (pseudo, code) => (await fetch(B + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pseudo, code }) })).json();
const sleep = ms => new Promise(r => setTimeout(r, ms));
function client(tok, name, onTour) {
  const ws = new WebSocket(B.replace('http', 'ws') + '/api/ws?token=' + encodeURIComponent(tok));
  const c = { ws, name, lobby: null, tour: null, errs: [], chats: 0 };
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'lobby') c.lobby = m; if (m.t === 'tour') { c.tour = m; onTour && onTour(c, m); } if (m.t === 'err') c.errs.push(m.msg); if (m.t === 'chat') c.chats++; };
  c.send = o => ws.send(JSON.stringify(o));
  c.ready = new Promise(r => ws.onopen = r);
  return c;
}
const autoplay = (c, v) => { const H = v.table && v.table.hand; if (H && H.me) { const me = H.me; const r = Math.random(); const o = r < 0.2 && me.canRaise ? { type: 'raise', amount: me.min } : { type: me.toCall > 0 ? (r < 0.7 ? 'call' : 'fold') : 'check' }; c.send({ t: 'act', tid: v.id, ...o }); } };
const A = await login('VILVOORD', 'admin'), Y = await login('YO', 'club'), J = await login('JR', 'club'), bad = await login('INCONNU', 'club'), bad2 = await login('YO', 'faux');
console.log('logins', A.role, Y.role, J.role, bad.err, bad2.err);
const ca = client(A.token, 'VILVOORD', autoplay), cy = client(Y.token, 'YO', autoplay), cj = client(J.token, 'JR', null);
await Promise.all([ca.ready, cy.ready, cj.ready]); await sleep(300);
ca.send({ t: 'create', data: { name: 'Test auto', startAt: Date.now() + 2500, levelMin: 5, stack: 20000, fillTo: 7, school: true, actSec: 25 } });
await sleep(600);
const t = ca.lobby.tours.find(x => x.name === 'Test auto'); console.log('créé', t.id, t.status, t.levelMin, t.struct.length, 'niveaux');
ca.send({ t: 'reg', tid: t.id }); cy.send({ t: 'reg', tid: t.id }); await sleep(300);
ca.send({ t: 'open', tid: t.id }); cy.send({ t: 'open', tid: t.id }); cj.send({ t: 'open', tid: t.id });
cy.send({ t: 'chat', ch: 't:' + t.id, text: 'Bonne chance !' });
await sleep(4000);
console.log('après départ', ca.tour.status, 'joueurs', ca.tour.players.length, 'table', ca.tour.table && ca.tour.table.seats.filter(Boolean).length);
cj.send({ t: 'reg', tid: t.id }); // inscription tardive
let last = 0;
for (let i = 0; i < 240; i++) { await sleep(1000); const v = ca.tour; if (v.status === 'finished') break; if (i % 15 === 0) console.log('t+' + i, v.status, 'niv', v.level.n, 'mains', v.handCount, 'restants', v.players.filter(p => p.stack > 0).length, 'tables', v.tables.length, 'total', v.players.reduce((s, p) => s + p.stack, 0)); }
// JR joue après inscription tardive
const v = ca.tour; console.log('fin', v.status, 'mains', v.handCount, 'places', JSON.stringify(v.places.map(p => p.place + ':' + p.name)));
console.log('erreurs', ca.errs.slice(0, 5), cy.errs.slice(0, 5), cj.errs.slice(0, 5), 'chats reçus', ca.chats);
const hands = await (await fetch(B + `/api/t/${t.id}/hands?token=` + encodeURIComponent(Y.token))).json();
console.log('mains enregistrées', hands.hands ? hands.hands.length : hands.err);
const ex = await (await fetch(B + `/api/t/${t.id}/export?token=` + encodeURIComponent(Y.token))).text(); console.log('export', ex.length, ex.split('\n')[0]);
process.exit(0);
