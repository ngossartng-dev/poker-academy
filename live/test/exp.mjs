import { newHand, act, handRecord } from '../src/engine.js';
import { botDecide, MIX } from '../src/bots.js';
import { winamaxExport } from '../src/export.js';
import fs from 'fs';
let seed = 7; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const seats = Array(9).fill(null); const names = {};
['NICO','YO','JR','GREG','SIM','JUJU'].forEach((n, i) => { seats[i] = { id: 'h' + i, stack: 20000 }; names['h' + i] = n; });
const T = { id: 't1', name: 'Test du samedi' }; const recs = []; let btn = 0;
for (let h = 1; h <= 30; h++) {
  do { btn = (btn + 1) % 9; } while (!seats[btn] || seats[btn].stack <= 0);
  if (seats.filter(x => x && x.stack > 0).length < 2) break;
  const H = newHand({ no: h, tableId: 1, seats, btn, L: { n: 1, sb: 100, bb: 200, ante: 0 }, rand, now: Date.UTC(2026, 11, 12, 20, 0, h) });
  while (!H.done) { const d = botDecide(H, seats, H.toAct, MIX[H.toAct], rand); if (act(H, seats, H.toAct, d.type, d.amount, 0)) act(H, seats, H.toAct, 'call', 0, 0); }
  const r = handRecord(H, seats, names, T); r.level = 1; recs.push(r);
}
const txt = winamaxExport(T, recs); fs.writeFileSync('/tmp/exp.txt', txt); console.log(txt.slice(0, 1800));
