import { newHand, act } from '../src/engine.js';
import { botDecide, MIX } from '../src/bots.js';
let seed = 12345; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
let bad = 0, hands = 0;
for (let game = 0; game < 40; game++) {
  const n = 2 + (game % 8);
  const seats = Array(9).fill(null); for (let i = 0; i < n; i++) seats[i * (9 / n | 0)] = { id: 'p' + i, stack: 20000 };
  const total = () => seats.reduce((t, x) => t + (x ? x.stack : 0), 0);
  let btn = 0, L = { n: 1, sb: 100, bb: 200, ante: game % 3 === 0 ? 200 : 0 };
  for (let h = 0; h < 400; h++) {
    const alive = seats.filter(x => x && x.stack > 0).length; if (alive < 2) break;
    do { btn = (btn + 1) % 9; } while (!seats[btn] || seats[btn].stack <= 0);
    if (h % 30 === 29) L = { n: L.n + 1, sb: L.sb * 2, bb: L.bb * 2, ante: L.ante ? L.bb * 2 : 0 };
    const t0 = total();
    const H = newHand({ no: h, tableId: 1, seats, btn, L, rand, now: 0 }); hands++;
    let guard = 0;
    while (!H.done && guard++ < 200) {
      const s = H.toAct; if (s < 0) { console.log('stuck', h); bad++; break; }
      const d = botDecide(H, seats, s, MIX[s % MIX.length], rand);
      const e = act(H, seats, s, d.type, d.amount, 0); if (e) { const e2 = act(H, seats, s, 'call', 0, 0); if (e2) { console.log('err', e, e2); bad++; break; } }
    }
    if (!H.done) { console.log('not done', game, h); bad++; break; }
    const t1 = total(); if (t1 !== t0) { console.log('chips', game, h, t0, t1, H.pot, JSON.stringify(H.pots), JSON.stringify(H.put), 'folded', JSON.stringify(H.folded), 'allin', JSON.stringify(H.allin), H.showdown, JSON.stringify(H.returned), JSON.stringify(H.winners)); bad++; break; }
    if (H.board.length !== 5 && H.showdown) { console.log('board', H.board.length); bad++; }
  }
}
console.log('hands', hands, 'bad', bad);
