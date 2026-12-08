/* Poker Academy v3.9 — Arbres de décision (avec la branche « il checke derrière » et le réglage selon l'adversaire) après le flop (méthode : turns rangées en familles → une action par famille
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
  var A = { prof: 'std', tab: 'v1', open: null, hand: [], flop: [], pick: 'hand', tree: null, name: '', ex: null, msg: null };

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
  function buildTree(hand, flop, prof) {
    prof = prof || 'std';
    var used = hand.concat(flop), turns = deck().filter(function (c) { return used.indexOf(c) < 0; }), groups = {};
    turns.forEach(function (t) {
      var k = classify(hand, flop, t), a = turnActP(hand, flop, t, k, prof), key = k.f + '|' + a[0] + '|' + (k.f === 'imp' ? eff(hand, flop.concat([t])) : (k.what || ''));
      var g = groups[key] || (groups[key] = { f: k.f, act: a[0], why: a[1], what: k.what, cards: [] }); g.cards.push(t);
    });
    var order = { imp: 0, eq: 1, blank: 2, bad: 3, cf: 4 };
    var T = Object.keys(groups).map(function (k) { return groups[k]; }).sort(function (a, b) { return order[a.f] - order[b.f]; });
    T.forEach(function (g) {
      if (g.act !== 'Miser en premier') g.cb = cbBranch(hand, flop, g.cards[0], used, prof);
      if (g.act === 'Check-fold') return;
      var t = g.cards[0], b4 = flop.concat([t]), used2 = used.concat([t]), R = {};
      deck().filter(function (c) { return used2.indexOf(c) < 0; }).forEach(function (rv) {
        var k = classify(hand, b4, rv), a = riverActP(hand, b4, rv, k, g.act, prof), key = k.f + '|' + a[0];
        var r = R[key] || (R[key] = { f: k.f, act: a[0], why: a[1], what: k.what, cards: [] }); r.cards.push(rv);
      });
      g.river = Object.keys(R).map(function (k) { return R[k]; }).sort(function (a, b) { return order[a.f] - order[b.f]; });
      g.riverOf = t;
    });
    return { hand: hand, flop: flop, turn: T, used: used, auto: true, prof: prof, ctx: 'Toi hors de position (grosse blinde), tu as payé sa mise au flop. Adversaire : ' + PROF[prof][0].toLowerCase() + ' (' + PROF[prof][1] + ').' };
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
  function treeHtml(T, editable) {
    var ui = U(); A.cur = T;
    var h = '<div class="card stack" style="gap:6px"><div class="row" style="gap:12px;align-items:center;flex-wrap:wrap"><span><span class="small muted">Ta main</span><br>' + T.hand.map(function (c) { return cardHtml(c, true); }).join('') + '</span><span><span class="small muted">Flop</span><br>' + T.flop.map(function (c) { return cardHtml(c, true); }).join('') + '</span></div><div class="small">' + ui.esc(T.ctx || '') + '</div><div class="small muted">Tu as : ' + CATFR[eff(T.hand, T.flop)] + '.</div></div>';
    h += '<div class="small muted">Touche une famille de turns (la première est déjà ouverte) pour voir ce que tu fais à la river.' + (editable ? ' Change une action avec sa liste : l’arbre est à toi.' : '') + '</div>';
    T.turn.forEach(function (g, i) {
      var open = A.open === i;
      h += '<div class="card stack" style="gap:6px;border-color:' + FAM[g.f][1] + '"><div data-ar="open" data-v="' + i + '" style="cursor:pointer" class="stack"><div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap">' + famChip(g.f, g.what) + '<span class="small muted">' + g.cards.length + ' carte' + (g.cards.length > 1 ? 's' : '') + (g.river ? (open ? ' ▲' : ' ▼') : '') + '</span></div><div>' + cardsList(g.cards) + '</div></div>' +
        '<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="small">Turn :</span>' + actSel(g.act, TURN_ACTS, i, editable) + '</div><div class="small">' + ui.esc(g.why || '') + '</div>';
      if (open && g.river) {
        A.cur = { used: T.used.concat([g.riverOf || g.cards[0]]) };
        h += '<div class="stack" style="gap:6px;border-left:3px solid ' + FAM[g.f][1] + ';padding-left:10px;margin-top:4px"><b class="small">S’il mise la turn (« ' + g.act + ' ») : river</b>' + g.river.map(function (r, j) {
          return '<div class="stack" style="gap:3px;padding:6px 0;border-bottom:1px solid var(--line)"><div>' + famChip(r.f, r.what) + '</div><div>' + cardsList(r.cards) + '</div><div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="small">River :</span>' + actSel(r.act, RIVER_ACTS, i + '.' + j, editable) + '</div><div class="small muted">' + ui.esc(r.why || '') + '</div></div>';
        }).join('') + '</div>';
        A.cur = T;
      } else if (open && !g.river) h += '<div class="small muted">S’il mise la turn, tu te couches : pas de river à préparer de ce côté.</div>';
      if (open && g.act !== 'Miser en premier') {
        var cb = g.cb || (g.cb = cbBranch(T.hand, T.flop, g.cards[0], T.used, T.prof || A.prof));
        A.cur = { used: T.used.concat([g.cards[0]]) };
        h += '<div class="stack" style="gap:6px;border-left:3px dashed var(--gold);padding-left:10px;margin-top:6px"><b class="small">S’il checke derrière à la turn : river, tu parles en premier' + (T.auto ? '' : ' (proposé par l’appli)') + '</b>' + cb.map(function (r, j) {
          return '<div class="stack" style="gap:3px;padding:6px 0;border-bottom:1px solid var(--line)"><div>' + famChip(r.f, r.what) + '</div><div>' + cardsList(r.cards) + '</div><div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="small">River :</span>' + actSel(r.act, CB_ACTS, i + '.cb.' + j, editable) + '</div><div class="small muted">' + ui.esc(r.why || '') + '</div></div>';
        }).join('') + '</div>';
        A.cur = T;
      }
      h += '</div>';
    });
    return h;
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
  /* ---------- Exercice ---------- */
  function exTrees() { var L = [video1(), video2()]; loadMine().forEach(function (t) { L.push(t); }); return L; }
  function newEx() {
    var L = exTrees(), T = L[Math.floor(Math.random() * L.length)], gs = T.turn.filter(function (g) { return g.cards.length; });
    var g = gs[Math.floor(Math.random() * gs.length)], c = g.cards[Math.floor(Math.random() * g.cards.length)];
    A.ex = { T: T, g: g, card: c, step: 'fam', ok: A.ex ? A.ex.ok : 0, n: A.ex ? A.ex.n : 0, ansF: null, ansA: null };
  }
  function exHtml() {
    var ui = U(); if (!A.ex) newEx(); var E = A.ex, T = E.T;
    var h = '<div class="card stack"><div class="small muted">' + ui.esc(T.title || 'Ton arbre') + ' · score ' + E.ok + ' / ' + E.n + '</div><div class="row" style="gap:12px;flex-wrap:wrap"><span><span class="small muted">Ta main</span><br>' + T.hand.map(function (c) { return cardHtml(c, true); }).join('') + '</span><span><span class="small muted">Flop + turn</span><br>' + T.flop.map(function (c) { return cardHtml(c, true); }).join('') + ' <span style="outline:2px solid var(--gold);border-radius:6px;display:inline-block">' + cardHtml(E.card, true) + '</span></span></div><div class="small">' + ui.esc(T.ctx || '') + '</div></div>';
    if (E.step === 'fam') {
      h += '<div class="card stack"><b>Dans quelle famille range-tu cette turn ?</b>' + ['blank', 'bad', 'imp', 'eq'].map(function (f) { return '<button class="btn" data-ar="exf" data-v="' + f + '" style="justify-content:flex-start;border-color:' + FAM[f][1] + '">' + FAM[f][0] + ' <span class="small muted">· ' + FAM[f][2] + '</span></button>'; }).join('') + '</div>';
    } else if (E.step === 'act') {
      var okF = E.ansF === E.g.f || (E.g.f === 'cf' && E.ansF === 'bad');
      h += '<div class="card small" style="border-color:' + (okF ? '#4fe08f' : '#ffd43b') + '">' + (okF ? 'Bien vu : ' : 'Pour cet arbre, c’est plutôt : ') + '<b>' + FAM[E.g.f][0] + '</b>' + (E.g.what ? ' (' + E.g.what + ')' : '') + '.</div>';
      h += '<div class="card stack"><b>Il mise. Que fais-tu à la turn ?</b>' + TURN_ACTS.map(function (a) { return '<button class="btn" data-ar="exa" data-v="' + a + '" style="justify-content:flex-start">' + a + '</button>'; }).join('') + '</div>';
    } else {
      var ok = E.ansA === E.g.act;
      h += '<div class="card stack" style="border-color:' + (ok ? '#4fe08f' : '#ff8080') + '"><b style="color:' + (ok ? '#4fe08f' : '#ff8080') + '">' + (ok ? 'Bonne réponse' : 'Pas ici') + ' : ' + E.ansA + '</b>' + (ok ? '' : '<div class="small">L’arbre dit : <b>' + E.g.act + '</b></div>') + '<div>' + ui.esc(E.g.why || '') + '</div></div><button class="btn gold" data-ar="exnext">Turn suivante</button>';
    }
    return h;
  }
  /* ---------- Vue ---------- */
  function view() {
    var ui = U();
    if (window.PA_STORE && !window.PA_STORE.ready()) { window.PA_STORE.whenReady(function () { ui.render(); }); return ui.shell('entrainer', '<div class="stack"><h1>Arbres de décision</h1><p class="muted">Chargement…</p></div>'); }
    var q = /[?&]main=([2-9TJQKA][shdc][2-9TJQKA][shdc])&flop=((?:[2-9TJQKA][shdc]){3})/.exec(location.hash);
    if (q && A._q !== location.hash) { A._q = location.hash; A.hand = [q[1].slice(0, 2), q[1].slice(2)]; A.flop = [q[2].slice(0, 2), q[2].slice(2, 4), q[2].slice(4)]; A.tree = buildTree(A.hand, A.flop, A.prof); A.tab = 'mien'; A.open = 0; }
    var mine = loadMine();
    var tabs = [['v1', 'Exemple A♥6♥'], ['v2', 'Exemple J♥7♥'], ['mien', 'Mon arbre'], ['ex', 'Exercice']];
    var h = '<div class="stack"><button class="back" data-act="nav" data-v="apresflophub">‹ Après le flop</button><h1>Arbres de décision</h1>';
    h += '<div class="seg">' + tabs.map(function (t) { return '<button class="' + (A.tab === t[0] ? 'on' : '') + '" data-ar="tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (A.tab === 'v1' || A.tab === 'v2') {
      h += ui.yo('La méthode : avant de payer au flop, tu prépares la suite. 1. Range toutes les turns en familles (blanches, gênantes, qui améliorent ta main, qui te donnent un tirage). 2. Décide une action par famille. 3. Pour chaque action, refais la même chose avec les rivers. Tu ne te retrouves plus jamais devant une carte sans savoir quoi faire.');
      h += treeHtml(A.tab === 'v1' ? video1() : video2(), false);
      h += '<div class="small muted">D’après la vidéo « Comment prendre une décision au poker ? » (chaîne Kill Tilt). Les choix sont exploitants : ils supposent un adversaire qui mise souvent et bluffe peu à certains endroits. Adapte-les à ton adversaire.</div>';
    } else if (A.tab === 'mien') {
      if (!A.tree) {
        h += ui.yo('Choisis ta main et le flop : l’appli range les 47 turns en familles, propose une action pour chacune, puis fait la même chose pour les rivers. Tu peux changer chaque action et enregistrer ton arbre.');
        h += profSel() + picker();
        if (mine.length) h += '<div class="card stack"><b>Mes arbres enregistrés</b>' + mine.map(function (t, i) { return '<div class="row" style="justify-content:space-between;gap:6px"><button class="btn" data-ar="load" data-v="' + i + '" style="justify-content:flex-start;flex:1">' + t.hand.map(function (c) { return cardHtml(c); }).join('') + ' sur ' + t.flop.map(function (c) { return cardHtml(c); }).join('') + '</button><button class="btn" data-ar="del" data-v="' + i + '" style="min-width:44px">✕</button></div>'; }).join('') + '</div>';
      } else {
        h += profSel() + '<div id="arTree" style="scroll-margin-top:12px"></div>' + treeHtml(A.tree, true);
        h += '<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn gold" data-ar="save">Enregistrer cet arbre</button><button class="btn" data-ar="new">Nouvel arbre</button></div>' + (A.msg ? '<div class="small">' + ui.esc(A.msg) + '</div>' : '');
        h += '<div class="small muted">Actions par défaut : toi hors de position, tu as payé sa mise au flop ; deux cas à la turn : il mise, ou il checke derrière. Elles suivent les règles de la vidéo et du club (top paire : payer sur une carte blanche, se coucher sur une carte gênante ; deux paires : check-raise ; brelan par le tableau : miser en premier). Change-les selon ton adversaire.</div>';
      }
    } else {
      h += ui.yo('Une turn tombe : range-la dans sa famille, puis choisis ton action. Les arbres utilisés : les deux exemples et tes arbres enregistrés.');
      h += exHtml();
    }
    return ui.shell('entrainer', h + '<div style="height:96px"></div></div>');
  }
  document.addEventListener('change', function (e) {
    var p = e.target && e.target.getAttribute && e.target.getAttribute('data-arsel'); if (p === null || p === undefined || !A.tree) return;
    var parts = String(p).split('.'), g = A.tree.turn[+parts[0]];
    if (parts.length === 1) {
      g.act = e.target.value; g.why = 'Ton choix.';
      if (g.act !== 'Check-fold' && !g.river) { var t = g.cards[0], b4 = A.tree.flop.concat([t]), used2 = A.tree.used.concat([t]), R = {}; deck().filter(function (c) { return used2.indexOf(c) < 0; }).forEach(function (rv) { var k = classify(A.tree.hand, b4, rv), a = riverActP(A.tree.hand, b4, rv, k, g.act, A.tree.prof || 'std'), key = k.f + '|' + a[0]; var r = R[key] || (R[key] = { f: k.f, act: a[0], why: a[1], what: k.what, cards: [] }); r.cards.push(rv); }); g.river = Object.keys(R).map(function (k) { return R[k]; }); g.riverOf = t; }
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
      if (A.hand.length === 2 && A.flop.length === 3) { A.tree = buildTree(A.hand.slice(), A.flop.slice(), A.prof); A.open = 0; A.msg = null; A._top = true; }
    }
    else if (a === 'clear') { A.hand = []; A.flop = []; A.pick = 'hand'; }
    else if (a === 'build') { A.tree = buildTree(A.hand.slice(), A.flop.slice(), A.prof); A.open = 0; A.msg = null; A._top = true; }
    else if (a === 'prof') { A.prof = v; if (A.tree) { A.tree = buildTree(A.tree.hand, A.tree.flop, v); A.msg = 'Arbre recalculé pour un adversaire ' + PROF[v][0].toLowerCase() + ' (tes changements manuels sont remplacés).'; } }
    else if (a === 'new') { A.tree = null; A.hand = []; A.flop = []; A.pick = 'hand'; A.msg = null; }
    else if (a === 'save') { var L = loadMine(); var T = JSON.parse(JSON.stringify(A.tree)); T.title = 'Mon arbre : ' + T.hand.map(pretty).join('') + ' sur ' + T.flop.map(pretty).join(' '); L = L.filter(function (x) { return x.hand.join() + x.flop.join() !== T.hand.join() + T.flop.join(); }); L.unshift(T); saveMine(L.slice(0, 30)); A.msg = 'Arbre enregistré : il sert aussi dans l’exercice.'; }
    else if (a === 'load') { A.tree = loadMine()[+v]; A.prof = A.tree.prof || 'std'; A.open = 0; A._top = true; }
    else if (a === 'del') { var L2 = loadMine(); L2.splice(+v, 1); saveMine(L2); }
    else if (a === 'exf') { A.ex.ansF = v; A.ex.step = 'act'; }
    else if (a === 'exa') { A.ex.ansA = v; A.ex.step = 'done'; A.ex.n++; if (v === A.ex.g.act) A.ex.ok++; }
    else if (a === 'exnext') { newEx(); }
    else return;
    U().render();
    if (A._top) { A._top = false; setTimeout(function () { var el = document.getElementById('arTree'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 30); }
  });
  window.PA_ARBRES = { view: view, build: buildTree, classify: classify, _v1: video1, _v2: video2 };
})();
