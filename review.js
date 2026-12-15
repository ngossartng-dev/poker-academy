/* Poker Academy v3.5 — Review de tournoi du club (avec replayer à la table) : on assemble les fichiers Winamax de plusieurs membres
   (même tournoi privé), main par main, pour voir les cartes de chacun, comparer chaque décision avant le flop
   à la range du club, les coups à deux après le flop au solveur, et comparer les joueurs entre eux. */
(function () {
  var PA = window.PA;
  function HH() { return window.PA_HH; }
  function U() { return window.PA_UI; }
  var RV = { tid: null, tab: 'joueurs', who: null, open: null, nick: false, msg: null, filt: 'cles', pc: null, pf: {} };
  var CACHE = { key: null, M: null };

  /* ---------- Stockage : les fichiers bruts, par tournoi ---------- */
  function skey() { var p = PA.player(); return 'pa2rev_' + (p ? p.id : 'x'); }
  function load() { var S = window.PA_STORE, v = S ? S.get(skey()) : null; if (!v) { try { v = JSON.parse(localStorage.getItem(skey()) || 'null'); } catch (e) { v = null; } } return v || { tours: {} }; }
  function save(d) { CACHE.key = null; if (window.PA_STORE) return window.PA_STORE.set(skey(), d); try { localStorage.setItem(skey(), JSON.stringify(d)); return true; } catch (e) { return false; } }
  function summaries(text) {
    var out = []; String(text).split(/(?=Winamax Poker - Tournament summary)/).forEach(function (b) { var s = HH().parseSummary(b); if (s) { var pl = /Player : (.+)/.exec(b); s.player = pl ? pl[1].trim() : ''; out.push(s); } }); return out;
  }
  function addTexts(texts) {
    var d = load(), got = [], last = null;
    texts.forEach(function (t) {
      var S = summaries(t);
      if (S.length) {
        S.forEach(function (s) { var T = d.tours[s.id] || (d.tours[s.id] = { tid: s.id, name: s.name, date: s.start, files: {}, sums: {} }); var L = T.sums[s.player] || (T.sums[s.player] = []); if (!L.some(function (x) { return x.place === s.place && x.dur === s.dur; })) L.push({ place: s.place, players: s.players, won: s.won, dur: s.dur }); last = s.id; });
        got.push('le résumé de ' + S[0].player); return;
      }
      var hs = HH().parseFile(t); if (!hs.length) return;
      var tid = hs[0].tid || hs[0].tour, hero = hs[0].hero;
      var T = d.tours[tid] || (d.tours[tid] = { tid: tid, name: hs[0].tour, date: hs[0].date, files: {}, sums: {} });
      if (!T.date || hs[0].date < T.date) T.date = hs[0].date; T.name = hs[0].tour;
      T.files[hero] = t; last = tid; got.push(hs.length + ' mains de ' + hero);
    });
    if (!got.length) { RV.msg = 'Je n’ai trouvé ni mains ni résumé Winamax dans ce fichier.'; return; }
    var ok = save(d); RV.tid = last; RV.open = null; RV.who = null;
    RV.msg = ok === false ? 'Mémoire pleine : retire un ancien tournoi.' : 'Ajouté : ' + got.join(', ') + '.';
  }

  /* ---------- Modèle : mains fusionnées + un relevé par joueur ---------- */
  function cardsOf(s) { return s ? s.split(' ') : null; }
  function build(T, prof) {
    var ck = T.tid + '|' + Object.keys(T.files).sort().join(',') + '|' + Object.keys(T.files).map(function (k) { return T.files[k].length; }).join(',') + '|' + prof;
    if (CACHE.key === ck) return CACHE.M;
    var byId = {}, hands = [], sharers = Object.keys(T.files);
    sharers.forEach(function (who) {
      HH().parseFile(T.files[who]).forEach(function (h) {
        var b = byId[h.id];
        if (!b) { b = byId[h.id] = { h: h, cards: {}, from: {} }; hands.push(b); }
        b.cards[h.hero] = h.cards; b.from[h.hero] = 1;
        Object.keys(h.shown).forEach(function (n) { if (!b.cards[n]) b.cards[n] = h.shown[n]; });
      });
    });
    hands.sort(function (a, b) { return a.h.date < b.h.date ? -1 : a.h.date > b.h.date ? 1 : 0; });
    var P = {};
    hands.forEach(function (b, i) {
      var h = b.h; b.i = i + 1; b.rec = {};
      var pot = 0; Object.keys(h.total).forEach(function (n) { pot += h.total[n]; }); b.pot = pot / h.bb;
      b.allin = h.acts.some(function (a) { return a.allin; });
      h.seats.forEach(function (s) {
        var c = b.cards[s.name], v = {}, k; for (k in h) v[k] = h[k];
        v.hero = s.name; v.cards = c || null; v.hand = c ? HH().handCode(cardsOf(c)[0], cardsOf(c)[1]) : null;
        var r; try { r = HH().compact(v); } catch (e) { return; }
        r.i = b.i; r.full = !!b.from[s.name];
        if (r.h) { try { r.cmp = HH().compare(prof, { hand: r.h }, { pos: r.p, ctx: r.cx, act: r.a, openerPos: r.op, bbStack: r.st }); } catch (e) {} }
        b.rec[s.name] = r;
        var Q = P[s.name] || (P[s.name] = { name: s.name, recs: [], shared: sharers.indexOf(s.name) >= 0, seen: 0 });
        Q.recs.push(r); if (c) Q.seen++;
      });
    });
    Object.keys(P).forEach(function (n) {
      var Q = P[n], S = HH().stats(Q.recs, prof), cmp = 0, ok = 0;
      Object.keys(S.byPos).forEach(function (p) { cmp += S.byPos[p].cmp; ok += S.byPos[p].ok; });
      Q.S = S; Q.n = Q.recs.length; Q.net = S.net; Q.vpip = Q.n ? S.v / Q.n * 100 : 0; Q.pfr = Q.n ? S.r / Q.n * 100 : 0; Q.b3 = S.b3o ? S.b3 / S.b3o * 100 : null;
      Q.conf = Q.shared && cmp ? ok / cmp * 100 : null; Q.cmp = cmp; Q.err = Q.shared ? S.dev.length : null;
      var sm = T.sums[n]; if (sm && sm.length) { var best = sm.slice().sort(function (a, b) { return a.place - b.place; })[0]; Q.place = best.place; Q.players = best.players; Q.entries = sm.length; Q.won = sm.reduce(function (t, x) { return t + (x.won || 0); }, 0); }
      Q.last = Q.recs.length ? Q.recs[Q.recs.length - 1].i : 0;
    });
    CACHE.key = ck; CACHE.M = { hands: hands, P: P, sharers: sharers };
    return CACHE.M;
  }
  // après le flop, contre le solveur (coups à deux, joueurs qui ont partagé leur fichier)
  function solverFor(T, Q) {
    var SV = window.PA_SOLVER; if (!SV || !Q.shared) return null;
    var list = Q.recs.filter(function (x) { return x.fl; }); if (!list.length) return { n: 0 };
    var k = T.tid + '|' + Q.name + '|' + list.length;
    if (RV.pf[k]) return RV.pf[k];
    var R = SV.review(list, function () { U().render(); }); if (!R) return { wait: true }; if (R.err) return null;
    var done = R.filter(function (r) { return !r.skip; });
    RV.pf[k] = { n: done.length, ok: done.filter(function (r) { return r.v === 'ok'; }).length, err: done.filter(function (r) { return r.v === 'err'; }).length, R: R };
    return RV.pf[k];
  }

  /* ---------- Affichage ---------- */
  var SUIT = { s: ['♠', 0], h: ['♥', 1], d: ['♦', 1], c: ['♣', 0] };
  function cardsHtml(c) { if (!c) return '<span class="muted">? ?</span>'; return c.split(' ').map(function (x) { var su = SUIT[x[1]] || ['?', 0]; return '<span style="display:inline-block;background:#fff;color:' + (su[1] ? '#d62828' : '#111') + ';border-radius:4px;padding:0 3px;margin-right:2px;font-weight:700">' + (x[0] === 'T' ? '10' : x[0]) + su[0] + '</span>'; }).join(''); }
  function bbs(x) { var r = Math.round(x * 10) / 10; return String(r).replace('.', ',') + ' BB'; }
  function sgn(x) { var r = Math.round(x * 10) / 10; return (r > 0 ? '+' : '') + String(r).replace('.', ',') + ' BB'; }
  function nameMap(M) {
    var me = (HH().loadDB() || {}).hero, map = {}, n = 1;
    Object.keys(M.P).sort().forEach(function (k) { map[k] = !RV.nick || k === me ? k : 'Joueur ' + (n++); });
    return map;
  }
  var VFR = { ok: ['Conforme', '#4fe08f'], tight: ['Trop serré', '#ffd43b'], loose: ['Trop large', '#ff8080'], other: ['Autre action', '#a9a9b3'] };
  var WANT = { fold: 'se coucher', raise: 'relancer', limp: 'limper', allin: 'tapis', call: 'payer', fourbet: 'sur-relancer', check: 'checker' };
  var AFR = { fold: 'se couche', check: 'checke', call: 'paie', bet: 'mise', raise: 'relance' };
  var STR = { pre: 'Avant le flop', flop: 'Flop', turn: 'Turn', river: 'River' };

  function handView(b, map) {
    var h = b.h, out = '<div class="stack" style="gap:6px">';
    out += '<div class="small muted">Niveau ' + (h.level || '?') + ' · blindes ' + h.sb + '/' + h.bb + (h.ante ? ' (ante ' + h.ante + ')' : '') + ' · ' + (h.table || '').replace(/^.*#/, 'table #') + ' · ' + h.date.slice(11, 16) + '</div>';
    out += '<table class="tbl" style="font-size:14px"><tr><th>Joueur</th><th>Cartes</th><th>Tapis</th><th>Résultat</th></tr>' + h.seats.map(function (s) {
      var r = b.rec[s.name], net = r ? r.net : 0, c = b.cards[s.name];
      return '<tr><td><b>' + U().esc(map[s.name] || s.name) + '</b> <span class="small muted">' + (h.pos[s.name] || '') + '</span></td><td>' + cardsHtml(c) + '</td><td>' + bbs(s.stack / h.bb) + '</td><td style="color:' + (net > 0 ? '#4fe08f' : net < 0 ? '#ff8080' : '#a9a9b3') + '">' + (net ? sgn(net) : '–') + '</td></tr>';
    }).join('') + '</table>';
    var st = null, lines = [], bd = h.board || [];
    h.acts.forEach(function (a) {
      if (a.blind) return;
      if (a.s !== st) { st = a.s; var cards = st === 'flop' ? bd.slice(0, 3) : st === 'turn' ? bd.slice(0, 4) : st === 'river' ? bd.slice(0, 5) : []; lines.push('<div style="margin-top:4px"><b style="color:var(--gold)">' + (STR[st] || st) + '</b> ' + (cards.length ? cardsHtml(cards.join(' ')) : '') + '</div>'); }
      var amt = a.a === 'raise' ? ' à ' + bbs((a.to || a.amt) / h.bb) : (a.a === 'bet' || a.a === 'call') ? ' ' + bbs(a.amt / h.bb) : '';
      lines.push('<div class="small">' + U().esc(map[a.p] || a.p) + ' <span class="muted">(' + (h.pos[a.p] || '') + ')</span> ' + (AFR[a.a] || a.a) + amt + (a.allin ? ' <b>— tapis</b>' : '') + '</div>');
    });
    out += '<div>' + lines.join('') + '</div>';
    var V = Object.keys(b.rec).filter(function (n) { return b.rec[n].cmp; }).map(function (n) {
      var r = b.rec[n], c = r.cmp, vf = VFR[c.verdict] || VFR.other;
      return '<div class="small">' + U().esc(map[n] || n) + ' avec <b>' + r.h + '</b> en ' + r.p + ' (' + bbs(r.st).replace(' BB', ' BB de tapis') + ') : <b style="color:' + vf[1] + '">' + vf[0] + '</b>' + (c.verdict === 'ok' ? '' : ' — la range du club dit de ' + (WANT[c.want] || c.want)) + '.</div>';
    });
    if (V.length) out += '<div class="card stack" style="gap:4px;background:var(--panel2)"><b class="small">Avant le flop, face à la range du club</b>' + V.join('') + '</div>';
    var me0 = (HH().loadDB() || {}).hero, mc = b.cards[me0] || (M0hero(b));
    if (mc && h.board && h.board.length >= 3 && window.PA_ARBRES) out += '<a class="btn" href="#arbres?main=' + mc.replace(' ', '') + '&flop=' + h.board.slice(0, 3).join('') + '">🌳 Construire l’arbre de cette main</a>';
    return out + '</div>';
  }

  function M0hero(b) { var ks = Object.keys(b.from || {}); return ks.length === 1 ? b.cards[ks[0]] : null; }
  function listView(T) {
    var d = load(), ui = U(), keys = Object.keys(d.tours).sort(function (a, b) { return (d.tours[a].date || '') < (d.tours[b].date || '') ? 1 : -1; });
    var out = ui.yo('Chaque membre récupère son fichier Winamax du tournoi (Analyser › Review de tournoi › « Partager mon fichier ») et te l’envoie. Ajoute ici tous les fichiers reçus : je les assemble main par main pour voir les cartes de chacun, comparer chaque décision à la range du club et comparer les joueurs. Tout reste sur ton appareil.');
    out += importCard();
    if (keys.length) out += '<div class="card stack"><b>Tes tournois</b>' + keys.map(function (k) {
      var t = d.tours[k], n = Object.keys(t.files).length;
      return '<button class="btn" data-rv="tour" data-v="' + ui.esc(k) + '" style="justify-content:space-between;text-align:left"><span><b>' + ui.esc(t.name) + '</b><div class="small muted">' + (t.date || '').slice(0, 10).split('-').reverse().join('/') + ' · ' + n + ' fichier' + (n > 1 ? 's' : '') + ' : ' + ui.esc(Object.keys(t.files).join(', ')) + '</div></span><span style="color:var(--gold)">›</span></button>';
    }).join('') + '</div>';
    return out;
  }
  function importCard() {
    var pc = window.PA_HH && /^127\.0\.0\.1$/.test(location.hostname);
    var h = '<div class="card stack"><b>Ajouter des fichiers</b><div class="small muted">Le fichier des mains (.txt) de chaque joueur, et si possible son fichier « summary » (pour les places). Tu peux en choisir plusieurs d’un coup.</div>' +
      '<label class="btn gold" style="cursor:pointer">Choisir des fichiers<input type="file" id="rvFiles" accept=".txt,text/plain" multiple style="display:none"></label>';
    if (pc) h += '<button class="btn" data-rv="pclist">Prendre un de mes tournois sur ce PC</button>';
    if (RV.pc && RV.pc.length) h += '<div class="stack" style="gap:4px">' + RV.pc.map(function (f, i) { return '<button class="btn" data-rv="pcget" data-v="' + i + '" style="text-align:left;min-height:40px"><span class="small">' + U().esc(f.label) + '</span></button>'; }).join('') + '</div>';
    if (RV.msg) h += '<div class="small">' + RV.msg + '</div>';
    return h + '</div>';
  }

  function tourView(T, prof) {
    var ui = U(), M = build(T, prof), map = nameMap(M), me = (HH().loadDB() || {}).hero;
    var out = '<button class="back" data-rv="back">‹ Mes tournois</button><h2 style="margin:0">' + ui.esc(T.name) + '</h2><div class="small muted">' + (T.date || '').slice(0, 10).split('-').reverse().join('/') + ' · ' + M.hands.length + ' mains · fichiers de ' + ui.esc(M.sharers.map(function (n) { return map[n]; }).join(', ')) + '</div>';
    if (M.sharers.length < 2) out += ui.yo('Pour l’instant, seul le fichier de ' + ui.esc(map[M.sharers[0]] || M.sharers[0]) + ' est là : on ne voit les cartes des autres qu’à l’abattage. Ajoute les fichiers des autres membres pour tout voir.');
    out += '<div class="seg">' + [['joueurs', 'Joueurs'], ['mains', 'Mains'], ['ajout', 'Ajouter / partager']].map(function (t) { return '<button class="' + (RV.tab === t[0] ? 'on' : '') + '" data-rv="tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (RV.tab === 'joueurs') out += playersTab(T, M, map);
    else if (RV.tab === 'mains') out += handsTab(M, map);
    else out += importCard() + shareCard(T, me) + '<button class="btn" data-rv="nick">' + (RV.nick ? 'Afficher les vrais pseudos' : 'Remplacer les pseudos par « Joueur 1, 2… »') + '</button><button class="btn" data-rv="del" style="border-color:#e03131;color:#ff8080">Retirer ce tournoi de l’appli</button>';
    return out;
  }
  function shareCard(T, me) {
    var mine = me && T.files[me];
    return '<div class="card stack"><b>Partager mon fichier</b><div class="small muted">' + (mine ? 'Envoie ton fichier de ce tournoi aux autres membres pour qu’ils fassent la même review.' : 'Ton fichier de ce tournoi n’est pas encore ici.') + '</div>' + (mine ? '<button class="btn gold" data-rv="share">Partager mon fichier</button>' : '') + '<button class="btn" data-rv="copy">Copier le bilan (texte)</button></div>';
  }
  function playersTab(T, M, map) {
    var ui = U(), L = Object.keys(M.P).map(function (k) { return M.P[k]; });
    L.sort(function (a, b) { return (a.place || 99) - (b.place || 99) || b.last - a.last; });
    var out = '<div class="card stack"><b>Comparaison des joueurs</b><div style="overflow-x:auto"><table class="tbl" style="font-size:13px"><tr><th>Joueur</th><th>Place</th><th>Mains</th><th>VPIP/<br>PFR</th><th>3-bet</th><th>BB</th><th>Conf.</th><th>Écarts</th></tr>' + L.map(function (Q) {
      return '<tr data-rv="who" data-v="' + ui.esc(Q.name) + '" style="cursor:pointer"><td style="white-space:nowrap"><b style="color:var(--gold)">›</b> ' + ui.esc(map[Q.name]) + (Q.shared ? ' <span title="fichier partagé">📄</span>' : '') + '</td><td>' + (Q.place ? Q.place + '<sup>e</sup>' + (Q.entries > 1 ? '<div class="small muted">' + Q.entries + ' entrées</div>' : '') : '–') + '</td><td>' + Q.n + '</td><td>' + Math.round(Q.vpip) + '/' + Math.round(Q.pfr) + '</td><td>' + (Q.b3 === null ? '–' : Math.round(Q.b3)) + '</td><td style="color:' + (Q.net >= 0 ? '#4fe08f' : '#ff8080') + ';white-space:nowrap">' + sgn(Q.net).replace(' BB', '') + '</td><td>' + (Q.conf === null ? '<span class="small muted">' + (Q.seen ? Q.seen + ' vue' + (Q.seen > 1 ? 's' : '') : '–') + '</span>' : '<b>' + Math.round(Q.conf) + '%</b>') + '</td><td>' + (Q.err === null ? '–' : Q.err) + '</td></tr>';
    }).join('') + '</table></div><div class="small muted">📄 : joueur qui a partagé son fichier (toutes ses cartes sont connues). VPIP/PFR et 3-bet en %. BB : jetons gagnés ou perdus, en grosses blindes. « Conf. » : décisions avant le flop identiques à la range du club (pour les autres joueurs, seules les mains vues à l’abattage sont connues). « Écarts » : décisions différentes de la range. Touche un joueur pour son détail.</div></div>';
    var best = L.filter(function (Q) { return Q.conf !== null && Q.cmp >= 10; }).sort(function (a, b) { return b.conf - a.conf; })[0];
    if (best) out = ui.yo('Le plus discipliné ce soir : <b>' + ui.esc(map[best.name]) + '</b>, avec ' + Math.round(best.conf) + ' % de décisions conformes à la range du club avant le flop.') + out;
    if (RV.who && M.P[RV.who]) out += playerCard(T, M.P[RV.who], map, M);
    return out;
  }
  function playerCard(T, Q, map, M) {
    var ui = U(), out = '<div class="card stack" style="border-color:var(--gold)"><b style="color:var(--gold)">' + ui.esc(map[Q.name]) + '</b>';
    if (!Q.shared) out += '<div class="small muted">Fichier non partagé : ' + Q.seen + ' main' + (Q.seen > 1 ? 's' : '') + ' vue' + (Q.seen > 1 ? 's' : '') + ' à l’abattage. VPIP, PFR et jetons viennent des actions visibles par tous.</div>';
    else {
      var L = HH().leaks(Q.S).filter(function (l) { return l.n >= 1; }).slice(0, 3);
      out += '<div class="small">Décisions avant le flop comparées : <b>' + Q.cmp + '</b> · conformes : <b>' + (Q.conf === null ? '–' : Math.round(Q.conf) + ' %') + '</b> · écarts : <b>' + Q.err + '</b></div>';
      out += L.length ? '<div class="stack" style="gap:2px"><b class="small">Ses écarts qui reviennent</b>' + L.map(function (l) { return '<div class="small">' + ui.esc(l.txt.replace(/^Tu te couches/, 'Se couche').replace(/^Tu joues/, 'Joue')) + ' (' + l.n + ' fois : ' + l.ex.join(', ') + ')</div>'; }).join('') + '</div>' : '<div class="small" style="color:#4fe08f">Aucun écart avec la range du club avant le flop.</div>';
      var sv = solverFor(T, Q);
      if (sv && sv.wait) out += '<div class="small muted">Chargement du solveur…</div>';
      else if (sv && sv.n) out += '<div class="small">Après le flop, coups à deux comparés au solveur : <b>' + sv.n + '</b> · comme le solveur : <b>' + Math.round(sv.ok / sv.n * 100) + ' %</b> · erreurs nettes : <b>' + sv.err + '</b></div>';
      else if (sv) out += '<div class="small muted">Pas de coup à deux après le flop comparable au solveur.</div>';
    }
    out += '<button class="btn" data-rv="whohands" data-v="' + ui.esc(Q.name) + '">Voir ses mains</button>';
    return out + '</div>';
  }
  function handsTab(M, map) {
    var ui = U(), who = RV.who;
    var F = [['cles', 'Coups clés'], ['erreurs', 'Écarts avant le flop'], ['tout', 'Toutes']];
    var out = '<div class="seg">' + F.map(function (f) { return '<button class="' + (RV.filt === f[0] ? 'on' : '') + '" data-rv="filt" data-v="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>';
    out += '<div class="seg"><button class="' + (!who ? 'on' : '') + '" data-rv="whof" data-v="">Tous les joueurs</button>' + Object.keys(M.P).sort().map(function (n) { return '<button class="' + (who === n ? 'on' : '') + '" data-rv="whof" data-v="' + ui.esc(n) + '">' + ui.esc(map[n]) + '</button>'; }).join('') + '</div>';
    var L = M.hands.filter(function (b) {
      if (who && !b.rec[who]) return false;
      var rs = who ? [b.rec[who]] : Object.keys(b.rec).map(function (n) { return b.rec[n]; });
      var dev = rs.some(function (r) { return r && r.cmp && (r.cmp.verdict === 'tight' || r.cmp.verdict === 'loose'); });
      if (RV.filt === 'erreurs') return dev;
      if (RV.filt === 'cles') return b.pot >= 15 || b.allin || dev;
      return who ? (b.rec[who].v || b.rec[who].net) : true;
    });
    if (!L.length) return out + ui.yo('Aucune main avec ce filtre.');
    return out + '<div class="small muted">' + L.length + ' main' + (L.length > 1 ? 's' : '') + '. Touche une main pour la revoir.</div>' + L.map(function (b) {
      var h = b.h, ks = Object.keys(b.rec), winner = ks.filter(function (n) { return b.rec[n].net > 0; })[0];
      var dev = ks.filter(function (n) { var c = b.rec[n].cmp; return c && (c.verdict === 'tight' || c.verdict === 'loose'); });
      var head = '<div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap"><span><b>Main ' + b.i + '</b> <span class="small muted">· pot ' + bbs(b.pot) + (b.allin ? ' · tapis' : '') + '</span></span><span class="small">' + (winner ? ui.esc(map[winner]) + ' gagne' : '') + (dev.length ? ' <span class="chip" style="border-color:#ffd43b;color:#ffd43b">' + dev.length + ' écart' + (dev.length > 1 ? 's' : '') + '</span>' : '') + '</span></div>';
      var known = ks.filter(function (n) { return b.cards[n] && (b.rec[n].v || b.h.shown[n]); }).map(function (n) { return '<span class="small">' + ui.esc(map[n]) + ' ' + cardsHtml(b.cards[n]) + '</span>'; }).join(' · ');
      return '<div class="card stack" style="gap:6px"><div data-rv="open" data-v="' + b.i + '" style="cursor:pointer">' + head + (known ? '<div>' + known + '</div>' : '') + (h.board && h.board.length ? '<div class="small muted">Tableau ' + cardsHtml(h.board.join(' ')) + '</div>' : '') + '</div>' + '<button class="btn gold" data-rv="play" data-v="' + b.i + '" style="min-height:40px">▶ Revoir à la table</button>' + (RV.open === b.i ? handView(b, map) : '') + '</div>';
    }).join('');
  }
  function bilanText(T, M, map) {
    var L = Object.keys(M.P).map(function (k) { return M.P[k]; }).sort(function (a, b) { return (a.place || 99) - (b.place || 99) || b.last - a.last; });
    return '🏆 ' + T.name + ' — ' + (T.date || '').slice(0, 10).split('-').reverse().join('/') + ' — ' + M.hands.length + ' mains\n' + L.map(function (Q) {
      return '• ' + map[Q.name] + (Q.place ? ' (' + Q.place + 'e)' : '') + ' : ' + Q.n + ' mains, VPIP ' + Math.round(Q.vpip) + ' %, ' + sgn(Q.net) + (Q.conf !== null ? ', ' + Math.round(Q.conf) + ' % conforme à la range du club' : '');
    }).join('\n') + '\n(Review de tournoi — Poker Academy)';
  }
  /* ---------- Replayer : la main rejouée à la table, action par action ---------- */
  function timeline(b, map) {
    var h = b.h, S = {}, order = h.seats.map(function (x) { return x.name; }), pot = 0, steps = [], street = 'pre', cur = {};
    h.seats.forEach(function (x) { var an = h.invest[x.name] || 0; S[x.name] = { stack: x.stack - an, bet: 0, fold: false, allin: false, shown: false }; pot += an; });
    function nb(st) { return st === 'flop' ? 3 : st === 'turn' ? 4 : st === 'river' || st === 'sd' || st === 'end' ? 5 : 0; }
    function snap(txt, who, st, extra) { var c = {}; order.forEach(function (n) { var q = S[n]; c[n] = { stack: q.stack, bet: q.bet, fold: q.fold, allin: q.allin, shown: q.shown }; }); steps.push({ S: c, pot: pot, board: (h.board || []).slice(0, Math.min(nb(st), (h.board || []).length)), txt: txt, who: who || null, st: st, win: extra || null }); }
    function collect() { order.forEach(function (n) { pot += S[n].bet; S[n].bet = 0; }); cur = {}; }
    h.acts.filter(function (a) { return a.blind; }).forEach(function (a) { var q = S[a.p]; var add = Math.min(a.to, q.stack); q.stack -= add; q.bet += add; cur[a.p] = add; if (!q.stack) q.allin = true; });
    snap('Antes et blindes posées' + (h.ante ? ' (ante ' + h.ante + ', blindes ' + h.sb + '/' + h.bb + ')' : ' (blindes ' + h.sb + '/' + h.bb + ')') + '. Les cartes sont distribuées.', null, 'pre');
    var VB = { fold: 'se couche', check: 'checke', call: 'paie', bet: 'mise', raise: 'relance à' };
    h.acts.forEach(function (a) {
      if (a.blind) return;
      if (a.s !== street) { collect(); street = a.s; snap((STR[street] || street) + '.', null, street); }
      var q = S[a.p], add = 0;
      if (a.a === 'fold') q.fold = true;
      else if (a.a === 'call' || a.a === 'bet') add = a.amt;
      else if (a.a === 'raise') add = (a.to || 0) - (cur[a.p] || 0);
      add = Math.max(0, Math.min(add, q.stack)); q.stack -= add; q.bet += add; cur[a.p] = (cur[a.p] || 0) + add;
      if (a.allin || (q.stack === 0 && add > 0)) q.allin = true;
      var amt = a.a === 'raise' ? ' ' + PA.fmt(cur[a.p]) : (a.a === 'bet' || a.a === 'call') ? ' ' + PA.fmt(a.amt) : '';
      snap((map[a.p] || a.p) + ' (' + (h.pos[a.p] || '') + ') ' + VB[a.a] + amt + (a.allin ? ' — tapis !' : '') + (amt ? ' <span class="muted">(' + bbs((a.a === 'raise' ? cur[a.p] : a.amt) / h.bb) + ')</span>' : ''), a.p, street);
    });
    collect();
    var bd = (h.board || []).length, shown = nb(street);
    ['flop', 'turn', 'river'].forEach(function (st) { if (nb(st) > shown && nb(st) <= bd) { shown = nb(st); snap((STR[st] || st) + ' (tout le monde est à tapis).', null, st); } });
    if (h.sd) { Object.keys(h.shown).forEach(function (n) { if (S[n]) S[n].shown = true; }); snap('Abattage : ' + Object.keys(h.shown).map(function (n) { return (map[n] || n) + ' montre ' + cardsTxtPlain(h.shown[n]); }).join(', ') + '.', null, 'sd'); }
    var W = Object.keys(h.won); W.forEach(function (n) { if (S[n]) S[n].stack += h.won[n]; }); var potEnd = pot; pot = 0;
    snap(W.map(function (n) { return '<b>' + U().esc(map[n] || n) + '</b> gagne ' + PA.fmt(h.won[n]) + ' <span class="muted">(' + bbs(h.won[n] / h.bb) + ')</span>'; }).join(' · ') + (potEnd ? '' : ''), null, h.sd ? 'sd' : (street || 'pre'), W);
    return steps;
  }
  function cardsTxtPlain(c) { return c ? c.replace(/T/g, '10').replace(/s\b/g, '♠').replace(/h\b/g, '♥').replace(/d\b/g, '♦').replace(/c\b/g, '♣') : ''; }
  function pcs(c, back) {
    if (back) return '<div class="pcs back"></div>';
    var su = SUIT[c[1]] || ['?', 0];
    return '<div class="pcs' + (su[1] ? ' red' : '') + '"><span>' + (c[0] === 'T' ? '10' : c[0]) + '</span><span>' + su[0] + '</span></div>';
  }
  function pcm(c) { var su = SUIT[c[1]] || ['?', 0]; return '<div class="pcm' + (su[1] ? ' red' : '') + '"><span class="r">' + (c[0] === 'T' ? '10' : c[0]) + '</span><span class="s">' + su[0] + '</span></div>'; }
  function feltHtml(b, map, st, view, all) {
    var ui = U(), h = b.h;
    var nmax = Math.max(h.max || 6, h.seats.length), mySeat = (h.seats.filter(function (x) { return x.name === view; })[0] || h.seats[0]).seat;
    var narrow = (window.innerWidth || 1000) < 700, RX = narrow ? 40 : 44, RY = narrow ? 41 : 42;
    var out = '<div class="felt2 t-' + (((PA.player() || {}).settings || {}).tableTheme || 'vert') + (window.PA_T3D ? PA_T3D.cls() : '') + '"><div class="rail"></div>';
    h.seats.forEach(function (x) {
      var idx = ((x.seat - mySeat) % nmax + nmax) % nmax, a = (90 + idx * 360 / nmax) * Math.PI / 180, sxy = window.PA_T3D ? PA_T3D.xy(a, narrow, RX, RY) : [50 + RX * Math.cos(a), 50 + RY * Math.sin(a)], px = sxy[0], py = sxy[1];
      var q = st.S[x.name], c = b.cards[x.name], isMe = x.name === view, showC = c && (all || isMe || q.shown || (st.win && h.shown[x.name]));
      var winner = st.win && st.win.indexOf(x.name) >= 0;
      out += '<div class="seat2' + (isMe ? ' hero' : '') + (q.fold ? ' out' : '') + (st.who === x.name || winner ? ' turn' : '') + '" style="left:' + px + '%;top:' + py + '%">';
      if (!isMe && !q.fold) out += '<span class="mc">' + (showC ? c.split(' ').map(function (z) { return pcs(z); }).join('') : pcs('', true) + pcs('', true)) + '</span>';
      else if (!isMe && q.fold && showC && all) out += '<span class="mc" style="opacity:.5">' + c.split(' ').map(function (z) { return pcs(z); }).join('') + '</span>';
      out += '<span class="av">' + ui.esc((map[x.name] || x.name).charAt(0).toUpperCase()) + '</span><span class="nm2">' + ui.esc(map[x.name] || x.name) + '</span><span class="ps' + (h.pos[x.name] === 'BTN' ? ' btn-d' : '') + '">' + (h.pos[x.name] || '') + '</span><span class="st2">' + (q.allin && !st.win ? 'Tapis' : PA.fmt(q.stack)) + ' <span style="opacity:.7">· ' + String(Math.round(q.stack / h.bb * 10) / 10).replace('.', ',') + ' BB</span></span></div>';
      if (q.bet) out += '<div class="bet2" style="left:' + (50 + RX * 0.62 * Math.cos(a)) + '%;top:' + (idx === 0 ? 61 : 50 + RY * 0.58 * Math.sin(a)) + '%">' + PA.fmt(q.bet) + '</div>';
    });
    if (st.pot) out += '<div class="pot2">Pot ' + PA.fmt(st.pot) + ' <small>' + bbs(st.pot / h.bb) + '</small></div>';
    out += '<div class="board2">' + [0, 1, 2, 3, 4].map(function (i) { return st.board[i] ? pcm(st.board[i]) : '<div class="slot"></div>'; }).join('') + '</div>';
    var vq = st.S[view], vc = b.cards[view];
    if (vc && !vq.fold) out += '<div class="mine2">' + vc.split(' ').map(pcm).join('') + '</div>';
    return out + '</div>';
  }
  function replayer(T, M, map) {
    var ui = U(), P = RV.play, b = M.hands[P.i - 1]; if (!b) { RV.play = null; return ''; }
    var h = b.h, steps = P.steps || (P.steps = timeline(b, map)), k = Math.max(0, Math.min(P.k, steps.length - 1)), st = steps[k];
    var me = (HH().loadDB() || {}).hero, view = P.view || (b.cards[me] && b.rec[me] ? me : (M.sharers[0] || h.seats[0].name));
    var out = feltHtml(b, map, st, view, P.all);
    var ctr = '<div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap">' +
      '<button class="btn" data-rv="pk" data-v="0" title="Début" style="min-width:48px">⏮</button><button class="btn" data-rv="pk" data-v="' + (k - 1) + '" title="Action précédente" style="min-width:48px">◀</button>' +
      '<button class="btn gold" data-rv="pauto" style="min-width:64px">' + (P.auto ? '❚❚' : '▶') + '</button>' +
      '<button class="btn" data-rv="pk" data-v="' + (k + 1) + '" title="Action suivante" style="min-width:48px">▶▏</button><button class="btn" data-rv="pk" data-v="' + (steps.length - 1) + '" title="Fin" style="min-width:48px">⏭</button></div>';
    var pr = '<div style="height:4px;background:var(--line);border-radius:2px"><div style="height:4px;width:' + Math.round(k / Math.max(1, steps.length - 1) * 100) + '%;background:var(--gold);border-radius:2px"></div></div>';
    var info = '<div class="card" style="text-align:center;min-height:48px">' + st.txt + '</div>';
    var opts = '<div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap"><button class="btn" data-rv="pspeed" style="min-height:38px">Vitesse ×' + (P.speed || 1) + '</button><button class="btn" data-rv="pall" style="min-height:38px">' + (P.all ? '🂠 Comme à la table' : '🃏 Montrer toutes les cartes connues') + '</button></div>';
    var who = '<div class="seg">' + h.seats.filter(function (x) { return b.cards[x.name]; }).map(function (x) { return '<button class="' + (x.name === view ? 'on' : '') + '" data-rv="pview" data-v="' + ui.esc(x.name) + '">Vu par ' + ui.esc(map[x.name] || x.name) + '</button>'; }).join('') + '</div>';
    var nav = '<div class="row" style="justify-content:space-between;gap:6px"><button class="btn" data-rv="phand" data-v="' + (P.i - 1) + '"' + (P.i <= 1 ? ' disabled' : '') + '>‹ Main précédente</button><button class="btn" data-rv="phand" data-v="' + (P.i + 1) + '"' + (P.i >= M.hands.length ? ' disabled' : '') + '>Main suivante ›</button></div>';
    var head = '<div class="row" style="justify-content:space-between;align-items:center"><button class="back" data-rv="pclose">‹ Retour</button><span class="small muted">Main ' + b.i + ' / ' + M.hands.length + ' · niveau ' + (h.level || '?') + ' · ' + h.sb + '/' + h.bb + (h.ante ? ' (' + h.ante + ')' : '') + ' · ' + h.date.slice(11, 16) + '</span></div>';
    var verdicts = k === steps.length - 1 ? Object.keys(b.rec).filter(function (n) { return b.rec[n].cmp; }).map(function (n) { var r = b.rec[n], vf = VFR[r.cmp.verdict] || VFR.other; return '<div class="small">' + ui.esc(map[n] || n) + ' (' + r.h + ', ' + r.p + ') : <b style="color:' + vf[1] + '">' + vf[0] + '</b>' + (r.cmp.verdict === 'ok' ? '' : ' — la range du club dit de ' + (WANT[r.cmp.want] || r.cmp.want)) + '</div>'; }).join('') : '';
    return '<div class="stack rvp">' + head + '<div class="rvp-g"><div class="rvp-l stack">' + out + pr + '</div><div class="rvp-r stack">' + info + ctr + opts + (who.indexOf('<button') >= 0 ? who : '') + (verdicts ? '<div class="card stack" style="gap:4px"><b class="small">Avant le flop, face à la range du club</b>' + verdicts + '</div>' : '') + nav + '</div></div></div>';
  }
  /* ---------- « Mes vraies mains » : une série automatique tirée des mains de chacun (Review de tournoi)
     + des séries perso commentées (fichier « Mes vraies mains – pseudo », jamais dans le code de l'appli) ---------- */
  var MF = { src: null, i: -1, ans: null, k: null, score: [], cache: {}, packs: null, pcTried: false, msg: null };
  function pkey() { var p = PA.player(); return 'pa2perso_' + (p ? p.id : 'x'); }
  function loadPacks() { var S = window.PA_STORE, v = S ? S.get(pkey()) : null; return v || []; }
  function savePacks(L) { if (window.PA_STORE) window.PA_STORE.set(pkey(), L); }
  function myName() { return (HH().loadDB() || {}).hero || null; }
  function isPack(o) { return o && o.type === 'pa-mesfuites' && o.ex && o.hands; }
  function allPacks() {
    var L = loadPacks().slice(), me = myName();
    (MF.packs || []).forEach(function (pk) { if (isPack(pk) && (!pk.pseudo || !me || pk.pseudo === me) && !L.some(function (x) { return x.id === pk.id && x.maj >= pk.maj; })) { L = L.filter(function (x) { return x.id !== pk.id; }); L.push(pk); } });
    return L;
  }
  function pcPacks() {
    if (MF.pcTried || !/^127\.0\.0\.1$/.test(location.hostname)) return; MF.pcTried = true;
    fetch('/api/perso', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && j.packs && j.packs.length) { MF.packs = j.packs; U().render(); } }).catch(function () {});
  }
  function handFromText(key, t, hero) {
    if (MF.cache[key]) return MF.cache[key];
    var h = HH().parseFile(t)[0]; if (!h) return null;
    var b = { h: h, cards: {}, from: {}, rec: {}, i: 0 }; b.cards[h.hero] = h.cards; b.from[h.hero] = 1;
    Object.keys(h.shown).forEach(function (n) { if (!b.cards[n]) b.cards[n] = h.shown[n]; });
    return (MF.cache[key] = withSteps(b, hero || h.hero));
  }
  function withSteps(b, hero) {
    var map = {}; b.h.seats.forEach(function (x) { map[x.name] = x.name; });
    var steps = timeline(b, map), seen = -1, dec = [];
    steps.forEach(function (st, i) { if (st.who === hero) { seen++; dec[seen] = i; } });
    return { b: b, map: map, steps: steps, dec: dec, hero: hero };
  }
  var CODE = { fold: 'Se coucher', call: 'Payer', limp: 'Payer', check: 'Checker', raise: 'Relancer', fourbet: 'Relancer', allin: 'Tapis' };
  function cat(cards, board) {
    var R = window.PA_RIVER; if (!R || !cards || !board || board.length < 3) return -1;
    try { return Math.floor(R.eval7(cards.split(' ').concat(board).map(function (c) { return R.cid(c); })) / 371293); } catch (e) { return -1; }
  }
  // série automatique : les écarts repérés dans les tournois de la Review où le joueur a son fichier
  function autoSeries(prof) {
    var d = load(), me = myName(), out = [];
    Object.keys(d.tours).forEach(function (tid) {
      var T = d.tours[tid], who = me && T.files[me] ? me : (Object.keys(T.files).length === 1 ? Object.keys(T.files)[0] : null); if (!who) return;
      var M = build(T, prof), lab = (T.name || '') + ' ' + (T.date || '').slice(0, 10).split('-').reverse().slice(0, 2).join('/');
      M.hands.forEach(function (b) {
        if (!b.from[who]) return; var r = b.rec[who]; if (!r) return;
        var h = b.h, mine = h.acts.filter(function (a) { return !a.blind && a.p === who; }); if (!mine.length) return;
        var key = tid + '|' + h.id, HS = null; function H() { return HS || (HS = MF.cache[key] || (MF.cache[key] = withSteps(b, who))); }
        var stBB = Math.round(r.st * 10) / 10, posTxt = r.p, hand = r.h;
        // 1. avant le flop : écart avec la range du club
        if (r.cmp && r.cmp.verdict !== 'ok' && r.cmp.want) {
          var want = CODE[r.cmp.want] || 'Relancer', did = CODE[mine[0].a === 'raise' && mine[0].allin ? 'allin' : mine[0].a] || 'Payer';
          if (want !== did) {
            var opts = r.cx === 'unopened' ? ['Se coucher', 'Relancer', 'Tapis'] : ['Se coucher', 'Payer', 'Relancer', 'Tapis'];
            if (opts.indexOf(want) < 0) opts.push(want); if (opts.indexOf(did) < 0) opts.push(did);
            var th = stBB < 20 && r.p === 'BB' && did === 'Payer' ? 'Sous 20 BB en grosse blinde' : did === 'Se coucher' ? 'Main jetée à tort' : want === 'Se coucher' ? 'Main jouée en trop' : 'Autre action avant le flop';
            var why = 'Avec ' + hand + ' en ' + posTxt + ' à ' + String(stBB).replace('.', ',') + ' BB, la range du club dit : ' + want.toLowerCase() + '.' + (th === 'Sous 20 BB en grosse blinde' ? ' Sous 20 BB, en grosse blinde, on ne défend pas en payant : tapis (re-shove) ou se coucher.' : want === 'Se coucher' ? ' Cette main est hors de la range ici : la jouer coûte des jetons à long terme.' : did === 'Se coucher' ? ' Cette main fait partie de la range ici : en la jetant, tu laisses passer un coup rentable.' : ' Avec cette main, l’action du club n’est pas celle que tu as choisie : ' + did.toLowerCase() + '.');
            out.push({ src: lab, H: H, n: 0, th: th, q: 'Tu as ' + hand + ' en ' + posTxt + ', ' + String(stBB).replace('.', ',') + ' BB. Que fais-tu ?', o: opts.map(function (t) { return { t: t, v: t === want ? 'bon' : 'non' }; }), why: why });
          }
        }
        // 2. sous 25 BB : sur-relance qui n'est pas un tapis
        var pre = h.acts.filter(function (a) { return a.s === 'pre' && !a.blind; }), nr = 0, opener = null;
        pre.forEach(function (a, ix) {
          if (a.a !== 'raise') return; nr++;
          if (nr === 1) opener = a.p;
          if (nr === 2 && a.p === who && !a.allin && r.st < 25) {
            var n0 = mine.indexOf(a);
            out.push({ src: lab, H: H, n: n0, th: 'Sous 25 BB : 3-bet = tapis', q: (opener || 'Un joueur') + ' ouvre. Tu as ' + hand + ' et ' + String(stBB).replace('.', ',') + ' BB. Que fais-tu ?', o: [{ t: 'Payer', v: 'non' }, { t: 'Sur-relancer petit', v: 'non' }, { t: 'Tapis', v: 'bon' }, { t: 'Se coucher', v: 'non' }], why: 'Sous 25 BB, une sur-relance engage déjà une grosse part de ton tapis : on fait tapis directement. Il ne peut plus te faire lâcher, et toi tu ne joues pas un flop hors de position avec peu de jetons.' });
          }
        });
        var pfa = null; pre.forEach(function (a) { if (a.a === 'raise') pfa = a.p; });
        // 3. après le flop : donk au flop, check d'une main énorme avec un tapis court, monstre jeté
        var Hs = null;
        mine.forEach(function (a, n) {
          if (a.s === 'pre') return;
          var bd = (h.board || []).slice(0, a.s === 'flop' ? 3 : a.s === 'turn' ? 4 : 5), c = b.cards[who], k = cat(c, bd);
          if (a.s === 'flop' && a.a === 'bet' && pfa && pfa !== who) {
            var before = h.acts.filter(function (x) { return x.s === 'flop' && h.acts.indexOf(x) < h.acts.indexOf(a); });
            if (!before.some(function (x) { return x.p === pfa; }) && k < 4)
              out.push({ src: lab, H: H, n: n, th: 'Donk bet au flop', q: 'Tu as payé avant le flop et tu parles en premier au flop. Que fais-tu ?', o: [{ t: 'Check (puis payer ou check-raise)', v: 'bon' }, { t: 'Miser', v: 'non' }, { t: 'Tapis', v: 'non' }], why: 'Quand tu as payé la relance, le relanceur a en moyenne la main la plus forte et il mise souvent : on checke par défaut. Tu payes avec tes mains moyennes et tu fais check-raise avec tes mains très fortes et tes gros tirages.' });
          }
          if ((a.a === 'check') && (a.s === 'turn' || a.s === 'flop') && k >= 4) {
            Hs = Hs || H(); var si = Hs.dec[n], st0 = si > 0 ? Hs.steps[si - 1] : null;
            if (st0 && st0.S[who] && st0.S[who].stack <= st0.pot * 1.1)
              out.push({ src: lab, H: H, n: n, th: 'Main énorme, tapis court', q: 'Ta main est presque imbattable et ton tapis est plus petit que le pot. Que fais-tu ?', o: [{ t: 'Check', v: 'non' }, { t: 'Miser un tiers du pot', v: 'ok' }, { t: 'Tapis', v: 'bon' }], why: 'Quand ton tapis est plus petit que le pot et que ta main est très forte, tu mets tout tout de suite : tu te fais payer par ses mains moyennes et tu ne lui laisses pas de carte gratuite pour te dépasser.' });
          }
          if (a.a === 'fold' && k >= 3 && (k >= 4 || (c && c[0] === c[3]))) {
            out.push({ src: lab, H: H, n: n, th: 'Ne pas jeter un monstre', q: 'On te relance ou on te mise dessus. Tu as ' + (k >= 4 ? 'une main très forte' : 'un brelan servi (paire en main)') + '. Que fais-tu ?', o: [{ t: 'Se coucher', v: 'non' }, { t: 'Payer', v: 'bon' }, { t: 'Relancer', v: 'ok' }], why: 'Une main de cette force se couche très rarement : compte les mains qui te battent vraiment sur ce tableau, elles sont presque toujours bien moins nombreuses que celles qui te paient ou qui bluffent.' });
          }
        });
      });
    });
    return out;
  }
  function packSeries(pk) {
    return pk.ex.map(function (e) { return { src: pk.titre || ('Série de ' + (pk.pseudo || '')), H: function () { return handFromText(pk.id + '|' + e.k, pk.hands[e.k], pk.pseudo); }, n: e.n, th: e.th, q: e.q, o: e.o, why: e.why }; });
  }
  function curSeries(prof) {
    if (MF.src === 'auto') return autoSeries(prof);
    var pk = allPacks().filter(function (x) { return x.id === MF.src; })[0]; return pk ? packSeries(pk) : [];
  }
  function importPack(text) {
    var o; try { o = JSON.parse(text); } catch (e) { o = null; }
    if (!isPack(o)) { MF.msg = 'Ce fichier n’est pas une série « Mes vraies mains ».'; return; }
    var L = loadPacks().filter(function (x) { return x.id !== o.id; }); L.push(o); savePacks(L); MF.msg = 'Série ajoutée : ' + (o.titre || o.id) + ' (' + o.ex.length + ' coups).';
  }
  function mfView() {
    var ui = U(), p = PA.player(), prof = (p && p.profile) || 'perso';
    if (window.PA_STORE && !window.PA_STORE.ready()) { window.PA_STORE.whenReady(function () { ui.render(); }); return ui.shell('entrainer', '<div class="stack"><h1>Mes vraies mains</h1><div class="skel-w" role="status"><p class="muted">Chargement…</p><div class="skel"></div><div class="skel"></div><div class="skel s2"></div></div></div>'); }
    pcPacks();
    var top = '<button class="back" data-rv="mfhome">‹ ' + (MF.src ? 'Mes vraies mains' : 'S’entraîner') + '</button><h1>Mes vraies mains</h1>';
    if (!MF.src) {
      var A = autoSeries(prof), P = allPacks();
      var h = '<div class="stack">' + top.replace('data-rv="mfhome"', 'data-act="nav" data-v="entrainer"') + ui.yo('Tes propres coups, arrêtés au moment de ta décision : tu choisis, je te dis ce qu’il fallait faire et pourquoi, puis tu vois la suite de la main.');
      h += '<div class="card stack"><b>Série automatique</b><div class="small muted">' + (A.length ? A.length + ' coup' + (A.length > 1 ? 's' : '') + ' repéré' + (A.length > 1 ? 's' : '') + ' dans tes tournois de la Review : écarts avec la range du club, défense sous 20 BB, 3-bet sous 25 BB, donk bet, main énorme non jouée, monstre jeté.' : 'Ajoute tes fichiers de tournoi Winamax dans Analyser › Review de tournoi : je repère automatiquement tes coups à retravailler.') + '</div>' + (A.length ? '<button class="btn gold" data-rv="mfsrc" data-v="auto">Commencer (' + A.length + ')</button>' : '<a class="btn" href="#review">Aller à la Review de tournoi</a>') + '</div>';
      P.forEach(function (pk) { h += '<div class="card stack" style="border-color:var(--gold)"><b>' + ui.esc(pk.titre || 'Ma série commentée') + '</b><div class="small muted">' + pk.ex.length + ' coups commentés' + (pk.maj ? ' · mise à jour du ' + pk.maj.split('-').reverse().join('/') : '') + '</div><button class="btn gold" data-rv="mfsrc" data-v="' + ui.esc(pk.id) + '">Commencer</button></div>'; });
      h += '<div class="card stack"><b>Série commentée perso</b><div class="small muted">Si on t’a préparé un fichier « Mes vraies mains » (analyse détaillée de tes tournois), ajoute-le ici. Sur PC, il est lu tout seul dans Mon Drive › Poker Academy › Perso.</div><label class="btn" style="cursor:pointer">Importer un fichier<input type="file" id="mfFile" accept=".json,application/json" style="display:none"></label>' + (MF.msg ? '<div class="small">' + ui.esc(MF.msg) + '</div>' : '') + '</div>';
      return ui.shell('entrainer', h + '</div>');
    }
    var E = curSeries(prof);
    if (MF.i < 0) { MF.i = 0; MF.ans = null; MF.k = null; MF.score = []; }
    if (!E.length) { MF.src = null; return mfView(); }
    if (MF.i >= E.length) {
      var ok = MF.score.filter(function (x) { return x === 'bon'; }).length, mid = MF.score.filter(function (x) { return x === 'ok'; }).length;
      var bad = E.filter(function (e, i) { return MF.score[i] === 'non'; }).map(function (e) { return e.th; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
      return ui.shell('entrainer', '<div class="stack">' + top + '<div class="card stack" style="text-align:center"><div style="font-size:42px;color:var(--gold);font-weight:800">' + ok + ' / ' + E.length + '</div><div class="small muted">bonnes réponses' + (mid ? ', plus ' + mid + ' acceptable' + (mid > 1 ? 's' : '') : '') + '</div></div>' +
        (bad.length ? ui.yo('À retravailler : ' + bad.join(', ') + '.') : ui.yo('Parfait : toutes ces fuites sont corrigées.')) + '<button class="btn gold" data-rv="mfgo">Recommencer</button><button class="btn" data-rv="mfhome">Retour</button></div>');
    }
    var e = E[MF.i], H = e.H(); if (!H || H.dec[e.n] === undefined) { MF.i++; return mfView(); }
    var di = H.dec[e.n], at = MF.k === null ? Math.max(0, di - 1) : MF.k, st = H.steps[at], h = H.b.h;
    var head = '<div class="row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><span class="chip">' + ui.esc(e.th) + '</span><span class="small muted">' + (MF.i + 1) + ' / ' + E.length + ' · ' + ui.esc(e.src) + ' · ' + h.sb + '/' + h.bb + '</span></div>';
    var out = '<div class="stack rvp rvp-mf">' + top + head + feltHtml(H.b, H.map, st, H.hero, MF.ans !== null) + '<div class="card" style="text-align:center;min-height:40px">' + st.txt + '</div>';
    if (MF.ans === null) {
      out += '<div class="card stack"><b>' + ui.esc(e.q) + '</b>' + e.o.map(function (o, j) { return '<button class="btn" data-rv="mfans" data-v="' + j + '" style="justify-content:flex-start">' + ui.esc(o.t) + '</button>'; }).join('') + '</div>';
    } else {
      var me = e.o[MF.ans], best = e.o.filter(function (o) { return o.v === 'bon'; })[0], col = me.v === 'bon' ? '#4fe08f' : me.v === 'ok' ? '#ffd43b' : '#ff8080';
      out += '<div class="card stack" style="border-color:' + col + '"><b style="color:' + col + '">' + (me.v === 'bon' ? 'Bonne réponse' : me.v === 'ok' ? 'Acceptable' : 'Pas ici') + ' : ' + ui.esc(me.t) + '</b>' + (me.v !== 'bon' && best ? '<div class="small">Le mieux : <b>' + ui.esc(best.t) + '</b></div>' : '') + '<div>' + e.why + '</div></div>';
      out += '<div class="small muted" style="text-align:center">Ce que tu as joué : ' + H.steps[di].txt + '</div>';
      out += '<div class="row" style="justify-content:center;gap:6px"><button class="btn" data-rv="mfk" data-v="' + (at - 1) + '"' + (at <= 0 ? ' disabled' : '') + '>◀</button><span class="small muted" style="align-self:center">' + (MF.k === null ? 'Voir la suite de la main' : 'Action ' + (at + 1) + ' / ' + H.steps.length) + '</span><button class="btn" data-rv="mfk" data-v="' + (at + 1) + '"' + (at >= H.steps.length - 1 ? ' disabled' : '') + '>▶</button></div>';
      out += '<button class="btn gold" data-rv="mfnext">' + (MF.i + 1 < E.length ? 'Exercice suivant' : 'Voir mon score') + '</button>';
    }
    return ui.shell('entrainer', out + '</div>');
  }
  document.addEventListener('change', function (e) { if (e.target && e.target.id === 'mfFile' && e.target.files && e.target.files[0]) { var r = new FileReader(); r.onload = function () { importPack(String(r.result)); U().render(); }; r.readAsText(e.target.files[0], 'utf-8'); } });
  var TICK = null;
  function tick() {
    clearTimeout(TICK); TICK = null;
    if (!RV.play || !RV.play.auto || !/^#review/.test(location.hash)) return;
    TICK = setTimeout(function () {
      if (!RV.play || !RV.play.auto) return;
      var n = (RV.play.steps || []).length; if (RV.play.k >= n - 1) { RV.play.auto = false; U().render(); return; }
      RV.play.k++; U().render(); tick();
    }, 1300 / (RV.play.speed || 1));
  }
  function view() {
    var ui = U();
    if (window.PA_STORE && !window.PA_STORE.ready()) { window.PA_STORE.whenReady(function () { ui.render(); }); return ui.shell('analyser', '<div class="stack"><h1>Review de tournoi</h1><div class="skel-w" role="status"><p class="muted">Chargement…</p><div class="skel"></div><div class="skel"></div><div class="skel s2"></div></div></div>'); }
    var p = PA.player(), prof = (p && p.profile) || 'perso', d = load(), T = RV.tid && d.tours[RV.tid];
    if (T && RV.play) { var M0 = build(T, prof); var html = replayer(T, M0, nameMap(M0)); if (html) { setTimeout(tick, 0); return ui.shell('analyser', html); } }
    var body = '<div class="stack"><a class="back" href="#analyser">‹ Analyser</a><h1>Review de tournoi</h1>' + (T ? tourView(T, prof) : listView()) + '</div>';
    return ui.shell('analyser', body);
  }

  /* ---------- Actions ---------- */
  function readList(list) {
    var files = Array.prototype.filter.call(list, function (f) { return /\.txt$/i.test(f.name); }); if (!files.length) return;
    var texts = [], left = files.length;
    files.forEach(function (f) { var r = new FileReader(); r.onload = function () { texts.push(String(r.result)); done(); }; r.onerror = done; r.readAsText(f, 'utf-8'); });
    function done() { if (--left > 0) return; addTexts(texts); RV.tab = 'joueurs'; U().render(); }
  }
  function share(T, me) {
    var txt = T.files[me], name = (T.name || 'tournoi').replace(/[^\w-]+/g, '_') + '_' + me.replace(/[^\w-]+/g, '_') + '.txt';
    var sums = T.sums[me]; // le résumé est recomposé à partir des places connues
    if (window.PAAndroid && window.PAAndroid.shareFile) { window.PAAndroid.shareFile(btoa(unescape(encodeURIComponent(txt))), name, 'text/plain'); return; }
    try { var f = new File([txt], name, { type: 'text/plain' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: T.name }).catch(function () {}); return; } } catch (e) {}
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    void sums;
  }
  document.addEventListener('change', function (e) { if (e.target && e.target.id === 'rvFiles' && e.target.files) readList(e.target.files); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-rv]') : null; if (!t) return;
    var a = t.getAttribute('data-rv'), v = t.getAttribute('data-v'), d = load(), T = RV.tid && d.tours[RV.tid];
    if (a.indexOf('mf') !== 0 && a !== 'pk' && a !== 'pauto' && a !== 'pspeed' && a !== 'pall' && a !== 'pview' && RV.play && a !== 'phand' && a !== 'pclose') RV.play = null;
    if (a === 'tour') { RV.tid = v; RV.tab = 'joueurs'; RV.who = null; RV.open = null; RV.msg = null; }
    else if (a === 'back') { RV.tid = null; RV.msg = null; }
    else if (a === 'tab') { RV.tab = v; }
    else if (a === 'who') { RV.who = RV.who === v ? null : v; }
    else if (a === 'whohands') { RV.who = v; RV.tab = 'mains'; RV.filt = 'tout'; RV.open = null; window.scrollTo(0, 0); }
    else if (a === 'whof') { RV.who = v || null; RV.open = null; }
    else if (a === 'filt') { RV.filt = v; RV.open = null; }
    else if (a === 'open') { RV.open = RV.open === +v ? null : +v; }
    else if (a === 'nick') { RV.nick = !RV.nick; }
    else if (a === 'mfsrc') { MF.src = v; MF.i = -1; MF.cache = {}; window.scrollTo(0, 0); }
    else if (a === 'mfhome') { if (!MF.src) { location.hash = '#entrainer'; return; } MF.src = null; MF.i = -1; MF.msg = null; }
    else if (a === 'mfgo') { MF.i = 0; MF.ans = null; MF.k = null; MF.score = []; window.scrollTo(0, 0); }
    else if (a === 'mfans') { if (MF.ans === null) { var E0 = curSeries((PA.player() || {}).profile || 'perso'); MF.ans = +v; MF.score[MF.i] = E0[MF.i].o[+v].v; } }
    else if (a === 'mfk') { var E1 = curSeries((PA.player() || {}).profile || 'perso'), Hk = E1[MF.i].H(); MF.k = Math.max(0, Math.min(+v, Hk.steps.length - 1)); }
    else if (a === 'mfnext') { MF.i++; MF.ans = null; MF.k = null; window.scrollTo(0, 0); }
    else if (a === 'play') { RV.play = { i: +v, k: 0, auto: true, speed: 1, all: true }; window.scrollTo(0, 0); }
    else if (a === 'pclose') { RV.open = RV.play ? RV.play.i : RV.open; RV.play = null; }
    else if (a === 'pk') { if (RV.play) { RV.play.k = Math.max(0, Math.min(+v, (RV.play.steps || []).length - 1)); RV.play.auto = false; } }
    else if (a === 'pauto') { if (RV.play) { if (RV.play.k >= (RV.play.steps || []).length - 1) RV.play.k = 0; RV.play.auto = !RV.play.auto; } }
    else if (a === 'pspeed') { if (RV.play) RV.play.speed = { 1: 2, 2: 0.5, 0.5: 1 }[RV.play.speed || 1]; }
    else if (a === 'pall') { if (RV.play) RV.play.all = !RV.play.all; }
    else if (a === 'pview') { if (RV.play) RV.play.view = v; }
    else if (a === 'phand') { var M1 = build(T, (PA.player() || {}).profile || 'perso'); if (+v >= 1 && +v <= M1.hands.length) RV.play = { i: +v, k: 0, auto: true, speed: RV.play ? RV.play.speed : 1, all: RV.play ? RV.play.all : true, view: RV.play ? RV.play.view : null }; }
    else if (a === 'del') { if (T) { delete d.tours[RV.tid]; save(d); RV.tid = null; } }
    else if (a === 'share') { var me = (HH().loadDB() || {}).hero; if (T && T.files[me]) share(T, me); return; }
    else if (a === 'copy') { if (T) { var M = build(T, (PA.player() || {}).profile || 'perso'), txt = bilanText(T, M, nameMap(M)); try { navigator.clipboard.writeText(txt); RV.msg = 'Bilan copié : colle-le dans Messenger.'; } catch (er) { RV.msg = txt; } RV.tab = 'ajout'; } }
    else if (a === 'pclist') {
      fetch('/api/winamax', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (L) {
        var fs = (L.files || []).filter(function (f) { return /\.txt$/i.test(f.p) && !/summary/i.test(f.p) && /\d{8}_/.test(f.p); }).sort(function (x, y) { return (y.m || 0) - (x.m || 0); }).slice(0, 10);
        RV.pc = fs.map(function (f) { var nm = f.p.split(/[\\/]/).pop(); var mm = /^(\d{4})(\d\d)(\d\d)_(.*?)_\d+__/.exec(nm); return { p: f.p, label: mm ? mm[3] + '/' + mm[2] + ' · ' + mm[4].replace(/_/g, ' ') : nm }; });
        RV.msg = RV.pc.length ? null : 'Aucun fichier de tournoi trouvé sur ce PC.'; U().render();
      }).catch(function () { RV.msg = 'Le dossier Winamax n’est pas lisible ici.'; U().render(); });
      return;
    }
    else if (a === 'pcget') {
      var f = RV.pc && RV.pc[+v]; if (!f) return;
      var sp = f.p.replace(/\.txt$/i, '_summary.txt');
      Promise.all([f.p, sp].map(function (p) { return fetch('/api/winamax/file?p=' + encodeURIComponent(p), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }); }))
        .then(function (T2) { addTexts(T2.filter(Boolean)); RV.pc = null; RV.tab = 'joueurs'; U().render(); });
      return;
    }
    else return;
    U().render();
  });
  window.PA_REVIEW = { mesfuites: function () { return mfView(); }, view: view, _add: addTexts, _build: build, _load: load };
})();
