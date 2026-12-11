// Poker Academy Live — moteur de table (Texas Hold'em no-limit), sans dépendance : utilisé par le croupier en ligne.
// Cartes : 0..51, rang = c >> 2 (0 = 2 … 12 = as), couleur = c & 3 (0 trèfle, 1 carreau, 2 cœur, 3 pique).

export const RCH = '23456789TJQKA';
export const SCH = 'cdhs';
export const cRank = c => c >> 2;
export const cSuit = c => c & 3;
export const cStr = c => RCH[cRank(c)] + SCH[cSuit(c)];

export function shuffledDeck(rand) {
  const d = []; for (let i = 0; i < 52; i++) d.push(i);
  for (let j = 51; j > 0; j--) { const k = Math.floor(rand() * (j + 1)); [d[j], d[k]] = [d[k], d[j]]; }
  return d;
}

// score comparable (plus grand = meilleur), 5 à 7 cartes — même évaluateur que l'appli
export function evalHand(cards) {
  const cnt = new Array(13).fill(0), suits = [[], [], [], []]; let mask = 0, i;
  for (i = 0; i < cards.length; i++) { const r = cRank(cards[i]); cnt[r]++; suits[cSuit(cards[i])].push(r); mask |= 1 << r; }
  const straightHigh = m => { for (let h = 12; h >= 4; h--) if (((m >> (h - 4)) & 31) === 31) return h; if ((m & 0x100F) === 0x100F) return 3; return -1; };
  for (i = 0; i < 4; i++) if (suits[i].length >= 5) {
    let fm = 0; suits[i].forEach(r => { fm |= 1 << r; });
    const sh = straightHigh(fm); if (sh >= 0) return 8e10 + sh;
    const fr = suits[i].slice().sort((a, b) => b - a).slice(0, 5);
    return 5e10 + fr[0] * 28561 + fr[1] * 2197 + fr[2] * 169 + fr[3] * 13 + fr[4];
  }
  let quads = -1; const trips = [], pairs = [];
  for (i = 12; i >= 0; i--) { if (cnt[i] === 4) quads = i; else if (cnt[i] === 3) trips.push(i); else if (cnt[i] === 2) pairs.push(i); }
  if (quads >= 0) { let k = -1; for (i = 12; i >= 0; i--) if (i !== quads && cnt[i] > 0) { k = i; break; } return 7e10 + quads * 13 + k; }
  if (trips.length && (trips.length > 1 || pairs.length)) { const p2 = trips.length > 1 ? Math.max(trips[1], pairs[0] === undefined ? -1 : pairs[0]) : pairs[0]; return 6e10 + trips[0] * 13 + p2; }
  const st = straightHigh(mask); if (st >= 0) return 4e10 + st;
  const rest = (ex, n) => { const o = []; for (let x = 12; x >= 0 && o.length < n; x--) if (cnt[x] > 0 && ex.indexOf(x) < 0) o.push(x); return o; };
  if (trips.length) { const kk = rest([trips[0]], 2); return 3e10 + trips[0] * 169 + kk[0] * 13 + kk[1]; }
  if (pairs.length >= 2) { const k2 = rest([pairs[0], pairs[1]], 1); return 2e10 + pairs[0] * 169 + pairs[1] * 13 + k2[0]; }
  if (pairs.length) { const k3 = rest([pairs[0]], 3); return 1e10 + pairs[0] * 2197 + k3[0] * 169 + k3[1] * 13 + k3[2]; }
  const hi = rest([], 5); return hi[0] * 28561 + hi[1] * 2197 + hi[2] * 169 + hi[3] * 13 + hi[4];
}
const RPL = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'valets', 'dames', 'rois', 'as'], RSG = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'valet', 'dame', 'roi', 'as'];
const de = r => r === 12 ? 'd’as' : 'de ' + RPL[r];
export function handName(s) {
  const c = Math.floor(s / 1e10), v = s - c * 1e10;
  if (c >= 8) return 'quinte flush hauteur ' + RSG[v];
  if (c === 7) return 'carré ' + de(Math.floor(v / 13));
  if (c === 6) return 'full aux ' + RPL[Math.floor(v / 13)] + ' par les ' + RPL[v % 13];
  if (c === 5) return 'couleur hauteur ' + RSG[Math.floor(v / 28561)];
  if (c === 4) return 'quinte hauteur ' + RSG[v];
  if (c === 3) return 'brelan ' + de(Math.floor(v / 169));
  if (c === 2) return 'deux paires, ' + RPL[Math.floor(v / 169)] + ' et ' + RPL[Math.floor(v / 13) % 13];
  if (c === 1) return 'paire ' + de(Math.floor(v / 2197));
  return 'hauteur ' + RSG[Math.floor(v / 28561)];
}
export function handCode(c1, c2) {
  const a = cRank(c1), b = cRank(c2), hi = Math.max(a, b), lo = Math.min(a, b);
  if (a === b) return RCH[a] + RCH[a];
  return RCH[hi] + RCH[lo] + (cSuit(c1) === cSuit(c2) ? 's' : 'o');
}

