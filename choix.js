/* Poker Academy — exercice « 3-bet, squeeze ou pas ? » : décider avant le flop selon l’ouvreur, le payeur et le tapis. */
(function () {
  'use strict';
  var PA = window.PA;
  var R = 'AKQJT98765432';
  var POSFR = { UTG: 'UTG', HJ: 'le hijack', CO: 'le cut-off', BTN: 'le bouton', SB: 'la petite blinde', BB: 'la grosse blinde' };
  var POSAT = { UTG: 'en UTG', HJ: 'au hijack', CO: 'au cut-off', BTN: 'au bouton', SB: 'en petite blinde', BB: 'en grosse blinde' };
  var PROF = {
    tag: ['un régulier', 'Un joueur régulier, ni trop serré ni trop large.'],
    nit: ['un joueur très serré', 'Il ouvre peu et ne continue qu’avec ses meilleures mains.'],
    voleur: ['un voleur', 'Il ouvre très large en fin de table et se couche souvent quand on le relance.'],
    station: ['un récréatif qui paie tout', 'Il paie presque toutes les relances, même avec des mains moyennes.'],
    weak: ['un joueur qui se couche trop', 'Il jette plus de 70 % de ses ouvertures quand on le sur-relance, et ne continue qu’avec ses grosses mains (et alors, tapis).']
  };
  // situations de 3-bet [héros, ouvreur] et de squeeze [héros, ouvreur, payeur]
  var S3 = [['BTN', 'CO'], ['BTN', 'HJ'], ['SB', 'BTN'], ['SB', 'CO'], ['BB', 'BTN'], ['BB', 'CO'], ['CO', 'HJ'], ['HJ', 'UTG']];
  var SQ = [['BB', 'CO', 'BTN'], ['SB', 'CO', 'BTN'], ['BTN', 'HJ', 'CO'], ['BB', 'BTN', 'SB'], ['BB', 'HJ', 'BTN']];
  var LATE = { CO: 1, BTN: 1, SB: 1 };

  function ri(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[ri(a.length)]; }
  function rk(c) { return R.indexOf(c); }
  // une main canonique est « au moins » une autre dans sa famille (paires, assorties, dépareillées)
  function inList(h, list) { return list.indexOf(h) >= 0; }
  function expand(spec) { // '88+', 'ATs+', 'A5s-A2s', 'KQo'
    var out = [];
    spec.split(',').forEach(function (t) {
      t = t.trim(); if (!t) return;
      var m;
      if ((m = /^([AKQJT2-9])\1\+$/.exec(t))) { for (var i = 0; i <= rk(m[1]); i++) out.push(R[i] + R[i]); return; }
      if ((m = /^([AKQJT2-9])\1-([AKQJT2-9])\2$/.exec(t))) { for (var i2 = rk(m[1]); i2 <= rk(m[2]); i2++) out.push(R[i2] + R[i2]); return; }
      if ((m = /^([AKQJT2-9])([AKQJT2-9])([so])\+$/.exec(t))) { for (var j = rk(m[1]) + 1; j <= rk(m[2]); j++) out.push(m[1] + R[j] + m[3]); return; }
      if ((m = /^([AKQJT2-9])([AKQJT2-9])([so])-\1([AKQJT2-9])\3$/.exec(t))) { for (var k = rk(m[2]); k <= rk(m[4]); k++) out.push(m[1] + R[k] + m[3]); return; }
      out.push(t);
    });
    return out;
  }
  function tagRange(hero, opener) {
    var P = PA.D.profiles.tag;
    var r = hero === 'BB' ? P.bb.deep[opener] : (P.vsOpen.deep[hero] || {})[opener];
    return r || { raise: [], call: [] };
  }

  // ---- le moteur de décision ----
  // garde-fou : une main ne se joue jamais moins bien qu’une main qu’elle domine évidemment
  // (paire inférieure, même hauteur avec un kicker plus faible, version dépareillée) ; les bluffs (light) n’entraînent rien
  function weaker(h) {
    var a = rk(h[0]), b = rk(h[1]), out = [];
    if (h.length === 2) { if (a < 12) out.push(R[a + 1] + R[a + 1]); return out; }
    if (b + 1 <= 12 && b + 1 !== a) out.push(h[0] + R[b + 1] + h[2]);
    if (h[2] === 's') out.push(h[0] + h[1] + 'o');
    return out;
  }
  var RANKA = { jam: 3, value: 3, call: 1 };
  function decide(q) {
    var r = decideRaw(q);
    if (r.a !== 'fold' || /^A[2-5]s$/.test(q.hand)) return r;
    var best = null;
    weaker(q.hand).forEach(function (w) { var x = decide(Object.assign({}, q, { hand: w })); if (RANKA[x.a] && (!best || RANKA[x.a] > RANKA[best.a])) best = x; });
    if (!best) return r;
    if (best.a === 'call' && q.hero === 'SB' && q.kind === 'sq') return r;
    return { a: best.a, why: (q.kind === 'sq' ? best.why : best.a === 'call' ? callWhy(q) : best.a === 'jam' ? jamWhy(q) : valueWhy(q)) + ' Elle domine ' + weaker(q.hand).join(' et ') + ', qui se jouent déjà ainsi.' };
  }
  function decideRaw(q) {
    var h = q.hand, prof = q.prof, hero = q.hero, deep = q.stack === 100;
    var canCall = true, extra = hero !== 'SB';
    if (q.kind === '3b') {
      var base = tagRange(hero, q.opener), late = !!LATE[q.opener];
      if (!deep) {
        var jam = prof === 'nit' ? expand('TT+,AQs+,AKo') : prof === 'station' ? expand('77+,ATs+,KQs,AJo+,KQo') : prof === 'voleur' ? expand('55+,A2s+,KTs+,QJs,ATo+,KQo') : (late ? expand('77+,ATs+,KQs,AJo+,A5s-A4s') : expand('99+,AJs+,KQs,AQo+'));
        if (inList(h, jam)) return { a: 'jam', why: jamWhy(q) };
        if (hero === 'BB' && inList(h, base.call) && h.length === 3 && h[2] === 's') return { a: 'call', why: 'En grosse blinde, tu as la cote pour payer une main assortie qui joue bien après le flop ; pas assez forte pour le tapis.' };
        if (hero === 'BB' && inList(h, base.call) && h.length === 2) return { a: 'call', why: 'Petite paire en grosse blinde : tu paies pour toucher le brelan, mais elle n’est pas assez forte pour le tapis.' };
        return { a: 'fold', why: 'À 25 BB, pas de cold call : tapis ou couche. Cette main n’est pas assez forte pour le tapis contre ' + PROF[prof][0] + '.' };
      }
      var valueCore = late ? expand('88+,ATs+,KJs+,AJo+,KQo') : expand('TT+,AJs+,KQs,AQo+');
      var lightBase = base.raise.filter(function (x) { return !inList(x, valueCore); });
      var value = base.raise.filter(function (x) { return inList(x, valueCore); }), light = lightBase.slice(), call = base.call.slice();
      if (prof === 'nit') {
        if (!late) light = []; // chapitre 11 : contre un serré qui ouvre en début de table, aucun bluff
        value = expand('QQ+,AKs,AKo'); var mid = valueCore.filter(function (x) { return !inList(x, value) && inList(x, base.raise); });
        call = extra ? call.concat(mid) : call;
      } else if (prof === 'voleur') {
        value = value.concat(expand('77,ATo,KTs,QJs').filter(function (x) { return !inList(x, value); }));
        light = light.concat(expand('A9s-A2s,K9s-K6s,Q9s,J9s,T9s,98s,87s').filter(function (x) { return !inList(x, value) && !inList(x, light); }));
        call = call.filter(function (x) { return !inList(x, value) && !inList(x, light); });
      } else if (prof === 'weak') {
        // 4.7 (chapitre 11) : contre celui qui se couche trop, peu de valeur, beaucoup de bluffs présentables ; la valeur moyenne paie
        value = expand('QQ+,AKs,AKo'); var midW = valueCore.filter(function (x) { return !inList(x, value); });
        light = expand('A9s-A2s,K9s-K2s,Q9s,J9s,T9s,97s,87s,A9o-A5o,KTo').filter(function (x) { return !inList(x, value) && !inList(x, midW); });
        call = call.concat(midW, lightBase).filter(function (x) { return !inList(x, value) && !inList(x, light); });
      } else if (prof === 'station') {
        value = value.concat(expand('77+,ATs+,KJs+,QJs,AJo+,KQo').filter(function (x) { return !inList(x, value); }));
        call = extra ? call.concat(light.filter(function (x) { return x[0] === 'A' || /s$/.test(x); }), q.hero === 'BTN' ? expand('A9s-A2s,K8s-K4s,T8s,97s,86s,75s') : []).filter(function (x) { return !inList(x, value); }) : call.filter(function (x) { return !inList(x, value); });
        light = [];
      }
      if (inList(h, value)) return { a: 'value', why: valueWhy(q) };
      if (inList(h, light)) return { a: 'light', why: lightWhy(q) };
      if (inList(h, call) && canCall) return { a: 'call', why: callWhy(q) };
      return { a: 'fold', why: foldWhy(q) };
    }
    // squeeze
    if (!deep) {
      var jamS = expand('99+,AJs+,KQs,AQo+').concat(q.prof === 'voleur' ? expand('A5s-A4s') : []);
      if (inList(h, jamS)) return { a: 'jam', why: 'À 25 BB, ton squeeze se fait à tapis : 11 BB engageraient la moitié de ton tapis. Range : 99+, AJs+, AQo+, KQs' + (q.prof === 'voleur' ? ', plus A5s-A4s contre un ouvreur voleur.' : '.') };
      if (hero === 'BB' && (inList(h, expand('88-22')) || inList(h, expand('T9s,98s,87s,76s,65s')))) return { a: 'call', why: 'En grosse blinde, avec deux joueurs dans le coup, tu as la cote pour payer une petite paire ou un connecteur assorti.' };
      return { a: 'fold', why: 'À 25 BB, avec deux joueurs à battre, couche ce qui n’est pas assez fort pour le tapis.' };
    }
    var vS = expand('TT+,AQs+,AKo'), lS = expand('A5s-A2s,K9s');
    if (q.prof === 'voleur') { vS = vS.concat(expand('AJs,KQs,AQo')); lS = lS.concat(expand('A9s-A6s,KTs')); }
    if (q.prof === 'nit') { vS = expand('QQ+,AKs,AKo'); }
    if (q.caller === 'station') lS = [];
    var cS = hero === 'SB' ? [] : (hero === 'BB' ? expand('99-22,T9s,98s,87s,76s,65s,54s,AJs,ATs,KQs,KJs,QJs,JTs,KTs,QTs,A9s-A6s,AQo') : expand('99-22,T9s,98s,87s,76s,AJs,KQs,KJs,QJs,JTs,AQo'));
    if (hero === 'SB' && q.prof !== 'nit') vS = vS.concat(expand('AQo'));
    if (q.prof === 'nit' && hero !== 'SB') cS = cS.concat(expand('JJ,TT,AQs'));
    if (inList(h, vS)) return { a: 'value', why: 'Squeeze de valeur : ' + (q.prof === 'nit' ? 'contre un ouvreur très serré, garde ta valeur pour QQ+ et AK.' : 'tes mains fortes profitent des 6,5 BB d’argent mort, et le payeur est plafonné.') + (q.caller === 'station' ? ' Contre le récréatif qui a payé, squeeze 2 BB plus gros : il paiera quand même.' : '') };
    if (inList(h, lS)) return { a: 'light', why: 'Squeeze light : bloqueur, mains assorties qui gardent de l’équité si on te paie, et deux joueurs qui se couchent environ deux fois sur trois.' };
    if (inList(h, cS) && hero !== 'SB') return { a: 'call', why: (/^A[QJT]|^KQ/.test(h) ? 'Main forte mais pas assez pour squeezer contre deux joueurs, et trop souvent dominée si on te relance : tu paies' : 'Main qui joue bien à plusieurs (brelan, couleur, quinte) mais trop faible pour squeezer : tu paies') + (hero === 'BTN' ? ', en position.' : ' avec ta bonne cote de grosse blinde.') };
    if (q.caller === 'station' && inList(h, expand('A5s-A2s,K9s,A9s-A6s,KTs'))) return { a: hero === 'SB' ? 'fold' : 'call', why: 'Avec un récréatif qui paie tout dans le coup, pas de squeeze light : il ne se couchera pas.' + (hero === 'SB' ? ' Et depuis la petite blinde, hors de position, tu te couches.' : ' Tu peux payer cette main assortie.') };
    return { a: 'fold', why: hero === 'SB' ? 'Depuis la petite blinde : squeeze ou couche. Payer hors de position, avec la grosse blinde derrière, est un piège.' : 'Trop faible pour squeezer, et pas assez jouable pour payer à plusieurs : souvent dominée.' };
  }
  function jamWhy(q) {
    return 'À 25 BB, ton 3-bet devient un tapis (resteal) : une relance à 6,5 BB engagerait un quart de ton tapis. ' + (q.prof === 'voleur' ? 'Contre un voleur qui se couche souvent, ta range de tapis s’élargit.' : q.prof === 'nit' ? 'Contre un joueur très serré, seulement les mains fortes.' : q.prof === 'station' ? 'Contre un joueur qui paie tout, seulement de la valeur.' : 'Cette main est dans ta range de tapis.');
  }
  function valueWhy(q) {
    if (q.prof === 'station') return '3-bet de valeur, linéaire : il paie trop, donc tes mains moyennes fortes gagnent de l’argent contre ses mains plus faibles.';
    if (q.prof === 'weak') return 'Contre un joueur qui se couche trop, ta valeur se resserre à QQ+ et AK : il ne paiera qu’avec mieux que tes mains moyennes. Celle-ci en fait partie.';
    if (q.prof === 'nit') return 'Contre un joueur très serré, ta valeur se resserre à QQ+ et AK : celle-ci en fait partie.';
    if (q.prof === 'voleur') return '3-bet de valeur : contre une ouverture très large, cette main est loin devant sa range.';
    return '3-bet de valeur : cette main est dans le haut de ta range face à ' + POSFR[q.opener] + '.';
  }
  function lightWhy(q) {
    if (q.prof === 'weak') return '3-bet en bluff : il jette plus de 70 % de ses ouvertures, et ta main est « présentable » (un as ou un roi qui bloque ses grosses mains). Tu fais coucher des mains qui te dominent, au lieu d’aller au flop avec un problème de kicker. S’il fait tapis, crois-le et couche-toi.';
    return '3-bet light : ' + (q.prof === 'voleur' ? 'le voleur lâche plus de 61 % de ses ouvertures face à ta relance (le seuil de rentabilité à 7 BB), ' : q.prof === 'nit' ? 'le joueur serré qui vole en fin de table lâche les trois quarts de ses ouvertures, ' : 'l’ouvreur se couche souvent, ') + 'et ta main a un bloqueur ou de la jouabilité si on te paie.';
  }
  function callWhy(q) {
    if (q.hero === 'SB') return 'Un des rares calls de la petite blinde : une petite paire qui cherche le brelan. Tout le reste, c’est 3-bet ou couche.';
    if (q.prof === 'nit') return 'Contre un joueur très serré, cette main est trop faible pour relancer pour la valeur, mais assez bonne pour payer' + (q.hero === 'BB' ? ' en grosse blinde.' : ' en position.');
    if (q.prof === 'station') return 'Contre un récréatif qui paie tout, pas de bluff : cette main assortie se paie' + (q.hero === 'BB' ? ' avec ta bonne cote.' : ', en position.');
    if (q.prof === 'weak') return 'Contre un joueur qui se couche trop, une bonne main moyenne ne gagne rien à relancer : ton 3-bet ne ferait coucher que moins bien, et il ne paierait qu’avec mieux. Tu paies' + (q.hero === 'BB' ? ' avec ta cote.' : ', en position.');
    return 'Main du milieu (petite paire, assortie, figures) : elle joue bien en payant' + (q.hero === 'BB' ? ' avec ta cote de grosse blinde.' : ' en position.') + ' On ne la relance pas : le 3-bet est polarisé.';
  }
  function foldWhy(q) {
    if (q.prof === 'weak') return 'Contre un joueur qui se couche trop, cette main n’est ni assez forte pour payer, ni « présentable » en bluff : si tu la montres à l’abattage, toute la table s’en souviendra.';
    if (q.hero === 'SB') return 'Depuis la petite blinde, c’est 3-bet ou couche, et cette main n’est assez bonne ni pour la valeur ni pour un bluff.';
    if (q.opener === 'UTG') return 'Face à UTG, sa range est forte : pas de 3-bet light, et cette main serait souvent dominée en payant.';
    if (q.prof === 'nit' && !LATE[q.opener]) return 'Contre un joueur très serré qui ouvre en début de table, aucun bluff : sa range est trop forte. Et cette main est trop faible pour payer.';
    if (q.prof === 'station') return 'Contre un récréatif qui paie tout, pas de bluff, et cette main est trop faible pour la valeur.';
    return 'Trop faible pour relancer, et pas assez jouable pour payer : couche-toi.';
  }

  // ---- les questions ----
  var POOL = expand('AA,KK,QQ,JJ,TT,99,88,77,66,55,44,33,22,AKs,AQs,AJs,ATs,A9s,A8s,A7s,A6s,A5s,A4s,A3s,A2s,KQs,KJs,KTs,K9s,K8s,K7s,K6s,QJs,QTs,Q9s,JTs,J9s,T9s,98s,87s,76s,65s,AKo,AQo,AJo,ATo,A9o,A8o,KQo,KJo,KTo,K9o,K7o,QJo,QTo,Q9o,Q8o,JTo,J9o,J8o,T9o,97o');
  function makeQ() {
    var q;
    for (var t = 0; t < 50; t++) {
      var sq = Math.random() < 0.35;
      q = { kind: sq ? 'sq' : '3b', stack: Math.random() < 0.3 ? 25 : 100, hand: pick(POOL) };
      if (sq) { var s = pick(SQ); q.hero = s[0]; q.opener = s[1]; q.callPos = s[2]; q.prof = pick(['tag', 'voleur', 'nit']); q.caller = Math.random() < 0.3 ? 'station' : 'serré'; }
      else { var s3 = pick(S3); q.hero = s3[0]; q.opener = s3[1]; q.prof = q.opener === 'UTG' ? pick(['tag', 'nit']) : pick(['tag', 'voleur', 'nit', 'station']); }
      q.res = decide(q);
      // équilibrer : pas trop de « se coucher » évidents
      if (q.res.a !== 'fold' || Math.random() < 0.35) break;
    }
    q.opts = q.stack === 25 ? [['fold', 'Se coucher'], ['call', 'Payer'], ['jam', 'Tapis']] : (q.kind === 'sq' ? [['fold', 'Se coucher'], ['call', 'Payer'], ['value', 'Squeeze de valeur'], ['light', 'Squeeze light (bluff)']] : [['fold', 'Se coucher'], ['call', 'Payer'], ['value', '3-bet de valeur'], ['light', '3-bet light (bluff)']]);
    q.cards = deal(q.hand);
    return q;
  }
  function deal(h) {
    var S = ['s', 'h', 'd', 'c'], a = pick(S), b;
    if (h.length === 2) { do { b = pick(S); } while (b === a); return h[0] + a + h[1] + b; }
    if (h[2] === 's') return h[0] + a + h[1] + a;
    do { b = pick(S); } while (b === a); return h[0] + a + h[1] + b;
  }
  function story(q) {
    var o = 'Tournoi, ' + q.stack + ' BB. ' + cap(POSFR[q.opener]) + ' ouvre à 2 BB. C’est ' + PROF[q.prof][0] + ' : ' + PROF[q.prof][1].charAt(0).toLowerCase() + PROF[q.prof][1].slice(1);
    if (q.kind === 'sq') o += ' ' + cap(POSFR[q.callPos]) + ' paie' + (q.caller === 'station' ? ' : c’est un récréatif qui paie tout.' : ' : un joueur plutôt serré.');
    return o + ' Tout le monde se couche jusqu’à toi, ' + POSAT[q.hero] + '.';
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var SU = { s: ['♠', 0], h: ['♥', 1], d: ['♦', 1], c: ['♣', 0] };
  function cards(str) { var o = ''; for (var i = 0; i < str.length; i += 2) { var r = str[i], s = SU[str[i + 1]]; o += '<span class="pq-card small' + (s[1] ? ' red' : '') + '">' + (r === 'T' ? '10' : r) + '<small>' + s[0] + '</small></span>'; } return o; }

  var Q = null, N = 10, MODE = '';
  // 4.7 : « 3-bet selon le profil » (chapitre 11) : la même main, au bouton face au cut-off, contre trois profils
  var PROFS3 = ['tag', 'station', 'weak'];
  var POOLP = expand('QQ,JJ,TT,99,88,77,55,AQs,AJs,ATs,A9s,A7s,A5s,A4s,A3s,KQs,KJs,KTs,K9s,K7s,K6s,K4s,QJs,QTs,JTs,T9s,97s,AQo,AJo,ATo,A7o,A5o,KQo,KJo,KTo,QJo');
  function makeProfQ(hand, prof, k) {
    var q = { kind: '3b', stack: 100, hand: hand, hero: 'BTN', opener: 'CO', prof: prof, pk: k };
    q.res = decide(q);
    q.opts = [['fold', 'Se coucher'], ['call', 'Payer'], ['value', '3-bet de valeur'], ['light', '3-bet en bluff']];
    q.cards = deal(hand);
    return q;
  }
  function newSeries() {
    var l = [];
    if (MODE === 'profil') {
      var used = {};
      while (l.length < 9) {
        var h = pick(POOLP); if (used[h]) continue;
        var rs = PROFS3.map(function (p) { return decide({ kind: '3b', stack: 100, hand: h, hero: 'BTN', opener: 'CO', prof: p }).a; });
        if (rs[0] === rs[1] && rs[1] === rs[2] && Math.random() < 0.8) continue; // on garde surtout les mains qui changent selon le profil
        used[h] = 1; var c = deal(h);
        PROFS3.forEach(function (p, k) { var q = makeProfQ(h, p, k); q.cards = c; l.push(q); });
      }
      return { list: l, i: 0, ok: 0, ans: null };
    }
    for (var i = 0; i < N; i++) l.push(makeQ()); return { list: l, i: 0, ok: 0, ans: null };
  }
  function view() {
    var ui = window.PA_UI;
    var want = (location.hash || '').indexOf('choixprofil') >= 0 ? 'profil' : '';
    if (want !== MODE) { MODE = want; Q = null; }
    if (!Q) Q = newSeries();
    var head = '<div class="stack"><button class="back" data-act="nav" data-v="avantflop">‹ Avant le flop</button><h1>' + (MODE === 'profil' ? '3-bet selon le profil' : '3-bet, squeeze ou pas ?') + '</h1>';
    if (Q.i >= Q.list.length) return ui.shell('entrainer', head + ui.yo(Q.ok + (Q.ok > 1 ? ' bonnes réponses' : ' bonne réponse') + ' sur ' + Q.list.length + '. ' + (Q.ok >= 8 ? 'Tu choisis bien entre valeur, bluff et call.' : (MODE === 'profil' ? 'Relis le chapitre 11, section « Adapter ton 3-bet au profil » : contre celui qui paie trop, que de la valeur ; contre celui qui se couche trop, des bluffs.' : 'Relis les chapitres 11 et 14 : qui ouvre, qui paie, et combien de jetons il te reste changent tout.'))) + '<button class="btn gold block" data-chx="again">Nouvelle série</button><a class="btn block" href="#lecon-11">Chapitre 11 : 3-bet linéaire, polarisé et light</a><a class="btn block" href="#lecon-14">Chapitre 14 : le squeeze</a></div>');
    var q = Q.list[Q.i], out = head + (Q.i === 0 && Q.ans === null && MODE === 'profil' ? '<div class="small muted">Tu es au bouton, 100 BB, le cut-off ouvre. La même main revient trois fois, contre trois profils : un régulier, un joueur qui paie trop, un joueur qui se couche trop. Que fais-tu à chaque fois ? (À 100 BB, contre un régulier, K9s, JTs et T9s peuvent servir de bluffs ; à 40 BB, ils préfèrent payer : chapitre 10.)</div>' : '') + (Q.i === 0 && Q.ans === null && MODE !== 'profil' ? '<div class="small muted">Avant le flop, face à une ouverture (et parfois un payeur) : relancer pour la valeur, bluffer, payer ou se coucher ? Les réponses suivent les ranges de l’appli (profil TAG) et les règles des chapitres 11, 14 et 15.</div>' : '') +
      '<div class="small muted">Question ' + (Q.i + 1) + ' sur ' + Q.list.length + ' · ' + Q.ok + ' bonne' + (Q.ok > 1 ? 's' : '') + ' réponse' + (Q.ok > 1 ? 's' : '') + '</div>' +
      '<div class="card stack"><div>' + story(q) + '</div><div class="small muted">Ta main</div><div class="pq-hand">' + cards(q.cards) + '</div></div>';
    if (Q.ans === null) out += '<div class="stack">' + q.opts.map(function (o) { return '<button class="btn block" data-chx="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    else {
      var good = Q.ans === q.res.a, lab = q.opts.filter(function (o) { return o[0] === q.res.a; })[0][1];
      var cmp = '';
      if (MODE === 'profil' && q.pk === 2) cmp = '<div class="card stack" style="gap:4px"><b>La même main, trois profils</b>' + Q.list.slice(Q.i - 2, Q.i + 1).map(function (x) { return '<div class="row" style="justify-content:space-between"><span>' + cap(PROF[x.prof][0]) + '</span><b>' + x.opts.filter(function (o) { return o[0] === x.res.a; })[0][1] + '</b></div>'; }).join('') + '</div>';
      out += '<div class="pq-res ' + (good ? 'ok' : 'ko') + '">' + (good ? 'Oui : ' : 'Non : ') + lab.toLowerCase() + '.</div>' + ui.yo(q.res.why) + cmp + '<button class="btn gold block" data-chx="next">' + (Q.i + 1 >= Q.list.length ? 'Voir mon score' : 'Question suivante') + '</button>';
    }
    return ui.shell('entrainer', out + '</div>');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-chx]') : null; if (!t) return;
    var a = t.getAttribute('data-chx');
    if (a === 'again') Q = null; else if (!Q) return; else if (a === 'next') { Q.i++; Q.ans = null; } else if (Q.ans === null) { Q.ans = a; if (a === Q.list[Q.i].res.a) Q.ok++; }
    window.PA_UI.render(); window.scrollTo(0, 0);
  });

  /* ---- 4.8 : « Quel c-bet sur ce flop ? » (chapitre 54) : pot 3-bet, le bouton a sur-relancé, le cut-off a payé ---- */
  var CB_OPTS = [['range', 'Miser presque toute ta range, petit (1/4 du pot)'], ['moyen', 'Checker souvent ; miser moins, à la moitié du pot'], ['gros', 'Checker presque toujours ; miser rarement, mais cher (2/3)'], ['mini', 'Miser toute ta range, tout petit (15 % du pot)'], ['tapis', 'Miser à tapis avec tes mains fortes']];
  var CB_FAM = {
    range: { flops: ['AT3', 'A83', 'A72', 'K44', 'K83', 'K72', 'A55', 'K93'], tone: 'r', bb: 60, why: 'Flop haut et sec : tu as les grosses paires, AK, AQ, et tes bluffs préflop (petits as) touchent. Il jette près de la moitié de ses mains au quart du pot : mise toute ta range, même tes mains moyennes, pour ne pas créer de trou dans ta raquette.' },
    moyen: { flops: ['Q84', 'Q72', 'Q94', 'Q63', 'Q95'], tone: 'tt', bb: 60, why: 'Flop hauteur dame : celui qui a payé le 3-bet a beaucoup de dames (KQ, QJs, QTs, AQ), autant que toi. Pas d’avantage : checke souvent, et quand tu mises, mise la moitié du pot. Le quart du pot avec toute ta range se fait relancer une fois sur deux.' },
    gros: { flops: ['642', '753', '542', '763', '643', '852'], tone: 'tt', bb: 60, why: 'Flop bas et connecté : il a les brelans et les tirages, toi les grosses overpaires. Checke environ trois fois sur quatre ; mise les deux tiers du pot avec TT, JJ, qui veulent tout mettre vite.' },
    mini: { flops: ['T62', '952', 'J73', '962', 'T52'], tone: 'm', bb: 60, why: 'Flop d’une seule couleur et sec : sans carte de la couleur, il n’a pas même un tirage de derrière. 15 % du pot suffit à le faire coucher, et il relance très peu (tu as l’as de la couleur et des overpaires).' },
    tapis: { flops: ['JT3', 'JT4', 'JT5', 'JT2'], tone: 'tt', bb: 40, why: 'Valet-dix à 40 BB : il a beaucoup de KQ, AQ, AT, Q9, avec énormément d’équité, mais il ne peut pas payer un tapis. Le c-bet à tapis (environ 2 fois le pot) avec QQ, KK, AK, AJ lui retire tout de suite cette équité.' }
  };
  function cbFlop(r, tone) {
    var S = ['s', 'h', 'd', 'c'], a = pick(S), b; do { b = pick(S); } while (b === a); var c; do { c = pick(S); } while (c === a || c === b);
    if (tone === 'm') return r[0] + a + r[1] + a + r[2] + a;
    if (tone === 'tt') return r[0] + a + r[1] + a + r[2] + b;
    return r[0] + a + r[1] + b + r[2] + c;
  }
  var CQ = null;
  function cbSeries() { var keys = Object.keys(CB_FAM), l = []; for (var i = 0; i < 10; i++) { var k = keys[i % keys.length], F = CB_FAM[k]; l.push({ fam: k, flop: cbFlop(pick(F.flops), F.tone), bb: F.bb }); } l.sort(function () { return Math.random() - 0.5; }); return { list: l, i: 0, ok: 0, ans: null }; }
  function viewCbet() {
    var ui = window.PA_UI; if (!CQ) CQ = cbSeries();
    var head = '<div class="stack"><button class="back" data-act="nav" data-v="apresflophub">‹ Après le flop</button><h1>Quel c-bet sur ce flop ?</h1>';
    if (CQ.i >= CQ.list.length) return ui.shell('entrainer', head + ui.yo(CQ.ok + (CQ.ok > 1 ? ' bonnes réponses' : ' bonne réponse') + ' sur ' + CQ.list.length + '. ' + (CQ.ok >= 8 ? 'Tu lis bien les flops de pot 3-bet.' : 'Relis le chapitre 54 : le flop décide qui a l’avantage, et donc combien tu mises.')) + '<button class="btn gold block" data-cbx="again">Nouvelle série</button><a class="btn block" href="#lecon-54">Chapitre 54 : le c-bet en pot 3-bet</a></div>');
    var q = CQ.list[CQ.i];
    var out = head + (CQ.i === 0 && CQ.ans === null ? '<div class="small muted">Le cut-off a ouvert, tu as sur-relancé (3-bet) au bouton, il a payé. Il checke. Quel plan pour l’ensemble de ta range sur ce flop ?</div>' : '') +
      '<div class="small muted">Flop ' + (CQ.i + 1) + ' sur ' + CQ.list.length + ' · ' + CQ.ok + ' bonne' + (CQ.ok > 1 ? 's' : '') + ' réponse' + (CQ.ok > 1 ? 's' : '') + '</div>' +
      '<div class="card stack"><div>Pot 3-bet, ' + q.bb + ' BB au départ' + (q.bb === 40 ? ' (sur-relance à 6 BB)' : ' (sur-relance à 7,5 BB)') + '. Le cut-off checke.</div><div class="pq-hand">' + cards(q.flop) + '</div></div>';
    if (CQ.ans === null) out += '<div class="stack">' + CB_OPTS.map(function (o) { return '<button class="btn block" data-cbx="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    else {
      var good = CQ.ans === q.fam, lab = CB_OPTS.filter(function (o) { return o[0] === q.fam; })[0][1];
      out += '<div class="pq-res ' + (good ? 'ok' : 'ko') + '">' + (good ? 'Oui : ' : 'Non : ') + lab.charAt(0).toLowerCase() + lab.slice(1) + '.</div>' + ui.yo(CB_FAM[q.fam].why) + '<button class="btn gold block" data-cbx="next">' + (CQ.i + 1 >= CQ.list.length ? 'Voir mon score' : 'Flop suivant') + '</button>';
    }
    return ui.shell('entrainer', out + '</div>');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cbx]') : null; if (!t) return;
    var a = t.getAttribute('data-cbx');
    if (a === 'again') CQ = null; else if (!CQ) return; else if (a === 'next') { CQ.i++; CQ.ans = null; } else if (CQ.ans === null) { CQ.ans = a; if (a === CQ.list[CQ.i].fam) CQ.ok++; }
    window.PA_UI.render(); window.scrollTo(0, 0);
  });
  /* ---- 4.9 : « Miser ou checker ? » : la règle des deux raisons (chapitre 21), vérifiée avec le solveur de l’appli (btn-bb, 40 BB) ---- */
  var MC_OPTS = [['bet', 'Miser'], ['mix', 'Mixer : tantôt miser, tantôt checker'], ['check', 'Checker']];
  var MC_LAB = { bet: 'tu mises', mix: 'tu mixes', check: 'tu checkes' };
  var MC = [
    { b: '7s4s3h', t: 'bas et connecté', h: '8h8d', v: 'oui : 6-6, 5-5, un 4 ou un 3 la paient', e: 'oui : Q-10 a 25 à 30 % contre elle', a: 'bet', sol: 'mise 99 %' },
    { b: '7s4s3h', t: 'bas et connecté', h: '9d9c', v: 'oui : les paires plus petites, un 4, un 3', e: 'oui : les cartes hautes ont encore des outs', a: 'bet', sol: 'mise 100 %' },
    { b: '7s4s3h', t: 'bas et connecté', h: 'AhAd', v: 'oui', e: 'peu : Q-10 est presque morte contre elle', a: 'mix', sol: 'checke 18 %, mise le reste en variant la taille' },
    { b: '7s4s3h', t: 'bas et connecté', h: 'Ac5d', v: 'peu : rien de fait', e: 'oui : un tirage ventral, et elle fait coucher les mains plus hautes', a: 'mix', sol: 'checke 61 %' },
    { b: '7s4s3h', t: 'bas et connecté', h: 'Ad6d', v: 'peu : rien de fait', e: 'oui : un tirage ventral et un as', a: 'mix', sol: 'checke 43 %' },
    { b: '7s4s3h', t: 'bas et connecté', h: 'KcQd', v: 'non : seules les meilleures mains paient', e: 'non : elle ne fait coucher que ce qu’elle domine', a: 'check', sol: 'checke 90 %' },
    { b: '7s4s3h', t: 'bas et connecté', h: 'KhJc', v: 'non', e: 'non : les mains qui se couchent sont déjà battues', a: 'check', sol: 'checke 96 %' },
    { b: '7s4s3h', t: 'bas et connecté', h: 'QdJd', v: 'non', e: 'non', a: 'check', sol: 'checke 71 %' },
    { b: 'Qs9h7h', t: 'haut et dynamique', h: 'KsKd', v: 'oui : les dames et les 9 la paient', e: 'oui : un as ou un roi peut tomber, et ses tirages ont des outs', a: 'bet', sol: 'mise 1,25 fois le pot 95 %' },
    { b: 'Qs9h7h', t: 'haut et dynamique', h: 'AcAd', v: 'oui', e: 'oui : ses dames, ses tirages ont de l’équité', a: 'bet', sol: 'mise 100 %, surtout 1,25 fois le pot' },
    { b: 'Qs9h7h', t: 'haut et dynamique', h: 'KcQd', v: 'oui : les dames plus faibles, les 9 la paient', e: 'oui : ses tirages se couchent', a: 'bet', sol: 'mise 100 %, surtout 1,25 fois le pot' },
    { b: 'Qs9h7h', t: 'haut et dynamique', h: 'AdKc', v: 'non : seules les meilleures mains paient', e: 'non : les mains qui se couchent sont déjà battues', a: 'check', sol: 'checke 100 %' },
    { b: 'Qs9h7h', t: 'haut et dynamique', h: '8s8c', v: 'non : seules 6-6, 5-5 sont moins bonnes', e: 'peu', a: 'check', sol: 'checke 100 %' },
    { b: 'Qs9h7h', t: 'haut et dynamique', h: 'JcJd', v: 'peu : sous la dame', e: 'peu', a: 'check', sol: 'checke 85 %' },
    { b: 'Qs9h7h', t: 'haut et dynamique', h: '6s6c', v: 'non', e: 'non', a: 'check', sol: 'checke 100 %' },
    { b: 'As7d2c', t: 'haut et sec', h: 'JcTd', sec: 1, a: 'bet', sol: 'mise 90 %, surtout un tiers du pot' },
    { b: 'As7d2c', t: 'haut et sec', h: '6h5h', sec: 1, a: 'bet', sol: 'mise 89 %' },
    { b: 'As7d2c', t: 'haut et sec', h: '8s8h', sec: 1, a: 'bet', sol: 'mise 97 %' }];
  var MQ = null;
  function mcSeries() { var l = MC.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 10); return { list: l, i: 0, ok: 0, ans: null }; }
  function viewMiseCheck() {
    var ui = window.PA_UI; if (!MQ) MQ = mcSeries();
    var head = '<div class="stack"><button class="back" data-act="nav" data-v="apresflophub">‹ Après le flop</button><h1>Miser ou checker ?</h1>';
    if (MQ.i >= MQ.list.length) return ui.shell('entrainer', head + ui.yo(MQ.ok + (MQ.ok > 1 ? ' bonnes réponses' : ' bonne réponse') + ' sur ' + MQ.list.length + '. ' + (MQ.ok >= 8 ? 'Tu appliques bien la règle des deux raisons.' : 'Relis le chapitre 21 : elle valorise et elle fait coucher de l’équité, tu mises ; une seule des deux, tu mixes ; aucune, tu checkes.')) + '<button class="btn gold block" data-mcx="again">Nouvelle série</button><a class="btn block" href="#lecon-21">Chapitre 21 : le flop, c-bet et défense</a></div>');
    var q = MQ.list[MQ.i];
    var out = head + (MQ.i === 0 && MQ.ans === null ? '<div class="small muted">Tu ouvres au bouton, la grosse blinde paie, 40 BB. Elle checke. Pose deux questions à ta main : elle valorise (des mains moins bonnes paient) ? elle fait coucher de l’équité (des mains qui ont encore des chances) ? Les deux : tu mises. Une seule : tu mixes. Aucune : tu checkes.</div>' : '') +
      '<div class="small muted">Main ' + (MQ.i + 1) + ' sur ' + MQ.list.length + ' · ' + MQ.ok + ' bonne' + (MQ.ok > 1 ? 's' : '') + ' réponse' + (MQ.ok > 1 ? 's' : '') + '</div>' +
      '<div class="card stack"><div>Flop ' + q.t + ' :</div><div class="pq-hand">' + cards(q.b) + '</div><div>Ta main :</div><div class="pq-hand">' + cards(q.h) + '</div></div>';
    if (MQ.ans === null) out += '<div class="stack">' + MC_OPTS.map(function (o) { return '<button class="btn block" data-mcx="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    else {
      var good = MQ.ans === q.a;
      var why = q.sec ? 'Flop haut et sec : la grosse blinde le rate souvent et jette beaucoup face au quart du pot. Ici, pas besoin de la règle des deux raisons : tu mises presque toute ta range, petit.' :
        'Elle valorise ? ' + q.v + '. Elle fait coucher de l’équité ? ' + q.e + '. ' + (q.a === 'bet' ? 'Les deux raisons : tu mises.' : q.a === 'mix' ? 'Une seule des deux : tu mixes.' : 'Aucune des deux : tu checkes.') + (q.t === 'haut et dynamique' && q.a === 'bet' ? ' Et sur ce flop, cher : les trois quarts du pot ou plus.' : '');
      out += '<div class="pq-res ' + (good ? 'ok' : 'ko') + '">' + (good ? 'Oui : ' : 'Non : ') + MC_LAB[q.a] + '.</div>' + ui.yo(why + ' Le solveur de l’appli ' + q.sol + '.') + '<button class="btn gold block" data-mcx="next">' + (MQ.i + 1 >= MQ.list.length ? 'Voir mon score' : 'Main suivante') + '</button>';
    }
    return ui.shell('entrainer', out + '</div>');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-mcx]') : null; if (!t) return;
    var a = t.getAttribute('data-mcx');
    if (a === 'again') MQ = null; else if (!MQ) return; else if (a === 'next') { MQ.i++; MQ.ans = null; } else if (MQ.ans === null) { MQ.ans = a; if (a === MQ.list[MQ.i].a) MQ.ok++; }
    window.PA_UI.render(); window.scrollTo(0, 0);
  });
  /* ---- 4.10 : « Bataille des blindes : la méthode » (chapitre 51) : grilles du solveur revu (bvb.js, 30 BB et plus) ---- */
  var BV_SBBLUFF = ['Q9o', 'K7o', 'K6o', 'K5o', 'K4o', 'K3o', 'A3o', 'A2o'];
  var BV_BBTRASH = ['K2s', 'Q9o', 'K7o', '53s', '52s', '43s', '42s', '63o', '53o', '43o', '32s', '72o', '62o', '52o', '42o', '32o'];
  var BV_BB3B = ['65s', '64s', '54s', '53s', '43s'];
  var BV_SPOT = {
    sb: { node: 'sb', title: 'Petite blinde, 40 BB : tout le monde s’est couché', opts: [['F', 'Se coucher'], ['L', 'Compléter (limp)'], ['R', 'Relancer à 3,5 BB']] },
    limp: { node: 'limp', title: 'Grosse blinde, 40 BB : la petite blinde a complété', opts: [['C', 'Checker'], ['R', 'Relancer à 4 BB']] },
    raise: { node: 'raise', title: 'Grosse blinde, 40 BB : la petite blinde relance à 3,5 BB', opts: [['F', 'Se coucher'], ['C', 'Payer'], ['R', '3-bet à 10,5 BB']] } };
  var BV_ORD = { sb: 'FLRA', limp: 'CRA', raise: 'FCRA' };
  function bvWhy(sp, a, h) {
    if (sp === 'sb') {
      if (a === 'F') return 'Une des 15 à 17 % pires mains : une petite dépareillée sans as ni roi. Tu ne perds qu’une demi-blinde ; la compléter puis payer sa relance serait la pire option.';
      if (a === 'L') return 'Main moyenne : compléter coûte une demi-blinde. Si elle relance, paie avec les mains correctes, couche-toi avec ce que tu n’aurais pas ouvert au bouton.';
      if (BV_SBBLUFF.indexOf(h) >= 0) return 'Bluff : trop faible pour compléter puis payer sa relance, et ta carte haute bloque ses mains fortes. Si elle sur-relance, tu te couches.';
      return 'Valeur : tu veux un gros pot. Hors de position, relance au moins 3 fois la blinde, 3,5 BB à ce tapis.';
    }
    if (sp === 'limp') {
      if (a === 'C') return 'Main moyenne : le flop est gratuit, et en position. Ta relance ne ferait coucher que des mains plus faibles, et payer les meilleures (ses dames, ses valets).';
      if (BV_BBTRASH.indexOf(h) >= 0) return 'Poubelle : tu es déjà dans le coup. Ta relance attaque ses « compléter puis se coucher », des mains juste meilleures que la tienne.';
      return 'Valeur : relance, ne piège rien. Face à un complément, l’argent se gagne en faisant payer tes mains fortes.';
    }
    if (a === 'F') return 'Petite main sans connexion : il te faut 31 % d’équité, et elle en réalise trop peu, même en position.';
    if (a === 'C') return 'Assez de valeur pour voir le flop, en position pour tout le coup. Pas de 3-bet « mergé » avec une main moyenne.';
    if (BV_BB3B.indexOf(h) >= 0) return '3-bet en bluff : un petit connecteur assorti, qui joue bien s’il est payé. Le 3-bet est polarisé (une leçon de spécialistes prend plutôt A6o à A2o).';
    return '3-bet de valeur, petit (environ 3 fois sa relance) : sa valeur paie de toute façon.';
  }
  var BV = null;
  function bvPick() {
    var B = window.PA_BVB, H = B.hands, sp = pick(['sb', 'sb', 'limp', 'raise']), node = BV_SPOT[sp].node;
    var str = node === 'sb' ? B.sb.deep : B.bb.deep[node], mix = B.mix.deep[node], h, i, tries = 0;
    do { i = Math.floor(Math.random() * H.length); h = H[i]; tries++; } while (tries < 40 && Math.max.apply(null, mix[i]) >= 97 && Math.random() < 0.7);
    var best = str.charAt(i), ok = {}; BV_ORD[sp].split('').forEach(function (a, k) { if ((mix[i][k] || 0) >= 30 || a === best) ok[a] = 1; });
    var suits = 'shdc', s1 = pick(suits.split('')), s2 = h.length === 2 || h[2] === 'o' ? pick(suits.replace(s1, '').split('')) : s1;
    return { sp: sp, h: h, best: best, ok: ok, cards: h[0] + s1 + h[1] + s2, freq: BV_ORD[sp].split('').map(function (a, k) { return [a, mix[i][k] || 0]; }).filter(function (x) { return x[1] >= 5; }) };
  }
  function viewBvb() {
    var ui = window.PA_UI; if (!window.PA_BVB) return ui.shell('entrainer', '<div class="stack">Grilles indisponibles.</div>');
    if (!BV) { var l = []; for (var k = 0; k < 12; k++) l.push(bvPick()); BV = { list: l, i: 0, ok: 0, ans: null }; }
    var head = '<div class="stack"><button class="back" data-act="nav" data-v="situations">‹ Avant le flop</button><h1>Bataille des blindes : la méthode</h1>';
    if (BV.i >= BV.list.length) return ui.shell('entrainer', head + ui.yo(BV.ok + (BV.ok > 1 ? ' bonnes réponses' : ' bonne réponse') + ' sur ' + BV.list.length + '. ' + (BV.ok >= 9 ? 'Tu as la méthode.' : 'Relis le chapitre 51 : en petite blinde, relance ta valeur et tes bluffs, complète tes mains moyennes, jette les pires ; en grosse blinde, relance ta valeur et tes poubelles face au complément.')) + '<button class="btn gold block" data-bvx="again">Nouvelle série</button><a class="btn block" href="#lecon-51">Chapitre 51 : la bataille des blindes</a></div>');
    var q = BV.list[BV.i], S = BV_SPOT[q.sp];
    var out = head + '<div class="small muted">Main ' + (BV.i + 1) + ' sur ' + BV.list.length + ' · ' + BV.ok + ' bonne' + (BV.ok > 1 ? 's' : '') + ' réponse' + (BV.ok > 1 ? 's' : '') + '</div>' +
      '<div class="card stack"><div>' + S.title + '. Ante de grosse blinde, pot de 2,5 BB.</div><div class="pq-hand">' + cards(q.cards) + '</div></div>';
    if (BV.ans === null) out += '<div class="stack">' + S.opts.map(function (o) { return '<button class="btn block" data-bvx="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    else {
      var good = !!q.ok[BV.ans], lab = S.opts.filter(function (o) { return o[0] === q.best; })[0], L = { F: 'se coucher', L: 'compléter', R: q.sp === 'raise' ? '3-bet' : 'relancer', C: q.sp === 'limp' ? 'checker' : 'payer', A: 'tapis' };
      out += '<div class="pq-res ' + (good ? 'ok' : 'ko') + '">' + (good ? 'Oui' : 'Non') + ' : le solveur choisit surtout « ' + (lab ? lab[1].charAt(0).toLowerCase() + lab[1].slice(1) : L[q.best]) + ' ».</div>' +
        ui.yo(bvWhy(q.sp, q.best, q.h) + ' Fréquences du solveur : ' + q.freq.map(function (x) { return L[x[0]] + ' ' + x[1] + ' %'; }).join(', ') + '.') +
        '<button class="btn gold block" data-bvx="next">' + (BV.i + 1 >= BV.list.length ? 'Voir mon score' : 'Main suivante') + '</button>';
    }
    return ui.shell('entrainer', out + '</div>');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-bvx]') : null; if (!t) return;
    var a = t.getAttribute('data-bvx');
    if (a === 'again') BV = null; else if (!BV) return; else if (a === 'next') { BV.i++; BV.ans = null; } else if (BV.ans === null) { BV.ans = a; if (BV.list[BV.i].ok[a]) BV.ok++; }
    window.PA_UI.render(); window.scrollTo(0, 0);
  });
  /* ---- 4.11 : tapis courts (chapitres 35 à 37, vidéo « maîtriser le jeu short stack ») ---- */
  var CO_OPTS = [['open', 'Ouvrir à 2 BB'], ['ai', 'Tapis'], ['fold', 'Se coucher']];
  var CO_LAB = { open: 'ouvrir à 2 BB', ai: 'tapis', fold: 'se coucher', call: 'payer' };
  var CO = [
    { pos: 'cut-off', bb: 14, h: 'KsKd', a: 'open', why: 'Le haut de ta range : tu ouvres à 2 BB pour provoquer un tapis, et tu le paies avec plaisir.' },
    { pos: 'cut-off', bb: 14, h: 'AsAh', a: 'open', why: 'Le haut de ta range : ouvre à 2 BB. Faire tapis avec toutes tes grosses mains rendrait ta range lisible.' },
    { pos: 'cut-off', bb: 14, h: 'Ks7s', a: 'open', why: 'Le bas de ta range d’ouverture à 13-14 BB : tu ouvres, et sur un tapis la décision est facile : tu te couches.' },
    { pos: 'cut-off', bb: 14, h: 'Qh8h', a: 'open', why: 'Le bas de ta range : ouvrir à 2 BB, puis te coucher sans regret sur un tapis.' },
    { pos: 'cut-off', bb: 14, h: 'Kd9c', a: 'open', why: 'Le bas de ta range : tu voles les blindes, et tu jettes sur un tapis.' },
    { pos: 'cut-off', bb: 14, h: 'AcQd', a: 'ai', why: 'Le milieu : elle paraît assez forte pour ouvrir puis payer, mais elle joue mal après le flop. Ouverte, elle finit souvent face à un tapis avec un call indifférent. Tapis direct.' },
    { pos: 'cut-off', bb: 14, h: 'QsJs', a: 'ai', why: 'Le milieu : trop forte pour te coucher sur un tapis, pas assez pour aimer le payer. Pousse directement : la fold equity te rapporte souvent 15 % de ton tapis sans combat.' },
    { pos: 'cut-off', bb: 14, h: 'KhJd', a: 'ai', why: 'Le milieu : tu n’aimerais pas recevoir un tapis après avoir ouvert. Tapis direct.' },
    { pos: 'cut-off', bb: 14, h: '5h5d', a: 'ai', why: 'Les petites paires sont fragiles au flop : tapis direct.' },
    { pos: 'cut-off', bb: 14, h: 'Ad7c', a: 'ai', why: 'Les as dépareillés jouent mal après le flop et gagnent bien à tapis : tapis direct.' },
    { pos: 'hijack', bb: 17, h: 'KcQd', a: 'open', why: 'Au-dessus de 15 BB, aucun tapis d’ouverture avant le cut-off : tu ouvres à 2 BB. Se coucher serait bien trop serré.' },
    { pos: 'hijack', bb: 17, h: 'As7d', a: 'open', why: 'A7o devient le bas de ta range au hijack quand tu es court : ouvre à 2 BB. Pas de tapis avant le cut-off au-dessus de 15 BB.' },
    { pos: 'hijack', bb: 17, h: '9h8h', a: 'fold', why: 'Court, la range est serrée en assorties : pas de 9-8s au hijack à 17 BB. Tu veux de l’équité à tapis, pas de la jouabilité.' },
    { pos: 'hijack', bb: 17, h: 'Ks5s', a: 'fold', why: 'Les petites assorties sortent de la range courte : K5s se jette au hijack à 17 BB.' },
    { pos: 'cut-off', bb: 17, h: 'QdTd', a: 'ai', why: 'Au cut-off, les premiers tapis d’ouverture apparaissent à 17 BB, toujours dans la même région : Q-J, Q-10, J-10 et les petites paires.' },
    { pos: 'cut-off', bb: 17, h: '4s4c', a: 'ai', why: 'Au cut-off à 17 BB, les petites paires font partie des rares tapis : elles perdent à ouvrir puis se coucher.' },
    { pos: 'cut-off', bb: 19, h: 'Ac8d', a: 'open', why: 'Au cut-off, pas de tapis d’ouverture au-dessus de 17 BB. A8o est le bas de ta range : ouvre, et couche-toi sur un tapis.' },
    { pos: 'bouton', bb: 19, h: 'Ac8d', a: 'ai', why: 'Au bouton, tapis possible jusqu’à 19-20 BB : A8o fait partie des rares tapis.' },
    { pos: 'bouton', bb: 19, h: '2h2c', a: 'ai', why: 'Au bouton à 19 BB, 22 et 33 vont à tapis : ouvertes puis jetées sur un tapis, elles perdent.' },
    { pos: 'petite blinde', bb: 25, h: '3s3d', a: 'ai', why: 'En petite blinde, le tapis d’ouverture va jusqu’à 25 BB : 22, 33, A9o, A8o.' },
    { pos: 'petite blinde', bb: 25, h: 'As9c', a: 'ai', why: 'En petite blinde à 25 BB, A9o est un tapis simple : tu évites un coup difficile hors de position.' },
    { pos: 'bouton', bb: 8, h: '6s5s', a: 'fold', why: 'À 8 BB, tapis ou rien. Les petites assorties se comportent mal à tapis : 6-5s est toujours dominé ou en flip. Une leçon de spécialistes la jette au bouton (la range de Lionel la garde).' },
    { pos: 'bouton', bb: 8, h: 'AhKs', a: 'ai', why: 'À 8 BB et moins, en ouverture : tapis ou rien. Tu as la meilleure main, pousse.' },
    { pos: 'bouton', bb: 6, h: 'Kd3c', a: 'ai', why: 'À 6 BB, on élargit vers les cartes hautes : K3o contre J9, c’est 55 %. Ta main veut juste faire une paire ou gagner à la hauteur.' }];
  var CF_OPTS = [['call', 'Payer'], ['ai', 'Tapis'], ['fold', 'Se coucher']];
  var CF = [
    { pos: 'bouton', bb: 8, op: 'le hijack ouvre à 2 BB (23 BB)', h: 'JsTs', a: 'call', why: 'À 8 BB, aucune fold equity : il paiera ton tapis, et tu ne bats que J9s, T9s, 98s. La main est trop forte pour te coucher : paye, et réalise ton équité.' },
    { pos: 'bouton', bb: 8, op: 'le hijack ouvre à 2 BB (23 BB)', h: 'QhJh', a: 'call', why: 'Les broadways assorties sont les meilleurs calls à 8 BB : faciles à jouer (paire, tirage ventral, top paire).' },
    { pos: 'bouton', bb: 8, op: 'le hijack ouvre à 2 BB (23 BB)', h: 'AsAc', a: 'ai', why: 'Il ne peut pas se coucher : tu veux qu’il paie. Tes grosses mains vont à tapis ; ta range de call est plafonnée, et ce n’est pas grave.' },
    { pos: 'bouton', bb: 8, op: 'le hijack ouvre à 2 BB (23 BB)', h: 'Td4c', a: 'fold', why: 'Trop faible pour payer, et à tapis tu es payé par mieux : couche-toi.' },
    { pos: 'cut-off', bb: 8, op: 'le lojack ouvre à 2 BB', h: 'JsTs', a: 'fold', why: 'Du cut-off, trop de joueurs derrière : les calls à 8 BB ne se font qu’au bouton et en petite blinde. Et à tapis, J-10 est payé par mieux : couche-toi.' },
    { pos: 'petite blinde', bb: 14, op: 'le lojack ouvre à 2 BB', h: 'AcQd', a: 'ai', why: 'À 14 BB, la fold equity revient : plus de call. Tapis : il se couche souvent, et payé tu as encore une bonne équité.' },
    { pos: 'petite blinde', bb: 14, op: 'le lojack ouvre à 2 BB', h: '2s2d', a: 'ai', why: '22 devient un tapis à 14 BB : s’il se couche, tu passes de 14 à 18 BB ; payé, tu as environ 38 à 40 %. Le plus important : dénier son équité.' },
    { pos: 'petite blinde', bb: 14, op: 'le lojack ouvre à 2 BB', h: 'KhTc', a: 'fold', why: 'Face à un lojack, KTo est dominée par trop de mains qui paient : couche-toi. Payer à 14 BB serait l’erreur la plus fréquente.' },
    { pos: 'grosse blinde', bb: 22, op: 'le bouton ouvre à 2 BB', h: 'Kd6d', a: 'ai', why: 'K6s fait coucher ses K9, Q9, Q8, qui ont une bonne équité contre toi, et payé tu n’es pas mort. Tapis.' },
    { pos: 'grosse blinde', bb: 22, op: 'le bouton ouvre à 2 BB', h: 'Th9h', a: 'ai', why: 'T9s fait coucher K-10, Q-10, J-10, et payé par 77 ou A3, tu es en flip. Tapis.' },
    { pos: 'grosse blinde', bb: 22, op: 'le bouton ouvre à 2 BB', h: '7c7d', a: 'ai', why: 'Les paires moyennes vont à tapis contre un bouton qui ouvre large.' },
    { pos: 'grosse blinde', bb: 22, op: 'le bouton ouvre à 2 BB', h: 'JhJs', a: 'ai', why: 'Au club, sous 40 BB, pas de petit 3-bet : tapis. En ligne, les spécialistes sur-relancent aussi à environ 5 BB pour provoquer un tapis.' },
    { pos: 'grosse blinde', bb: 22, op: 'le bouton ouvre à 2 BB', h: 'KsJs', a: 'call', why: 'À tapis, KJs n’accomplit rien : s’il paie, tu es derrière (KQ) ; s’il se couche, tu étais devant. Paye, et garde ses K7, K8 dans sa range.' },
    { pos: 'grosse blinde', bb: 22, op: 'le bouton ouvre à 2 BB', h: 'Kc5d', a: 'fold', why: 'Au club, sous 40 BB, la grosse blinde paie plus serré : K5o se couche. En ligne, les spécialistes en font un 3-bet en bluff à 5 BB (un roi bloqueur).' },
    { pos: 'hijack', bb: 20, op: 'le lojack ouvre à 2 BB', h: 'KsQs', a: 'ai', why: 'Sous 25 BB, on ne paie plus une ouverture. KQs n’aimerait pas recevoir un tapis après un 3-bet : elle pousse directement.' },
    { pos: 'hijack', bb: 20, op: 'le lojack ouvre à 2 BB', h: 'Ah9h', a: 'fold', why: 'Sous 25 BB, pas de call hors grosse blinde. Au club, pas de petit 3-bet : A9s se couche face à un lojack.' }];
  var CQ2 = {};
  function crtSeries(kind) { var src = kind === 'open' ? CO : CF; return { kind: kind, list: src.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 10), i: 0, ok: 0, ans: null }; }
  function viewCourt(kind) {
    var ui = window.PA_UI, Q = CQ2[kind] || (CQ2[kind] = crtSeries(kind)), title = kind === 'open' ? 'Ouvrir petit, tapis ou se coucher ?' : 'Face à une ouverture, tapis court', opts = kind === 'open' ? CO_OPTS : CF_OPTS, ev = 'crt' + kind;
    var head = '<div class="stack"><button class="back" data-act="nav" data-v="situations">‹ Avant le flop</button><h1>' + title + '</h1>';
    if (Q.i >= Q.list.length) return ui.shell('entrainer', head + ui.yo(Q.ok + (Q.ok > 1 ? ' bonnes réponses' : ' bonne réponse') + ' sur ' + Q.list.length + '. ' + (Q.ok >= 8 ? 'Tu maîtrises les tapis courts.' : (kind === 'open' ? 'Relis le chapitre 36 : la range coupée en trois, et l’escalier des tapis d’ouverture.' : 'Relis les chapitres 35 et 37 : le call à 8 BB, le tapis ou rien à 9-15 BB, et pas de call sous 25 BB hors grosse blinde.'))) + '<button class="btn gold block" data-' + ev + '="again">Nouvelle série</button><a class="btn block" href="#lecon-36">Chapitre 36 : tapis de 15 à 20 BB</a></div>');
    var q = Q.list[Q.i];
    var out = head + '<div class="small muted">Main ' + (Q.i + 1) + ' sur ' + Q.list.length + ' · ' + Q.ok + ' bonne' + (Q.ok > 1 ? 's' : '') + ' réponse' + (Q.ok > 1 ? 's' : '') + '</div>' +
      '<div class="card stack"><div>' + (q.pos.charAt(0).toUpperCase() + q.pos.slice(1)) + ', ' + q.bb + ' BB. ' + (q.op ? cap1(q.op) + '.' : 'Tout le monde s’est couché jusqu’à toi.') + '</div><div class="pq-hand">' + cards(q.h) + '</div></div>';
    if (Q.ans === null) out += '<div class="stack">' + opts.map(function (o) { return '<button class="btn block" data-' + ev + '="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    else out += '<div class="pq-res ' + (Q.ans === q.a ? 'ok' : 'ko') + '">' + (Q.ans === q.a ? 'Oui' : 'Non') + ' : ' + CO_LAB[q.a] + '.</div>' + ui.yo(q.why) + '<button class="btn gold block" data-' + ev + '="next">' + (Q.i + 1 >= Q.list.length ? 'Voir mon score' : 'Main suivante') + '</button>';
    return ui.shell('entrainer', out + '</div>');
  }
  function cap1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  ['open', 'face'].forEach(function (kind) {
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-crt' + kind + ']') : null; if (!t) return;
      var a = t.getAttribute('data-crt' + kind), Q = CQ2[kind];
      if (a === 'again') CQ2[kind] = null; else if (!Q) return; else if (a === 'next') { Q.i++; Q.ans = null; } else if (Q.ans === null) { Q.ans = a; if (a === Q.list[Q.i].a) Q.ok++; }
      window.PA_UI.render(); window.scrollTo(0, 0);
    });
  });
  /* ---- 4.12 : « Barrel, abandon ou call ? » (chapitres 31 et 54, vidéo de Winda) ---- */
  var B3 = [
    { sit: 'Petite blinde, 3-bet contre le bouton, 50 BB. Flop K♣ 7♦ 7♠ : tu as misé un quart du pot, il a payé. Turn 2♦.', board: 'Kc7d7s2d', h: 'KhTh', opts: [['bet', 'Miser la moitié du pot'], ['check', 'Checker']], a: 'bet', why: 'Deuxième mise : ton roi bloque ses rois et ses K-10 qui paieraient, et ton cœur ne bloque pas ses tirages ratés (Q-J, J-10 de pique ou de carreau), qui vont se coucher. La moitié du pot : une demi-mise à la river mettra tout au milieu.' },
    { sit: 'Même coup : K♣ 7♦ 7♠, tu as misé un quart, il a payé. Turn 2♦.', board: 'Kc7d7s2d', h: 'AdTc', opts: [['bet', 'Miser la moitié du pot'], ['check', 'Checker']], a: 'check', why: 'A-10 bloque A-J, A-10, les mains que tu veux faire coucher, et il est souvent devant : check.' },
    { sit: 'Petite blinde, 3-bet contre le bouton, 95 BB. Q♠ 9♠ 4♦, A♣ : il a payé deux mises. River 8♠.', board: 'Qs9s4dAc8s', h: 'KsJd', opts: [['ai', 'Tapis'], ['check', 'Abandonner : check, puis se coucher']], a: 'ai', why: 'La couleur rentre, mais ton roi de pique bloque ses couleurs K-J, K-10 de pique : tapis.' },
    { sit: 'Même coup : Q♠ 9♠ 4♦, A♣, il a payé deux mises. River 8♠.', board: 'Qs9s4dAc8s', h: 'KdJc', opts: [['ai', 'Tapis'], ['check', 'Abandonner : check, puis se coucher']], a: 'check', why: 'Sans pique, tu ne bloques aucune de ses couleurs : il paiera trop souvent. Savoir abandonner un gros pot : tu perds 37 BB au lieu de 100.' },
    { sit: 'Petite blinde, 3-bet contre le bouton, 50 BB. Flop 7♠ 5♠ 3♦ : tu as misé un quart, il a payé. Turn J♠ : la couleur rentre.', board: '7s5s3dJs', h: 'AhAd', opts: [['bet', 'Miser'], ['check', 'Checker']], a: 'check', why: 'Protège ta range de check : tes AA sans pique bloquent ses mains qui misent pour la valeur, et ta range de check ne doit pas contenir que des mains faibles. Sinon, il bluffe chaque fois que tu checkes.' },
    { sit: 'Petite blinde, 3-bet contre le bouton, 40 BB. Flop K♦ 9♣ 3♠ : tu as misé petit, il a payé. Turn 3♥ (le board se paire). Tu checkes, il mise la moitié du pot.', board: 'Kd9c3s3h', h: 'As6d', opts: [['call', 'Payer'], ['fold', 'Se coucher']], a: 'call', why: 'Ta paire de 6 bat ses petits bluffs, et ton as bloque ses A-J, A-10 qui checkeraient au lieu de bluffer : il a plus souvent Q-J, Q-10. Bon call.' },
    { sit: 'Même coup, river 7♣ : la couleur ne rentre pas, il fait tapis (60 au milieu, 20 à payer).', board: 'Kd9c3s3h7c', h: 'As6d', opts: [['call', 'Payer'], ['fold', 'Se coucher']], a: 'call', why: 'Il te faut 25 % : 20 dans 60, un tiers, plus 1 au dénominateur, un quart. Une fois que tu as checké la turn, ta range est faible : il a beaucoup de bluffs, et tu n’en bloques aucun.' },
    { sit: 'Tu ouvres au lojack (profond), le hijack sur-relance, tu paies. Flop J♣ 10♦ 8♣ : il checke. Turn 9♥ : il checke encore.', board: 'JcTd8c9h', h: 'AcQd', opts: [['bet', 'Miser gros (deux tiers du pot)'], ['check', 'Checker']], a: 'bet', why: 'Il a checké beaucoup de mains meilleures que la tienne, mais ta range a les brelans, les doubles paires, les quintes : il te faut des bluffs. Ta main a encore l’as de trèfle et une dame : bluffe cher.' },
    { sit: 'Petite blinde, 3-bet contre le bouton, 40 BB. Flop K♥ 7♣ 2♦ : quelle mise avec presque toute ta range ?', board: 'Kh7c2d', h: 'QsJd', opts: [['small', 'Un quart du pot'], ['big', 'Deux tiers du pot'], ['check', 'Checker']], a: 'small', why: 'Flop sec, tu as l’avantage (overpaires, AK) : toute ta range, petit. Une grosse mise ne ferait coucher que les mêmes mains.' },
    { sit: 'Petite blinde, 3-bet contre le bouton, 95 BB. Flop Q♠ 9♠ 4♦, tu as K♥K♦.', board: 'Qs9s4d', h: 'KhKd', opts: [['small', 'Un quart du pot'], ['big', 'Gros (deux tiers et plus)'], ['check', 'Checker']], a: 'big', why: 'Flop connecté avec plein de tirages : une petite mise ne fait pas coucher assez. KK ne bloque pas ses dames et veut grossir le pot avant que le tableau tourne : mise gros (et d’autres mains checkent).' }];
  var BQ = null;
  function viewBarrel() {
    var ui = window.PA_UI; if (!BQ) BQ = { list: B3.slice().sort(function () { return Math.random() - 0.5; }), i: 0, ok: 0, ans: null };
    var head = '<div class="stack"><button class="back" data-act="nav" data-v="apresflophub">‹ Après le flop</button><h1>Barrel, abandon ou call ?</h1>';
    if (BQ.i >= BQ.list.length) return ui.shell('entrainer', head + ui.yo(BQ.ok + (BQ.ok > 1 ? ' bonnes réponses' : ' bonne réponse') + ' sur ' + BQ.list.length + '. ' + (BQ.ok >= 8 ? 'Tu lis bien les bloqueurs.' : 'Relis le chapitre 31 : bloque ses mains qui paient, pas celles qui se couchent ; protège tes checks ; paie avec les mains qui ne bloquent pas ses bluffs.')) + '<button class="btn gold block" data-b3x="again">Nouvelle série</button><a class="btn block" href="#lecon-31">Chapitre 31 : SPR et pots 3-bet</a></div>');
    var q = BQ.list[BQ.i];
    var out = head + '<div class="small muted">Coup ' + (BQ.i + 1) + ' sur ' + BQ.list.length + ' · ' + BQ.ok + ' bonne' + (BQ.ok > 1 ? 's' : '') + ' réponse' + (BQ.ok > 1 ? 's' : '') + '</div>' +
      '<div class="card stack"><div>' + q.sit + '</div><div class="small muted">Le tableau :</div><div class="pq-hand">' + cards(q.board) + '</div><div class="small muted">Ta main :</div><div class="pq-hand">' + cards(q.h) + '</div></div>';
    if (BQ.ans === null) out += '<div class="stack">' + q.opts.map(function (o) { return '<button class="btn block" data-b3x="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    else { var lab = q.opts.filter(function (o) { return o[0] === q.a; })[0][1]; out += '<div class="pq-res ' + (BQ.ans === q.a ? 'ok' : 'ko') + '">' + (BQ.ans === q.a ? 'Oui' : 'Non') + ' : ' + lab.charAt(0).toLowerCase() + lab.slice(1) + '.</div>' + ui.yo(q.why) + '<button class="btn gold block" data-b3x="next">' + (BQ.i + 1 >= BQ.list.length ? 'Voir mon score' : 'Coup suivant') + '</button>'; }
    return ui.shell('entrainer', out + '</div>');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-b3x]') : null; if (!t) return;
    var a = t.getAttribute('data-b3x');
    if (a === 'again') BQ = null; else if (!BQ) return; else if (a === 'next') { BQ.i++; BQ.ans = null; } else if (BQ.ans === null) { BQ.ans = a; if (a === BQ.list[BQ.i].a) BQ.ok++; }
    window.PA_UI.render(); window.scrollTo(0, 0);
  });
  /* ---- 4.14 : « Quelle main paie ? » (chapitre 30, masterclass de Pierre Calamusa) ---- */
  var QP = [
    { sit: 'Il a relancé petit la turn, puis il mise très gros à la river : couleur, quinte ou bluff.', board: 'Jd9s3d4dTc', h: [['a', 'KdJs'], ['b', 'AhAs']], a: 'a', why: 'Roi-valet avec le roi de carreau. Les deux mains battent ses bluffs, mais ton roi de carreau retire ses couleurs au roi et un quart de ses roi-dame (la quinte). La paire d’as est plus forte, mais elle ne bloque rien de sa valeur : on ne paie pas de manière linéaire.' },
    { sit: 'La couleur cœur rentre à la river. Il mise gros : couleur ou bluff.', board: '9h7h2cKd4h', h: [['a', 'KsQs'], ['b', 'KhTc']], a: 'b', why: 'Roi-dix avec le roi de cœur, même avec un plus petit kicker. Contre une mise polarisée, le kicker ne compte pas : les deux mains battent ses bluffs et perdent contre ses couleurs. Le roi de cœur retire toutes ses couleurs au roi.' },
    { sit: 'Trois piques au tableau, il mise gros à la river. L’as de pique est au tableau : la meilleure couleur, c’est le roi de pique.', board: 'AsJd8c5s3s', h: [['a', 'AdKs'], ['b', 'AhKd']], a: 'a', why: 'As-roi avec le roi de pique. Même force, mais le roi de pique lui retire la couleur max, celle qu’il mise toujours pour la valeur.' },
    { sit: 'Le tirage cœur a raté. Il a misé les trois rues, gros à la river.', board: 'QhJh4c2d2s', h: [['a', 'KcQd'], ['b', 'KhQd']], a: 'a', why: 'Roi-dame sans cœur. Ses bluffs, ce sont surtout ses tirages cœur ratés : avec le roi de cœur, tu lui retires des bluffs (K♥10♥, K♥9♥…). Paie avec la main qui ne bloque pas ses bluffs.' },
    { sit: 'Le tirage pique a raté. Il mise gros à la river.', board: 'Ks8s3d2c7d', h: [['a', 'KdJc'], ['b', 'KcJs']], a: 'a', why: 'Roi-valet sans pique. Le valet de pique retire ses bluffs J♠10♠, Q♠J♠, A♠J♠… : il lui reste moins de bluffs, donc tu gagnes moins souvent en payant.' },
    { sit: 'La couleur carreau rentre à la river. Il mise gros.', board: 'Td9d4c8c2d', h: [['a', 'QdTs'], ['b', 'QsTc']], a: 'a', why: 'Dame-dix avec la dame de carreau : elle retire ses couleurs à la dame. Les deux dames retirent pareil ses dame-valet (la quinte), la différence, c’est le carreau.' },
    { sit: 'La couleur cœur rentre à la river. Il mise très gros.', board: '8h6h3cKs5h', h: [['a', 'AcAd'], ['b', 'JhJc']], a: 'b', why: 'La paire de valets avec le valet de cœur. La paire d’as est plus forte, mais face à une mise polarisée, elle bat les mêmes bluffs que les valets. Le valet de cœur, lui, retire ses couleurs au valet.' },
    { sit: 'Tu as checké la turn, il a misé, tu as payé. River 7♣ : il fait tapis.', board: 'Kd9c3s3h7c', h: [['a', 'As6d'], ['b', 'Qs6d']], a: 'a', why: 'As-6. Ton as retire ses A-J, A-10 : avec eux, il checkerait derrière au lieu de bluffer. La dame, elle, retire ses Q-J, Q-10, ses meilleurs bluffs. Le même exemple qu’au chapitre 31.' },
    { sit: 'Il mise gros à la river sur un tableau où 10-9 et 9-5 font la quinte.', board: '6c7d8sKh2c', h: [['a', 'KsQd'], ['b', 'Ks9d']], a: 'b', why: 'Roi-9. Ton 9 retire ses 10-9 et ses 9-5, ses quintes. Roi-dame a un meilleur kicker, mais il ne compte pas contre une mise polarisée.' },
    { sit: 'La main de la masterclass : flop à trois carreaux, il a misé trois fois, il fait tapis à la river.', board: 'QdJd5d7c2s', h: [['a', 'JhTd'], ['b', 'JcTc']], a: 'a', why: 'Valet-dix avec le dix de carreau : il retire ses couleurs au dix (10-9, 10-8 de carreau). Sans carreau, tu ne bloques aucune de ses couleurs.' }];
  var PQ = null;
  function viewQuiPaie() {
    var ui = window.PA_UI; if (!PQ) PQ = { list: QP.slice().sort(function () { return Math.random() - 0.5; }), i: 0, ok: 0, ans: null };
    var head = '<div class="stack"><button class="back" data-act="nav" data-v="apresflophub">‹ Après le flop</button><h1>Quelle main paie ?</h1>';
    if (PQ.i >= PQ.list.length) return ui.shell('entrainer', head + ui.yo(PQ.ok + (PQ.ok > 1 ? ' bonnes réponses' : ' bonne réponse') + ' sur ' + PQ.list.length + '. ' + (PQ.ok >= 8 ? 'Tu choisis bien tes mains qui paient.' : 'Relis le chapitre 30 : à la river, paie avec la main qui bloque sa valeur et qui ne bloque pas ses bluffs, pas forcément avec la plus forte.')) + '<button class="btn gold block" data-qpx="again">Nouvelle série</button><a class="btn block" href="#lecon-30">Chapitre 30 : payer avec le bon bloqueur</a></div>');
    var q = PQ.list[PQ.i];
    var out = head + '<div class="small muted">Coup ' + (PQ.i + 1) + ' sur ' + PQ.list.length + ' · ' + PQ.ok + ' bonne' + (PQ.ok > 1 ? 's' : '') + ' réponse' + (PQ.ok > 1 ? 's' : '') + '</div>' +
      '<div class="card stack"><div>' + q.sit + '</div><div class="small muted">Le tableau :</div><div class="pq-hand">' + cards(q.board) + '</div><div>Tu as l’une de ces deux mains. Avec laquelle paies-tu le plus volontiers ?</div></div>';
    if (PQ.ans === null) out += '<div class="stack">' + q.h.map(function (o) { return '<button class="btn block" data-qpx="' + o[0] + '"><span class="pq-hand">' + cards(o[1]) + '</span></button>'; }).join('') + '</div>';
    else { var hh = q.h.filter(function (o) { return o[0] === q.a; })[0][1]; out += '<div class="pq-res ' + (PQ.ans === q.a ? 'ok' : 'ko') + '">' + (PQ.ans === q.a ? 'Oui' : 'Non') + ' : celle qui paie, c’est celle-ci.</div><div class="pq-hand">' + cards(hh) + '</div>' + ui.yo(q.why) + '<button class="btn gold block" data-qpx="next">' + (PQ.i + 1 >= PQ.list.length ? 'Voir mon score' : 'Coup suivant') + '</button>'; }
    return ui.shell('entrainer', out + '</div>');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-qpx]') : null; if (!t) return;
    var a = t.getAttribute('data-qpx');
    if (a === 'again') PQ = null; else if (!PQ) return; else if (a === 'next') { PQ.i++; PQ.ans = null; } else if (PQ.ans === null) { PQ.ans = a; if (a === PQ.list[PQ.i].a) PQ.ok++; }
    window.PA_UI.render(); window.scrollTo(0, 0);
  });
  /* ---- 4.15 : « Continuer ou abandonner ? » (ne pas tomber amoureux de sa main, masterclass Débuter au poker) ---- */
  var CA = [
    { sit: 'Tu as sur-relancé en petite blinde, la grosse blinde a payé à froid : elle a surtout 99, 1010, JJ, AQ. Flop :', board: 'Qs8s2d', h: 'AhKh', opts: [['go', 'Miser pour représenter la force'], ['stop', 'Checker, puis abandonner']], a: 'stop', why: 'Ne tombe pas amoureux de ta main. Sa range a toujours une paire ou une dame : elle paiera une fois, et un as ou un roi à la turn ne te rapportera pas grand-chose. Tu perds 9 BB au lieu de 30.' },
    { sit: 'Même coup, même range en face, mais le flop est différent :', board: 'Qh8h2s', h: 'AhKh', opts: [['go', 'Miser'], ['stop', 'Checker, puis abandonner']], a: 'go', why: 'Cette fois tu as le tirage couleur max : ta main a de l’équité même quand elle paie. Un bluff avec un vrai tirage, c’est jouable.' },
    { sit: 'Table finale, 4 joueurs : tu as 57 BB, deux joueurs ont 16 et 20 BB, le chip leader joue tout. Il a check-raisé le flop J♥ 5♥ 9♣, et il mise 13,5 BB à la turn 3♥.', board: 'Jh5h9c3h', h: 'AsAc', opts: [['go', 'Payer'], ['stop', 'Se coucher']], a: 'stop', why: 'Ta paire d’as ne peut plus s’améliorer, beaucoup de mains te battent (couleur, brelans, doubles paires), et avec deux petits tapis, tu gagnes de l’argent sans jouer. Le risk premium te demande plus de chances que d’habitude : couche-toi.' },
    { sit: 'Même table finale, même action, mais tu as l’as de cœur.', board: 'Jh5h9c3h', h: 'AhAc', opts: [['go', 'Payer'], ['stop', 'Se coucher']], a: 'go', why: 'L’as de cœur change tout : tu lui retires la couleur max, et un quatrième cœur te donne la meilleure couleur. Tu peux payer.' },
    { sit: 'Tapis profonds, pas d’ICM. Un joueur très agressif, qui relance tout, check-raise ta mise au flop.', board: 'Kd7c2s', h: 'AsAc', opts: [['go', 'Payer'], ['stop', 'Se coucher']], a: 'go', why: 'Flop sec, aucun tirage, et un joueur qui bluffe beaucoup : ta paire d’as est très souvent devant. Sans ICM et sans tableau dangereux, garde-la.' },
    { sit: 'En ligne, tu as limpé A-A en début de table. La grosse blinde checke, le flop vient K-3-3. Tu mises, elle relance gros, puis elle mise à chaque rue.', board: 'Kc3d3h', h: 'AsAd', opts: [['go', 'Aller jusqu’au bout'], ['stop', 'Accepter de jeter']], a: 'stop', why: 'Ton limp lui a laissé voir le flop gratuitement : elle peut avoir n’importe quel 3 (9-3 dans l’exemple de la masterclass). Autant de force contre une paire d’as, c’est souvent un brelan. Accepte de jeter.' },
    { sit: 'Un joueur large-passif, qui paie tout et ne relance jamais, relance soudain ta mise à la turn.', board: '9c7d4s2h', h: 'KsKd', opts: [['go', 'Payer'], ['stop', 'Se coucher']], a: 'stop', why: 'Quand ce joueur-là se réveille, il a touché un monstre (brelan, double paire, quinte). Tu peux jeter même une paire de rois.' },
    { sit: 'En ligne, tu as limpé A-A sur une table passive, vous êtes cinq à voir le flop. Il y a une mise et une relance devant toi.', board: '8s9dTc', h: 'AhAs', opts: [['go', 'Faire tapis'], ['stop', 'Se coucher']], a: 'stop', why: 'À cinq, sur un tableau 8-9-10, quelqu’un a souvent une quinte ou deux paires. Une seule paire ne vaut pas tout ton tapis (chapitre 9).' },
    { sit: 'Au bouton, tu as misé le flop et la turn, la petite blinde a payé deux fois. River : un 6.', board: 'Js5d3c8h6h', h: 'AsJd', opts: [['go', 'Miser gros pour la valeur'], ['stop', 'Checker par peur']], a: 'go', why: 'Ne pas tomber amoureux, ce n’est pas avoir peur de tout. Elle a beaucoup de valets moins bons, et les amateurs relancent leurs brelans au flop : ce qui te bat fait environ 10 % de sa range. Mise gros.' },
    { sit: 'Tu as sur-relancé A-K, on t’a payé. Le flop te donne la top paire, meilleur kicker.', board: 'Ad7c2s', h: 'AsKh', opts: [['go', 'Miser pour la valeur'], ['stop', 'Checker et abandonner s’il mise']], a: 'go', why: 'Tu bats presque toute sa range : mise petit (un tiers du pot), puis le pot à la turn. Abandonner ici, ce serait de la peur, pas de la prudence.' }];
  var CAQ = null;
  function viewContinuer() {
    var ui = window.PA_UI; if (!CAQ) CAQ = { list: CA.slice().sort(function () { return Math.random() - 0.5; }), i: 0, ok: 0, ans: null };
    var head = '<div class="stack"><button class="back" data-act="nav" data-v="apresflophub">‹ Après le flop</button><h1>Continuer ou abandonner ?</h1>';
    if (CAQ.i >= CAQ.list.length) return ui.shell('entrainer', head + ui.yo(CAQ.ok + (CAQ.ok > 1 ? ' bonnes réponses' : ' bonne réponse') + ' sur ' + CAQ.list.length + '. ' + (CAQ.ok >= 8 ? 'Tu sais lâcher une belle main quand il le faut, et la jouer quand elle est devant.' : 'Relis les chapitres 23 et 38 : une grosse main avant le flop peut devenir une main moyenne. Regarde sa range, son profil et l’ICM, pas seulement tes deux cartes.')) + '<button class="btn gold block" data-cax="again">Nouvelle série</button><a class="btn block" href="#lecon-23">Chapitre 23 : les paires et les as forts</a></div>');
    var q = CAQ.list[CAQ.i];
    var out = head + '<div class="small muted">Coup ' + (CAQ.i + 1) + ' sur ' + CAQ.list.length + ' · ' + CAQ.ok + ' bonne' + (CAQ.ok > 1 ? 's' : '') + ' réponse' + (CAQ.ok > 1 ? 's' : '') + '</div>' +
      '<div class="card stack"><div>' + q.sit + '</div><div class="small muted">Le tableau :</div><div class="pq-hand">' + cards(q.board) + '</div><div class="small muted">Ta main :</div><div class="pq-hand">' + cards(q.h) + '</div></div>';
    if (CAQ.ans === null) out += '<div class="stack">' + q.opts.map(function (o) { return '<button class="btn block" data-cax="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    else { var lab = q.opts.filter(function (o) { return o[0] === q.a; })[0][1]; out += '<div class="pq-res ' + (CAQ.ans === q.a ? 'ok' : 'ko') + '">' + (CAQ.ans === q.a ? 'Oui' : 'Non') + ' : ' + lab.charAt(0).toLowerCase() + lab.slice(1) + '.</div>' + ui.yo(q.why) + '<button class="btn gold block" data-cax="next">' + (CAQ.i + 1 >= CAQ.list.length ? 'Voir mon score' : 'Coup suivant') + '</button>'; }
    return ui.shell('entrainer', out + '</div>');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cax]') : null; if (!t) return;
    var a = t.getAttribute('data-cax');
    if (a === 'again') CAQ = null; else if (!CAQ) return; else if (a === 'next') { CAQ.i++; CAQ.ans = null; } else if (CAQ.ans === null) { CAQ.ans = a; if (a === CAQ.list[CAQ.i].a) CAQ.ok++; }
    window.PA_UI.render(); window.scrollTo(0, 0);
  });
  window.PA_CHOIX = { view: view, viewCbet: viewCbet, viewMiseCheck: viewMiseCheck, viewBvb: viewBvb, viewBarrel: viewBarrel, viewQuiPaie: viewQuiPaie, viewContinuer: viewContinuer, viewCourtOpen: function () { return viewCourt('open'); }, viewCourtFace: function () { return viewCourt('face'); }, decide: decide, makeQ: makeQ, reset: function () { Q = null; CQ = null; MQ = null; BV = null; CQ2 = {}; BQ = null; PQ = null; CAQ = null; } };
})();
