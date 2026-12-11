import { newHand, act, handRecord } from '../src/engine.js';
import { botDecide, MIX } from '../src/bots.js';
import fs from 'fs'; import vm from 'vm';
const ctx = { console, Math, Date, JSON, Set, Object, Array, String, Number, parseFloat, parseInt, isNaN };
ctx.window = ctx; ctx.localStorage = { getItem() { return null; }, setItem() {} }; ctx.document = { addEventListener() {}, documentElement: {} };
vm.createContext(ctx);
for (const f of ['yo/data.js', 'yo/bvb.js', 'yo/clubpre.js', 'yo/core.js', 'yo-live.js']) vm.runInContext(fs.readFileSync('public/' + f, 'utf8'), ctx);
let seed = 99; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const seats = Array(9).fill(null); const names = {};
['NICO','YO','JR','GREG','SIM','JUJU','BASTOSS'].forEach((n, i) => { seats[i] = { id: 'h' + i, stack: 20000 }; names['h' + i] = n; });
const T = { id: 't1', name: 'Test' }; const recs = []; let btn = 0;
for (let h = 1; h <= 60; h++) {
  if (seats.filter(x => x && x.stack > 0).length < 2) break;
  do { btn = (btn + 1) % 9; } while (!seats[btn] || seats[btn].stack <= 0);
  const H = newHand({ no: h, tableId: 1, seats, btn, L: { n: 1, sb: 100, bb: 200, ante: 0 }, rand, now: 0 });
  while (!H.done) { const d = botDecide(H, seats, H.toAct, MIX[H.toAct], rand); if (act(H, seats, H.toAct, d.type, d.amount, 0)) act(H, seats, H.toAct, 'call', 0, 0); }
  const r = handRecord(H, seats, names, T); r.level = 1; recs.push(r);
}
const t0 = Date.now(); const R = ctx.PA_YO_LIVE.analyzeTournament(recs); console.log('ms', Date.now() - t0);
const ex = R.byHand[recs[3].no]; for (const k in ex) console.log(k, JSON.stringify(ex[k]));
for (const n in R.per) { const T = R.per[n]; console.log(n, T.hands, 'vpip', T.vpip, 'pfr', T.pfr, 'range', T.rangeOk + '/' + T.rangeN, 'size', T.sizeOk + '/' + T.sizeN, 'q', T.quality, 'donk', T.donk, 'cbet', T.cbet + '/' + T.cbetO, T.leaks); }
let lv = {}; Object.values(R.byHand).forEach(nn => Object.values(nn).forEach(L => L.forEach(x => { lv[x.tag + ':' + x.lvl] = (lv[x.tag + ':' + x.lvl] || 0) + 1; }))); console.log(lv);
const samples = []; Object.values(R.byHand).forEach(nn => Object.values(nn).forEach(L => L.forEach(x => { if (samples.length < 14 && !samples.some(s => s.tag === x.tag && s.lvl === x.lvl)) samples.push(x); }))); samples.forEach(s => console.log(s.lvl, s.tag, s.txt));
