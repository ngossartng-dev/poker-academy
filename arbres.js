/* Poker Academy v3.15 — Arbres de décision (en position ou hors de position, taille de mise et tapis, équité, exercice turn et river, fiche PDF ; branche « il checke derrière », réglage selon l'adversaire) après le flop (méthode : turns rangées en familles → une action par famille
   → rivers rangées en familles pour chaque action). Deux arbres d'exemple (méthode Kill Tilt, « Comment prendre une
   décision au poker ? »), un constructeur d'arbre pour n'importe quelle main, et un exercice. */
(function () {
  var PA = window.PA;
  function U() { return window.PA_UI; }
  var RK = '23456789TJQKA', SUITS = ['s', 'h', 'd', 'c'], SYM = { s: '♠', h: '♥', d: '♦', c: '♣' };
  var FAM = {
    blank: ['Blanches', '#a9a9b3', 'ne changent rien'],
    bad: ['Gênantes', '#ff8080', 'gênent ta main'],
    imp: ['Améliorent ta main', '#4fe08f', 'deux paires, brelan, couleur…'],
    eq: ['Te donnent un tirage', '#5aa9ff', 'tirage couleur ou quinte'],
    cf: ['Contrefont ta main', '#ffa94d', 'le tableau se double et rend ta main moins forte']
  };
  var TURN_ACTS = ['Check-call', 'Check-raise', 'Miser en premier', 'Check-fold'];
  var RIVER_ACTS = ['Miser gros', 'Miser petit', 'Check-call', 'Check-raise', 'Check-fold'];
  var PROF = { std: ['Standard', 'mise ses bonnes mains et une part de bluffs'], agr: ['Agressif', 'bluffe beaucoup, mise souvent les trois rues'], ser: ['Serré', 'ne mise que ses bonnes mains, se couche facilement'], sta: ['Station', 'paie tout, bluffe peu'] };
  var CB_ACTS = ['Miser gros', 'Miser petit', 'Check-call', 'Check-fold'];
  var IP_ACTS = ['Miser gros', 'Miser petit', 'Check derrière'];
  var SIZES = [[0.33, '1/3'], [0.5, '1/2'], [0.75, '3/4'], [1, 'Pot']], DEPTHS = [100, 40, 20];
  var ROLES = { def: ['Je défends', 'hors de position : le bouton ouvre, tu paies en grosse blinde, il mise au flop et tu paies'], ip: ['J’ai relancé', 'en position : tu ouvres au bouton, la grosse blinde paie, tu mises au flop et elle paie'], mw: ['À trois', 'à trois : tu ouvres au cut-off, le bouton et la grosse blinde paient ; au flop la grosse blinde checke, tu mises et les deux paient'] };
  var LEAD_ACTS = ['Payer', 'Relancer', 'Se coucher'];
  function isIP(cfg) { return cfg && (cfg.role === 'ip' || cfg.role === 'mw'); }
  function cfgOf(c) { c = c || {}; var role = c.role === 'ip' || c.role === 'mw' ? c.role : 'def'; return { role: role, size: +c.size || 0.5, depth: +c.depth || 100, lead: !!c.lead && role !== 'def' }; }
  function sizeLbl(v) { var x = SIZES.filter(function (z) { return Math.abs(z[0] - v) < 0.01; })[0]; return x ? x[1] : Math.round(v * 100) + ' %'; }
  function f1(x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); }
  // le pot et les tapis rue après rue : ouverture à 2,5 BB payée, puis une mise de la même taille (en part du pot) au flop et à la turn
  function potMath(cfg) {
    var mw = cfg.role === 'mw', pot0 = mw ? 6.5 : 5.5, st0 = Math.max(0, cfg.depth - (mw ? 2 : 2.5)), fb = Math.min(cfg.size * pot0, st0), potT = pot0 + (mw ? 3 : 2) * fb, stT = st0 - fb;
    var tb = Math.min(cfg.size * potT, stT), potR = potT + (mw && !cfg.lead ? 3 : 2) * tb, stR = stT - tb, rb = Math.min(cfg.size * potR, stR);
    return { pot0: pot0, st0: st0, fb: fb, potT: potT, stT: stT, tb: tb, potR: potR, stR: stR, rb: rb, needF: fb / (pot0 + 2 * fb), needT: tb ? tb / (potT + 2 * tb) : 0, needR: rb ? rb / (potR + 2 * rb) : 0, shortT: stT <= potT * 1.3, shortR: stR <= potR, allinT: stT <= 0.01, allinR: stR <= 0.01 };
  }
  function acts(T, street) { // listes d'actions selon le rôle et les tapis
    var c0 = cfgOf(T.cfg), ip = isIP(c0), m = T.math || potMath(c0), sh = street === 'turn' ? m.shortT : m.shortR;
    if (c0.lead && street !== 'cb') return LEAD_ACTS.concat(sh ? ['Tapis'] : []);
    if (ip) return IP_ACTS.concat(sh ? ['Tapis'] : []);
    if (street === 'turn') return TURN_ACTS.concat(sh ? ['Check-raise tapis', 'Tapis'] : []);
    if (street === 'cb') return CB_ACTS.concat(m.stT <= m.potT ? ['Tapis'] : []);
    return RIVER_ACTS.concat(sh ? ['Check-raise tapis', 'Tapis'] : []);
  }
  function shortMap(a, short) { if (!short) return a; if (a[0] === 'Check-raise') return ['Check-raise tapis', a[1] + ' Il te reste peu de jetons : la relance, c’est tapis.']; if (a[0] === 'Miser gros' || a[0] === 'Miser en premier') return ['Tapis', a[1] + ' Il te reste moins que le pot : mise tout.']; return a; }
  /* ---------- En position (tu as relancé avant le flop et misé au flop, la grosse blinde a payé et checke) ---------- */
  function overcard(card, board) { return rk(card) > Math.max.apply(null, board.map(rk)); }
  function ipTurnAct(hand, flop, card, k, prof) {
    var b4 = flop.concat([card]), c = eff(hand, b4), pi = pairInfo(hand, b4), d = draws(hand, b4);
    if (k.f === 'cf') return ['Check derrière', 'Le tableau se double et rend ta main moins forte : tu contrôles le pot.'];
    if (c >= 2) return [prof === 'agr' && k.f !== 'bad' ? 'Miser petit' : 'Miser gros', c >= 3 || k.f !== 'bad' ? 'Main forte : tu mises gros pour la valeur, il paie avec ses paires et ses tirages.' : 'Main forte sur une carte qui fait peur : tu mises quand même pour la valeur.'];
    if (k.f === 'eq' || d.fd || d.sd === 'ouvert') return prof === 'sta' ? ['Check derrière', 'Tirage contre un joueur qui paie tout : le bluff ne marche pas, tu prends la river gratuite.'] : ['Miser gros', 'Tirage : tu mises (semi-bluff). Il peut se coucher tout de suite, et s’il paie tu as encore des outs.'];
    if (pi.kind === 'overpair' || pi.kind === 'top') {
      if (k.f === 'bad' && !strongPair(hand, b4)) return ['Check derrière', 'Carte gênante pour ta paire : tu contrôles le pot et tu vois la river.'];
      return [prof === 'sta' ? 'Miser gros' : 'Miser petit', prof === 'sta' ? 'Il paie tout : ta paire est devant, mise gros.' : 'Ta paire est souvent devant : petite mise de valeur, il paie avec moins bien.'];
    }
    if (c === 1) return ['Check derrière', 'Paire moyenne : elle gagne souvent à l’abattage, mais ne supporte pas une relance. Tu checkes.'];
    if (overcard(card, flop) && prof !== 'sta' && prof !== 'agr') return ['Miser gros', 'Rien, mais cette carte haute t’aide plus qu’elle ne l’aide : deuxième mise (double barrel) en bluff.'];
    return ['Check derrière', 'Rien et une carte qui ne t’aide pas' + (prof === 'sta' ? ', contre un joueur qui paie tout' : '') + ' : tu abandonnes le bluff.'];
  }
  function ipRiverAct(hand, b4, card, k, prof) { // tu as misé la turn, il a payé, il checke la river
    var b5 = b4.concat([card]), c = eff(hand, b5), pi = pairInfo(hand, b5), d = draws(hand, b4);
    if (k.f === 'cf') return ['Check derrière', 'Le tableau se double : ta main perd de sa valeur, tu montres tes cartes sans miser.'];
    if (c >= 2) return [k.f === 'bad' && prof !== 'sta' ? 'Miser petit' : 'Miser gros', k.f === 'bad' ? 'Carte qui fait peur : tu mises plus petit pour être payé.' : 'Main forte : grosse mise, il paie avec les mains qui ont payé la turn.'];
    if (pi.kind === 'overpair' || pi.kind === 'top') return k.f === 'bad' || prof === 'ser' ? ['Check derrière', 'Une paire, et ' + (k.f === 'bad' ? 'une carte gênante' : 'un joueur serré qui ne paie qu’avec mieux') + ' : tu checkes.'] : [prof === 'sta' ? 'Miser gros' : 'Miser petit', 'Valeur fine : il a payé deux fois avec des mains moins bonnes que ta paire.'];
    if (c === 1) return ['Check derrière', 'Paire moyenne : tu gagnes souvent à l’abattage, tu checkes.'];
    if ((d.fd || d.sd) && prof !== 'sta' && prof !== 'agr') return ['Miser gros', 'Tirage raté : c’est ta seule façon de gagner. Grosse mise en bluff.'];
    return ['Check derrière', 'Rien : ' + (prof === 'sta' ? 'il paie tout, ' : '') + 'tu abandonnes le coup.'];
  }
  function ipCbAct(hand, b4, card, k, prof) { // tu as checké la turn, il checke encore la river
    var b5 = b4.concat([card]), c = eff(hand, b5), pi = pairInfo(hand, b5), d = draws(hand, b4);
    if (c >= 2 && k.f !== 'cf') return ['Miser gros', 'Il a checké deux fois : il a rarement une grosse main. Grosse mise de valeur.'];
    if (pi.kind === 'overpair' || pi.kind === 'top') return ['Miser petit', 'Petite mise de valeur : ses mains moyennes paient.'];
    if (c === 1) return ['Check derrière', 'Paire moyenne : tu prends l’abattage gratuit.'];
    if ((d.fd || d.sd) && prof === 'ser') return ['Miser petit', 'Tirage raté contre un joueur serré qui a checké deux fois : petite mise de bluff.'];
    return ['Check derrière', 'Rien : tu checkes et tu vois.'];
  }
  /* ---------- À trois : moins de bluffs, plus de valeur ---------- */
  function mwTurnAct(hand, flop, card, k, prof) {
    var b4 = flop.concat([card]), c = eff(hand, b4), pi = pairInfo(hand, b4), d = draws(hand, b4);
    if (k.f === 'cf') return ['Check derrière', 'Le tableau se double : à trois, quelqu’un a souvent mieux. Tu checkes.'];
    if (c >= 2) return ['Miser gros', 'Main forte à trois : grosse mise, tu fais payer les tirages et les paires des deux joueurs.'];
    if ((d.fd && d.sd) || (k.f === 'eq' && d.fd && prof !== 'sta')) return ['Miser petit', 'Gros tirage : petite mise. À trois, le bluff pur ne passe pas, mais tes outs paient la mise.'];
    if ((pi.kind === 'overpair' || pi.kind === 'top') && k.f !== 'bad' && strongPair(hand, b4)) return ['Miser petit', 'Top paire bon kicker sur une carte blanche : petite mise de valeur, deux joueurs peuvent payer avec moins bien.'];
    if (pi.kind === 'overpair' || pi.kind === 'top') return ['Check derrière', 'Une paire à trois' + (k.f === 'bad' ? ' sur une carte gênante' : ' avec un kicker moyen') + ' : tu checkes, une mise ne ferait payer que mieux.'];
    return ['Check derrière', c === 1 ? 'Paire moyenne à trois : check.' : 'Rien à trois : pas de bluff, deux joueurs ne se couchent pas ensemble.'];
  }
  function mwRiverAct(hand, b4, card, k, prof) { // tu as misé la turn, on t'a payé, tout le monde checke
    var b5 = b4.concat([card]), c = eff(hand, b5), pi = pairInfo(hand, b5);
    if (c >= 2 && k.f !== 'cf') return [k.f === 'bad' ? 'Miser petit' : 'Miser gros', k.f === 'bad' ? 'Main forte sur une carte qui fait peur : mise plus petite pour être payé.' : 'Main forte : grosse mise, deux joueurs ont payé la turn avec des mains plus faibles.'];
    if ((pi.kind === 'top' || pi.kind === 'overpair') && prof === 'sta' && k.f !== 'bad') return ['Miser petit', 'Contre un joueur qui paie tout : petite mise de valeur avec ta paire.'];
    return ['Check derrière', 'À trois, ta main ne bat pas assez de mains qui paient : tu checkes et tu montres tes cartes.'];
  }
  function mwCbAct(hand, b4, card, k, prof) { // tout le monde a checké la turn, et la river
    var b5 = b4.concat([card]), c = eff(hand, b5), pi = pairInfo(hand, b5);
    if (c >= 2 && k.f !== 'cf') return ['Miser gros', 'Tout le monde a checké : ta main forte est souvent devant, grosse mise.'];
    if (pi.kind === 'top' || pi.kind === 'overpair') return ['Miser petit', 'Petite mise de valeur : personne n’a montré de force.'];
    return ['Check derrière', 'Tu checkes et tu vois.'];
  }
  /* ---------- Il mise devant toi à la turn (tu étais le relanceur) ---------- */
  function leadTurnAct(hand, flop, card, k, prof, mw) {
    var b4 = flop.concat([card]), c = eff(hand, b4), pi = pairInfo(hand, b4), d = draws(hand, b4);
    if (c >= 2 && k.f !== 'cf') return [k.f === 'bad' && c === 2 ? 'Payer' : 'Relancer', k.f === 'bad' && c === 2 ? 'Deux paires sur une carte gênante : tu paies, sa mise montre souvent une main forte.' : 'Main forte : il mise dans le relanceur, souvent avec une main moyenne ou un tirage. Tu relances pour la valeur.'];
    if (d.fd || d.sd === 'ouvert' || k.f === 'eq') return ['Payer', 'Tirage : tu paies si la cote le permet, et tu regardes la river.'];
    if (pi.kind === 'overpair' || pi.kind === 'top') return (k.f === 'bad' && /quinte|couleur|plus haute/.test(k.what || '') && !strongPair(hand, b4)) || (mw && !strongPair(hand, b4)) ? ['Se coucher', 'Il mise dans le relanceur ' + (mw ? 'avec un joueur encore derrière' : 'sur une carte gênante') + ' : ta paire avec un kicker moyen ne suffit pas.'] : ['Payer', 'Ta paire est souvent devant sa mise (mains moyennes, tirages) : tu paies, sans relancer.'];
    if (c === 1 && prof === 'agr') return ['Payer', 'Contre un agressif, ta paire moyenne paie une mise.'];
    return ['Se coucher', c === 1 ? 'Paire moyenne : une mise dans le relanceur montre souvent mieux. Tu te couches.' : 'Rien : tu te couches.'];
  }
  function leadRiverAct(hand, b4, card, k, prof) { // il mise encore à la river
    var b5 = b4.concat([card]), c = eff(hand, b5), pi = pairInfo(hand, b5);
    if (c >= 3 && k.f !== 'bad' && k.f !== 'cf') return ['Relancer', 'Très grosse main : tu relances pour la valeur.'];
    if (c >= 2 && k.f !== 'cf') return ['Payer', 'Main forte : tu paies.'];
    if ((pi.kind === 'top' || pi.kind === 'overpair') && k.f === 'blank' && (strongPair(hand, b5) || prof === 'agr')) return ['Payer', 'Top paire sur une carte blanche : tu paies sa deuxième mise.'];
    return ['Se coucher', 'Deux mises dans le relanceur, et ta main ne s’est pas améliorée : tu te couches.'];
  }
  /* ---------- Équité contre une range type ---------- */
  function rnd(seed) { var x = seed % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function combosOf(code) { var r1 = code[0], r2 = code[1], o = []; if (code.length === 2) { for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) o.push([r1 + SUITS[i], r2 + SUITS[j]]); } else SUITS.forEach(function (a) { SUITS.forEach(function (b) { if ((code[2] === 's') === (a === b)) o.push([r1 + a, r2 + b]); }); }); return o; }
  var RCACHE = {};
  function villainRange(cfg) {
    var key = cfg.role + cfg.depth; if (RCACHE[key]) return RCACHE[key];
    var out = []; try {
      var ch = cfg.role === 'ip' ? PA.chart('tag', { type: 'def', pos: 'BB', opener: 'BTN', bb: cfg.depth }) : cfg.role === 'mw' ? PA.chart('tag', { type: 'def', pos: 'BB', opener: 'CO', bb: cfg.depth }) : PA.chart('tag', { type: 'open', pos: 'BTN', bb: cfg.depth });
      Object.keys(ch).forEach(function (h) { if (cfg.role !== 'def' ? ch[h] === 'call' : ch[h] !== 'fold') combosOf(h).forEach(function (c) { out.push(c); }); });
      if (cfg.role === 'mw') { var ch2 = PA.chart('tag', { type: 'def', pos: 'BTN', opener: 'CO', bb: cfg.depth }), o2 = []; Object.keys(ch2).forEach(function (h) { if (ch2[h] === 'call') combosOf(h).forEach(function (c) { o2.push(c); }); }); out.second = o2.length ? o2 : out.slice(); }
    } catch (e) {}
    return (RCACHE[key] = out);
  }
  // la range qu'il garde à ce moment du coup (modèle simple) : ses mains faites et ses tirages, plus une part de bluffs
  function keepFn(kind, board) {
    var g = rnd(31), b4 = board.slice(0, 4), bl = function (p) { return g() < p; };
    var made = function (v, b, min) { return eff(v, b) >= (min || 1); }, top = function (v, b) { var pi = pairInfo(v, b); return eff(v, b) >= 2 || pi.kind === 'top' || pi.kind === 'overpair'; };
    var drw = function (v, b) { var d = draws(v, b); return d.fd || d.sd; };
    if (kind === 'defT') return function (v) { return made(v, b4) || drw(v, b4) || bl(0.3); };      // il a misé flop et turn
    if (kind === 'defR') return function (v) { return top(v, board) || bl(0.25); };                  // troisième mise
    if (kind === 'defCB') return function (v) { return eff(v, b4) < 2 || bl(0.3); };                 // il a checké la turn : range plafonnée
    if (kind === 'ipT') return function (v) { return made(v, board.slice(0, 3)) || drw(v, board.slice(0, 3)) || bl(0.2); }; // il a payé le flop
    if (kind === 'ipR') return function (v) { return made(v, b4) || drw(v, b4) || bl(0.1); };        // il a payé la turn
    return null;
  }
  function equity(hand, board, range, nV, nR, seed, keep) {
    var R = window.PA_RIVER, used = hand.concat(board), live = range.filter(function (v) { return used.indexOf(v[0]) < 0 && used.indexOf(v[1]) < 0; });
    if (keep) { var kk = live.filter(keep); if (kk.length >= 8) live = kk; }
    if (!live.length || !R) return null;
    var live2 = null; if (range.second) { live2 = range.second.filter(function (v) { return used.indexOf(v[0]) < 0 && used.indexOf(v[1]) < 0; }); if (keep) { var k2 = live2.filter(keep); if (k2.length >= 8) live2 = k2; } if (!live2.length) live2 = null; }
    var g = rnd(seed || 7), win = 0, n = 0, dk = deck();
    for (var i = 0; i < nV; i++) {
      var v = live[Math.floor(g() * live.length)], w = null;
      if (live2) { for (var tr = 0; tr < 6 && !w; tr++) { var cand = live2[Math.floor(g() * live2.length)]; if (cand.indexOf(v[0]) < 0 && cand.indexOf(v[1]) < 0) w = cand; } if (!w) continue; }
      var rest = dk.filter(function (c) { return used.indexOf(c) < 0 && c !== v[0] && c !== v[1] && (!w || (c !== w[0] && c !== w[1])); });
      for (var j = 0; j < (board.length >= 5 ? 1 : nR); j++) {
        var b = board.length >= 5 ? board : board.concat([rest[Math.floor(g() * rest.length)]]);
        var e1 = ev(hand.concat(b)), e2 = ev(v.concat(b)), e3 = w ? ev(w.concat(b)) : -1, best = Math.max(e2, e3);
        win += e1 > best ? 1 : e1 === best ? 0.5 : 0; n++;
      }
    }
    return n ? win / n : null;
  }
  function addEquity(T) {
    var cfg = cfgOf(T.cfg), rg = villainRange(cfg); if (!rg.length) return;
    T.turn.forEach(function (g, gi) {
      var ip = isIP(cfg) && !cfg.lead, cs = g.cards.slice(0, 4), s = 0, k = 0; cs.forEach(function (t, ti) { var b = T.flop.concat([t]), e = equity(T.hand, b, rg, 50, 6, 101 + gi * 13 + ti, keepFn(ip ? 'ipT' : 'defT', b)); if (e !== null) { s += e; k++; } }); g.eq = k ? s / k : null;
      [[g.river, ip ? 'ipR' : 'defR'], [g.cb, ip ? 'ipT' : 'defCB']].forEach(function (P) { var L = P[0]; if (!L) return; var t0 = g.riverOf || g.cards[0]; L.forEach(function (r, ri) { var cc = r.cards.slice(0, 2), s2 = 0, k2 = 0; cc.forEach(function (rv, vi) { var b = T.flop.concat([t0, rv]), e = equity(T.hand, b, rg, 90, 1, 977 + ri * 7 + vi, keepFn(P[1], b)); if (e !== null) { s2 += e; k2++; } }); r.eq = k2 ? s2 / k2 : null; }); });
    });
  }
  var A = { cfg: { role: 'def', size: 0.5, depth: 100 }, prof: 'std', tab: 'v1', open: null, hand: [], flop: [], pick: 'hand', tree: null, name: '', ex: null, msg: null };

  /* ---------- Cartes ---------- */
  function pretty(c) { return (c[0] === 'T' ? '10' : c[0]) + SYM[c[1]]; }
  function rk(c) { return RK.indexOf(c[0]); }
  function deck() { var d = []; RK.split('').forEach(function (r) { SUITS.forEach(function (s) { d.push(r + s); }); }); return d; }
  function cardHtml(c, big) { var red = c[1] === 'h' || c[1] === 'd'; return '<span style="display:inline-block;background:#fff;color:' + (red ? '#d62828' : '#111') + ';border-radius:5px;padding:' + (big ? '4px 7px' : '0 4px') + ';margin-right:3px;font-weight:800;font-size:' + (big ? '20px' : '15px') + '">' + (c[0] === 'T' ? '10' : c[0]) + SYM[c[1]] + '</span>'; }
  function cardsList(L) {
    if (!L.length) return '';
    var byR = {}; L.forEach(function (c) { (byR[c[0]] = byR[c[0]] || []).push(c); });
    var rem = function (r) { return byR[r].length; };
    return RK.split('').reverse().filter(function (r) { return byR[r]; }).map(function (r) {
      var all = rem(r) >= (A.cur && A.cur.used ? 4 - A.cur.used.filter(function (c) { return c[0] === r; }).length : 4);
      return all ? '<b style="margin-right:6px">' + (r === 'T' ? '10' : r) + '</b>' : byR[r].map(function (c) { return cardHtml(c); }).join('');
    }).join(' ');
  }
  /* ---------- Force d'une main (via le moteur de la river) ---------- */
  function ev(cards) { var R = window.PA_RIVER; return R.eval7(cards.map(function (c) { return R.cid(c); })); }
  function cat(cards) { return Math.floor(ev(cards) / 371293); }
  // force réelle de TA main : une paire posée sur le tableau ne compte pas (A6 sur A-J-2-2 = toujours une paire)
  function eff(hand, board) {
    var c = cat(hand.concat(board)), bc = board.length >= 2 ? cat(board.concat([])) : 0;
    if (bc >= 1 && c === 2) { var hr = hand.map(rk), pr = {}; board.forEach(function (x) { pr[rk(x)] = (pr[rk(x)] || 0) + 1; }); var mine = hr.filter(function (r) { return pr[r]; }).length + (hr[0] === hr[1] ? 1 : 0); return mine >= 2 ? 2 : 1; }
    if (bc >= 3 && c === 3) return 0;
    if (bc === 2 && c === 6 && !hand.some(function (x) { return board.some(function (y) { return y[0] === x[0]; }); }) && hand[0][0] !== hand[1][0]) return 2;
    return c;
  }
  var CATFR = ['hauteur', 'une paire', 'deux paires', 'brelan', 'quinte', 'couleur', 'full', 'carré', 'quinte flush'];
  function straightPossible(board) { // une quinte possible avec deux cartes en main ?
    var rs = {}; board.forEach(function (c) { rs[rk(c)] = 1; if (rk(c) === 12) rs[-1] = 1; });
    for (var lo = 0; lo <= 8; lo++) { var n = 0; for (var k = lo; k < lo + 5; k++) if (rs[k]) n++; if (n >= 3) return true; }
    return false;
  }
  function flushPossible(board) { var n = {}; board.forEach(function (c) { n[c[1]] = (n[c[1]] || 0) + 1; }); return Object.keys(n).some(function (s) { return n[s] >= 3; }); }
  function draws(hand, board) { // tirages de la main : couleur (4 cartes) et quinte (cartes qui la complètent)
    var all = hand.concat(board), n = {}, fd = false; all.forEach(function (c) { n[c[1]] = (n[c[1]] || 0) + 1; });
    Object.keys(n).forEach(function (s) { if (n[s] === 4 && hand.some(function (c) { return c[1] === s; })) fd = true; });
    var base = cat(all), outs = 0;
    if (base < 4) RK.split('').forEach(function (r) { var probe = r + (all.some(function (c) { return c === r + 's'; }) ? 'h' : 's'); if (all.indexOf(probe) < 0 && cat(all.concat([probe])) === 4) outs++; });
    return { fd: fd, sd: outs >= 2 ? 'ouvert' : outs === 1 ? 'ventral' : null };
  }
  function pairInfo(hand, board) { // paire de la main : top paire, kicker, overpair…
    var hr = hand.map(rk), br = board.map(rk).sort(function (a, b) { return b - a; }), top = br[0];
    if (hr[0] === hr[1]) return { kind: hr[0] > top ? 'overpair' : 'pocket', rank: hr[0] };
    var p = hr.filter(function (r) { return br.indexOf(r) >= 0; });
    if (!p.length) return { kind: 'none' };
    var r = Math.max.apply(null, p), kick = hr[0] === r ? hr[1] : hr[0];
    return { kind: r === top ? 'top' : r === br[1] ? 'second' : 'low', rank: r, kicker: kick };
  }
  /* ---------- Classement d'une carte (turn ou river) ---------- */
  function classify(hand, board, card) {
    var nb = board.concat([card]), before = eff(hand, board), after = eff(hand, nb);
    var boardPaired = board.some(function (c) { return c[0] === card[0]; });
    var heroUses = hand.some(function (c) { return c[0] === card[0]; }) || (after >= 4 && after > before);
    if (after > before && (heroUses || after >= 3) && !(boardPaired && after === 2 && before === 2)) {
      if (before === 2 && after === 2) return { f: 'cf' };
      return { f: 'imp', what: CATFR[after] };
    }
    if (before >= 2 && boardPaired && after <= before) {
      // deux paires dont la petite paire est battue par la nouvelle paire du tableau
      if (before === 2) { var hr = hand.map(rk), nr = rk(card); if (hr.every(function (r) { return r < nr || nb.filter(function (c) { return rk(c) === r; }).length === 0; })) return { f: 'cf' }; }
    }
    if (nb.length < 5) { var d0 = draws(hand, board), d1 = draws(hand, nb); if ((d1.fd && !d0.fd) || (d1.sd && !d0.sd)) return { f: 'eq', what: d1.fd && !d0.fd ? 'tirage couleur' : 'tirage quinte ' + d1.sd }; }
    var pi = pairInfo(hand, board);
    if (before <= 1 && (pi.kind === 'top' || pi.kind === 'second' || pi.kind === 'low' || pi.kind === 'pocket' || pi.kind === 'overpair') && rk(card) > (pi.rank === undefined ? -1 : pi.rank) && !hand.some(function (c) { return c[0] === card[0]; }) && !boardPaired) return { f: 'bad', what: 'carte plus haute que ta paire' };
    if (before < 4 && !straightPossible(board) && straightPossible(nb)) return { f: 'bad', what: 'quinte possible' };
    if (before < 5 && !flushPossible(board) && flushPossible(nb) && !hand.some(function (c) { return c[1] === card[1]; })) return { f: 'bad', what: 'couleur possible' };
    if (boardPaired) { var low = Math.min.apply(null, board.map(rk)); if (before >= 2 || rk(card) > low) return { f: 'bad', what: 'le tableau se double' }; }
    return { f: 'blank' };
  }
  /* ---------- Décisions par défaut (adversaire qui mise à chaque tour, toi hors de position) ---------- */
  function strongPair(hand, board) { var pi = pairInfo(hand, board); return pi.kind === 'overpair' || (pi.kind === 'top' && pi.kicker >= 10); }
  function anyPairGood(hand, board) { var pi = pairInfo(hand, board); return pi.kind === 'overpair' || pi.kind === 'top'; }
  function turnAct(hand, flop, card, k) {
    var all = hand.concat(flop, [card]), c = eff(hand, flop.concat([card])), boardPaired = flop.some(function (x) { return x[0] === card[0]; });
    if (k.f === 'imp') {
      if (c >= 4) return ['Check-raise', 'Tu as ' + CATFR[c] + ' : check-raise pour faire grossir le pot pendant qu’il mise.'];
      if (c === 3 && boardPaired) return ['Miser en premier', 'Brelan avec la carte qui double le tableau : il misera moins souvent derrière, alors tu mises en premier pour la valeur.'];
      return ['Check-raise', 'Tu passes à ' + CATFR[c] + ' : il continue à miser avec ses paires et ses tirages, check-raise pour la valeur.'];
    }
    if (k.f === 'eq') return ['Check-call', 'Tu ajoutes un ' + k.what + ' à ta main : tu paies pour voir la river.'];
    if (k.f === 'cf') return ['Check-call', 'Le tableau se double : ta main perd de sa valeur, tu paies sans relancer.'];
    var made = c;
    if (made >= 2) return ['Check-raise', 'Ta main reste forte : check-raise pour la valeur.'];
    if (k.f === 'blank') return anyPairGood(hand, flop) ? ['Check-call', 'Carte blanche : ta top paire garde sa valeur, tu paies la deuxième mise.'] : ['Check-fold', 'Avec une paire moyenne ou rien, une deuxième mise montre trop souvent mieux : tu te couches.'];
    return strongPair(hand, flop) ? ['Check-call', 'Carte gênante, mais ta paire est forte (overpair ou top paire bon kicker) : tu paies encore.'] : ['Check-fold', 'Carte gênante (' + (k.what || '') + ') avec une main moyenne : tu te couches sur la deuxième mise.'];
  }
  function turnActP(hand, flop, card, k, prof) {
    var r = turnAct(hand, flop, card, k), c = eff(hand, flop.concat([card])), pi = pairInfo(hand, flop.concat([card]));
    if (prof === 'agr') {
      if (r[0] === 'Miser en premier') return ['Check-raise', 'Contre un joueur agressif, laisse-le miser : il bluffe souvent, check-raise.'];
      if (r[0] === 'Check-fold' && c === 1 && pi.kind !== 'none') return ['Check-call', 'Il bluffe beaucoup : ta paire reste souvent devant, tu paies.'];
    }
    if (prof === 'ser') {
      if (r[0] === 'Check-call' && c <= 1 && k.f !== 'eq' && !strongPair(hand, flop.concat([card]))) return ['Check-fold', 'Il ne mise que ses bonnes mains : sur sa deuxième mise, une paire est souvent battue.'];
    }
    if (prof === 'sta') {
      if (r[0] === 'Check-raise' && c >= 2) return ['Miser en premier', 'Il paie tout : mise toi-même, il paiera, et tu ne dépends pas de sa mise.'];
    }
    return r;
  }
  function riverActP(hand, b4, card, k, tAct, prof) {
    var r = riverAct(hand, b4, card, k, tAct), c = eff(hand, b4.concat([card])), pi = pairInfo(hand, b4.concat([card]));
    if (prof === 'agr' && r[0] === 'Check-fold' && c === 1 && (pi.kind === 'top' || pi.kind === 'overpair')) return ['Check-call', 'Contre un agressif, une top paire paie la troisième mise : il a beaucoup de bluffs.'];
    if (prof === 'ser' && r[0] === 'Check-call' && c <= 1) return ['Check-fold', 'Il ne mise que ses bonnes mains : une troisième mise contre une paire, c’est presque toujours mieux.'];
    if (prof === 'sta' && r[0] === 'Miser petit') return ['Miser gros', 'Il paie tout : même sur une carte qui fait peur, mise gros.'];
    return r;
  }
  // il checke derrière à la turn : sa range est plafonnée, tu parles en premier à la river
  function cbAct(hand, b4, card, k, prof) {
    var b5 = b4.concat([card]), c = eff(hand, b5), pi = pairInfo(hand, b5), d = draws(hand, b4);
    if (k.f === 'cf') return ['Check-call', 'Le tableau se double : tu checkes et tu paies une mise raisonnable, sa range est plafonnée.'];
    if (c >= 2) return k.f === 'bad' && prof !== 'sta' ? ['Miser petit', 'Il a checké la turn : il a rarement une très grosse main. Carte qui fait peur : mise plus petite pour être payé.'] : ['Miser gros', 'Il a checké la turn : ta main forte est très souvent devant, mise gros' + (prof === 'sta' ? ', il paie tout.' : '.')];
    if (pi.kind === 'top' || pi.kind === 'overpair') {
      if (prof === 'agr') return ['Check-call', 'Contre un agressif, checke : il misera souvent la river en bluff, tu paies.'];
      if (prof === 'sta' && k.f !== 'bad') return ['Miser gros', 'Il paie tout : ta top paire est devant, mise gros pour la valeur.'];
      return k.f === 'bad' ? ['Check-call', 'Carte gênante : tu checkes et tu paies une mise normale, sa range est plafonnée.'] : ['Miser petit', 'Il a checké la turn : sa range est faible, ta paire est souvent devant. Petite mise de valeur (mise sonde).'];
    }
    if (c === 1) return k.f === 'bad' || prof === 'ser' ? ['Check-fold', 'Paire moyenne sur une carte gênante : check, et tu te couches s’il mise.'] : ['Check-call', 'Paire moyenne : check, et tu paies une petite mise, sa range est plafonnée.'];
    if ((d.fd || d.sd) && prof === 'ser') return ['Miser petit', 'Tirage raté contre un joueur serré : il a checké la turn et se couche facilement, une petite mise de bluff peut passer.'];
    return ['Check-fold', 'Rien ou tirage raté : check, et tu laisses tomber s’il mise' + (prof === 'agr' || prof === 'sta' ? ' (pas de bluff contre ce joueur).' : '. Contre un joueur serré, un petit bluff peut se tenter.')];
  }
  function cbBranch(hand, flop, t, used, prof) {
    var b4 = flop.concat([t]), used2 = used.concat([t]), R = {}, order = { imp: 0, eq: 1, blank: 2, bad: 3, cf: 4 };
    deck().filter(function (c) { return used2.indexOf(c) < 0; }).forEach(function (rv) {
      var k = classify(hand, b4, rv); if (k.f === 'eq') k = { f: 'blank' };
      var a = cbAct(hand, b4, rv, k, prof), key = k.f + '|' + a[0];
      var r = R[key] || (R[key] = { f: k.f, act: a[0], why: a[1], what: k.what, cards: [] }); r.cards.push(rv);
    });
    return Object.keys(R).map(function (k) { return R[k]; }).sort(function (a, b) { return order[a.f] - order[b.f]; });
  }
  function riverAct(hand, b4, card, k, tAct) {
    var all = hand.concat(b4, [card]), c = eff(hand, b4.concat([card])), boardPaired = b4.some(function (x) { return x[0] === card[0]; });
    var value = tAct === 'Check-raise' || tAct === 'Miser en premier';
    if (k.f === 'cf') return ['Check-fold', 'Le tableau se double et contrefait tes deux paires : beaucoup de ses mains te passent devant.'];
    if (k.f === 'imp') {
      if (c >= 4) return [value ? 'Miser gros' : 'Check-raise', 'Tu finis avec ' + CATFR[c] + ' : ' + (value ? 'grosse mise pour la valeur.' : 'il mise souvent sa paire, check-raise.')];
      if (c === 3 && boardPaired) return ['Miser en premier' === tAct ? 'Miser gros' : 'Miser petit', 'Brelan par le tableau : il misera peu derrière, tu mises pour la valeur.'];
      return [value ? 'Miser gros' : 'Check-call', value ? 'Tu améliores encore : grosse mise.' : 'Tu passes à ' + CATFR[c] + ' : tu paies sa troisième mise (check-raise si sa mise est petite).'];
    }
    if (value) {
      if (c >= 2) return k.f === 'bad' ? ['Miser petit', 'Carte qui fait peur à ses mains de valeur : tu mises plus petit pour être payé.'] : ['Miser gros', 'Carte blanche : il paie avec toutes les mains que tu battais déjà, grosse mise.'];
      return ['Check-call', 'Ta main a perdu de la force : tu contrôles le pot.'];
    }
    if (strongPair(hand, b4) && k.f === 'blank') return ['Check-call', 'Top paire bon kicker sur une carte blanche : tu paies la troisième mise.'];
    return ['Check-fold', 'Sur une troisième mise sans amélioration, avec une paire moyenne ou un tirage raté, tu te couches.'];
  }
  /* ---------- Construction d'un arbre complet ---------- */
  var FORD = { imp: 0, eq: 1, blank: 2, bad: 3, cf: 4 };
  function groupRivers(hand, b4, used2, fn) {
    var R = {};
    deck().filter(function (c) { return used2.indexOf(c) < 0; }).forEach(function (rv) {
      var k = classify(hand, b4, rv); var a = fn(k, rv), key = k.f + '|' + a[0];
      var r = R[key] || (R[key] = { f: k.f, act: a[0], why: a[1], what: k.what, cards: [] }); r.cards.push(rv);
    });
    return Object.keys(R).map(function (k) { return R[k]; }).sort(function (a, b) { return FORD[a.f] - FORD[b.f]; });
  }
  function isBet(a) { return a === 'Miser gros' || a === 'Miser petit' || a === 'Tapis'; }
  // les deux branches de la river d'une famille de turns, selon le rôle et l'action choisie à la turn
  function riverBranches(T, g) {
    var cfg = cfgOf(T.cfg), m = T.math || potMath(cfg), prof = T.prof || 'std', t = g.riverOf || g.cards[0], b4 = T.flop.concat([t]), used2 = T.used.concat([t]), hand = T.hand;
    g.riverOf = t; g.river = null; g.cb = null;
    if (cfg.lead) {
      if (g.act === 'Payer' && !m.allinT) {
        g.river = groupRivers(hand, b4, used2, function (k, rv) { var a = leadRiverAct(hand, b4, rv, k, prof); return a[0] === 'Relancer' && m.shortR ? ['Tapis', a[1] + ' Il te reste peu : tapis.'] : a; });
        g.cb = groupRivers(hand, b4, used2, function (k, rv) { if (k.f === 'eq') k = { f: 'blank' }; return shortMap(cfg.role === 'mw' ? mwCbAct(hand, b4, rv, k, prof) : ipCbAct(hand, b4, rv, k, prof), m.stT <= m.potT); });
      }
      return;
    }
    if (isIP(cfg)) {
      var mw = cfg.role === 'mw';
      if (isBet(g.act)) { if (g.act !== 'Tapis' && !m.allinT) g.river = groupRivers(hand, b4, used2, function (k, rv) { return shortMap(mw ? mwRiverAct(hand, b4, rv, k, prof) : ipRiverAct(hand, b4, rv, k, prof), m.shortR); }); }
      else g.cb = groupRivers(hand, b4, used2, function (k, rv) { var a = mw ? mwCbAct(hand, b4, rv, k, prof) : ipCbAct(hand, b4, rv, k, prof); return shortMap(a, m.stT <= m.potT); });
      return;
    }
    if (g.act !== 'Check-fold' && g.act !== 'Tapis' && g.act !== 'Check-raise tapis' && !m.allinT) g.river = groupRivers(hand, b4, used2, function (k, rv) { return shortMap(riverActP(hand, b4, rv, k, g.act === 'Miser en premier' ? 'Miser en premier' : g.act, prof), m.shortR); });
    if (g.act !== 'Miser en premier' && g.act !== 'Tapis') g.cb = groupRivers(hand, b4, used2, function (k, rv) { if (k.f === 'eq') k = { f: 'blank' }; return shortMap(cbAct(hand, b4, rv, k, prof), m.stT <= m.potT); });
  }
  function buildTree(hand, flop, prof, cfg) {
    prof = prof || 'std'; cfg = cfgOf(cfg || A.cfg);
    var m = potMath(cfg), used = hand.concat(flop), turns = deck().filter(function (c) { return used.indexOf(c) < 0; }), groups = {};
    turns.forEach(function (t) {
      var k = classify(hand, flop, t), a = cfg.lead ? leadTurnAct(hand, flop, t, k, prof, cfg.role === 'mw') : cfg.role === 'mw' ? mwTurnAct(hand, flop, t, k, prof) : cfg.role === 'ip' ? ipTurnAct(hand, flop, t, k, prof) : turnActP(hand, flop, t, k, prof);
      a = cfg.lead ? (a[0] === 'Relancer' && m.shortT ? ['Tapis', a[1] + ' Il te reste peu : tapis.'] : a) : shortMap(a, m.shortT);
      var key = k.f + '|' + a[0] + '|' + (k.f === 'imp' ? eff(hand, flop.concat([t])) : (k.what || ''));
      var g = groups[key] || (groups[key] = { f: k.f, act: a[0], why: a[1], what: k.what, cards: [] }); g.cards.push(t);
    });
    var T = { hand: hand, flop: flop, used: used, auto: true, prof: prof, cfg: cfg, math: m };
    T.turn = Object.keys(groups).map(function (k) { return groups[k]; }).sort(function (a, b) { return FORD[a.f] - FORD[b.f]; });
    T.turn.forEach(function (g) { riverBranches(T, g); });
    T.ctx = ctxOf(T);
    addEquity(T);
    return T;
  }
  function ctxOf(T) {
    var cfg = cfgOf(T.cfg), m = T.math || potMath(cfg), P = PROF[T.prof || 'std'] || PROF.std;
    return cfg.depth + ' BB, ' + ROLES[cfg.role][1] + (cfg.lead ? '. À la turn, ' + (cfg.role === 'mw' ? 'la grosse blinde' : 'il') + ' mise devant toi' : cfg.role === 'mw' ? '. À la turn, la grosse blinde checke, tu parles avant le bouton' : '') + ' (mise de ' + sizeLbl(cfg.size) + ' du pot à chaque rue). Pot à la turn ' + f1(m.potT) + ' BB, il reste ' + f1(m.stT) + ' BB derrière. Adversaire : ' + P[0].toLowerCase() + ' (' + P[1] + ').';
  }
  /* ---------- Les deux arbres de la vidéo ---------- */
  function byRanks(ranks, used, suit) { var o = []; ranks.split('').forEach(function (r) { SUITS.forEach(function (s) { var c = r + s; if (used.indexOf(c) < 0 && (!suit || (suit === 'h' ? s === 'h' : s !== 'h'))) o.push(c); }); }); return o; }
  function video1() {
    var hand = ['Ah', '6h'], flop = ['As', 'Jd', '2c'], u = hand.concat(flop);
    var B = '2345789', BAD = 'TJQK';
    return { title: 'Exemple 1 : A♥6♥ sur A-J-2', hand: hand, flop: flop, used: u, ctx: '100 BB, niveau 1. Le bouton ouvre à 2,5 BB, tu défends en grosse blinde. Flop A♠ J♦ 2♣ : il mise 40 % du pot, tu paies. Tu as la top paire avec un petit kicker.', turn: [
      { f: 'imp', what: 'brelan', cards: byRanks('A', u), act: 'Miser en premier', why: 'Avec le brelan d’as, il misera trop peu souvent en bluff sur un as qui double le tableau : tu mises en premier pour faire payer ses dames, rois et valets.', river: [
        { f: 'blank', cards: byRanks('2345789', u.concat(['Ac'])), act: 'Miser gros', why: 'Il paie avec ses valets : tu mises gros.' },
        { f: 'imp', what: 'full ou mieux', cards: byRanks('6J', u.concat(['Ac'])), act: 'Miser gros', why: 'Tu améliores ou rien ne change pour lui : grosse mise.' },
        { f: 'bad', what: 'fait peur à ses valets', cards: byRanks('KQ', u.concat(['Ac'])), act: 'Miser petit', why: 'Un roi ou une dame te gêne peu, mais fait peur à ses valets : tu mises plus petit pour qu’il paie quand même.' }] },
      { f: 'imp', what: 'deux paires', cards: byRanks('6', u), act: 'Check-raise', why: 'Avec deux paires, tu attends qu’il continue à miser ses as et ses bluffs, puis tu relances.', river: [
        { f: 'blank', cards: byRanks('2345789', u.concat(['6c'])), act: 'Miser gros', why: 'Carte blanche : il paie avec toutes les mains que tu battais déjà.' },
        { f: 'bad', what: 'quinte et deux paires possibles', cards: byRanks('TQK', u.concat(['6c'])), act: 'Miser petit', why: 'Quelques mains te passent devant et ses mains de valeur ont peur : mise plus petite.' },
        { f: 'imp', what: 'full', cards: byRanks('A6', u.concat(['6c'])), act: 'Miser gros', why: 'Full : il paie très cher avec un as.' },
        { f: 'cf', cards: byRanks('J', u.concat(['6c'])), act: 'Check-fold', why: 'Le valet double le tableau et contrefait tes deux paires. (À voir : payer si un tirage couleur est sorti à la turn et a pu rater.)' }] },
      { f: 'blank', cards: byRanks(B, u), act: 'Check-call', why: 'Carte blanche : tu paies sa deuxième mise avec ta top paire.', river: [
        { f: 'blank', cards: byRanks(B, u.concat(['3c'])), act: 'Check-fold', why: 'Payer une troisième mise sans information, avec top paire mauvais kicker, c’est trop.' },
        { f: 'bad', cards: byRanks(BAD, u.concat(['3c'])), act: 'Check-fold', why: 'Encore plus mauvais que les blanches : tu te couches.' },
        { f: 'imp', what: 'deux paires', cards: byRanks('6', u.concat(['3c'])), act: 'Check-raise', why: 'Deux paires : check-raise s’il mise moins des trois quarts du pot ; check-call s’il mise très gros (sa range est alors plus forte).' },
        { f: 'imp', what: 'brelan', cards: byRanks('A', u.concat(['3c'])), act: 'Check-call', why: 'Brelan d’as : tu paies (on pourrait débattre d’une mise en premier).' }] },
      { f: 'bad', what: 'deuxième paire, quinte possible', cards: byRanks(BAD, u), act: 'Check-fold', why: '10, valet, dame, roi : ses deux paires et ses quintes passent devant ta top paire petit kicker. Tu te couches, sauf mise toute petite.' }] };
  }
  function video2() {
    var hand = ['Jh', '7h'], flop = ['Ks', 'Jd', '2h'], u = hand.concat(flop);
    return { title: 'Exemple 2 : J♥7♥ sur K-J-2', hand: hand, flop: flop, used: u, ctx: 'Tu défends en grosse blinde contre une ouverture du bouton. Flop K♠ J♦ 2♥ : il mise 40 % du pot, tu paies avec la deuxième paire et une porte dérobée à cœur.', turn: [
      { f: 'imp', what: 'brelan', cards: byRanks('J', u), act: 'Miser en premier', why: 'Valet qui double : il mise peu en bluff et contrôle le pot avec ses rois. Tu mises en premier.', river: [
        { f: 'blank', cards: byRanks('3456789', u.concat(['Jc'])), act: 'Miser gros', why: 'Carte qui ne fait peur à personne : il paie avec tous ses rois, grosse mise.' },
        { f: 'bad', what: 'fait peur à ses rois', cards: byRanks('TQA', u.concat(['Jc'])).concat(byRanks('2', u.concat(['Jc']))), act: 'Miser petit', why: 'Une carte qui fait peur à ses rois (dame, as, 10, troisième cœur) : mise plus petite pour être payé.' },
        { f: 'imp', what: 'full ou carré', cards: byRanks('7J', u.concat(['Jc'])).concat(byRanks('K', u.concat(['Jc']))), act: 'Miser petit', why: 'Ta main est énorme : une petite mise lui laisse croire qu’il peut payer avec un roi ou deux paires.' }] },
      { f: 'imp', what: 'deux paires', cards: byRanks('7', u), act: 'Check-raise', why: 'Avec deux paires, il continue à miser ses rois et ses bluffs : tu relances.', river: [
        { f: 'blank', cards: byRanks('34568', u.concat(['7c'])).concat(byRanks('9', u.concat(['7c']))), act: 'Miser gros', why: 'Pas de carte qui fait peur : il paie avec ce qu’il payait déjà.' },
        { f: 'bad', what: 'quintes et deux paires possibles', cards: byRanks('TQ', u.concat(['7c'])), act: 'Miser petit', why: 'Quelques mains te passent devant et ses rois ont peur : mise plus petite.' },
        { f: 'bad', what: 'as', cards: byRanks('A', u.concat(['7c'])), act: 'Check-call', why: 'Sur un as, tu checkes (une petite mise de valeur se discute).' },
        { f: 'cf', cards: byRanks('K2', u.concat(['7c'])), act: 'Check-fold', why: 'Le roi (ou le 2) double le tableau et contrefait tes deux paires : tu checkes et te couches, sauf s’il avait un tirage couleur qui a raté.' },
        { f: 'imp', what: 'full', cards: byRanks('J7', u.concat(['7c'])), act: 'Miser gros', why: 'Full : il paie avec presque toutes ses mains de valeur, grosse mise.' }] },
      { f: 'eq', what: 'tirage couleur', cards: byRanks('345689TQA', u, 'h'), act: 'Check-call', why: 'Un cœur te donne le tirage couleur : tu paies la deuxième mise.', river: [
        { f: 'imp', what: 'couleur', cards: byRanks('34568TQA', u.concat(['9h']), 'h'), act: 'Check-raise', why: 'Couleur par la porte dérobée : il ne la craint pas, il mise ses rois et ses as, check-raise.' },
        { f: 'imp', what: 'brelan', cards: byRanks('J', u.concat(['9h'])), act: 'Miser en premier', why: 'Brelan de valets : il checkerait trop souvent derrière, tu mises.' },
        { f: 'imp', what: 'deux paires', cards: byRanks('7', u.concat(['9h'])), act: 'Check-call', why: 'Deux paires : tu bats une partie de ses mains de valeur, tu paies la troisième mise (pas de check-raise, le tableau est dangereux).' },
        { f: 'blank', cards: byRanks('234568TQKA', u.concat(['9h']), 'x'), act: 'Check-fold', why: 'Sans amélioration, tu ne paies pas une troisième mise.' }] },
      { f: 'eq', what: 'roi : moins de top paires chez lui', cards: byRanks('K', u), act: 'Check-call', why: 'Le roi réduit le nombre de rois qu’il peut avoir : tu paies encore.', river: [
        { f: 'imp', what: 'full', cards: byRanks('KJ', u.concat(['Kc'])), act: 'Miser en premier', why: 'Full : tu mises.' },
        { f: 'blank', cards: byRanks('2345678TQA', u.concat(['Kc'])), act: 'Check-fold', why: 'Toutes les autres rivers : tu te couches sur sa troisième mise.' }] },
      { f: 'blank', cards: byRanks('345689', u, 'x').concat(byRanks('2', u, 'x')), act: 'Check-fold', why: 'Deuxième paire avec un mauvais kicker : même sur une carte blanche, tu te couches sur la deuxième mise.' },
      { f: 'bad', what: 'cartes hautes et quintes', cards: byRanks('AQT', u, 'x'), act: 'Check-fold', why: 'As, dame ou 10 : encore plus de mains te battent, tu te couches.' }] };
  }
  /* ---------- Stockage des arbres du joueur ---------- */
  function skey() { var p = PA.player(); return 'pa2arbres_' + (p ? p.id : 'x'); }
  function loadMine() { var S = window.PA_STORE; return (S && S.get(skey())) || []; }
  function saveMine(L) { if (window.PA_STORE) window.PA_STORE.set(skey(), L); }
  /* ---------- Affichage d'un arbre ---------- */
  function famChip(f, what) { var F = FAM[f]; return '<span class="chip" style="border-color:' + F[1] + ';color:' + F[1] + '">' + F[0] + (what ? ' · ' + what : '') + '</span>'; }
  function actSel(act, list, path, editable) {
    if (!editable) return '<b style="color:var(--gold)">' + act + '</b>';
    return '<select data-arsel="' + path + '" style="background:var(--panel2);color:var(--gold);font-weight:700;border:1px solid var(--line);border-radius:8px;padding:4px 6px;font:inherit">' + list.map(function (x) { return '<option' + (x === act ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>';
  }
  function pc(x) { return Math.round(x * 100) + ' %'; }
  function eqLine(e, need, river, act) {
    if (e === null || e === undefined) return '';
    var ok = need ? e >= need : null;
    if (need && /fold/i.test(act || '') && e >= need + 0.1) return '<div class="small" style="color:#ffd43b">' + (river ? 'Tu bats ≈ ' : 'Équité ≈ ') + pc(e) + (river ? ' de ses mains' : ' contre ses mains') + ' · il te faut ' + pc(need) + ' : à discuter, payer se défend contre un joueur qui bluffe assez.</div>';
    return '<div class="small" style="color:' + (ok === null ? '#c9c9cf' : ok ? '#4fe08f' : '#ff8080') + '">' + (river ? 'Tu bats ≈ ' : 'Équité ≈ ') + pc(e) + (river ? ' de ses mains' : ' contre ses mains') + (need ? ' · il te faut ' + pc(need) + ' pour payer' : '') + '</div>';
  }
  function labels(T) {
    var c = cfgOf(T.cfg), mw = c.role === 'mw';
    if (c.lead) return { turn: mw ? 'Turn (la grosse blinde mise) :' : 'Turn (il mise) :', bet: (mw ? 'Tu paies, la grosse blinde mise encore à la river' : 'Tu paies, il mise encore à la river'), cb: 'Tu paies, ' + (mw ? 'la grosse blinde checke' : 'il checke') + ' la river : tu peux miser', turnQ: (mw ? 'La grosse blinde mise devant toi.' : 'Il mise devant toi.') + ' Que fais-tu à la turn ?', riverBetQ: 'Il mise encore à la river. Que fais-tu ?', riverCbQ: 'Il checke la river. Que fais-tu ?', need: true };
    if (mw) return { turn: 'Turn (la grosse blinde checke) :', bet: 'Tu mises la turn et on te paie : river (on checke)', cb: 'Tu checkes la turn, tout le monde aussi : river', turnQ: 'La grosse blinde checke, tu parles avant le bouton. Que fais-tu à la turn ?', riverBetQ: 'On a payé ta mise. River : tout le monde checke. Que fais-tu ?', riverCbQ: 'Tout le monde a checké la turn. River : que fais-tu ?', need: false };
    if (c.role === 'ip') return { turn: 'Turn (il checke) :', bet: 'Tu mises la turn et il paie : river (il checke)', cb: 'Tu checkes derrière la turn : river (il checke)', turnQ: 'Il checke. Que fais-tu à la turn ?', riverBetQ: 'Il a payé ta mise. River : il checke. Que fais-tu ?', riverCbQ: 'Tu as checké la turn. River : il checke encore. Que fais-tu ?', need: false };
    return { turn: 'Turn :', bet: null, cb: null, turnQ: 'Il mise. Que fais-tu à la turn ?', riverBetQ: null, riverCbQ: 'Il a checké derrière la turn. River : tu parles en premier. Que fais-tu ?', need: true };
  }
  function treeHtml(T, editable) {
    var ui = U(); A.cur = T;
    var cfg = cfgOf(T.cfg), ip = isIP(cfg), m = T.math || potMath(cfg), LB = labels(T), needOn = LB.need;
    var h = '<div class="card stack" style="gap:6px"><div class="row" style="gap:12px;align-items:center;flex-wrap:wrap"><span><span class="small muted">Ta main</span><br>' + T.hand.map(function (c) { return cardHtml(c, true); }).join('') + '</span><span><span class="small muted">Flop</span><br>' + T.flop.map(function (c) { return cardHtml(c, true); }).join('') + '</span></div><div class="small">' + ui.esc(T.ctx || '') + '</div><div class="small muted">Tu as : ' + CATFR[eff(T.hand, T.flop)] + '.</div>' +
      (T.math ? '<div class="small muted">Pot : flop ' + f1(m.pot0) + ' → turn ' + f1(m.potT) + ' → river ' + f1(m.potR) + ' BB · tapis restant à la river ' + f1(m.stR) + ' BB' + (m.shortT ? ' · <b style="color:var(--gold)">tapis court : les relances deviennent des tapis</b>' : '') + '</div>' : '') + '</div>';
    h += '<div class="small muted">Touche une famille de turns (la première est déjà ouverte) pour voir ce que tu fais à la river.' + (editable ? ' Change une action avec sa liste : l’arbre est à toi.' : '') + (T.turn.some(function (g) { return g.eq !== undefined && g.eq !== null; }) ? ' Les équités sont calculées contre les mains ' + (cfg.role === 'mw' ? 'des deux joueurs' : 'avec lesquelles il ' + (ip && !cfg.lead ? 'paie tes mises' : 'mise')) + ' à ce moment du coup (mains faites, tirages et une part de bluffs, à partir de leurs ranges avant le flop) : c’est un modèle simple, un ordre de grandeur.' : '') + '</div>';
    T.turn.forEach(function (g, i) {
      var open = A.open === i, hasR = g.river || g.cb;
      h += '<div class="card stack" style="gap:6px;border-color:' + FAM[g.f][1] + '"><div data-ar="open" data-v="' + i + '" style="cursor:pointer" class="stack"><div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap">' + famChip(g.f, g.what) + '<span class="small muted">' + g.cards.length + ' carte' + (g.cards.length > 1 ? 's' : '') + (hasR ? (open ? ' ▲' : ' ▼') : '') + '</span></div><div>' + cardsList(g.cards) + '</div></div>' +
        '<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="small">' + LB.turn + '</span>' + actSel(g.act, T.math ? acts(T, 'turn') : TURN_ACTS, i, editable) + '</div><div class="small">' + ui.esc(g.why || '') + '</div>' + eqLine(g.eq, needOn && T.math ? m.needT : 0, false, g.act);
      if (open && g.river) {
        A.cur = { used: T.used.concat([g.riverOf || g.cards[0]]) };
        h += '<div class="stack" style="gap:6px;border-left:3px solid ' + FAM[g.f][1] + ';padding-left:10px;margin-top:4px"><b class="small">' + (LB.bet || 'S’il mise la turn (« ' + g.act + ' ») : river') + '</b>' + g.river.map(function (r, j) {
          return '<div class="stack" style="gap:3px;padding:6px 0;border-bottom:1px solid var(--line)"><div>' + famChip(r.f, r.what) + '</div><div>' + cardsList(r.cards) + '</div><div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="small">River :</span>' + actSel(r.act, T.math ? acts(T, 'river') : RIVER_ACTS, i + '.' + j, editable) + '</div><div class="small muted">' + ui.esc(r.why || '') + '</div>' + eqLine(r.eq, needOn && T.math ? m.needR : 0, true, r.act) + '</div>';
        }).join('') + '</div>';
        A.cur = T;
      } else if (open && !g.river && !g.cb && (!ip || cfg.lead)) h += '<div class="small muted">' + (g.act === 'Tapis' || g.act === 'Check-raise tapis' ? 'Tapis à la turn : pas de river à préparer de ce côté.' : g.act === 'Relancer' ? 'Tu relances à la turn : la suite dépend de sa réponse.' : 'Tu te couches à la turn : pas de river à préparer de ce côté.') + '</div>';
      if (open && (g.cb || (!ip && !T.math && g.act !== 'Miser en premier'))) {
        var cb = g.cb || (g.cb = cbBranch(T.hand, T.flop, g.cards[0], T.used, T.prof || A.prof));
        A.cur = { used: T.used.concat([g.riverOf || g.cards[0]]) };
        h += '<div class="stack" style="gap:6px;border-left:3px dashed var(--gold);padding-left:10px;margin-top:6px"><b class="small">' + (LB.cb || 'S’il checke derrière à la turn : river, tu parles en premier' + (T.auto ? '' : ' (proposé par l’appli)')) + '</b>' + cb.map(function (r, j) {
          return '<div class="stack" style="gap:3px;padding:6px 0;border-bottom:1px solid var(--line)"><div>' + famChip(r.f, r.what) + '</div><div>' + cardsList(r.cards) + '</div><div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="small">River :</span>' + actSel(r.act, T.math ? acts(T, ip ? (cfg.lead ? 'cb' : 'river') : 'cb') : CB_ACTS, i + '.cb.' + j, editable) + '</div><div class="small muted">' + ui.esc(r.why || '') + '</div>' + eqLine(r.eq, 0, true) + '</div>';
        }).join('') + '</div>';
        A.cur = T;
      }
      h += '</div>';
    });
    return h;
  }
  function cfgSel() {
    var c = cfgOf(A.cfg);
    return '<div class="card stack" style="gap:8px"><b class="small">Le coup</b><div class="seg">' + Object.keys(ROLES).map(function (k) { return '<button class="' + (c.role === k ? 'on' : '') + '" data-ar="cfg" data-k="role" data-v="' + k + '">' + ROLES[k][0] + '</button>'; }).join('') + '</div><div class="small muted">' + ROLES[c.role][1] + '.</div>' + (c.role !== 'def' ? '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="small">À la turn :</span><div class="seg"><button class="' + (!c.lead ? 'on' : '') + '" data-ar="cfg" data-k="lead" data-v="0">' + (c.role === 'mw' ? 'on checke' : 'il checke') + '</button><button class="' + (c.lead ? 'on' : '') + '" data-ar="cfg" data-k="lead" data-v="1">' + (c.role === 'mw' ? 'la grosse blinde mise devant toi' : 'il mise devant toi') + '</button></div></div>' : '') +
      '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="small">' + (c.role !== 'def' && !c.lead ? 'Ta mise' : 'Sa mise') + ' :</span><div class="seg">' + SIZES.map(function (z) { return '<button class="' + (Math.abs(c.size - z[0]) < 0.01 ? 'on' : '') + '" data-ar="cfg" data-k="size" data-v="' + z[0] + '">' + z[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="small">Tapis :</span><div class="seg">' + DEPTHS.map(function (d) { return '<button class="' + (c.depth === d ? 'on' : '') + '" data-ar="cfg" data-k="depth" data-v="' + d + '">' + d + ' BB</button>'; }).join('') + '</div></div></div>';
  }
  function profSel() {
    return '<div class="card stack" style="gap:6px"><b class="small">Ton adversaire</b><div class="seg">' + Object.keys(PROF).map(function (k) { return '<button class="' + (A.prof === k ? 'on' : '') + '" data-ar="prof" data-v="' + k + '">' + PROF[k][0] + '</button>'; }).join('') + '</div><div class="small muted">' + PROF[A.prof][1] + '. Les actions proposées s’adaptent à lui.</div></div>';
  }
  /* ---------- Sélecteur de cartes ---------- */
  function picker() {
    var sel = A.hand.concat(A.flop);
    var h = '<div class="card stack"><b>' + (A.pick === 'hand' ? 'Choisis tes 2 cartes' : 'Choisis les 3 cartes du flop') + '</b><div class="row" style="gap:10px;flex-wrap:wrap"><span class="small">Main : ' + (A.hand.map(function (c) { return cardHtml(c); }).join('') || '–') + '</span><span class="small">Flop : ' + (A.flop.map(function (c) { return cardHtml(c); }).join('') || '–') + '</span></div>';
    h += '<div style="display:grid;grid-template-columns:repeat(13,1fr);gap:3px">' + SUITS.map(function (s) { return RK.split('').reverse().map(function (r) { var c = r + s, on = sel.indexOf(c) >= 0, red = s === 'h' || s === 'd'; return '<button data-ar="card" data-v="' + c + '" style="padding:6px 0;border-radius:6px;border:1px solid ' + (on ? 'var(--gold)' : 'var(--line)') + ';background:' + (on ? 'var(--gold)' : '#fff') + ';color:' + (on ? '#111' : red ? '#d62828' : '#111') + ';font-weight:800;font-size:13px">' + (r === 'T' ? '10' : r) + SYM[s] + '</button>'; }).join(''); }).join('') + '</div>';
    h += '<div class="row" style="gap:6px"><button class="btn" data-ar="clear">Effacer</button><span class="small muted" style="align-self:center">L’arbre se construit dès la 5e carte.</span></div></div>';
    return h;
  }
  /* ---------- Arbres des exemples (calculés une fois, avec leurs équités) ---------- */
  function vid(n) {
    A.vc = A.vc || {};
    if (!A.vc[n]) { var T = n === 1 ? video1() : video2(); T.cfg = { role: 'def', size: 0.4, depth: 100 }; T.math = potMath(cfgOf(T.cfg)); T.turn.forEach(function (g) { if (!g.cb && g.act !== 'Miser en premier') g.cb = cbBranch(T.hand, T.flop, g.cards[0], T.used, 'std'); }); try { addEquity(T); } catch (e) {} A.vc[n] = T; }
    return A.vc[n];
  }
  /* ---------- Plus d'exemples (construits par l'appli) ---------- */
  var MORE = [
    { t: '7-7 sur un board bas : overpaire fragile', h: ['7h', '7c'], f: ['6s', '5d', '3c'], c: { role: 'ip', size: 0.5, depth: 100 }, n: 'Tu as relancé au bouton, la grosse blinde paie. Ta paire est au-dessus du board, mais beaucoup de turns la dépassent ou complètent une quinte.' },
    { t: 'A-10 qui rate sur K-7-2', h: ['As', 'Td'], f: ['Kd', '7c', '2h'], c: { role: 'ip', size: 0.33, depth: 100 }, n: 'Board sec : tu as misé petit au flop avec ton as-hauteur. Quelles turns t’autorisent une deuxième mise ?' },
    { t: 'Tirage couleur max en grosse blinde', h: ['Ah', '5h'], f: ['Kh', '8h', '3c'], c: { role: 'def', size: 0.5, depth: 100 }, n: 'Tu défends en grosse blinde avec le tirage couleur à l’as : quand payer, quand relancer, que faire à la river si elle rate.' },
    { t: '8-8 en grosse blinde sous un valet', h: ['8s', '8d'], f: ['Jc', '9d', '4s'], c: { role: 'def', size: 0.33, depth: 100 }, n: 'Paire moyenne sous la top paire : combien de mises payer, et sur quelles cartes lâcher.' },
    { t: 'Top paire en position à 40 BB', h: ['Ks', 'Qs'], f: ['Qd', '7c', '4h'], c: { role: 'ip', size: 0.33, depth: 40 }, n: 'Top paire bon kicker avec un tapis moyen : quand le tapis arrive-t-il, et quand ralentir ?' },
    { t: '9-8 assortis : tirage par les deux bouts à 40 BB', h: ['9c', '8c'], f: ['Ts', '7d', '2h'], c: { role: 'ip', size: 0.5, depth: 40 }, n: 'Tu as relancé avec un connecteur, tu as un tirage par les deux bouts : semi-bluff à la turn, et la river ratée.' },
    { t: 'À trois : A-K sur K-7-2', h: ['Ah', 'Kc'], f: ['Kd', '7c', '2h'], c: { role: 'mw', size: 0.5, depth: 100 }, n: 'Tu as la top paire, deux joueurs ont payé ton c-bet : comment garder la valeur sans te faire piéger.' },
    { t: 'Il mise devant toi à la turn : A-V sur A-7-2', h: ['Ah', 'Jc'], f: ['As', '7d', '2c'], c: { role: 'ip', size: 0.5, depth: 100, lead: true }, n: 'Tu as relancé et misé au flop. À la turn, la grosse blinde mise dans le relanceur : payer, relancer ou se coucher ?' }];
  function moreTree(i) {
    A.mc = A.mc || {};
    if (!A.mc[i]) { var e = MORE[i], T = buildTree(e.h.slice(), e.f.slice(), 'std', e.c); T.title = 'Exemple : ' + e.t; T.ctx = e.n + ' ' + T.ctx; A.mc[i] = T; }
    return A.mc[i];
  }
  /* ---------- Arbres tirés de tes vraies mains (Analyser) ---------- */
  function realTrees() {
    if (A.rt) return A.rt;
    var out = [];
    try {
      var db = window.PA_HH && window.PA_HH.loadDB ? window.PA_HH.loadDB() : null, H = db && db.hands ? db.hands.slice().reverse() : [];
      H.forEach(function (h) {
        if (out.length >= 8 || !h.fl || h.fl.t !== 'srp' || !h.fl.c || h.fl.c.length !== 4 || !h.fl.b || h.fl.b.length !== 6) return;
        var sq = h.fl.s || [], role = null, size = 0.5;
        for (var k = 0; k + 1 < sq.length; k++) {
          var mb = /^([hv])[bA](\d+)/.exec(sq[k]); if (!mb) continue;
          if (mb[1] === 'v' && sq[k + 1] === 'hc') { role = 'def'; size = +mb[2] / 100; } else if (mb[1] === 'h' && sq[k + 1] === 'vc') { role = 'ip'; size = +mb[2] / 100; }
          break;
        }
        if (!role) return;
        var e0 = h.fl.eff || 100;
        var sz = SIZES.reduce(function (b, z) { return Math.abs(z[0] - size) < Math.abs(b - size) ? z[0] : b; }, 0.5), dp = DEPTHS.reduce(function (b, d) { return Math.abs(d - e0) < Math.abs(b - e0) ? d : b; }, 100);
        var hand = [h.fl.c.slice(0, 2), h.fl.c.slice(2)], flop = [h.fl.b.slice(0, 2), h.fl.b.slice(2, 4), h.fl.b.slice(4)];
        var T = buildTree(hand, flop, 'std', { role: role, size: sz, depth: dp });
        T.title = 'Ta vraie main du ' + String(h.d || '').split('-').reverse().slice(0, 2).join('/') + (h.t ? ' (' + h.t + ')' : ''); T.real = true; out.push(T);
      });
    } catch (e) {}
    return (A.rt = out);
  }
  /* ---------- Exercice : la turn, puis la river ---------- */
  function exKey() { var p = PA.player(); return 'pa2arbresEx_' + (p ? p.id : 'x'); }
  function exStats() { var S = window.PA_STORE, v = S && S.get(exKey()); return v || { t: [0, 0], r: [0, 0] }; }
  function exCount(street, ok) { var st = exStats(); st[street][1]++; if (ok) st[street][0]++; if (window.PA_STORE) window.PA_STORE.set(exKey(), st); }
  function exTrees() {
    if (A.exSrc === 'vraies') return realTrees();
    var L = [vid(1), vid(2)]; MORE.forEach(function (e, i) { L.push(moreTree(i)); }); loadMine().forEach(function (t) { L.push(t); }); return L;
  }
  function newEx() {
    var L = exTrees(); if (!L.length) { A.ex = { none: true, ok: 0, n: 0 }; return; }
    var T = L[Math.floor(Math.random() * L.length)], gs = T.turn.filter(function (g) { return g.cards.length; });
    var g = gs[Math.floor(Math.random() * gs.length)], c = g.cards[Math.floor(Math.random() * g.cards.length)];
    A.ex = { T: T, g: g, card: c, step: 'fam', ok: A.ex && !A.ex.none ? A.ex.ok : 0, n: A.ex && !A.ex.none ? A.ex.n : 0, ansF: null, ansA: null };
  }
  function exRiver(E) { // la river à jouer après la turn : la branche qui suit l'action de l'arbre
    var g = E.g, ip = isIP(cfgOf(E.T.cfg)) && !cfgOf(E.T.cfg).lead, br = null, kind = '';
    if (g.river && g.river.length && (ip || !g.cb || Math.random() < 0.6)) { br = g.river; kind = 'bet'; } else if (g.cb && g.cb.length) { br = g.cb; kind = 'cb'; }
    if (!br) return null;
    var r = br[Math.floor(Math.random() * br.length)], used = E.T.used.concat([E.card]), cards = r.cards.filter(function (c) { return used.indexOf(c) < 0; });
    if (!cards.length) return null;
    return { r: r, kind: kind, card: cards[Math.floor(Math.random() * cards.length)] };
  }
  function exHtml() {
    var ui = U(); if (!A.ex) newEx(); var E = A.ex, st = exStats();
    var src = '<div class="seg"><button class="' + (A.exSrc !== 'vraies' ? 'on' : '') + '" data-ar="exsrc" data-v="ex">Exemples et mes arbres</button><button class="' + (A.exSrc === 'vraies' ? 'on' : '') + '" data-ar="exsrc" data-v="vraies">🎯 Mes vraies mains</button></div>';
    var tot = '<div class="small muted">Ton score total : turn ' + st.t[0] + ' / ' + st.t[1] + (st.t[1] ? ' (' + Math.round(st.t[0] / st.t[1] * 100) + ' %)' : '') + ' · river ' + st.r[0] + ' / ' + st.r[1] + (st.r[1] ? ' (' + Math.round(st.r[0] / st.r[1] * 100) + ' %)' : '') + '</div>';
    if (E.none) return src + '<div class="card small">Aucune de tes vraies mains ne convient encore : il faut des coups importés (Analyser › Importer) où tu as payé une mise au flop, ou misé au flop et été payé, en pot simple.</div>' + tot;
    var T = E.T, c9 = cfgOf(T.cfg), ip = isIP(c9), LB = labels(T);
    var h = src + '<div class="card stack"><div class="small muted">' + ui.esc(T.title || 'Ton arbre') + ' · cette série ' + E.ok + ' / ' + E.n + '</div><div class="row" style="gap:12px;flex-wrap:wrap"><span><span class="small muted">Ta main</span><br>' + T.hand.map(function (c) { return cardHtml(c, true); }).join('') + '</span><span><span class="small muted">' + (E.rv && E.step !== 'done' ? 'Flop, turn, river' : 'Flop + turn') + '</span><br>' + T.flop.map(function (c) { return cardHtml(c, true); }).join('') + ' ' + (E.rv && E.step !== 'done' ? cardHtml(E.card, true) + ' ' : '') + '<span style="outline:2px solid var(--gold);border-radius:6px;display:inline-block">' + cardHtml(E.rv && E.step !== 'done' ? E.rv.card : E.card, true) + '</span></span></div><div class="small">' + ui.esc(T.ctx || '') + '</div></div>';
    if (E.step === 'fam') {
      h += '<div class="card stack"><b>Dans quelle famille range-tu cette turn ?</b>' + ['blank', 'bad', 'imp', 'eq'].map(function (f) { return '<button class="btn" data-ar="exf" data-v="' + f + '" style="justify-content:flex-start;border-color:' + FAM[f][1] + '">' + FAM[f][0] + ' <span class="small muted">· ' + FAM[f][2] + '</span></button>'; }).join('') + '</div>';
    } else if (E.step === 'act') {
      var okF = E.ansF === E.g.f || (E.g.f === 'cf' && E.ansF === 'bad');
      h += '<div class="card small" style="border-color:' + (okF ? '#4fe08f' : '#ffd43b') + '">' + (okF ? 'Bien vu : ' : 'Pour cet arbre, c’est plutôt : ') + '<b>' + FAM[E.g.f][0] + '</b>' + (E.g.what ? ' (' + E.g.what + ')' : '') + '.</div>';
      h += '<div class="card stack"><b>' + LB.turnQ + '</b>' + (T.math ? acts(T, 'turn') : TURN_ACTS).map(function (a) { return '<button class="btn" data-ar="exa" data-v="' + a + '" style="justify-content:flex-start">' + a + '</button>'; }).join('') + '</div>';
    } else if (E.step === 'done') {
      var ok = E.ansA === E.g.act;
      h += '<div class="card stack" style="border-color:' + (ok ? '#4fe08f' : '#ff8080') + '"><b style="color:' + (ok ? '#4fe08f' : '#ff8080') + '">' + (ok ? 'Bonne réponse' : 'Pas ici') + ' : ' + E.ansA + '</b>' + (ok ? '' : '<div class="small">L’arbre dit : <b>' + E.g.act + '</b></div>') + '<div>' + ui.esc(E.g.why || '') + '</div>' + eqLine(E.g.eq, LB.need && T.math ? T.math.needT : 0, false) + '</div>';
      if (E.rvNext === undefined) E.rvNext = exRiver(E);
      h += (E.rvNext ? '<button class="btn gold" data-ar="exriv">Jouer la river ›</button>' : '') + '<button class="btn' + (E.rvNext ? '' : ' gold') + '" data-ar="exnext">Turn suivante</button>';
    } else if (E.step === 'river') {
      var q = E.rv.kind === 'bet' ? (LB.riverBetQ || 'Tu as joué « ' + E.g.act + ' » à la turn. River : il mise encore. Que fais-tu ?') : LB.riverCbQ;
      var L = T.math ? acts(T, E.rv.kind === 'bet' || (ip && !c9.lead) ? 'river' : 'cb') : (E.rv.kind === 'bet' ? RIVER_ACTS : CB_ACTS);
      h += '<div class="card stack"><b>' + q + '</b>' + L.map(function (a) { return '<button class="btn" data-ar="exra" data-v="' + a + '" style="justify-content:flex-start">' + a + '</button>'; }).join('') + '</div>';
    } else {
      var r = E.rv.r, ok2 = E.ansR === r.act;
      h += '<div class="card stack" style="border-color:' + (ok2 ? '#4fe08f' : '#ff8080') + '"><b style="color:' + (ok2 ? '#4fe08f' : '#ff8080') + '">' + (ok2 ? 'Bonne réponse' : 'Pas ici') + ' : ' + E.ansR + '</b>' + (ok2 ? '' : '<div class="small">L’arbre dit : <b>' + r.act + '</b></div>') + '<div>' + famChip(r.f, r.what) + '</div><div>' + ui.esc(r.why || '') + '</div>' + eqLine(r.eq, 0, true) + '</div><button class="btn gold" data-ar="exnext">Coup suivant</button>';
    }
    return h + tot;
  }
  /* ---------- Fiche PDF d'un arbre ---------- */
  function treePdf(T) {
    var X = window.PA_EXPORT, K = X.PDF, d = X.newDoc('Arbre de décision'), M = K.M, CW = K.CW, c8 = cfgOf(T.cfg), ip = isIP(c8), LB = labels(T);
    function cardsPdf(x, y, L, used, size, maxW) {
      maxW = maxW || CW - 30; var byR = {}, cut = false; L.forEach(function (c) { (byR[c[0]] = byR[c[0]] || []).push(c); }); var x0 = x;
      RK.split('').reverse().forEach(function (r) { if (!byR[r] || cut) return; if (x - x0 > maxW - 30) { d.text(x, y, '…', size, true, K.GREY); cut = true; return; } var free = 4 - used.filter(function (c) { return c[0] === r; }).length;
        if (byR[r].length >= free) { var t = r === 'T' ? '10' : r; d.text(x, y, t, size, true, K.INK); x += d.tw(t, size, true) + 5; } else byR[r].forEach(function (c) { x += d.card(x, y, c, size); }); x += 2; });
    }
    var FN = { blank: 'Blanches', bad: 'Gênantes', imp: 'Améliorent ta main', eq: 'Te donnent un tirage', cf: 'Contrefont ta main' }, FC = { blank: '0.45 0.45 0.5', bad: '0.80 0.20 0.20', imp: '0.10 0.55 0.30', eq: '0.20 0.45 0.80', cf: '0.85 0.50 0.10' };
    d.newPage(); d.h1('Arbre de décision', T.title || ('Ta main sur ce flop · ' + (c8.role === 'mw' ? 'à trois' : ip ? 'en position' : 'hors de position')));
    d.need(30); d.text(M, d.y - 14, 'Ta main', 9, false, K.GREY); d.cards(M + 44, d.y - 14, T.hand, 14); d.text(M + 130, d.y - 14, 'Flop', 9, false, K.GREY); d.cards(M + 158, d.y - 14, T.flop, 14); d.y -= 26;
    d.para(M, T.ctx || '', 8.5, K.GREY);
    if (T.math) d.para(M, 'Pot : flop ' + f1(T.math.pot0) + ' > turn ' + f1(T.math.potT) + ' > river ' + f1(T.math.potR) + ' BB · tapis restant à la river ' + f1(T.math.stR) + ' BB.' + (LB.need ? ' Pour payer sa mise à la turn, il te faut ' + pc(T.math.needT) + ' d’équité.' : ''), 8.5, K.GREY);
    d.y -= 6;
    T.turn.forEach(function (g) {
      var lines = (g.river ? g.river.length + 1 : 0) + (g.cb ? g.cb.length + 1 : 0);
      d.need(Math.min(300, 58 + lines * 13));
      d.rect(M, d.y - 16, CW, 16, K.PALE); d.rect(M, d.y - 16, 3, 16, FC[g.f]);
      d.text(M + 8, d.y - 11.5, LB.turn.replace(/ :$/, '') + ' · ' + FN[g.f] + (g.what ? ' (' + g.what + ')' : ''), 9.5, true, FC[g.f], null, CW - 170);
      d.text(M, d.y - 11.5, g.act, 9.5, true, K.INK, 'r', CW - 6); d.y -= 20;
      cardsPdf(M + 8, d.y - 9, g.cards, T.used, 9.5); d.y -= 14;
      d.para(M + 8, (g.why || '') + (g.eq !== undefined && g.eq !== null ? ' Équité environ ' + pc(g.eq) + ' contre ses mains.' : ''), 8, K.GREY, CW - 8);
      [[g.river, LB.bet || 'S’il mise la turn : river'], [g.cb, LB.cb || 'S’il checke derrière la turn : river, tu parles en premier']].forEach(function (B) {
        if (!B[0] || !B[0].length) return; d.need(14); d.text(M + 16, d.y - 9, B[1], 8.5, true, K.INK); d.y -= 13;
        var used2 = T.used.concat([g.riverOf || g.cards[0]]);
        B[0].forEach(function (r) { d.need(13); d.text(M + 22, d.y - 9, FN[r.f] + (r.what ? ' (' + r.what + ')' : ''), 8, false, FC[r.f], null, 150); cardsPdf(M + 176, d.y - 9, r.cards, used2, 8, CW - 176 - 95); d.text(M, d.y - 9, r.act, 8.5, true, K.INK, 'r', CW - 6); d.y -= 12; });
      });
      d.y -= 8;
    });
    d.para(M, 'Les actions sont des repères à adapter à l’adversaire. Les équités sont calculées contre un modèle simple de ses mains à ce moment du coup (mains faites, tirages et une part de bluffs) : un ordre de grandeur. Méthode d’après la vidéo « Comment prendre une décision au poker ? » (Kill Tilt).', 7.5, K.GREY);
    return d.bytes();
  }
  function pdfName(T) { return 'Arbre-' + T.hand.join('') + '-sur-' + T.flop.join('') + '.pdf'; }
  /* ---------- Vue ---------- */
  function view() {
    var ui = U();
    if (window.PA_STORE && !window.PA_STORE.ready()) { window.PA_STORE.whenReady(function () { ui.render(); }); return ui.shell('entrainer', '<div class="stack"><h1>Arbres de décision</h1><div class="skel-w" role="status"><p class="muted">Chargement…</p><div class="skel"></div><div class="skel"></div><div class="skel s2"></div></div></div>'); }
    var q = /[?&]main=([2-9TJQKA][shdc][2-9TJQKA][shdc])&flop=((?:[2-9TJQKA][shdc]){3})/.exec(location.hash);
    if (q && A._q !== location.hash) { A._q = location.hash; A.hand = [q[1].slice(0, 2), q[1].slice(2)]; A.flop = [q[2].slice(0, 2), q[2].slice(2, 4), q[2].slice(4)]; A.tree = buildTree(A.hand, A.flop, A.prof, A.cfg); A.tab = 'mien'; A.open = 0; }
    var mine = loadMine();
    var tabs = [['v1', 'Exemple A♥6♥'], ['v2', 'Exemple J♥7♥'], ['plus', 'Plus d’exemples'], ['mien', 'Mon arbre'], ['ex', 'Exercice']];
    var h = '<div class="stack"><button class="back" data-act="nav" data-v="apresflophub">‹ Après le flop</button><h1>Arbres de décision</h1>';
    h += '<div class="seg">' + tabs.map(function (t) { return '<button class="' + (A.tab === t[0] ? 'on' : '') + '" data-ar="tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (A.tab === 'v1' || A.tab === 'v2') {
      h += ui.yo('La méthode : avant de payer au flop, tu prépares la suite. 1. Range toutes les turns en familles (blanches, gênantes, qui améliorent ta main, qui te donnent un tirage). 2. Décide une action par famille. 3. Pour chaque action, refais la même chose avec les rivers. Tu ne te retrouves plus jamais devant une carte sans savoir quoi faire.');
      h += treeHtml(vid(A.tab === 'v1' ? 1 : 2), false) + '<button class="btn block" data-ar="pdf" data-v="' + A.tab + '">📄 Fiche PDF de cet arbre</button>';
      h += '<div class="small muted">D’après la vidéo « Comment prendre une décision au poker ? » (chaîne Kill Tilt). Les choix sont exploitants : ils supposent un adversaire qui mise souvent et bluffe peu à certains endroits. Adapte-les à ton adversaire.</div>';
    } else if (A.tab === 'plus') {
      var mi = A.exm || 0;
      h += '<div class="card stack" style="gap:6px"><b class="small">Choisis un exemple</b>' + MORE.map(function (e, i) { return '<button class="btn" data-ar="exm" data-v="' + i + '" style="justify-content:flex-start;' + (i === mi ? 'border-color:var(--gold);color:var(--gold)' : '') + '">' + cardHtml(e.h[0]) + cardHtml(e.h[1]) + ' ' + ui.esc(e.t) + '</button>'; }).join('') + '</div>';
      h += treeHtml(moreTree(mi), false) + '<button class="btn block" data-ar="pdf" data-v="plus">📄 Fiche PDF de cet arbre</button>' + (A.msg ? '<div class="small">' + ui.esc(A.msg) + '</div>' : '');
      h += '<div class="small muted">Ces arbres sont construits par l’appli avec les repères du club. Pour en faire le tien et le modifier : « Mon arbre », avec la même main et le même flop.</div>';
    } else if (A.tab === 'mien') {
      if (!A.tree) {
        h += ui.yo('Choisis ta main et le flop : l’appli range les 47 turns en familles, propose une action pour chacune, puis fait la même chose pour les rivers. Tu peux changer chaque action et enregistrer ton arbre.');
        h += cfgSel() + profSel() + picker();
        if (mine.length) h += '<div class="card stack"><b>Mes arbres enregistrés</b>' + mine.map(function (t, i) { return '<div class="row" style="justify-content:space-between;gap:6px"><button class="btn" data-ar="load" data-v="' + i + '" style="justify-content:flex-start;flex:1">' + t.hand.map(function (c) { return cardHtml(c); }).join('') + ' sur ' + t.flop.map(function (c) { return cardHtml(c); }).join('') + '</button><button class="btn" data-ar="del" data-v="' + i + '" style="min-width:44px">✕</button></div>'; }).join('') + '</div>';
      } else {
        h += cfgSel() + profSel() + '<div id="arTree" style="scroll-margin-top:12px"></div>' + treeHtml(A.tree, true);
        h += '<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn gold" data-ar="save">Enregistrer cet arbre</button><button class="btn" data-ar="pdf" data-v="mien">📄 Fiche PDF</button><button class="btn" data-ar="new">Nouvel arbre</button></div>' + (A.msg ? '<div class="small">' + ui.esc(A.msg) + '</div>' : '');
        h += '<div class="small muted">Actions par défaut : hors de position, tu as payé sa mise au flop, et à la turn il mise ou il checke derrière ; en position, tu as misé au flop, il a payé et il checke, et tu mises ou tu checkes derrière. Avec un tapis court, les relances deviennent des tapis. Elles suivent les règles de la vidéo et du club (top paire : payer sur une carte blanche, se coucher sur une carte gênante ; deux paires : check-raise ; brelan par le tableau : miser en premier). Change-les selon ton adversaire.</div>';
      }
    } else {
      h += ui.yo('Une turn tombe : range-la dans sa famille, puis choisis ton action. Ensuite, joue la river. Les arbres : les deux exemples et tes arbres enregistrés, ou tes vraies mains importées.');
      h += exHtml();
    }
    return ui.shell('entrainer', h + '<div style="height:96px"></div></div>');
  }
  document.addEventListener('change', function (e) {
    var p = e.target && e.target.getAttribute && e.target.getAttribute('data-arsel'); if (p === null || p === undefined || !A.tree) return;
    var parts = String(p).split('.'), g = A.tree.turn[+parts[0]];
    if (parts.length === 1) {
      g.act = e.target.value; g.why = 'Ton choix.';
      if (A.tree.math) { riverBranches(A.tree, g); try { addEquity(A.tree); } catch (e2) {} }
      else if (g.act !== 'Check-fold' && !g.river) { var t = g.cards[0], b4 = A.tree.flop.concat([t]), used2 = A.tree.used.concat([t]); g.river = groupRivers(A.tree.hand, b4, used2, function (k, rv) { return riverActP(A.tree.hand, b4, rv, k, g.act, A.tree.prof || 'std'); }); g.riverOf = t; }
    } else if (parts[1] === 'cb') { var rc = g.cb[+parts[2]]; rc.act = e.target.value; rc.why = 'Ton choix.'; } else { var r = g.river[+parts[1]]; r.act = e.target.value; r.why = 'Ton choix.'; }
    A.msg = null; U().render();
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-ar]') : null; if (!t) return;
    var a = t.getAttribute('data-ar'), v = t.getAttribute('data-v');
    if (a === 'tab') { A.tab = v; A.open = 0; }
    else if (a === 'open') { A.open = A.open === +v ? null : +v; }
    else if (a === 'card') {
      var i = A.hand.indexOf(v), j = A.flop.indexOf(v);
      if (i >= 0) A.hand.splice(i, 1); else if (j >= 0) A.flop.splice(j, 1);
      else if (A.hand.length < 2) A.hand.push(v); else if (A.flop.length < 3) A.flop.push(v);
      A.pick = A.hand.length < 2 ? 'hand' : 'flop';
      if (A.hand.length === 2 && A.flop.length === 3) { A.tree = buildTree(A.hand.slice(), A.flop.slice(), A.prof, A.cfg); A.open = 0; A.msg = null; A._top = true; }
    }
    else if (a === 'clear') { A.hand = []; A.flop = []; A.pick = 'hand'; }
    else if (a === 'build') { A.tree = buildTree(A.hand.slice(), A.flop.slice(), A.prof, A.cfg); A.open = 0; A.msg = null; A._top = true; }
    else if (a === 'prof') { A.prof = v; if (A.tree) { A.tree = buildTree(A.tree.hand, A.tree.flop, v, A.cfg); A.msg = 'Arbre recalculé pour un adversaire ' + PROF[v][0].toLowerCase() + ' (tes changements manuels sont remplacés).'; } }
    else if (a === 'cfg') { var k0 = t.getAttribute('data-k'); A.cfg = cfgOf(A.cfg); A.cfg[k0] = k0 === 'role' ? v : k0 === 'lead' ? v === '1' : +v; if (A.tree) { A.tree = buildTree(A.tree.hand, A.tree.flop, A.prof, A.cfg); A.open = 0; A.msg = 'Arbre recalculé (tes changements manuels sont remplacés).'; } }
    else if (a === 'exm') { A.exm = +v; A.open = 0; }
    else if (a === 'pdf') { var TT = v === 'mien' ? A.tree : v === 'plus' ? moreTree(A.exm || 0) : vid(v === 'v1' ? 1 : 2); if (!TT || !window.PA_EXPORT || !window.PA_EXPORT.newDoc) return; try { window.PA_EXPORT.deliver(treePdf(TT), pdfName(TT), function (m) { A.msg = m; U().render(); }); } catch (e3) { A.msg = 'PDF impossible : ' + e3.message; } }
    else if (a === 'exsrc') { A.exSrc = v; A.ex = null; }
    else if (a === 'exriv') { A.ex.rv = A.ex.rvNext; A.ex.step = 'river'; }
    else if (a === 'exra') { A.ex.ansR = v; A.ex.step = 'rdone'; var okR = v === A.ex.rv.r.act; A.ex.n++; if (okR) A.ex.ok++; exCount('r', okR); }
    else if (a === 'new') { A.tree = null; A.hand = []; A.flop = []; A.pick = 'hand'; A.msg = null; }
    else if (a === 'save') { var L = loadMine(); var T = JSON.parse(JSON.stringify(A.tree)); T.title = 'Mon arbre : ' + T.hand.map(pretty).join('') + ' sur ' + T.flop.map(pretty).join(' '); L = L.filter(function (x) { return x.hand.join() + x.flop.join() !== T.hand.join() + T.flop.join(); }); L.unshift(T); saveMine(L.slice(0, 30)); A.msg = 'Arbre enregistré : il sert aussi dans l’exercice.'; }
    else if (a === 'load') { A.tree = loadMine()[+v]; A.prof = A.tree.prof || 'std'; if (A.tree.cfg) A.cfg = cfgOf(A.tree.cfg); A.open = 0; A._top = true; }
    else if (a === 'del') { var L2 = loadMine(); L2.splice(+v, 1); saveMine(L2); }
    else if (a === 'exf') { A.ex.ansF = v; A.ex.step = 'act'; }
    else if (a === 'exa') { A.ex.ansA = v; A.ex.step = 'done'; A.ex.n++; if (v === A.ex.g.act) A.ex.ok++; exCount('t', v === A.ex.g.act); }
    else if (a === 'exnext') { newEx(); }
    else return;
    U().render();
    if (A._top) { A._top = false; setTimeout(function () { var el = document.getElementById('arTree'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 30); }
  });
  window.PA_ARBRES = { _pdf: treePdf, _real: function () { A.rt = null; return realTrees(); }, view: view, build: buildTree, classify: classify, _v1: video1, _v2: video2 };
})();
