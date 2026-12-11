// 12 joueurs humains automatiques : 2 tables, équilibrage, table finale, reconnexion d'un joueur
const B = 'http://127.0.0.1:8788';
const login = async (pseudo, code) => (await fetch(B + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pseudo, code }) })).json();
const sleep = ms => new Promise(r => setTimeout(r, ms));
function client(tok, auto) {
  const c = { tour: null, errs: [] }; c.open = () => new Promise(res => { const ws = new WebSocket(B.replace('http', 'ws') + '/api/ws?token=' + encodeURIComponent(tok)); c.ws = ws; ws.onopen = res;
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'lobby') c.lobby = m; if (m.t === 'err') c.errs.push(m.msg); if (m.t === 'tour') { c.tour = m; const H = m.table && m.table.hand; if (auto && H && H.me) { const me = H.me, r = Math.random(); ws.send(JSON.stringify({ t: 'act', tid: m.id, type: r < 0.15 && me.canRaise ? 'raise' : me.toCall > 0 ? (r < 0.6 ? 'call' : 'fold') : 'check', amount: me.min })); } } }; });
  c.send = o => c.ws.send(JSON.stringify(o)); return c; }
const names = ['VILVOORD', 'YO', 'JR', 'GREG', 'SIM', 'JUJU', 'BASTOSS', 'KAKTUSSE', 'NARUTI', 'PALLIX', 'JOHNY', 'VINCENT'];
const toks = []; for (const n of names) toks.push((await login(n, n === 'VILVOORD' ? 'admin' : 'club')).token);
const C = toks.map(t => client(t, true)); for (const c of C) await c.open(); await sleep(300);
C[0].send({ t: 'create', data: { name: 'Deux tables', startAt: Date.now() + 3000, levelMin: 5, stack: 20000, fillTo: 0 } }); await sleep(800);
const t = C[0].lobby.tours.find(x => x.name === 'Deux tables');
for (const c of C) c.send({ t: 'reg', tid: t.id }); await sleep(500);
for (const c of C) c.send({ t: 'open', tid: t.id });
await sleep(5000);
let v = C[0].tour; console.log('départ', v.status, 'tables', JSON.stringify(v.tables), 'joueurs', v.players.length);
// coupure de connexion d'un joueur puis retour
const k = 3; C[k].ws.close(); await sleep(3000); C[k] = client(toks[k], true); await C[k].open(); C[k].send({ t: 'open', tid: t.id }); await sleep(1500);
console.log('reconnexion', names[k], 'à sa table :', C[k].tour && C[k].tour.me && C[k].tour.me.table, 'siège', C[k].tour && C[k].tour.me && C[k].tour.me.seat, 'absent', C[k].tour && C[k].tour.me && C[k].tour.me.away);
let merged = false;
for (let i = 0; i < 300; i++) { await sleep(1000); v = C[0].tour; if (!merged && v.tables.length === 1 && v.status !== 'finished') { merged = true; console.log('table finale à', v.players.filter(p => p.stack > 0).length, 'joueurs, main', v.handCount); } if (i % 20 === 0) console.log('t+' + i, v.status, JSON.stringify(v.tables), 'restants', v.players.filter(p => p.stack > 0).length, 'total', v.players.reduce((s, p) => s + p.stack, 0)); if (v.status === 'finished') break; }
console.log('fin', v.status, 'mains', v.handCount, JSON.stringify(v.places.map(p => p.place + ':' + p.name)));
console.log('erreurs', [...new Set(C.flatMap(c => c.errs))].slice(0, 5));
process.exit(0);