// noms de position selon le nombre de joueurs, en partant du bouton
const POS = { 2: ['BTN', 'BB'], 3: ['BTN', 'SB', 'BB'], 4: ['BTN', 'SB', 'BB', 'CO'], 5: ['BTN', 'SB', 'BB', 'HJ', 'CO'], 6: ['BTN', 'SB', 'BB', 'LJ', 'HJ', 'CO'],
  7: ['BTN', 'SB', 'BB', 'MP', 'LJ', 'HJ', 'CO'], 8: ['BTN', 'SB', 'BB', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO'], 9: ['BTN', 'SB', 'BB', 'UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO'] };

/* ---------- Une main ----------
   seats : tableau de 9 cases (null ou { id, stack }) ; btn : siège du bouton (déjà avancé) ; L : { n, sb, bb, ante } */
export function newHand({ no, tableId, seats, btn, L, rand, now }) {
  const order = []; // sièges en jeu, dans l'ordre à partir du bouton
  for (let k = 0; k < 9; k++) { const s = (btn + k) % 9; if (seats[s] && seats[s].stack > 0) order.push(s); }
  const n = order.length; if (n < 2) return null;
  const H = { no, tableId, L: { ...L }, btn, order, ts: now, deck: shuffledDeck(rand), hole: {}, board: [], street: 0, bets: {}, put: {}, folded: {}, allin: {}, acted: {},
    st0: {}, ids: {}, actions: [], cur: 0, lastRaise: L.bb, pot: 0, toAct: -1, done: false, pos: {} };
  const names = POS[n] || POS[9];
  order.forEach((s, i) => { H.st0[s] = seats[s].stack; H.ids[s] = seats[s].id; H.bets[s] = 0; H.put[s] = 0; H.pos[s] = names[i]; });
  H.deckOrder = H.deck.map(cStr).join(' ');
  // cartes : une à la fois en partant de la petite blinde, deux tours
  const dealFrom = n === 2 ? 1 : 1; // en tête à tête le bouton est petite blinde ; on distribue d'abord à la grosse blinde
  for (let r = 0; r < 2; r++) for (let k = 0; k < n; k++) { const s = order[(dealFrom + k) % n]; (H.hole[s] = H.hole[s] || []).push(H.deck.shift()); }
  // blindes : en tête à tête, le bouton paie la petite blinde
  H.sbSeat = n === 2 ? order[0] : order[1];
  H.bbSeat = n === 2 ? order[1] : order[2];
  if (n === 2) { H.pos[order[0]] = 'BTN'; H.pos[order[1]] = 'BB'; }
  const post = (s, amt, kind) => { const a = Math.min(amt, seats[s].stack); seats[s].stack -= a; H.bets[s] += a; H.put[s] += a; if (seats[s].stack === 0) H.allin[s] = true; H.actions.push({ st: 0, seat: s, type: kind, amt: a, to: H.bets[s], allin: !!H.allin[s], t: now }); };
  if (L.ante) { const a = Math.min(L.ante, seats[H.bbSeat].stack); seats[H.bbSeat].stack -= a; H.put[H.bbSeat] += a; H.pot += a; H.anteBy = H.bbSeat; H.ante = a; if (seats[H.bbSeat].stack === 0) H.allin[H.bbSeat] = true; }
  post(H.sbSeat, L.sb, 'sb');
  post(H.bbSeat, L.bb, 'bb');
  H.cur = L.bb; H.lastRaise = L.bb;
  H.toAct = n === 2 ? order[0] : nextActor(H, H.bbSeat, seats);
  if (H.toAct < 0 || roundDone(H, seats)) advance(H, seats, now);
  return H;
}

const live = (H, s) => !H.folded[s];
const canAct = (H, s, seats) => live(H, s) && !H.allin[s] && seats[s] && seats[s].stack > 0;
export function nextActor(H, from, seats) {
  const n = H.order.length, i0 = H.order.indexOf(from);
  for (let k = 1; k <= n; k++) { const s = H.order[(i0 + k) % n]; if (canAct(H, s, seats)) return s; }
  return -1;
}
export const potTotal = H => H.pot + H.order.reduce((t, s) => t + H.bets[s], 0);
export const toCall = (H, s, seats) => Math.max(0, Math.min(H.cur - H.bets[s], seats[s].stack));
export function canRaise(H, s, seats) {
  if (H.acted[s]) return false; // une relance incomplète ne rouvre pas les enchères
  if (seats[s].stack <= toCall(H, s, seats)) return false;
  return H.order.some(o => o !== s && canAct(H, o, seats));
}
export function minRaiseTo(H, s, seats) { return Math.min(H.cur + H.lastRaise, H.bets[s] + seats[s].stack); }
export function maxRaiseTo(H, s, seats) { return H.bets[s] + seats[s].stack; }

function roundDone(H, seats) {
  const actors = H.order.filter(s => canAct(H, s, seats));
  const stillIn = H.order.filter(s => live(H, s));
  if (stillIn.length <= 1) return true;
  if (actors.length === 0) return true;
  if (actors.length === 1) { const s = actors[0]; return H.bets[s] >= maxOtherLive(H, s) && (H.acted[s] || H.street > 0 || H.bets[s] >= H.cur && H.order.every(o => o === s || !live(H, o) || H.allin[o])); }
  return actors.every(s => H.acted[s] && H.bets[s] === H.cur);
}
function maxOtherLive(H, s) { let m = 0; H.order.forEach(o => { if (o !== s && live(H, o)) m = Math.max(m, H.bets[o]); }); return m; }

// action d'un joueur : type = fold | check | call | raise (amount = total misé sur le tour) ; renvoie une erreur ou null
export function act(H, seats, s, type, amount, now, auto) {
  if (H.done || H.toAct !== s) return 'pas ton tour';
  const p = seats[s], tc = toCall(H, s, seats);
  if (type === 'check' && tc > 0) type = 'fold';
  if (type === 'call' && tc === 0) type = 'check';
  const rec = { st: H.street, seat: s, type, amt: 0, to: 0, allin: false, t: now, potBefore: potTotal(H), toCall: tc, bet0: H.bets[s] };
  if (type === 'fold') { H.folded[s] = true; }
  else if (type === 'check') { }
  else if (type === 'call') { p.stack -= tc; H.bets[s] += tc; H.put[s] += tc; rec.amt = tc; rec.to = H.bets[s]; if (p.stack === 0) { H.allin[s] = true; rec.allin = true; } }
  else if (type === 'raise') {
    if (!canRaise(H, s, seats)) return 'relance impossible';
    let to = Math.round(amount); const mx = maxRaiseTo(H, s, seats), mn = minRaiseTo(H, s, seats);
    if (to >= mx) to = mx; else if (to < mn) to = mn;
    const add = to - H.bets[s]; p.stack -= add; H.bets[s] = to; H.put[s] += add; rec.amt = add; rec.to = to;
    const inc = to - H.cur;
    if (inc >= H.lastRaise) { H.lastRaise = inc; H.order.forEach(o => { if (o !== s) H.acted[o] = false; }); }
    // relance incomplète (tapis court) : ceux qui ont déjà parlé ne peuvent que payer ou se coucher
    H.cur = Math.max(H.cur, to);
    if (p.stack === 0) { H.allin[s] = true; rec.allin = true; }
  } else return 'action inconnue';
  rec.type = type; if (auto) rec.auto = true; H.acted[s] = true; H.actions.push(rec);
  if (roundDone(H, seats)) advance(H, seats, now);
  else H.toAct = nextActor(H, s, seats);
  return null;
}

function collectBets(H) { H.order.forEach(s => { H.pot += H.bets[s]; H.bets[s] = 0; }); H.cur = 0; H.acted = {}; }
function advance(H, seats, now) {
  // rend la part non payée de la dernière mise (personne n'a suivi)
  const stillIn = H.order.filter(s => live(H, s));
  if (stillIn.length === 1) {
    const w = stillIn[0], others = H.order.filter(s => s !== w).map(s => H.bets[s]);
    const mo = Math.max(0, ...others); if (H.bets[w] > mo) { const back = H.bets[w] - mo; H.bets[w] -= back; H.put[w] -= back; seats[w].stack += back; H.returned = { seat: w, amt: back }; }
    collectBets(H); finish(H, seats, now, false); return;
  }
  // relance non suivie au dernier tour d'enchères avant un tapis : rendre l'excédent
  const maxB = Math.max(...H.order.map(s => H.bets[s])), cnt = H.order.filter(s => H.bets[s] === maxB).length;
  if (cnt === 1) { const s = H.order.find(o => H.bets[o] === maxB), second = Math.max(0, ...H.order.filter(o => o !== s).map(o => H.bets[o])); const back = maxB - second; if (back > 0) { H.bets[s] -= back; H.put[s] -= back; seats[s].stack += back; H.returned = { seat: s, amt: back }; if (seats[s].stack > 0) H.allin[s] = false; } }
  collectBets(H);
  const actors = H.order.filter(s => canAct(H, s, seats)), from = H.street;
  while (H.street < 3) {
    H.street++;
    H.deck.shift(); // carte brûlée
    if (H.street === 1) H.board.push(H.deck.shift(), H.deck.shift(), H.deck.shift()); else H.board.push(H.deck.shift());
    H.lastRaise = H.L.bb;
    if (actors.length >= 2) { H.toAct = nextActor(H, H.btn, seats); return; }
    if (!H.runout) H.runFrom = from; // rue où les enchères se sont arrêtées (pour la mise en scène côté joueurs)
    H.runout = true; // tout le monde à tapis : on déroule
  }
  finish(H, seats, now, true);
}

function finish(H, seats, now, showdown) {
  H.done = true; H.toAct = -1; H.showdown = showdown; H.endTs = now;
  const stillIn = H.order.filter(s => live(H, s));
  H.winners = {}; H.pots = [];
  if (!showdown) { const w = stillIn[0]; seats[w].stack += H.pot; H.winners[w] = H.pot; H.pots.push({ amt: H.pot, elig: [w], ws: [w] }); return; }
  H.scores = {}; stillIn.forEach(s => { H.scores[s] = evalHand(H.hole[s].concat(H.board)); });
  // pots secondaires à partir des mises totales
  const levels = [...new Set(H.order.map(s => H.put[s]).filter(v => v > 0))].sort((a, b) => a - b);
  let prev = 0;
  levels.forEach(lv => {
    let amt = 0; H.order.forEach(s => { amt += Math.max(0, Math.min(H.put[s], lv) - prev); });
    const elig = stillIn.filter(s => H.put[s] >= lv);
    if (amt > 0) {
      if (!elig.length) { const last = H.pots[H.pots.length - 1]; if (last) last.amt += amt; else { const top = Math.max(...stillIn.map(s => H.put[s])); const el = stillIn.filter(s => H.put[s] === top); const best = Math.max(...el.map(s => H.scores[s])); H.pots.push({ amt, elig: el, ws: el.filter(s => H.scores[s] === best) }); } } // argent mort d'un joueur couché : va au dernier pot disputé
      else { const best = Math.max(...elig.map(s => H.scores[s])); const ws = elig.filter(s => H.scores[s] === best); H.pots.push({ amt, elig, ws }); }
    }
    prev = lv;
  });
  // fusionne les pots aux mêmes joueurs
  const merged = []; H.pots.forEach(p => { const m = merged.find(x => x.elig.join() === p.elig.join()); if (m) m.amt += p.amt; else merged.push(p); }); H.pots = merged;
  H.pots.forEach(p => {
    if (!p.ws.length) return;
    const share = Math.floor(p.amt / p.ws.length); let odd = p.amt - share * p.ws.length;
    // jeton en trop : au premier gagnant à gauche du bouton
    const ord = H.order.slice(1).concat(H.order.slice(0, 1)).filter(s => p.ws.includes(s));
    ord.forEach(s => { const g = share + (odd > 0 ? 1 : 0); if (odd > 0) odd--; seats[s].stack += g; H.winners[s] = (H.winners[s] || 0) + g; });
  });
}

// vue d'une main pour un joueur (cartes cachées des autres, sauf abattage / mode école / spectateur toutes cartes)
export function handView(H, seats, viewerSeat, showAll) {
  if (!H) return null;
  const v = { no: H.no, L: H.L, btn: H.btn, order: H.order, pos: H.pos, board: H.board.map(cStr), street: H.street, bets: H.bets, pot: H.pot, cur: H.cur, toAct: H.toAct,
    folded: H.folded, allin: H.allin, done: H.done, showdown: !!H.showdown, winners: H.winners || null, actions: H.actions.slice(-12).map(a => ({ st: a.st, seat: a.seat, type: a.type, amt: a.amt, to: a.to, allin: a.allin })),
    sbSeat: H.sbSeat, bbSeat: H.bbSeat, hole: {}, scores: null, returned: H.returned || null, runFrom: H.done && H.runout && H.showdown ? H.runFrom : undefined };
  H.order.forEach(s => {
    const mine = s === viewerSeat, sd = H.done && H.showdown && !H.folded[s];
    v.hole[s] = (mine || sd || showAll) ? H.hole[s].map(cStr) : (H.folded[s] ? null : ['??', '??']);
  });
  if (H.done && H.scores) { v.names = {}; Object.keys(H.scores).forEach(s => { v.names[s] = handName(H.scores[s]); }); }
  if (H.done && H.pots) v.pots = H.pots.map(p => ({ amt: p.amt, ws: p.ws, elig: p.elig }));
  if (viewerSeat >= 0 && H.toAct === viewerSeat && !H.done) {
    v.me = { toCall: toCall(H, viewerSeat, seats), canRaise: canRaise(H, viewerSeat, seats), min: minRaiseTo(H, viewerSeat, seats), max: maxRaiseTo(H, viewerSeat, seats), pot: potTotal(H) };
  }
  return v;
}

// enregistrement complet d'une main terminée (toutes cartes), pour la revue et l'analyse
export function handRecord(H, seats, names, tourney) {
  return { no: H.no, tid: tourney.id, tname: tourney.name, table: H.tableId, ts: H.ts, end: H.endTs, L: H.L, btn: H.btn, order: H.order, pos: H.pos, sb: H.sbSeat, bb: H.bbSeat,
    ante: H.ante || 0, anteBy: H.anteBy, players: H.order.map(s => ({ seat: s, id: H.ids[s], name: names[H.ids[s]] || H.ids[s], stack: H.st0[s], cards: H.hole[s].map(cStr), pos: H.pos[s] })),
    actions: H.actions.map(a => ({ st: a.st, seat: a.seat, type: a.type, amt: a.amt, to: a.to, allin: a.allin, t: a.t, potBefore: a.potBefore, toCall: a.toCall, bet0: a.bet0, auto: a.auto || undefined })),
    board: H.board.map(cStr), showdown: !!H.showdown, scores: H.scores ? Object.fromEntries(Object.entries(H.scores).map(([s, v]) => [s, handName(v)])) : null,
    winners: H.winners, pots: H.pots, folded: H.folded, deck: H.deckOrder, returned: H.returned || null, end_stacks: Object.fromEntries(H.order.map(s => [s, seats[s] ? seats[s].stack : 0])) };
}
