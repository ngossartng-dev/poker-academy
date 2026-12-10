// Adversaires simulés : mêmes profils que la table « Club » de l'appli (fantasque, large-passif, régulier, station)
import { evalHand, handCode, cRank, cSuit, toCall, canRaise, minRaiseTo, maxRaiseTo, potTotal } from './engine.js';
import { ORDER } from './order.js';

export const PROFILES = {
  fan: { name: 'Fantasque', vpip: 0.38, pfr: 0.15, agg: 0.45, bluff: 0.14, sticky: 0.55, limp: 0.5, wild: true },
  lp: { name: 'Large-passif', vpip: 0.35, pfr: 0.10, agg: 0.25, bluff: 0.05, sticky: 0.65, limp: 0.6 },
  reg: { name: 'Régulier', vpip: 0.18, pfr: 0.15, agg: 0.6, bluff: 0.10, sticky: 0.4, limp: 0 },
  station: { name: 'Station', vpip: 0.40, pfr: 0.06, agg: 0.15, bluff: 0.02, sticky: 0.9, limp: 0.7 }
};
export const MIX = ['fan', 'lp', 'reg', 'fan', 'station', 'lp', 'reg', 'fan', 'reg'];
export const BOT_NAMES = ['Ludo', 'Sabrina', 'Marco', 'Gégé', 'Nadia', 'Bruno', 'Coralie', 'Didier', 'Fanfan', 'Jojo', 'Karine', 'Momo', 'Amandine', 'Bastien', 'Béa', 'Cédric', 'Chantal', 'Damien'];

// rang de force d'une main (0 = meilleure, 1 = pire), en part des combinaisons
const PCT = {}; (() => { let acc = 0; ORDER.forEach(h => { acc += h.length === 2 ? 6 : h[2] === 's' ? 4 : 12; PCT[h] = acc / 1326; }); })();

function equity(hole, board, nOpp, iters, rand) {
  const used = new Set(hole.concat(board)), pool = []; for (let c = 0; c < 52; c++) if (!used.has(c)) pool.push(c);
  let win = 0;
  for (let it = 0; it < iters; it++) {
    const p = pool.slice(); let n = p.length; const take = () => { const i = Math.floor(rand() * n); const v = p[i]; p[i] = p[n - 1]; n--; return v; };
    const b = board.slice(); const opp = []; for (let o = 0; o < nOpp; o++) opp.push([take(), take()]);
    while (b.length < 5) b.push(take());
    const me = evalHand(hole.concat(b)); let ties = 0, lose = false;
    for (let o = 0; o < nOpp; o++) { const s = evalHand(opp[o].concat(b)); if (s > me) { lose = true; break; } if (s === me) ties++; }
    if (!lose) win += 1 / (ties + 1);
  }
  return win / iters;
}

// décision d'un adversaire simulé : { type, amount }
export function botDecide(H, seats, s, prof, rand) {
  const P = PROFILES[prof] || PROFILES.reg, me = seats[s], tc = toCall(H, s, seats), pot = potTotal(H), bb = H.L.bb;
  const hole = H.hole[s], code = handCode(hole[0], hole[1]), pct = PCT[code];
  const raiseTo = to => { if (!canRaise(H, s, seats)) return tc > 0 ? { type: 'call' } : { type: 'check' }; return { type: 'raise', amount: Math.max(minRaiseTo(H, s, seats), Math.min(maxRaiseTo(H, s, seats), Math.round(to / 100) * 100 || to)) }; };
  const effBB = Math.min(me.stack + H.bets[s], Math.max(...H.order.filter(o => o !== s && !H.folded[o]).map(o => seats[o].stack + H.bets[o]))) / bb;
  if (H.street === 0) {
    const raised = H.cur > bb, nRaises = H.actions.filter(a => a.st === 0 && a.type === 'raise').length;
    // tapis court : on pousse ou on se couche
    if (effBB <= 12) {
      const push = pct < (raised ? 0.12 : 0.30) * (0.7 + P.vpip);
      if (push) return { type: 'raise', amount: maxRaiseTo(H, s, seats) };
      return tc === 0 ? { type: 'check' } : { type: 'fold' };
    }
    if (!raised) {
      if (pct < P.pfr * 1.1) return raiseTo(bb * (P.wild ? [2, 2.5, 3, 4][Math.floor(rand() * 4)] : 2.5) + bb * H.actions.filter(a => a.st === 0 && a.type === 'call').length);
      if (pct < P.vpip && rand() < (P.limp || 0.1)) return tc === 0 ? { type: 'check' } : { type: 'call' };
      return tc === 0 ? { type: 'check' } : { type: 'fold' };
    }
    // face à une relance
    const top3 = 0.035 + P.agg * 0.03, callW = P.vpip * (nRaises > 1 ? 0.25 : 0.55) * (0.6 + P.sticky * 0.6);
    if (pct < top3) return raiseTo(H.cur * (nRaises > 1 ? 2.3 : 3));
    if (pct < callW && tc <= me.stack * 0.35) return { type: 'call' };
    if (pct < callW * 0.5) return { type: 'call' };
    return { type: 'fold' };
  }
  const nOpp = H.order.filter(o => o !== s && !H.folded[o]).length;
  const eq = equity(hole, H.board, nOpp, 160, rand);
  const odds = tc > 0 ? tc / (pot + tc) : 0;
  const strong = eq > 0.72, good = eq > 0.5;
  if (tc === 0) {
    if (strong && rand() < 0.4 + P.agg * 0.6) return raiseTo(pot * (rand() < 0.5 ? 0.5 : 0.75));
    if (good && rand() < P.agg * 0.7) return raiseTo(pot * 0.5);
    if (rand() < P.bluff) return raiseTo(pot * 0.4);
    return { type: 'check' };
  }
  if (strong && rand() < P.agg * 0.5) return raiseTo(H.cur * 2.8);
  if (eq + P.sticky * 0.12 > odds + 0.05) return { type: 'call' };
  if (rand() < P.bluff * 0.3) return { type: 'call' };
  return { type: 'fold' };
}
