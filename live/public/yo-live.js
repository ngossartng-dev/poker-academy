/* Poker Academy Live — l'analyse de Yo, cartes sur table.
   Utilise le moteur de ranges de l'appli (data.js, bvb.js, clubpre.js, core.js : la range du club de Lionel).
   Pour chaque décision : un mot rapide (range, taille, donk bet, cote) ; pour le tournoi : un bilan par joueur. */
(function () {
  'use strict';
  const RCH = '23456789TJQKA', SCH = 'cdhs';
  const cid = c => RCH.indexOf(c[0]) * 4 + SCH.indexOf(c[1]);
  const rk = c => c >> 2, su = c => c & 3;
  function evalHand(cards) {
    const cnt = new Array(13).fill(0), suits = [[], [], [], []]; let mask = 0, i;
    for (i = 0; i < cards.length; i++) { const r = rk(cards[i]); cnt[r]++; suits[su(cards[i])].push(r); mask |= 1 << r; }
    const sh = m => { for (let h = 12; h >= 4; h--) if (((m >> (h - 4)) & 31) === 31) return h; if ((m & 0x100F) === 0x100F) return 3; return -1; };
    for (i = 0; i < 4; i++) if (suits[i].length >= 5) { let fm = 0; suits[i].forEach(r => { fm |= 1 << r; }); const s = sh(fm); if (s >= 0) return 8e10 + s; const f = suits[i].slice().sort((a, b) => b - a); return 5e10 + f[0] * 28561 + f[1] * 2197 + f[2] * 169 + f[3] * 13 + f[4]; }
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
  // équité réelle de chaque main encore en jeu (cartes connues), board complété au hasard
  function equities(holes, board, iters) {
    const used = new Set(), H = holes.map(h => h.map(cid)), B = board.map(cid);
    H.forEach(h => h.forEach(c => used.add(c))); B.forEach(c => used.add(c));
    const pool = []; for (let c = 0; c < 52; c++) if (!used.has(c)) pool.push(c);
    const win = H.map(() => 0), need = 5 - B.length;
    if (need === 0) iters = 1;
    let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let it = 0; it < iters; it++) {
      const p = pool.slice(), b = B.slice(); let n = p.length;
      for (let k = 0; k < need; k++) { const j = Math.floor(rnd() * n); b.push(p[j]); p[j] = p[n - 1]; n--; }
      const sc = H.map(h => evalHand(h.concat(b))), best = Math.max(...sc), w = sc.filter(s => s === best).length;
      sc.forEach((s, i) => { if (s === best) win[i] += 1 / w; });
    }
    return win.map(x => x / iters);
  }
  function handCode(cards) {
    if (!cards || !cards[0] || cards[0][0] === '?') return null; // cartes cachées (pendant la partie)
    const a = cards[0], b = cards[1], ra = RCH.indexOf(a[0]), rb = RCH.indexOf(b[0]);
    if (ra === rb) return a[0] + a[0];
    const hi = ra > rb ? a : b, lo = ra > rb ? b : a;
    return hi[0] + lo[0] + (a[1] === b[1] ? 's' : 'o');
  }
  const PFR = { UTG: 'UTG', 'UTG+1': 'UTG+1', MP: 'MP', LJ: 'LJ', HJ: 'HJ (hijack)', CO: 'CO (cut-off)', BTN: 'bouton', SB: 'petite blinde', BB: 'grosse blinde' };
  const pfr = p => PFR[p] || p;
  const hn = c => { const r = x => x === 'T' ? '10' : x; return c.length === 2 ? r(c[0]) + r(c[1]) : r(c[0]) + '-' + r(c[1]) + c[2]; };
  const pct = x => Math.round(x * 100) + ' %';
  const bbx = (x, bb) => (Math.round(x / bb * 10) / 10).toString().replace('.', ',') + ' BB';
  const ACT_FR = { fold: 'se coucher', raise: 'relancer', limp: 'limper', allin: 'faire tapis', call: 'payer', fourbet: 'sur-relancer (4-bet)', check: 'checker' };
  const SIT_FR = { open: 'ouvrir', iso: 'face à un limper', def: 'face à une ouverture', squeeze: 'face à une ouverture payée', vs3bet: 'face à un 3-bet', callshove: 'face à un tapis' };
  // ordre de parole après le flop (pour savoir qui est en position)
  const POST_ORDER = ['SB', 'BB', 'UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN'];
  const inPos = (a, b) => POST_ORDER.indexOf(a) > POST_ORDER.indexOf(b);

  function rangeVerdict(s, code, given) {
    const PA = window.PA; if (!PA || !PA.actionFor) return null;
    let want; try { want = PA.actionFor('club', s, code); } catch (e) { return null; }
    if (!want) return null;
    const norm = x => x === 'fourbet' ? 'raise' : x;
    let w = norm(want), g = given;
    if (w === 'allin' && g === 'raise' && s.type === 'open' && s.bb < 20) g = 'allin';
    if (w === 'raise' && g === 'allin' && s.type !== 'open') g = 'raise';
    if (w === 'call' && g === 'check') g = 'call';
    if (g === w) return { ok: true, want, given };
    let note = null; try { const j = PA.judge('club', { sit: s, hand: code, answer: want }, given === 'check' ? 'call' : given); if (j && j.ok) return { ok: true, want, given }; note = j && j.note ? j.note.replace(/ ?\(avec l[’']ante\)/g, '') : null; if (j && j.kind === 'style') note = 'Pas dans la range du club, mais un profil ' + (j.profiles || []).map(p => ({ nit: 'serré', tag: 'TAG', equilibre: 'équilibré', lag: 'large (LAG)' }[p] || p)).join(' ou ') + ' le ferait.'; } catch (e) {}
    const enter = x => x !== 'fold' && x !== 'check';
    const kind = !enter(w) && enter(g) ? 'loose' : enter(w) && !enter(g) ? 'tight' : 'other';
    return { ok: false, want, given, kind, note };
  }

  // ---------- analyse d'une main : une note par décision ----------
  function analyzeHand(h) {
    const bb = h.L.bb, P = {}; h.players.forEach(p => { P[p.seat] = p; });
    const notes = {}; // index d'action -> { lvl, txt, tag }
    const add = (i, lvl, txt, tag) => { (notes[i] = notes[i] || []).push({ lvl, txt, tag }); };
    const stats = {}; h.players.forEach(p => { stats[p.seat] = { vpip: 0, pfr: 0, limp: 0, b3: 0, b3o: 0, rangeOk: 0, rangeN: 0, sizeOk: 0, sizeN: 0, cbet: 0, cbetO: 0, cbetSz: [], openSz: [], donk: 0, errs: [] }; });
    const live = {}; h.players.forEach(p => { live[p.seat] = true; });
    // avant le flop
    let raises = 0, limpers = 0, callers = 0, lastTo = bb, opener = null, lastRaiser = null, threeB = null, openerAllin = false;
    const first = {};
    const othersFolded = i => h.actions.slice(0, i).filter(a => a.st === 0 && a.type === 'fold').length;
    h.actions.forEach((a, i) => {
      if (a.st !== 0 || a.type === 'sb' || a.type === 'bb') return;
      const p = P[a.seat], S = stats[a.seat], code = handCode(p.cards), stBB = Math.round(p.stack / bb * 10) / 10, pos = p.pos;
      if (a.auto) { first[a.seat] = true; add(i, 'info', 'Action automatique : le joueur n’a pas parlé à temps (absent). Pas compté dans l’analyse.', 'auto'); if (a.type === 'fold') live[a.seat] = false; return; }
      const allin = a.allin || (a.type === 'raise' && a.to >= p.stack * 0.95);
      let given = a.type === 'raise' ? (allin ? 'allin' : 'raise') : a.type;
      if (!first[a.seat]) {
        first[a.seat] = true;
        let s = null, ctx;
        if (raises === 0) {
          if (limpers === 0) { ctx = 'open'; if (pos !== 'BB') s = { type: 'open', pos, bb: stBB }; if (pos === 'SB' && othersFolded(i) === h.players.length - 2) s.bvb = true; if (a.type === 'call') given = 'limp'; }
          else { ctx = 'iso'; s = { type: 'iso', pos, bb: stBB }; if (pos === 'BB' && a.type === 'check') given = 'call'; if (a.type === 'call') given = 'call'; if (pos === 'BB' && limpers === 1 && P[h.sb] && h.actions.some(x => x.st === 0 && x.seat === h.sb && x.type === 'call')) s.bvb = true; }
        } else if (raises === 1) {
          const op = P[opener];
          if (openerAllin) { ctx = 'callshove'; s = { type: 'callshove', pos, opener: op.pos, bb: stBB }; }
          else if (callers === 0) { ctx = 'def'; s = { type: 'def', pos, opener: op.pos, bb: stBB }; if (pos === 'BB' && op.pos === 'SB') s.bvb = true; S.b3o++; }
          else { ctx = 'squeeze'; s = { type: 'squeeze', pos, bb: stBB }; S.b3o++; }
        }
        if (a.type === 'call' || a.type === 'raise') S.vpip = 1;
        if (a.type === 'raise') S.pfr = 1;
        if (ctx === 'open' && a.type === 'call' && pos !== 'BB') S.limp = 1;
        if ((ctx === 'def' || ctx === 'squeeze') && a.type === 'raise') S.b3 = 1;
        if (s && code && !(pos === 'BB' && ctx === 'open')) {
          const v = rangeVerdict(s, code, given);
          if (v) {
            S.rangeN++;
            const ou = `${pfr(pos)}, ${stBB.toString().replace('.', ',')} BB`;
            if (v.ok) { S.rangeOk++; add(i, 'ok', given === 'fold' ? `Couché avec ${hn(code)} : correct, hors de ta range (${ou}).` : `${hn(code)} ${SIT_FR[s.type] ? '(' + SIT_FR[s.type] + ')' : ''} : dans ta range, ${ACT_FR[v.want] || v.want} est le bon choix (${ou}).`, 'range'); }
            else {
              const msg = v.kind === 'loose' ? `Attention : ${hn(code)} ne se joue pas ici (${ou}). La range du club dit de ${ACT_FR[v.want] || v.want}.` : v.kind === 'tight' ? `${hn(code)} est dans ta range (${ou}) : il fallait ${ACT_FR[v.want] || v.want}, pas ${ACT_FR[given] || given}.` : `Avec ${hn(code)} (${ou}), la range du club dit de ${ACT_FR[v.want] || v.want}, pas ${ACT_FR[given] || given}.`;
              add(i, given === 'limp' ? 'bad' : 'bad', msg + (v.note ? ' ' + v.note : '') + (given === 'limp' ? ' Le limp est rarement le bon plan : ouvre ou couche-toi.' : ''), 'range');
              S.errs.push({ no: h.no, i, txt: msg });
            }
          }
        }
      } else if (a.seat === opener && raises === 2 && threeB !== null && !stats[a.seat].v3done) {
        stats[a.seat].v3done = 1;
        const s = { type: 'vs3bet', pos, opener: P[threeB].pos, bb: stBB };
        const v = code ? rangeVerdict(s, code, a.type === 'raise' ? (allin ? 'allin' : 'fourbet') : a.type) : null;
        if (v) { stats[a.seat].rangeN++; if (v.ok) { stats[a.seat].rangeOk++; add(i, 'ok', `Face au 3-bet avec ${hn(code)} : ${ACT_FR[v.want] || v.want}, conforme à la range du club.`, 'range'); } else { const msg = `Face au 3-bet avec ${hn(code)}, la range du club dit de ${ACT_FR[v.want] || v.want}.`; add(i, 'bad', msg, 'range'); stats[a.seat].errs.push({ no: h.no, i, txt: msg }); } }
      }
      // tailles avant le flop
      if (a.type === 'raise' && !allin) {
        const S2 = stats[a.seat];
        if (raises === 0) {
          const sz = a.to / bb, want = pos === 'SB' ? 3 : 2 + limpers;
          S2.openSz.push(sz); S2.sizeN++;
          if (limpers > 0) { if (sz < 2.5 + limpers) { add(i, 'warn', `Isolement à ${bbx(a.to, bb)} : un peu petit. Repère : 3 BB + 1 BB par limper (${3 + limpers} BB).`, 'size'); S2.errs.push({ no: h.no, i, txt: 'Isolement trop petit' }); } else S2.sizeOk++; }
          else if (sz > want + 1.5) { add(i, 'warn', `Ouverture à ${bbx(a.to, bb)} : trop gros. Au club on ouvre à ${want} BB${pos === 'SB' ? ' depuis la petite blinde' : ''}.`, 'size'); S2.errs.push({ no: h.no, i, txt: `Ouverture à ${bbx(a.to, bb)}` }); }
          else { S2.sizeOk++; add(i, 'ok', `Taille d’ouverture : ${bbx(a.to, bb)}, bien.`, 'size'); }
        } else if (raises === 1) {
          const mult = a.to / lastTo, ip = inPos(pos, P[opener].pos), want = ip ? 3 : 4; S2.sizeN++;
          if (stBB < 40 && pos !== 'BB') { add(i, 'bad', `Règle du club : sous 40 BB (tu as ${bbx(p.stack, bb)}), la sur-relance se fait à tapis.`, 'size'); S2.errs.push({ no: h.no, i, txt: '3-bet pas à tapis sous 40 BB' }); }
          else if (mult < want - 0.8 || mult > want + 1.5) { add(i, 'warn', `3-bet à ×${mult.toFixed(1).replace('.', ',')} : repère ×${want} ${ip ? 'en position' : 'hors de position'} (${bbx(lastTo * want, bb)}).`, 'size'); S2.errs.push({ no: h.no, i, txt: `3-bet ×${mult.toFixed(1).replace('.', ',')}` }); }
          else { S2.sizeOk++; add(i, 'ok', `3-bet à ×${mult.toFixed(1).replace('.', ',')} : bonne taille.`, 'size'); }
        } else if (raises === 2) {
          const mult = a.to / lastTo; S2.sizeN++;
          if (mult < 2 || mult > 3) { add(i, 'warn', `4-bet à ×${mult.toFixed(1).replace('.', ',')} : repère ×2,2 à ×2,5 (ou tapis).`, 'size'); S2.errs.push({ no: h.no, i, txt: `4-bet ×${mult.toFixed(1).replace('.', ',')}` }); }
          else { S2.sizeOk++; add(i, 'ok', `4-bet à ×${mult.toFixed(1).replace('.', ',')} : bonne taille.`, 'size'); }
        }
      }
      if (a.type === 'fold') live[a.seat] = false;
      if (a.type === 'raise') { raises++; if (raises === 1) { opener = a.seat; openerAllin = allin; } if (raises === 2) threeB = a.seat; lastRaiser = a.seat; callers = 0; lastTo = a.to; }
      else if (a.type === 'call') { if (raises === 0) limpers++; else callers++; }
    });
    // après le flop
    let prevAgg = lastRaiser;
    for (let st = 1; st <= 3; st++) {
      const A = h.actions.map((a, i) => [a, i]).filter(x => x[0].st === st); if (!A.length) continue;
      let streetAgg = null; const acted = {};
      A.forEach(([a, i]) => {
        const p = P[a.seat], S = stats[a.seat], pot = a.potBefore || 0;
        const board = h.board.slice(0, st + 2);
        if (st === 1 && a.seat === lastRaiser && !streetAgg && !acted[a.seat]) S.cbetO++;
        if (a.type === 'raise' && a.toCall === 0 && !streetAgg) {
          const pc = pot ? a.amt / pot : 0, pcT = Math.round(pc * 100);
          if (prevAgg !== null && prevAgg !== a.seat && live[prevAgg] && !acted[prevAgg]) { S.donk++; add(i, 'warn', `Donk bet : tu mises (${pcT} % du pot) devant ${P[prevAgg].name}, qui avait l’initiative. En général, on checke vers l’agresseur.`, 'donk'); S.errs.push({ no: h.no, i, txt: 'Donk bet' }); }
          else if (st === 1 && a.seat === lastRaiser) { S.cbet++; S.cbetSz.push(pc); add(i, pc < 0.2 || (pc > 1.2 && !a.allin) ? 'warn' : 'ok', `C-bet de ${pcT} % du pot${pc < 0.2 ? ' : très petit, il donne une très bonne cote' : pc > 1.2 && !a.allin ? ' : sur-mise, à réserver aux mains très fortes ou aux bluffs bien choisis' : ''}.`, 'size'); }
          else { S.sizeN++; if (pc < 0.2 && !a.allin) { add(i, 'warn', `Mise de ${pcT} % du pot : très petite, l’adversaire paie avec presque tout.`, 'size'); S.errs.push({ no: h.no, i, txt: `Mise ${pcT} % du pot` }); } else if (pc > 1.5 && !a.allin) { add(i, 'warn', `Mise de ${pcT} % du pot : sur-mise. Repère : 1/3 à 3/4 du pot.`, 'size'); S.errs.push({ no: h.no, i, txt: `Sur-mise ${pcT} %` }); } else { S.sizeOk++; add(i, 'info', `Mise de ${pcT} % du pot.`, 'size'); } }
          streetAgg = a.seat;
        } else if (a.type === 'raise') {
          const facing = a.bet0 + a.toCall, mult = facing ? a.to / facing : 0; S.sizeN++;
          if (!a.allin && mult < 2) { add(i, 'warn', `Relance à ×${mult.toFixed(1).replace('.', ',')} : relance minimum, elle donne une super cote. Repère : ×2,5 à ×3.`, 'size'); S.errs.push({ no: h.no, i, txt: 'Relance minimum' }); }
          else { S.sizeOk++; add(i, 'info', `Relance à ${a.allin ? 'tapis' : '×' + mult.toFixed(1).replace('.', ',')}.`, 'size'); }
          streetAgg = a.seat;
        } else if ((a.type === 'call' || a.type === 'fold') && a.toCall > 0) {
          const opp = h.players.filter(q => q.seat !== a.seat && live[q.seat]);
          if (!handCode(p.cards) || opp.some(q => !handCode(q.cards))) { if (a.type === 'fold') live[a.seat] = false; acted[a.seat] = true; return; } // cartes adverses inconnues : pas de calcul
          const eq = equities([p.cards].concat(opp.map(q => q.cards)), board, 400)[0];
          const need = a.toCall / (pot + a.toCall);
          if (a.type === 'call') add(i, eq < need - 0.15 ? 'warn' : 'info', `Tu paies ${pct(need)} du pot final ; cartes sur table, tu avais ${pct(eq)}.${eq < need - 0.15 ? ' Appel cher.' : ''}`, 'odds');
          else if (eq > need + 0.25) add(i, 'info', `Couché alors que tu avais ${pct(eq)} (il fallait ${pct(need)}) : cartes sur table, tu étais devant.`, 'odds');
        }
        if (a.type === 'fold') live[a.seat] = false;
        acted[a.seat] = true;
      });
      if (streetAgg !== null) prevAgg = streetAgg;
    }
    // tapis : équité au moment où tout le monde est à tapis
    return { notes, stats };
  }

  // ---------- bilan du tournoi ----------
  function analyzeTournament(hands, botNames) {
    const per = {}, byHand = {};
    hands.forEach(h => {
      const r = analyzeHand(h); byHand[h.no] = r.notes;
      h.players.forEach(p => {
        if (p.bot || (botNames && botNames.has(p.name))) return;
        const s = r.stats[p.seat], T = per[p.name] = per[p.name] || { name: p.name, hands: 0, vpip: 0, pfr: 0, limp: 0, b3: 0, b3o: 0, rangeOk: 0, rangeN: 0, sizeOk: 0, sizeN: 0, cbet: 0, cbetO: 0, cbetSz: [], openSz: [], donk: 0, errs: [], won: 0, big: [] };
        T.hands++; ['vpip', 'pfr', 'limp', 'b3', 'b3o', 'rangeOk', 'rangeN', 'sizeOk', 'sizeN', 'cbet', 'cbetO', 'donk'].forEach(k => { T[k] += s[k] || 0; });
        T.cbetSz.push(...s.cbetSz); T.openSz.push(...s.openSz); T.errs.push(...s.errs);
        const w = (h.winners || {})[p.seat] || 0; T.won += w;
        const pot = Object.values(h.winners || {}).reduce((x, y) => x + y, 0); if (pot >= 30 * h.L.bb && (w || h.actions.some(a => a.seat === p.seat && (a.type === 'call' || a.type === 'raise')))) T.big.push({ no: h.no, pot, won: w });
      });
    });
    Object.values(per).forEach(T => {
      const ev = T.rangeN + T.sizeN; T.quality = ev ? Math.round((T.rangeOk + T.sizeOk) / ev * 100) : null;
      T.leaks = leaks(T);
    });
    return { per, byHand };
  }
  function leaks(T) {
    const L = [], pc = (a, b) => b ? a / b : 0;
    if (T.limp) L.push(`${T.limp} limp${T.limp > 1 ? 's' : ''} : au club, on ouvre ou on se couche.`);
    const loose = T.errs.filter(e => /ne se joue pas/.test(e.txt)).length, tight = T.errs.filter(e => /est dans ta range/.test(e.txt)).length;
    if (loose) L.push(`${loose} main${loose > 1 ? 's' : ''} jouée${loose > 1 ? 's' : ''} hors de ta range : trop large.`);
    if (tight) L.push(`${tight} main${tight > 1 ? 's' : ''} de ta range abandonnée${tight > 1 ? 's' : ''} : trop serré.`);
    if (T.donk) L.push(`${T.donk} donk bet${T.donk > 1 ? 's' : ''} : checke plutôt vers celui qui a l’initiative.`);
    const sz = T.errs.filter(e => /Ouverture|Isolement|3-bet|4-bet|Mise|Sur-mise|Relance minimum/.test(e.txt)).length;
    if (sz) L.push(`${sz} erreur${sz > 1 ? 's' : ''} de taille de mise.`);
    if (T.cbetO >= 3 && pc(T.cbet, T.cbetO) < 0.35) L.push(`C-bet rare (${Math.round(pc(T.cbet, T.cbetO) * 100)} %) : avec l’initiative en tête à tête, mise plus souvent le flop.`);
    return L.slice(0, 3);
  }

  window.PA_YO_LIVE = { analyzeHand, analyzeTournament, handCode, equities };
})();
