/* Étude Viroise (ex-Poker Academy Live) — le site des joueurs : lobby, table en direct, chat, résultats, mains cartes sur table */
(function () {
  'use strict';
  // places des sièges sur le boudin de la table 3D (calculées au rendu de l'image, comme dans l'appli)
  const T3D = { d: [[93.93,47.59],[93.98,51.27],[93.69,54.96],[93.07,58.63],[92.1,62.25],[90.8,65.79],[89.16,69.22],[87.2,72.51],[84.93,75.64],[82.37,78.56],[79.53,81.26],[76.43,83.71],[73.11,85.89],[69.58,87.76],[65.88,89.33],[62.03,90.56],[58.08,91.45],[54.06,91.99],[50,92.17],[45.94,91.99],[41.92,91.45],[37.97,90.56],[34.12,89.33],[30.42,87.76],[26.89,85.89],[23.57,83.71],[20.47,81.26],[17.63,78.56],[15.07,75.64],[12.8,72.51],[10.84,69.22],[9.2,65.79],[7.9,62.25],[6.93,58.63],[6.31,54.96],[6.02,51.27],[6.07,47.59],[6.46,43.94],[7.17,40.36],[8.19,36.87],[9.51,33.49],[11.13,30.24],[13.02,27.16],[15.16,24.25],[17.54,21.53],[20.15,19.02],[22.95,16.74],[25.93,14.7],[29.07,12.91],[32.35,11.37],[35.74,10.11],[39.23,9.11],[42.78,8.4],[46.38,7.97],[50,7.83],[53.62,7.97],[57.22,8.4],[60.77,9.11],[64.26,10.11],[67.65,11.37],[70.93,12.91],[74.07,14.7],[77.05,16.74],[79.85,19.02],[82.46,21.53],[84.84,24.25],[86.98,27.16],[88.87,30.24],[90.49,33.49],[91.81,36.87],[92.83,40.36],[93.54,43.94]], m: [[89.97,48.03],[89.99,51.59],[89.7,55.14],[89.1,58.67],[88.19,62.15],[86.98,65.55],[85.48,68.83],[83.68,71.98],[81.6,74.97],[79.27,77.76],[76.68,80.33],[73.87,82.66],[70.86,84.73],[67.67,86.51],[64.32,88],[60.85,89.17],[57.29,90.01],[53.66,90.52],[50,90.69],[46.34,90.52],[42.71,90.01],[39.15,89.17],[35.68,88],[32.33,86.51],[29.14,84.73],[26.13,82.66],[23.32,80.33],[20.73,77.76],[18.4,74.97],[16.32,71.98],[14.52,68.83],[13.02,65.55],[11.81,62.15],[10.9,58.67],[10.3,55.14],[10.01,51.59],[10.03,48.03],[10.35,44.51],[10.96,41.04],[11.87,37.65],[13.05,34.37],[14.5,31.22],[16.2,28.21],[18.14,25.37],[20.3,22.72],[22.67,20.27],[25.22,18.04],[27.95,16.04],[30.82,14.29],[33.82,12.78],[36.92,11.54],[40.12,10.57],[43.37,9.87],[46.68,9.45],[50,9.31],[53.32,9.45],[56.63,9.87],[59.88,10.57],[63.08,11.54],[66.18,12.78],[69.18,14.29],[72.05,16.04],[74.78,18.04],[77.33,20.27],[79.7,22.72],[81.86,25.37],[83.8,28.21],[85.5,31.22],[86.95,34.37],[88.13,37.65],[89.04,41.04],[89.65,44.51]] };
  const $app = document.getElementById('app');
  const S = { token: null, pseudo: null, role: null, ws: null, wsOk: false, lobby: null, tour: null, chat: {}, unread: {}, skew: 0, chatOpen: false, chatTab: 'table', tab: 'table', replay: null, roster: [], raiseTo: 0, lastTurnKey: '', notified: {}, err: '', view: '' };
  try { const a = JSON.parse(localStorage.getItem('paLive') || '{}'); S.token = a.token || null; S.pseudo = a.pseudo || null; S.role = a.role || null; } catch (e) {}
  const now = () => Date.now() + S.skew;
  // réglages du joueur (gardés sur l'appareil)
  const PDEF = { unit: 'both', deck: '2', theme: 'vert', sound: 'on', tv: 'on', yo: 'on', pre: [2, 2.5, 3], rer: [2.5, 3], post: [33, 50, 66, 100] };
  let P = PDEF; try { P = Object.assign({}, PDEF, JSON.parse(localStorage.getItem('paLiveSet') || '{}')); } catch (e) {}
  function saveP() { try { localStorage.setItem('paLiveSet', JSON.stringify(P)); } catch (e) {} }
  if (!P.u2) { if (P.unit === 'bb') P.unit = 'both'; P.u2 = 1; saveP(); } // une fois : les jetons s'affichent aussi à côté des BB
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Math.round(n).toLocaleString('fr-FR');
  const bbs = (x, bb) => bb ? (Math.round(x / bb * 10) / 10).toString().replace('.', ',') + ' BB' : '';
  const pad = n => (n < 10 ? '0' : '') + n;
  const amt = (x, bb) => P.unit === 'chips' || !bb ? fmt(x) : bbs(x, bb);
  const amt2 = (x, bb) => P.unit === 'chips' ? bbs(x, bb) : fmt(x);
  const both = (x, bb) => P.unit === 'both' && bb ? `${bbs(x, bb)} <small class="lv-ch">${fmt(x)}</small>` : amt(x, bb); // BB et jetons ensemble
  const hhmm = t => { const d = new Date(t); return pad(d.getHours()) + 'h' + pad(d.getMinutes()); };
  const dayTxt = t => new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const clock = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
  const SUIT = { c: ['♣', 0], d: ['♦', 1], h: ['♥', 1], s: ['♠', 0] };
  const RK = r => r === 'T' ? '10' : r;
  const col = c => P.deck === '4' ? { c: ' green', d: ' blue', h: ' red', s: '' }[c[1]] : (SUIT[c[1]][1] ? ' red' : '');
  function card(c, cls) { if (!c || c === '??') return `<div class="${cls} back"></div>`; const s = SUIT[c[1]]; return `<div class="${cls}${col(c)}"><span class="r">${RK(c[0])}</span><span class="s">${s[0]}</span></div>`; }
  const cardS = c => { if (!c || c === '??') return '<div class="pcs back"></div>'; const s = SUIT[c[1]]; return `<div class="pcs${col(c)}"><span>${RK(c[0])}</span><span>${s[0]}</span></div>`; };
  // jetons du club VIPoker : valeur faciale, une pile = le montant exact (le plus gros jeton en bas)
  const CHIPC = [[100000, '#e9e3d0', '#8a836e', '100K', '#2a2416'], [25000, '#1d8a46', '#0c3d1f', '25K'], [5000, '#c0262b', '#5a0e10', '5K'], [1000, '#d9a400', '#6b5000', '1K'], [500, '#7b3fbf', '#3a1a60', '500'], [100, '#26262c', '#050507', '100'], [25, '#e9e9ee', '#8a8a93', '25', '#222']];
  function chips(x, bb, max, per) {
    let r = Math.round(x); const L = []; CHIPC.forEach(c => { while (r >= c[0] && L.length < 30) { L.push(c); r -= c[0]; } }); if (!L.length) L.push(CHIPC[CHIPC.length - 1]);
    const P = [], n = Math.min(L.length, max * 2);
    for (let i = 0; i < n; i += per * 2) { const pile = L.slice(i, i + per * 2); P.push('<span class="cpile" style="height:' + (14 + pile.length * 3.4) + 'px">' + pile.map((c, k) => `<i style="--i:${k};--k:${c[1]};--e:${c[2]}"${k === pile.length - 1 ? ` data-v="${c[3]}"` + (c[4] ? ` class="lt"` : '') : ''}></i>`).join('') + '</span>'); }
    return '<span class="cpiles">' + P.join('') + '</span>';
  }
  // équité réelle (cartes retournées au tapis), board complété au hasard
  const RCH = '23456789TJQKA', SCH = 'cdhs', cid = c => RCH.indexOf(c[0]) * 4 + SCH.indexOf(c[1]);
  function ev7(cards) {
    const rk = c => c >> 2, su = c => c & 3, cnt = new Array(13).fill(0), suits = [[], [], [], []]; let mask = 0, i;
    for (i = 0; i < cards.length; i++) { const r = rk(cards[i]); cnt[r]++; suits[su(cards[i])].push(r); mask |= 1 << r; }
    const sh = m => { for (let h = 12; h >= 4; h--) if (((m >> (h - 4)) & 31) === 31) return h; if ((m & 0x100F) === 0x100F) return 3; return -1; };
    for (i = 0; i < 4; i++) if (suits[i].length >= 5) { let fm = 0; suits[i].forEach(r => { fm |= 1 << r; }); const st = sh(fm); if (st >= 0) return 8e10 + st; const f = suits[i].slice().sort((a, b) => b - a); return 5e10 + f[0] * 28561 + f[1] * 2197 + f[2] * 169 + f[3] * 13 + f[4]; }
    let q = -1; const t = [], p = [];
    for (i = 12; i >= 0; i--) { if (cnt[i] === 4) q = i; else if (cnt[i] === 3) t.push(i); else if (cnt[i] === 2) p.push(i); }
    const rest = (ex, n) => { const o = []; for (let x = 12; x >= 0 && o.length < n; x--) if (cnt[x] > 0 && ex.indexOf(x) < 0) o.push(x); return o; };
    if (q >= 0) return 7e10 + q * 13 + rest([q], 1)[0];
    if (t.length && (t.length > 1 || p.length)) return 6e10 + t[0] * 13 + (t.length > 1 ? Math.max(t[1], p[0] === undefined ? -1 : p[0]) : p[0]);
    const st = sh(mask); if (st >= 0) return 4e10 + st;
    if (t.length) { const k = rest([t[0]], 2); return 3e10 + t[0] * 169 + k[0] * 13 + k[1]; }
    if (p.length >= 2) return 2e10 + p[0] * 169 + p[1] * 13 + rest([p[0], p[1]], 1)[0];
    if (p.length) { const k = rest([p[0]], 3); return 1e10 + p[0] * 2197 + k[0] * 169 + k[1] * 13 + k[2]; }
    const h = rest([], 5); return h[0] * 28561 + h[1] * 2197 + h[2] * 169 + h[3] * 13 + h[4];
  }
  function equities(holes, board, iters) {
    const used = new Set(), H = holes.map(h => h.map(cid)), B = board.map(cid); H.forEach(h => h.forEach(c => used.add(c))); B.forEach(c => used.add(c));
    const pool = []; for (let c = 0; c < 52; c++) if (!used.has(c)) pool.push(c);
    const win = H.map(() => 0), need = 5 - B.length; if (need === 0) iters = 1;
    let seed = 987654; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let it = 0; it < iters; it++) { const pl = pool.slice(), b = B.slice(); let n = pl.length; for (let k = 0; k < need; k++) { const j = Math.floor(rnd() * n); b.push(pl[j]); pl[j] = pl[n - 1]; n--; } const sc = H.map(h => ev7(h.concat(b))), best = Math.max(...sc), w = sc.filter(v => v === best).length; sc.forEach((v, i) => { if (v === best) win[i] += 1 / w; }); }
    return win.map(x => x / iters);
  }
  // le tapis en mode télé : on déroule le board carte par carte, chances en direct, projecteurs
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tvState(H) {
    if (!H || !H.done || H.runFrom === undefined || P.tv === 'off' || RM()) return null;
    const live = H.order.filter(s => !H.folded[s] && H.hole[s] && H.hole[s][0] !== '??');
    if (live.length < 2) return null;
    if (!S.tv || S.tv.no !== H.no) {
      const vis0 = [0, 3, 4, 5][H.runFrom] || 0, steps = [];
      for (let v = vis0 === 0 ? 3 : vis0 + 1; v <= 5; v++) steps.push(v);
      S.tv = { no: H.no, vis: vis0, step: -1, steps, live, eq: {}, end: false };
      const T0 = 1500, plan = [];
      steps.forEach((v, i) => plan.push([T0 + i * 1900 + (v === 5 ? 500 : 0), () => { S.tv.vis = v; S.tv.slow = v === 5; S.anim && S.anim.sounds.push('card'); }]));
      plan.push([T0 + steps.length * 1900 + 2300, () => { S.tv.end = true; }]);
      plan.forEach(([t, f]) => setTimeout(() => { if (!S.tv || S.tv.no !== H.no) return; f(); render(); }, t));
    }
    if (S.tv.end) return null;
    const k = S.tv.vis; if (!S.tv.eq[k]) { const e = equities(S.tv.live.map(s => H.hole[s]), H.board.slice(0, k), k >= 5 ? 1 : k === 4 ? 46 * 2 : 1800); S.tv.eq[k] = {}; S.tv.live.forEach((s, i) => { S.tv.eq[k][s] = Math.round(e[i] * 100); }); }
    return S.tv;
  }

  function save() { try { localStorage.setItem('paLive', JSON.stringify({ token: S.token, pseudo: S.pseudo, role: S.role })); } catch (e) {} }
  function route() { const h = location.hash.replace(/^#\/?/, ''); const p = h.split('/'); return { name: p[0] || 'lobby', id: p[1] || null, sub: p[2] || null }; }
  function go(h) { if (location.hash !== h) location.hash = h; else render(); }

  /* ---------- connexion en direct ---------- */
  let retry = 0, pingT = null;
  function connect() {
    if (!S.token) return;
    try { if (S.ws) S.ws.close(); } catch (e) {}
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${location.host}/api/ws?token=${encodeURIComponent(S.token)}`); S.ws = ws;
    ws.onopen = () => { S.wsOk = true; retry = 0; if (S.lost) { S.lost = false; toast('Connexion rétablie ✓'); } const r = route(); if (r.name === 't' && r.id) send({ t: 'open', tid: r.id }); clearInterval(pingT); pingT = setInterval(() => send({ t: 'ping' }), 25000); render(); };
    ws.onmessage = e => onMsg(JSON.parse(e.data));
    ws.onclose = ev => { if (S.wsOk) S.lost = true; S.wsOk = false; clearInterval(pingT); if (ev.code === 1008 || ev.code === 4001) { logout(); return; } setTimeout(connect, Math.min(8000, 500 * Math.pow(2, retry++))); render(); };
    ws.onerror = () => {};
  }
  function send(o) { if (S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify(o)); }
  function onMsg(m) {
    if (m.t === 'pong') return;
    if (m.t === 'err') { toast(m.msg); return; }
    if (m.t === 'lobby') { S.ev = null; S.lobby = m; S.skew = m.now - Date.now(); S.roster = m.roster; S.role = m.role; checkReminders(); if (route().name !== 't') render(); else renderTop(); return; }
    if (m.t === 'yohand') { if (P.yo !== 'off' && S.tour && m.tid === S.tour.id) needYo(() => { try { const R = window.PA_YO_LIVE.analyzeHand(m.rec), notes = []; m.rec.actions.forEach((a, i) => { if (a.seat === m.me && R.notes[i]) R.notes[i].forEach(n => { if (n.tag !== 'auto') notes.push(n); }); }); const me = m.rec.players.find(q => q.seat === m.me); S.yoTip = { no: m.rec.no, notes, cards: me ? me.cards : [], code: me ? window.PA_YO_LIVE.handCode(me.cards) : '', pos: me ? me.pos : '' }; if (route().name === 't') render(); } catch (e) {} }); return; }
    if (m.t === 'tour') { const prev = S.tour; S.tour = m; S.skew = m.now - Date.now(); onTour(prev, m); if (route().name === 't') render(); return; }
    if (m.t === 'pins') { S.pins = m.list; S.pinsAsked = 0; if (route().name === 'club') render(); return; }
    if (m.t === 'archives') { S.archives = m.list; if (route().name === 'archives') render(); return; }
    if (m.t === 'chatlog') { S.chat[m.ch] = m.msgs; renderChat(); return; }
    if (m.t === 'chat') { (S.chat[m.ch] = S.chat[m.ch] || []).push(m.msg); if (!S.chatOpen || chatChannel() !== m.ch) { if (m.msg.who !== S.pseudo) S.unread[m.ch] = (S.unread[m.ch] || 0) + 1; } renderChat(); renderBadges(); return; }
  }
  function logout() { S.token = null; S.pseudo = null; S.role = null; save(); try { S.ws && S.ws.close(); } catch (e) {} render(); }

  /* ---------- son et vibration quand c'est à toi ---------- */
  let actx = null;
  function ding() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.35); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.4); } catch (e) {} try { navigator.vibrate && navigator.vibrate(120); } catch (e) {} }
  function onTour(prev, v) {
    const H = v.table && v.table.hand, me = v.table && v.table.mySeat;
    const key = H && H.me ? H.no + ':' + H.street + ':' + H.actions.length : '';
    if (key && key !== S.lastTurnKey) { S.lastTurnKey = key; S.raiseTo = 0; S.slider = false; ding(); if (document.hidden) notify('À toi de parler', v.name); S.scrollTurn = true; }
  }
  function notify(title, body) { try { if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body, icon: 'icon-192.png' }); } catch (e) {} }
  // rappel 15 minutes avant (si la page est ouverte) + fichier agenda
  function checkReminders() {
    const L = S.lobby; if (!L) return;
    L.tours.forEach(t => { if (t.status === 'announced' && t.reg.includes(S.pseudo)) { const left = t.startAt - now(); if (left > 0 && left <= 15 * 60e3 && !S.notified[t.id]) { S.notified[t.id] = 1; notify('Le tournoi commence bientôt', `${t.name} à ${hhmm(t.startAt)}`); toast(`${t.name} commence dans ${Math.ceil(left / 60e3)} min`); } } });
  }
  setInterval(() => { checkReminders(); tickClocks(); }, 1000);

  /* ---------- petites aides d'affichage ---------- */
  let toastT = null;
  function toast(t) { let el = document.getElementById('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); } el.textContent = t; el.className = 'show'; clearTimeout(toastT); toastT = setTimeout(() => { el.className = ''; }, 3500); }
  const narrow = () => (window.innerWidth || 1000) < 700;
  // sièges répartis à distance égale le long du boudin (et pas à angle égal) : plus d'air entre les joueurs
  const ARC = {};
  function arcOf(key) { if (ARC[key]) return ARC[key]; const L = T3D[key], c = [0]; for (let i = 1; i <= 72; i++) { const p = L[(i - 1) % 72], q = L[i % 72]; c.push(c[i - 1] + Math.hypot(q[0] - p[0], (q[1] - p[1]) * (key === 'm' ? 1.22 : 1 / 1.45))); } return (ARC[key] = c); }
  function seatXYa(k, nar) { const key = nar ? 'm' : 'd', L = T3D[key], c = arcOf(key), tot = c[72], start = c[18], target = ((start + k / 9 * tot) % tot + tot) % tot; let i = 0; while (i < 71 && c[i + 1] < target) i++; const f = (target - c[i]) / ((c[i + 1] - c[i]) || 1), p = L[i % 72], q = L[(i + 1) % 72]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }
  function seatXY(k, nar) { if (nar) { const [x, y] = seatXYa(k, nar); return [50 + (x - 50) * 0.86, y]; } return seatXYo(k, nar); } // téléphone : sièges un peu rentrés pour une table plus large
  function seatXYo(k, nar) { const a = (90 + k * 40) * Math.PI / 180, L = T3D[nar ? 'm' : 'd'], t = (((a / (2 * Math.PI)) % 1) + 1) % 1 * 72, i = Math.floor(t), f = t - i, p = L[i % 72], q = L[(i + 1) % 72]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }
  function betXY(k, nar) { const [x, y] = seatXY(k, nar); return [50 + (x - 50) * 0.56, 47 + (y - 47) * 0.5]; }
  const statusTxt = { announced: 'Annoncé', running: 'En cours', paused: 'En pause', finished: 'Terminé', cancelled: 'Annulé' };

  /* ---------- écrans ---------- */
  function render() {
    if (!S.token) return renderLogin();
    const r = route();
    // garde ce que tu es en train d'écrire dans le chat
    const fi = document.activeElement && document.activeElement.closest && document.activeElement.closest('.lv-send') ? { ch: document.activeElement.closest('.lv-send').dataset.ch, v: document.activeElement.value } : null;
    const ae = document.activeElement, rzKeep = ae && ae.id === 'rzi' ? { v: ae.value, a: ae.selectionStart, b: ae.selectionEnd } : null;
    const drafts = {}; document.querySelectorAll('.lv-send').forEach(f => { const i = f.querySelector('input'); if (i && i.value) drafts[f.dataset.ch] = i.value; });
    let body = '';
    if (r.name === 't' && r.id && r.sub === 'mains') body = viewReplay(r.id);
    else if (r.name === 't' && r.id && r.sub === 'yo') body = viewYo(r.id);
    else if (r.name === 't' && r.id) body = viewTour(r.id);
    else if (r.name === 'classement') body = viewClassement();
    else if (r.name === 'new' || r.name === 'edit') body = viewForm(r.name === 'edit' ? r.id : null);
    else if (r.name === 'club') body = viewRoster();
    else if (r.name === 'archives') body = viewArchives();
    else body = viewLobby();
    $app.innerHTML = `${!S.wsOk && (S.lost || retry > 1) ? '<div class="lv-conn">📡 Connexion perdue… reconnexion en cours</div>' : ''}<div class="lv-top" id="lvTop">${topBar()}</div><main class="lv-main ${r.name === 't' && !r.sub ? 'lv-game' : ''}">${body}</main>${chatDrawer()}`;
    afterRender();
    if (rzKeep) { const r2 = document.getElementById('rzi'); if (r2) { r2.value = rzKeep.v; r2.focus(); try { r2.setSelectionRange(rzKeep.a, rzKeep.b); } catch (e) {} } }
    document.querySelectorAll('.lv-send').forEach(f => { const i = f.querySelector('input'); if (i && drafts[f.dataset.ch]) i.value = drafts[f.dataset.ch]; if (fi && f.dataset.ch === fi.ch && i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {} } });
  }
  function topBar() {
    const r = route();
    return `<a class="lv-logo" href="#/">♠ <b>Étude Viroise</b> <span>en ligne · VIPoker</span></a><span class="lv-who">${S.wsOk ? '<i class="dot on"></i>' : '<i class="dot"></i>'}${esc(S.pseudo || '')}${S.role === 'admin' ? ' · orga' : ''}</span>${r.name !== 'lobby' ? '<a class="lv-back" href="#/">‹ Lobby</a>' : '<button class="lv-back" data-a="logout" title="Changer de joueur">Changer</button>'}`;
  }
  function renderTop() { const el = document.getElementById('lvTop'); if (el) el.innerHTML = topBar(); }

  function renderLogin() {
    $app.innerHTML = `<main class="lv-main lv-login"><div class="card stack"><img class="lv-club" src="img/club-logo.webp" alt="VIPoker Vire Normandie"><div class="lv-logo big">♠ <b>Étude Viroise</b> <span>le tournoi en ligne du club</span></div>
      <p class="muted">Le tournoi en ligne des membres du club, sur PC, Android et iPhone.</p>
      <label class="stack"><b>Ton pseudo</b><select id="lgP"><option value="">Choisis ton pseudo…</option></select></label>
      <label class="stack"><b>Code d’accès</b><input id="lgC" type="password" autocomplete="current-password" placeholder="Donné par l’organisateur"></label>
      <label class="stack"><b>Ton code perso</b><input id="lgK" type="password" inputmode="numeric" autocomplete="off" placeholder="4 chiffres ou plus, choisi la 1re fois"></label>
      <button class="btn gold block" data-a="login">Entrer</button><div class="small" id="lgE" style="color:#ff8a8f">${esc(S.err)}</div></div></main>`;
    fetch('/api/roster', { cache: 'no-store' }).then(r => r.json()).then(j => {
      const sel = document.getElementById('lgP'), er = document.getElementById('lgE'); if (!sel) return;
      (j.roster || []).forEach(p => { const o = document.createElement('option'); o.value = p; o.textContent = p; if (p === S.pseudo) o.selected = true; sel.appendChild(o); });
      if (j.err) er.textContent = j.err; else if (!j.codes) er.textContent = 'Les codes d’accès ne sont pas encore réglés dans Cloudflare.'; else if (!(j.roster || []).length) er.textContent = 'La liste des joueurs est vide.';
    }).catch(() => { const er = document.getElementById('lgE'); if (er) er.textContent = 'Impossible de joindre le croupier. Vérifie ta connexion puis recharge la page.'; });
  }
  async function doLogin() {
    const p = document.getElementById('lgP').value, c = document.getElementById('lgC').value, k = (document.getElementById('lgK') || {}).value || '';
    const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pseudo: p, code: c, pin: k }) }).then(x => x.json()).catch(() => ({ err: 'Pas de connexion.' }));
    if (r.err) { S.err = r.err; renderLogin(); const keep = (id, v) => { const i = document.getElementById(id); if (i) i.value = v; }; keep('lgC', c); keep('lgK', r.needPin ? '' : k); const f = document.getElementById(r.needPin ? 'lgK' : 'lgC'); if (f) f.focus(); setTimeout(() => { const sel = document.getElementById('lgP'); if (sel && p) sel.value = p; }, 400); return; }
    S.err = ''; S.token = r.token; S.pseudo = r.pseudo; S.role = r.role; save(); connect(); render();
  }

  function viewLobby() {
    const L = S.lobby; if (!L) return '<div class="card">Connexion…</div>';
    const admin = S.role === 'admin';
    const act = L.tours.filter(t => t.status !== 'cancelled' && t.status !== 'finished'), old = L.tours.filter(t => t.status === 'finished' || t.status === 'cancelled');
    let h = `<div class="row lv-between" style="align-items:center"><h1>Étude Viroise</h1><a class="btn" href="#/classement">🏆 Classement Étude Viroise</a></div>`;
    if (admin) h += `<div class="row lv-gap"><a class="btn gold" href="#/new">+ Créer un tournoi</a><a class="btn" href="#/club">Joueurs du club</a></div>`;
    h += act.length ? act.map(tourCard).join('') : '<div class="card muted">Aucun tournoi annoncé pour l’instant.</div>';
    if (old.length) h += `<div class="row lv-between" style="align-items:center"><h2>Tournois passés</h2><a class="btn" href="#/archives">📚 Archives de la saison${L.nPast ? ' (' + L.nPast + ')' : ''}</a></div>` + old.slice(0, 5).map(tourCard).join('');
    h += `<h2>Chat du club</h2><div class="card lv-chatbox" data-ch="lobby">${chatBody('lobby')}</div>`;
    return h;
  }
  function tourCard(t) {
    const mine = t.reg.includes(S.pseudo), left = t.startAt - now(), admin = S.role === 'admin';
    let st = '';
    if (t.status === 'announced') st = `<span class="lv-badge2 soon">⏳ <span class="lv-cd" data-cd="${t.startAt}">${left > 0 ? 'dans ' + clock(left) : 'démarre…'}</span></span>`;
    else if (t.status === 'running' || t.status === 'paused') st = `<span class="lv-badge2 live">● ${statusTxt[t.status]} · niv. ${t.level}</span>`;
    else st = `<span class="lv-badge2 done">${statusTxt[t.status]}${t.winner ? ' · 🏆 ' + esc(t.winner) : ''}</span>`;
    // un seul bouton principal, le reste dans « … »
    let main = '', more = [];
    if (t.status === 'announced') { main = mine ? `<button class="btn lv-cta" data-a="unreg" data-t="${t.id}">✓ Inscrit · se désinscrire</button>` : `<button class="btn gold lv-cta" data-a="reg" data-t="${t.id}">S’inscrire</button>`; more.push(`<a href="#/t/${t.id}">Salle d’attente</a>`, `<a href="/api/t/${t.id}/ics?token=${encodeURIComponent(S.token)}">📅 Ajouter à l’agenda</a>`); }
    if (t.status === 'running' || t.status === 'paused') { main = `<a class="btn gold lv-cta" href="#/t/${t.id}">${mine ? 'Rejoindre ma table' : 'Regarder'}</a>`; if (!mine && t.lateOpen) more.push(`<button data-a="reg" data-t="${t.id}">S’inscrire en retard</button>`); }
    if (t.status === 'finished') { main = `<a class="btn gold lv-cta" href="#/t/${t.id}/yo">Analyse de Yo</a>`; more.push(`<a href="#/t/${t.id}">Classement</a>`, `<a href="#/t/${t.id}/mains">Mains cartes sur table</a>`); }
    if (admin && t.status === 'announced') more.push(`<a href="#/edit/${t.id}">Modifier</a>`, `<button data-a="startnow" data-t="${t.id}">Lancer maintenant</button>`, `<button data-a="cancel" data-t="${t.id}">Annuler le tournoi</button>`);
    if (admin && (t.status === 'finished' || t.status === 'cancelled')) more.push(`<button data-a="delete" data-t="${t.id}">Supprimer</button>`);
    const lv = t.struct && t.struct[0] ? `${fmt(t.struct[0][0])}/${fmt(t.struct[0][1])}` : '';
    const chipsL = [`${fmt(t.stack)} jetons`, `${t.levelMin} min`, `départ ${lv}`, `tardive ${t.lateLevels} niv.`].concat(t.school ? ['mode école'] : []).concat(t.fillTo ? [`🤖 jusqu’à ${t.fillTo}`] : []);
    return `<div class="card stack lv-tour"><div class="row lv-between"><div><b class="lv-tname">${esc(t.name)}</b><div class="small">${dayTxt(t.startAt)} à ${hhmm(t.startAt)}</div></div>${st}</div>
      <div class="lv-pills">${chipsL.map(c => `<span>${esc(c)}</span>`).join('')}</div>
      <div class="small"><b>${t.reg.length} inscrit${t.reg.length > 1 ? 's' : ''}</b>${t.reg.length ? ' : ' + t.reg.map(esc).join(', ') : ''}</div>
      <div class="row lv-gap lv-actrow">${main || ''}${more.length ? `<details class="lv-more"><summary aria-label="Plus d’actions">…</summary><div class="lv-menu">${more.join('')}</div></details>` : ''}</div></div>`;
  }

  function viewForm(id) {
    if (S.role !== 'admin') return '<div class="card">Réservé à l’organisateur.</div>';
    const t = id && S.lobby ? S.lobby.tours.find(x => x.id === id) : null;
    const d0 = new Date(t ? t.startAt : Date.now() + 6 * 3600e3); d0.setSeconds(0, 0); if (!t) d0.setMinutes(0);
    const dIn = `${d0.getFullYear()}-${pad(d0.getMonth() + 1)}-${pad(d0.getDate())}`, tIn = `${pad(d0.getHours())}:${pad(d0.getMinutes())}`;
    const struct = (t ? t.struct : WED).map(x => x[2] ? `${x[0]}/${x[1]}/${x[2]}` : `${x[0]}/${x[1]}`).join('\n');
    const v = t || { name: 'Étude Viroise', levelMin: 7, stack: 20000, pauseEvery: 10, pauseMin: 5, lateLevels: 3, fillTo: 0, school: false, actSec: 25 };
    return `<h1>${t ? 'Modifier le tournoi' : 'Créer un tournoi'}</h1><div class="card stack lv-form">
      <label><b>Nom</b><input id="fN" value="${esc(v.name)}"></label>
      <div class="row lv-gap"><label><b>Date</b><input id="fD" type="date" value="${dIn}"></label><label><b>Heure</b><input id="fH" type="time" value="${tIn}"></label></div>
      <label><b>Durée des niveaux</b> <span class="small muted">les blindes montent toutes les…</span><div class="seg" id="fL">${[3, 5, 7, 10].map(m => `<button class="${v.levelMin === m ? 'on' : ''}" data-a="pick" data-f="fLm" data-v="${m}">${m} min</button>`).join('')}</div><span class="row lv-gap" style="align-items:center">ou <input id="fLm" type="number" min="1" max="60" value="${v.levelMin}"> minutes</span></label>
      <label><b>Jetons de départ</b><div class="seg" id="fSs">${[10000, 20000, 30000, 50000].map(m => `<button class="${v.stack === m ? 'on' : ''}" data-a="pick" data-f="fS" data-v="${m}">${fmt(m)}</button>`).join('')}</div><span class="row lv-gap" style="align-items:center">ou <input id="fS" type="number" min="500" step="500" value="${v.stack}"> jetons</span></label>
      <label><b>Structure</b> <span class="small muted">une ligne par niveau : petite / grosse blinde (ajoute /ante si besoin) — blindes du mercredi, sans ante</span><textarea id="fT" rows="8">${esc(struct)}</textarea></label>
      <div class="row lv-gap"><label><b>Pause tous les</b><input id="fPE" type="number" value="${v.pauseEvery}"> niveaux</label><label><b>Durée de la pause</b><input id="fPM" type="number" value="${v.pauseMin}"> min</label></div>
      <div class="row lv-gap"><label><b>Inscription tardive</b><input id="fLL" type="number" value="${v.lateLevels}"> niveaux</label><label><b>Temps pour parler</b><input id="fA" type="number" value="${v.actSec}"> s (+ 60 s de réserve)</label></div>
      <label><b>Compléter avec des adversaires simulés jusqu’à</b><input id="fF" type="number" min="0" max="9" value="${v.fillTo}"> joueurs (0 = jamais)</label>
      <label class="row lv-gap"><input id="fRk" type="checkbox" ${v.ranked !== false ? 'checked' : ''}> <span><b>Compte au classement Étude Viroise</b> : points de place + podium 5 / 3 / 1, comme le championnat du club, sans prime (décoche pour un tournoi d’essai)</span></label>
      <label class="row lv-gap"><input id="fE" type="checkbox" ${v.school ? 'checked' : ''}> <span><b>Mode école</b> : les cartes de tout le monde sont montrées après chaque main</span></label>
      <button class="btn gold block" data-a="saveTour" data-t="${t ? t.id : ''}">${t ? 'Enregistrer' : 'Annoncer le tournoi'}</button></div>`;
  }
  function saveTour(id) {
    const g = x => document.getElementById(x).value;
    const [y, mo, da] = g('fD').split('-').map(Number), [hh, mi] = g('fH').split(':').map(Number);
    const data = { name: g('fN'), startAt: new Date(y, mo - 1, da, hh, mi).getTime(), levelMin: +g('fLm') || 7, stack: +g('fS'), struct: g('fT'), pauseEvery: +g('fPE'), pauseMin: +g('fPM'), lateLevels: +g('fLL'), actSec: +g('fA'), fillTo: +g('fF'), school: document.getElementById('fE').checked, ranked: document.getElementById('fRk').checked };
    send(id ? { t: 'edit', tid: id, data } : { t: 'create', data }); toast(id ? 'Tournoi modifié.' : 'Tournoi annoncé.'); go('#/');
  }
  function viewClassement() {
    if (!S.ev) { fetch('/api/ev', { headers: { authorization: 'Bearer ' + (S.token || '') } }).then(r => r.json()).then(j => { S.ev = j; render(); }).catch(() => {}); return '<h1>Classement Étude Viroise</h1><div class="card">Chargement…</div>'; }
    const ys = Object.keys(S.ev.classement || {}).sort().reverse(), y = S.evY && ys.includes(S.evY) ? S.evY : ys[0];
    let h = `<h1>Classement Étude Viroise</h1><div class="card small muted">Même barème que le championnat du club : points de place (le dernier marque 1 point, l’avant-dernier 2…) + podium 5 / 3 / 1. Pas de prime. Ce classement ne compte pas pour le championnat du club.</div>`;
    if (!y) return h + '<div class="card muted">Aucun tournoi classé pour l’instant.</div>';
    if (ys.length > 1) h += `<div class="seg">${ys.map(k => `<button class="${k === y ? 'on' : ''}" data-a="evY" data-v="${k}">${k}</button>`).join('')}</div>`;
    h += `<div class="card"><table class="lv-tbl"><tr><th>#</th><th style="text-align:left">Joueur</th><th>Tournois</th><th>Victoires</th><th>Points</th></tr>${S.ev.classement[y].map((o, i) => `<tr${o.name === S.pseudo ? ' class="me"' : ''}><td>${i + 1}</td><td style="text-align:left">${esc(o.name)}</td><td>${o.n}</td><td>${o.wins}</td><td><b>${String(o.pts).replace('.', ',')}</b></td></tr>`).join('')}</table></div>`;
    const rec = (S.ev.recent || []).filter(t => t.date.slice(0, 4) === y);
    if (rec.length) h += `<h2>Les tournois</h2>` + rec.map(t => `<div class="card small"><b>${esc(t.name)}</b> · ${t.date.split('-').reverse().join('/')} · ${t.n} joueurs<br>${t.podium.map((r, i) => ['🥇', '🥈', '🥉'][i] + ' ' + esc(r.name) + ' (' + r.pts + ' pts)').join(' · ')}${S.role === 'admin' ? `<div style="margin-top:6px"><button class="btn" data-a="evRank" data-t="${t.id}" data-v="0">Retirer du classement (tournoi d’essai)</button></div>` : ''}</div>`).join('');
    if (S.role === 'admin' && (S.ev.unranked || []).length) h += `<h2>Hors classement</h2>` + S.ev.unranked.map(t => `<div class="card small"><b>${esc(t.name)}</b> · ${t.date.split('-').reverse().join('/')} <button class="btn" data-a="evRank" data-t="${t.id}" data-v="1">Remettre au classement</button></div>`).join('');
    return h;
  }
  function viewArchives() {
    if (!S.archives) { send({ t: 'archives' }); return '<h1>Archives de la saison</h1><div class="card">Chargement…</div>'; }
    const q = (S.arQ || '').toLowerCase(), mo = S.arM || '';
    const months = [...new Set(S.archives.map(t => { const d = new Date(t.startAt); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }))];
    const mName = k => { const [y, m] = k.split('-'); return new Date(+y, +m - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); };
    const L = S.archives.filter(t => (!q || t.name.toLowerCase().includes(q) || (t.winner || '').toLowerCase().includes(q)) && (!mo || (() => { const d = new Date(t.startAt); return d.getFullYear() + '-' + pad(d.getMonth() + 1) === mo; })()));
    let h = `<h1>Archives de la saison</h1><div class="card stack"><div class="row lv-gap lv-wrap"><input id="arQ" class="lv-arq" placeholder="Chercher un tournoi ou un vainqueur…" value="${esc(S.arQ || '')}"><select id="arM" class="lv-arq"><option value="">Tous les mois</option>${months.map(m => `<option value="${m}" ${m === mo ? 'selected' : ''}>${mName(m)}</option>`).join('')}</select></div><div class="small muted">${L.length} tournoi${L.length > 1 ? 's' : ''} · les mains restent enregistrées toute la saison</div></div>`;
    if (!L.length) return h + '<div class="card muted">Aucun tournoi archivé pour l’instant.</div>';
    h += `<div class="lv-arlist">${L.map(t => `<div class="card lv-arrow"><div class="lv-arinfo"><b>${esc(t.name)}</b><span class="small">${dayTxt(t.startAt)} · ${hhmm(t.startAt)}</span><span class="small muted">${t.status === 'cancelled' ? 'Annulé' : `🏆 ${esc(t.winner || '—')} · ${t.n} joueur${t.n > 1 ? 's' : ''}${t.bots ? ' + ' + t.bots + ' 🤖' : ''} · ${t.hands} mains`}</span></div>${t.status === 'cancelled' ? '' : `<div class="lv-arbtn"><a class="btn gold" href="#/t/${t.id}/yo">Analyse de Yo</a><a class="btn" href="#/t/${t.id}/mains">Mains</a><a class="btn" href="#/t/${t.id}">Classement</a></div>`}</div>`).join('')}</div>`;
    return h;
  }
  function viewRoster() {
    if (S.role !== 'admin') return '<div class="card">Réservé à l’organisateur.</div>';
    if (!S.pinsAsked) { S.pinsAsked = 1; setTimeout(() => send({ t: 'pins' }), 50); }
    return `<h1>Joueurs du club</h1><div class="card stack"><div class="small muted">Un pseudo par ligne. Seuls ces pseudos peuvent entrer avec le code d’accès.</div><textarea id="rT" rows="16">${esc((S.roster || []).join('\n'))}</textarea><button class="btn gold block" data-a="saveRoster">Enregistrer la liste</button></div>
      <div class="card stack"><b>Codes perso</b><div class="small muted">Chaque joueur choisit son code perso à sa première connexion : il protège son pseudo. S’il l’oublie ou change d’appareil sans s’en souvenir, remets-le à zéro : il en choisira un nouveau.</div>${S.pins ? (S.pins.length ? S.pins.map(n => `<div class="row lv-gap" style="justify-content:space-between"><span>${esc(n)}</span><button class="btn" data-a="pinReset" data-v="${esc(n)}">Remettre à zéro</button></div>`).join('') : '<div class="small">Aucun code perso choisi pour l’instant.</div>') : '<div class="small">Chargement…</div>'}</div>`;
  }

  /* ---------- le tournoi ---------- */
  function viewTour(id) {
    const v = S.tour && S.tour.id === id ? S.tour : null;
    if (!v) return '<div class="card">Ouverture du tournoi…</div>';
    if (v.status === 'announced' || v.status === 'cancelled') return viewWaiting(v);
    const L = v.level, me = v.me, R = v;
    const lvLeft = (v.pauseUntil || v.levelEndsAt) - now();
    const alive = v.players.filter(p => p.stack > 0).length;
    if (v.status === 'finished') return `<div class="lv-hud"><div><b>${esc(v.name)}</b> <span class="small muted">· ${statusTxt[v.status]}</span></div></div>` + viewResults(v);
    const nChat = (S.unread['t:' + v.id] || 0) + (v.table ? S.unread[`t:${v.id}:${v.table.id}`] || 0 : 0);
    let h = `<div class="lv-hud2"><div class="lv-hud2-l"><span class="lv-hname">${esc(v.name)}</span><span>Niv. <b>${L.n}</b></span><span class="g">${fmt(L.sb)}/${fmt(L.bb)}</span><span>${v.pauseUntil ? '☕' : '⏱'} <b data-cd="${v.pauseUntil || v.levelEndsAt}">${clock(lvLeft)}</b></span><span>👥 <b>${alive}</b>/${v.players.length}</span><span>moy. <b>${bbs(v.avg, L.bb)}</b></span></div>
      <div class="lv-hud2-r"><a class="lv-hback" href="#/" title="Retour au lobby">‹</a><button class="${S.tab === 'table' ? 'on' : ''}" data-a="tab" data-v="table" title="Table">🃏</button><button class="${S.tab === 'classement' ? 'on' : ''}" data-a="tab" data-v="classement" title="Classement">🏆</button><button class="${S.chatOpen ? 'on' : ''}" data-a="chat" title="Chat">💬${nChat ? `<i class="lv-cbadge">${nChat}</i>` : ''}</button></div></div>
      <div class="lv-next small muted">Ensuite ${fmt(v.next.sb)}/${fmt(v.next.bb)}${v.pauseAfter ? ` · pause après le niveau ${v.pauseAfter}` : ''}${v.lateOpen ? ` · inscriptions ouvertes jusqu’à la fin du niveau ${v.lateLevels}` : ''}</div>`;
    if (S.tab === 'classement') return h + viewStandings(v);
    if (v.pauseUntil) h += `<div class="lv-banner">☕ Pause : reprise dans <b data-cd="${v.pauseUntil}">${clock(v.pauseUntil - now())}</b></div>`;
    if (me && me.away && me.stack > 0) h += `<div class="lv-banner warn">Tu es absent : tu te couches automatiquement. <button class="btn gold" data-a="back">Je suis là</button></div>`;
    if (me && me.out) h += `<div class="lv-banner">Tu as terminé ${me.place}e. Tu peux regarder la suite (les cartes cachées restent cachées). Toutes les mains cartes sur table, de tout le monde, s’ouvriront à la fin du tournoi.</div>`;
    if (!me && v.lateOpen) h += `<div class="lv-banner">Inscriptions encore ouvertes. <button class="btn gold" data-a="reg" data-t="${v.id}">S’inscrire</button></div>`;
    h += `<div class="lv-play">${tableHtml(v)}${actionPanel(v)}</div>`;
    h += `<button class="lv-prefbtn" data-a="prefs">⚙︎ Mes réglages de table</button>` + (S.prefsOpen ? prefsPanel() : '');
    if (v.tables.length > 1 && !(me && me.stack > 0)) h += `<div class="row lv-gap">${v.tables.map(t => `<button class="btn ${v.table && v.table.id === t.id ? 'gold' : ''}" data-a="watch" data-v="${t.id}">Table ${t.id} (${t.n})</button>`).join('')}</div>`;
    if (v.admin) h += adminBar(v);
    return h;
  }
  function adminBar(v) {
    return `<details class="card lv-adminbar"${S.orgOpen ? ' open' : ''}><summary data-a="orgTgl"><b>⚙︎ Organisateur</b> <span class="small muted">pauses du tournoi</span></summary><div class="row lv-gap lv-wrap" style="margin-top:10px">${v.pauseUntil ? '<button class="btn gold" data-a="pause" data-v="resume">Reprendre</button>' : '<button class="btn" data-a="pause" data-v="now">Pause maintenant</button>'}<button class="btn" data-a="pause" data-v="earlier">Pause un niveau plus tôt</button><button class="btn" data-a="pause" data-v="later">Pause un niveau plus tard</button></div></details>`;
  }
  function viewWaiting(v) {
    const left = v.startAt - now(), mine = v.reg.includes(S.pseudo);
    return `<h1>${esc(v.name)}</h1><div class="card stack"><div class="lv-big">${v.status === 'cancelled' ? 'Tournoi annulé' : left > 0 ? `Début dans <b data-cd="${v.startAt}">${clock(left)}</b>` : 'Le tournoi démarre…'}</div><div class="small">${dayTxt(v.startAt)} à ${hhmm(v.startAt)} · ${fmt(v.stack)} jetons · niveaux de ${v.levelMin} min</div>
      <div><b>${v.reg.length} inscrit${v.reg.length > 1 ? 's' : ''}</b> : ${v.reg.map(esc).join(', ') || '—'}</div>
      <div class="row lv-gap lv-wrap">${v.status === 'announced' ? (mine ? `<button class="btn" data-a="unreg" data-t="${v.id}">Se désinscrire</button>` : `<button class="btn gold" data-a="reg" data-t="${v.id}">S’inscrire</button>`) : ''}<a class="btn" href="/api/t/${v.id}/ics?token=${encodeURIComponent(S.token)}">📅 Ajouter à l’agenda</a>${'Notification' in window && Notification.permission === 'default' ? '<button class="btn" data-a="notif">🔔 Me prévenir 15 min avant</button>' : ''}</div></div>
      <h2>Chat du tournoi</h2><div class="card lv-chatbox" data-ch="t:${v.id}">${chatBody('t:' + v.id)}</div>`;
  }
  function viewStandings(v) {
    const L = v.level;
    return `<div class="card"><table class="lv-tbl"><tr><th>#</th><th>Joueur</th><th>Tapis</th><th>Table</th></tr>${v.players.map((p, i) => `<tr class="${p.stack <= 0 ? 'out' : ''}${p.name === S.pseudo ? ' me' : ''}"><td>${p.stack > 0 ? i + 1 : p.place}</td><td>${p.bot ? '🤖 ' : ''}${esc(p.name)}${p.away ? ' <span class="small muted">absent</span>' : ''}${v.admin && !p.bot ? ` <button class="lv-mini" data-a="mute" data-v="${esc(p.name)}">${(v.muted || []).includes(p.name) ? 'rendre le chat' : 'couper le chat'}</button>` : ''}</td><td>${p.stack > 0 ? fmt(p.stack) + ' <span class="small muted">' + bbs(p.stack, L.bb) + '</span>' : 'sorti niveau ' + p.outLevel}</td><td>${p.stack > 0 ? p.table : ''}</td></tr>`).join('')}</table></div>`;
  }
  function viewResults(v) {
    const pl = v.places.slice().sort((a, b) => a.place - b.place);
    return `<div class="card stack"><h2>Classement final</h2><table class="lv-tbl"><tr><th>Place</th><th>Joueur</th><th>Sorti au niveau</th></tr>${pl.map(p => `<tr class="${p.name === S.pseudo ? 'me' : ''}"><td>${p.place === 1 ? '🏆' : p.place}</td><td>${p.bot ? '🤖 ' : ''}${esc(p.name)}</td><td>${p.place === 1 ? 'vainqueur' : p.level}</td></tr>`).join('')}</table>
      <h2>🎓 La review du tournoi</h2><div class="small">Toutes les mains de tout le monde, cartes sur table, rejouables coup par coup, avec l’avis de Yo sur tes décisions.</div><div class="row lv-gap lv-wrap"><a class="btn gold" href="#/t/${v.id}/yo">Analyse de Yo</a><a class="btn gold" href="#/t/${v.id}/mains">Revoir les mains cartes sur table</a><a class="btn" href="/api/t/${v.id}/export?token=${encodeURIComponent(S.token)}">Télécharger l’historique (Review de tournoi)</a></div>
      <div class="small muted">L’historique s’ouvre dans l’appli Poker Academy : Analyser › Review de tournoi › ajouter le fichier. Toutes les cartes y sont visibles.</div></div>
      <h2>Chat du tournoi</h2><div class="card lv-chatbox" data-ch="t:${v.id}">${chatBody('t:' + v.id)}</div>`;
  }

  // la table (même dessin que l'appli : table 3D, sièges posés sur le boudin)
  function tableHtml(v) {
    const T = v.table; if (!T) return '<div class="card">En attente de la table…</div>';
    const H = T.hand, nar = narrow(), my = T.mySeat >= 0 ? T.mySeat : 0, L = H ? H.L : v.level;
    // animations : ce qui vient d'apparaître (nouvelle main, carte du tableau, mise)
    const A = S.anim || (S.anim = { hand: -1, board: 0, bets: {}, sounds: [] }), newHand = H && H.no !== A.hand;
    if (H) { if (newHand) { A.board = 0; A.bets = {}; A.sounds.push('deal'); } }
    const tv = tvState(H);
    let h = `<div class="felt2 t-${P.theme} t3d${tv ? ' tv' : ''}"><div class="rail"></div>`;
    if (tv) { h += '<div class="lv-shade"></div>'; tv.live.forEach(s => { const [x, y] = seatXY((s - my + 9) % 9, nar); h += `<div class="lv-cone" style="left:${x}%;height:${y + 30}%"></div>`; }); if (tv.vis === ([0, 3, 4, 5][H.runFrom] || 0)) h += '<div class="lv-tvban">TAPIS !</div>'; }
    // pendant la mise en scène d'un tapis, le joueur éliminé reste affiché à sa place
    if (H && !H.done) A.sc = T.seats.slice();
    // distribution comme un croupier : à partir du joueur à gauche du bouton, une carte à chacun, deux tours ; chaque carte part du donneur
    if (newHand) A.dealT = Date.now();
    const DS = 0.11, ORD = H ? H.order.slice().sort((a, b) => ((a - H.btn + 8) % 9) - ((b - H.btn + 8) % 9)) : [], M = Math.max(1, ORD.length);
    const del = H && !RM() && A.dealT ? (Date.now() - A.dealT) / 1000 : 99, dealing = H && !H.done && del < 2 * M * DS + 0.6;
    const bxy = H ? seatXY((H.btn - my + 9) % 9, nar) : [50, 50], SRC = [50 + (bxy[0] - 50) * 0.55, 50 + (bxy[1] - 50) * 0.55];
    const dealSt = (s, x, y) => `--dx:calc(${(SRC[0] - x).toFixed(1)} * 1cqw);--dy:calc(${(SRC[1] - y).toFixed(1)} * 1cqh);--d1:${(ORD.indexOf(s) * DS - del).toFixed(3)}s;--d2:${((M + ORD.indexOf(s)) * DS - del).toFixed(3)}s`;
    const seatsShown = tv && A.sc ? T.seats.map((p, s) => p || (A.sc[s] && H.order.includes(s) ? Object.assign({}, A.sc[s], { stack: 0 }) : null)) : T.seats;
    seatsShown.forEach((p, s) => {
      if (!p) return;
      const k = (s - my + 9) % 9, [x, y] = seatXY(k, nar);
      const inH = H && H.order.includes(s), fold = inH && H.folded[s], turn = H && !H.done && H.toAct === s, out = p.stack <= 0 && !inH;
      const hole = H && H.hole[s];
      const win = H && H.done && !tv && H.winners && H.winners[s];
      const myTurn = turn && s === T.mySeat && T.deadline, clk = turn && T.deadline, tvHot = tv && tv.live.includes(s);
      h += `<div class="seat2${s === T.mySeat ? ' hero' : ''}${fold || out ? ' out' : ''}${turn ? ' turn' : ''}${myTurn ? ' myturn' : ''}${clk ? ' clk' : ''}${win ? ' win' : ''}${tv ? (tvHot ? ' tvhot' : ' tvdim') : ''}" style="left:${x}%;top:${y}%"${clk ? ` data-tm="${T.turnAt}" data-dl="${T.deadline}" data-am="${T.actMs}"` : ''} title="${esc(p.name)}${H && H.pos[s] ? ' · ' + H.pos[s] : ''}">`;
      if (inH && !fold && s !== T.mySeat && hole) h += `<span class="mc${dealing ? ' fx-dealo' : ''}"${dealing ? ` style="${dealSt(s, x, y)}"` : ''}>${hole.map(cardS).join('')}</span>`;
      else if (inH && s !== T.mySeat && hole && fold && H.done) h += `<span class="mc" style="opacity:.5">${hole.map(cardS).join('')}</span>`;
      h += `<span class="av">${p.bot ? '🤖' : esc(p.name.charAt(0))}</span><span class="nm2">${esc(p.name)}</span>${H && ['BTN', 'SB', 'BB'].includes(H.pos[s]) ? `<span class="ps${s === H.btn ? ' btn-d' : ''}" data-p="${H.pos[s]}">${H.pos[s] === 'BTN' ? '' : H.pos[s]}</span>` : ''}<span class="st2">${H && H.allin[s] && (!H.done || tv) ? 'Tapis' : (q => L ? both(q, L.bb) : fmt(q))(tv && A.sc && A.sc[s] ? A.sc[s].stack : p.stack)}</span>`;
      if (turn && T.deadline) h += `<span class="lv-timer"><i data-tm="${T.turnAt}" data-dl="${T.deadline}" data-am="${T.actMs}"></i></span>`;
      if (tvHot) { const e = tv.eq[tv.vis][s]; h += `<span class="lv-eq"><i style="width:${e}%"></i><b>${e} %</b></span>`; }
      if (p.away) h += `<span class="lv-away">absent</span>`;
      if (win) h += `<span class="lv-won2">🏆 +${fmt(win)}</span>`;
      if (H && H.done && !tv && H.names && H.names[s] && !H.folded[s]) h += `<span class="lv-hn">${esc(H.names[s])}</span>`;
      h += '</div>';
      if (H && H.bets[s] > 0) { const [bx, by] = s === T.mySeat ? [50, nar ? 59 : 57] : betXY(k, nar), pop = A.bets[s] !== H.bets[s]; if (pop) { A.bets[s] = H.bets[s]; A.sounds.push('chip'); } h += `<div class="bet2${s === T.mySeat ? ' mybet' : ''}${pop ? ' pop' : ''}" style="left:${bx}%;top:${by}%">${chips(H.bets[s], L.bb, 6, 3)}${both(H.bets[s], L.bb)}</div>`; }
    });
    if (H) {
      const pot = H.pot + (H.done ? 0 : 0);
      const potUp = A.pot !== H.pot && H.pot > 0; A.pot = H.pot; if (potUp && !newHand) A.bets = {};
      if (H.pot > 0) h += `<div class="pot2${potUp ? ' pop' : ''}" id="lvPot">${chips(H.pot, L.bb, 8, 4)}Pot ${amt(H.pot, L.bb)} <small>${amt2(H.pot, L.bb)}</small></div>`;
      const nb = H.board.length; if (!tv && nb > A.board) A.sounds.push('card');
      const vis = tv ? tv.vis : nb;
      h += `<div class="board2">${[0, 1, 2, 3, 4].map(i => H.board[i] && i < vis ? card(H.board[i], 'pcm' + (i >= A.board ? ' deal d' + (i - A.board) : '') + (tv && tv.slow && i === 4 ? ' slow' : '')) : '<div class="slot"></div>').join('')}</div>`; A.board = vis;
      if (T.mySeat >= 0 && H.hole[T.mySeat] && !H.folded[T.mySeat]) h += `<div class="mine2${dealing ? ' fx-dealme' : ''}"${dealing ? ` style="${dealSt(T.mySeat, 50, 73)}"` : ''}>${H.hole[T.mySeat].map(c => card(c, 'pcm')).join('')}</div>`;
      else if (T.mySeat >= 0 && H.hole[T.mySeat] && H.folded[T.mySeat]) h += `<div class="mine2" style="opacity:.45">${H.hole[T.mySeat].map(c => card(c, 'pcm')).join('')}</div>`;
    }
    h += '</div>';
    if (H) { if (H.done && !tv && H.winners && A.won !== H.no) { A.won = H.no; A.fly = { no: H.no, to: Object.keys(H.winners).map(Number), my } ; A.sounds.push('win'); } A.hand = H.no; }
    // dernière action / résultat en clair
    if (H) h += `<div class="lv-last small">${tv ? (tv.vis < 3 ? 'Tapis ! Les cartes sont retournées.' : tv.vis === 3 ? 'Le flop…' : tv.vis === 4 ? 'Le turn…' : 'La river…') : lastTxt(v, H)}</div>`;
    return `<div class="lv-tablewrap">${h}</div>` + yoTipHtml();
  }
  // le mot de Yo sur ta dernière main (range, taille, donk bet, cote)
  function yoTipHtml() {
    const Y = S.yoTip; if (!Y || P.yo === 'off') return '';
    const IC = { ok: '✅', warn: '⚠️', bad: '❌', info: '💡' };
    const list = Y.notes.length ? Y.notes.slice(0, 4).map(n => `<li class="y-${n.lvl}"><span>${IC[n.lvl] || '💡'}</span><span>${esc(n.txt)}</span></li>`).join('') : '<li class="y-info"><span>💡</span><span>Rien à signaler sur cette main : pas de décision à juger (blinde gratuite ou main jouée sans action).</span></li>';
    return `<div class="lv-yotip"><div class="lv-yoh"><b>🎓 Yo</b> · main ${Y.no}${Y.pos ? ' · ' + esc(Y.pos) : ''} ${Y.cards && Y.cards[0] ? Y.cards.map(cardS).join('') : ''}<button class="lv-yox" data-a="yoHide" aria-label="Masquer">×</button></div><ul>${list}</ul></div>`;
  }
  const ACT = { fold: 'se couche', check: 'checke', call: 'paie', raise: 'relance', sb: 'petite blinde', bb: 'grosse blinde' };
  function lastTxt(v, H) {
    const name = s => (v.table.seats[s] || {}).name || '?';
    if (H.done && H.winners) return Object.entries(H.winners).map(([s, a]) => `<b>${esc(name(+s))}</b> gagne ${fmt(a)}${H.names && H.names[s] ? ' avec ' + esc(H.names[s]) : ''}`).join(' · ');
    const a = H.actions[H.actions.length - 1]; if (!a) return '';
    const L = H.L;
    return `${esc(name(a.seat))} ${ACT[a.type] || a.type}${a.type === 'raise' ? (H.street > 0 && a.to === a.amt ? ' (mise) ' : ' à ') + bbs(a.to, L.bb) : a.type === 'call' ? ' ' + bbs(a.amt, L.bb) : ''}${a.allin ? ' — tapis !' : ''}`;
  }
  function actionPanel(v) {
    const T = v.table, H = T && T.hand, me = H && H.me;
    if (!H || !me) {
      if (T && T.mySeat >= 0 && H && !H.done && !H.folded[T.mySeat] && H.order.includes(T.mySeat)) return `<div class="lv-actions"><div class="small muted">On attend les autres joueurs…</div></div>`;
      return '';
    }
    const L = H.L, bb = L.bb, tc = me.toCall, pot = me.pot;
    if (!S.raiseTo || S.raiseTo < me.min || S.raiseTo > me.max) S.raiseTo = me.min;
    const opts = [];
    if (H.street === 0) {
      const opened = H.cur > bb;
      if (!opened) P.pre.forEach(m => opts.push([m * bb, String(m).replace('.', ',') + ' BB']));
      else P.rer.forEach(m => opts.push([H.cur * m, '×' + String(m).replace('.', ',')]));
    } else {
      if (H.cur === 0) P.post.forEach(x => opts.push([pot * x / 100, x === 100 ? 'Pot' : x + ' %']));
      else P.rer.forEach(m => opts.push([H.cur * m, '×' + String(m).replace('.', ',')]));
    }
    const sizes = opts.map(o => [Math.round(o[0] / 100) * 100 || Math.round(o[0]), o[1]]).filter(o => o[0] >= me.min && o[0] < me.max);
    let h = `<div class="lv-actions myturn">`;
    h += `<div class="lv-yt" data-tm="${T.turnAt}" data-dl="${T.deadline}" data-am="${T.actMs}">À toi de jouer <b class="lv-ytt"></b></div>`;
    h += `<div class="lv-abtn"><button class="a-fold" data-a="act" data-v="${tc > 0 ? 'fold' : 'check'}">${tc > 0 ? 'Se coucher' : 'Parole'}</button>`;
    if (tc > 0) h += `<button class="a-call" data-a="act" data-v="call">${tc >= v.table.seats[T.mySeat].stack ? 'Payer tapis' : 'Payer ' + amt(tc, bb)}<small>${amt2(tc, bb)}</small></button>`;
    if (me.canRaise) h += `<button class="a-raise" data-a="act" data-v="raise">${H.cur === 0 && H.street > 0 ? 'Miser' : 'Relancer à'} ${amt(S.raiseTo, bb)}<small>${amt2(S.raiseTo, bb)}</small></button>`;
    h += '</div>';
    if (me.canRaise) {
      // barre de mise façon Winamax : tailles toutes prêtes, puis montant + curseur toujours visibles
      const stp = Math.max(1, Math.round(bb / 4)), uBB = P.unit !== 'chips';
      h += `<div class="lv-bar"><div class="lv-sizes">${sizes.map(o => `<button class="${S.raiseTo === o[0] ? 'on' : ''}" data-a="size" data-v="${o[0]}">${o[1]}</button>`).join('')}<button class="${S.raiseTo === me.max ? 'on' : ''}" data-a="size" data-v="${me.max}">Tapis</button></div>
      <div class="lv-slider"><label class="lv-amt"><input id="rzi" inputmode="decimal" autocomplete="off" value="${uBB ? String(Math.round(S.raiseTo / bb * 10) / 10).replace('.', ',') : S.raiseTo}" aria-label="Montant de la mise"><span>${uBB ? 'BB' : 'jetons'}</span></label><button data-a="step" data-v="-1" aria-label="Moins">−</button><input type="range" id="rz" min="${me.min}" max="${me.max}" step="${stp}" value="${S.raiseTo}" aria-label="Curseur de mise"><button data-a="step" data-v="1" aria-label="Plus">+</button></div></div>`;
    }
    h += `<div class="small muted">Pot ${fmt(pot)} (${bbs(pot, bb)})${tc > 0 ? ` · cote : il faut ${Math.round(tc / (pot + tc) * 100)} %` : ''}</div></div>`;
    return h;
  }
  function prefsPanel() {
    const sg = (k, opts) => `<div class="seg">${opts.map(o => `<button class="${P[k] === o[0] ? 'on' : ''}" data-a="pset" data-k="${k}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
    const lst = a => a.map(x => String(x).replace('.', ',')).join(' ; ');
    return `<div class="card stack lv-prefs"><b>Mes réglages de table</b> <span class="small muted">(seulement sur cet appareil)</span>
      <div><div class="small">Montants affichés</div>${sg('unit', [['both', 'BB et jetons'], ['bb', 'En grosses blindes'], ['chips', 'En jetons']])}</div>
      <div><div class="small">Couleurs des cartes</div>${sg('deck', [['2', '2 couleurs ♠ ♥'], ['4', '4 couleurs ♣ ♦ ♥ ♠']])}</div>
      <div><div class="small">Sons</div>${sg('sound', [['on', '🔊 Avec les sons'], ['off', '🔇 Sans son']])}</div>
      <div><div class="small">Le mot de Yo après chaque main</div>${sg('yo', [['on', '🎓 Oui'], ['off', 'Non']])}</div>
      <div><div class="small">Tapis en mode télé</div>${sg('tv', [['on', '🎬 Projecteurs et chances'], ['off', 'Sans mise en scène']])}</div>
      <div><div class="small">Table</div>${sg('theme', [['vert', 'Casino vert'], ['noir', 'Noir et or'], ['sombre', 'Bleu nuit']])}</div>
      <div class="stack"><div class="small"><b>Boutons de mise</b> (des nombres séparés par « ; », 5 au plus)</div>
        <label class="small">Ouvrir avant le flop, en BB<input id="pPre" value="${lst(P.pre)}"></label>
        <label class="small">Relancer une mise, multiplié par<input id="pRer" value="${lst(P.rer)}"></label>
        <label class="small">Miser après le flop, en % du pot<input id="pPost" value="${lst(P.post)}"></label>
        <div class="row lv-gap"><button class="btn gold" data-a="psave">Enregistrer</button><button class="btn" data-a="preset">Revenir aux valeurs de départ</button></div></div></div>`;
  }
  function chatQuick(v) { return `<div class="lv-quick">${['Bien joué 👏', 'Bravo !', 'Bonne chance à tous', 'Je reviens dans 2 min', '😂', '😅'].map(t => `<button data-a="quick" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>`; }

  /* ---------- Yo : le moteur de ranges de l'appli, chargé à la demande ---------- */
  let yoState = 0; const yoWait = [];
  function needYo(cb) {
    if (yoState === 2) return cb(); yoWait.push(cb); if (yoState === 1) return; yoState = 1;
    const files = ['yo/data.js', 'yo/bvb.js', 'yo/clubpre.js', 'yo/core.js', 'yo-live.js?v=2'];
    const next = () => { const f = files.shift(); if (!f) { yoState = 2; yoWait.splice(0).forEach(fn => fn()); return; } const sc = document.createElement('script'); sc.src = f; sc.onload = next; sc.onerror = next; document.head.appendChild(sc); };
    next();
  }
  function yoReady(R) { if (R.yo) return true; if (!R.hands.length) { R.yo = { per: {}, byHand: {} }; return true; } if (yoState !== 2) { needYo(() => { try { R.yo = window.PA_YO_LIVE.analyzeTournament(R.hands); } catch (e) { R.yo = { per: {}, byHand: {}, err: String(e) }; } render(); }); return false; } try { R.yo = window.PA_YO_LIVE.analyzeTournament(R.hands); } catch (e) { R.yo = { per: {}, byHand: {}, err: String(e) }; } return true; }
  const YICON = { ok: '✅', warn: '⚠️', bad: '❌', info: 'ℹ️' };
  function yoNotes(L, big) { return (L || []).map(n => `<div class="yo-n ${n.lvl}${big ? ' big' : ''}">${YICON[n.lvl]} ${esc(n.txt)}</div>`).join(''); }

  /* ---------- revue des mains, cartes sur table ---------- */
  function viewReplay(id) {
    const R = S.replay;
    if (!R || R.id !== id) { loadHands(id); return '<div class="card">Chargement des mains…</div>'; }
    if (R.loading) return '<div class="card">Chargement des mains…</div>';
    if (R.err) return `<div class="card">${esc(R.err)}</div>`;
    if (!R.hands.length) return '<div class="card">Aucune main enregistrée.</div>';
    const f = R.filter || '', list = R.hands.filter(h => !f || h.players.some(p => p.name === f && (R.only !== 'played' || h.actions.some(a => a.seat === p.seat && ['call', 'raise'].includes(a.type)))));
    const hd = R.hands.find(h => h.no === R.no) || list[0] || R.hands[0];
    if (hd.no !== R.no) { R.no = hd.no; R.step = hd.actions.length; }
    const names = [...new Set(R.hands.flatMap(h => h.players.map(p => p.name)))].sort();
    const yoOk = yoReady(R), yoN = R.yo && R.yo.byHand ? (R.yo.byHand[hd.no] || {}) : {};
    let h = `<h1>Mains cartes sur table</h1><div class="row lv-gap lv-wrap"><a class="btn gold" href="#/t/${id}/yo">Analyse complète de Yo</a></div><div class="card stack"><div class="row lv-gap lv-wrap"><select data-a="rpF"><option value="">Tous les joueurs</option>${names.map(n => `<option ${n === f ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><span class="small muted">${list.length} main${list.length > 1 ? 's' : ''}</span></div>
      <div class="lv-hlist">${list.map(x => `<button class="${x.no === hd.no ? 'on' : ''}" data-a="rpH" data-v="${x.no}">#${x.no} · niv. ${x.level} · ${x.players.filter(p => x.actions.some(a => a.seat === p.seat && (a.type === 'call' || a.type === 'raise'))).length} dans le coup${x.showdown ? ' · abattage' : ''}</button>`).join('')}</div></div>`;
    h += replayTable(hd, R.step);
    h += `<div class="row lv-gap lv-rpnav"><button class="btn" data-a="rpS" data-v="0" title="Début">⏮</button><button class="btn" data-a="rpS" data-v="-1" title="Coup précédent">◀</button><button class="btn gold" data-a="rpS" data-v="1" title="Coup suivant">▶</button><button class="btn${S.rpPlay ? ' gold' : ''}" data-a="rpPlay" title="Lecture automatique">${S.rpPlay ? '⏸' : '⏯'}</button><button class="btn" data-a="rpS" data-v="99" title="Fin">⏭</button></div>`;
    const cur = yoN[R.step - 1]; const curA = hd.actions[R.step - 1];
    h += `<div class="card yo-box"><b>Yo sur ce coup</b>${!yoOk ? '<div class="small muted">Yo analyse les mains…</div>' : cur && !(hd.players.find(p => p.seat === curA.seat) || {}).bot ? yoNotes(cur, true) : '<div class="small muted">Avance coup par coup (▶) : Yo commente chaque décision des joueurs du club.</div>'}</div>`;
    h += `<div class="card"><ul class="lv-stgs">${replayList(hd, R.step, yoN)}</ul></div>`;
    return h;
  }
  function viewYo(id) {
    const R = S.replay;
    if (!R || R.id !== id) { loadHands(id); return '<div class="card">Chargement des mains…</div>'; }
    if (R.loading) return '<div class="card">Chargement des mains…</div>';
    if (R.err) return `<div class="card">${esc(R.err)}</div>`;
    if (!yoReady(R)) return '<div class="card">Yo analyse toutes les mains du tournoi…</div>';
    const P = Object.values(R.yo.per).sort((a, b) => (b.quality || 0) - (a.quality || 0));
    const pc = (a, b) => b ? Math.round(a / b * 100) + ' %' : '—', avg = L => L.length ? L.reduce((x, y) => x + y, 0) / L.length : 0;
    let h = `<h1>Analyse de Yo</h1><div class="row lv-gap lv-wrap"><a class="btn" href="#/t/${id}/mains">Revoir les mains</a></div>
      <div class="card"><h2>Qualité de jeu</h2><div class="small muted">Part des décisions conformes : ranges du club avant le flop et tailles de mise.</div><table class="lv-tbl"><tr><th>#</th><th>Joueur</th><th>Qualité</th><th>Conforme à la range</th></tr>${P.map((T, i) => `<tr class="${T.name === S.pseudo ? 'me' : ''}"><td>${i + 1}</td><td>${esc(T.name)}</td><td><b>${T.quality === null ? '—' : T.quality + ' %'}</b></td><td>${pc(T.rangeOk, T.rangeN)}</td></tr>`).join('')}</table></div>`;
    P.forEach(T => {
      const os = avg(T.openSz), cs = avg(T.cbetSz);
      const r = (x, lo, hi) => x === null || isNaN(x) ? '' : x >= lo && x <= hi ? 'good' : (x >= lo * 0.7 && x <= hi * 1.3 ? 'mid' : 'bad');
      const pv = (a, b) => b ? a / b * 100 : null, vp = pv(T.vpip, T.hands), pf = pv(T.pfr, T.hands), b3 = T.b3o >= 4 ? pv(T.b3, T.b3o) : null, cb = T.cbetO >= 3 ? pv(T.cbet, T.cbetO) : null;
      const cell = (lab, val, cls, ref) => `<span class="${cls}"><small>${lab}</small><b>${val}</b>${ref ? `<em>${ref}</em>` : ''}</span>`;
      const q = T.quality, qc = q === null ? '' : q >= 80 ? 'good' : q >= 60 ? 'mid' : 'bad';
      h += `<div class="card stack yo-player"><div class="row lv-between"><h2>${esc(T.name)}</h2><span class="yo-q ${qc}">${q === null ? '' : q + ' %'}</span></div>
        ${T.leaks.length ? `<div class="yo-work"><b>À travailler</b><ul class="yo-ul">${T.leaks.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : '<div class="yo-work ok">Rien de marquant à corriger sur ce tournoi. 👏</div>'}
        <div class="yo-grid">${cell('Mains', T.hands, '')}${cell('Joue (VPIP)', pc(T.vpip, T.hands), r(vp, 16, 28), 'repère 16-28 %')}${cell('Relance (PFR)', pc(T.pfr, T.hands), r(pf, 12, 24), 'repère 12-24 %')}${cell('3-bet', pc(T.b3, T.b3o), b3 === null ? '' : r(b3, 5, 14), 'repère 5-14 %')}${cell('Limps', T.limp, T.limp ? 'bad' : 'good', 'repère 0')}${cell('Ouverture moyenne', os ? os.toFixed(1).replace('.', ',') + ' BB' : '—', os ? r(os, 2, 3) : '', 'repère 2 BB')}${cell('C-bet', pc(T.cbet, T.cbetO), cb === null ? '' : r(cb, 45, 80), 'repère 45-80 %')}${cell('Taille du c-bet', cs ? Math.round(cs * 100) + ' % du pot' : '—', cs ? r(cs * 100, 25, 75) : '', 'repère 1/3 à 3/4')}${cell('Donk bets', T.donk, T.donk ? 'bad' : 'good', 'repère 0')}${cell('Erreurs de taille', T.sizeN - T.sizeOk, T.sizeN - T.sizeOk ? 'mid' : 'good', '')}</div>
        ${T.errs.length ? `<details><summary>Les coups à revoir (${T.errs.length})</summary><div class="yo-errs">${T.errs.slice(0, 40).map(e => `<button class="yo-err" data-a="rpGo" data-v="${e.no}" data-i="${e.i}">Main #${e.no} · ${esc(e.txt)}</button>`).join('')}</div></details>` : ''}
        ${T.big.length ? `<div class="small muted">Gros pots : ${T.big.slice(0, 8).map(b => `<a href="#" data-a="rpGo" data-v="${b.no}" data-i="-1">#${b.no}${b.won ? ' (gagné)' : ''}</a>`).join(', ')}</div>` : ''}</div>`;
    });
    if (!P.length) h += '<div class="card">Pas encore de main d’un joueur du club à analyser.</div>';
    return h;
  }
  async function loadHands(id) {
    S.replay = { id, hands: [], loading: true };
    const r = await fetch(`/api/t/${id}/hands`, { headers: { authorization: 'Bearer ' + S.token } }).then(x => x.json()).catch(() => ({ err: 'Pas de connexion.' }));
    S.replay = { id, hands: (r.hands || []).sort((a, b) => a.no - b.no), err: r.err || null, no: null, step: 0 };
    if (S.replay.hands.length) { S.replay.no = S.replay.hands[0].no; S.replay.step = S.replay.hands[0].actions.length; }
    render();
  }
  function replayState(hd, step) {
    const st = {}, bets = {}; hd.players.forEach(p => { st[p.seat] = p.stack; bets[p.seat] = 0; });
    if (hd.ante) { st[hd.anteBy] -= hd.ante; }
    let pot = hd.ante || 0, street = 0; const folded = {};
    hd.actions.slice(0, step).forEach(a => {
      if (a.st !== street) { Object.keys(bets).forEach(s => { pot += bets[s]; bets[s] = 0; }); street = a.st; }
      if (a.type === 'fold') folded[a.seat] = 1;
      if (a.amt) { st[a.seat] -= a.amt; bets[a.seat] += a.amt; }
    });
    const last = hd.actions[step - 1], end = step >= hd.actions.length;
    const shownStreet = end ? 3 : street;
    if (end) { Object.keys(bets).forEach(s => { pot += bets[s]; bets[s] = 0; }); }
    const board = hd.board.slice(0, end ? hd.board.length : shownStreet === 0 ? 0 : shownStreet + 2);
    return { st, bets, pot, folded, board, last, end };
  }
  function replayTable(hd, step) {
    const x = replayState(hd, step), nar = narrow(), L = hd.L;
    let h = `<div class="lv-tablewrap"><div class="felt2 t-${P.theme} t3d"><div class="rail"></div>`;
    hd.players.forEach(p => {
      const s = p.seat, k = s, [px, py] = seatXY(k, nar), cur = x.last && x.last.seat === s;
      h += `<div class="seat2${x.folded[s] ? ' out' : ''}${cur ? ' turn' : ''}" style="left:${px}%;top:${py}%"><span class="mc">${p.cards.map(cardS).join('')}</span><span class="av">${esc(p.name.charAt(0))}</span><span class="nm2">${esc(p.name)}</span><span class="ps${s === hd.btn ? ' btn-d' : ''}" data-p="${p.pos}">${p.pos}</span><span class="st2">${fmt(x.end ? hd.end_stacks[s] : x.st[s])}</span>${x.end && hd.winners && hd.winners[s] ? `<span class="lv-won2">🏆 +${fmt(hd.winners[s])}</span>` : ''}${x.end && hd.scores && hd.scores[s] ? `<span class="lv-hn">${esc(hd.scores[s])}</span>` : ''}</div>`;
      if (x.bets[s] > 0) { const [bx, by] = betXY(k, nar); h += `<div class="bet2" style="left:${bx}%;top:${by}%">${chips(x.bets[s], L.bb, 6, 3)}${bbs(x.bets[s], L.bb)}</div>`; }
    });
    if (x.pot > 0) h += `<div class="pot2">${chips(x.pot, L.bb, 8, 4)}Pot ${bbs(x.pot, L.bb)} <small>${fmt(x.pot)}</small></div>`;
    h += `<div class="board2">${[0, 1, 2, 3, 4].map(i => x.board[i] ? card(x.board[i], 'pcm') : '<div class="slot"></div>').join('')}</div>`;
    h += `</div><div class="lv-last small">Main #${hd.no} · niveau ${hd.level} · ${fmt(L.sb)}/${fmt(L.bb)} · ${x.end ? 'fin de la main' : 'action ' + step + ' / ' + hd.actions.length}</div></div>`;
    return h;
  }
  function replayList(hd, step, yoN) {
    const nm = s => (hd.players.find(p => p.seat === s) || {}).name || '?', bb = hd.L.bb, SN = ['Avant le flop', 'Flop', 'Turn', 'River'];
    const curSt = step > 0 ? hd.actions[step - 1].st : 0, groups = [];
    hd.actions.forEach((a, i) => { (groups[a.st] = groups[a.st] || []).push([a, i]); });
    let out = '';
    groups.forEach((G, st) => {
      if (!G) return;
      const rows = G.map(([a, i]) => {
        const p = hd.players.find(q => q.seat === a.seat) || {};
        const txt = a.type === 'raise' ? (a.toCall === 0 && st > 0 ? `mise ${bbs(a.amt, bb)}` : `relance à ${bbs(a.to, bb)}`) : a.type === 'call' ? `paie ${bbs(a.amt, bb)}` : ACT[a.type] + (a.type === 'sb' || a.type === 'bb' ? ' ' + bbs(a.amt, bb) : '');
        const yl = yoN && yoN[i] && !p.bot ? yoN[i] : null, worst = yl ? (yl.some(n => n.lvl === 'bad') ? 'bad' : yl.some(n => n.lvl === 'warn') ? 'warn' : yl.some(n => n.lvl === 'ok') ? 'ok' : 'info') : '';
        return `<li class="${i < step ? '' : 'later'}${i === step - 1 ? ' now' : ''}" data-a="rpS" data-v="go${i + 1}"><b>${p.bot ? '🤖 ' : ''}${esc(nm(a.seat))}</b> <span class="small muted">${p.pos || ''} ${p.cards ? p.cards.map(c => SUIT[c[1]] ? RK(c[0]) + SUIT[c[1]][0] : c).join(' ') : ''}</span> ${txt}${a.allin ? ' (tapis)' : ''}${worst ? ` <span class="yo-dot">${YICON[worst]}</span>` : ''}${yl ? `<div class="yo-in">${yoNotes(yl)}</div>` : ''}</li>`;
      }).join('');
      const nErr = G.filter(([a, i]) => yoN && yoN[i] && !(hd.players.find(q => q.seat === a.seat) || {}).bot && yoN[i].some(n => n.lvl === 'bad' || n.lvl === 'warn')).length;
      out += `<li class="lv-stg"><details ${st === curSt ? 'open' : ''}><summary class="lv-st">${SN[st]}${st > 0 ? ' : ' + hd.board.slice(0, st + 2).map(c => card(c, 'pcs')).join('') : ''}${nErr ? ` <span class="small">⚠️ ${nErr}</span>` : ''}</summary><ol class="lv-alist">${rows}</ol></details></li>`;
    });
    if (hd.winners) out += `<li class="lv-st">Résultat</li>` + Object.entries(hd.winners).map(([s, a]) => `<li><b>${esc(nm(+s))}</b> gagne ${fmt(a)}${hd.scores && hd.scores[s] ? ' avec ' + esc(hd.scores[s]) : ''}</li>`).join('');
    return out;
  }

  /* ---------- chat ---------- */
  function chatChannel() { const v = S.tour, r = route(); if (r.name === 't' && v && v.id === r.id) return S.chatTab === 'table' && v.table ? `t:${v.id}:${v.table.id}` : `t:${v.id}`; return 'lobby'; }
  function chatBody(ch) {
    const L = (S.chat[ch] || []).slice(-80);
    return `<div class="lv-msgs">${L.map(m => `<div class="lv-msg${m.sys ? ' sys' : ''}${m.who === S.pseudo ? ' mine' : ''}"><b>${esc(m.who)}</b> ${esc(m.text)} <span class="small muted">${hhmm(m.at)}</span></div>`).join('') || '<div class="small muted">Pas encore de message.</div>'}</div>
      <form class="lv-send" data-ch="${ch}"><input placeholder="Écrire un message…" maxlength="300"><button class="btn gold">Envoyer</button></form>`;
  }
  function chatDrawer() {
    const r = route(); if (r.name !== 't' || r.sub || !S.tour || S.tour.status === 'announced' || S.tour.status === 'finished') return '';
    const v = S.tour, chT = v.table ? `t:${v.id}:${v.table.id}` : null, chA = `t:${v.id}`, ch = chatChannel();
    const n = (S.unread[chT] || 0) + (S.unread[chA] || 0);
    if (!S.chatOpen) return '';
    // le fil de table contient aussi les annonces du croupier (fil du tournoi) pour ne rien rater
    const msgs = ch === chT ? (S.chat[chT] || []).concat((S.chat[chA] || []).filter(m => m.sys)).sort((a, b) => a.at - b.at) : (S.chat[chA] || []);
    return `<div class="lv-drawer"><div class="row lv-between"><div class="seg">${chT ? `<button class="${S.chatTab === 'table' ? 'on' : ''}" data-a="ctab" data-v="table">Ma table</button>` : ''}<button class="${S.chatTab === 'all' ? 'on' : ''}" data-a="ctab" data-v="all">Tout le tournoi</button></div><button class="lv-x" data-a="chat">✕</button></div>
      <div class="lv-msgs">${msgs.slice(-60).map(m => `<div class="lv-msg${m.sys ? ' sys' : ''}${m.who === S.pseudo ? ' mine' : ''}"><b>${esc(m.who)}</b> ${esc(m.text)}</div>`).join('') || '<div class="small muted">Pas encore de message.</div>'}</div>
      ${chatQuick(v)}<form class="lv-send" data-ch="${ch}"><input placeholder="Écrire un message…" maxlength="300"><button class="btn gold">Envoyer</button></form></div>`;
  }
  function renderChat() {
    const r = route();
    document.querySelectorAll('.lv-chatbox').forEach(el => { const ch = el.dataset.ch; const msgs = el.querySelector('.lv-msgs'); const tmp = document.createElement('div'); tmp.innerHTML = chatBody(ch); msgs.replaceWith(tmp.firstElementChild); scrollChats(); });
    const d = document.querySelector('.lv-drawer, .lv-chatfab'); if (d) { const tmp = document.createElement('div'); tmp.innerHTML = chatDrawer(); const nn = tmp.firstElementChild; const inp = d.querySelector('input'); const val = inp ? inp.value : ''; const foc = inp && document.activeElement === inp; if (nn) { d.replaceWith(nn); const i2 = nn.querySelector('input'); if (i2) { i2.value = val; if (foc) i2.focus(); } } scrollChats(); }
    if (S.chatOpen) { const ch = chatChannel(); S.unread[ch] = 0; if (ch.split(':').length === 3) S.unread['t:' + S.tour.id] = 0; }
  }
  function renderBadges() { const v = S.tour; if (!v) return; const n = (S.unread['t:' + v.id] || 0) + (v.table ? S.unread[`t:${v.id}:${v.table.id}`] || 0 : 0); document.querySelectorAll('.lv-hud2-r [data-a="chat"]').forEach(b => { b.innerHTML = '💬' + (n ? `<i class="lv-cbadge">${n}</i>` : ''); }); }
  function badge(ch) { const n = S.unread[ch] || 0; return n ? ` <i class="lv-badge">${n}</i>` : ''; }
  function scrollChats() { document.querySelectorAll('.lv-msgs').forEach(m => { m.scrollTop = m.scrollHeight; }); }

  /* ---------- horloges ---------- */
  function tickClocks() {
    document.querySelectorAll('[data-cd]').forEach(el => { const t = +el.dataset.cd; const left = t - now(); el.textContent = (el.classList.contains('lv-cd') ? (left > 0 ? 'dans ' : '') : '') + (left > 0 ? clock(left) : el.classList.contains('lv-cd') ? 'démarre…' : '0:00'); });
    document.querySelectorAll('.seat2.clk, .lv-yt').forEach(el => { const t0 = +el.dataset.tm, dl = +el.dataset.dl, am = +el.dataset.am, n = now(), main = t0 + am, res = n >= main; const left = res ? dl - n : main - n, tot = res ? Math.max(1, dl - main) : am; const pc = Math.max(0, Math.min(100, left / tot * 100)); el.style.setProperty('--p', pc.toFixed(1)); el.classList.toggle('res', res); el.style.setProperty('--rc', res ? '#ff4b3e' : pc > 35 ? '#ffd23f' : pc > 18 ? '#ff9a3c' : '#ff4b3e'); el.classList.toggle('hurry', res || pc <= 18); const tt = el.querySelector('.lv-ytt'); if (tt) tt.textContent = Math.max(0, Math.ceil(left / 1000)) + ' s' + (res ? ' (réserve)' : ''); });
    document.querySelectorAll('.lv-timer [data-tm]').forEach(el => { const t0 = +el.dataset.tm, dl = +el.dataset.dl, am = +el.dataset.am, n = now(); const main = t0 + am; let pct, cls = ''; if (n < main) pct = (main - n) / am; else { pct = Math.max(0, (dl - n) / Math.max(1, dl - main)); cls = 'res'; } el.style.width = Math.round(pct * 100) + '%'; el.className = cls; });
  }

  /* ---------- clics ---------- */
  function playAnims() {
    const A = S.anim; if (!A) return;
    if (P.sound !== 'off') { const done = {}; A.sounds.forEach(k => { if (!done[k]) { done[k] = 1; sfx(k); } }); }
    A.sounds = [];
    if (A.fly && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const f = A.fly; A.fly = null; const felt = document.querySelector('.lv-game .felt2'); if (!felt) return;
      const nar = narrow(); f.to.forEach(s => {
        const [x, y] = seatXY((s - f.my + 9) % 9, nar), el = document.createElement('div'); el.className = 'lv-fly'; el.innerHTML = '<i></i><i></i><i></i>';
        el.style.left = '50%'; el.style.top = '36%'; felt.appendChild(el);
        requestAnimationFrame(() => requestAnimationFrame(() => { el.style.left = x + '%'; el.style.top = y + '%'; el.style.opacity = '0.2'; }));
        setTimeout(() => el.remove(), 900);
      });
    }
  }
  // petits sons synthétisés (pas de fichier à télécharger)
  function sfx(k) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const t = actx.currentTime;
      const tone = (f, d, v, type, at) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(g).connect(actx.destination); o.start(t + at); o.stop(t + at + d + 0.02); };
      if (k === 'chip') { tone(2400, 0.05, 0.08, 'square', 0); tone(1800, 0.05, 0.06, 'square', 0.04); }
      else if (k === 'card' || k === 'deal') { const b = actx.createBuffer(1, actx.sampleRate * 0.06, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const src = actx.createBufferSource(), g = actx.createGain(); g.gain.value = 0.12; src.buffer = b; src.connect(g).connect(actx.destination); src.start(t); }
      else if (k === 'win') { tone(660, 0.12, 0.1, 'triangle', 0); tone(880, 0.18, 0.1, 'triangle', 0.1); }
    } catch (e) {}
  }
  function afterRender() {
    playAnims();
    if (S.scrollTurn) { S.scrollTurn = false; const pa = document.querySelector('.lv-actions.myturn'); if (pa) { const r = pa.getBoundingClientRect(); if (r.bottom > window.innerHeight) pa.scrollIntoView({ block: 'end', behavior: 'smooth' }); } }
    fitTable(); tickClocks(); scrollChats(); const rz = document.getElementById('rz'); if (rz) rz.oninput = () => { S.raiseTo = +rz.value; updRaise(); };
    const rzi = document.getElementById('rzi'); if (rzi) { const go = () => { const v = S.tour, H = v && v.table && v.table.hand, me = H && H.me; if (!me) return; let x = parseFloat(String(rzi.value).replace(/\s/g, '').replace(',', '.')); if (!isFinite(x)) return; if (P.unit !== 'chips') x = x * H.L.bb; S.raiseTo = Math.max(me.min, Math.min(me.max, Math.round(x))); updRaise(true); }; rzi.onchange = go; rzi.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; rzi.onfocus = () => rzi.select(); }
    const zone = document.querySelector('.lv-actions.myturn'); if (zone && zone.querySelector('.a-raise')) zone.addEventListener('wheel', e => { e.preventDefault(); stepRaise(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  }
  // ordinateur : agrandit la table pour remplir la place (largeur de la colonne, hauteur de l'écran)
  function fitTable() {
    const f = document.querySelector('.lv-game .lv-tablewrap .felt2'), play = document.querySelector('.lv-game .lv-play'); if (!f) return;
    if (window.innerWidth < 1000) { f.style.zoom = ''; if (play) { play.style.maxWidth = ''; play.style.removeProperty('--pw'); } const a0 = document.querySelector('.lv-game .lv-actions'); if (a0) a0.style.zoom = ''; return; }
    const z0 = parseFloat(f.style.zoom) || 1, r = f.getBoundingClientRect(), w0 = r.width / z0, h0 = r.height / z0;
    const main = document.querySelector('.lv-main'), availW = (main ? main.clientWidth : window.innerWidth) - 380;
    const availH = window.innerHeight - Math.max(100, r.top) - 70; // les sièges du haut et la ligne du dessous dépassent : marge
    const z = Math.max(1, Math.min(availW * 0.92 / w0, availH / (h0 * 1.12), 2.2));
    f.style.zoom = z > 1.02 ? z.toFixed(3) : '';
    // grand écran : les boutons grandissent aussi (un peu moins que la table)
    const pz = Math.min(1.5, 1 + (z - 1) * 0.6), act = document.querySelector('.lv-game .lv-actions');
    if (act) act.style.zoom = pz > 1.02 ? pz.toFixed(3) : '';
    if (play) { play.style.maxWidth = Math.round(w0 * z * 1.12 + 340 * pz + 40) + 'px'; play.style.setProperty('--pw', Math.round(340 * pz) + 'px'); } // les boutons restent près de la table
  }
  window.addEventListener('resize', () => { if (document.querySelector('.lv-game .felt2')) fitTable(); });
  function stepRaise(d) { const v = S.tour, H = v && v.table && v.table.hand, me = H && H.me; if (!me) return; const st = Math.max(H.L.bb / 2, 50); S.raiseTo = Math.max(me.min, Math.min(me.max, Math.round((S.raiseTo + d * st) / st) * st)); if (d > 0 && S.raiseTo < me.min) S.raiseTo = me.min; updRaise(); }
  function updRaise(force) { const b = document.querySelector('.a-raise'); const v = S.tour; if (!b || !v || !v.table || !v.table.hand) return; const H = v.table.hand, bb = H.L.bb; b.innerHTML = `${H.cur === 0 && H.street > 0 ? 'Miser' : 'Relancer à'} ${amt(S.raiseTo, bb)}<small>${amt2(S.raiseTo, bb)}</small>`; const rz = document.getElementById('rz'); if (rz) rz.value = S.raiseTo; const rzi = document.getElementById('rzi'); if (rzi && (force || document.activeElement !== rzi)) rzi.value = P.unit !== 'chips' ? String(Math.round(S.raiseTo / bb * 10) / 10).replace('.', ',') : S.raiseTo; document.querySelectorAll('.lv-sizes [data-a=size]').forEach(x => x.classList.toggle('on', +x.dataset.v === S.raiseTo)); }
  document.addEventListener('submit', e => { const f = e.target.closest('.lv-send'); if (!f) return; e.preventDefault(); const i = f.querySelector('input'); const text = i.value.trim(); if (!text) return; send({ t: 'chat', ch: f.dataset.ch, text }); i.value = ''; });
  document.addEventListener('input', e => { if (e.target.id === 'arQ') { S.arQ = e.target.value; clearTimeout(S.arT); S.arT = setTimeout(() => { render(); const i = document.getElementById('arQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); } });
  document.addEventListener('change', e => { if (e.target.id === 'arM') { S.arM = e.target.value; render(); return; } const a = e.target.dataset.a; if (a === 'rpF') { S.replay.filter = e.target.value; S.replay.no = null; render(); } });
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, v = el.dataset.v, t = el.dataset.t, tour = S.tour;
    switch (a) {
      case 'login': doLogin(); break;
      case 'evY': S.evY = el.dataset.v; render(); break;
      case 'evRank': send({ t: 'rank', tid: t, on: v === '1' }); S.ev = null; setTimeout(render, 400); break;
      case 'logout': logout(); break;
      case 'reg': send({ t: 'reg', tid: t }); if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); break;
      case 'unreg': send({ t: 'unreg', tid: t }); break;
      case 'notif': if ('Notification' in window) Notification.requestPermission().then(() => render()); break;
      case 'startnow': if (confirmBox('Lancer le tournoi maintenant ?')) send({ t: 'startnow', tid: t }); break;
      case 'cancel': if (confirmBox('Annuler ce tournoi ?')) send({ t: 'cancel', tid: t }); break;
      case 'delete': if (confirmBox('Supprimer ce tournoi et toutes ses mains ?')) send({ t: 'delete', tid: t }); break;
      case 'seg': e.preventDefault(); el.parentNode.querySelectorAll('button').forEach(b => b.classList.remove('on')); el.classList.add('on'); break;
      case 'pick': e.preventDefault(); el.parentNode.querySelectorAll('button').forEach(b => b.classList.remove('on')); el.classList.add('on'); document.getElementById(el.dataset.f).value = v; break;
      case 'saveTour': saveTour(t); break;
      case 'pinReset': if (confirm('Remettre à zéro le code perso de ' + v + ' ?')) send({ t: 'pinreset', name: v }); break;
      case 'saveRoster': send({ t: 'roster', list: document.getElementById('rT').value.split(/\n/) }); toast('Liste enregistrée.'); break;
      case 'tab': S.tab = v; if (v === 'chat' && tour) S.unread['t:' + tour.id] = 0; render(); break;
      case 'watch': send({ t: 'open', tid: tour.id, table: +v }); break;
      case 'back': send({ t: 'back', tid: tour.id }); break;
      case 'pause': send({ t: 'pause', tid: tour.id, op: v }); break;
      case 'mute': send({ t: 'mute', tid: tour.id, who: v }); break;
      case 'act': { const type = v; send({ t: 'act', tid: tour.id, type, amount: type === 'raise' ? S.raiseTo : 0 }); break; }
      case 'size': S.raiseTo = +v; updRaise(); document.querySelectorAll('.lv-sizes [data-a=size]').forEach(b => b.classList.toggle('on', b === el)); break;
      case 'yoHide': S.yoTip = null; render(); break;
      case 'orgTgl': e.preventDefault(); S.orgOpen = !S.orgOpen; render(); break;
      case 'step': stepRaise(+v); break;
      case 'prefs': S.prefsOpen = !S.prefsOpen; render(); break;
      case 'pset': P[el.dataset.k] = v; saveP(); render(); break;
      case 'psave': { const num = id => document.getElementById(id).value.split(/[;,\s]+/).map(x => parseFloat(x.replace(',', '.'))).filter(x => x > 0).slice(0, 5); const a = num('pPre'), b = num('pRer'), c = num('pPost'); if (a.length) P.pre = a; if (b.length) P.rer = b; if (c.length) P.post = c; saveP(); toast('Boutons de mise enregistrés.'); render(); break; }
      case 'preset': P.pre = PDEF.pre; P.rer = PDEF.rer; P.post = PDEF.post; saveP(); render(); break;
      case 'quick': send({ t: 'chat', ch: chatChannel(), text: v }); break;
      case 'chat': S.chatOpen = !S.chatOpen; if (S.chatOpen && S.tour) { S.unread['t:' + S.tour.id] = 0; if (S.tour.table) S.unread[`t:${S.tour.id}:${S.tour.table.id}`] = 0; } render(); break;
      case 'ctab': S.chatTab = v; renderChat(); break;
      case 'rpGo': { e.preventDefault(); const R = S.replay; R.no = +v; const hd = R.hands.find(x => x.no === +v); const ii = +el.dataset.i; R.step = hd ? (ii >= 0 ? ii + 1 : hd.actions.length) : 0; R.filter = ''; go('#/t/' + R.id + '/mains'); break; }
      case 'rpPlay': { S.rpPlay = !S.rpPlay; clearInterval(S.rpT); if (S.rpPlay) S.rpT = setInterval(() => { const R = S.replay, hd3 = R && R.hands.find(x => x.no === R.no); if (!hd3 || route().sub !== 'mains' || R.step >= hd3.actions.length) { S.rpPlay = false; clearInterval(S.rpT); render(); return; } R.step++; render(); }, 1300); render(); break; }
      case 'rpH': S.replay.no = +v; const hd = S.replay.hands.find(x => x.no === +v); S.replay.step = hd ? hd.actions.length : 0; render(); window.scrollTo({ top: document.querySelector('.lv-tablewrap').offsetTop - 60, behavior: 'smooth' }); break;
      case 'rpS': { const R = S.replay, hd2 = R.hands.find(x => x.no === R.no); if (!hd2) break; if (String(v).startsWith('go')) R.step = +v.slice(2); else if (v === '0') R.step = 2; else if (v === '99') R.step = hd2.actions.length; else R.step = Math.max(2, Math.min(hd2.actions.length, R.step + (+v))); render(); break; }
    }
  });
  function confirmBox(q) { return window.confirm(q); }
  window.addEventListener('hashchange', () => { const r = route(); if (r.name === 'archives') { S.archives = null; } if (r.name === 't' && r.id) { S.tab = 'table'; S.chatOpen = false; if (!S.tour || S.tour.id !== r.id) S.tour = null; send({ t: 'open', tid: r.id }); } else send({ t: 'lobby' }); render(); window.scrollTo(0, 0); });
  window.addEventListener('resize', () => { if (route().name === 't') render(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (!S.ws || S.ws.readyState > 1)) connect(); });
  const WED = [[100, 200], [100, 300], [200, 400], [200, 500], [300, 600], [400, 800], [500, 1000], [600, 1200], [1000, 1500], [1000, 2000], [1000, 2500], [1500, 3000], [2000, 4000], [2500, 5000], [3000, 6000], [4000, 8000], [5000, 10000], [6000, 12000], [8000, 16000], [10000, 20000], [12500, 25000], [15000, 30000], [20000, 40000], [25000, 50000], [30000, 60000], [40000, 80000], [50000, 100000]];
  render(); connect();
})();
