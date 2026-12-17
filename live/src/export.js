// Export au format des historiques Winamax : l'appli Poker Academy (Analyser › Review de tournoi) sait le lire.
// Chaque main est écrite une fois par joueur (« Dealt to … ») : la Review rassemble les fichiers, donc on voit toutes les cartes.
const pad = n => (n < 10 ? '0' : '') + n;
function dstr(t) { const d = new Date(t); return d.getUTCFullYear() + '/' + pad(d.getUTCMonth() + 1) + '/' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()) + ' UTC'; }
const ST = ['PRE-FLOP', 'FLOP', 'TURN', 'RIVER'];

function handText(T, h, heroSeat) {
  const name = s => (h.players.find(p => p.seat === s) || {}).name || ('Siège ' + (s + 1));
  const L = h.L, blinds = L.ante ? `${L.ante}/${L.sb}/${L.bb}` : `${L.sb}/${L.bb}`;
  const out = [];
  out.push(`Winamax Poker - Tournament "${T.name}" buyIn: 0€ + 0€ level: ${h.level || L.n} - HandId: #${T.id}-${h.no}-${Math.floor(h.ts / 1000)} - Holdem no limit (${blinds}) - ${dstr(h.ts)}`);
  out.push(`Table: '${T.name}(${T.id})#${h.table}' 9-max (real money) Seat #${h.btn + 1} is the button`);
  h.players.slice().sort((a, b) => a.seat - b.seat).forEach(p => out.push(`Seat ${p.seat + 1}: ${p.name} (${p.stack})`));
  out.push('*** ANTE/BLINDS ***');
  if (h.ante && h.anteBy !== undefined) out.push(`${name(h.anteBy)} posts ante ${h.ante}`);
  const hero = h.players.find(p => p.seat === heroSeat);
  let street = 0, betOn = {}, raised = false;
  h.actions.forEach(a => {
    if (a.type === 'sb') { out.push(`${name(a.seat)} posts small blind ${a.amt}`); return; }
    if (a.type === 'bb') { out.push(`${name(a.seat)} posts big blind ${a.amt}`); if (hero) out.push(`Dealt to ${hero.name} [${hero.cards.join(' ')}]`); out.push('*** PRE-FLOP *** '); return; }
    if (a.st !== street) {
      street = a.st; raised = false;
      const b = h.board;
      if (street === 1) out.push(`*** FLOP *** [${b.slice(0, 3).join(' ')}]`);
      if (street === 2) out.push(`*** TURN *** [${b.slice(0, 3).join(' ')}][${b[3]}]`);
      if (street === 3) out.push(`*** RIVER *** [${b.slice(0, 4).join(' ')}][${b[4]}]`);
    }
    const allin = a.allin ? ' and is all-in' : '';
    if (a.type === 'fold') out.push(`${name(a.seat)} folds`);
    else if (a.type === 'check') out.push(`${name(a.seat)} checks`);
    else if (a.type === 'call') out.push(`${name(a.seat)} calls ${a.amt}${allin}`);
    else if (a.type === 'raise') {
      const facing = a.toCall > 0 || street === 0;
      if (!facing && !raised) out.push(`${name(a.seat)} bets ${a.amt}${allin}`);
      else out.push(`${name(a.seat)} raises ${Math.max(0, a.to - ((a.bet0 || 0) + (a.toCall || 0)))} to ${a.to}${allin}`);
      raised = true;
    }
  });
  // cartes restantes si tout le monde était à tapis
  const b = h.board;
  if (street < 1 && b.length >= 3) out.push(`*** FLOP *** [${b.slice(0, 3).join(' ')}]`);
  if (street < 2 && b.length >= 4) out.push(`*** TURN *** [${b.slice(0, 3).join(' ')}][${b[3]}]`);
  if (street < 3 && b.length >= 5) out.push(`*** RIVER *** [${b.slice(0, 4).join(' ')}][${b[4]}]`);
  if (h.showdown) {
    out.push('*** SHOW DOWN ***');
    h.players.forEach(p => { if (!h.folded[p.seat]) out.push(`${p.name} shows [${p.cards.join(' ')}] (${(h.scores || {})[p.seat] || ''})`); });
  }
  Object.entries(h.winners || {}).forEach(([s, amt]) => out.push(`${name(+s)} collected ${amt} from pot`));
  out.push('*** SUMMARY ***');
  const total = Object.values(h.winners || {}).reduce((x, y) => x + y, 0);
  out.push(`Total pot ${total} | No rake`);
  if (b.length) out.push(`Board: [${b.join(' ')}]`);
  Object.entries(h.winners || {}).forEach(([s, amt]) => out.push(`Seat ${+s + 1}: ${name(+s)} won ${amt}`));
  return out.join('\n');
}

export function winamaxExport(T, hands, only) {
  const blocks = [];
  hands.sort((a, b) => a.no - b.no).forEach(h => h.players.forEach(p => { if (!only || p.name === only) blocks.push(handText(T, h, p.seat)); }));
  return blocks.join('\n\n\n') + '\n';
}
