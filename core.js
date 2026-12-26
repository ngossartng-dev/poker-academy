/* Poker Academy v2.0 — cœur : données, ranges, stockage, moteur de questions */
(function () {
  'use strict';
  // appli PC : la fenêtre « Ma range » à part ne fait que la range (pas de synchronisation, pas de bandeaux, pas de navigation)
  try { window.PA_RANGEWIN = (location.hash || '').indexOf('#rangewin') === 0; } catch (e) { window.PA_RANGEWIN = false; }
  var D = window.PA_DATA;
  var RANKS = 'AKQJT98765432';
  var POS = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
  var POS_LABEL = { 'UTG': 'UTG', 'UTG+1': 'UTG+1', 'MP': 'UTG+2 (MP)', 'LJ': 'LJ', 'HJ': 'HJ', 'CO': 'CO', 'BTN': 'Bouton', 'SB': 'SB', 'BB': 'BB' };
  var PUSH_DEPTHS = [15, 12, 10, 8, 5, 3];
  var PROFILES = {
    nit: { id: 'nit', name: 'Très serré', short: 'Nit', vpip: '~10-13 %', desc: 'Prudent, peu de bluffs. Ranges « tight » du livre.' },
    tag: { id: 'tag', name: 'Serré-agressif', short: 'TAG', vpip: '~16-20 %', desc: 'Le standard des livres en tournoi, pour comparer.' },
    equilibre: { id: 'equilibre', name: 'Équilibré', short: 'Équilibré', vpip: '~20-24 %', desc: 'Plus de vols et de défenses.' },
    lag: { id: 'lag', name: 'Large-agressif', short: 'LAG', vpip: '~26-32 %', desc: 'Met la pression, demande de l’expérience.' },
    perso: { id: 'perso', name: 'Range du club (Lionel)', short: 'Club', vpip: '~22 %', desc: 'La range standard, fournie par Lionel (Yo). Elle ne change que si tu modifies toi-même des cases, après le test de profil.', reco: true }
  };
  var BASE_PROFILES = ['nit', 'tag', 'equilibre', 'lag'];

  function allHands() {
    var out = [];
    for (var i = 0; i < 13; i++) for (var j = 0; j < 13; j++) {
      if (i === j) out.push(RANKS[i] + RANKS[j]);
      else if (i < j) out.push(RANKS[i] + RANKS[j] + 's');
      else out.push(RANKS[j] + RANKS[i] + 'o');
    }
    return out;
  }
  var HANDS = allHands();
  function combos(h) { return h.length === 2 ? 6 : (h[2] === 's' ? 4 : 12); }
  function pct(list) { var n = 0; list.forEach(function (h) { n += combos(h); }); return Math.round(n / 1326 * 1000) / 10; }
  function toSet(list) { var s = {}; (list || []).forEach(function (h) { s[h] = true; }); return s; }
  var ORDER_IDX = {}; D.order.forEach(function (h, i) { ORDER_IDX[h] = i; });

  /* ---------- Stockage ---------- */
  var KEY = 'pa2';
  var mem = null;
  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { mem = null; }
    if (!mem || !mem.players) mem = { players: {}, current: null, v: 2 };
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  // appli PC : « Ma range » peut s'ouvrir dans une fenêtre à part, qui partage les mêmes données.
  // La fenêtre Ma range relit tout ; la fenêtre principale ne reprend que la range (Perso, profil), pour ne rien perdre en cours de route.
  if (window.addEventListener) window.addEventListener('storage', function (e) {
    if (e.key !== KEY || !e.newValue) return;
    if (window.PA_RANGEWIN) mem = null;
    else {
      try {
        var n = JSON.parse(e.newValue), m = load();
        Object.keys(n.players || {}).forEach(function (id) { var a = m.players[id], b = n.players[id]; if (a && b) { a.perso = b.perso; a.persoBase = b.persoBase; a.persoFrom = b.persoFrom; a.profile = b.profile; } });
      } catch (x) {}
    }
    if (window.PA_UI && window.PA_UI.onStorage) window.PA_UI.onStorage();
  });
  var CH_RENUM = {1:1,2:2,3:3,4:4,5:5,6:7,7:8,8:10,9:13,10:16,11:17,12:19,13:20,14:21,15:25,16:28,17:31,18:32,19:33,20:35,21:36,22:37,23:38,24:41,25:43,26:44,27:45,28:46,29:47,30:48,31:49,32:50,33:23,34:9,35:29,36:42,37:6,38:24,39:11,40:14,41:15,42:18,43:26,44:22,45:12,46:27,47:30,48:39,49:40,50:34};
  function renumCh(p) {
    ['lessons', 'podPos', 'podDone', 'podSec'].forEach(function (f) { var o = p[f]; if (!o) return; var n = {}; Object.keys(o).forEach(function (k) { n[CH_RENUM[k] || k] = o[k]; }); p[f] = n; });
    var walk = function (x) {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) { x.forEach(walk); return; }
      if (typeof x.ch === 'number' && CH_RENUM[x.ch]) x.ch = CH_RENUM[x.ch];
      if (Array.isArray(x.ch)) x.ch = x.ch.map(function (c) { return CH_RENUM[c] || c; });
      if (typeof x.label === 'string') x.label = x.label.replace(/(Leçon |chapitre )(\d+)/g, function (m, w, n) { return w + (CH_RENUM[n] || n); });
      Object.keys(x).forEach(function (k) { if (k !== 'ch' && typeof x[k] === 'object') walk(x[k]); });
    };
    if (p.week) walk(p.week);
  }
  function player() {
    var s = load(), p = s.current ? s.players[s.current] : null;
    // la range standard est celle du club : un joueur resté sur un profil de comparaison (TAG, LAG…) passe sur la range du club, une seule fois
    // les chapitres ont été renumérotés dans l'ordre de lecture (v2.46) : on suit la progression du joueur une seule fois
    if (p && p.chNum !== 2) { renumCh(p); p.chNum = 2; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
    if (p && !p.migClub) { p.migClub = 1; if (p.profile !== 'perso') { p.profile = 'perso'; if (!p.perso || !Object.keys(p.perso).length) { p.perso = {}; p.persoBase = 'club'; } } try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
    return p;
  }
  function newPlayer(pseudo, age) {
    var s = load(); var id = 'p' + Date.now();
    s.players[id] = { id: id, pseudo: pseudo, age: age, profile: null, created: Date.now(), perso: {}, notions: {}, srs: {}, sessions: [], consult: 0, settings: { text: 1, chrono: false, vibrate: true }, testDone: false, last: null };
    s.players[id].chNum = 2; s.current = id; save(); return s.players[id];
  }
  function wipeAll() { try { localStorage.removeItem(KEY); } catch (e) {} mem = null; }
  function wipeTraining(p) { p.notions = {}; p.srs = {}; p.sessions = []; p.consult = 0; p.last = null; save(); }

  /* ---------- Ranges ---------- */
  /* ---------- Range du club (Lionel) : base du profil Perso ----------
     Photo du 11/11/2026 : range « MP » d'une table à 6 (la 1re place à parler), à 40 BB et plus. C'est une range 6-max :
     on ne l'adapte pas aux tables à 9 ou 10, les places d'avant (UTG, UTG+1, MP) jouent la même range.
     Puis chaque place suivante (HJ, CO, bouton) descend d'un cran par ligne ; la petite blinde ouvre comme le bouton. */
  var CLUB_STEP = { UTG: 0, 'UTG+1': 0, MP: 0, LJ: 0, HJ: 1, CO: 2, BTN: 3, SB: 3 }, CLUB_MAX = 6,
    // de 20 à 40 BB : chaque place joue un cran plus serré (les premières places un cran sous la range de la photo)
    CLUB_MID_STEP = { UTG: -1, 'UTG+1': -1, MP: -1, LJ: -1, HJ: 0, CO: 1, BTN: 2, SB: 2 }, RK = 'AKQJT98765432';
  // [carte haute, kicker le plus bas au départ, cran où la ligne apparaît, kicker le plus bas possible]
  // ligne des 10 assortis : jusqu’à 105s au bouton et en petite blinde (correction de Lionel, 26/11/2026)
  var CLUB_S = [['A', '2', 0, '2'], ['K', '8', 0, '2'], ['Q', '8', 0, '2'], ['J', '8', 0, '4'], ['T', '8', 0, '5'], ['9', '8', 0, '5'], ['8', '7', 0, '4'], ['7', '6', 1, '4'], ['6', '5', 2, '3'], ['5', '4', 3, '2'], ['4', '3', 4, '3']];
  var CLUB_O = [['A', '9', 0, '2'], ['K', 'T', 0, '7'], ['Q', 'J', 0, '8'], ['J', 'T', 1, '8'], ['T', '9', 2, '8'], ['9', '8', 3, '7'], ['8', '7', 4, '7'], ['7', '6', 5, '6']];
  function clubOpen(st) {
    st = Math.max(-1, Math.min(CLUB_MAX, st)); var out = [], i;
    for (i = 0; i < 13; i++) out.push(RK[i] + RK[i]);
    function rows(T, suf) { T.forEach(function (r) { if (r[2] > 0 && st < r[2]) return; var hi = RK.indexOf(r[0]), lo = Math.min(RK.indexOf(r[1]) + (st - r[2]), RK.indexOf(r[3])); for (var k = hi + 1; k <= lo; k++) out.push(r[0] + RK[k] + suf); }); }
    rows(CLUB_S, 's'); rows(CLUB_O, 'o');
    return out;
  }
  // groupe d'ouverture des grilles calculées : UTG à LJ ouvrent la même range au club
  function preGroup(pos) { return ['UTG', 'UTG+1', 'MP', 'LJ'].indexOf(pos) >= 0 ? 'UTG' : pos; }
  // tapis effectif de 40 à 70 BB : grille calculée à 40 BB ; au-delà, celle à 100 BB
  function preDepth(s) { return s.eff && s.eff < 70 ? 40 : 100; }
  // réponse au 3-bet calculée : ouvreur (pos) et auteur du 3-bet (opener) connus, sinon la situation type (scen)
  function preV3Key(s) {
    var O, Dd;
    if (s.pos && s.opener && s.scen !== 'bvb') { O = preGroup(s.pos); Dd = s.opener === 'BB' ? 'BB' : (s.opener === 'SB' ? 'SB' : 'BTN'); }
    else { var m = { ip: ['BTN', 'SB'], oop: ['CO', 'BTN'], early: ['UTG', 'BTN'] }[s.scen || 'ip']; if (!m) return null; O = m[0]; Dd = m[1]; }
    if (O === 'BTN' && Dd === 'BTN') return null;
    return O + '|' + Dd + '|' + preDepth(s);
  }
  // plan par main pour l'affichage (grilles et fiches) : null hors du profil du club ou sans grille calculée
  function clubPlan(profileId, s) {
    var CP = window.PA_CLUBPRE; if (!CP || !isClub(profileId)) return null;
    if (s.type === 'def' && s.pos !== 'BB') { var dp = ['UTG+1', 'MP', 'LJ'].indexOf(s.pos) >= 0 ? 'MP' : s.pos; return CP.def[dp + '|' + preGroup(s.opener) + '|' + preDepth(s)] || null; }
    if (s.type === 'vs3bet') { var k = preV3Key(s); return k ? CP.v3[k] || null : null; }
    return null;
  }
  // face à un 3-bet : orange = 4-bet ou tapis, vert = payer, le reste se couche (TT en orange, 99 en vert : variante la plus courante)
  var CLUB_4B = ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AKo'], CLUB_CALL = ['99', 'AJs', 'ATs', 'KQs', 'KJs', 'KTs', 'QJs', 'QTs', 'JTs', 'AQo'];
  (function () {
    var t = D.profiles.tag, deep = {}, mid = {}; Object.keys(CLUB_STEP).forEach(function (pos) { deep[pos] = clubOpen(CLUB_STEP[pos]); mid[pos] = clubOpen(CLUB_MID_STEP[pos]); });
    var v = { call: CLUB_CALL, fourbet: CLUB_4B };
    // défense pensée pour une table à 6 : face à UTG, UTG+1 ou MP (qui ouvrent la même range que le LJ), on défend comme face au LJ
    var EARLY = ['UTG', 'UTG+1', 'MP'], bbd = {}, vso = {};
    Object.keys(t.bb.deep).forEach(function (o) { bbd[o] = EARLY.indexOf(o) >= 0 ? t.bb.deep.LJ : t.bb.deep[o]; });
    // corrections de Lionel (26/11/2026) : face au bouton, 98o et 87o, puis Q7o, J7o, T7o et 97o, et les assorties de 43s à J3s se défendent aussi
    bbd.BTN = { raise: t.bb.deep.BTN.raise, call: t.bb.deep.BTN.call.concat(['98o', '87o', 'Q7o', 'J7o', 'T7o', '97o', '43s', '53s', '63s', '73s', '83s', '93s', 'T3s', 'J3s'].filter(function (h) { return t.bb.deep.BTN.call.indexOf(h) < 0; })) };
    // et face à la petite blinde aussi (26/11/2026) : T9o, 98o et 87o se défendent
    bbd.SB = { raise: t.bb.deep.SB.raise, call: t.bb.deep.SB.call.concat(['T9o', '98o', '87o'].filter(function (h) { return t.bb.deep.SB.call.indexOf(h) < 0 && t.bb.deep.SB.raise.indexOf(h) < 0; })) };
    Object.keys(t.vsOpen.deep).forEach(function (pos) {
      var row = t.vsOpen.deep[pos], late = ['HJ', 'CO', 'BTN', 'SB'].indexOf(pos) >= 0; vso[pos] = {};
      Object.keys(row).forEach(function (o) { vso[pos][o] = late && EARLY.indexOf(o) >= 0 && row.LJ ? row.LJ : row[o]; });
    });
    // défense hors grosse blinde : grilles calculées à partir des ouvertures de Lionel (clubpre.js, 05/12/2026), à 100 BB et à 40 BB
    var CP = window.PA_CLUBPRE, vso40 = {};
    if (CP) ['UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB'].forEach(function (pos) {
      var pi = POS.indexOf(pos), dp = ['UTG+1', 'MP', 'LJ'].indexOf(pos) >= 0 ? 'MP' : pos;
      POS.slice(0, pi).forEach(function (o) {
        var og = preGroup(o); if (dp === 'MP' && og !== 'UTG') return;
        [[100, vso], [40, vso40]].forEach(function (x) {
          var g = CP.def[dp + '|' + og + '|' + x[0]]; if (!g) return;
          var c = [], r = []; Object.keys(g).forEach(function (h) { (g[h] === 'c' ? c : r).push(h); });
          x[1][pos] = x[1][pos] || {}; x[1][pos][o] = { raise: r, call: c };
        });
      });
    });
    D.profiles.club = { open: { deep: deep, mid: mid }, bb: { deep: bbd }, vsOpen: { deep: vso, d40: vso40 }, mid3b: t.mid3b, vs3bet: { ip: v, oop: v, early: v, bvb: t.vs3bet.bvb } };
  })();
  // la base du profil Perso : la range du club, sauf pour un profil Perso créé avant (il reste sur TAG tant qu'on ne le refait pas)
  function persoBase() { var p = player(); if (!p) return 'club'; if (p.persoBase) return p.persoBase === 'club' ? 'club' : 'tag'; return (p.perso && Object.keys(p.perso).length) || p.persoFrom ? 'tag' : 'club'; }
  // règle du club : sous 40 BB, pas de call ni de petit 3-bet (blindes, cold call, squeeze, isolement) : tapis ou se coucher
  function isClub(id) { return id === 'club' || (id === 'perso' && persoBase() === 'club'); }
  function prof(id) { return D.profiles[id === 'perso' ? persoBase() : id]; }
  function depthKey(bb) { return bb >= 40 ? 'deep' : (bb >= 20 ? 'mid' : 'push'); } // cours de Yo : 40 BB et plus = les ranges du cours
  function nearestPush(bb) { var best = 15; PUSH_DEPTHS.forEach(function (d) { if (Math.abs(d - bb) < Math.abs(best - bb)) best = d; }); return best; }
  // situation : {type:'open'|'def'|'vs3bet'|'push'|'callshove', pos, opener, bb, scen}
  /* Petite blinde qui ouvre, grosse blinde qui sur-relance (blinde contre blinde).
     La BB 3-bet large contre la SB : on défend plus large qu'au CO face au bouton, mais hors de position, donc on paie surtout
     les mains qui jouent bien après le flop. Chaque liste est ensuite croisée avec l'ouverture SB du profil. */
  function expand(spec) {
    var out = [], R = 'AKQJT98765432';
    spec.split(',').forEach(function (t) {
      t = t.trim(); if (!t) return;
      var m = t.match(/^([AKQJT2-9])([AKQJT2-9])([so]?)(\+|-([AKQJT2-9])([AKQJT2-9])[so]?)?$/); if (!m) return;
      var a = m[1], b = m[2], k = m[3];
      if (a === b) { // paires
        if (m[4] === '+') { for (var i = R.indexOf(a); i >= 0; i--) out.push(R[i] + R[i]); }
        else if (m[5]) { for (var j = R.indexOf(a); j <= R.indexOf(m[5]); j++) out.push(R[j] + R[j]); }
        else out.push(a + b);
      } else {
        if (m[4] === '+') { for (var x = R.indexOf(b); x > R.indexOf(a); x--) out.push(a + R[x] + k); }
        else if (m[6]) { for (var y = R.indexOf(b); y <= R.indexOf(m[6]); y++) out.push(a + R[y] + k); }
        else out.push(a + b + k);
      }
    });
    return out;
  }
  var BVB = {
    nit: { fourbet: 'QQ+,AKs,AKo', call: 'JJ-99,AQs,AJs,KQs,AQo' },
    tag: { fourbet: 'QQ+,AKs,AKo,A5s,A4s', call: 'JJ-66,AQs-ATs,KQs-KJs,QJs,JTs,T9s,98s,AQo-AJo,KQo' },
    equilibre: { fourbet: 'QQ+,AKs,AKo,AQs,A5s,A4s,K9s', call: 'JJ-55,AJs-A8s,KQs-KTs,QJs-QTs,JTs-J9s,T9s,98s,87s,AQo-ATo,KQo-KJo' },
    lag: { fourbet: 'JJ+,AKs,AKo,AQs,A5s-A3s,K9s,K8s,Q9s', call: 'TT-44,AJs-A6s,KQs-KTs,QJs-QTs,JTs-J9s,T9s-T8s,98s,87s,76s,65s,AQo-ATo,KQo-KJo,QJo' }
  };
  function bvbChart(profileId, P) {
    var key = Object.keys(D.profiles).filter(function (k) { return D.profiles[k] === P; })[0] || profileId;
    var t = BVB[key] || BVB.tag, open = toSet(P.open.deep.SB || []);
    return { fourbet: expand(t.fourbet).filter(function (h) { return open[h]; }), call: expand(t.call).filter(function (h) { return open[h]; }) };
  }
  /* ---------- La bulle (et les paliers de paiement) ----------
     s.bubble = 'gros' | 'moyen' | 'court' : ton tapis par rapport aux autres à l'approche des places payées.
     Moyen tapis : c'est lui qui subit le plus l'ICM (bubble factor 1,5 à 2) → il resserre surtout ses payes et ses ouvertures
     de début de table, et jette les mains « spéculatives » (petites paires, assorties, as faibles) qui gagnent peu et perdent gros.
     Gros tapis : il met la pression → il ouvre et sur-relance plus large en fin de table, paie à peine moins.
     Petit tapis : il joue tapis ou fold, pousse encore et paie un peu moins large. */
  var LADDER = ['nit', 'tag', 'equilibre', 'lag'];
  var SPEC = toSet(expand('22-66,A2s-A9s,K2s-K9s,Q2s-Q9s,J2s-J9s,T2s-T8s,92s-98s,82s-87s,72s-76s,62s-65s,52s-54s,42s-43s,32s,A2o-A9o,K2o-KTo,Q2o-QTo,J2o-JTo,T2o-T9o,92o-98o,82o-87o,72o-76o,62o-65o,52o-54o,42o-43o,32o'));
  var SMALLP = toSet(['22', '33', '44', '55']);
  var VALUE3 = toSet(expand('JJ+,AKs,AKo,AQs')), VALUE3D = toSet(expand('99+,AKs,AKo,AQs,AQo,AJs,KQs'));
  function baseProfile(profileId) {
    if (LADDER.indexOf(profileId) >= 0) return profileId;
    var p = player(); return (p && p.persoFrom && LADDER.indexOf(p.persoFrom.base) >= 0) ? p.persoFrom.base : 'tag';
  }
  function step(profileId, d) { var i = LADDER.indexOf(baseProfile(profileId)); return LADDER[Math.max(0, Math.min(3, i + d))]; }
  function keepTop(list, frac) { var L = list.slice().sort(function (a, b) { return ORDER_IDX[a] - ORDER_IDX[b]; }); return toSet(L.slice(0, Math.max(1, Math.round(L.length * frac)))); }
  function bubbleChart(profileId, s, base) {
    var k = s.bubble, out = {}, h, s0 = {}; for (h in base) out[h] = base[h];
    for (var key in s) if (key !== 'bubble') s0[key] = s[key];
    var early = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ'].indexOf(s.pos) >= 0, late = ['CO', 'BTN', 'SB'].indexOf(s.pos) >= 0;
    if (s.type === 'open' && depthKey(s.bb) !== 'push') {
      if (k === 'moyen') {
        if (early || s.pos === 'CO') { var t = chart(step(profileId, -1), s0); HANDS.forEach(function (x) { if (out[x] !== 'fold' && t[x] === 'fold') out[x] = 'fold'; }); }
        HANDS.forEach(function (x) { if (out[x] !== 'fold' && SPEC[x] && early && !/^(77|88|99|A[TJQK]s|K[QJT]s|QJs)$/.test(x)) out[x] = 'fold'; });
        if (s.pos === 'BTN' || s.pos === 'SB') HANDS.forEach(function (x) { if (out[x] !== 'fold' && /o$/.test(x) && SPEC[x] && !/^A[5-9]o$/.test(x)) out[x] = 'fold'; });
        HANDS.forEach(function (x) { if (SMALLP[x] && out[x] !== 'fold') out[x] = 'fold'; }); // tapis moyen près d'un palier : 2-2 à 5-5 se jettent
      } else if (k === 'gros' && late) { var w = chart(step(profileId, 1), s0); HANDS.forEach(function (x) { if (out[x] === 'fold' && w[x] !== 'fold') out[x] = w[x]; }); }
    } else if (s.type === 'def') {
      if (k === 'moyen') {
        var t2 = chart(step(profileId, -1), s0);
        HANDS.forEach(function (x) {
          if (out[x] === 'call' && (t2[x] === 'fold' || SPEC[x])) out[x] = 'fold';
          if ((out[x] === 'raise' || out[x] === 'allin') && !VALUE3D[x]) out[x] = 'fold'; // fini les 3-bets de bluff : on garde les sur-relances de valeur
        });
      } else if (k === 'court') {
        HANDS.forEach(function (x) { if (out[x] === 'call') out[x] = VALUE3[x] || /^(TT|99|AQo|AJs|KQs)$/.test(x) ? 'allin' : 'fold'; else if (out[x] === 'raise') out[x] = 'allin'; });
      } else if (k === 'gros' && late) {
        HANDS.forEach(function (x) { if (out[x] === 'call' && SPEC[x] && /o$/.test(x)) out[x] = 'fold'; });
      }
    } else if (s.type === 'callshove') {
      var calls = HANDS.filter(function (x) { return out[x] === 'call'; }), keep = keepTop(calls, k === 'moyen' ? 0.55 : k === 'gros' ? 0.85 : 0.75);
      calls.forEach(function (x) { if (!keep[x] || SMALLP[x]) out[x] = 'fold'; }); // près d'un palier, on ne paie pas un tapis avec 2-2 à 5-5 (prime de risque)
    } else if (s.type === 'vs3bet') {
      if (k === 'moyen') HANDS.forEach(function (x) { if (out[x] === 'fourbet' && !/^(AA|KK|QQ|AKs|AKo)$/.test(x)) out[x] = /^(JJ|TT|AQs)$/.test(x) ? 'call' : 'fold'; else if (out[x] === 'call' && !/^(JJ|TT|99|AQs|AJs|KQs|AQo)$/.test(x)) out[x] = 'fold'; });
      else if (k === 'court') HANDS.forEach(function (x) { if (out[x] === 'fourbet') out[x] = 'allin'; else if (out[x] === 'call') out[x] = /^(JJ|TT|AQs|AQo)$/.test(x) ? 'allin' : 'fold'; });
    }
    return out;
  }

  /* ---------- Isoler un limper, squeezer (chapitres 8 et 14) ----------
     Un seul limper devant toi (iso) ; une ouverture puis un payeur devant toi (squeeze). Les mains dépendent de TA position :
     plus il reste de joueurs derrière toi et moins tu as la position, plus tu serres. Groupes : early (UTG+1 à LJ), HJ, CO, BTN, SB, BB.
     raise = isoler / squeezer, call = sur-limper (compléter en SB, checker en BB) / payer, allin = iso-tapis ou squeeze à tapis (tapis courts). */
  var ISO = {
    nit: { early: ['99+,AQs+,AKo', '77-22'], HJ: ['88+,AJs+,KQs,AQo+', '66-22'], CO: ['66+,ATs+,KJs+,AJo+,KQo', '55-22,JTs,T9s'], BTN: ['44+,A7s+,KTs+,QTs+,JTs,ATo+,KJo+', '33-22,98s,87s'],
      SB: ['77+,ATs+,KJs+,AJo+,KQo', '66-22,A9s-A2s,KTs-K9s,QTs,JTs,T9s,98s'], BB: ['99+,AJs+,KQs,AQo+', ''] },
    tag: { early: ['88+,AJs+,KQs,AQo+', '77-22,JTs,T9s'], HJ: ['77+,ATs+,KJs+,QJs,AJo+,KQo', '66-22,A5s-A2s,JTs,T9s,98s'], CO: ['55+,A9s+,KTs+,QJs,ATo+,KQo', '44-22,A8s-A2s,QTs,JTs,T9s,98s,87s,76s'],
      BTN: ['22+,A2s+,K8s+,Q9s+,J9s+,T9s,98s,A8o+,KTo+,QJo', '87s,76s,65s,54s'], SB: ['66+,A9s+,KTs+,QJs,ATo+,KQo', '55-22,A8s-A2s,K9s-K6s,Q9s,J9s,T9s,98s,87s,76s,65s,KJo-KTo,QJo,JTo'], BB: ['88+,ATs+,KJs+,AJo+,KQo', ''] },
    equilibre: { early: ['77+,ATs+,KJs+,AJo+,KQo', '66-22,JTs,T9s,98s'], HJ: ['66+,A9s+,KTs+,QTs+,JTs,ATo+,KJo+', '55-22,A5s-A2s,T9s,98s,87s'], CO: ['44+,A7s+,K9s+,Q9s+,J9s+,T9s,A9o+,KJo+,QJo', '33-22,A6s-A2s,87s,76s,65s'],
      BTN: ['22+,A2s+,K6s+,Q8s+,J8s+,T8s+,98s,87s,A7o+,K9o+,QTo+,JTo', '76s,65s,54s'], SB: ['55+,A8s+,K9s+,QTs+,JTs,A9o+,KJo+', '44-22,A7s-A2s,K8s-K5s,Q9s-Q8s,J9s,T9s,98s,87s,76s,65s,KTo,QJo-QTo,JTo'], BB: ['77+,A9s+,KTs+,QJs,ATo+,KJo+,A5s-A2s', ''] },
    lag: { early: ['66+,A9s+,KTs+,QJs,ATo+,KQo', '55-22,T9s,98s,87s,76s'], HJ: ['55+,A8s+,K9s+,Q9s+,J9s+,T9s,ATo+,KJo+,QJo', '44-22,A7s-A2s,87s,76s,65s'], CO: ['33+,A2s+,K8s+,Q9s+,J9s+,T9s,98s,A8o+,KTo+,QTo+,JTo', '22,87s,76s,65s,54s'],
      BTN: ['22+,A2s+,K4s+,Q6s+,J7s+,T7s+,97s+,86s+,76s,65s,A4o+,K8o+,Q9o+,J9o+,T9o', '54s,43s'], SB: ['44+,A7s+,K9s+,Q9s+,J9s+,T9s,A9o+,KTo+,QJo', '33-22,A6s-A2s,K8s-K2s,Q8s-Q6s,J8s,T8s,97s,87s,76s,65s,54s,K9o,QTo,JTo,T9o'], BB: ['66+,A8s+,KTs+,QTs+,JTs,ATo+,KJo+,A5s-A2s,K9s', ''] }
  };
  // iso-tapis entre 12 et 20 BB (chapitre 8) : on pousse directement sur le limper
  var ISO_SHOVE = { early: '88+,AJs+,AQo+,KQs', HJ: '77+,ATs+,AJo+,KQs', CO: '66+,A9s+,A9o+,KQs,KQo', BTN: '44+,A7s+,A8o+,KJs+,KQo,QJs', SB: '55+,A8s+,A9o+,KJs+,KQo', BB: '77+,ATs+,ATo+,KQs,KQo' };
  var SQZ = {
    nit: { mid: ['QQ+,AKs,AKo', 'JJ-99,AQs'], CO: ['QQ+,AKs,AKo', 'JJ-66,AQs,AJs,KQs'], BTN: ['JJ+,AKs,AKo,AQs', 'TT-22,AJs-ATs,KQs-KJs,QJs,JTs,T9s'], SB: ['QQ+,AKs,AKo', ''],
      BB: ['JJ+,AKs,AKo,AQs', 'TT-22,AJs-A2s,KQs-KTs,QJs-QTs,JTs,T9s,98s,87s,AQo-AJo,KQo'] },
    tag: { mid: ['QQ+,AKs,AKo', 'JJ-77,AQs,AJs,KQs'], CO: ['JJ+,AKs,AKo,AQs,A5s', 'TT-55,AJs-ATs,KQs-KJs,QJs,JTs'], BTN: ['TT+,AQs+,AKo,AQo,A5s-A4s,K9s', '99-22,AJs-A9s,KJs-KTs,QJs-QTs,JTs,T9s,98s,87s,76s,KQs'],
      SB: ['JJ+,AQs+,AKo,A5s', ''], BB: ['TT+,AQs+,AKo,A5s-A2s,K9s', '99-22,AJs-A6s,KQs-K8s,QJs-Q9s,JTs-J9s,T9s-T8s,98s,97s,87s,76s,65s,54s,AQo-ATo,KQo-KJo,QJo'] },
    equilibre: { mid: ['QQ+,AKs,AKo,AQs', 'JJ-77,AJs,KQs,QJs'], CO: ['JJ+,AQs+,AKo,AQo,A5s-A4s', 'TT-44,AJs-ATs,KQs-KTs,QJs,JTs,T9s'], BTN: ['TT+,AJs+,AQo+,KQs,A5s-A3s,K9s,Q9s', '99-22,ATs-A8s,KJs-KTs,QJs-QTs,JTs,T9s,98s,87s,76s'],
      SB: ['JJ+,AQs+,AKo,A5s-A4s', ''], BB: ['TT+,AJs+,KQs,AQo+,A5s-A2s,K9s', '99-22,ATs-A6s,KJs-K8s,QJs-Q9s,JTs-J9s,T9s-T8s,98s,97s,87s,76s,65s,54s,AJo-ATo,KQo-KJo,QJo'] },
    lag: { mid: ['JJ+,AQs+,AKo,A5s', 'TT-66,AJs,KQs,QJs,JTs'], CO: ['TT+,AQs+,AKo,AQo,A5s-A3s,K9s', '99-44,AJs-ATs,KJs-KTs,QJs,JTs,T9s,98s'], BTN: ['99+,AJs+,AQo+,KQs,A5s-A2s,K9s-K8s,Q9s,J9s,T8s,97s,86s', '88-22,ATs-A6s,KJs-KTs,QJs-QTs,JTs,T9s,98s,87s,76s,65s'],
      SB: ['TT+,AJs+,AQo+,KQs,A5s-A3s,K9s', ''], BB: ['TT+,AJs+,AQo+,KQs,A9s-A7s,A5s-A2s,K9s,Q9s', '99-22,A6s,KJs-K7s,QJs-Q8s,JTs-J8s,T9s-T8s,98s,97s,87s,86s,76s,65s,54s,AJo-ATo,KQo-KJo,QJo,JTo'] }
  };
  // squeeze à tapis de 20 à 30 BB (chapitre 14)
  var SQZ_SHOVE = { nit: 'TT+,AQs+,AKo', tag: '99+,AJs+,AQo+,KQs', equilibre: '99+,AJs+,AQo+,KQs,A5s-A4s', lag: '88+,ATs+,AJo+,KQs,A5s-A3s' };
  function isoGroup(pos) { return ['UTG', 'UTG+1', 'MP', 'LJ'].indexOf(pos) >= 0 ? 'early' : pos; }
  function sqzGroup(pos) { return ['UTG+1', 'MP', 'LJ', 'HJ'].indexOf(pos) >= 0 ? 'mid' : pos; }
  function isoChart(profileId, s, out) {
    var b = baseProfile(profileId), g = isoGroup(s.pos), t = (ISO[b] || ISO.tag)[g] || ISO.tag.CO;
    if (s.pos === 'BB') HANDS.forEach(function (h) { out[h] = 'call'; }); // en grosse blinde, on checke gratuitement
    if (s.bb <= (isClub(profileId) ? 40 : 20)) {
      var sh = toSet(expand(ISO_SHOVE[g] || ISO_SHOVE.CO));
      if (b === 'nit') sh = keepTop(Object.keys(sh), 0.75); else if (b === 'lag') expand(g === 'BTN' ? '33,A6s,A7o,KTs,QTs' : 'A8o,KJo,QJs').forEach(function (h) { sh[h] = true; });
      HANDS.forEach(function (h) { if (sh[h]) out[h] = 'allin'; });
      return out;
    }
    expand(t[1]).forEach(function (h) { out[h] = 'call'; });
    expand(t[0]).forEach(function (h) { out[h] = 'raise'; });
    return out;
  }
  function sqzChart(profileId, s, out) {
    var b = baseProfile(profileId), t = (SQZ[b] || SQZ.tag)[sqzGroup(s.pos)] || SQZ.tag.CO;
    if (s.bb <= (isClub(profileId) ? 40 : 30)) { expand(SQZ_SHOVE[b] || SQZ_SHOVE.tag).forEach(function (h) { out[h] = 'allin'; }); return out; }
    expand(t[1]).forEach(function (h) { out[h] = 'call'; });
    expand(t[0]).forEach(function (h) { out[h] = 'raise'; });
    return out;
  }
  /* ---------- Défendre ma grosse blinde : selon l'ouvreur (profil, taille de relance) et sous 20 BB ---------- */
  // c : largeur des payes, r : largeur des 3-bets, par rapport à la range de base (ouvreur standard, relance à 2,5 BB)
  var VS_PROF = { serre: { name: 'Serré', c: 0.72, r: 0.6 }, std: { name: 'Standard', c: 1, r: 1 }, large: { name: 'Large', c: 1.2, r: 1.25 }, mani: { name: 'Maniaque', c: 1.3, r: 1.5 } };
  var VS_SIZE = { 2: 1.15, 2.5: 1, 3: 0.8 };
  // moins de 20 BB : tapis par-dessus l'ouverture (resteal), selon la place de l'ouvreur
  var RESTEAL = { early: '99+,AQs+,AKo', mid: '77+,AJs+,AQo+,KQs', CO: '55+,A9s+,AJo+,KJs+,KQo,A5s-A4s', BTN: '33+,A7s+,ATo+,KTs+,KJo+,QJs,JTs,A5s-A2s', SB: '22+,A2s+,A8o+,K9s+,KJo+,QTs+,JTs,T9s' };
  var RANKS13 = 'AKQJT98765432';
  // ordre « défense » : la force brute, corrigée pour les mains qui se jouent bien après le flop (assorties, connectées, paires)
  // ordre « valeur » : les mains qu'on 3-bet pour être payé par moins bien
  var V3 = {}; 'AA,KK,QQ,AKs,JJ,AKo,TT,AQs,AQo,99,AJs,KQs,88,ATs,KJs,AJo,KQo,77,A9s,KTs,QJs,66,ATo,A8s,JTs,KJo,QTs,55'.split(',').forEach(function (h, i) { V3[h] = i; });
  function valScore(h) { return V3[h] !== undefined ? V3[h] : 100 + ORDER_IDX[h]; }
  function byVal(a, b) { return valScore(a) - valScore(b); }
  function defScore(h) { if (V3[h] !== undefined) return V3[h] - 200; var sc = ORDER_IDX[h], g = Math.abs(RANKS13.indexOf(h[0]) - RANKS13.indexOf(h[1])); if (h.length === 2) sc -= 30; else if (h[2] === 's') sc -= 25 + (g <= 2 ? 15 : 0); else if (g <= 1) sc -= 5; return sc; }
  function byOrder(a, b) { return ORDER_IDX[a] - ORDER_IDX[b]; }
  function byDef(a, b) { return defScore(a) - defScore(b); }
  function vsOn(s) { return s.type === 'def' && s.pos === 'BB' && ((s.vp && s.vp !== 'std' && VS_PROF[s.vp]) || (s.sz && s.sz !== 2.5 && VS_SIZE[s.sz])); }
  function noVs(s) { var o = {}, k; for (k in s) if (k !== 'vp' && k !== 'sz') o[k] = s[k]; return o; }
  function restealGroup(op) { return ['UTG', 'UTG+1', 'MP'].indexOf(op) >= 0 ? 'early' : (op === 'LJ' || op === 'HJ' ? 'mid' : op); }
  function bbVsAdjust(base, s) {
    var v = VS_PROF[s.vp] || VS_PROF.std, f = v.c * (VS_SIZE[s.sz] || 1), out = {};
    var R = HANDS.filter(function (h) { return base[h] === 'raise' || base[h] === 'allin'; }).sort(byVal), C = HANDS.filter(function (h) { return base[h] === 'call'; });
    var act = R.length ? base[R[0]] : 'raise', nR = R.length ? Math.max(1, Math.round(R.length * v.r)) : 0, keep, demoted = [];
    if (nR <= R.length) { keep = R.slice(0, nR); demoted = R.slice(nR); } else keep = R.concat(C.slice().sort(byVal).slice(0, nR - R.length));
    var ks = toSet(keep), C2 = C.concat(demoted).filter(function (h) { return !ks[h]; }).sort(byDef), nC = Math.min(Math.round(C.length * f), Math.max(C.length, 108 - keep.length)); // jamais plus de deux mains sur trois
    if (nC <= C2.length) C2 = C2.slice(0, nC); else { var cs = toSet(C2); C2 = C2.concat(HANDS.filter(function (h) { return !ks[h] && !cs[h]; }).sort(byDef).slice(0, nC - C2.length)); }
    HANDS.forEach(function (h) { out[h] = 'fold'; }); C2.forEach(function (h) { out[h] = 'call'; }); keep.forEach(function (h) { out[h] = act; });
    return out;
  }
  var BUBBLE_NAME = { gros: 'gros tapis', moyen: 'tapis moyen', court: 'petit tapis' };
  function sitKey(s) { if (s.bvb) return 'bvb|' + s.type + '|' + bvbBand(s.bb); return (s.bubble ? 'bulle-' + s.bubble + '|' : '') + [s.type, s.pos || '', s.opener || '', s.type === 'push' || s.type === 'callshove' ? nearestPush(s.bb) : (s.type === 'iso' ? (s.bb <= 20 ? 'court' : 'deep') : s.type === 'squeeze' ? (s.bb <= 30 ? 'court' : 'deep') : depthKey(s.bb)), s.scen || ''].join('|') + (s.caller ? '|' + s.caller : '') + (vsOn(s) ? (s.vp && s.vp !== 'std' ? '|vs-' + s.vp : '') + (s.sz && s.sz !== 2.5 ? '|x' + s.sz : '') : ''); }
  function shoveKey(pos, opener) { return pos + ' vs shove ' + opener; }
  /* ---------- Bataille des blindes (chapitre 51) : SB contre BB, BB ante, limp autorisé ----------
     Les mêmes grilles pour tous les profils (données www/bvb.js, calculées au solveur). */
  function bvbBand(bb) { return bb >= 30 ? 'deep' : (bb >= 15 ? 'mid' : 'push'); }
  function bvbNode(s) { return s.type === 'open' ? 'sb' : (s.type === 'iso' ? 'limp' : (s.type === 'def' ? 'raise' : 'shove')); }
  var BVB_ACT = { sb: { F: 'fold', L: 'limp', R: 'raise', A: 'allin' }, limp: { C: 'call', R: 'raise', A: 'allin' }, raise: { F: 'fold', C: 'call', R: 'raise', A: 'allin' }, shove: { F: 'fold', C: 'call' } };
  var BVB_ORD = { sb: ['fold', 'limp', 'raise', 'allin'], limp: ['call', 'raise', 'allin'], raise: ['fold', 'call', 'raise', 'allin'], shove: ['fold', 'call'] };
  function bvbMap(s) {
    var B = window.PA_BVB, band = bvbBand(s.bb), node = bvbNode(s), str = node === 'sb' ? B.sb[band] : B.bb[band][node], out = {};
    B.hands.forEach(function (h, i) { out[h] = BVB_ACT[node][str.charAt(i)]; });
    return out;
  }
  // fréquence (en %) avec laquelle le solveur joue cette action avec cette main
  function bvbFreq(s, hand, act) {
    var B = window.PA_BVB, band = bvbBand(s.bb), node = bvbNode(s), i = B.hands.indexOf(hand), k = BVB_ORD[node].indexOf(act);
    if (i < 0 || k < 0) return 0;
    var f = B.mix[band][node][i], v = f[k];
    if (node === 'raise' && band === 'deep' && act === 'raise') v += f[3]; // à 30 BB et plus, 3-bet et tapis sont regroupés
    return v || 0;
  }
  /* Tapis ou rien au bouton, range de Lionel (photo du 02/12/2026, 10 BB) : dans le profil du club, elle remplace la table théorique
     de 9 à 11 BB (« dès 11 BB ») ; plus court, on garde la table théorique, plus large, en y ajoutant toujours ces mains. */
  var CLUB_PUSH_BTN = expand('22+,A2s+,K2s+,Q4s+,J7s+,T7s+,97s+,87s,76s,65s,A2o+,K8o+,Q9o+,J9o+,T9o');
  function pushList(profileId, s) {
    var t = D.pushfold[String(nearestPush(s.bb))].push[s.pos] || [];
    var club = (profileId === 'perso' ? persoBase() : profileId) === 'club';
    if (!club || s.pos !== 'BTN' || s.bb > 11 || s.bubble) return t;
    if (s.bb >= 9) return CLUB_PUSH_BTN;
    return t.concat(CLUB_PUSH_BTN.filter(function (h) { return t.indexOf(h) < 0; }));
  }
  function chart(profileId, s) {
    // renvoie {hand: action} avec action ∈ raise, call, fold, allin, fourbet
    if (s.bvb && window.PA_BVB) return bvbMap(s);
    var P = prof(profileId), out = {}, i;
    HANDS.forEach(function (h) { out[h] = 'fold'; });
    var dk = depthKey(s.bb);
    if (s.type === 'open') {
      if (dk === 'push') { pushList(profileId, s).forEach(function (h) { out[h] = 'allin'; }); }
      else { (P.open[dk][s.pos] || []).forEach(function (h) { out[h] = 'raise'; }); }
    } else if (s.type === 'def') {
      var src;
      if (s.pos === 'BB') src = P.bb.deep[s.opener];
      else src = (P.vsOpen.deep[s.pos] || {})[s.opener];
      // profil du club : grille calculée à 40 BB entre 20 et 70 BB de tapis
      if (s.pos !== 'BB' && isClub(profileId) && P.vsOpen.d40 && (dk !== 'deep' || (s.eff && s.eff < 70)) && (P.vsOpen.d40[s.pos] || {})[s.opener]) src = P.vsOpen.d40[s.pos][s.opener];
      if (src) {
        var callL = src.call, raiseL = src.raise;
        if (dk === 'mid') {
          raiseL = P.mid3b[s.pos === 'BB' ? 'SB' : s.pos] && P.mid3b[s.pos === 'BB' ? 'SB' : s.pos].length ? P.mid3b[s.pos === 'BB' ? 'SB' : s.pos] : src.raise;
          var rs = toSet(raiseL);
          callL = src.call.filter(function (h) { return !rs[h]; }).sort(function (a, b) { return ORDER_IDX[a] - ORDER_IDX[b]; });
          callL = callL.slice(0, Math.round(callL.length * 0.8));
        }
        if (dk === 'push' && s.pos === 'BB') {
          // moins de 20 BB : tapis par-dessus l'ouverture, payer les mains qui se jouent bien, jeter le reste
          var bp = baseProfile(profileId), rl = expand(RESTEAL[restealGroup(s.opener)] || RESTEAL.CO).sort(byVal);
          if (bp === 'nit') rl = rl.slice(0, Math.max(1, Math.round(rl.length * 0.8)));
          var rset = toSet(rl); raiseL = rl;
          callL = src.call.concat(src.raise).filter(function (h) { return !rset[h]; }).sort(byDef); callL = callL.slice(0, Math.round(src.call.length * (bp === 'lag' ? 0.8 : 0.7)));
        }
        if (isClub(profileId) && dk !== 'deep') {
          // règle du club sous 40 BB : la sur-relance se fait à tapis, selon l'ouvreur (ligne de l'ouvreur dans le tableau des 3-bets à tapis) ;
          // en blinde, on paie encore mais plus serré : la meilleure moitié des mains payées à 40 BB et plus ; moins de 20 BB : resteal ou se coucher
          var ok3 = ['UTG', 'UTG+1', 'MP', 'LJ'].indexOf(s.opener) >= 0 ? 'MP' : s.opener, blind = s.pos === 'BB' || s.pos === 'SB';
          if (dk === 'push') { raiseL = expand(RESTEAL[restealGroup(s.opener)] || RESTEAL.CO); callL = []; }
          else {
            if (P.mid3b[ok3] && P.mid3b[ok3].length) raiseL = P.mid3b[ok3];
            var rs3 = toSet(raiseL);
            if (s.pos === 'SB') callL = []; // petite blinde : 3-bet ou se coucher (règle du club)
            else if (blind) { callL = src.call.concat(src.raise).filter(function (h) { return !rs3[h]; }).sort(function (a, b) { return ORDER_IDX[a] - ORDER_IDX[b]; }); callL = callL.slice(0, Math.round(callL.length * 0.5)); }
            else { callL = callL.filter(function (h) { return !rs3[h]; }).sort(function (a, b) { return ORDER_IDX[a] - ORDER_IDX[b]; }); callL = callL.slice(0, Math.round(callL.length * 0.6)); } // le cold call devient rare
          }
        }
        callL.forEach(function (h) { out[h] = 'call'; });
        raiseL.forEach(function (h) { out[h] = (dk === 'push' && (s.pos === 'BB' || isClub(profileId))) || (dk === 'mid' && (s.bb <= 30 || isClub(profileId))) ? 'allin' : 'raise'; }); // 20-30 BB : 3-bet à tapis ; 31-40 BB : 3-bet normal (chapitre 15)
      }
    } else if (s.type === 'vs3bet') {
      var v = s.scen === 'bvb' ? (P.vs3bet.bvb || bvbChart(profileId, P)) : P.vs3bet[s.scen || 'ip'];
      var pl = s.scen !== 'bvb' ? clubPlan(profileId, s) : null;
      if (pl) Object.keys(pl).forEach(function (h) { if (pl[h] === 'c') out[h] = 'call'; else if (pl[h] === '4f' || pl[h] === '4c') out[h] = 'fourbet'; });
      else {
        v.call.forEach(function (h) { out[h] = 'call'; });
        v.fourbet.forEach(function (h) { out[h] = 'fourbet'; });
      }
    } else if (s.type === 'callshove') {
      var c = D.pushfold[String(nearestPush(s.bb))].call[shoveKey(s.pos, s.opener)] || [];
      c.forEach(function (h) { out[h] = 'call'; });
    } else if (s.type === 'iso') { isoChart(profileId, s, out);
    } else if (s.type === 'squeeze') { sqzChart(profileId, s, out);
    } else if (s.type === 'push') {
      pushList(profileId, s).forEach(function (h) { out[h] = 'allin'; });
    }
    var vs = vsOn(s);
    if (profileId === 'perso') {
      var p = player(), s1 = s; if (s.bubble) { s1 = {}; for (var kk in s) if (kk !== 'bubble') s1[kk] = s[kk]; } var ov = p && p.perso && p.perso[sitKey(vs ? noVs(s1) : s1)]; // ta range Perso, puis l'effet de la bulle
      if (ov) for (i in ov) out[i] = ov[i];
      if (vs) { out = bbVsAdjust(out, s); var ov2 = p && p.perso && p.perso[sitKey(s1)]; if (ov2) for (i in ov2) out[i] = ov2[i]; }
    } else if (vs) out = bbVsAdjust(out, s);
    if (s.bubble) return bubbleChart(profileId, s, out);
    return out;
  }
  function actionFor(profileId, s, hand) { return chart(profileId, s)[hand]; }
  function firstOpenPos(profileId) {
    // pour la vue globale : position la plus précoce qui ouvre la main (40 BB et plus)
    var out = {};
    HANDS.forEach(function (h) {
      for (var i = 0; i < 8; i++) {
        var a = actionFor(profileId, { type: 'open', pos: POS[i], bb: 100 }, h);
        if (a === 'raise') { out[h] = i; return; }
      }
      out[h] = -1;
    });
    return out;
  }
  // liste des situations valides
  function validOpeners(pos) { var i = POS.indexOf(pos); return POS.slice(0, Math.min(i, 8)); }
  function shoveSituations(bb) { return Object.keys(D.pushfold[String(nearestPush(bb))].call); }

  /* ---------- Notions et niveau adaptatif ---------- */
  var NOTIONS = {
    open_early: 'Ouvrir en début de table', open_mid: 'Ouvrir en milieu de table', open_late: 'Ouvrir en fin de table',
    open_sb: 'Ouvrir de la petite blinde', bb_def: 'Défendre la grosse blinde', cold: 'Face à une relance (hors BB)',
    vs3bet: 'Face à un 3-bet', push: 'Tapis ou fold (moins de 20 BB)', callshove: 'Payer un tapis', mid: 'Tapis de 20 à 40 BB', bulle: 'Jouer la bulle', iso: 'Isoler un limper', squeeze: 'Squeezer', bvb: 'Bataille des blindes', postflop: 'Jouer après le flop'
  };
  function notionOf(s) {
    if (s.bvb) return 'bvb';
    if (s.bubble) return 'bulle';
    if (s.type === 'iso' || s.type === 'squeeze') return s.type;
    if (s.type === 'push') return 'push';
    if (s.type === 'callshove') return 'callshove';
    if (s.type === 'vs3bet') return 'vs3bet';
    if (depthKey(s.bb) === 'mid') return 'mid';
    if (s.type === 'def') return s.pos === 'BB' ? 'bb_def' : 'cold';
    var i = POS.indexOf(s.pos);
    if (s.pos === 'SB') return 'open_sb';
    return i <= 2 ? 'open_early' : (i <= 4 ? 'open_mid' : 'open_late');
  }
  function notionState(p, n) { if (!p.notions[n]) p.notions[n] = { r: 1350, n: 0, ok: 0 }; return p.notions[n]; }
  function level(r) { return Math.max(1, Math.min(5, Math.round((r - 1150) / 100))); }
  function updateNotion(p, n, diff, score) {
    var st = notionState(p, n);
    var exp = 1 / (1 + Math.pow(10, (diff - st.r) / 400));
    st.r = Math.round(st.r + 28 * (score - exp)); st.n++; if (score >= 1) st.ok++;
  }

  /* ---------- Répétition espacée ---------- */
  var DAY = 86400000; var STEPS = [1, 3, 7, 21];
  function srsMiss(p, key, q) { p.srs[key] = { due: Date.now() + DAY, box: 0, q: q }; }
  function srsHit(p, key) {
    var it = p.srs[key]; if (!it) return;
    it.box++; if (it.box >= STEPS.length) { delete p.srs[key]; return; }
    it.due = Date.now() + STEPS[it.box] * DAY;
  }
  function srsDue(p) { var now = Date.now(); return Object.keys(p.srs).filter(function (k) { return p.srs[k].due <= now; }).map(function (k) { return { key: k, q: p.srs[k].q }; }); }

  /* ---------- Générateur de questions ---------- */
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function boundaryDist(chartMap, hand, playAction) {
    // distance (en rang de force) entre la main et la frontière de la range
    var inR = chartMap[hand] !== 'fold';
    var idx = ORDER_IDX[hand], best = 999;
    D.order.forEach(function (h, i) { if ((chartMap[h] !== 'fold') !== inR) best = Math.min(best, Math.abs(i - idx)); });
    return best;
  }
  function difficulty(chartMap, hand) {
    var d = boundaryDist(chartMap, hand);
    return Math.round(1650 - 650 * Math.min(1, d / 30));
  }
  function randomSituation(kind) {
    var s, pos, bb;
    if (kind === 'bulle') {
      // à l'approche des places payées : ouvrir, défendre, payer un tapis ou répondre à un 3-bet, selon ton tapis
      var bk = rnd(['moyen', 'moyen', 'gros', 'court']), bs;
      if (bk === 'court') bs = rnd([randomSituation('callshove'), randomSituation('def')]);
      else bs = rnd([randomSituation('open'), randomSituation('open'), randomSituation('def'), randomSituation('def'), randomSituation('callshove'), randomSituation('vs3bet')]);
      if (bs.type === 'open' || bs.type === 'def') bs.bb = bk === 'court' ? 15 : (bk === 'gros' ? 60 : 30);
      if (bs.type === 'def' && bk === 'court') bs.bb = 30;
      bs.bubble = bk; return bs;
    }
    if (kind === 'iso') {
      // un limper devant toi ; parfois un tapis court (iso-tapis)
      pos = rnd(['UTG+1', 'MP', 'LJ', 'HJ', 'HJ', 'CO', 'CO', 'BTN', 'BTN', 'BTN', 'SB', 'BB', 'BB']);
      var lim = POS.slice(0, POS.indexOf(pos)).filter(function (x) { return x !== 'SB'; });
      return { type: 'iso', pos: pos, opener: rnd(lim), bb: Math.random() < 0.25 ? rnd([15, 18]) : 100 };
    }
    if (kind === 'squeeze') {
      // une ouverture et un payeur devant toi
      pos = rnd(['MP', 'LJ', 'HJ', 'CO', 'CO', 'BTN', 'BTN', 'BTN', 'SB', 'BB', 'BB', 'BB']);
      var before = POS.slice(0, POS.indexOf(pos)).filter(function (x) { return x !== 'SB'; }), oi = Math.floor(Math.random() * (before.length - 1));
      var cl = before.slice(oi + 1);
      return { type: 'squeeze', pos: pos, opener: before[oi], caller: rnd(cl), bb: Math.random() < 0.25 ? 25 : 100 };
    }
    if (kind === 'bvb') {
      // bataille des blindes : la SB ouvre, ou la BB répond au limp, à la relance ou au tapis de la SB
      var band = rnd(['deep', 'deep', 'mid', 'mid', 'push']), bbv = rnd({ deep: [40, 35, 30], mid: [25, 20, 15], push: [12, 10, 8] }[band]);
      var nd = rnd(band === 'deep' ? ['sb', 'sb', 'sb', 'limp', 'limp', 'raise', 'raise'] : (band === 'mid' ? ['sb', 'sb', 'sb', 'limp', 'limp', 'shove'] : ['sb', 'sb', 'sb', 'limp', 'shove', 'shove']));
      if (nd === 'sb') return { type: 'open', pos: 'SB', bb: bbv, bvb: true };
      if (nd === 'limp') return { type: 'iso', pos: 'BB', opener: 'SB', bb: bbv, bvb: true };
      if (nd === 'raise') return { type: 'def', pos: 'BB', opener: 'SB', bb: bbv, bvb: true };
      return { type: 'callshove', pos: 'BB', opener: 'SB', bb: bbv, bvb: true };
    }
    var kinds = kind ? [kind] : ['open', 'open', 'open', 'def', 'def', 'push', 'callshove', 'vs3bet'];
    var k = rnd(kinds);
    if (k === 'open') { pos = rnd(POS.slice(0, 8)); bb = rnd([100, 100, 100, 30]); s = { type: 'open', pos: pos, bb: bb }; }
    else if (k === 'def') {
      pos = rnd(['BB', 'BB', 'BB', 'BTN', 'CO', 'SB', 'HJ']); var ops = validOpeners(pos);
      if (pos !== 'BB') ops = ops.filter(function (o) { return o !== 'SB'; });
      // défense des blindes : seulement à 40 BB et plus (règle du club, pour le moment)
      s = { type: 'def', pos: pos, opener: rnd(ops), bb: pos === 'BB' || pos === 'SB' ? 100 : rnd([100, 100, 30]) };
      // en grosse blinde : une fois sur deux, l'ouvreur a un profil ou une taille de relance particuliers
      if (pos === 'BB' && Math.random() < 0.5) { s.vp = rnd(['serre', 'large', 'mani', 'std']); s.sz = rnd([2, 2.5, 3]); if (s.vp === 'std') delete s.vp; if (s.sz === 2.5) delete s.sz; }
    } else if (k === 'push') { s = { type: 'push', pos: rnd(POS.slice(0, 8)), bb: rnd(PUSH_DEPTHS) }; }
    else if (k === 'hu') { bb = rnd(PUSH_DEPTHS); s = Math.random() < 0.5 ? { type: 'push', pos: 'SB', bb: bb, hu: true } : { type: 'callshove', pos: 'BB', opener: 'SB', bb: bb, hu: true }; }
    else if (k === 'callshove') { bb = rnd(PUSH_DEPTHS); var sk = rnd(shoveSituations(bb)); var m = sk.split(' vs shove '); s = { type: 'callshove', pos: m[0], opener: m[1], bb: bb }; }
    else { var sc = rnd(['ip', 'oop', 'early', 'bvb']); s = { type: 'vs3bet', scen: sc, pos: sc === 'ip' ? 'BTN' : (sc === 'oop' ? 'CO' : sc === 'bvb' ? 'SB' : 'UTG'), opener: sc === 'ip' || sc === 'bvb' ? 'BB' : (sc === 'oop' ? 'BTN' : 'CO'), bb: 100 }; }
    return s;
  }
  function makeQuestion(profileId, opts) {
    opts = opts || {};
    var s = opts.sit || randomSituation(opts.kind);
    if (opts.pos && s.type === 'open') s.pos = opts.pos;
    var cm = chart(profileId, s);
    var hand;
    var target = opts.targetDiff;
    // choix de la main : proche de la difficulté visée
    var cands = HANDS.slice();
    if (opts.hand) hand = opts.hand;
    else if (target) {
      var wantIn = Math.random() < 0.5;
      var pool = cands.filter(function (h) { return (cm[h] !== 'fold') === wantIn; });
      if (pool.length < 4) pool = cands;
      var scored = pool.map(function (h) { return [h, Math.abs(difficulty(cm, h) - target) + Math.random() * 120]; });
      scored.sort(function (a, b) { return a[1] - b[1]; });
      hand = scored[Math.floor(Math.random() * 6)][0];
    } else {
      var r = Math.random();
      if (r < 0.55) { var b = cands.filter(function (h) { return boundaryDist(cm, h) <= 8; }); hand = rnd(b.length ? b : cands); }
      else hand = rnd(cands);
    }
    return { sit: s, hand: hand, answer: cm[hand], diff: difficulty(cm, hand), notion: notionOf(s), key: sitKey(s) + '#' + hand };
  }
  function choicesFor(s) {
    if (s.type === 'open' || s.type === 'push') return ['fold', 'limp', 'raise', 'allin'];
    if (s.type === 'callshove') return ['fold', 'call'];
    if (s.type === 'vs3bet') return ['fold', 'call', 'fourbet', 'allin'];
    if (s.type === 'iso' && s.pos === 'BB') return ['call', 'raise', 'allin'];
    if (s.type === 'def' && s.pos === 'BB' && depthKey(s.bb) === 'push') return ['fold', 'call', 'allin'];
    return ['fold', 'call', 'raise', 'allin'];
  }
  var SBLIMP = toSet(D.sbLimp || []);
  // cas particuliers : armes jouables mais différentes de la range (écart de style) ou fautes, avec explication
  function special(s, hand, answer, given) {
    var dk = s.type === 'push' ? 'push' : depthKey(s.bb), bb = s.type === 'push' || dk === 'push' ? nearestPush(s.bb) : s.bb;
    if (s.type === 'open' || s.type === 'push') {
      if (given === 'limp') {
        if (s.pos === 'SB' && dk === 'deep' && SBLIMP[hand]) return { kind: 'style', note: 'Repères du livre : en SB, quand il ne reste que la grosse blinde, compléter avec cette main est jouable (sans ante).' };
        return { kind: 'error', note: 'Le limp ouvert laisse la main aux joueurs derrière toi et te fait jouer sans initiative. En tournoi, on relance ou on se couche (sauf certains coups de SB contre la seule BB).' };
      }
      if (given === 'allin') {
        if (dk === 'deep') return { kind: 'error', note: 'Pousser ' + Math.round(bb) + ' BB pour gagner 1,5 BB : tu risques tout pour un petit pot, et seules les mains qui te battent paient.' };
        if (dk === 'mid' && answer === 'raise') return { kind: 'style', note: 'Vers 20-25 BB, le tapis direct se défend parfois, mais le livre recommande la relance minimum puis tapis ou fold.' };
      }
      if (given === 'raise' && dk === 'push' && answer === 'allin') {
        if (bb >= 15) return { kind: 'style', note: 'À ' + bb + ' BB, la relance à 2 BB avec projet de tapis sur sur-relance est jouable ; l’équilibre pousse directement.' };
        return { kind: 'error', note: 'Sous 15 BB, c’est tapis ou rien : une relance qui n’est pas tapis t’engage déjà fortement, pousse directement pour garder toute ta fold equity.' };
      }
    }
    if (s.type === 'def') {
      if (dk === 'push' && given === 'raise') return { kind: answer === 'allin' ? 'style' : 'error', note: 'Sous 20 BB, un petit 3-bet engage déjà une grosse part de ton tapis : c’est tapis, payer ou jeter.' };
      if (given === 'raise' && answer === 'allin') return { kind: 'style', note: 'À 20-40 BB, le 3-bet devient le plus souvent un tapis : un 3-bet plus petit te laisse sans bonne option face à une 4-bet.' };
      if (given === 'allin' && dk === 'deep') return { kind: answer === 'raise' ? 'style' : 'error', note: answer === 'raise' ? 'La main se sur-relance, mais pas à tapis : à 100 BB, un 3-bet de 3 fois la relance suffit et garde les mains plus faibles en jeu.' : 'Pousser 100 BB en 3-bet : seules les mains qui te battent paient.' };
    }
    if (s.type === 'iso' || s.type === 'squeeze') {
      var shortS = s.type === 'iso' ? s.bb <= 20 : s.bb <= 30, nm = s.type === 'iso' ? 'isoler' : 'squeezer';
      if (given === 'allin' && !shortS) return { kind: 'error', note: 'À 100 BB, pousser tout ton tapis pour ' + nm + ' : seules les mains qui te battent paient. Une relance normale suffit.' };
      if (given === 'raise' && shortS && answer === 'allin') return { kind: 'style', note: 'Avec ce tapis, une relance normale engage déjà une grosse part de tes jetons : le cours conseille de faire tapis directement.' };
      if (given === 'raise' && shortS && answer === 'fold') return { kind: 'error', note: 'Tapis court : relancer puis devoir te coucher sur une sur-relance te coûte trop. C’est tapis ou rien, et cette main n’est pas assez forte.' };
    }
    if (s.type === 'vs3bet' && given === 'allin') {
      if (answer === 'fourbet') return { kind: 'style', note: 'Le tapis direct à 100 BB est trop gros : une 4-bet d’environ 2,2 fois garde les mêmes mains en jeu pour moins cher.' };
      return { kind: 'error', note: 'Pousser 100 BB face au 3-bet avec cette main : les mains qui te paient te dominent.' };
    }
    return null;
  }
  // bataille des blindes : une main que le solveur joue aussi autrement (au moins 25 % du temps) est un écart de style
  function bvbJudge(q, given) {
    var s = q.sit, f = bvbFreq(s, q.hand, given), band = bvbBand(s.bb);
    if (f >= 25) return { ok: false, kind: 'style', note: 'Main mixte : le solveur joue aussi ce coup ' + f + ' % du temps. La grille garde l’option la plus fréquente.' };
    var n = null;
    if (s.type === 'open' && given === 'raise' && band !== 'deep') n = 'Sous 30 BB, la petite relance de la SB se fait attaquer : la BB paie ou fait tapis. On complète ou on fait tapis (chapitre 51).';
    else if (s.type === 'open' && given === 'fold' && q.answer === 'limp') n = 'Compléter ne coûte qu’une demi-blinde pour un pot de 3 BB (avec l’ante) : il te faut environ 17 % d’équité, presque toutes les mains l’ont.';
    else if (s.type === 'open' && given === 'allin' && band === 'deep') n = 'À 30 BB et plus, pousser risque tout ton tapis pour un pot de 2,5 BB : la BB ne paie qu’avec mieux.';
    else if (s.type === 'iso' && given === 'call' && q.answer === 'raise') n = 'Le limp de la SB est souvent une main moyenne : relance pour prendre le pot tout de suite ou jouer en position avec l’initiative.';
    else if (s.type === 'def' && given === 'fold') n = 'Avec l’ante, tu paies 2 BB pour un pot de 7 BB : il te faut moins de 30 % d’équité, et tu as la position. Défends presque tout.';
    else if (s.type === 'callshove' && given === 'call') n = 'Ta main ne gagne pas assez souvent contre la range de tapis de la SB, malgré la cote.';
    else if (s.type === 'callshove' && given === 'fold') n = 'Avec la cote du tapis (les blindes et l’ante sont déjà au pot), cette main est assez forte pour payer.';
    return { ok: false, kind: 'error', note: n };
  }
  // classement d'une erreur : écart de style ou erreur que tous les profils évitent
  /* ---------- Les règles simplifiées des cours de Yo (v3.30) ----------
     Face à un 3-bet : rouge = tapis (AA, KK, QQ, JJ, AKs, AQs, AKo) ; TT et 99 = 50/50 (tapis s'il 3-bet souvent, call s'il 3-bet rarement) ;
     vert = call seulement s'il 3-bet souvent, sinon fold. En BB face à une ouverture : une seule range face à toutes les places,
     variante 1 (resserrée) ou 2 (élargie) ; 3-bet AA, KK, QQ, JJ, AKs, AQs, AKo ; AQo et TT en 50/50. */
  var YO_GREEN = toSet(['AJs', 'ATs', 'KQs', 'KJs', 'KTs', 'QJs', 'QTs', 'JTs', 'AQo']), YO_5050 = toSet(['TT', '99']);
  var YO_BB3 = toSet(['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AQs', 'AKo']), YO_BB5050 = toSet(['AQo', 'TT']);
  var YO_V1 = toSet(expand('22+,A2s+,K2s+,QTs+,J9s+,T8s+,97s+,86s+,75s+,64s+,53s+,42s+,32s,A2o+,K2o+,QJo,JTo,T9o,98o,87o,76o,65o,54o'));
  var YO_V2 = toSet(expand('22+,A2s+,K2s+,Q2s+,J2s+,T2s+,92s+,82s+,72s+,62s+,52s+,42s+,32s,A2o+,K6o+,Q7o+,J7o+,T7o+,97o+,87o'));
  function yoJudge(q, given) {
    var s = q.sit, h = q.hand, a = q.answer;
    if (s.type === 'vs3bet' && s.scen !== 'bvb' && s.bb >= 40) {
      var agg = { fourbet: 1, allin: 1 };
      if (YO_5050[h] && (agg[given] || given === 'call') && (agg[a] || a === 'call')) return { ok: true, note: 'Cours de Yo : ' + h + ' est un 50/50. Tapis (4-bet) s’il 3-bet souvent, call s’il 3-bet rarement ; joueur inconnu : comme s’il 3-bet rarement.' };
      if (YO_GREEN[h] && ((given === 'fold' && a === 'call') || (given === 'call' && a === 'fold'))) return { ok: true, note: 'Cours de Yo : ' + h + ' est une main verte. Call seulement s’il 3-bet souvent (tu l’as vu 3-bet au moins deux fois dans la soirée) ; sinon, fold.' };
    }
    if (s.type === 'def' && s.pos === 'BB' && !s.bvb && s.bb >= 40) {
      var yo3 = YO_BB3[h] ? 'raise' : null, five = YO_BB5050[h];
      var inV1 = YO_V1[h], inV2 = YO_V2[h];
      var okYo = (yo3 && given === 'raise') || (five && (given === 'raise' || given === 'call')) || (!yo3 && !five && given === 'call' && (inV1 || inV2)) || (!yo3 && !five && given === 'fold' && !(inV1 && inV2));
      if (okYo && given !== a) {
        var v = given === 'call' ? (inV1 && inV2 ? 'les deux variantes du cours de Yo la défendent' : inV2 ? 'la variante 2 (élargie) du cours de Yo la défend' : 'la variante 1 (resserrée) du cours de Yo la défend') : given === 'fold' ? (inV1 ? 'la variante 2 (élargie) du cours de Yo ne la défend pas' : 'la variante 1 (resserrée) du cours de Yo ne la défend pas') : (five ? 'c’est un 50/50 du cours de Yo (3-bet s’il ouvre beaucoup, call s’il ouvre peu)' : 'c’est le 3-bet du cours de Yo');
        return { ok: true, note: 'Accepté : ' + v + ', avec une seule range face à toutes les places. La range détaillée du coach face à ce joueur dit : ' + ({ fold: 'se coucher', call: 'payer', raise: '3-bet', allin: 'tapis' }[a] || a) + '.' };
      }
    }
    return null;
  }
  function judge(profileId, q, given) {
    if (given === q.answer) return { ok: true };
    if (q.sit.bvb) return bvbJudge(q, given);
    // v3.30 : les cours de Yo (cours 1 et 3) donnent des règles simplifiées ; une réponse conforme à Yo est acceptée, avec la nuance du coach
    var yo = isClub(profileId) ? yoJudge(q, given) : null; if (yo) return yo;
    // 15 à 19 BB : ouvrir à 2 BB puis tapis ou fold est aussi le plan du cours (chapitre 36) ; sous 15 BB, tapis ou rien
    if (q.sit.type === 'open' && q.sit.bb >= 15 && q.sit.bb < 20 && q.answer === 'allin' && given === 'raise') return { ok: true, note: 'Entre 15 et 20 BB, ouvrir à 2 BB puis tapis ou fold est aussi une bonne ligne (chapitre 36).' };
    // règle du club sous 40 BB : la sur-relance (3-bet, squeeze, isolement) se fait à tapis ; en blinde, on paie plus serré
    var ct = q.sit.type;
    if (isClub(profileId) && q.sit.bb < 40 && (ct === 'def' || ct === 'squeeze' || (ct === 'iso' && q.sit.pos !== 'BB')) && given === 'raise')
      return { ok: false, kind: 'error', note: 'Règle du club : sous 40 BB, la sur-relance se fait à tapis (pas de petit 3-bet).' };
    if (isClub(profileId) && q.sit.bb < 40 && ct === 'def' && (q.sit.pos === 'BB' || q.sit.pos === 'SB') && given === 'call' && q.answer === 'fold')
      return { ok: false, kind: 'error', note: 'Règle du club : sous 40 BB, la défense des blindes se resserre. On ne paie que la meilleure moitié des mains de la défense normale' + (q.sit.bb < 20 ? ', et sous 20 BB plus du tout : tapis ou se coucher.' : '.') };
    var others = BASE_PROFILES.map(function (id) { return { id: id, a: actionFor(id, q.sit, q.hand) }; });
    var same = others.filter(function (o) { return o.a === given; });
    if (same.length) return { ok: false, kind: 'style', profiles: same.map(function (o) { return o.id; }) };
    var sp = special(q.sit, q.hand, q.answer, given);
    if (sp) return { ok: false, kind: sp.kind, note: sp.note };
    return { ok: false, kind: 'error' };
  }

  /* ---------- Jetons et structures ---------- */
  function blindsFor(bb) {
    // structure 20 000 jetons : niveaux types Winamax (BB ante)
    var levels = [[100, 200], [150, 300], [200, 400], [250, 500], [300, 600], [400, 800], [500, 1000], [600, 1200], [800, 1600], [1000, 2000], [1250, 2500], [1500, 3000], [2000, 4000]];
    var stack = 20000;
    if (bb > 40) return { sb: 100, bb: 200, ante: 0, stack: bb * 200 };
    var best = levels[0]; levels.forEach(function (l) { if (Math.abs(stack / l[1] - bb) < Math.abs(stack / best[1] - bb)) best = l; });
    return { sb: best[0], bb: best[1], ante: best[1], stack: bb * best[1] };
  }
  function openBB(pos, bb, s) {
    if (s && s.sz && VS_SIZE[s.sz]) return s.sz;
    var p = player(), mode = (p && p.settings && p.settings.openSize) || 'club';
    if (pos === 'SB') return 3;
    if (mode === 'club') return 2;
    return depthKey(bb || 100) === 'deep' ? 2.5 : 2.2;
  }
  function fmt(n) { return Math.round(n).toLocaleString('fr-FR').replace(/ /g, ' ').replace(/ /g, ' '); }

  // révisions des podcasts réenregistrés : un nouveau nom force le re-téléchargement sur PC et Android
  var AREV = { 1: 2, 2: 4, 3: 4, 4: 5, 5: 7, 6: 4, 7: 8, 8: 7, 9: 5, 10: 7, 11: 7, 12: 6, 13: 3, 14: 4, 15: 5, 16: 3, 17: 4, 18: 5, 19: 2, 20: 9, 21: 6, 22: 5, 23: 5, 24: 4, 25: 7, 26: 4, 27: 4, 28: 5, 29: 4, 30: 5, 31: 5, 32: 3, 33: 3, 34: 4, 35: 10, 36: 6, 37: 6, 38: 2, 39: 5, 40: 4, 41: 3, 43: 3, 45: 4, 46: 2, 47: 2, 48: 3, 49: 2, 50: 3, 51: 3, 52: 1, 53: 2, 54: 2 };
  function audioFile(n) { return 'audio/v4/pod' + (n < 10 ? '0' : '') + n + (AREV[n] ? '-r' + AREV[n] : '') + '.m4a'; }
  window.PA = {
    audioFile: audioFile, D: D, RANKS: RANKS, POS: POS, POS_LABEL: POS_LABEL, HANDS: HANDS, PROFILES: PROFILES, BASE_PROFILES: BASE_PROFILES, PUSH_DEPTHS: PUSH_DEPTHS,
    combos: combos, pct: pct, load: load, save: save, player: player, newPlayer: newPlayer, wipeAll: wipeAll, wipeTraining: wipeTraining,
    chart: chart, actionFor: actionFor, isClub: isClub, clubPlan: clubPlan, preDepth: preDepth, firstOpenPos: firstOpenPos, validOpeners: validOpeners, shoveSituations: shoveSituations,
    depthKey: depthKey, nearestPush: nearestPush, sitKey: sitKey, NOTIONS: NOTIONS, notionOf: notionOf, notionState: notionState,
    bubbleChart: bubbleChart, isoGroup: isoGroup, sqzGroup: sqzGroup, BUBBLE_NAME: BUBBLE_NAME, expand: expand, level: level, updateNotion: updateNotion, srsMiss: srsMiss, srsHit: srsHit, srsDue: srsDue, makeQuestion: makeQuestion,
    randomSituation: randomSituation, choicesFor: choicesFor, judge: judge, difficulty: difficulty, blindsFor: blindsFor, fmt: fmt, openBB: openBB, clubOpen: clubOpen, CLUB_STEP: CLUB_STEP, CLUB_MID_STEP: CLUB_MID_STEP, persoBase: persoBase, VS_PROF: VS_PROF, vsOn: vsOn, noVs: noVs,
    ORDER_IDX: ORDER_IDX, bvbBand: bvbBand, bvbFreq: bvbFreq
  };
})();
