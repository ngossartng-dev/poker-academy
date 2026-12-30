/* Poker Academy v2.0 — interface */
(function () {
  'use strict';
  var PA = window.PA, $ = function (s, r) { return (r || document).querySelector(s); };
  var VERSION = '4.17.1';
  var EMBED = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- Icônes ---------- */
  var IC = {
    clock: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
    home: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>',
    book: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2zM20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z"/></svg>',
    cards: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="10" height="15" rx="2"/><path d="M14 7.5l4.2 1.6a1.5 1.5 0 0 1 .9 1.9l-3.6 9"/></svg>',
    club: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.9.3 5 2.5 5 5.8"/></svg>',
    chart: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    user: '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M4 21C4 16.5 7.5 14 12 14C16.5 14 20 16.5 20 21" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    grid: '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><rect x="1" y="1" width="6" height="6" rx="1" fill="#2f9e44"/><rect x="8" y="1" width="6" height="6" rx="1" fill="#2f9e44"/><rect x="15" y="1" width="6" height="6" rx="1" fill="#1c7ed6"/><rect x="1" y="8" width="6" height="6" rx="1" fill="#e03131"/><rect x="8" y="8" width="6" height="6" rx="1" fill="#2f9e44"/><rect x="15" y="8" width="6" height="6" rx="1" fill="#adb5bd"/><rect x="1" y="15" width="6" height="6" rx="1" fill="#1c7ed6"/><rect x="8" y="15" width="6" height="6" rx="1" fill="#adb5bd"/><rect x="15" y="15" width="6" height="6" rx="1" fill="#adb5bd"/></svg>',
    arrow: '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19M13 6L19 12L13 18" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5V19L19 12Z" fill="#e8b84a"/></svg>',
    spade: '<svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 1C10 1 1 8.5 1 13.2C1 16 3.2 18 5.8 18C7.4 18 8.7 17.2 9.4 16L8 21H12L10.6 16C11.3 17.2 12.6 18 14.2 18C16.8 18 19 16 19 13.2C19 8.5 10 1 10 1Z" fill="#0b0b0d"/></svg>'
  };
  var YO_SVG = '<svg width="44" height="44" viewBox="0 0 40 40" role="img" aria-label="Yo, le coach"><path d="M9 17C9 10.5 14 7 20 7C26 7 31 10.5 31 17Z" fill="#e8b84a"/><path d="M29 16.5H36" stroke="#e8b84a" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="22" r="8" fill="#e8c9a8"/><rect x="13" y="19.5" width="6" height="4" rx="1.5" fill="#0b0b0d"/><rect x="21" y="19.5" width="6" height="4" rx="1.5" fill="#0b0b0d"/><path d="M19 21.5H21" stroke="#0b0b0d" stroke-width="1.5"/><path d="M8 38C8 31.5 13.5 29 20 29C26.5 29 32 31.5 32 38Z" fill="#2e2e35"/></svg>';
  function yo(msg) { return '<div class="yo"><div class="av">' + YO_SVG + '</div><div class="stack" style="gap:4px;min-width:0"><span class="who">Yo</span><span>' + msg + '</span></div></div>'; }
  function logo() { return '<img class="club-medal" src="img/club-medal.png" alt="VIPoker Vire Normandie" width="46" height="46">'; } // médaillon du club (VIPoker Vire Normandie)

  /* ---------- Cartes ---------- */
  var SUITS = [['♠', false], ['♥', true], ['♦', true], ['♣', false]];
  function dealHand(h) {
    var a = h[0], b = h[1], s1 = Math.floor(Math.random() * 4), s2;
    if (h.length === 2) { s2 = (s1 + 1 + Math.floor(Math.random() * 3)) % 4; }
    else if (h[2] === 's') s2 = s1; else s2 = (s1 + 1 + Math.floor(Math.random() * 3)) % 4;
    return [[a, s1], [b, s2]];
  }
  function rankLabel(r) { return r === 'T' ? '10' : r; }
  function cardHtml(c) { var s = SUITS[c[1]]; return '<div class="pc' + (s[1] ? ' red' : '') + '"><span class="r">' + rankLabel(c[0]) + '</span><span class="s">' + s[0] + '</span></div>'; }
  function handText(cards) { return cards.map(function (c) { var s = SUITS[c[1]]; return rankLabel(c[0]) + '<span style="color:' + (s[1] ? '#ff5a5a' : '#fff') + '">' + s[0] + '</span>'; }).join(' '); }

  /* ---------- Libellés d'actions ---------- */
  function actColor(a, type) {
    if (a === 'fold') return 'a-fold';
    if (a === 'call' || a === 'limp') return 'a-call';
    if (a === 'fourbet') return 'a-three';
    if (a === 'raise') return type === 'def' || type === 'squeeze' ? 'a-three' : 'a-raise';
    if (a === 'allin') return (type === 'def' || type === 'squeeze') ? 'a-three' : 'a-allin';
    return 'a-fold';
  }
  function isoSize(s) { if (s.bvb) return s.bb >= 30 ? 4 : 3; var ip = s.pos !== 'SB' && s.pos !== 'BB'; return (ip ? 3 : 4) + 1; } // chapitre 8 : 3 BB en position, 4 BB des blindes, +1 BB par limper
  function sqzSize(s) { var o = PA.openBB(s.opener, s.bb), v = 4 * o + 1 + (s.pos === 'SB' || s.pos === 'BB' ? 1.5 : 0); return Math.round(v * 2) / 2; } // chapitre 14 : 4 fois l'ouverture + 1 BB par payeur, plus hors position
  function actName(a, s) {
    if (a === 'fold') return 'Se coucher';
    if (a === 'call' && s && s.type === 'iso') return s.pos === 'BB' ? 'Checker' : s.pos === 'SB' ? 'Compléter (limp)' : 'Sur-limper (1 BB)';
    if (s && s.bvb && s.type === 'iso' && a === 'raise') return 'Relancer ' + isoSize(s) + ' BB';
    if (s && s.bvb && s.type === 'def' && a === 'raise') return '3-bet 10,5 BB';
    if (s && s.bvb && s.type === 'def' && a === 'allin') return 'Tapis';
    if (s && s.type === 'iso' && a === 'raise') return 'Isoler ' + isoSize(s) + ' BB';
    if (s && s.type === 'squeeze' && a === 'raise') return 'Squeeze ' + String(sqzSize(s)).replace('.', ',') + ' BB';
    if (s && (s.type === 'iso' || s.type === 'squeeze') && a === 'allin') return s.type === 'iso' ? 'Iso-tapis' : 'Squeeze tapis';
    if (a === 'call') return 'Payer';
    if (a === 'limp') return s && s.pos === 'SB' ? 'Compléter (limp)' : 'Limper (1 BB)';
    if (a === 'fourbet') return '4-bet';
    if (a === 'allin') return s && s.type === 'def' ? '3-bet tapis' : 'Tapis';
    if (a === 'raise') {
      if (s && s.type === 'def') return '3-bet';
      return (s && (s.type === 'open' || s.type === 'push') ? 'Ouvrir ' : 'Relancer ') + openSize(s).toString().replace('.', ',') + ' BB';
    }
    return a;
  }
  function openSize(s) {
    if (!s) return PA.openBB('BTN', 100);
    return PA.openBB(s.pos, s.bb);
  }
  var CSSVAR = { 'a-raise': '#2f9e44', 'a-call': '#1c7ed6', 'a-three': '#e03131', 'a-allin': '#2f9e44', 'a-fold': '#3a3a42' };

  /* ---------- État de l'interface ---------- */
  var ui = { route: 'home', drill: null, sheet: null, onb: { step: 1 }, welcomed: false };
  try { ui.welcomed = sessionStorage.getItem('pa2w') === '1'; } catch (e) {}

  function applySettings() {
    var p = PA.player(); var fs = p ? p.settings.text : 1;
    document.documentElement.style.setProperty('--fs', fs);
    document.body.classList.toggle('lefty', !!(p && p.settings.lefty));
  }
  function vibrate(ms) { var p = PA.player(); if (p && p.settings.vibrate && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
  function go(r) { location.hash = '#' + r; }

  /* ---------- Coquille ---------- */
  var CLUB = !!window.PA_CLUB;
  var NAV = CLUB ? [['home', 'Accueil', 'home'], ['tournoi', 'Tournoi', 'cards'], ['minuteur', 'Chrono', 'clock'], ['classement', 'Championnat', 'chart'], ['reglages', 'Réglages', 'user']]
    : [['home', 'Aujourd’hui', 'home'], ['apprendre', 'Apprendre', 'book'], ['entrainer', 'S’entraîner', 'cards'], ['progres', 'Progrès', 'chart'], ['club', 'Club', 'club']];
  var SHORT = { 'S’entraîner': 'Entraîner', 'Championnat': 'Classement' }; // libellés courts sur petit écran
  function shell(active, body, noFab) {
    if (CLUB) { active = (location.hash || '#home').slice(1).split('?')[0] || 'home'; if (active === 'sauvegarde' || active === 'maj' || active === 'merci' || active === 'guide') active = 'reglages'; noFab = noFab || false; }
    if (!CLUB && /^(analyser|bankroll|review|mestournois|mesfuites|bilan)$/.test(active)) active = 'progres';
    var focus = !!noFab;
    var side = '<nav class="side" aria-label="Navigation principale"><div class="row" style="padding:0 8px 22px">' + logo() + '<span class="disp" style="font-size:26px">Poker<br>Academy</span></div>' +
      (CLUB ? NAV : NAV.concat([['moi', 'Moi', 'user']])).map(function (n) { return '<a href="#' + n[0] + '" class="' + (active === n[0] ? 'on' : '') + '">' + IC[n[2]] + n[1] + '</a>'; }).join('') + '</nav>';
    var nav = '<nav class="nav" aria-label="Navigation principale">' + NAV.map(function (n) { return '<a href="#' + n[0] + '" class="' + (active === n[0] ? 'on' : '') + '">' + IC[n[2]] + (SHORT[n[1]] ? '<span class="nl">' + n[1] + '</span><span class="ns">' + SHORT[n[1]] + '</span>' : n[1]) + '</a>'; }).join('') + '</nav>';
    var fab = '<button class="fab" data-act="range" aria-label="Ouvrir ma range (fais-le glisser pour le déplacer)" title="Ma range"' + fabStyle() + '>' + IC.grid + '<span class="fab-l">Ma range</span></button>';
    var pm = !focus && window.PA_LEARN && window.PA_LEARN.mini ? window.PA_LEARN.mini() : '';
    // barre du haut (appli complète) : marque, recherche, avatar → Moi
    var top = '';
    if (!CLUB && !focus) { var pp = PA.player && PA.player(); var ini = pp && pp.pseudo ? esc(pp.pseudo.trim().charAt(0).toUpperCase()) : '?';
      top = '<header class="topbar"><a class="tb-brand" href="#home"><img src="img/club-medal.png" alt="" width="34" height="34"><span class="tb-bt"><span>Poker <em>Academy</em></span><small>VIPoker Vire Normandie</small></span></a><span style="flex:1"></span><a class="tb-ic tb-yo" href="#yo" aria-label="Demander à Yo" title="Demander à Yo"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1-7 0v-4A3.5 3.5 0 0 1 12 3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></a><button class="tb-ic tb-rg" data-act="range" aria-label="Ma range" title="Ma range">' + IC.grid + '<span>Ma range</span></button><a class="tb-ic" href="#recherche" aria-label="Rechercher" title="Rechercher"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></a><a class="tb-av' + (active === 'moi' ? ' on' : '') + '" href="#moi" aria-label="Moi : mon profil, mes progrès, mes réglages" title="Moi">' + ini + '</a></header>'; }
    return '<div class="app' + (focus ? ' focus' : '') + '">' + side + '<main class="main">' + top + body + '</main></div>' + pm + (focus ? '' : nav) + (CLUB || noFab || top || /^#(tournoi|classement|minuteur|club|ecran|guide|drill|preflop|apresflop|taille|facemise|turnriver|lecture|cas|calcul|choix3b|planquiz|partie|bulle|icm|pko|outs|test|seance|yo|review|arbres)/.test(location.hash) ? '' : fab) + (window.PA_FX && /^#(tournoi|classement|minuteur)/.test(location.hash) ? '<a class="fx-fab" href="#rire" aria-label="Animations pour rire" title="Animations pour rire">🎉</a>' : '');
  }

  /* ---------- Accueil ---------- */
  function greet() { var h = new Date().getHours(); return h < 18 && h >= 5 ? 'Bonjour' : 'Bonsoir'; }
  /* ---------- Accueil de l'appli Club (version légère : tournoi, chrono, championnat) ---------- */
  function clubHomeView() {
    var LG = window.PA_LEAGUE, TM = window.PA_TIMER, t = null;
    try { t = JSON.parse(localStorage.getItem('pa2timer') || '{}').t; } catch (e) {}
    var live = t && t.players && t.players.length ? t.players.filter(function (x) { return !x.out; }).length + ' joueurs en jeu sur ' + t.players.length : 'Inscrire les joueurs, tirer les tables, lancer le chrono';
    var st = null, yr = String(new Date().getFullYear()); if (LG) { var list = LG.load().list.filter(function (x) { return x.date.slice(0, 4) === yr; }); st = { n: list.length, top: LG.standings(list, yr)[0] }; }
    var body = '<div class="stack"><div class="row" style="gap:12px;align-items:center">' + logo() + '<div class="tb-bt club-bt"><span>Poker <em>Academy</em> · Club</span><small>VIPoker Vire Normandie</small></div></div>' +
      (window.PA_EV ? window.PA_EV.homeCard() : '') +
      '<a class="big-cta" href="#tournoi" style="text-decoration:none"><div><div class="disp" style="font-size:1.45em">Tournoi du club</div><div style="font-weight:500">' + esc(live) + '</div></div>' + IC.arrow + '</a>' +
      '<a class="uv-cta uv-bblue" href="#etude"><span class="uv-ico" style="background:#06223f">' + GLOBE + '</span><div><div class="disp" style="font-size:1.3em">Étude Viroise</div><div style="font-weight:500">Le tournoi en ligne du club · classement à part</div></div></a>' +
      '<div class="grid4"><a class="tile" href="#ecran"><b>📺 Écran télé</b><span>Blindes, chrono, joueurs, changements de place, en grand.</span></a>' +
      '<a class="tile" href="#minuteur"><b>⏱ Chrono</b><span>Les niveaux seuls, la structure du tournoi, les pauses.</span></a>' +
      '<a class="tile" href="#classement"><b>🏆 Championnat</b><span>' + (st && st.n ? st.n + ' tournois en ' + yr + (st.top ? ' · en tête : ' + esc(st.top.name) : '') : 'Classement, trophées, exports Excel et PDF.') + '</span></a>' +
      '<a class="tile" href="#rire"><b>🎉 Animations pour rire</b><span>La chèvre, le poulet et la carotte, la bombe… à jouer quand tu veux.</span></a>' +
      '<a class="tile" href="#mainsclub"><b>🃏 Mains du club</b><span>Un coup joué au club, la question à se poser et le commentaire de Lionel.</span></a>' +
      '<a class="tile" href="#tournoi" data-act="clubJoueurs"><b>👥 Joueurs du club</b><span>' + (LG ? LG.roster().length + ' membres' : '') + ' · ajouter un membre, tout le club présent.</span></a></div>' +
      (window.PA_CLUBSYNC ? window.PA_CLUBSYNC.card() : '') +
      '<a class="btn gold block" href="#guide">❓ Mode d’emploi</a>' + (window.PA_SYNC ? window.PA_SYNC.updLink('btn block') : '') + '<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" href="#sauvegarde" style="flex:1">Sauvegarde</a><a class="btn" href="#reglages" style="flex:1">Taille du texte</a><a class="btn" href="#merci" style="flex:1">Remerciements</a></div>' +
      '<div class="small muted" style="text-align:center">Poker Academy Club · version ' + VERSION + ' · la version légère pour gérer les tournois et le championnat. L’entraînement est dans l’appli complète.</div></div>';
    return shell('home', body);
  }
  // présentation de la v3, une fois, sur l'accueil
  // présentation de la nouvelle version, une fois, sur l'accueil

  function homeView() {
    var p = PA.player(), pr = PA.PROFILES[p.profile] || PA.PROFILES.tag;
    var due = PA.srsDue(p).length;
    var needTest = !p.testDone && !p.testSkip;
    var msg = needTest ? 'Avant tout, fais le test de profil : 30 mains suffisent pour voir où tu en es.'
      : (due ? 'Ta séance du jour est prête : 20 décisions, dont ' + due + ' main' + (due > 1 ? 's' : '') + ' ratée' + (due > 1 ? 's' : '') + ' à revoir. On y va ?' : 'Ta séance du jour est prête : 20 décisions sur tes points faibles. On y va ?');
    if (p.last && p.last.route === 'drill' && !ui.drill) p.last = { route: /Test de profil/.test(p.last.label || '') ? 'testmenu' : 'entrainer', label: (/Test de profil/.test(p.last.label || '') ? 'Relancer le test de profil' : 'Relancer : ' + p.last.label), redo: true };
    var last = p.last ? '<a href="#' + p.last.route + '" class="card row" style="text-decoration:none;color:#fff"><div style="width:48px;height:48px;border-radius:12px;background:var(--panel2);display:flex;align-items:center;justify-content:center">' + IC.play + '</div><div class="stack" style="gap:6px;flex:1;min-width:0"><span class="muted small">' + (p.last.redo ? 'Série interrompue' : 'Reprendre') + '</span><b>' + esc(p.last.label) + '</b></div></a>' : '';
    var V = window.PA_VOICE && window.PA_VOICE.ok() ? ' 🎤' : '';
    // ta semaine (plan de 7 jours)
    var wk = '';
    if (window.PA_WEEK) { try { var W = window.PA_WEEK.get(p), nd = Object.keys(W.done).filter(function (k) { return W.done[k]; }).length, C = 2 * Math.PI * 21;
      wk = '<a class="h-week" href="#semaine"><svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="21" fill="none" stroke="#2e2e35" stroke-width="6"/><circle cx="28" cy="28" r="21" fill="none" stroke="#e8b84a" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (C * nd / 7).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 28 28)"/><text x="28" y="33" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">' + nd + '/7</text></svg>' +
        '<div style="flex:1;min-width:0"><b>Ta semaine</b><div class="small muted">Plan : ' + esc(W.focus.slice(0, 2).map(function (k) { return (PA.NOTIONS[k] || k).toLowerCase(); }).join(', ')) + '</div><div class="h-dots">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<i class="' + (i < nd ? 'on' : '') + '"></i>'; }).join('') + '</div></div><span class="chev">›</span></a>'; } catch (e) {} }
    // dernier tournoi du club et championnat
    var LG = window.PA_LEAGUE, tnCard = '', chCard = '';
    if (LG) { try {
      var list = LG.load().list.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }), me = String(p.pseudo || '').toLowerCase(), lt = list[list.length - 1];
      if (lt) { var mine = lt.rows.filter(function (r) { return String(r.name).toLowerCase() === me; })[0], dt = lt.date.split('-').reverse().slice(0, 2).join('/');
        tnCard = '<a class="h-mini" href="#classement"><span class="small muted">Dernier tournoi · ' + dt + '</span>' + (mine ? '<b>' + mine.place + '<sup>' + (mine.place === 1 ? 'er' : 'e') + '</sup> / ' + lt.n + '</b><span class="small muted">+' + String(mine.total).replace('.', ',') + ' pts</span>' : '<b>' + esc(lt.winner || '') + '</b><span class="small muted">vainqueur · ' + lt.n + ' joueurs</span>') + '</a>'; }
      var yr = String(new Date().getFullYear()), stn = LG.standings(list.filter(function (x) { return x.date.slice(0, 4) === yr; }), yr), meS = stn.filter(function (o) { return String(o.name).toLowerCase() === me; })[0];
      chCard = '<a class="h-mini" href="#tournoi"><span class="small muted">Club · championnat ' + yr + '</span>' + (meS ? '<b>' + meS.rank + '<sup>' + (meS.rank === 1 ? 'er' : 'e') + '</sup></b><span class="small muted">' + String(meS.total).replace('.', ',') + ' pts</span>' : (stn[0] ? '<b>' + esc(stn[0].name) + '</b><span class="small muted">en tête</span>' : '<b>Tournoi</b><span class="small muted">chrono, tables</span>')) + '</a>';
    } catch (e) {} }
    var hero = '<div class="h-hero"><div class="row" style="gap:12px;align-items:flex-start"><div class="h-av">' + YO_SVG + '</div><div style="min-width:0"><div class="h-hi">' + greet() + ' ' + esc(p.pseudo) + ' !</div><div class="h-msg">' + esc(msg) + '</div></div></div>' +
      (needTest ? '<a class="h-go" href="#testmenu"><span><b>Faire le test de profil</b><small>30 mains · environ 5 min</small></span>' + IC.arrow + '</a><button class="h-later" data-act="testSkip">Plus tard</button>'
        : '<button class="h-go" data-act="seance"><span><b>Séance du jour · on y va ?</b><small>20 décisions · environ 10 min</small></span>' + IC.arrow + '</button>') + '</div>';
    var body = '<div class="stack">' +
      (window.PA_SYNC && window.PA_SYNC.updAvail() ? window.PA_SYNC.updLink('btn block') : '') + (window.PA_HH && window.PA_HH.homeBilan ? window.PA_HH.homeBilan(p) : '') +
      '<div class="h-cols"><div class="stack">' + hero + last + '</div><div class="stack">' + (window.PA_EV ? window.PA_EV.homeCard() : '') + wk +
      (tnCard || chCard ? '<div class="grid2">' + tnCard + chCard + '</div>' : '') +
      '<div class="shortcuts"><a href="#mesfuites"><span class="sc-i"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/></svg></span><span>Mes vraies mains</span></a><a href="#review"><span class="sc-i"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/></svg></span><span>Review de tournoi</span></a><a href="#podcasts"><span class="sc-i"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg></span><span>Podcasts</span></a></div></div></div>' +
      '</div>';
    return shell('home', body);
  }
  function tile(r, ic, t, s) { return '<a class="tile" href="#' + r + '"><span style="color:var(--gold)">' + IC[ic] + '</span><b>' + t + '</b><span>' + s + '</span></a>'; }

  /* ---------- Premier lancement ---------- */
  function onbView() {
    var st = ui.onb;
    var body;
    if (st.step === 1) {
      body = '<div class="stack" style="max-width:560px;margin:0 auto;padding-top:16px">' +
        '<div class="onb-scene" aria-hidden="true"><div class="onb-lamp"></div><div class="onb-felt"></div><img class="onb-logo" src="img/club-logo.webp" alt=""></div><h1 class="onb-wel">Bienvenue au club</h1>' +
        yo('Salut, moi c’est Yo. Lionel de mon vrai prénom, mais au club tout le monde m’appelle Yo. Je serai ton coach : on va trouver ton style, puis le muscler, main après main.') +
        '<div class="card stack"><label for="ps">Ton pseudo</label><input id="ps" type="text" autocomplete="nickname" value="' + esc(st.pseudo || '') + '" placeholder="Ton pseudo">' +
        '<label for="ag">Ta date de naissance</label><input id="ag" type="text" inputmode="numeric" autocomplete="bday" maxlength="10" placeholder="JJ/MM/AAAA" value="' + esc(st.birth || '') + '" style="letter-spacing:.08em"><div class="small muted">Jour, mois, année : par exemple 14/07/1980.</div><div class="err" id="onbErr"></div>' +
        '<button class="btn gold block" data-act="onb1">Continuer</button></div>' +
        (Object.keys(PA.load().players).length ? '<button class="btn ghost" data-act="pickPlayer">J’ai déjà un joueur sur ce téléphone</button>' : '') + '</div>';
    } else if (st.step === 0) {
      body = '<div class="stack" style="max-width:560px;margin:0 auto;padding-top:40px">' + yo('Désolé, Poker Academy est réservée aux personnes majeures. Reviens nous voir à tes 18 ans !') + '<button class="btn" data-act="onbBack">Retour</button></div>';
    } else if (st.step === 2) {
      if (!st.profile) st.profile = 'perso';
      body = '<div class="stack" style="max-width:640px;margin:0 auto">' + yo('Ta range de départ, c’est celle du club, que je t’ai préparée : je te la conseille. Les autres profils servent surtout à comparer. Ta range ne sera modifiable (case par case, par toi seul) qu’après le test de profil ; le test, lui, ne la change jamais : il te propose des changements, que tu acceptes ou non.') +
        ['perso', 'nit', 'tag', 'equilibre', 'lag'].map(function (k) { var pr = PA.PROFILES[k]; return '<button class="prof-card' + (st.profile === k ? ' on' : '') + '" data-act="pickProf" data-v="' + k + '"><div class="row" style="justify-content:space-between"><b>' + pr.name + '</b>' + (pr.reco ? '<span class="chip">Recommandé</span>' : '') + '</div><div class="muted">Mains jouées : ' + pr.vpip + '</div><div>' + pr.desc + '</div></button>'; }).join('') +
        '<button class="btn gold block" data-act="onb2"' + (st.profile ? '' : ' disabled') + '>Valider ce profil</button></div>';
    } else {
      body = '<div class="stack" style="max-width:560px;margin:0 auto;padding-top:16px">' + yo('Parfait. Maintenant, le test de profil : je te sers des mains, tu décides comme à la table, sans aide. À la fin, je te dis ton vrai style et tes erreurs à corriger. 30 mains, c’est environ 5 minutes. Une fois le test fait, tu pourras personnaliser ta range : Ma range › « Modifier cette range ».') +
        '<div class="seg">' + [30, 60, 90].map(function (n) { return '<button data-act="startTest" data-v="' + n + '">' + n + ' mains</button>'; }).join('') + '</div>' +
        '<button class="btn ghost" data-act="onbLater">Plus tard</button></div>';
    }
    return '<div class="main">' + body + '</div>';
  }
  function pickPlayerView() {
    var s = PA.load();
    var body = '<div class="stack" style="max-width:560px;margin:0 auto;padding-top:16px"><div class="row">' + logo() + '<h1>Qui joue ?</h1></div>' +
      Object.keys(s.players).map(function (id) { var p = s.players[id]; return '<button class="prof-card" data-act="usePlayer" data-v="' + id + '"><b>' + esc(p.pseudo) + '</b><div class="muted">Profil : ' + (p.profile ? PA.PROFILES[p.profile].name : 'à choisir') + '</div></button>'; }).join('') +
      '<button class="btn" data-act="newPlayer">Nouveau joueur</button></div>';
    return '<div class="main">' + body + '</div>';
  }
  function welcomeView() {
    var p = PA.player();
    return '<div class="main"><div class="stack" style="max-width:560px;margin:0 auto;padding-top:40px"><div class="row">' + logo() + '<h1>Poker Academy</h1></div>' +
      yo(greet() + ' ' + esc(p.pseudo) + ' ! Content de te revoir.') +
      '<button class="btn gold block" data-act="continue">Continuer</button><button class="btn block" data-act="pickPlayer">Changer de joueur</button></div></div>';
  }

  /* ---------- Ma range (panneau) ---------- */
  var RS = { tab: 'sit', type: 'open', pos: 'UTG', opener: 'UTG', depth: 'deep', bb: 10, scen: 'ip', hero: null, profile: null, edit: false, vp: 'std', sz: 2.5 };
  try { if (localStorage.getItem('pa2pips') === '0') RS.pips = false; } catch (e) {}
  function openRange(ctx) {
    // appli PC : Ma range s'ouvre toujours dans sa propre fenêtre (avec la situation en cours)
    if (PC_FULL && !window.PA_RANGEWIN && !ui.rwFail) {
      try { localStorage.setItem('pa2rwctx', JSON.stringify({ sit: ctx && ctx.sit || null, hand: ctx && ctx.hand || null, at: Date.now() })); } catch (e) {}
      var pr = pcRange('open');
      if (pr && pr.then) { pr.then(function (r) { if (!r.ok) throw 0; }).catch(function () { ui.rwFail = true; openRange(ctx); }); return; }
    }
    applyCtx(ctx); ui.sheet = 'range'; renderSheet();
  }
  function applyCtx(ctx) {
    var p = PA.player(); RS.profile = p.profile || 'perso'; RS.edit = false;
    if (ctx && ctx.sit) {
      var s = ctx.sit; RS.tab = 'sit'; RS.type = s.type === 'push' ? 'open' : s.type; RS.pos = s.pos; RS.opener = s.opener || RS.opener; RS.scen = s.scen || 'ip'; if (s.caller) RS.caller = s.caller;
      if (s.type === 'vs3bet') RS.v3pos = !s.pos || PA.POS.slice(0, 8).indexOf(s.pos) < 0 || ({ early: ['UTG', 'UTG+1', 'MP'], ip: ['BTN'], bvb: ['SB'], oop: ['LJ', 'HJ', 'CO'] }[s.scen] || []).indexOf(s.pos) < 0;
      if (s.type === 'def' && s.pos === 'BB') { RS.type = 'bbdef'; RS.vp = s.vp || 'std'; RS.sz = s.sz || 2.5; }
      if (s.bvb) { RS.type = 'bvb'; RS.bnode = s.type === 'open' ? 'sb' : (s.type === 'iso' ? 'limp' : (s.type === 'def' ? 'raise' : 'shove')); RS.bband = PA.bvbBand(s.bb); RS.hero = ctx.hand; return; }
      var dk = PA.depthKey(s.bb); RS.depth = dk === 'deep' && s.eff && s.eff < 70 && PA.isClub(PA.player().profile) ? 'd40' : dk;
      if (s.type === 'vs3bet' && s.opener) RS.v3by = s.opener === 'BB' || s.opener === 'SB' ? s.opener : 'ip'; var clubR = PA.isClub(PA.player().profile); if (s.type === 'iso') RS.depth = s.bb <= (clubR ? 39 : 20) ? 'push' : 'deep'; if (s.type === 'squeeze') RS.depth = s.bb <= (clubR ? 39 : 30) ? 'mid' : 'deep'; if (dk === 'push') RS.bb = PA.nearestPush(s.bb); RS.hero = ctx.hand;
    } else RS.hero = null;
  }
  function rsSit() {
    var r = rsSit0(); if (RS.bubble) r.bubble = RS.bubble; if (RS.depth === 'd40' && r.bb >= 40) r.eff = 50; return r;
  }
  function rsSit0() {
    var dd = RS.depth === 'd40' ? 'deep' : RS.depth;
    var bb = dd === 'deep' ? 100 : (dd === 'mid' ? 30 : RS.bb);
    var t = RS.type;
    if (t === 'bvb') { var bn = RS.bnode || 'sb', bv = { deep: 40, mid: 20, push: 10 }[RS.bband || 'deep']; return { type: { sb: 'open', limp: 'iso', raise: 'def', shove: 'callshove' }[bn], pos: bn === 'sb' ? 'SB' : 'BB', opener: bn === 'sb' ? undefined : 'SB', bb: bv, bvb: true }; }
    if (t === 'open') return { type: 'open', pos: RS.pos, bb: bb };
    if (t === 'def') return { type: 'def', pos: RS.pos, opener: RS.opener, bb: bb };
    if (t === 'bbdef') { var bs = { type: 'def', pos: 'BB', opener: RS.opener, bb: dd === 'push' ? 15 : bb }; if (dd !== 'mid') { if (RS.vp && RS.vp !== 'std') bs.vp = RS.vp; if (RS.sz && RS.sz !== 2.5) bs.sz = RS.sz; } return bs; }
    if (t === 'vs3bet') return { type: 'vs3bet', scen: RS.scen, bb: 100 };
    if (t === 'iso') return { type: 'iso', pos: RS.pos, opener: RS.opener, bb: dd === 'deep' ? 100 : 18 };
    if (t === 'squeeze') return { type: 'squeeze', pos: RS.pos, opener: RS.opener, caller: RS.caller || 'CO', bb: dd === 'deep' ? 100 : 25 };
    return { type: 'callshove', pos: RS.pos, opener: RS.opener, bb: RS.bb };
  }
  var RG_LAST = '';
  function rangeGrid(map, type, hero, editable, diff, prop) {
    // la grille s'allume en vague depuis les as quand la situation change (pas quand on touche une case)
    var sig = type + '|' + PA.HANDS.map(function (x) { var a = map[x]; return typeof a === 'string' ? a : a ? a.bg : ''; }).join(','), wave = !editable && sig !== RG_LAST && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    RG_LAST = sig;
    var h = '<div class="rg' + (diff ? ' rg-diff' : '') + (wave ? ' rg-wave' : '') + '" role="grid" aria-label="Grille des 169 mains">';
    PA.HANDS.forEach(function (x, idx) {
      var a = map[x];
      var cls = typeof a === 'string' ? actColor(a, type) : '';
      var dl = '--d:' + ((Math.floor(idx / 13) + idx % 13) * 18) + 'ms', style = typeof a === 'string' ? ' style="' + dl + '"' : ' style="' + dl + ';background:' + a.bg + ';color:' + a.fg + '"';
      var pips = typeof a === 'object' && a.pips && a.pips.length ? '<span class="pips">' + a.pips.map(function (k) { return '<i class="pip-' + k + '"></i>'; }).join('') + '</span>' : '';
      h += '<button class="' + cls + (x === hero ? ' hero' : '') + (diff && diff[x] ? ' bd-' + diff[x] : '') + (prop && prop[x] ? ' prop' : '') + '"' + style + ' data-act="' + (editable ? 'editCell' : 'cell') + '" data-v="' + x + '" aria-label="' + x + (a && a.lbl ? ', ' + a.lbl : '') + (prop && prop[x] ? ', changement proposé par le test' : '') + '">' + x + pips + '</button>';
    });
    return h + '</div>';
  }
  /* Le test de profil ne change jamais ta range : il propose des changements (cases entourées de bleu), que tu acceptes ou refuses. */
  function propKeys(s) {
    var ks = [PA.sitKey(s)];
    if (s.type === 'open' && PA.depthKey(s.bb) === 'deep' && !s.bubble) ks.push(PA.sitKey({ type: 'vs3bet', scen: ['UTG', 'UTG+1', 'MP'].indexOf(s.pos) >= 0 ? 'early' : (s.pos === 'BTN' ? 'ip' : (s.pos === 'SB' ? 'bvb' : 'oop')), bb: 100 }));
    return ks;
  }
  function propCount(p) { var n = 0, C = p.persoProp && p.persoProp.cells || {}; Object.keys(C).forEach(function (k) { n += Object.keys(C[k]).length; }); return n; }
  function propMap(s) {
    var p = PA.player(), C = p && p.persoProp && p.persoProp.cells, m = {}, any = false; if (!C || RS.profile !== 'perso') return null;
    propKeys(s).forEach(function (k) { if (C[k]) Object.keys(C[k]).forEach(function (h) { m[h] = 1; any = true; }); });
    return any ? m : null;
  }
  function propTake(p, keys, h, accept) {
    var C = p.persoProp && p.persoProp.cells; if (!C) return;
    keys.forEach(function (k) { if (C[k] && C[k][h] !== undefined) { if (accept) { p.perso[k] = p.perso[k] || {}; p.perso[k][h] = C[k][h]; } delete C[k][h]; if (!Object.keys(C[k]).length) delete C[k]; } });
    if (!Object.keys(C).length) delete p.persoProp;
  }
  var GLOBAL_COLORS = [['#26215C', '#fff'], ['#3C3489', '#fff'], ['#534AB7', '#fff'], ['#7F77DD', '#fff'], ['#854F0B', '#fff'], ['#BA7517', '#fff'], ['#EF9F27', '#1a1405'], ['#FAC775', '#1a1405']];
  function rangeBody(full) {
    var prof = RS.profile, pr = PA.PROFILES[prof];
    var out = '<div class="row" style="justify-content:space-between"><h2>Ma range</h2><span class="chip">' + pr.short + '</span></div>';
    out += '<div class="seg"><button class="' + (RS.tab === 'sit' ? 'on' : '') + '" data-act="rsTab" data-v="sit">Ma situation</button><button class="' + (RS.tab === 'plan' ? 'on' : '') + '" data-act="rsTab" data-v="plan">Plan de jeu</button><button class="' + (RS.tab === 'glob' ? 'on' : '') + '" data-act="rsTab" data-v="glob">Vue globale</button></div>';
    if (RS.tab === 'plan' && window.PA_PLAN) return out + window.PA_PLAN.body(RS.hero, RS.profile);
    if (RS.tab === 'glob') {
      var f = PA.firstOpenPos(prof), map = {};
      PA.HANDS.forEach(function (h) { var i = f[h]; map[h] = i < 0 ? { bg: '#2a2a30', fg: '#77777f' } : { bg: GLOBAL_COLORS[i][0], fg: GLOBAL_COLORS[i][1] }; });
      // petits indices en bas des cases : 3-bet (face à une relance), et ce que je fais face à un 3-bet
      var pipOn = RS.pips !== false, gbb = window.PA_PLAN && window.PA_PLAN.state.stack || 100;
      if (pipOn) {
        var DEF = [], heroes = ['BB', 'SB', 'BTN', 'CO', 'HJ', 'LJ', 'MP', 'UTG+1'];
        heroes.forEach(function (p) { var ops = PA.validOpeners(p); if (p !== 'BB') ops = ops.filter(function (o) { return o !== 'SB'; }); ops.forEach(function (o) { DEF.push(PA.chart(prof, { type: 'def', pos: p, opener: o, bb: gbb })); }); });
        var V3 = gbb >= 40 ? ['ip', 'oop', 'early', 'bvb'].map(function (sc) { return PA.chart(prof, { type: 'vs3bet', scen: sc, bb: 100 }); }) : [];
        PA.HANDS.forEach(function (h) {
          var pp = [], lb = [], t3 = DEF.some(function (c) { return c[h] === 'raise' || c[h] === 'allin'; });
          if (t3) { pp.push('3b'); lb.push('3-bet face à une relance'); }
          if (V3.length && (f[h] >= 0 || t3)) {
            if (V3.some(function (c) { return c[h] === 'fourbet' || c[h] === 'allin'; })) { pp.push('4b'); lb.push('4-bet face à un 3-bet'); }
            else if (V3.some(function (c) { return c[h] === 'call'; })) { pp.push('call'); lb.push('paye un 3-bet'); }
            else if (f[h] >= 0) { pp.push('fold'); lb.push('se couche face à un 3-bet'); }
          }
          map[h].pips = pp; map[h].lbl = lb.join(', ');
        });
      }
      out += '<p class="muted">À partir de quelle position j’ouvre chaque main (40 BB et plus). Plus c’est foncé, plus la main s’ouvre tôt.</p>';
      out += '<div class="legend">' + PA.POS.slice(0, 8).map(function (p, i) { return '<span><i style="background:' + GLOBAL_COLORS[i][0] + '"></i>' + p + '</span>'; }).join('') + '<span><i style="background:#2a2a30"></i>Jamais</span></div>';
      if (window.PA_PLAN) out += '<div class="small muted">' + (window.matchMedia && window.matchMedia('(hover: hover)').matches ? 'Survole' : 'Touche') + ' une main pour voir son plan dans toutes les positions : ouvrir, 3-bet, et la suite si on te sur-relance.</div><div class="row plan-stack"><span class="small muted">Tapis</span>' + [[25, '20-40'], [40, '40'], [60, '60'], [100, '100 BB']].map(function (o) { return '<button class="btn' + (window.PA_PLAN.state.stack === o[0] ? ' gold' : '') + '" data-act="plan" data-k="stack" data-v="' + o[0] + '" style="min-height:40px;padding:4px 12px">' + o[1] + '</button>'; }).join('') + '</div>';
      out += '<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px">' + (pipOn ? '<div class="legend pip-legend"><span><i class="pip-3b"></i>3-bet</span>' + (gbb >= 40 ? '<span><i class="pip-4b"></i>4-bet</span><span><i class="pip-call"></i>Paye le 3-bet</span><span><i class="pip-fold"></i>Se couche au 3-bet</span>' : '') + '</div>' : '<span></span>') +
        '<button class="btn" data-act="rsPips" style="min-height:36px;padding:4px 12px">' + (pipOn ? 'Masquer les indices' : 'Afficher les indices 3-bet / 4-bet') + '</button></div>';
      if (pipOn) out += '<div class="small muted">Point rouge : tu 3-bets cette main face à une relance, dans au moins une position. Second point : ce que tu fais si on te 3-bet' + (gbb >= 40 ? '' : ' (indiqué à partir de 40 BB)') + '. Touche la main pour le détail.</div>';
      out += '<div class="glob-wrap">' + rangeGrid(map, 'open', RS.hero, false) + '</div>';
      return out;
    }
    if (RS.type === 'def' && RS.pos === 'BB') RS.type = 'bbdef';
    // « Face à un 3-bet » est maintenant dans « Ouvrir » : les couleurs disent la suite si on te relance
    if (RS.type === 'vs3bet') { RS.type = 'open'; RS.depth = RS.depth === 'd40' ? 'd40' : 'deep'; if (PA.POS.slice(0, 8).indexOf(RS.pos) < 0 || RS.v3pos) RS.pos = { ip: 'BTN', oop: 'CO', early: 'UTG', bvb: 'SB' }[RS.scen] || 'BTN'; RS.v3pos = false; }
    var s = rsSit(), cm = PA.chart(prof, s);
    out += '<div class="seg">' + [['open', 'Ouvrir'], ['bbdef', 'Défendre ma BB'], ['def', 'Face à une relance'], ['iso', 'Face à un limper'], ['squeeze', 'Squeeze'], ['callshove', 'Payer un tapis']].concat(window.PA_LESSONS && window.PA_LESSONS.get(51) ? [['bvb', 'Blinde contre blinde']] : []).map(function (t) { return '<button class="' + (RS.type === t[0] ? 'on' : '') + '" data-act="rsType" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (RS.type === 'bvb') {
      // bataille des blindes (chapitre 51) : tout le monde s'est couché jusqu'à la petite blinde
      var bnd = RS.bband || 'deep', bnn = RS.bnode || 'sb';
      out += '<div class="seg">' + [['sb', 'Je suis en SB'], ['limp', 'BB : la SB complète'], ['raise', 'BB : la SB relance'], ['shove', 'BB : la SB fait tapis']].map(function (t) { return '<button class="' + (bnn === t[0] ? 'on' : '') + '" data-act="rsBvb" data-k="bnode" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
      out += '<div class="seg">' + [['deep', '30 BB et +'], ['mid', '15 à 30 BB'], ['push', 'Moins de 15 BB']].map(function (t) { return '<button class="' + (bnd === t[0] ? 'on' : '') + '" data-act="rsBvb" data-k="bband" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
      out += '<div class="small muted">' + bvbWhy(bnn, bnd) + '</div>';
      s = rsSit(); cm = PA.chart(prof, s);
    } else if (RS.type === 'iso' || RS.type === 'squeeze') {
      if (RS.depth === 'mid' && RS.type === 'iso') RS.depth = 'push'; if (RS.depth === 'push' && RS.type === 'squeeze') RS.depth = 'mid';
      out += '<div class="seg">' + (PA.isClub(PA.player().profile) ? (RS.type === 'iso' ? [['deep', '40 BB et +'], ['push', 'Moins de 40 BB (iso-tapis)']] : [['deep', '40 BB et +'], ['mid', 'Moins de 40 BB (squeeze à tapis)']]) : (RS.type === 'iso' ? [['deep', 'Plus de 20 BB'], ['push', '12 à 20 BB (iso-tapis)']] : [['deep', 'Plus de 30 BB'], ['mid', '20 à 30 BB (squeeze à tapis)']])).map(function (t) { return '<button class="' + (RS.depth === t[0] ? 'on' : '') + '" data-act="rsDepth" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    } else if (RS.type === 'bbdef' || (RS.type === 'def' && RS.pos === 'SB')) {
      // défense des blindes : 40 BB et plus, ou 20-40 BB (défense serrée du club)
      var cl40 = PA.isClub(PA.player().profile) && RS.type === 'def';
      if (RS.depth !== 'mid' && !(cl40 && RS.depth === 'd40')) RS.depth = 'deep'; s = rsSit(); cm = PA.chart(prof, s);
      out += '<div class="seg">' + (cl40 ? [['deep', '70 BB et +'], ['d40', '40-70 BB'], ['mid', '20-40 BB']] : [['deep', '40 BB et +'], ['mid', '20-40 BB']]).map(function (t) { return '<button class="' + (RS.depth === t[0] ? 'on' : '') + '" data-act="rsDepth" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
      out += '<div class="small muted">' + (RS.depth === 'mid' ? 'De 20 à 40 BB, règle du club : pas de petit 3-bet (tapis avec les grosses mains), payer avec la meilleure moitié de la défense normale. Sous 20 BB : tapis ou se coucher.' : 'Défense des blindes à 40 BB et plus. Choisis « 20-40 BB » pour la défense plus serrée du club.') + '</div>';
    } else if (RS.type === 'vs3bet' && PA.isClub(PA.player().profile)) {
      if (RS.depth !== 'd40') RS.depth = 'deep';
      out += '<div class="seg">' + [['deep', '70 BB et +'], ['d40', '40-70 BB']].map(function (t) { return '<button class="' + (RS.depth === t[0] ? 'on' : '') + '" data-act="rsDepth" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    } else if (RS.type !== 'vs3bet' && RS.type !== 'callshove') {
      var cl40b = PA.isClub(PA.player().profile) && (RS.type === 'def' || RS.type === 'open');
      if (RS.depth === 'd40' && !cl40b) RS.depth = 'deep';
      out += '<div class="seg">' + (cl40b ? [['deep', '70 BB et +'], ['d40', '40-70 BB'], ['mid', '20-40 BB'], ['push', 'Moins de 20 BB']] : [['deep', '40 BB et +'], ['mid', '20-40 BB'], ['push', 'Moins de 20 BB']]).map(function (t) { return '<button class="' + (RS.depth === t[0] ? 'on' : '') + '" data-act="rsDepth" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    }
    if ((RS.depth === 'push' && RS.type === 'open') || RS.type === 'callshove') out += '<div class="seg">' + PA.PUSH_DEPTHS.map(function (d) { return '<button class="' + (RS.bb === d ? 'on' : '') + '" data-act="rsBB" data-v="' + d + '">' + d + ' BB</button>'; }).join('') + '</div>';
    if (RS.type === 'open') {
      if (PA.POS.slice(0, 8).indexOf(RS.pos) < 0) { RS.pos = 'BTN'; s = rsSit(); cm = PA.chart(prof, s); }
      out += '<div class="seg" aria-label="Ma position">' + PA.POS.slice(0, 8).map(function (p) { return '<button class="' + (RS.pos === p ? 'on' : '') + '" data-act="rsPos" data-v="' + p + '">' + p + '</button>'; }).join('') + '</div>';
    } else if (RS.type === 'bbdef') {
      // défendre ma grosse blinde : qui ouvre, son profil, la taille de sa relance
      var opsB = PA.validOpeners('BB'); if (opsB.indexOf(RS.opener) < 0) RS.opener = 'BTN';
      if (!PA.VS_PROF[RS.vp]) RS.vp = 'std'; if ([2, 2.5, 3].indexOf(RS.sz) < 0) RS.sz = 2.5;
      out += '<div class="small muted">La relance vient de :</div><div class="seg">' + opsB.map(function (p) { return '<button class="' + (RS.opener === p ? 'on' : '') + '" data-act="rsOp" data-v="' + p + '">' + p + '</button>'; }).join('') + '</div>';
      out += '<div class="small muted">Le profil de l’ouvreur :</div><div class="seg">' + [['serre', 'Serré'], ['std', 'Standard'], ['large', 'Large'], ['mani', 'Maniaque']].map(function (t) { return '<button class="' + (RS.vp === t[0] ? 'on' : '') + '" data-act="rsVp" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
      out += '<div class="small muted">La taille de sa relance :</div><div class="seg">' + [[2, '2 BB'], [2.5, '2,5 BB'], [3, '3 BB et plus']].map(function (t) { return '<button class="' + (RS.sz === t[0] ? 'on' : '') + '" data-act="rsSz" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
      s = rsSit(); cm = PA.chart(prof, s);
      if (PA.vsOn(s)) {
        var cmB = PA.chart(prof, PA.noVs(s)), vIn = 0, vOut = 0, vUp = 0, vDn = 0;
        PA.HANDS.forEach(function (h) { var a0 = cmB[h], a1 = cm[h]; if (a0 === a1) return; if (a1 === 'fold') vOut++; else if (a0 === 'fold') vIn++; else if (a1 === 'call') vDn++; else vUp++; });
        var pl = function (n, w) { return n + ' main' + (n > 1 ? 's' : '') + ' ' + w + (n > 1 ? 's' : ''); };
        out += '<div class="banner bubble-ban">🎯 <b>Par rapport à un ouvreur standard à 2,5 BB</b> : ' + [vIn ? '<span class="bd-k bd-in">' + pl(vIn, 'défendue') + ' en plus</span>' : '', vOut ? '<span class="bd-k bd-out">' + pl(vOut, 'jetée') + '</span>' : '', vUp ? '<span class="bd-k bd-in">' + pl(vUp, '3-bettée') + ' en plus</span>' : '', vDn ? '<span class="bd-k bd-out">' + pl(vDn, 'payée') + ' au lieu de 3-better</span>' : ''].filter(Boolean).join(' ') + '</div>';
      }
      out += '<div class="small muted">' + bbDefWhy(s) + ' <i>Ces ajustements sont des repères de bon sens à partir de ta range de base, pas des résultats de solveur.</i></div>';
    } else if (RS.type === 'def') {
      var heroes = ['SB', 'BTN', 'CO', 'HJ', 'LJ', 'MP', 'UTG+1'];
      if (heroes.indexOf(RS.pos) < 0) RS.pos = 'BTN';
      out += '<div class="small muted">Je suis en :</div><div class="seg">' + heroes.map(function (p) { return '<button class="' + (RS.pos === p ? 'on' : '') + '" data-act="rsPos" data-v="' + p + '">' + p + '</button>'; }).join('') + '</div>';
      var ops = PA.validOpeners(RS.pos).filter(function (o) { return o !== 'SB'; });
      if (ops.indexOf(RS.opener) < 0) RS.opener = ops[ops.length - 1];
      out += '<div class="small muted">La relance vient de :</div><div class="seg">' + ops.map(function (p) { return '<button class="' + (RS.opener === p ? 'on' : '') + '" data-act="rsOp" data-v="' + p + '">' + p + '</button>'; }).join('') + '</div>';
      s = rsSit(); cm = PA.chart(prof, s);
    } else if (RS.type === 'iso' || RS.type === 'squeeze') {
      var isq = RS.type === 'squeeze', hs2 = isq ? ['BB', 'SB', 'BTN', 'CO', 'HJ', 'LJ', 'MP'] : ['BB', 'SB', 'BTN', 'CO', 'HJ', 'LJ', 'MP', 'UTG+1'];
      if (hs2.indexOf(RS.pos) < 0) RS.pos = isq ? 'BB' : 'BTN';
      out += '<div class="small muted">Je suis en :</div><div class="seg">' + hs2.map(function (p) { return '<button class="' + (RS.pos === p ? 'on' : '') + '" data-act="rsPos" data-v="' + p + '">' + p + '</button>'; }).join('') + '</div>';
      var bef = PA.POS.slice(0, PA.POS.indexOf(RS.pos)).filter(function (o) { return o !== 'SB'; }), ops2 = isq ? bef.slice(0, -1) : bef;
      if (ops2.indexOf(RS.opener) < 0) RS.opener = isq ? ops2[Math.max(0, ops2.length - 2)] : ops2[ops2.length - 1];
      out += '<div class="small muted">' + (isq ? 'L’ouverture vient de :' : 'Le limper est en :') + '</div><div class="seg">' + ops2.map(function (p) { return '<button class="' + (RS.opener === p ? 'on' : '') + '" data-act="rsOp" data-v="' + p + '">' + p + '</button>'; }).join('') + '</div>';
      if (isq) {
        var cls2 = bef.slice(bef.indexOf(RS.opener) + 1);
        if (cls2.indexOf(RS.caller) < 0) RS.caller = cls2[cls2.length - 1];
        out += '<div class="small muted">Le payeur est en :</div><div class="seg">' + cls2.map(function (p) { return '<button class="' + (RS.caller === p ? 'on' : '') + '" data-act="rsCaller" data-v="' + p + '">' + p + '</button>'; }).join('') + '</div>';
      }
      out += '<div class="small muted">' + (isq ? 'Les mains dépendent surtout de ta place : au bouton et en grosse blinde on squeeze le plus, en petite blinde c’est squeeze ou couche, en milieu de table seulement la valeur.' : 'Les mains dépendent surtout de ta place : au bouton on isole très large, en début de table et dans les blindes on serre. En grosse blinde, tu peux checker gratuitement.') + '</div>';
      s = rsSit(); cm = PA.chart(prof, s);
    } else if (RS.type === 'vs3bet') {
      out += '<div class="seg">' + [['ip', 'J’ouvre au bouton, 3-bet des blindes'], ['oop', 'J’ouvre au CO, 3-bet du bouton'], ['early', 'J’ouvre tôt, 3-bet tardif'], ['bvb', 'J’ouvre en SB, 3-bet de la BB']].map(function (t) { return '<button class="' + (RS.scen === t[0] ? 'on' : '') + '" data-act="rsScen" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    } else {
      var sits = PA.shoveSituations(RS.bb), key = RS.pos + ' vs shove ' + RS.opener;
      if (sits.indexOf(key) < 0) { var m = sits[0].split(' vs shove '); RS.pos = m[0]; RS.opener = m[1]; key = sits[0]; }
      out += '<div class="seg">' + sits.map(function (k) { var m = k.split(' vs shove '); return '<button class="' + (k === key ? 'on' : '') + '" data-act="rsShove" data-v="' + k + '">' + m[0] + ' face au tapis ' + m[1] + '</button>'; }).join('') + '</div>';
      s = rsSit(); cm = PA.chart(prof, s);
    }
    // la bulle : même situation, range resserrée (ou élargie) selon ton tapis
    if (RS.type === 'iso' || RS.type === 'squeeze' || RS.type === 'bvb') RS.bubble = null; else
    out += '<div class="seg bubble-seg"><span class="small muted" style="align-self:center;margin-right:4px">🫧 Bulle :</span>' + [['', 'Non'], ['gros', 'Gros tapis'], ['moyen', 'Tapis moyen'], ['court', 'Petit tapis']].map(function (t) { return '<button class="' + ((RS.bubble || '') === t[0] ? 'on' : '') + '" data-act="rsBubble" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var bdiff = null;
    if (RS.bubble) {
      var cm0 = PA.chart(prof, rsSit0()), nOut = 0, nIn = 0; bdiff = {};
      PA.HANDS.forEach(function (h) { if (cm0[h] !== cm[h]) { if (cm[h] === 'fold') { bdiff[h] = 'out'; nOut++; } else if (cm0[h] === 'fold') { bdiff[h] = 'in'; nIn++; } else bdiff[h] = 'chg'; } });
      out += '<div class="banner bubble-ban">🫧 <b>À la bulle, ' + PA.BUBBLE_NAME[RS.bubble] + '</b> : ' + (nOut ? '<span class="bd-k bd-out">' + nOut + ' main' + (nOut > 1 ? 's' : '') + ' jetée' + (nOut > 1 ? 's' : '') + '</span> ' : '') + (nIn ? '<span class="bd-k bd-in">' + nIn + ' main' + (nIn > 1 ? 's' : '') + ' en plus</span> ' : '') + (Object.keys(bdiff).length - nOut - nIn ? '<span class="bd-k bd-chg">' + (Object.keys(bdiff).length - nOut - nIn) + ' jouée' + (Object.keys(bdiff).length - nOut - nIn > 1 ? 's' : '') + ' autrement</span>' : '') + (!Object.keys(bdiff).length ? 'rien ne change dans cette situation.' : '') + '<div class="small muted">Les cases entourées changent par rapport à d’habitude : barrées = tu les jettes, vertes = tu les joues en plus, jaunes = autre action.</div></div>';
    }
    // bandeau
    var acts = {}; PA.HANDS.forEach(function (h) { acts[cm[h]] = (acts[cm[h]] || []).concat(h); });
    var ctxTxt = describeSit(s);
    if (RS.hero) {
      var a = cm[RS.hero];
      out += '<div class="banner">Ta main : <b>' + RS.hero + '</b> ' + ctxTxt + ' → <span class="pill" style="background:' + CSSVAR[actColor(a, s.type)] + '">' + actName(a, s).toUpperCase() + '</span></div>';
    } else out += '<div class="banner">' + ctxTxt.charAt(0).toUpperCase() + ctxTxt.slice(1) + ' : ' + Object.keys(acts).filter(function (k) { return k !== 'fold'; }).map(function (k) { return actName(k, s) + ' ' + String(PA.pct(acts[k])).replace('.', ',') + ' %'; }).join(' · ') + '</div>';
    // ouverture à 40 BB et plus : les couleurs du club disent aussi quoi faire si on te relance (3-bet)
    var plan3 = null;
    if (s.type === 'open' && PA.depthKey(s.bb) === 'deep' && !RS.bubble && !s.bubble && !s.bvb) {
      var sc3 = ['UTG', 'UTG+1', 'MP'].indexOf(s.pos) >= 0 ? 'early' : (s.pos === 'BTN' ? 'ip' : (s.pos === 'SB' ? 'bvb' : 'oop')), v3 = PA.chart(prof, { type: 'vs3bet', scen: sc3, bb: 100 });
      // profil du club : réponse au 3-bet calculée, selon qui relance (un joueur placé derrière toi, la petite ou la grosse blinde)
      var by3 = null, cv3 = null;
      if (s.pos !== 'SB' && PA.isClub(prof)) {
        var bys = s.pos === 'BTN' ? [['SB', 'la petite blinde'], ['BB', 'la grosse blinde']] : [['ip', 'un joueur derrière toi'], ['SB', 'la petite blinde'], ['BB', 'la grosse blinde']];
        by3 = bys.some(function (b) { return b[0] === RS.v3by; }) ? RS.v3by : bys[0][0];
        cv3 = PA.clubPlan(prof, { type: 'vs3bet', pos: s.pos, opener: by3 === 'ip' ? 'BTN' : by3, eff: s.eff, bb: 100 });
        if (cv3) out += '<div class="small muted">Si le 3-bet vient de :</div><div class="seg">' + bys.map(function (b) { return '<button class="' + (by3 === b[0] ? 'on' : '') + '" data-act="rsV3by" data-v="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>';
      }
      var PC = { four: { bg: '#c62828', fg: '#ffffff', lbl: 'ouvrir, puis ' + (cv3 && s.eff ? 'tapis (4-bet)' : '4-bet, et payer son tapis') + ' si on te relance' }, fourb: { bg: '#b98ce8', fg: '#22093a', lbl: 'ouvrir, puis 4-bet, et te coucher face à son tapis' }, call: { bg: '#63e083', fg: '#06280f', lbl: 'ouvrir, puis payer si on te relance' }, fold: { bg: '#a9d2f7', fg: '#0a2340', lbl: 'ouvrir, puis te coucher si on te relance' } };
      var cnt3 = { four: [], fourb: [], call: [], fold: [] }; plan3 = {};
      PA.HANDS.forEach(function (h) {
        if (cm[h] !== 'raise') { plan3[h] = cm[h]; return; }
        var k = cv3 ? ({ '4c': 'four', '4f': 'fourb', c: 'call' }[cv3[h]] || 'fold') : (v3[h] === 'fourbet' || v3[h] === 'allin' ? 'four' : (v3[h] === 'call' ? 'call' : 'fold'));
        plan3[h] = PC[k]; cnt3[k].push(h);
      });
      var pc3 = function (l) { return String(PA.pct(l)).replace('.', ',') + ' %'; };
      out += '<div class="legend3"><div><i style="background:' + PC.four.bg + '"></i><span><b>Rouge</b> : tu ouvres, et si on te relance ' + (cv3 ? (s.eff ? 'tu fais tapis (4-bet)' : 'tu sur-relances (4-bet) et tu paies son tapis') : 'tu sur-relances (4-bet) ou tu fais tapis') + '. <small>' + pc3(cnt3.four) + '</small></span></div>' +
        (cnt3.fourb.length ? '<div><i style="background:' + PC.fourb.bg + '"></i><span><b>Violet</b> : tu ouvres, tu sur-relances (4-bet), et face à son tapis tu te couches. <small>' + pc3(cnt3.fourb) + '</small></span></div>' : '') +
        '<div><i style="background:' + PC.call.bg + '"></i><span><b>Vert</b> : tu ouvres, et si on te relance tu paies. <small>' + pc3(cnt3.call) + '</small></span></div>' +
        '<div><i style="background:' + PC.fold.bg + '"></i><span><b>Bleu</b> : tu ouvres, et si on te relance tu te couches. <small>' + pc3(cnt3.fold) + '</small></span></div>' +
        '<div><i style="background:' + CSSVAR['a-fold'] + '"></i><span><b>Gris</b> : tu te couches sans ouvrir.</span></div></div>';
      if (cv3) out += '<div class="small muted">Réponse au 3-bet calculée à partir des ouvertures de Lionel (' + PA.preDepth(s) + ' BB de tapis). Petites paires (2-2 à 5-5) face au 3-bet : on paie à 70 BB et plus (pour le brelan), on se couche de 40 à 70 BB et près d’un palier de gains.</div>';
      else if (s.pos === 'BTN' || s.pos === 'CO') out += '<div class="small muted">Contre une grosse blinde qui 3-bet large, 9-9 à 7-7, AJs, KQs, AQo, A5s et A4s passent à tapis (4-bet). Fiche « Défense et réponse au 3-bet », chapitre 10.</div>';
      if (RS.hero && plan3[RS.hero] && plan3[RS.hero].lbl) out += '<div class="small" style="color:var(--gold)">' + RS.hero + ' : ' + plan3[RS.hero].lbl + '.</div>';
    } else if (s.type === 'def' && s.pos !== 'BB' && PA.depthKey(s.bb) === 'deep' && !RS.bubble && !s.bubble && !s.bvb && !RS.edit && PA.clubPlan(prof, s)) {
      // défense hors grosse blinde du club : plan calculé à partir des ouvertures de Lionel
      var cdp = PA.clubPlan(prof, s), PD = { rj: { bg: '#c62828', fg: '#ffffff', lbl: '3-bet, puis tapis ou payer face au 4-bet' }, rf: { bg: '#a9d2f7', fg: '#0a2340', lbl: '3-bet, puis se coucher face au 4-bet' }, c: { bg: '#63e083', fg: '#06280f', lbl: 'payer l’ouverture' } };
      var cntD = { rj: [], rf: [], c: [] }; plan3 = {};
      PA.HANDS.forEach(function (h) { var k = cdp[h]; if (PD[k]) { plan3[h] = PD[k]; cntD[k].push(h); } else plan3[h] = 'fold'; });
      var pcD = function (l) { return String(PA.pct(l)).replace('.', ',') + ' %'; };
      out += '<div class="legend3"><div><i style="background:' + PD.rj.bg + '"></i><span><b>Rouge</b> : 3-bet, et face à son 4-bet ' + (PA.preDepth(s) === 40 ? 'tu paies son tapis' : 'tu fais tapis ou tu paies') + '. <small>' + pcD(cntD.rj) + '</small></span></div>' +
        '<div><i style="background:' + PD.rf.bg + '"></i><span><b>Bleu</b> : 3-bet, et face à son 4-bet tu te couches. <small>' + pcD(cntD.rf) + '</small></span></div>' +
        '<div><i style="background:' + PD.c.bg + '"></i><span><b>Vert</b> : tu paies l’ouverture. <small>' + pcD(cntD.c) + '</small></span></div>' +
        '<div><i style="background:' + CSSVAR['a-fold'] + '"></i><span><b>Gris</b> : tu te couches.</span></div></div>' +
        '<div class="small muted">Grille calculée à partir des ouvertures de Lionel (' + PA.preDepth(s) + ' BB de tapis' + (s.pos === 'SB' ? ' ; en petite blinde, 3-bet ou se coucher' : '') + '). Ton 3-bet : 3 × l’ouverture en position, 4 × depuis les blindes.</div>';
      if (RS.hero && plan3[RS.hero] && plan3[RS.hero].lbl) out += '<div class="small" style="color:var(--gold)">' + RS.hero + ' : ' + plan3[RS.hero].lbl + '.</div>';
    } else if (s.type === 'def' && (s.pos === 'BB' || s.pos === 'SB') && PA.depthKey(s.bb) === 'deep' && !RS.bubble && !s.bubble && !s.bvb && !RS.edit) {
      var REDB = ['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AKo'], DOTB = ['TT', '99', '88', '77', 'AQs', 'AQo'];
      var PB = { red: { bg: '#c62828', fg: '#ffffff', lbl: '3-bet (4 fois l’ouverture, 5 fois à 70 BB et plus), puis tapis ou payer son tapis' }, blue: { bg: '#a9d2f7', fg: '#0a2340', lbl: '3-bet (4 fois l’ouverture, 5 fois à 70 BB et plus), puis se coucher face au 4-bet' }, green: { bg: '#63e083', fg: '#06280f', lbl: 'payer l’ouverture' } };
      var cntB = { red: [], blue: [], green: [] }; plan3 = {};
      PA.HANDS.forEach(function (h) { var a = cm[h]; if (a === 'raise' || a === 'allin' || a === 'fourbet') { var k = REDB.indexOf(h) >= 0 ? 'red' : 'blue'; plan3[h] = PB[k]; cntB[k].push(h); } else if (a === 'call') { plan3[h] = PB.green; cntB.green.push(h); } else plan3[h] = a; });
      var pcB = function (l) { return String(PA.pct(l)).replace('.', ',') + ' %'; };
      out += '<div class="legend3"><div><i style="background:' + PB.red.bg + '"></i><span><b>Rouge</b> : 3-bet, et s’il te fait tapis (4-bet), tu paies. <small>' + pcB(cntB.red) + '</small></span></div>' +
        '<div><i style="background:' + PB.blue.bg + '"></i><span><b>Bleu</b> : 3-bet, et face à son 4-bet, tu te couches. <small>' + pcB(cntB.blue) + '</small></span></div>' +
        '<div><i style="background:' + PB.green.bg + '"></i><span><b>Vert</b> : tu paies l’ouverture. <small>' + pcB(cntB.green) + '</small></span></div>' +
        '<div><i style="background:' + CSSVAR['a-fold'] + '"></i><span><b>Gris</b> : tu te couches.</span></div></div>' +
        '<div class="small muted">Contre un joueur qui 4-bet large, ' + DOTB.filter(function (h) { return cntB.blue.indexOf(h) >= 0; }).join(', ').replace(/T/g, '10') + ' paient aussi son tapis. ' + (s.pos === 'SB' ? 'En petite blinde, on 3-bet ou on se couche : on ne paie qu’avec quelques petites paires, la grosse blinde parle encore derrière toi. ' : '') + 'Rappel : ta relance depuis les blindes est un 3-bet ; le 4-bet, c’est sa réponse (<a href="#lecon-7">chapitre 7</a>).</div>';
      if (RS.hero && plan3[RS.hero] && plan3[RS.hero].lbl) out += '<div class="small" style="color:var(--gold)">' + RS.hero + ' : ' + plan3[RS.hero].lbl + '.</div>';
    } else
    out += '<div class="legend">' + Object.keys(acts).sort().map(function (k) { return '<span><i style="background:' + CSSVAR[actColor(k, s.type)] + '"></i>' + actName(k, s) + '</span>'; }).join('') + '</div>';
    var pmap = propMap(s);
    if (s.bvb) {
      var bvL = PA.HANDS.filter(function (h) { return cm[h] !== 'fold'; });
      out += rangeGrid(cm, s.type, RS.hero, false) + '<p class="muted small">Grilles calculées au solveur pour le club : petite blinde contre grosse blinde, ante de grosse blinde (1 BB), limp autorisé. Les mêmes pour tous les profils ; tu ne peux pas les modifier. Les mains mixtes (jouées de deux façons par le solveur) prennent la couleur de l’action la plus fréquente. La range de Lionel (onglet Ouvrir, SB) reste ta base si tu préfères relancer ou te coucher. Cours : <a href="#lecon-51">chapitre 51</a> · exercice S’entraîner › Situations › « Bataille des blindes ».</p>';
      return out;
    }
    out += '@@EDIT@@' + rangeGrid(plan3 || cm, s.type, RS.hero, RS.edit && !RS.bubble, bdiff, pmap);
    if (prof === 'perso') out += PA.persoBase() === 'club' ? '<div class="small muted">Ta range : celle du club (Lionel), une range 6-max. La 1re place à parler (LJ, et aussi UTG à MP sur une table à 9 ou 10) joue la range vue au club ; HJ, CO et le bouton s’élargissent d’un cran à chaque place ; la petite blinde ouvre comme le bouton. Les couleurs disent quoi faire si on te relance.</div>' : '<div class="banner">Ton profil Perso a été créé avant la range du club : il part encore du profil TAG. <button class="btn gold" data-act="persoClub" style="margin-top:6px">Repartir de la range du club</button></div>';
    var plr = PA.player();
    var ed = '';
    if (plr && !plr.testDone && !CLUB) ed += '<div class="banner">Ta range sera personnalisable après le test de profil : il faut d’abord savoir comment tu joues. Ensuite, tu pourras changer la couleur de chaque case (ouvrir, payer, relancer, se coucher).</div><a class="btn block" href="#testmenu">Faire le test de profil</a>';
    else if (prof !== 'perso' && !CLUB) ed += '<div class="row"><button class="btn gold" data-act="persoStart">Personnaliser ma range</button><span class="muted small">Tu repasses sur la range du club, et tu changes la couleur des cases une par une.</span></div>';
    if (prof === 'perso' && plr && plr.testDone) ed += '<div class="row"><button class="btn" data-act="toggleEdit">' + (RS.edit ? 'Terminer la modification' : 'Modifier cette range') + '</button>' + (RS.edit && plan3 ? '<div class="brush">' + [['gris', 'Gris', CSSVAR['a-fold']], ['bleu', 'Bleu', '#a9d2f7'], ['vert', 'Vert', '#63e083'], ['rouge', 'Rouge', '#c62828']].map(function (b) { return '<button class="' + (RS.brush === b[0] ? 'on' : '') + '" data-act="rsBrush" data-v="' + b[0] + '"><i style="background:' + b[2] + '"></i>' + b[1] + '</button>'; }).join('') + '</div>' : '') + (RS.edit ? '<span class="muted small">' + (plan3 ? (RS.brush ? 'Pinceau ' + RS.brush + ' : touche les cases à mettre en ' + RS.brush + '. Touche à nouveau la couleur pour revenir au mode « chaque toucher change la couleur ».' : 'Choisis une couleur puis touche les cases, ou touche une case pour faire tourner sa couleur : gris, rose, vert, orange.') + ' Tu peux ainsi élargir ta range au cas par cas. La suite face à une relance vaut pour tout le groupe de places (UTG à MP ; LJ à CO ; bouton ; petite blinde).' : 'Touchez une case pour changer son action.') + '</span>' : '') + '</div>';
    if (plr && RS.profile === 'perso' && plr.persoProp && propCount(plr)) ed = '<div class="prop-bar"><div><b>Le test de profil te propose ' + propCount(plr) + ' changement' + (propCount(plr) > 1 ? 's' : '') + '</b>' + (pmap ? ' (' + Object.keys(pmap).length + ' sur cette grille, entouré' + (Object.keys(pmap).length > 1 ? 's' : '') + ' de pointillés bleus)' : ' (aucun sur cette grille)') + '. Ta range ne change que si tu acceptes : touche une case entourée pour accepter son changement.</div><div class="row"><button class="btn" data-act="propAll">Tout accepter</button><button class="btn" data-act="propNone">Tout refuser</button></div></div>' + ed;
    out = out.replace('@@EDIT@@', ed);
    if (PC_FULL && !window.PA_RANGEWIN) out += '<button class="btn block" data-act="rwOpen">🪟 Ouvrir Ma range dans une fenêtre à part</button>';
    // rappel discret : les tailles du club après le flop (repliable)
    if (window.PA_MEMO && window.PA_MEMO.clubSizes) {
      var CZ = window.PA_MEMO.clubSizes(), szLine = function (r) { return '<div class="szm-r"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; };
      out += '<div class="szm"><button class="szm-h" data-act="szmToggle" aria-expanded="' + (RS.szm ? 'true' : 'false') + '">📏 Après le flop : les tailles du club <span>' + (RS.szm ? '▴' : '▾') + '</span></button>' +
        (RS.szm ? '<div class="szm-b">' + (s.type === 'open' ? '<div class="small muted">Tu as ouvert : si on te paie, c’est toi qui mises en premier (c-bet).</div>' : (s.type === 'bbdef' || s.type === 'def' ? '<div class="small muted">Tu as payé : le donk bet (50 %) se garde pour les boards bas et connectés qui t’aident.</div>' : '')) +
          ['flop', 'turn', 'river'].map(function (k) { return '<div class="szm-s">' + { flop: 'Flop', turn: 'Turn', river: 'River' }[k] + '</div>' + CZ[k].map(szLine).join(''); }).join('') +
          '<div class="small muted">En % du pot. Repères validés par Lionel. Exemples : <a href="#lecon-20">chapitre 20</a>, <a href="#lecon-25">25</a> et <a href="#lecon-28">28</a> · fiche mémo · exercice <a href="#taille">Quelle taille au flop ?</a></div></div>' : '') + '</div>';
    }
    if (s.type === 'callshove' || (s.type === 'open' && PA.depthKey(s.bb) === 'push')) out += '<p class="muted small">Tables d’équilibre en jetons (antes de 0,125 BB), calculées pour le cours. Près d’une bulle, resserre tes payes.</p>';
    if (prof !== 'nit' && prof !== 'tag' && (s.type === 'def')) out += '<p class="muted small">Ranges construites à partir du livre ; vérification au solveur prévue.</p>';
    return out;
  }
  // bataille des blindes : le pourquoi de chaque grille
  function bvbWhy(node, band) {
    var T = {
      sb: { deep: 'Petite blinde, 30 BB et plus : tu relances à 3,5 BB une main sur quatre (24 % : ta valeur, de 88 à AA, AJs à AKs, KJo, QJo, ATo, plus des bluffs avec les rois et as dépareillés faibles, K6o à K3o, A3o, A2o), tu complètes les mains moyennes (59 %) et tu jettes les 17 % pires (petites dépareillées sans as ni roi). Limper puis payer avec une main faible est la pire option : ses relances en bluff te dominent.', mid: 'Petite blinde, 15 à 30 BB : plus de petite relance. Tapis (24 %) avec les mains qui gagnent souvent à tapis mais jouent mal après le flop (as dépareillés, rois et dames moyens, connecteurs assortis) ; complète le reste (68 %), y compris tes grosses paires pour piéger ; jette les pires mains (8 %).', push: 'Petite blinde, moins de 15 BB : tapis avec plus de la moitié des mains (54 %) ; complète AA et QQ à 77 pour piéger, et les mains moyennes qui gagnent trop peu à tapis (38 %) ; jette les petites mains dépareillées (8 %).' },
      limp: { deep: 'Grosse blinde face au limp de la SB, 30 BB et plus : relance à 4 BB avec 42 % des mains : toute ta valeur (tous les as, les paires, les bons rois et dames, ne piège rien) et tes pires poubelles en bluff (7-2, 6-2, 5-2, 4-3, 3-2) : elles attaquent ses limp-fold. Checke tes mains moyennes, surtout les dames et les valets moyens : il paie avec ses dames et te domine.', mid: 'Grosse blinde face au limp, 15 à 30 BB : relance à 3 BB (20 %) ou fais tapis (25 %), checke le reste (55 %).', push: 'Grosse blinde face au limp, moins de 15 BB : fais tapis avec 4 mains sur 5 ; checke seulement les petites mains dépareillées (valet, dix, neuf ou huit avec une petite carte).' },
      raise: { deep: 'Grosse blinde face à la relance de la SB (3,5 BB) : jette environ 43 % de tes mains (les petites dépareillées sans as ni roi, les petites assorties sans connexion). Paie le reste, toutes tes as et rois assortis compris. 3-bet petit (10,5 BB) et polarisé avec 9 % : la valeur (99 et mieux, AK, AQ, AJ, KQs) et quelques petits connecteurs assortis en bluff.', mid: 'Grosse blinde face à une petite relance de la SB, 15 à 30 BB : paie très large, fais tapis avec 22 % des mains (paires, as, gros rois). Avec la grille du club, la SB ne relance plus petit à ce tapis : cette grille sert contre un adversaire qui le fait.', push: 'Moins de 15 BB : la SB du club ne relance pas petit, elle fait tapis ou complète. Grille indicative contre un adversaire qui relance petit.' },
      shove: { deep: 'À 30 BB et plus, la SB ne fait presque jamais tapis : paie seulement avec 77 et mieux, AT assorti, AJ et mieux, et KQ assorti. Grille indicative.', mid: 'Grosse blinde face au tapis de la SB, 15 à 30 BB : paie un quart des mains (25 % : paires, as, gros rois et dames).', push: 'Grosse blinde face au tapis de la SB, moins de 15 BB : paie presque une main sur deux (45 %).' }
    };
    return (T[node] || T.sb)[band] || '';
  }
  // pourquoi la défense de grosse blinde change selon l'ouvreur
  function bbDefWhy(s) {
    var t = [];
    if (PA.depthKey(s.bb) === 'push') t.push('Sous 20 BB, plus de petit 3-bet : tu fais tapis par-dessus l’ouverture avec tes mains fortes et celles qui bloquent les siennes, tu paies les mains qui se jouent bien après le flop, tu jettes le reste.');
    if (s.vp === 'serre') t.push('Un joueur serré ouvre peu de mains, donc des mains fortes : tu jettes tes mains dominées (petits as et rois dépareillés), tu arrêtes les 3-bets de bluff et tu paies même avec de bonnes mains.');
    else if (s.vp === 'large') t.push('Un joueur large ouvre beaucoup de mains faibles : tu défends plus et tu 3-bets plus souvent pour la valeur, car il paie avec moins bien.');
    else if (s.vp === 'mani') t.push('Un maniaque ouvre presque tout et paie les 3-bets trop large : tu défends très large et tu 3-bets pour la valeur avec toutes tes bonnes mains, sans bluffer.');
    if (s.sz === 2) t.push('Relance à 2 BB : tu paies 1 BB pour un pot de 4,5 BB avec les antes, la cote est excellente, tu défends plus de mains.');
    else if (s.sz === 3) t.push('Relance à 3 BB ou plus : la cote est moins bonne, tu jettes tes mains les plus faibles.');
    if (!t.length) t.push('En grosse blinde, tu as déjà mis 1 BB : la cote te permet de défendre large. Règle le profil de l’ouvreur et la taille de sa relance pour voir ta range s’adapter.');
    return t.join(' ');
  }
  function vsTxt(s) { return PA.vsOn(s) ? ' (' + [s.vp && s.vp !== 'std' ? 'ouvreur ' + PA.VS_PROF[s.vp].name.toLowerCase() : '', s.sz && s.sz !== 2.5 ? 'relance à ' + (s.sz === 3 ? '3 BB ou plus' : '2 BB') : ''].filter(Boolean).join(', ') + ')' : ''; }
  function describeSit(s) {
    if (s.bvb) return { open: 'en petite blinde, tout le monde s’est couché, à ' + s.bb + ' BB', iso: 'en grosse blinde, la petite blinde complète, à ' + s.bb + ' BB', def: 'en grosse blinde, la petite blinde relance à 3 BB, à ' + s.bb + ' BB', callshove: 'en grosse blinde face au tapis de la petite blinde, à ' + s.bb + ' BB' }[s.type];
    if (s.bubble) { var s1 = {}, k1; for (k1 in s) if (k1 !== 'bubble') s1[k1] = s[k1]; return describeSit(s1) + ' (bulle, ' + PA.BUBBLE_NAME[s.bubble] + ')'; }
    if (s.hu) return s.type === 'push' ? 'en heads-up au bouton (petite blinde) à ' + PA.nearestPush(s.bb) + ' BB' : 'en heads-up en grosse blinde, face au tapis du bouton à ' + PA.nearestPush(s.bb) + ' BB';
    if (s.type === 'open') { var first = s.pos === 'UTG' ? 'premier à parler' : 'personne n’a ouvert avant toi'; return PA.depthKey(s.bb) === 'push' ? 'en ' + s.pos + ' à ' + PA.nearestPush(s.bb) + ' BB, ' + first : 'en ' + s.pos + ', ' + first; }
    if (s.type === 'def') return 'en ' + s.pos + ' face à une relance ' + s.opener + (s.pos === 'BB' && PA.depthKey(s.bb) === 'push' ? ' à ' + Math.round(s.bb) + ' BB' : '') + vsTxt(s);
    if (s.type === 'iso') return 'en ' + s.pos + ' face au limp ' + s.opener + (s.bb <= 20 ? ' (moins de 20 BB)' : (s.bb < 40 ? ' (sous 40 BB)' : ''));
    if (s.type === 'squeeze') return 'en ' + s.pos + ' : ' + s.opener + ' ouvre, ' + s.caller + ' paie' + (s.bb < 40 ? ' (sous 40 BB)' : '');
    if (s.type === 'vs3bet') return { ip: 'au bouton face au 3-bet des blindes', oop: 'au CO face au 3-bet du bouton', early: 'en début de table face à un 3-bet tardif', bvb: 'en petite blinde face au 3-bet de la grosse blinde' }[s.scen];
    return 'en ' + s.pos + ' face au tapis ' + s.opener + ' à ' + PA.nearestPush(s.bb) + ' BB';
  }
  function floatSheet() { return window.matchMedia && window.matchMedia('(min-width: 900px) and (pointer: fine)').matches; }
  function sheetPos() { try { var o = JSON.parse(localStorage.getItem('pa2rsheet') || 'null'); if (o && isFinite(o.x) && isFinite(o.y)) { o.x = Math.max(0, Math.min(window.innerWidth - 120, o.x)); o.y = Math.max(0, Math.min(window.innerHeight - 60, o.y)); return o; } } catch (e) {} return null; }
  (function () {
    var D = null;
    document.addEventListener('pointerdown', function (e) {
      var bar = e.target.closest ? e.target.closest('.sheet-bar') : null; if (!bar || e.target.closest('.sheet-x')) return;
      var sh = bar.closest('.sheet'), r = sh.getBoundingClientRect(); e.preventDefault();
      D = { sh: sh, dx: e.clientX - r.left, dy: e.clientY - r.top }; sh.classList.add('moving');
    });
    document.addEventListener('pointermove', function (e) {
      if (!D) return; var W = window.innerWidth, H = window.innerHeight, r = D.sh.getBoundingClientRect();
      D.sh.style.left = Math.max(-r.width + 120, Math.min(W - 120, e.clientX - D.dx)) + 'px'; D.sh.style.top = Math.max(0, Math.min(H - 50, e.clientY - D.dy)) + 'px';
    });
    function save(sh) { var r = sh.getBoundingClientRect(); try { localStorage.setItem('pa2rsheet', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) })); } catch (e) {} }
    document.addEventListener('pointerup', function () { if (!D) return; D.sh.classList.remove('moving'); save(D.sh); D = null; });
    // la taille changée par le coin est aussi retenue
    if (window.ResizeObserver) { var RO = new ResizeObserver(function (en) { en.forEach(function (x) { if (x.target.classList.contains('float') && !D && x.target.isConnected && x.target.dataset.ready) save(x.target); x.target.dataset.ready = '1'; }); }); new MutationObserver(function () { var sh = document.querySelector('.sheet.float'); if (sh && !sh.dataset.obs) { sh.dataset.obs = '1'; RO.observe(sh); } }).observe(document.body, { childList: true, subtree: true }); }
  })();
  function renderSheet() {
    var host = $('#sheet');
    if (!ui.sheet) { host.innerHTML = ''; return; }
    if (ui.sheet === 'range') {
      // sur PC : fenêtre flottante qu'on déplace où on veut (la table reste visible et utilisable derrière)
      var fl = floatSheet(), pos = fl ? sheetPos() : null, sc0 = host.querySelector('.sheet') ? host.querySelector('.sheet').scrollTop : 0;
      host.innerHTML = '<div class="sheet-bg' + (fl ? ' float' : '') + '"' + (fl ? '' : ' data-act="closeSheet"') + '><div class="sheet stack' + (fl ? ' float' : '') + '" role="dialog" aria-label="Ma range" data-stop="1"' + (pos ? ' style="left:' + pos.x + 'px;top:' + pos.y + 'px' + (pos.w ? ';width:' + pos.w + 'px;height:' + pos.h + 'px' : '') + '"' : '') + '>' +
        (fl ? '<div class="sheet-bar" title="Fais glisser pour déplacer la fenêtre"><span>✥ Ma range</span><span class="small muted">glisse-moi où tu veux · coin en bas à droite pour la taille</span><button class="sheet-x" data-act="closeSheet" aria-label="Fermer">✕</button></div>' : '<div class="grab"></div>') +
        rangeBody(false) + '<button class="btn block" data-act="closeSheet">Fermer</button></div></div>';
      if (sc0) host.querySelector('.sheet').scrollTop = sc0;
    }
  }

  /* ---------- Apprendre ---------- */
  function apprendreView() {
    var n = window.PA_LESSONS ? window.PA_LESSONS.CHAPTERS.length : 47;
    var body = '<div class="stack"><h1>Apprendre</h1>' +
      '<a class="big-cta cta-s" href="#lecons" style="text-decoration:none"><div><div class="cta-t">📖 Le cours</div><div class="cta-d">' + n + ' leçons, avec quiz, podcasts, examens et le PDF.</div></div>' + IC.arrow + '</a>' +
      '<div class="lst">' +
      '<a class="tile" href="#ranges"><b>Ma range</b><span>Vue globale et toutes les situations, en plein écran.</span></a>' +
      '<a class="tile" href="#apf"><b>Le solveur</b><span>Après le flop : que faire ? Ta position, le flop, ta main. Et le mode avancé.</span></a>' +
      '<a class="tile" href="#memo"><b>Fiche mémo</b><span>Tailles, seuils, outs : tout sur une page, à imprimer.</span></a>' +
      '<a class="tile" href="#lexique"><b>Lexique</b><span>Tous les termes du cours, avec définitions et recherche.</span></a></div></div>';
    return shell('apprendre', body);
  }
  function rangesView() {
    var p = PA.player(); if (!RS.profile) RS.profile = p.profile || 'perso';
    if (PC_FULL && !ui.rwHere && !ui.rwFail) {
      if (!ui.rwShown) { ui.rwShown = true; openRange(null); }
      return shell('apprendre', '<div class="stack"><button class="back" data-act="nav" data-v="apprendre">‹ Apprendre</button><h1>Ma range</h1>' + yo('Sur PC, Ma range s’ouvre dans sa propre fenêtre : pose-la où tu veux, à côté d’un autre jeu ou sur un deuxième écran.') + '<button class="btn gold block" data-act="rwOpen">Afficher la fenêtre Ma range</button><button class="btn block" data-act="rwHere">Afficher Ma range ici</button></div>');
    }
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="apprendre">‹ Apprendre</button>' +
      '<div class="seg">' + Object.keys(PA.PROFILES).map(function (k) { return '<button class="' + (RS.profile === k ? 'on' : '') + '" data-act="rsProf" data-v="' + k + '">' + PA.PROFILES[k].short + '</button>'; }).join('') + '</div>' +
      (ui.propMsg !== undefined && ui.propMsg !== null ? yo(ui.propMsg ? 'Le test te propose ' + ui.propMsg + ' changement' + (ui.propMsg > 1 ? 's' : '') + ' : ils sont entourés de pointillés bleus. Ta range ne change que si tu les acceptes.' : 'Le test ne propose aucun changement : tes choix suivent ta range.') : '') +
      (ui.persoMsg && RS.profile === 'perso' ? yo('Ton profil Perso est prêt. Il est maintenant ton profil actif : Ma range, le plan de jeu, les exercices et le tracker l’utilisent. Tu peux encore modifier chaque case.') + '<div class="card stack"><b>Ce que j’ai construit</b>' + window.PA_PERSO.summary(ui.persoMsg) + '</div>' : '') +
      '<div class="stack" id="rangeFull">' + rangeBody(true) + '</div>' +
      (EMBED ? '' : '<div class="row"><button class="btn" data-act="print">Imprimer cette range</button><a class="btn gold" href="#plan-imprimable">Plan de jeu à imprimer</a></div>') + '</div>';
    return shell('apprendre', body);
  }
  function coursView() {
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="apprendre">‹ Apprendre</button><h1>Le cours</h1>' +
      yo('Le cours complet en PDF, mis en page en couleurs : les ' + (window.PA_LESSONS ? window.PA_LESSONS.CHAPTERS.length : 48) + ' chapitres, avec un encadré pour l’idée clé, l’erreur fréquente et ce qu’il faut retenir, le quiz de chaque chapitre et les grilles de ranges en annexe. Pratique à imprimer ou à lire sur tablette.') +
      (EMBED ? '<div class="card muted">Le PDF du cours sera inclus dans l’appli installée (téléphone et PC). Cette version de test en ligne ne le contient pas.</div>' :
      '<a class="btn gold" href="cours/poker-academy-cours.pdf" target="_blank" rel="noopener">Ouvrir le cours (PDF, environ 240 pages)</a>' +
      '<a class="btn" href="cours/poker-academy-cours.pdf" download>Télécharger le cours complet (PDF)</a>' + '<h2>Les fiches à imprimer</h2><div class="small muted">À imprimer en recto verso et à garder pour le club.</div>' + '<a class="btn" href="fiches/Fiche-ouvertures-et-tailles-de-mise.pdf" target="_blank" rel="noopener">Ouvertures (range de Lionel) et tailles de mise · 2 pages</a>' + '<a class="btn" href="fiches/Fiche-defense-grosse-blinde.pdf" target="_blank" rel="noopener">Défendre ma grosse blinde : le plan · 2 pages</a>' + '<a class="btn" href="fiches/Fiche-defense-bouton.pdf" target="_blank" rel="noopener">Défendre au bouton : le plan · 2 pages</a>' + '<a class="btn" href="fiches/Fiche-petite-blinde.pdf" target="_blank" rel="noopener">La petite blinde : le plan · 2 pages</a>' + '<a class="btn" href="fiches/Fiche-apres-le-flop.pdf" target="_blank" rel="noopener">Après le flop : le plan et les chiffres · 2 pages</a>' + '<a class="btn" href="fiches/Fiche-fin-de-tournoi.pdf" target="_blank" rel="noopener">Fin de tournoi : tapis, bulle, table finale · 2 pages</a><a class="btn" href="fiches/Fiche-space-ko.pdf" target="_blank" rel="noopener">Space KO : qui couvre qui, bulle, table finale · 1 page</a>' + '<a class="btn" href="fiches/Fiche-bankroll.pdf" target="_blank" rel="noopener">La bankroll : combien de buy-ins, monter, redescendre · 2 pages (A5)</a>' + '<a class="btn" href="fiches/Fiche-paires-as-hauteur-a-trois.pdf" target="_blank" rel="noopener">Après le flop : paire servie sur board bas, as-hauteur sur board sec, coups à trois · 4 pages (A5)</a>' + '<a class="btn" href="fiches/Fiche-defense-et-reponse-au-3-bet.pdf" target="_blank" rel="noopener">Défense des blindes et réponse au 3-bet, en détail · 4 pages</a>') + '<a class="btn" href="#cours-imprimable">Imprimer depuis l’appli (texte seul, sans couleurs)</a><div class="small muted">Les deux contiennent les mêmes leçons, refaites à chaque mise à jour. Le PDF est mis en page (couleurs, encadrés, quiz et grilles de ranges en annexe) ; la version texte s’imprime directement depuis l’appli, avec la fiche mémo et le lexique.</div></div>';
    return shell('apprendre', body);
  }

  /* ---------- S'entraîner ---------- */
  // invitation au test de profil : des boutons, pas seulement un message
  function testAsk() {
    return '<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn gold" href="#testmenu" style="flex:2">▶ Faire le test de profil</a><button class="btn" data-act="testSkip" style="flex:1">Plus tard</button></div>';
  }
  function entrainerView() {
    var p = PA.player();
    var wk = '';
    if (window.PA_WEEK) { try { var W = window.PA_WEEK.get(p), nd = Object.keys(W.done).filter(function (k) { return W.done[k]; }).length; wk = '<a class="tile" href="#semaine"><b>📅 Mon plan de la semaine</b><span>15 min par jour sur tes points faibles : ' + esc(W.focus.slice(0, 2).map(function (k) { return (PA.NOTIONS[k] || k).toLowerCase(); }).join(', ')) + '… · ' + nd + '/7 jours faits</span></a>'; } catch (e) {} }
    var body = '<div class="stack"><h1>S’entraîner</h1>' +
      (!p.testDone && !p.testSkip ? yo('Commence par le test de profil : il me dit ton vrai style et tes erreurs.') + testAsk() : '') +
      '<div class="sec">Aujourd’hui</div>' +
      '<button class="big-cta cta-s" data-act="seance"><div><div class="cta-t">Séance du jour</div><div class="cta-d">20 décisions choisies pour toi · environ 10 min</div></div>' + IC.arrow + '</button>' +
      '<div class="lst">' + wk +
      '<a class="tile" href="#mesfuites"><b>🎯 Mes vraies mains</b><span>Tes propres coups de tournoi, arrêtés à ta décision : tes fuites à corriger.</span></a>' +
      '<a class="tile" href="#testmenu"><b>🧪 Test de profil</b><span>' + (p.lastTest ? 'Dernier test : ' + new Date(p.lastTest.at).toLocaleDateString('fr-FR') + ' · le refaire pour mesurer tes progrès.' : '30, 60 ou 90 mains pour connaître ton vrai style.') + '</span></a></div>' +
      '<div class="sec">Par thème</div><div class="lst">' +
      '<a class="tile" href="#avantflop"><b>🂠 Avant le flop</b><span>Ouvrir, défendre, 3-bet, squeeze, tapis ou fold, payer un tapis, cartes.</span></a>' +
      '<a class="tile" href="#apresflophub"><b>🃏 Après le flop</b><span>Tailles de mise, face à une mise, turn et river, cas concrets, face au solveur.</span></a>' +
      '<a class="tile" href="#calculs"><b>🧮 Calculs</b><span>Calcul rapide, outs et cote, bulle et ICM, PKO, calculateurs d’équité.</span></a></div>' +
      '<div class="sec">Jouer</div><div class="lst">' +
      '<a class="tile" href="#partie"><b>♠ Jouer une partie</b><span>Sit &amp; Go, tournoi de 100 joueurs, moments clés, PKO, avec ou sans Yo.</span></a></div>' +
      '</div>';
    return shell('entrainer', body);
  }
  function hubView(title, items) {
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="entrainer">‹ S’entraîner</button><h1>' + title + '</h1><div class="lst">' + items.join('') + '</div></div>';
    return shell('entrainer', body);
  }
  function sitT(v, t, d) { return '<button class="tile" data-act="startSit" data-v="' + v + '"><b>' + t + '</b><span>' + d + '</span></button>'; }
  function lnkT(h, t, d) { return '<a class="tile" href="#' + h + '"><b>' + t + '</b><span>' + d + '</span></a>'; }
  function avantFlopView() {
    return hubView('Avant le flop', [
      lnkT('preflop', 'Préflop', 'Ouvrir, défendre, 3-bet. Par position et profondeur.'),
      lnkT('cartes', 'Cartes', 'Je joue ou je jette ? 20 cartes rapides' + (window.PA_CARDS && window.PA_CARDS.due() ? ' (' + window.PA_CARDS.due() + ' à revoir)' : '') + '.'),
      lnkT('choix3b', '3-bet, squeeze ou pas ?', 'Valeur, bluff, payer ou se coucher, selon qui ouvre et qui paie.'),
      lnkT('choixprofil', '3-bet selon le profil', 'La même main au bouton, contre un régulier, un joueur qui paie trop et un joueur qui se couche trop.'),
      sitT('iso', 'Isoler un limper', 'Un joueur limpe devant toi : isoler, sur-limper ou se coucher, selon ta position.'),
      sitT('squeeze', 'Squeezer', 'Une relance et un payeur devant toi : squeeze, payer ou se coucher, selon ta position.'),
      sitT('vs3bet', 'Face au 3-bet', 'Tu as ouvert, on te relance.'),
      lnkT('planquiz', 'Plan de jeu', 'Ouvrir, 3-bet ou payer… puis la suite si on te sur-relance.'),
      sitT('push', 'Tapis ou fold', 'Moins de 20 BB, tout le monde s’est couché jusqu’à toi.'),
      sitT('callshove', 'Payer un tapis', 'Un adversaire pousse : payer ou se coucher ?'),
      lnkT('courtopen', 'Ouvrir petit, tapis ou se coucher ?', 'De 6 à 25 BB, tout le monde s’est couché : le haut et le bas de ta range ouvrent à 2 BB, le milieu fait tapis. Et l’escalier des tapis selon ta place.'),
      lnkT('courtface', 'Face à une ouverture, tapis court', 'À 8 BB, payer, tapis ou se coucher ? À 14 BB et à 20 BB, tapis ou se coucher ?'),
      sitT('hu', 'Tapis ou fold en heads-up', 'Un contre un, moins de 15 BB.'),
      sitT('bvb', 'Bataille des blindes', 'Petite blinde contre grosse blinde, limp autorisé.'),
      lnkT('bvbmethode', 'Bataille des blindes : la méthode', 'Petite blinde : relancer, compléter ou jeter ? Grosse blinde : relancer tes poubelles ou checker, 3-bet, payer ou jeter ? Avec le pourquoi de chaque main.')]);
  }
  function apresFlopHubView() {
    return hubView('Après le flop', [
      lnkT('taille', 'Quelle taille au flop ?', 'Ta position, le flop, ta main : check, petit, la moitié, gros ? Les tailles du club, avec un bilan de cohérence.'),
      lnkT('misecheck', 'Miser ou checker ?', 'Tu as ouvert au bouton, la grosse blinde paie : ta main valorise ? elle fait coucher de l’équité ? Les deux, tu mises ; une seule, tu mixes ; aucune, tu checkes.'),
      lnkT('barrel3b', 'Barrel, abandon ou call ?', 'Pot 3-bet hors de position : quelle taille au flop, quels bluffs à la turn, tapis ou abandon à la river, et quand payer. Les bloqueurs expliqués.'),
      lnkT('quipaie', 'Quelle main paie ?', 'À la river, face à une grosse mise : entre deux mains, choisis celle qui paie. Les bloqueurs de sa valeur et de ses bluffs (chapitre 30).'),
      lnkT('continuer', 'Continuer ou abandonner ?', 'Ta grosse main avant le flop tourne mal : la garder ou la lâcher ? La range adverse, son profil et l’ICM (ne pas tomber amoureux de sa main).'),
      lnkT('cbetflop', 'Quel c-bet sur ce flop ?', 'Pot 3-bet, tu as sur-relancé au bouton : toute la range petit, check souvent, mise chère, 15 % ou tapis ?'),
      lnkT('facemise', 'Face à une mise', 'On te mise un tiers, la moitié ou le pot : te coucher, payer ou relancer ?'),
      lnkT('arbres', '🌳 Arbres de décision', 'Avant de payer au flop, prépare la suite : turns et rivers rangées en familles, une action pour chacune. Deux exemples, ton propre arbre, et un exercice.'),
      lnkT('turnriver', 'Turn et river', 'Deuxième mise ou check selon la carte, puis valeur, mise de blocage ou bluff à la river.'),
      lnkT('lecture', 'Lire la range adverse', 'Il ouvre, il paie, il relance : colorie les mains qu’il peut avoir, l’appli corrige.'),
      lnkT('cas', 'Cas concrets', 'A4 assorti en pot 3-bet, AK raté, top paire en grosse blinde… : que fait le solveur ?'),
      lnkT('apresflop', 'Flop, turn, river', 'Miser, checker, payer, relancer : tes décisions comparées au solveur. Toutes les mains, ou seulement paires et as forts.')]);
  }
  function calculsView() {
    return hubView('Calculs', [
      lnkT('calcul', 'Calcul rapide', 'Cote du pot, défense minimale, bluff, outs : 20 secondes par question.'),
      sitT('outs', 'Outs et cote', 'Compter ses outs à la turn et comparer à la cote.'),
      sitT('icm', 'Bulle et ICM', 'Payer un tapis à la bulle ou en table finale : jetons contre euros.'),
      sitT('bulle', 'Jouer la bulle', 'Ouvrir, défendre, payer un tapis à l’approche des places payées, selon ton tapis.'),
      sitT('pko', 'PKO et Space KO', 'La prime change la cote : payer ou se coucher ?'),
      lnkT('outils', 'Calculateurs', 'Équité main contre main ou contre une range, ICM, prime PKO, compteur de M.')]);
  }
  var GLOBE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5aa9ff" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>';
  function clubView() {
    var body = '<div class="stack"><h1>Club</h1><div class="uv-sec uv-tgold">EN SALLE · À VIRE</div>' +
      '<a class="big-cta cta-s" href="#tournoi" style="text-decoration:none"><div><div class="cta-t">⏱ Tournoi du club</div><div class="cta-d">Mercredi et deep · minuteur, inscriptions, tables. Compte au championnat.</div></div>' + IC.arrow + '</a>' +
      '<div class="uv-sec uv-tblue">EN LIGNE · CHACUN CHEZ SOI</div><a class="uv-cta uv-bblue" href="#etude"><span class="uv-ico" style="background:#06223f">' + GLOBE + '</span><div><div class="cta-t">Étude Viroise</div><div class="cta-d">Le tournoi en ligne du club · son propre classement, 0 point au championnat.</div></div></a>' +
      '<div class="uv-sec uv-tgold">LE CLUB</div>' +
      '<div class="lst">' +
      '<a class="tile" href="#classement"><b>Championnat</b><span>Classement annuel, semaine par semaine, détail des tournois.</span></a>' +
      '<a class="tile" href="#mainsclub"><b>Mains du club</b><span>Un coup joué au club, la question à se poser et le commentaire de Lionel.</span></a>' +
      '<a class="tile" href="#analyser?adv"><b>Adversaires du club</b><span>Le carnet : profil et notes de chaque joueur.</span></a>' +
      '<a class="tile" href="#zone"><b>Ma zone de tapis</b><span>Ton tapis et les blindes : ta zone (profond, moyen, court, tapis ou rien), quoi faire et ta grille.</span></a>' +
      '<a class="tile" href="#fiche"><b>Avant la partie</b><span>Ta fiche : structure, plan par phase, fuites à surveiller, adversaires attendus.</span></a>' +
      '<a class="tile" href="#coach"><b>Mode coach</b><span>Transformer une main du club en quiz à partager sur le groupe.</span></a>' +
      '<a class="tile" href="#analyser?club"><b>Noter une main du club</b><span>À la voix ou en quelques touches, pour la revoir plus tard.</span></a>' +
      '<a class="tile" href="#minuteur"><b>Minuteur seul</b><span>Les niveaux en grand écran, sans gestion des joueurs.</span></a></div></div>';
    return shell('club', body);
  }
  /* ---------- Ma zone de tapis (soirée club) : ton tapis et les blindes → ta zone, quoi faire, la bonne grille ---------- */
  var ZN = { stack: '', sb: '', bb: '', ante: '', pos: 'BTN', fromTimer: false };
  function zoneView() {
    var p = PA.player(), prof = p.profile || 'tag';
    if (!ZN.fromTimer && window.PA_TIMER && window.PA_TIMER._live) { try { var lv = window.PA_TIMER._live(), Lc = lv.L[lv.idx]; if (Lc && !Lc.pause && !ZN.bb) { ZN.sb = String(Lc.sb); ZN.bb = String(Lc.bb); ZN.ante = String(Lc.ante || ''); } } catch (e) {} ZN.fromTimer = true; }
    var num = function (v) { return parseFloat(String(v).replace(/\s/g, '').replace(',', '.')) || 0; };
    var st = num(ZN.stack), bb = num(ZN.bb), B = bb ? st / bb : 0;
    var inp = function (id, lbl, val) { return '<label class="stack" style="gap:4px;flex:1"><span class="small muted">' + lbl + '</span><input id="' + id + '" inputmode="numeric" value="' + esc(val) + '" data-zn="' + id + '" style="min-height:48px;font-size:1.2em;background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:0 12px"></label>'; };
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="club">‹ Club</button><h1>Ma zone de tapis</h1>' +
      yo('Entre ton tapis et les blindes : je te dis dans quelle zone tu es, ce que dit la règle du club, et je te montre ta grille.') +
      '<div class="card stack"><div class="row" style="gap:10px">' + inp('zStack', 'Ton tapis (jetons)', ZN.stack) + '</div><div class="row" style="gap:10px">' + inp('zSb', 'Petite blinde', ZN.sb) + inp('zBb', 'Grosse blinde', ZN.bb) + '</div>' +
      '<div class="small muted">Les blindes viennent du minuteur du club quand il tourne.</div>' +
      '<b>Ta place</b><div class="seg">' + ['MP', 'HJ', 'CO', 'BTN', 'SB', 'BB'].map(function (x) { return '<button class="' + (ZN.pos === x ? 'on' : '') + '" data-act="znPos" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>' +
      '<button class="btn gold block" data-act="znGo">Voir ma zone</button></div>';
    if (B > 0) {
      var Z = B >= 40 ? ['Profond', '40 BB et plus', '#2f9e44', 'Jeu normal : ouvre la ligne de ta place à 2 BB, défends tes blindes, 3-bet à la bonne taille.']
        : B >= 20 ? ['Moyen', '20 à 40 BB', '#e8a33c', 'Ouverture à 2 BB, un cran plus serrée. Pas de petite sur-relance : 3-bet, squeeze, isolement à tapis. En blinde, tu paies plus serré.']
        : B >= 15 ? ['Court', '15 à 20 BB', '#e0702b', 'Ouvre à 2 BB les mains qui supportent une relance, tapis direct avec les autres. En blinde : tapis ou se coucher.']
        : ['Tapis ou rien', 'moins de 15 BB', '#e03131', 'Plus de petite relance : tapis avec la range de ta place, sinon couché. On paie un tapis plus serré qu’on ne pousse.'];
      var sit = ZN.pos === 'BB' ? { type: 'def', pos: 'BB', opener: 'BTN', bb: B >= 40 ? 100 : (B >= 20 ? 30 : 15) } : { type: 'open', pos: ZN.pos, bb: B >= 40 ? 100 : (B >= 20 ? 30 : Math.max(1, Math.round(B))) };
      var cm = PA.chart(prof, sit), sh = Object.keys(cm).filter(function (h) { return cm[h] !== 'fold'; });
      var M = st / Math.max(1, num(ZN.sb) + bb + num(ZN.ante));
      body += '<div class="card stack" style="border-color:' + Z[2] + '"><div class="row" style="justify-content:space-between;align-items:baseline"><div class="disp" style="font-size:2.2em;color:' + Z[2] + '">' + Z[0] + '</div><div class="disp" style="font-size:1.8em">' + (Math.round(B * 10) / 10).toString().replace('.', ',') + ' BB</div></div>' +
        '<div class="small muted">' + Z[1] + ' · M = ' + (Math.round(M * 10) / 10).toString().replace('.', ',') + '</div><div>' + Z[3] + '</div></div>' +
        '<div class="card stack"><b>' + (ZN.pos === 'BB' ? 'En grosse blinde, face à une ouverture du bouton' : 'Personne n’a ouvert, tu es ' + ZN.pos) + ' · ' + String(PA.pct(sh)).replace('.', ',') + ' % des mains</b>' + rangeGrid(cm, sit.type, null) +
        '<a class="btn" href="#ranges">Ouvrir Ma range pour les autres situations</a></div>' +
        '<a class="btn" href="#analyser?club">Noter une main de la soirée</a>';
    }
    return shell('club', body + '</div>');
  }
  var PF = { kind: 'mix', pos: 'all', depth: 'deep', n: 20, chrono: false, preset: 'rapide' };
  var PF_PO = { open_early: ['open', 'MP', 'deep'], open_mid: ['open', 'HJ', 'deep'], open_late: ['open', 'BTN', 'deep'], open_sb: ['open', 'SB', 'deep'], bb_def: ['def', 'all', 'deep'], cold: ['def', 'all', 'deep'], mid: ['mix', 'all', 'mid'] };
  function pfWeak(p) { // la notion avant le flop la plus faible du joueur
    try { var w = window.PA_WEEK.weak(p).filter(function (x) { return PF_PO[x.k]; })[0]; if (w) return { k: w.k, o: PF_PO[w.k] }; } catch (e) {}
    return { k: 'open_early', o: PF_PO.open_early };
  }
  function pfPreset(name, p) {
    PF.preset = name;
    if (name === 'rapide') { PF.kind = 'mix'; PF.pos = 'all'; PF.depth = 'deep'; PF.n = 20; PF.chrono = false; }
    else if (name === 'faibles') { var w = pfWeak(p); PF.kind = w.o[0]; PF.pos = w.o[1]; PF.depth = w.o[2]; PF.n = 20; PF.chrono = false; }
    else if (name === 'pression') { PF.kind = 'mix'; PF.pos = 'all'; PF.depth = 'any'; PF.n = 50; PF.chrono = true; }
  }
  function preflopView() {
    var p = PA.player(); if (PF.chronoInit !== true) { PF.chrono = !!p.settings.chrono; PF.chronoInit = true; }
    function seg(key, opts) { return '<div class="seg">' + opts.map(function (o) { return '<button class="' + (PF[key] === o[0] ? 'on' : '') + '" data-act="pf" data-k="' + key + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
    var KL = { mix: 'Mélangé', open: 'Ouvrir', def: 'Face à une relance', vs3bet: 'Face à un 3-bet' }, DL = { deep: '40 BB et +', mid: '20-40 BB', push: 'moins de 20 BB', any: 'profondeur mélangée' };
    var wk = pfWeak(p);
    var preset = function (id, ic, t, d) { return '<button class="pf-pre' + (PF.preset === id ? ' on' : '') + '" data-act="pfPreset" data-v="' + id + '"><span class="pf-ic">' + ic + '</span><span class="pf-tx"><b>' + t + '</b><small>' + d + '</small></span><span class="pf-rad"></span></button>'; };
    var resume = KL[PF.kind] + (PF.kind === 'open' && PF.pos !== 'all' ? ' ' + PF.pos : '') + (PF.kind !== 'vs3bet' ? ' · ' + DL[PF.depth] : '') + ' · ' + PF.n + ' mains · ' + (PF.chrono ? '8 s par main' : 'sans chrono');
    // la grille de la situation travaillée (range du club)
    var sit = PF.kind === 'def' ? { type: 'def', pos: 'BB', opener: 'BTN', bb: 100 } : PF.kind === 'vs3bet' ? { type: 'vs3bet', pos: 'CO', opener: 'BTN', bb: 100 } : { type: 'open', pos: PF.pos !== 'all' ? PF.pos : 'CO', bb: PF.depth === 'mid' ? 30 : PF.depth === 'push' ? 15 : 100 };
    var grid = ''; try { grid = rangeGrid(PA.chart(p.profile || 'perso', sit), sit.type, null); } catch (e) {}
    var gLbl = sit.type === 'open' ? 'Ouvrir en ' + sit.pos : sit.type === 'def' ? 'Grosse blinde face au bouton' : 'Face au 3-bet du bouton';
    var mins = Math.max(3, Math.round(PF.n * (PF.chrono ? 0.15 : 0.25)));
    var body = '<div class="stack pf-page"><button class="back" data-act="nav" data-v="entrainer">‹ S’entraîner</button><h1>Préflop</h1>' +
      '<div class="sec">Choisis ton entraînement</div>' +
      preset('rapide', '⚡', 'Rapide', '20 mains, toutes situations, 40 BB et plus') +
      preset('faibles', '🎯', 'Mes points faibles', 'Ta notion la plus faible : ' + esc((PA.NOTIONS[wk.k] || '').toLowerCase())) +
      preset('pression', '⏱', 'Sous pression', '50 mains, toutes profondeurs, 8 secondes pour répondre') +
      '<details class="card pf-cust"' + (PF.preset === 'perso' ? ' open' : '') + '><summary><span><b>Personnaliser</b><small>' + esc(resume) + '</small></span></summary><div class="stack" style="margin-top:12px">' +
      '<b>Situation</b>' + seg('kind', [['mix', 'Mélangé'], ['open', 'Ouvrir'], ['def', 'Face à une relance'], ['vs3bet', 'Face à un 3-bet']]) +
      (PF.kind === 'open' ? '<b>Position</b>' + seg('pos', [['all', 'Toutes']].concat(PA.POS.slice(0, 8).map(function (x) { return [x, x]; }))) : '') +
      (PF.kind !== 'vs3bet' ? '<b>Profondeur</b>' + seg('depth', [['deep', '40 BB et +'], ['mid', '20-40 BB'], ['push', 'Moins de 20 BB'], ['any', 'Mélangée']]) : '') +
      '<b>Nombre de mains</b>' + seg('n', [[20, '20'], [50, '50'], [100, '100']]) +
      '<b>Chrono</b>' + seg('chrono', [[false, 'Sans'], [true, '8 secondes']]) + '</div></details>' +
      (grid ? '<div class="card pf-grid"><div class="pf-g">' + grid + '</div><div><b>Ce que tu vas travailler</b><div class="small muted">Ta range (' + esc((PA.PROFILES[p.profile || 'perso'] || {}).short || '') + '), par exemple : ' + gLbl + '.</div></div></div>' : '') +
      '<div class="pf-sticky"><button class="btn gold block pf-start" data-act="startPreflop"><b>Commencer</b><small>' + PF.n + ' mains · environ ' + mins + ' min</small></button></div></div>';
    return shell('entrainer', body);
  }
  function testMenuView() {
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="entrainer">‹ S’entraîner</button><h1>Test de profil</h1>' +
      yo('Je te sers des mains, tu décides comme à la table. Pas de correction pendant le test : je te donne le bilan à la fin. Plus tu joues de mains, plus le résultat est fiable.') +
      '<div class="seg">' + [30, 60, 90].map(function (n) { return '<button data-act="startTest" data-v="' + n + '">' + n + ' mains</button>'; }).join('') + '</div></div>';
    return shell('entrainer', body);
  }

  /* ---------- Séances (moteur commun) ---------- */
  function buildQuestions(mode, opts) {
    var p = PA.player(), prof = p.profile || 'perso', qs = [], i;
    if (mode === 'test') {
      var kinds = ['open', 'open', 'open', 'def', 'def', 'def'];
      for (i = 0; i < opts.n; i++) {
        var q, tries = 0;
        do {
          var s = PA.randomSituation(kinds[i % kinds.length]);
          if (s.bb < 40 && Math.random() < 0.7) s.bb = 100;
          var mapN = PA.chart('nit', s), mapL = PA.chart('lag', s);
          var diffH = PA.HANDS.filter(function (h) { return mapN[h] !== mapL[h]; });
          var hand;
          if (Math.random() < 0.7 && diffH.length) hand = diffH[Math.floor(Math.random() * diffH.length)];
          else { var bothIn = PA.HANDS.filter(function (h) { return mapN[h] !== 'fold' && PA.difficulty(mapN, h) > 1300; }); hand = bothIn.length ? bothIn[Math.floor(Math.random() * bothIn.length)] : PA.HANDS[0]; }
          q = PA.makeQuestion(prof, { sit: s, hand: hand }); tries++;
        } while (tries < 5 && qs.some(function (x) { return x.key === q.key; }));
        qs.push(q);
      }
      return qs;
    }
    if (mode === 'seance') {
      var due = PA.srsDue(p).slice(0, 8);
      due.forEach(function (d) { var q = PA.makeQuestion(prof, { sit: d.q.sit, hand: d.q.hand }); q.review = true; qs.push(q); });
      var notionKinds = { bvb: 'bvb', iso: 'iso', squeeze: 'squeeze', bulle: 'bulle', open_early: 'open', open_mid: 'open', open_late: 'open', open_sb: 'open', bb_def: 'def', cold: 'def', vs3bet: 'vs3bet', push: 'push', callshove: 'callshove', mid: 'open' };
      if (window.PA_SIT) window.PA_SIT.kinds.forEach(function (k) { notionKinds[k] = k; });
      var ns = Object.keys(notionKinds).map(function (n) { var st = PA.notionState(p, n); return [n, st.r + (st.n < 3 ? -150 : 0) + Math.random() * 120]; }).sort(function (a, b) { return a[1] - b[1]; });
      var k = 0;
      while (qs.length < 20) {
        var n = ns[k % 5][0]; k++;
        var st = PA.notionState(p, n), s2, tries2 = 0;
        if (window.PA_SIT && window.PA_SIT.kinds.indexOf(n) >= 0) { qs.push(window.PA_SIT.make(n)); continue; }
        do { s2 = PA.randomSituation(notionKinds[n]); tries2++; } while (PA.notionOf(s2) !== n && tries2 < 40);
        qs.push(PA.makeQuestion(prof, { sit: s2, targetDiff: st.r - 190 }));
      }
      return shuffle(qs);
    }
    // situations calculées (ICM, PKO, outs)
    if (window.PA_SIT && window.PA_SIT.kinds.indexOf(opts.kind) >= 0) { for (i = 0; i < opts.n; i++) qs.push(window.PA_SIT.make(opts.kind)); return qs; }
    // préflop / situations
    for (i = 0; i < opts.n; i++) {
      var kind = opts.kind === 'mix' ? null : opts.kind, s3, tries3 = 0;
      do {
        s3 = PA.randomSituation(kind);
        tries3++;
        if (opts.pos && opts.pos !== 'all' && s3.type === 'open') s3.pos = opts.pos;
        if (opts.depth && opts.depth !== 'any' && (s3.type === 'open' || s3.type === 'def')) {
          if (s3.type === 'def' && (s3.pos === 'BB' || s3.pos === 'SB') && opts.depth !== 'deep') { s3 = null; continue; } // blindes : 40 BB et plus seulement
          if (opts.depth === 'deep') s3.bb = 100; else if (opts.depth === 'mid') s3.bb = 30;
          else { if (s3.type === 'def') { s3 = null; continue; } s3.bb = PA.PUSH_DEPTHS[Math.floor(Math.random() * 6)]; }
        }
      } while (!s3 && tries3 < 30);
      if (!s3) s3 = PA.randomSituation('push');
      var st3 = PA.notionState(p, PA.notionOf(s3));
      qs.push(PA.makeQuestion(prof, { sit: s3, targetDiff: Math.random() < 0.6 ? st3.r - 190 : null }));
    }
    return qs;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function startDrill(mode, opts, label) {
    var qs = buildQuestions(mode, opts);
    qs.forEach(function (q) { if (!q.custom) q.cards = dealHand(q.hand); });
    ui.drill = { mode: mode, opts: opts, qs: qs, i: 0, answers: [], consult: 0, fb: null, label: label, chrono: !!opts.chrono, t0: Date.now() };
    var p = PA.player(); p.last = { route: 'drill', label: label }; PA.save();
    go('drill');
  }

  /* ---------- Table ---------- */
  function seatXY(k, r) { var a = (90 + k * 40) * Math.PI / 180; return [50 + r[0] * Math.cos(a), 50 + r[1] * Math.sin(a)]; }
  /* jetons empilés (même rendu que la table de jeu) : montant en BB → piles de jetons de couleur */
  var CHIPS_BB = [[5, '#2b8a3e', '#123d1b'], [1, '#1c7ed6', '#0b3a66'], [0.5, '#d61f1f', '#5c0c0c'], [0.1, '#e9e9ee', '#8a8a93']];
  function chipStack(bbAmt) {
    var r = bbAmt, L = []; CHIPS_BB.forEach(function (c) { while (r >= c[0] - 1e-9 && L.length < 10) { L.push(c); r -= c[0]; } }); if (!L.length) L.push(CHIPS_BB[3]);
    var P = []; for (var i = 0; i < L.length; i += 5) P.push(L.slice(i, i + 5));
    return '<span class="cpiles">' + P.map(function (pl) { return '<span class="cpile" style="height:' + (10 + pl.length * 3.6) + 'px">' + pl.map(function (c, k) { return '<i style="--i:' + k + ';--k:' + c[1] + ';--e:' + c[2] + '"></i>'; }).join('') + '</span>'; }).join('') + '</span>';
  }
  var DEAL_KEY = null;
  function tableHtml(q) {
    var s = q.sit, POS = PA.POS;
    var heroPos = s.type === 'vs3bet' ? s.pos : s.pos;
    var hi = POS.indexOf(heroPos);
    var bb = s.type === 'vs3bet' ? 100 : s.bb;
    var bl = PA.blindsFor(bb), BB = bl.bb;
    var bets = {}, folded = {}, allin = {};
    bets.SB = 0.5; bets.BB = 1;
    var acted = POS.slice(0, POS.indexOf(heroPos) < 0 ? 0 : POS.indexOf(heroPos));
    if (s.type === 'open' || s.type === 'push') { acted.forEach(function (p) { if (p !== 'SB' && p !== 'BB') folded[p] = 1; }); }
    if (s.type === 'def') { var os = PA.openBB(s.opener, s.bb, s); bets[s.opener] = os; acted.forEach(function (p) { if (p !== s.opener && p !== 'SB' && p !== 'BB') folded[p] = 1; }); if (heroPos === 'BB' && s.opener !== 'SB') folded.SB = 1; }
    if (s.type === 'iso') { bets[s.opener] = 1; acted.forEach(function (p) { if (p !== s.opener && p !== 'SB' && p !== 'BB') folded[p] = 1; }); if (heroPos === 'BB' && s.opener !== 'SB') folded.SB = 1; }
    if (s.type === 'squeeze') { var o2 = PA.openBB(s.opener, s.bb); bets[s.opener] = o2; bets[s.caller] = o2; acted.forEach(function (p) { if (p !== s.opener && p !== s.caller && p !== 'SB' && p !== 'BB') folded[p] = 1; }); if (heroPos === 'BB') folded.SB = 1; }
    if (s.type === 'callshove') { bets[s.opener] = s.bvb ? s.bb : PA.nearestPush(s.bb); allin[s.opener] = 1; POS.forEach(function (p) { if (p !== s.opener && p !== heroPos && !(p === 'BB' && heroPos !== 'BB') && !(p === 'SB' && heroPos === 'SB')) { if (POS.indexOf(p) < POS.indexOf(s.opener) || (POS.indexOf(p) > POS.indexOf(s.opener) && POS.indexOf(p) < POS.indexOf(heroPos))) folded[p] = 1; } }); }
    if (s.type === 'vs3bet') { var sz3 = s.scen === 'ip' ? 11 : 8; var o3 = PA.openBB(heroPos, 100); sz3 = Math.round(o3 * (s.scen === 'ip' ? 4.4 : s.scen === 'bvb' ? 3 : 3.2) * 2) / 2; bets[heroPos] = o3; bets[s.opener] = sz3; POS.forEach(function (p) { if (p !== heroPos && p !== s.opener && p !== 'BB' && p !== 'SB') folded[p] = 1; }); if (s.opener !== 'SB' && heroPos !== 'SB') folded.SB = 1; }
    var ante = PA.depthKey(bb) !== 'deep' || s.type === 'iso' || s.type === 'squeeze' || s.bvb ? 1 : 0;
    var pot = 0; Object.keys(bets).forEach(function (k) { pot += bets[k]; });
    var h = '<div class="felt">';
    for (var k = 0; k < 9; k++) {
      var pos = POS[(hi + k) % 9]; var xy = seatXY(s.hu ? (pos === heroPos ? 0 : 4.5) : k, [46, 46]);
      if (s.hu && pos !== 'SB' && pos !== 'BB') continue;
      var isHero = k === 0;
      var stackBB = bb - (bets[pos] || 0);
      h += '<div class="seat' + (isHero ? ' hero' : '') + (folded[pos] ? ' out' : '') + '" style="left:' + xy[0] + '%;top:' + Math.min(xy[1], 92) + '%">' + (!isHero && !folded[pos] ? '<span class="mcd" style="--d1:' + (k * 0.09).toFixed(2) + 's;--d2:' + (k * 0.09 + 0.81).toFixed(2) + 's"><i class="pcs back"></i><i class="pcs back"></i></span>' : '') + '<span class="nm">' + (isHero ? 'Toi · ' : '') + pos + '</span><span class="st">' + (allin[pos] ? 'Tapis' : PA.fmt(stackBB * BB)) + '</span></div>';
      if (bets[pos]) { var bxy = seatXY(s.hu ? (pos === heroPos ? 0 : 4.5) : k, [27, 23]); h += '<div class="bet" style="left:' + bxy[0] + '%;top:' + bxy[1] + '%">' + chipStack(bets[pos]) + '<b>' + PA.fmt(bets[pos] * BB) + '</b></div>'; }
      if (s.hu ? pos === 'SB' : pos === 'BTN') { var dxy = s.hu ? seatXY((pos === heroPos ? 0 : 4.5) + 1.2, [40, 36]) : seatXY(k + (isHero ? 0.62 : 0.4), [36, 33]); h += '<div class="dealer" style="left:' + dxy[0] + '%;top:' + dxy[1] + '%">D</div>'; }
    }
    var potTxt = PA.fmt((pot + (ante ? 1 : 0)) * BB) + ' · ' + String(Math.round((pot + (ante ? 1 : 0)) * 10) / 10).replace('.', ',') + ' BB';
    h += '<div class="pot">' + chipStack(pot + (ante ? 1 : 0)) + '<span>Pot ' + potTxt + '</span></div></div>';
    var blindTxt = 'Blindes ' + PA.fmt(bl.sb) + ' / ' + PA.fmt(bl.bb) + (ante ? ' · ante ' + PA.fmt(bl.bb) + ' (BB ante)' : '');
    return { html: h, blindTxt: blindTxt, stackTxt: PA.fmt(bb * BB) + ' (' + bb + ' BB)', BB: BB, bets: bets };
  }
  function questionText(q, t) {
    var s = q.sit, txt;
    if (s.bvb) txt = 'Bataille des blindes. ' + { open: 'Tu es en <b>petite blinde</b> : tout le monde s’est couché jusqu’à toi, il ne reste que la grosse blinde. Le limp (compléter) est autorisé.', iso: 'Tu es en <b>grosse blinde</b>. Tout le monde s’est couché, la <b>petite blinde complète</b> (limp). Tu peux checker gratuitement.', def: 'Tu es en <b>grosse blinde</b>. Tout le monde s’est couché, la <b>petite blinde relance à 3 BB</b>.', callshove: 'Tu es en <b>grosse blinde</b>. Tout le monde s’est couché, la <b>petite blinde fait tapis</b> (' + s.bb + ' BB).' }[s.type];
    else if (s.hu) txt = s.type === 'push' ? 'Heads-up : tu es au <b>bouton</b> (petite blinde), tu parles en premier.' : 'Heads-up : tu es en <b>grosse blinde</b>. Le bouton fait tapis pour ' + PA.fmt(PA.nearestPush(s.bb) * t.BB) + ' (' + PA.nearestPush(s.bb) + ' BB).';
    else if (s.type === 'open' || s.type === 'push') txt = 'Tu es en <b>' + PA.POS_LABEL[s.pos] + '</b>. ' + (s.pos === 'UTG' ? 'Tu parles en premier.' : 'Les joueurs avant toi se sont couchés.');
    else if (s.type === 'def') txt = 'Tu es en <b>' + PA.POS_LABEL[s.pos] + '</b>. <b>' + s.opener + '</b> relance à ' + PA.fmt(t.bets[s.opener] * t.BB) + ' (' + String(t.bets[s.opener]).replace('.', ',') + ' BB), les autres se couchent.' + (s.vp && PA.vsOn(s) ? ' C’est un joueur <b>' + PA.VS_PROF[s.vp].name.toLowerCase() + '</b>' + { serre: ' : il ouvre peu de mains.', large: ' : il ouvre beaucoup de mains.', mani: ' : il relance presque tout.' }[s.vp] : '');
    else if (s.type === 'iso') txt = 'Tu es en <b>' + PA.POS_LABEL[s.pos] + '</b>. <b>' + s.opener + '</b> limpe (il paie juste la grosse blinde), les autres se couchent.' + (s.pos === 'BB' ? ' Tu peux checker gratuitement.' : '');
    else if (s.type === 'squeeze') txt = 'Tu es en <b>' + PA.POS_LABEL[s.pos] + '</b>. <b>' + s.opener + '</b> relance à ' + PA.fmt(t.bets[s.opener] * t.BB) + ' (' + String(t.bets[s.opener]).replace('.', ',') + ' BB), <b>' + s.caller + '</b> paie, les autres se couchent.';
    else if (s.type === 'vs3bet') { var o4 = String(t.bets[s.pos]).replace('.', ','), r4 = String(t.bets[s.opener]).replace('.', ','); txt = { ip: 'Tu as ouvert au <b>bouton</b> à ' + o4 + ' BB. La <b>grosse blinde</b> sur-relance à ' + r4 + ' BB.', oop: 'Tu as ouvert au <b>CO</b> à ' + o4 + ' BB. Le <b>bouton</b> sur-relance à ' + r4 + ' BB.', early: 'Tu as ouvert en <b>UTG</b> à ' + o4 + ' BB. Le <b>CO</b> sur-relance à ' + r4 + ' BB.', bvb: 'Tout le monde s’est couché jusqu’à toi : tu as ouvert en <b>petite blinde</b> à ' + o4 + ' BB. La <b>grosse blinde</b> sur-relance à ' + r4 + ' BB.' }[s.scen]; }
    else txt = 'Tu es en <b>' + PA.POS_LABEL[s.pos] + '</b>. <b>' + s.opener + '</b> fait tapis pour ' + PA.fmt(PA.nearestPush(s.bb) * t.BB) + ' (' + PA.nearestPush(s.bb) + ' BB).';
    if (s.bubble) txt = '<b>Bulle</b> : encore un joueur à sortir avant les places payées. Tu es <b>' + PA.BUBBLE_NAME[s.bubble] + '</b> ' + ({ gros: '(le plus gros de la table)', moyen: '(dans la moyenne : tu as le plus à perdre)', court: '(un des plus petits)' }[s.bubble]) + '. ' + txt;
    return txt + ' Ton tapis : ' + t.stackTxt + '. Que fais-tu ?';
  }
  function oddsHelp(q) {
    var s = q.sit;
    if (s.type !== 'callshove') return '';
    if (s.bvb) { var cB = s.bb - 1, pB = 2 * s.bb + 1; return '<div class="small muted">Rappel : tu paies ' + cB + ' BB pour un pot final de ' + pB + ' BB (avec l’ante) → il te faut <b>' + Math.round(cB / pB * 100) + ' %</b> d’équité.</div>'; }
    var S = PA.nearestPush(s.bb), b = s.pos === 'BB' ? 1 : (s.pos === 'SB' ? 0.5 : 0);
    var dead = 1.125 + (s.pos !== 'SB' && s.opener !== 'SB' ? 0.5 : 0) + (s.pos !== 'BB' && s.opener !== 'BB' ? 1 : 0);
    var call = S - b, pot = S + b + dead + call;
    var need = Math.round(call / pot * 100);
    return '<div class="small muted">Rappel : tu paies ' + String(Math.round(call * 10) / 10).replace('.', ',') + ' BB pour un pot final de ' + String(Math.round(pot * 10) / 10).replace('.', ',') + ' BB → il te faut <b>' + need + ' %</b> d’équité (paye ÷ pot final).</div>';
  }
  function drillView() {
    var d = ui.drill;
    if (!d) {
      // série interrompue (appli fermée ou rechargée) : on ne peut pas la reprendre, on renvoie au bon menu pour la relancer
      var pl = PA.player(), isTest = pl && pl.last && /Test de profil/.test(pl.last.label || '');
      if (pl && pl.last && pl.last.route === 'drill') { pl.last = null; PA.save(); }
      setTimeout(function () { go(isTest ? 'testmenu' : 'entrainer'); }, 0);
      return '';
    }
    if (d.i >= d.qs.length) return shell('entrainer', bilanHtml());
    var q = d.qs[d.i], t = q.custom ? null : tableHtml(q), choices = q.custom ? q.choices : PA.choicesFor(q.sit);
    var head = '<div class="drill-top"><button class="back" data-act="quitDrill">‹ Quitter</button><span class="muted small">' + esc(d.label) + ' · ' + (d.i + 1) + '/' + d.qs.length + '</span><button class="rbtn" data-act="range" aria-label="Ouvrir ma range">' + IC.grid + 'Ma range</button></div>' +
      '<div class="bar"><i style="width:' + Math.round(d.i / d.qs.length * 100) + '%"></i></div>';
    var dk = (d.dk || (d.dk = Math.random())) + ':' + d.i, st0 = (PA.player() || {}).settings || {}, dealNow = dk !== DEAL_KEY && !d.fb && st0.tableFx !== false && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!d.fb) DEAL_KEY = dk;
    if (dealNow && st0.tableSnd !== false && window.PA_GAME && window.PA_GAME.dealSound) window.PA_GAME.dealSound(0.74, 1.55);
    var cardsBox = '<div class="cards' + (dealNow ? ' fx-deal' : '') + '">' + q.cards.map(cardHtml).join('') + '</div>';
    var body = head + (q.custom ? q.visual + cardsBox + '<div class="banner">' + q.text + '</div>' + q.help :
      '<div class="small muted" style="text-align:center">' + t.blindTxt + (q.review ? ' · <span style="color:var(--gold)">Main à revoir</span>' : '') + '</div>' + (dealNow ? t.html.replace('<div class="felt">', '<div class="felt fx-dealing">') : t.html) +
      cardsBox +
      '<div class="banner">' + questionText(q, t) + '</div>' + oddsHelp(q));
    if (d.chrono && !d.fb) body += '<div class="timer"><i id="tmr" style="width:100%"></i></div>';
    if (!d.fb) {
      body += '<div class="actions" style="grid-template-columns:repeat(' + (choices.length > 3 ? 2 : choices.length) + ',minmax(0,1fr))">' + choices.map(function (c) { return '<button class="' + actColor(c, q.sit.type) + '" style="color:#fff" data-act="answer" data-v="' + c + '">' + actName(c, q.sit) + '</button>'; }).join('') + '</div>';
    } else body += feedbackHtml(q, d.fb);
    return shell('entrainer', '<div class="stack">' + body + '</div>', true);
  }
  function explain(q, prof) {
    if (q.sit.bvb) {
      var sb = q.sit, nd = sb.type === 'open' ? 'sb' : (sb.type === 'iso' ? 'limp' : (sb.type === 'def' ? 'raise' : 'shove')), fr = PA.bvbFreq(sb, q.hand, q.answer);
      return bvbWhy(nd, PA.bvbBand(sb.bb)) + (fr && fr < 100 ? ' Pour ' + q.hand + ', le solveur joue « ' + actName(q.answer, sb) + ' » ' + fr + ' % du temps.' : '') + ' Chapitre 51.';
    }
    if (q.sit.bubble) {
      var s0 = {}, k0; for (k0 in q.sit) if (k0 !== 'bubble') s0[k0] = q.sit[k0];
      var nb = PA.chart(prof, s0)[q.hand], bu = PA.chart(prof, q.sit)[q.hand];
      var ty = q.sit.type === 'push' ? 'open' : q.sit.type, WHY = {
        moyen: { open: 'Tapis moyen à la bulle : c’est toi que l’ICM pénalise le plus. En début et milieu de table, tu jettes les mains qui gagnent de petits pots et perdent les gros (petites paires, as faibles, assorties moyennes, KJ, QJ, AT dépareillés). Au bouton et en petite blinde, le vol reste rentable : presque rien ne change.',
          def: 'Tapis moyen à la bulle : plus aucun 3-bet de bluff (tu ne sur-relances qu’avec 99+, AK, AQ, AJs, KQs) et plus de payes « pour voir » avec les petites paires, les as faibles et les assorties moyennes.',
          callshove: 'Tapis moyen à la bulle : payer un tapis te fait risquer ta place payée pour quelques jetons. Il te faut 1,5 à 2 fois plus d’avantage : tu ne gardes qu’environ la moitié de tes payes habituelles, les plus fortes.',
          vs3bet: 'Tapis moyen à la bulle face au 3-bet : 4-bet seulement avec QQ, KK, AA et AK ; tu paies JJ, TT, AQs ; tout le reste se couche, même les bluffs à bloqueurs comme A5s.' },
        gros: { open: 'Gros tapis à la bulle : les tapis moyens n’osent pas te payer. Tu ouvres plus large en fin de table (cut-off, bouton, petite blinde) ; en début de table, rien ne change.',
          def: 'Gros tapis à la bulle : tu peux défendre presque comme d’habitude, en évitant les payes dépareillées faibles en fin de table. Tes sur-relances mettent la pression sur les tapis moyens.',
          callshove: 'Gros tapis à la bulle : perdre ce coup ne te met pas en danger. Tu gardes l’essentiel de tes payes (environ 85 %), surtout face à un plus petit tapis.',
          vs3bet: 'Gros tapis à la bulle : face au 3-bet, tu joues comme d’habitude. Évite seulement les gros coups contre un autre gros tapis.' },
        court: { open: 'Petit tapis à la bulle : tu joues tapis ou fold avec les tables, et tu continues de pousser : à la bulle, on te paie moins.',
          def: 'Petit tapis à la bulle : tapis ou fold. Tu ne paies plus une relance « pour voir » : soit tu fais tapis avec une main forte, soit tu te couches.',
          callshove: 'Petit tapis à la bulle : tu paies un peu moins large qu’en temps normal (environ les trois quarts de tes payes), d’autres petits tapis peuvent sauter avant toi.',
          vs3bet: 'Petit tapis à la bulle : face au 3-bet, c’est tapis ou fold.' } };
      var why = (WHY[q.sit.bubble] || {})[ty] || '';
      return why + (nb !== bu ? ' Hors bulle, ' + q.hand + ' serait « ' + actName(nb, s0) + ' » ; à la bulle, c’est « ' + actName(bu, q.sit) + ' ».' : ' Ici, la bulle ne change pas la décision avec ' + q.hand + '.');
    }
    var s = q.sit, cm = PA.chart(prof, s), eq = Math.round(PA.D.eq[q.hand] * 100), played = PA.HANDS.filter(function (h) { return cm[h] !== 'fold'; });
    var pr = PA.PROFILES[prof].short;
    if (s.type === 'open') {
      if (PA.depthKey(s.bb) === 'push') return 'À ' + PA.nearestPush(s.bb) + ' BB en ' + s.pos + ', l’équilibre pousse ' + String(PA.pct(played)).replace('.', ',') + ' % des mains (antes comprises). ' + q.hand + ' bat une main au hasard ' + eq + ' % du temps.';
      var dnote = '';
      if (PA.isClub(prof) && s.bb < 40) {
        var deepC = PA.chart(prof, { type: 'open', pos: s.pos, bb: 100, eff: 100, players: s.players }), here = cm[q.hand] !== 'fold', deep = deepC[q.hand] !== 'fold';
        var from = null; ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB'].some(function (ps) { var c2 = PA.chart(prof, { type: 'open', pos: ps, bb: s.bb, eff: s.bb, players: s.players }); if (c2[q.hand] && c2[q.hand] !== 'fold') { from = ps; return true; } return false; });
        if (deep && !here) dnote = ' À ' + s.bb + ' BB (20 à 40 BB), chaque place joue un cran plus serré : ' + q.hand + ' s’ouvre ici à 40 BB et plus, mais à ce tapis' + (from ? ' seulement à partir du ' + ({ HJ: 'hijack', CO: 'cut-off', BTN: 'bouton', SB: 'la petite blinde' }[from] || from) : ' pas en ouverture') + '.';
        else dnote = ' Tapis de ' + s.bb + ' BB : règle du club de 20 à 40 BB (un cran plus serré qu’à 40 BB et plus).';
      }
      return 'En ' + s.pos + ', ton profil ' + pr + ' ouvre ' + String(PA.pct(played)).replace('.', ',') + ' % des mains' + (PA.isClub(prof) && s.bb < 40 ? ' à ce tapis' : '') + '. ' + q.hand + ' bat une main au hasard ' + eq + ' % du temps.' + dnote + (dnote ? '' : (PA.POS.indexOf(s.pos) <= 2 ? ' Il reste beaucoup de joueurs derrière toi : on reste sélectif, mais les mains fortes s’ouvrent sans peur.' : ' Plus tu es proche du bouton, plus tu peux voler.'));
    }
    if (s.type === 'def') {
      var r = PA.HANDS.filter(function (h) { return cm[h] === 'raise' || cm[h] === 'allin'; }), c = PA.HANDS.filter(function (h) { return cm[h] === 'call'; });
      return 'Face à ' + s.opener + ', ton profil sur-relance ' + String(PA.pct(r)).replace('.', ',') + ' % et paie ' + String(PA.pct(c)).replace('.', ',') + ' %.' + (s.pos === 'BB' ? (PA.vsOn(s) || PA.depthKey(s.bb) === 'push' ? ' ' + bbDefWhy(s) : ' En BB, tu as déjà mis 1 BB : la cote te permet de défendre large.') : ' Hors des blindes, on paie moins et on sur-relance plus.');
    }
    if (s.type === 'iso' || s.type === 'squeeze') {
      var rr = PA.HANDS.filter(function (h) { return cm[h] === 'raise' || cm[h] === 'allin'; }), cc = PA.HANDS.filter(function (h) { return cm[h] === 'call'; }), pc = function (l) { return String(PA.pct(l)).replace('.', ','); };
      if (s.type === 'iso') {
        var gI = PA.isoGroup(s.pos), wI = { early: 'Il reste beaucoup de joueurs derrière toi, et un limper de début de table cache parfois une grosse main : tu n’isoles qu’avec des mains fortes.', HJ: 'Encore quatre joueurs derrière toi : isolement sélectif, avec des mains qui dominent la range du limper.', CO: 'Plus que le bouton et les blindes derrière toi : tu isoles largement pour jouer seul contre lui, en position.', BTN: 'Au bouton, c’est l’idéal : tu joueras en position contre une main moyenne. Tu isoles très large.', SB: 'De la petite blinde, tu joueras hors de position : isolement plus gros (4 BB + 1) et plus serré ; compléter reste possible avec les mains qui jouent bien à plusieurs.', BB: 'En grosse blinde, tu checkes gratuitement avec tout le reste ; tu n’isoles que pour la valeur, à 4 BB + 1, car tu joueras hors de position.' }[gI];
        if (s.bb <= 20) return 'Tapis court face à un limper : il y a déjà environ 3,5 BB au milieu et le limper paie rarement un tapis. Ton profil fait iso-tapis avec ' + pc(rr) + ' % des mains. ' + wI;
        return 'Face à un limp, ton profil isole ' + pc(rr) + ' % des mains ' + (s.pos === 'BB' ? '' : 'et ' + (s.pos === 'SB' ? 'complète' : 'sur-limpe') + ' ' + pc(cc) + ' %') + '. ' + wI + ' Taille : 3 BB en position, 4 BB des blindes, +1 BB par limper.';
      }
      var gS = PA.sqzGroup(s.pos), wS = { mid: 'Il reste beaucoup de joueurs derrière toi : pas de squeeze de bluff, seulement la valeur (QQ+, AK).', CO: 'Le bouton et les blindes parlent encore : squeeze surtout pour la valeur, un seul bluff à bloqueur (A5s).', BTN: 'Au bouton, la meilleure place : tu joueras en position contre tout le monde. Valeur plus quelques bluffs à bloqueurs (A5s, A4s, K9s).', SB: 'En petite blinde, la grosse blinde parle encore derrière toi et tu joueras hors de position : squeeze ou couche, presque jamais de paye.', BB: 'En grosse blinde, tu fermes l’action : squeeze de valeur et bluffs à bloqueurs (A5s à A2s), et tu paies beaucoup grâce à la bonne cote.' }[gS];
      if (s.bb <= 30) return 'Entre 20 et 30 BB, le squeeze se fait à tapis : un squeeze normal engagerait la moitié de ton tapis. Ton profil pousse ' + pc(rr) + ' % des mains, les plus fortes. ' + wS;
      return 'Ouverture plus un payeur : il y a de l’argent mort et le payeur est « plafonné ». Ton profil squeeze ' + pc(rr) + ' % des mains et paie ' + pc(cc) + ' %. ' + wS;
    }
    if (s.type === 'vs3bet') return 'Face au 3-bet : 4-bet avec le haut de range et quelques bluffs à bloqueurs (A5s, A4s), payer ' + (s.scen === 'ip' ? 'en position avec les mains jouables' : 'peu hors position') + ', coucher le reste.';
    if (s.type === 'callshove') return 'Face à ce tapis, l’équilibre paie ' + String(PA.pct(played)).replace('.', ',') + ' % des mains. Plus le tapis adverse est court et plus il pousse tard, plus tu paies large.';
    return '';
  }
  function feedbackHtml(q, fb) {
    var p = PA.player(), prof = p.profile || 'perso', s = q.sit;
    var right = '<span class="pill" style="background:' + CSSVAR[actColor(q.answer, s.type)] + '">' + actName(q.answer, s) + '</span>';
    var cls, title;
    if (fb.timeout) { cls = 'fb-err'; title = 'Temps écoulé. La bonne décision : ' + right + '.'; }
    else if (fb.ok) { cls = 'fb-ok'; title = 'Bien joué : ' + right + '.'; }
    else if (fb.kind === 'style' && fb.profiles) { cls = 'fb-style'; title = 'Écart de style. Un profil ' + fb.profiles.map(function (x) { return PA.PROFILES[x].short; }).join(' ou ') + ' jouerait ça, pas ton profil ' + PA.PROFILES[prof].short + ' : ' + right + '.'; }
    else if (fb.kind === 'style') { cls = 'fb-style'; title = 'Jouable, mais pas le meilleur choix. Ton profil : ' + right + '.'; }
    else { cls = 'fb-err'; title = 'Erreur. La bonne décision : ' + right + '.'; }
    if (fb.note) title += '</b><br>' + fb.note + '<b>';
    var d = ui.drill, testMode = d.mode === 'test';
    if (q.custom) {
      var r2 = '<span class="pill" style="background:' + CSSVAR[actColor(q.answer, 'x')] + '">' + actName(q.answer, null) + '</span>';
      var c2 = fb.ok ? 'fb-ok' : 'fb-err', t2 = fb.timeout ? 'Temps écoulé. La bonne décision : ' + r2 + '.' : (fb.ok ? 'Bien joué : ' + r2 + '.' : 'Erreur. La bonne décision : ' + r2 + '.');
      return '<div class="card ' + c2 + ' stack">' + yo('<b>' + t2 + '</b><br>' + q.explain()) + '<button class="btn gold block" data-act="next">' + (d.i + 1 >= d.qs.length ? 'Voir le bilan' : 'Question suivante') + '</button></div>';
    }
    if (testMode) return '<button class="btn gold block" data-act="next">Main suivante</button>';
    return '<div class="card ' + cls + ' stack">' + yo('<b>' + title + '</b><br>' + explain(q, prof)) +
      '<div class="row"><button class="btn gold" data-act="next" style="flex:1">' + (d.i + 1 >= d.qs.length ? 'Voir le bilan' : 'Main suivante') + '</button><button class="btn" data-act="rangeCtx">Voir dans ma range</button></div></div>';
  }
  var timerH = null;
  function startTimer() {
    clearInterval(timerH); var d = ui.drill; if (!d || !d.chrono || d.fb || d.i >= d.qs.length) return;
    var t0 = Date.now(), T = 8000;
    timerH = setInterval(function () {
      var el = $('#tmr'); var left = Math.max(0, T - (Date.now() - t0));
      if (el) el.style.width = (left / T * 100) + '%';
      if (left <= 0) { clearInterval(timerH); answer(null); }
    }, 100);
  }
  function answer(given) {
    clearInterval(timerH);
    var d = ui.drill, q = d.qs[d.i], p = PA.player(), prof = p.profile || 'perso';
    var j = !given ? { ok: false, kind: 'error' } : (q.custom ? { ok: given === q.answer, kind: given === q.answer ? null : 'error' } : PA.judge(prof, q, given));
    var fb = { given: given, ok: j.ok, kind: j.kind, profiles: j.profiles, note: j.note, timeout: !given };
    d.answers.push({ q: q, given: given, ok: j.ok, kind: j.kind || null, profiles: j.profiles || null });
    if (d.mode !== 'test') {
      var score = j.ok ? 1 : (j.kind === 'style' ? 0.5 : 0);
      PA.updateNotion(p, q.notion, q.diff, score);
      if (!q.custom) { if (!j.ok) PA.srsMiss(p, q.key, { sit: q.sit, hand: q.hand }); else PA.srsHit(p, q.key); }
      PA.save();
      vibrate(j.ok ? 20 : [60, 40, 60]);
    }
    if (d.mode !== 'test' && j.ok) { p.xp = (p.xp || 0) + 10; PA.save(); }
    d.fb = fb; render(); answerFx(j.ok, d.mode !== 'test');
  }
  /* ---------- v4 : petits sons et animations des réponses ---------- */
  var SFX = null;
  function sfxOn() { var st = (PA.player() || {}).settings || {}; return st.tableSnd !== false; }
  function sfx(kind) {
    if (!sfxOn()) return;
    try {
      SFX = SFX || new (window.AudioContext || window.webkitAudioContext)(); if (SFX.state === 'suspended') SFX.resume();
      var c = SFX, t = c.currentTime, notes = kind === 'ok' ? [[880, 0, .16], [1318.5, .07, .22]] : kind === 'xp' ? [[1567.98, 0, .08], [2093, .05, .1]] : [[196, 0, .16]];
      notes.forEach(function (n) {
        var o = c.createOscillator(), g = c.createGain(); o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.setValueAtTime(n[0], t + n[1]);
        if (kind === 'bad') o.frequency.exponentialRampToValueAtTime(130, t + n[1] + n[2]);
        g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(kind === 'bad' ? 0.22 : 0.16, t + n[1] + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + n[2]);
        o.connect(g); g.connect(c.destination); o.start(t + n[1]); o.stop(t + n[1] + n[2] + 0.02);
      });
    } catch (e) {}
  }
  function answerFx(ok, xp) {
    try {
      sfx(ok ? 'ok' : 'bad');
      var el = document.querySelector('.fb-ok, .fb-err, .fb-style'); if (!el) return;
      el.classList.add(ok ? 'fb-ok-pop' : 'fb-bad-shake'); if (ok) el.classList.add('fb-ok-ring');
      if (ok && xp && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        var x = document.createElement('div'); x.className = 'xp-pop'; x.textContent = '+10 XP'; document.body.appendChild(x);
        setTimeout(function () { sfx('xp'); }, 180); setTimeout(function () { if (x.parentNode) x.parentNode.removeChild(x); }, 1100);
      }
    } catch (e) {}
  }
  function bilanHtml() {
    var d = ui.drill, p = PA.player();
    if (d.mode === 'test') return testResultHtml();
    var n = d.answers.length, ok = d.answers.filter(function (a) { return a.ok; }).length;
    var style = d.answers.filter(function (a) { return a.kind === 'style'; }), err = d.answers.filter(function (a) { return !a.ok && a.kind !== 'style'; });
    if (!d.saved) { p.sessions.unshift({ at: Date.now(), label: d.label, n: n, ok: ok, style: style.length, err: err.length, consult: d.consult }); p.sessions = p.sessions.slice(0, 200); p.last = null; PA.save(); d.saved = true; }
    var pctOk = Math.round(ok / Math.max(1, n) * 100);
    var msg = pctOk >= 85 ? 'Très solide. On monte la difficulté la prochaine fois.' : (pctOk >= 65 ? 'Bonne séance. Les mains ratées reviennent demain pour être revues.' : 'On a du travail, et c’est normal. Les mains ratées reviennent demain ; relis ta range sur les points ci-dessous.');
    var byNot = {}; d.answers.forEach(function (a) { var k = a.q.notion; byNot[k] = byNot[k] || [0, 0]; byNot[k][1]++; if (a.ok) byNot[k][0]++; });
    var out = '<div class="stack"><h1>Bilan</h1>' + yo(msg + (d.consult ? ' Tu as consulté ta range ' + d.consult + ' fois.' : '')) +
      '<div class="grid2"><div class="card"><div class="muted small">Bonnes décisions</div><div class="disp" style="font-size:40px">' + ok + ' / ' + n + '</div></div><div class="card"><div class="muted small">Erreurs · écarts de style</div><div class="disp" style="font-size:40px">' + err.length + ' · ' + style.length + '</div></div></div>' +
      '<div class="card stack"><b>Par notion</b><table class="tbl">' + Object.keys(byNot).map(function (k) { var st = PA.notionState(p, k); return '<tr><td>' + PA.NOTIONS[k] + '</td><td>' + byNot[k][0] + '/' + byNot[k][1] + '</td><td>Niveau ' + PA.level(st.r) + '/5</td></tr>'; }).join('') + '</table></div>';
    if (err.length || style.length) out += '<div class="card stack"><b>À revoir</b>' + err.concat(style).map(function (a) { return '<div>' + handText(a.q.cards) + ' — ' + (a.q.custom ? a.q.label : describeSit(a.q.sit)) + ' : ' + actName(a.q.answer, a.q.custom ? null : a.q.sit) + (a.kind === 'style' ? ' <span class="muted small">(écart de style)</span>' : '') + '</div>'; }).join('') + '</div>';
    out += '<div class="row"><button class="btn gold" data-act="again" style="flex:1">Recommencer</button><button class="btn" data-act="nav" data-v="entrainer">Terminer</button></div></div>';
    return out;
  }
  function testResultHtml() {
    var d = ui.drill, p = PA.player();
    var agree = {}; PA.BASE_PROFILES.forEach(function (id) { agree[id] = 0; });
    var errors = [], groups = { early: [0, 0], mid: [0, 0], late: [0, 0], bb: [0, 0] };
    d.answers.forEach(function (a) {
      var acts = {}; PA.BASE_PROFILES.forEach(function (id) { acts[id] = PA.actionFor(id, a.q.sit, a.q.hand); if (acts[id] === a.given) agree[id]++; });
      if (PA.BASE_PROFILES.every(function (id) { return acts[id] !== a.given; })) { var jj = PA.judge('tag', { sit: a.q.sit, hand: a.q.hand, answer: acts.tag }, a.given); if (!jj.ok && jj.kind === 'error') errors.push({ a: a, right: acts.tag }); }
    });
    var best = PA.BASE_PROFILES.slice().sort(function (x, y) { return agree[y] - agree[x] || (x === 'tag' ? -1 : 1); })[0];
    d.answers.forEach(function (a) {
      var s = a.q.sit, ref = PA.actionFor(best, s, a.q.hand), g;
      if (s.type === 'def' && s.pos === 'BB') g = 'bb'; else { var i = PA.POS.indexOf(s.pos); g = i <= 2 ? 'early' : (i <= 4 ? 'mid' : 'late'); }
      var play = a.given && a.given !== 'fold', refPlay = ref !== 'fold';
      if (play && !refPlay) groups[g][0]++; if (!play && refPlay) groups[g][1]++;
    });
    var gname = { early: 'en début de table', mid: 'en milieu de table', late: 'en fin de table (CO, bouton, SB)', bb: 'en défense de BB' };
    var tend = Object.keys(groups).map(function (g) { var x = groups[g]; if (x[1] >= 2 && x[1] > x[0]) return 'un peu serré ' + gname[g]; if (x[0] >= 2 && x[0] > x[1]) return 'un peu large ' + gname[g]; return null; }).filter(Boolean);
    if (!d.saved) { p.testDone = true; p.lastTest = { at: Date.now(), style: best, n: d.answers.length, errors: errors.length }; p.sessions.unshift({ at: Date.now(), label: 'Test de profil (' + d.answers.length + ' mains)', n: d.answers.length, ok: agree[best], style: 0, err: errors.length, consult: 0 }); errors.forEach(function (e) { PA.srsMiss(p, e.a.q.key, { sit: e.a.q.sit, hand: e.a.q.hand }); }); p.last = null; PA.save(); d.saved = true; }
    var pr = PA.PROFILES[best];
    var out = '<div class="stack"><h1>Ton profil</h1>' + yo('Ton style : <b>' + pr.name + (pr.short !== pr.name ? ' (' + pr.short + ')' : '') + '</b>' + (tend.length ? ', ' + tend.join(', ') : '') + '. ' + (errors.length ? errors.length + ' erreur' + (errors.length > 1 ? 's' : '') + ' à corriger : aucun profil ne joue ces mains comme toi. Elles reviendront dans ta séance du jour.' : 'Aucune erreur hors style : bravo.')) +
      '<div class="card stack"><b>Accord avec chaque profil</b><table class="tbl">' + PA.BASE_PROFILES.map(function (id) { return '<tr><td>' + PA.PROFILES[id].name + '</td><td>' + agree[id] + ' / ' + d.answers.length + '</td></tr>'; }).join('') + '</table></div>';
    if (errors.length) out += '<div class="card stack"><b>Erreurs à corriger</b>' + errors.map(function (e) { return '<div>' + handText(e.a.q.cards) + ' — ' + describeSit(e.a.q.sit) + ' : tu as choisi « ' + (e.a.given ? actName(e.a.given, e.a.q.sit) : 'rien') + ' », ton profil joue « ' + actName(e.right, e.a.q.sit) + ' ».</div>'; }).join('') + '</div>';
    if (window.PA_PERSO) {
      var nA = d.answers.length;
      out += '<div class="card stack"><b>Ta range</b><div class="small muted">Le test ne modifie jamais ta range (la range du club, plus tes propres changements). Il peut te <b>proposer</b> des changements : ils apparaissent dans Ma range, entourés de pointillés bleus, et tu les acceptes ou les refuses case par case.' + (nA < 60 ? ' Avec 60 à 90 mains, les propositions sont plus fiables.' : '') + '</div><button class="btn gold" data-act="mkProp" data-v="' + best + '">Voir les changements proposés dans Ma range</button></div>';
    }
    out += '<button class="btn block" data-act="nav" data-v="home">Retour à l’accueil</button></div>';
    return out;
  }

  /* ---------- Analyser ---------- */
  function analyserView() {
    if (window.PA_HH) return window.PA_HH.view();
    return shell('analyser', '<div class="stack"><h1>Analyser</h1>' + yo('Ici arriveront l’import de tes historiques Winamax, la saisie rapide (et vocale) de tes mains du club, tes statistiques, tes fuites et le rejeu de tes mains. Ce sera la v2.2 : j’aurai besoin de quelques historiques Winamax pour la construire.') + '</div>');
  }

  /* ---------- Progrès (v4) : tes chiffres, ta semaine, tes notions à travailler, tes mains ---------- */
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function streakOf(p) {
    var days = {}; (p.sessions || []).forEach(function (x) { days[dayKey(x.at)] = 1; });
    var n = 0, d = new Date(); if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function progresView() {
    var p = PA.player(), S = p.sessions || [], now = Date.now();
    var wk = S.filter(function (x) { return now - x.at < 7 * 864e5; }), ok = 0, n = 0; wk.forEach(function (x) { ok += x.ok || 0; n += x.n || 0; });
    var acc = n ? Math.round(ok / n * 100) : null, st = streakOf(p);
    var D = []; for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); D.push({ k: dayKey(d), l: 'DLMMJVS'.charAt(d.getDay()), v: 0, today: i === 0 }); }
    S.forEach(function (x) { D.forEach(function (o) { if (o.k === dayKey(x.at)) o.v += x.n || 0; }); });
    var mx = Math.max.apply(null, D.map(function (o) { return o.v; }).concat([1]));
    var chart = '<div class="pr-chart" role="img" aria-label="Décisions par jour sur 7 jours">' + D.map(function (o) { return '<div class="pr-col"><span class="pr-v">' + (o.v || '') + '</span><i style="height:' + Math.max(4, Math.round(o.v / mx * 100)) + '%"' + (o.today ? ' class="on"' : '') + '></i><span class="pr-l">' + o.l + '</span></div>'; }).join('') + '</div>';
    var nk = Object.keys(PA.NOTIONS), worked = nk.filter(function (k) { return p.notions[k] && p.notions[k].n > 0; });
    var weak = worked.map(function (k) { return { k: k, lv: PA.level(p.notions[k].r), st: p.notions[k] }; }).sort(function (a, b) { return a.lv - b.lv || a.st.ok / Math.max(1, a.st.n) - b.st.ok / Math.max(1, b.st.n); }).slice(0, 3);
    var leaks = weak.length ? '<div class="lst">' + weak.map(function (w) { return '<div class="pr-leak"><div style="min-width:0;flex:1"><b>' + esc(PA.NOTIONS[w.k]) + '</b><div class="pg-bar"><i style="width:' + (w.lv * 20) + '%' + (w.lv <= 2 ? ';background:#f59e3b' : '') + '"></i></div><span class="small muted">niveau ' + w.lv + '/5 · ' + w.st.ok + '/' + w.st.n + ' bonnes réponses</span></div><button class="btn sm" data-act="seance">Travailler</button></div>'; }).join('') + '</div>'
      : '<div class="card muted">Fais quelques séances : tes notions à travailler apparaîtront ici.</div>';
    var bar = function (k) { var x = p.notions[k], lv = x ? PA.level(x.r) : 0; return '<div class="pg-row"><div class="pg-top"><span>' + PA.NOTIONS[k] + '</span><span class="small muted">' + (x ? 'niveau ' + lv + '/5 · ' + x.ok + '/' + x.n : 'pas encore travaillé') + '</span></div><div class="pg-bar"><i style="width:' + (lv * 20) + '%' + (lv <= 2 && x ? ';background:#f59e3b' : '') + '"></i></div></div>'; };
    var sess = S.slice(0, 8).map(function (x) { return '<tr><td>' + new Date(x.at).toLocaleDateString('fr-FR') + '</td><td>' + esc(x.label) + '</td><td>' + x.ok + '/' + x.n + '</td></tr>'; }).join('') || '<tr><td class="muted">Aucune séance pour l’instant.</td></tr>';
    var body = '<div class="stack"><h1>Progrès</h1>' +
      '<div class="pr-stats"><div class="pr-stat"><b>' + st + '</b><span>jour' + (st > 1 ? 's' : '') + ' de suite</span></div><div class="pr-stat"><b>' + (acc === null ? '–' : acc + ' %') + '</b><span>bonnes réponses (7 j)</span></div><div class="pr-stat"><b>' + (p.xp || 0) + '</b><span>XP · ' + n + ' décisions (7 j)</span></div></div>' +
      '<div class="card stack"><b>Ta semaine</b>' + chart + '</div>' +
      '<div class="sec">À travailler</div>' + leaks +
      (window.PA_WEEK ? window.PA_WEEK.bilanCard(p, true) : '') +
      '<div class="sec">Tes mains</div><div class="lst">' +
      '<a class="tile" href="#analyser"><b>Analyser mes mains</b><span>Historiques Winamax, mains du club, statistiques, fuites et bilan de Yo.</span></a>' +
      '<a class="tile" href="#review"><b>Review de tournoi</b><span>Les fichiers de plusieurs membres, rejoués main par main.</span></a>' +
      '<a class="tile" href="#mestournois"><b>Mes tournois d’entraînement</b><span>Places, décisions avant et après le flop, courbe de progression.</span></a>' +
      '<a class="tile" href="#bankroll"><b>Bankroll</b><span>Résultats, ROI, variance, buy-ins : monter ou redescendre.</span></a></div>' +
      '<details class="card pg-more"><summary><b>Toutes les notions</b></summary>' + nk.map(bar).join('') + '<div class="muted small">Mains à revoir en attente : ' + Object.keys(p.srs).length + '</div></details>' +
      '<details class="card pg-more"><summary><b>Mon journal</b> <span class="small muted">· tes 8 dernières séances</span></summary><table class="tbl">' + sess + '</table></details></div>';
    return shell('progres', body);
  }

  /* ---------- Moi ---------- */
  function moiView() {
    var p = PA.player(), pr = PA.PROFILES[p.profile || 'perso'];
    var nk = Object.keys(PA.NOTIONS), done = nk.filter(function (k) { return p.notions[k]; });
    var bar = function (k) { var st = p.notions[k], lv = st ? PA.level(st.r) : 0; return '<div class="pg-row"><div class="pg-top"><span>' + PA.NOTIONS[k] + '</span><span class="small muted">' + (st ? 'niveau ' + lv + '/5 · ' + st.ok + '/' + st.n : 'pas encore travaillé') + '</span></div><div class="pg-bar"><i style="width:' + (lv * 20) + '%' + (lv <= 2 && st ? ';background:#e8a33c' : '') + '"></i></div></div>'; };
    var notions = done.map(bar).join('') + (nk.length > done.length ? '<details class="pg-more"><summary>Notions pas encore travaillées (' + (nk.length - done.length) + ')</summary>' + nk.filter(function (k) { return !p.notions[k]; }).map(bar).join('') + '</details>' : '');
    var sess = p.sessions.slice(0, 8).map(function (s) { return '<tr><td>' + new Date(s.at).toLocaleDateString('fr-FR') + '</td><td>' + esc(s.label) + '</td><td>' + s.ok + '/' + s.n + '</td></tr>'; }).join('') || '<tr><td class="muted">Aucune séance pour l’instant.</td></tr>';
    var body = '<div class="stack"><h1>Moi</h1>' +
      '<div class="card stack"><div class="row" style="justify-content:space-between"><b class="disp" style="font-size:24px">' + esc(p.pseudo) + '</b><span class="chip">' + pr.short + '</span></div><div class="muted">Profil : ' + pr.name + (p.lastTest ? ' · dernier test : ' + PA.PROFILES[p.lastTest.style].short + ' le ' + new Date(p.lastTest.at).toLocaleDateString('fr-FR') : '') + '</div>' +
      '<div class="seg">' + Object.keys(PA.PROFILES).map(function (k) { return '<button class="' + (p.profile === k ? 'on' : '') + '" data-act="setProf" data-v="' + k + '">' + PA.PROFILES[k].short + '</button>'; }).join('') + '</div>' +
      '<button class="btn" data-act="testMenu">Refaire le test de profil</button></div>' +
      (window.PA_WEEK ? window.PA_WEEK.bilanCard(p, true) : '') +
      '<div class="lst"><a class="tile" href="#progres"><b>Mes progrès</b><span>Ta série, ta semaine, tes notions à travailler, ton journal et tes mains.</span></a></div>' +
      '<div class="sec">L’appli</div><div class="lst">' +
      '<a class="tile" href="#guide"><b>❓ Mode d’emploi</b><span>Les guides pas à pas : tournoi, télécommande, écran télé, championnat, synchronisation, mises à jour.</span></a>' +
      '<a class="tile" href="#reglages"><b>⚙️ Réglages</b><span>Taille du texte, mode gaucher, vibration, remise à zéro, tout effacer.</span></a>' +
      '<a class="tile' + (window.PA_SYNC && window.PA_SYNC.updAvail() ? ' upd-alert' : '') + '" href="#maj"><b>🔄 Mettre à jour l’appli</b><span>' + (window.PA_SYNC && window.PA_SYNC.updAvail() ? 'Nouvelle version ' + window.PA_SYNC.updAvail() + ' disponible !' : 'Version installée : ' + VERSION + '. Vérifier s’il y a une nouvelle version.') + '</span></a>' +
      '<a class="tile" href="#sauvegarde"><b>☁️ Sauvegarde</b><span>Google Drive, passage PC ↔ téléphone, journal des erreurs.</span></a>' +
      '<a class="tile" href="#merci"><b>🙏 Remerciements</b><span>Version ' + VERSION + '</span></a></div>' +
      '<button class="btn" data-act="pickPlayer">Changer de joueur</button></div>';
    return shell('moi', body);
  }
  /* ---------- Bouton « Ma range » déplaçable ---------- */
  // position gardée en proportions de l'écran (0 = gauche/haut, 1 = droite/bas) : elle reste valable si l'écran tourne
  function fabPos() { try { var o = JSON.parse(localStorage.getItem('pa2fab') || 'null'); return o && isFinite(o.x) && isFinite(o.y) ? o : null; } catch (e) { return null; } }
  function fabCss(o) { return 'left:calc(' + (o.x * 100).toFixed(2) + '% + ' + ((0.5 - o.x) * 24).toFixed(1) + 'px);top:calc(' + (o.y * 100).toFixed(2) + '% + ' + ((0.5 - o.y) * 24).toFixed(1) + 'px);right:auto;bottom:auto;transform:translate(' + (-o.x * 100).toFixed(2) + '%,' + (-o.y * 100).toFixed(2) + '%)'; }
  function fabStyle() { var o = fabPos(); return o ? ' style="' + fabCss(o) + '"' : ''; }
  (function () {
    var D = null, moved = false;
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest ? e.target.closest('.fab') : null; if (!b) return;
      if (e.pointerType === 'mouse') e.preventDefault(); var r = b.getBoundingClientRect(); D = { b: b, id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height }; moved = false;
    });
    document.addEventListener('pointermove', function (e) {
      if (!D || e.pointerId !== D.id) return;
      if (!moved && Math.abs(e.clientX - D.sx) + Math.abs(e.clientY - D.sy) < 10) return;
      if (!moved) { moved = true; D.b.classList.add('dragging'); try { D.b.setPointerCapture(D.id); } catch (e2) {} }
      e.preventDefault();
      var W = window.innerWidth, H = window.innerHeight, l = Math.max(4, Math.min(W - D.w - 4, e.clientX - D.dx)), t = Math.max(4, Math.min(H - D.h - 4, e.clientY - D.dy));
      D.b.style.cssText = 'left:' + l + 'px;top:' + t + 'px;right:auto;bottom:auto;transform:none';
      D.x = (l - 12) / Math.max(1, W - D.w - 24); D.y = (t - 12) / Math.max(1, H - D.h - 24);
    }, { passive: false });
    function end() {
      if (!D) return; var d = D; D = null;
      if (!moved) return;
      d.b.classList.remove('dragging');
      var o = { x: Math.max(0, Math.min(1, d.x)), y: Math.max(0, Math.min(1, d.y)) };
      try { localStorage.setItem('pa2fab', JSON.stringify(o)); } catch (e) {}
      d.b.style.cssText = fabCss(o);
      setTimeout(function () { moved = false; }, 0);
      if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
    }
    document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('.fab')) e.preventDefault(); });
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    // après un glisser, le relâchement ne doit pas ouvrir la range
    document.addEventListener('click', function (e) { if (moved && e.target.closest && e.target.closest('.fab')) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  })();

  function reglagesView() {
    var p = PA.player(), s = p.settings;
    function seg(k, opts) { return '<div class="seg">' + opts.map(function (o) { return '<button class="' + ((s[k] === undefined && k === 'tableTheme' ? 'vert' : s[k] === undefined && k === 'season' ? 'auto' : s[k] === undefined && (k === 'tableFx' || k === 'tableSnd' || k === 'table3d') ? true : s[k]) === o[0] ? 'on' : '') + '" data-act="set" data-k="' + k + '" data-v="' + JSON.stringify(o[0]).replace(/"/g, '&quot;') + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="' + (CLUB ? 'home' : 'moi') + '">‹ ' + (CLUB ? 'Accueil' : 'Moi') + '</button><h1>Réglages</h1>' + '<a class="btn gold block" href="#guide">❓ Mode d’emploi</a>' + (window.PA_SYNC ? window.PA_SYNC.updLink('btn block') : '') +
      '<div class="card stack"><b>Taille du texte</b>' + seg('text', [[0.9, 'Normale'], [1, 'Grande'], [1.15, 'Très grande'], [1.3, 'Énorme']]) +
      '<b>Mode gaucher</b>' + seg('lefty', [[false, 'Non'], [true, 'Oui']]) +
      (CLUB ? '' : '<b>Bouton « Ma range »</b><div class="small muted">Fais-le glisser du doigt (ou à la souris) où il te gêne le moins : il reste à cet endroit.</div>' + (fabPos() ? '<button class="btn" data-act="fabReset">Le remettre à sa place d’origine</button>' : '')) +
      '<b>Vibration</b>' + seg('vibrate', [[true, 'Oui'], [false, 'Non']]) +
      '<b>Chrono par défaut</b>' + seg('chrono', [[false, 'Sans'], [true, '8 secondes']]) +
      '<b>Style de la table</b>' + seg('tableTheme', [['vert', 'Casino vert'], ['noir', 'Noir et or'], ['sombre', 'Bleu nuit']]) +
      '<b>Table en 3D</b>' + seg('table3d', [[true, 'Oui'], [false, 'Non (table simple)']]) + '<b>Animations de la table</b>' + seg('tableFx', [[true, 'Oui'], [false, 'Non']]) + '<div class="small muted">Cartes distribuées, flop, turn et river qui se retournent, jetons qui glissent vers le pot. Coupe aussi l’animation d’ouverture (une fois par jour).</div>' +
      '<b>Sons</b>' + seg('tableSnd', [[true, 'Oui'], [false, 'Non']]) + '<div class="small muted">Cartes et jetons à la table, petit « ding » pour une bonne réponse, son sourd pour une erreur. « Non » coupe tout.</div>' +
      '<b>Décor de saison</b>' + seg('season', [['auto', 'Selon la date'], ['classique', 'Toujours classique'], ['halloween', 'Halloween'], ['noel', 'Noël'], ['hiver', 'Hiver']]) + '<div class="small muted">« Selon la date » : Halloween fin octobre, Noël en décembre, Hiver en janvier et février, classique le reste de l’année.</div>' +
      '<b>Taille d’ouverture</b>' + seg('openSize', [['club', '2 BB (habitude du club)'], ['std', '2,2 à 2,5 BB']]) + '<div class="small muted">Utilisée dans les exercices et proposée en premier à la table. Depuis la SB : 3 BB.</div></div>' +
      '<a class="card stack" href="#sauvegarde" style="text-decoration:none;color:inherit"><b>Sauvegarde, synchronisation et mises à jour ›</b><span class="small muted">Sauvegarde automatique (Google Drive sur PC), passage PC ↔ téléphone, nouvelle version, journal des erreurs.</span></a>' +
      '<div class="card stack"><b>Clavier (PC)</b><div class="small">Touches <b>1 à 9</b> pour choisir une réponse, <b>Entrée</b> pour passer à la suite. À la table : <b>F</b> se coucher, <b>C</b> parole ou payer, <b>R</b> relancer, <b>A</b> tapis. Dans les cartes : flèches gauche et droite.</div></div>' +
      '<div class="card stack"><b>Remise à zéro de l’entraînement</b><p class="muted">Efface tes niveaux, tes mains à revoir et ton journal. Ton profil et tes ranges personnalisées sont conservés.</p><button class="btn" data-act="resetTrain">Remettre l’entraînement à zéro</button></div>' +
      '<div class="card stack"><b>Tout effacer</b><p class="muted">Efface tous les joueurs et toutes les données de cet appareil.</p><button class="btn" data-act="wipe" style="border-color:#e03131;color:#ff8080">' + (ui.wipeArm ? 'Confirmer : tout effacer définitivement' : 'Tout effacer') + '</button></div></div>';
    return shell('moi', body);
  }
  function merciView() {
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="moi">‹ Moi</button><h1>Remerciements</h1>' +
      '<div class="card stack"><p>Merci à <b>Lionel</b>, « Yo » au club, pour sa bienveillance et sa pédagogie. C’est lui qui a inspiré le coach de cette appli.</p><p>Merci à tous les membres du club pour leur gentillesse et leur bonne humeur.</p></div>' +
      '<p class="muted small">Poker Academy · version ' + VERSION + ' · usage personnel, pour progresser au club.</p></div>';
    return shell('moi', body);
  }

  /* ---------- Rendu ---------- */
  // appli PC : Ma range dans une fenêtre à part (que l'on peut garder au premier plan à côté d'un autre jeu)
  var PC_FULL = location.hostname === '127.0.0.1' && location.port === '47816';
  function rangeWinView() {
    var p = PA.player();
    if (!p) return '<div class="stack" style="padding:16px">' + yo('Crée d’abord ton joueur dans la fenêtre principale de Poker Academy.') + '</div>';
    if (!ui.rwInit) { ui.rwInit = true; try { var c0 = JSON.parse(localStorage.getItem('pa2rwctx') || 'null'); applyCtx(c0 && Date.now() - c0.at < 60000 ? c0 : null); } catch (e) { applyCtx(null); } }
    if (!RS.profile) RS.profile = p.profile || 'perso';
    return '<div class="rangewin"><div class="row rw-bar"><button class="btn' + (ui.rwTop ? ' gold' : '') + '" data-act="rwTop">' + (ui.rwTop ? '📌 Toujours devant : oui' : '📌 Garder devant les autres fenêtres') + '</button></div><div class="stack" id="rangeFull">' + rangeBody(true) + '</div></div>';
  }
  if (window.addEventListener) window.addEventListener('storage', function (e) {
    if (e.key !== 'pa2rwctx' || !e.newValue || !window.PA_RANGEWIN) return;
    try { applyCtx(JSON.parse(e.newValue)); } catch (x) {} render(); window.scrollTo(0, 0);
  });
  function pcRange(act, on) { try { return fetch('/api/rangewin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ act: act, on: !!on }) }); } catch (e) { return null; } }
  // v4 : titres sans émojis (icônes au trait) et petite entrée de page
  var EMO = /^(?:[\u2190-\u2BFF\u2600-\u27BF\uFE0F\u200D ]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD00-\uDFFF])+/;
  function v4Polish(app, fresh) {
    try {
      app.querySelectorAll('.tile > b, .cta-t, .lst .tile b').forEach(function (b) { var n = b.firstChild; if (n && n.nodeType === 3) { var t = n.nodeValue.replace(EMO, ''); if (t !== n.nodeValue && t) n.nodeValue = t; } });
      if (fresh) { var m = app.querySelector('.main'); if (m) { m.classList.remove('page-in'); void m.offsetWidth; m.classList.add('page-in'); } }
    } catch (e) {}
  }
  function render() {
    applySettings();
    var app = $('#root');
    var s = PA.load(), p = PA.player();
    var r = (location.hash || '#home').slice(1).split('?')[0];
    if (window.PA_RANGEWIN) { if (r !== 'rangewin') { try { history.replaceState(null, '', '#rangewin'); } catch (e) {} } r = 'rangewin'; }
    // on ne remonte en haut que si l’on change de page : un rafraîchissement en arrière-plan (mise à jour, synchronisation, téléchargement) garde la position
    var hk = location.hash || '#home', pageChanged = hk !== ui.lastHash, keepY = hk === ui.lastHash ? (window.scrollY || 0) : 0; ui.lastHash = hk;
    function top() { window.scrollTo(0, keepY); }
    if (CLUB) {
      if (!p) { p = PA.newPlayer('Club', 0); }
      if (!p.profile) { p.profile = 'perso'; p.persoBase = 'club'; p.testDone = true; PA.save(); }
      ui.welcomed = true;
      var ALLOW = { etude: 1, rire: 1, mainsclub: 1, home: 1, tournoi: 1, minuteur: 1, classement: 1, ecran: 1, reglages: 1, sauvegarde: 1, maj: 1, merci: 1, guide: 1, recherche: 0 };
      if (!ALLOW[r]) r = 'home';
      if (r === 'home') { app.innerHTML = clubHomeView(); v4Polish(app, pageChanged); top(); return; }
    }
    if (r === 'pick') { app.innerHTML = pickPlayerView(); return; }
    if (r === 'rangewin') { app.innerHTML = rangeWinView(); return; }
    if (r === 'quizclub' && window.PA_COACH) { app.innerHTML = window.PA_COACH.quiz(); top(); return; }
    if (!p) { app.innerHTML = Object.keys(s.players).length && !ui.forceNew ? pickPlayerView() : onbView(); return; }
    if (!p.profile || ui.onbActive) { if (!p.profile) ui.onb.step = Math.max(2, ui.onb.step); app.innerHTML = onbView(); return; }
    if (!ui.welcomed && /[?&]q=/.test(location.hash)) ui.welcomed = true; // ouverture depuis le widget
    if (!ui.welcomed) { app.innerHTML = welcomeView(); return; }
    var GV = (window.PA_GAME && window.PA_GAME.views) || {}, LV = (window.PA_LEARN && window.PA_LEARN.views) || {};
    if (/^lecon-\d+$/.test(r) && window.PA_LEARN) { app.innerHTML = window.PA_LEARN.lesson(parseInt(r.slice(6), 10)); top(); return; }
    var views = { lecons: LV.lecons, podcasts: LV.podcasts, examens: LV.examens, 'cours-imprimable': LV['cours-imprimable'], partie: GV.partie, jeu: GV.jeu, mestournois: GV.mestournois, home: homeView, progres: progresView, apprendre: apprendreView, ranges: rangesView, cours: coursView, entrainer: entrainerView, preflop: preflopView, situations: avantFlopView, testmenu: testMenuView, drill: drillView, analyser: analyserView, moi: moiView, reglages: reglagesView, merci: merciView, outils: function () { return window.PA_TOOLS ? window.PA_TOOLS.view() : homeView(); }, fiche: function () { return window.PA_TOOLS ? window.PA_TOOLS.fiche() : homeView(); }, bankroll: function () { return window.PA_BANK ? window.PA_BANK.view() : homeView(); }, review: function () { return window.PA_REVIEW ? window.PA_REVIEW.view() : homeView(); }, arbres: function () { return window.PA_ARBRES ? window.PA_ARBRES.view() : homeView(); }, mesfuites: function () { return window.PA_REVIEW ? window.PA_REVIEW.mesfuites() : homeView(); }, cartes: function () { return window.PA_CARDS ? window.PA_CARDS.view() : homeView(); }, solveur: function () { return window.PA_SOLVER ? window.PA_SOLVER.explorer() : homeView(); }, planquiz: function () { return window.PA_PLAN ? window.PA_PLAN.quiz() : homeView(); }, cas: function () { return window.PA_CASES ? window.PA_CASES.view() : homeView(); }, choix3b: function () { return window.PA_CHOIX ? window.PA_CHOIX.view() : homeView(); }, choixprofil: function () { return window.PA_CHOIX ? window.PA_CHOIX.view() : homeView(); }, cbetflop: function () { return window.PA_CHOIX ? window.PA_CHOIX.viewCbet() : homeView(); }, misecheck: function () { return window.PA_CHOIX && window.PA_CHOIX.viewMiseCheck ? window.PA_CHOIX.viewMiseCheck() : homeView(); }, barrel3b: function () { return window.PA_CHOIX && window.PA_CHOIX.viewBarrel ? window.PA_CHOIX.viewBarrel() : homeView(); }, quipaie: function () { return window.PA_CHOIX && window.PA_CHOIX.viewQuiPaie ? window.PA_CHOIX.viewQuiPaie() : homeView(); }, continuer: function () { return window.PA_CHOIX && window.PA_CHOIX.viewContinuer ? window.PA_CHOIX.viewContinuer() : homeView(); }, bvbmethode: function () { return window.PA_CHOIX && window.PA_CHOIX.viewBvb ? window.PA_CHOIX.viewBvb() : homeView(); }, courtopen: function () { return window.PA_CHOIX && window.PA_CHOIX.viewCourtOpen ? window.PA_CHOIX.viewCourtOpen() : homeView(); }, courtface: function () { return window.PA_CHOIX && window.PA_CHOIX.viewCourtFace ? window.PA_CHOIX.viewCourtFace() : homeView(); }, taille: function () { return window.PA_TAILLE ? window.PA_TAILLE.view() : homeView(); }, facemise: function () { return window.PA_TAILLE ? window.PA_TAILLE.faceView() : homeView(); }, turnriver: function () { return window.PA_TAILLE ? window.PA_TAILLE.trView() : homeView(); }, lecture: function () { return window.PA_LECTURE ? window.PA_LECTURE.view() : homeView(); }, mainsclub: function () { return window.PA_MAINSCLUB ? window.PA_MAINSCLUB.view() : homeView(); }, calcul: function () { return window.PA_CALC ? window.PA_CALC.view() : homeView(); }, coach: function () { return window.PA_COACH ? window.PA_COACH.compose() : homeView(); }, memo: function () { return window.PA_MEMO ? window.PA_MEMO.view() : homeView(); }, lexique: function () { return window.PA_LEX ? window.PA_LEX.view() : homeView(); }, apf: function () { return window.PA_APF ? window.PA_APF.view() : homeView(); }, yo: function () { return window.PA_YO ? window.PA_YO.view() : homeView(); }, rire: function () { return window.PA_FX ? window.PA_FX.view() : homeView(); }, 'plan-imprimable': function () { return window.PA_PLAN ? window.PA_PLAN.sheet() : homeView(); }, apresflop: function () { return window.PA_SOLVER ? window.PA_SOLVER.quiz() : homeView(); }, sauvegarde: function () { return window.PA_SYNC ? window.PA_SYNC.view() : homeView(); }, maj: function () { return window.PA_SYNC ? window.PA_SYNC.majView() : homeView(); }, minuteur: function () { return window.PA_TIMER ? window.PA_TIMER.view() : homeView(); }, club: clubView, zone: zoneView, avantflop: avantFlopView, apresflophub: apresFlopHubView, calculs: calculsView, classement: function () { return window.PA_LEAGUE ? window.PA_LEAGUE.view() : homeView(); }, recherche: function () { return window.PA_VOICE ? window.PA_VOICE.search() : homeView(); }, tournoi: function () { return window.PA_TIMER ? window.PA_TIMER.tournoi() : homeView(); }, etude: function () { return window.PA_EV ? window.PA_EV.view() : homeView(); }, ecran: function () { return window.PA_TIMER ? window.PA_TIMER.ecran() : homeView(); }, semaine: function () { return window.PA_WEEK ? window.PA_WEEK.view() : homeView(); }, guide: function () { return window.PA_GUIDE ? window.PA_GUIDE.view() : homeView(); } };
    app.innerHTML = (views[r] || homeView)();
    v4Polish(app, pageChanged);
    if (r === 'drill') startTimer(); else clearInterval(timerH);
    if (r === 'jeu' && window.PA_GAME) { var pl = PA.player(); }
    window.scrollTo(0, r === 'drill' ? window.scrollY : keepY);
  }

  /* ---------- Événements ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var act = t.getAttribute('data-act'), v = t.getAttribute('data-v'), p = PA.player();
    if (act === 'closeSheet' && e.target.closest('[data-stop]') && t.classList.contains('sheet-bg')) return;
    switch (act) {
      case 'nav': go(v); break;
      case 'clubJoueurs': try { window.PA_TIMER && window.PA_TIMER.tab && window.PA_TIMER.tab('joueurs'); } catch (e2) {} break;
      case 'onb1': {
        var ps = $('#ps').value.trim(), bd = $('#ag').value.trim(), m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(bd);
        ui.onb.pseudo = ps; ui.onb.birth = bd;
        if (!ps) { $('#onbErr').textContent = 'Indique un pseudo.'; return; }
        if (!m) { $('#onbErr').textContent = 'Indique ta date de naissance sous la forme JJ/MM/AAAA.'; return; }
        var dd = +m[1], mm = +m[2], yy = +m[3], dt = new Date(yy, mm - 1, dd), now = new Date();
        if (dt.getFullYear() !== yy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd || dt > now || yy < 1900) { $('#onbErr').textContent = 'Cette date n’existe pas : vérifie le jour, le mois et l’année.'; return; }
        var ag = now.getFullYear() - yy - ((now.getMonth() < mm - 1 || (now.getMonth() === mm - 1 && now.getDate() < dd)) ? 1 : 0);
        if (ag < 18) { ui.onb.step = 0; render(); return; }
        PA.newPlayer(ps, ag); PA.player().birth = yy + '-' + m[2] + '-' + m[1]; PA.save(); ui.onb.step = 2; ui.onbActive = true; ui.welcomed = true; try { sessionStorage.setItem('pa2w', '1'); } catch (x) {} ui.forceNew = false; render(); break;
      }
      case 'onbBack': ui.onb.step = 1; render(); break;
      case 'pickProf': ui.onb.profile = v; render(); break;
      case 'onb2': p.profile = ui.onb.profile || 'perso'; if (p.profile === 'perso' && !p.persoBase) { p.perso = p.perso || {}; p.persoBase = 'club'; } p.migClub = 1; PA.save(); ui.onb.step = 3; render(); break;
      case 'onbLater': ui.onbActive = false; ui.onb = { step: 1 }; go('home'); render(); break;
      case 'startTest': ui.onbActive = false; ui.onb = { step: 1 }; startDrill('test', { n: parseInt(v, 10) }, 'Test de profil'); render(); break;
      case 'testMenu': go('testmenu'); break;
      case 'testSkip': { var ps = PA.player(); ps.testSkip = true; PA.save(); render(); break; }
      case 'pickPlayer': go('pick'); render(); break;
      case 'usePlayer': PA.load().current = v; PA.save(); ui.welcomed = true; try { sessionStorage.setItem('pa2w', '1'); } catch (x) {} go('home'); render(); break;
      case 'newPlayer': PA.load().current = null; PA.save(); ui.forceNew = true; ui.onb = { step: 1 }; go('home'); render(); break;
      case 'continue': ui.welcomed = true; try { sessionStorage.setItem('pa2w', '1'); } catch (x) {} render(); break;
      case 'fabReset': try { localStorage.removeItem('pa2fab'); } catch (e) {} render(); break;
      case 'range': if (location.hash === '#jeu' && window.PA_GAME) { var hc = window.PA_GAME.heroRangeCtx(); openRange(hc ? { sit: hc.sit, hand: hc.hand } : null); break; }
        if (ui.drill && location.hash === '#drill' && ui.drill.i < ui.drill.qs.length) { ui.drill.consult++; var q = ui.drill.qs[ui.drill.i]; openRange({ sit: q.sit, hand: ui.drill.fb ? q.hand : null }); } else openRange(); break;
      case 'rangeCtx': { var q2 = ui.drill.qs[ui.drill.i]; openRange({ sit: q2.sit, hand: q2.hand }); break; }
      case 'closeSheet': ui.sheet = null; renderSheet(); break;
      case 'rsPips': RS.pips = RS.pips === false; try { localStorage.setItem('pa2pips', RS.pips ? '1' : '0'); } catch (e) {} rerenderRange(); break;
      case 'rsTab': if (v === 'plan' && RS.tab === 'sit' && window.PA_PLAN) window.PA_PLAN.fromSit(rsSit()); RS.tab = v; rerenderRange(); break;
      case 'plan': window.PA_PLAN.set(t.getAttribute('data-k'), v); rerenderRange(); break;
      case 'planCell': {
        var L = window.PA_PLAN.label(v), dz = document.createElement('div'); dz.className = 'zoom';
        dz.innerHTML = '<div style="max-width:420px;margin:0 16px"><span class="disp" style="display:block;font-size:64px;line-height:1">' + (v === 'TT' ? '10-10' : v.replace(/T/g, '10')) + '</span><span class="pill" style="display:inline-block;margin:14px 0;font-size:17px;background:' + L.color[0] + ';color:' + L.color[1] + '">' + L.text + '</span><p style="font-size:18px;line-height:1.5;text-align:left;margin:0">' + window.PA_PLAN.detail(v) + '</p><button class="btn" style="margin-top:16px">Fermer</button></div>';
        dz.addEventListener('click', function () { dz.remove(); }); document.body.appendChild(dz); break;
      }
      case 'rsBvb': RS[t.getAttribute('data-k')] = v; RS.hero = null; rerenderRange(); break;
      case 'rsType': if (v === 'bbdef' && RS.type !== 'bbdef') RS.opener = 'BTN'; RS.type = v; if (v === 'callshove' && PA.PUSH_DEPTHS.indexOf(RS.bb) < 0) RS.bb = 10; rerenderRange(); break;
      case 'rsDepth': RS.depth = v; rerenderRange(); break;
      case 'rsBB': RS.bb = parseInt(v, 10); rerenderRange(); break;
      case 'rsPos': RS.pos = v; rerenderRange(); break;
      case 'rsOp': RS.opener = v; rerenderRange(); break;
      case 'rsCaller': RS.caller = v; rerenderRange(); break;
      case 'rsBubble': RS.bubble = v || null; rerenderRange(); break;
      case 'rsVp': RS.vp = v; rerenderRange(); break;
      case 'rsSz': RS.sz = +v; rerenderRange(); break;
      case 'rsV3by': RS.v3by = v; rerenderRange(); break;
      case 'rsScen': RS.scen = v; rerenderRange(); break;
      case 'rsShove': var m = v.split(' vs shove '); RS.pos = m[0]; RS.opener = m[1]; rerenderRange(); break;
      case 'rsProf': RS.profile = v; RS.edit = false; render(); break;
      case 'rwOpen': openRange(null); break;
      case 'rwHere': ui.rwHere = true; render(); break;
      case 'rwTop': ui.rwTop = !ui.rwTop; pcRange('top', ui.rwTop); render(); break;
      case 'szmToggle': RS.szm = !RS.szm; rerenderRange(); break;
      case 'toggleEdit': RS.edit = !RS.edit; RS.brush = null; rerenderRange(); break;
      case 'persoStart': p.profile = 'perso'; if (!p.persoBase) p.persoBase = 'club'; PA.save(); RS.profile = 'perso'; RS.edit = true; RS.brush = null; RS.tab = 'sit'; rerenderRange(); break;
      case 'rsBrush': RS.brush = RS.brush === v ? null : v; rerenderRange(); break;
      case 'persoClub': if (typeof confirm === 'function' && !confirm('Repartir de la range du club ? Tes propres modifications de cases seront effacées.')) break; p.perso = {}; p.persoBase = 'club'; p.persoFrom = null; PA.save(); RS.edit = false; rerenderRange(); break;
      case 'cell': { var sp = RS.tab === 'sit' ? rsSit() : null, pm = sp && propMap(sp); if (pm && pm[v]) { propTake(p, propKeys(sp), v, true); PA.save(); rerenderRange(); break; } zoomCell(v); break; }
      case 'propAll': { var C0 = p.persoProp && p.persoProp.cells || {}; Object.keys(C0).forEach(function (k) { p.perso[k] = p.perso[k] || {}; Object.keys(C0[k]).forEach(function (h) { p.perso[k][h] = C0[k][h]; }); }); delete p.persoProp; PA.save(); rerenderRange(); break; }
      case 'propNone': delete p.persoProp; PA.save(); rerenderRange(); break;
      case 'editCell': editCell(v); break;
      case 'print': window.print(); break;
      case 'seance': startDrill('seance', {}, 'Séance du jour'); render(); break;
      case 'wkGo': {
        var SITK = { bvb: 'bvb', iso: 'iso', squeeze: 'squeeze', bulle: 'bulle', vs3bet: 'vs3bet', push: 'push', callshove: 'callshove', icm: 'icm', pko: 'pko', hu: 'hu', outs: 'outs' };
        var LBL = { bvb: 'Bataille des blindes', iso: 'Isoler un limper', squeeze: 'Squeezer', bulle: 'Jouer la bulle', vs3bet: 'Face au 3-bet', push: 'Tapis ou fold', callshove: 'Payer un tapis', icm: 'Bulle et ICM', pko: 'PKO et Space KO', hu: 'Tapis ou fold en heads-up', outs: 'Outs et cote' };
        if (v === 'postflop') { location.hash = '#apresflop' + (window.PA_SOLVER && window.PA_SOLVER.missCount() ? '?revoir' : ''); break; }
        if (SITK[v]) { startDrill('sit', { kind: SITK[v], n: 15, chrono: p.settings.chrono }, LBL[v] + ' · plan de la semaine'); render(); break; }
        var PO = { open_early: ['open', 'MP', 'deep'], open_mid: ['open', 'HJ', 'deep'], open_late: ['open', 'BTN', 'deep'], open_sb: ['open', 'SB', 'deep'], bb_def: ['def', 'all', 'deep'], cold: ['def', 'all', 'deep'], mid: ['mix', 'all', 'mid'] }[v] || ['mix', 'all', 'deep'];
        startDrill('preflop', { kind: PO[0], pos: PO[1], depth: PO[2], n: 15, chrono: p.settings.chrono }, (PA.NOTIONS[v] || 'Préflop') + ' · plan de la semaine'); render(); break;
      }
      case 'pf': { var k = t.getAttribute('data-k'); PF[k] = k === 'n' ? parseInt(v, 10) : (k === 'chrono' ? v === 'true' : v); PF.preset = 'perso'; render(); break; }
      case 'pfPreset': pfPreset(v, p); render(); break;
      case 'startPreflop': startDrill('preflop', { kind: PF.kind, pos: PF.pos, depth: PF.depth, n: PF.n, chrono: PF.chrono }, 'Préflop'); render(); break;
      case 'znPos': ['zStack', 'zSb', 'zBb'].forEach(function (id) { var el = document.getElementById(id); if (el) ZN[{ zStack: 'stack', zSb: 'sb', zBb: 'bb' }[id]] = el.value; }); ZN.pos = v; render(); break;
      case 'znGo': ['zStack', 'zSb', 'zBb'].forEach(function (id) { var el = document.getElementById(id); if (el) ZN[{ zStack: 'stack', zSb: 'sb', zBb: 'bb' }[id]] = el.value; }); render(); break;
      case 'leakDrill': { var lk = String(v).split('|'), dk = { deep: 'deep', mid: 'mid', push: 'push' }[lk[2]] || 'any';
        if (['open', 'def', 'vs3bet', 'mix'].indexOf(lk[0]) >= 0) startDrill('preflop', { kind: lk[0], pos: lk[0] === 'open' ? (lk[1] || 'all') : 'all', depth: dk, n: 20, chrono: false }, 'Préflop · ta fuite');
        else startDrill('sit', { kind: lk[0], n: 20, chrono: false }, 'Ta fuite');
        render(); break; }
      case 'startSit': startDrill('sit', { kind: v, n: 20, chrono: p.settings.chrono }, { iso: 'Isoler un limper', squeeze: 'Squeezer', bulle: 'Jouer la bulle', push: 'Tapis ou fold', hu: 'Tapis ou fold en heads-up', bvb: 'Bataille des blindes', callshove: 'Payer un tapis', vs3bet: 'Face au 3-bet', icm: 'Bulle et ICM', pko: 'PKO et Space KO', outs: 'Outs et cote' }[v]); render(); break;
      case 'answer': answer(v); break;
      case 'next': ui.drill.i++; ui.drill.fb = null; render(); break;
      case 'quitDrill': clearInterval(timerH); ui.drill = null; go('entrainer'); break;
      case 'again': { var d = ui.drill; startDrill(d.mode, d.opts, d.label); render(); break; }
      case 'adopt': p.profile = v; PA.save(); go('home'); render(); break;
      case 'mkProp': {
        // le test propose, il n'impose rien : seules les cases que tu n'as pas modifiées toi-même peuvent recevoir une proposition
        var r = window.PA_PERSO.build(ui.drill.answers, v), cells = {}, n = 0;
        p.perso = p.perso || {}; if (!p.persoBase) p.persoBase = 'club';
        Object.keys(r.perso).forEach(function (k) { Object.keys(r.perso[k]).forEach(function (h) { if (p.perso[k] && p.perso[k][h] !== undefined) return; cells[k] = cells[k] || {}; cells[k][h] = r.perso[k][h]; n++; }); });
        if (n) p.persoProp = { at: Date.now(), n: ui.drill.answers.length, cells: cells }; else delete p.persoProp;
        p.profile = 'perso'; PA.save(); RS.profile = 'perso'; RS.tab = 'sit'; RS.type = 'open'; RS.depth = 'deep';
        ui.persoMsg = null; ui.propMsg = n; go('ranges'); render(); break;
      }
      case 'setProf': p.profile = v; PA.save(); render(); break;
      case 'set': { var k2 = t.getAttribute('data-k'); p.settings[k2] = JSON.parse(v); PA.save(); if (window.PA_SEASON) window.PA_SEASON.apply(); render(); break; }
      case 'resetTrain': PA.wipeTraining(p); render(); break;
      case 'wipe': if (!ui.wipeArm) { ui.wipeArm = true; render(); } else { ui.wipeArm = false; PA.wipeAll(); if (window.PA_STORE) window.PA_STORE.clearAll(); ui.welcomed = false; ui.onb = { step: 1 }; try { sessionStorage.removeItem('pa2w'); } catch (x) {} go('home'); render(); } break;
    }
  });
  function rerenderRange() { if (ui.sheet === 'range') renderSheet(); else { var el = $('#rangeFull'); if (el) el.innerHTML = rangeBody(true); } }
  function globColors() { var c = {}; PA.POS.slice(0, 8).forEach(function (p, i) { c[p] = GLOBAL_COLORS[i]; }); c.BB = ['#3a3a42', '#fff']; return c; }
  function globHead(h) { var i = PA.firstOpenPos(RS.profile)[h], col = i < 0 ? ['#2a2a30', '#aaa'] : GLOBAL_COLORS[i]; return '<span class="pchip big" style="background:' + col[0] + ';color:' + col[1] + '">' + (h === 'TT' ? '10-10' : h.replace(/T/g, '10')) + '</span> <span class="small muted">' + (i < 0 ? 'jamais ouverte' : 'ouverte à partir de ' + PA.POS[i]) + '</span>'; }
  // la suite d'une ouverture à 40 BB et plus si on te relance (les couleurs de la grille « Ouvrir »)
  function plan3Txt(s, a, h) {
    if (!s || s.type !== 'open' || a !== 'raise' || PA.depthKey(s.bb) !== 'deep' || s.bubble) return '';
    var sc = ['UTG', 'UTG+1', 'MP'].indexOf(s.pos) >= 0 ? 'early' : (s.pos === 'BTN' ? 'ip' : (s.pos === 'SB' ? 'bvb' : 'oop')), v = PA.chart(RS.profile, { type: 'vs3bet', scen: sc, bb: 100 })[h];
    var k = v === 'fourbet' || v === 'allin' ? ['#c62828', '#ffffff', 'Si on te relance : 4-bet ou tapis'] : (v === 'call' ? ['#63e083', '#06280f', 'Si on te relance : payer'] : ['#a9d2f7', '#0a2340', 'Si on te relance : se coucher']);
    return '<div style="margin:0 0 12px"><span class="pill" style="font-size:17px;background:' + k[0] + ';color:' + k[1] + '">' + k[2] + '</span></div>';
  }
  function zoomCell(h) {
    if (RS.tab === 'glob' && window.PA_PLAN) {
      var dz = document.createElement('div'); dz.className = 'zoom';
      dz.innerHTML = '<div style="max-width:520px;margin:0 12px;text-align:left;max-height:86vh;overflow:auto"><div style="text-align:center">' + globHead(h) + '</div><div class="small muted" style="text-align:center;margin:6px 0 10px">Profil ' + PA.PROFILES[RS.profile].short + ' · tapis ' + (window.PA_PLAN.state.stack === 25 ? '20-40' : window.PA_PLAN.state.stack) + ' BB</div>' + window.PA_PLAN.handSummary(h, RS.profile, null, globColors()) + '<div style="text-align:center"><button class="btn" style="margin-top:14px">Fermer</button></div></div>';
      dz.addEventListener('click', function () { dz.remove(); }); document.body.appendChild(dz); return;
    }
    var s = rsSit(), a = RS.tab === 'glob' ? null : PA.chart(RS.profile, s)[h];
    var div = document.createElement('div'); div.className = 'zoom';
    div.innerHTML = '<div><div class="disp" style="font-size:64px">' + h + '</div>' + (a ? '<div style="margin:12px 0"><span class="pill" style="font-size:22px;background:' + CSSVAR[actColor(a, s.type)] + '">' + actName(a, s) + '</span></div>' : '') + plan3Txt(s, a, h) + '<div class="muted">Bat une main au hasard ' + Math.round(PA.D.eq[h] * 100) + ' % du temps</div><button class="btn" style="margin-top:16px">Fermer</button></div>';
    div.addEventListener('click', function () { div.remove(); });
    document.body.appendChild(div);
  }
  function editCell(h) {
    var p = PA.player(), s = rsSit(), key = PA.sitKey(s);
    propTake(p, propKeys(s), h, false);
    var cycle = s.type === 'open' ? (PA.depthKey(s.bb) === 'push' ? ['fold', 'allin'] : ['fold', 'raise']) : (s.type === 'vs3bet' ? ['fold', 'call', 'fourbet'] : (s.type === 'callshove' ? ['fold', 'call'] : ['fold', 'call', 'raise']));
    var cur = PA.chart('perso', s)[h], nx = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
    if (s.type === 'open' && PA.depthKey(s.bb) === 'deep' && !s.bubble) {
      // ouverture à 40 BB et plus : gris → bleu (ouvrir, se coucher si relance) → vert (payer) → rouge (4-bet ou tapis) → gris
      var sc = ['UTG', 'UTG+1', 'MP'].indexOf(s.pos) >= 0 ? 'early' : (s.pos === 'BTN' ? 'ip' : (s.pos === 'SB' ? 'bvb' : 'oop')), s3 = { type: 'vs3bet', scen: sc, bb: 100 }, k3 = PA.sitKey(s3);
      var v = PA.chart('perso', s3)[h], st = cur !== 'raise' ? 0 : (v === 'call' ? 2 : (v === 'fourbet' || v === 'allin' ? 3 : 1)), n2 = RS.brush ? ['gris', 'bleu', 'vert', 'rouge'].indexOf(RS.brush) : (st + 1) % 4;
      p.perso[key] = p.perso[key] || {}; p.perso[key][h] = n2 === 0 ? 'fold' : 'raise';
      if (n2 > 0) { p.perso[k3] = p.perso[k3] || {}; p.perso[k3][h] = ['', 'fold', 'call', 'fourbet'][n2]; }
      PA.save(); rerenderRange(); return;
    }
    p.perso[key] = p.perso[key] || {}; p.perso[key][h] = nx; PA.save(); rerenderRange();
  }
  window.addEventListener('hashchange', function () { ui.sheet = null; ui.rwShown = false; ui.rwHere = false; renderSheet(); render(); });
  // date de naissance : les barres s'ajoutent toutes seules (JJ/MM/AAAA)
  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'ag') return;
    var d = e.target.value.replace(/\D/g, '').slice(0, 8), out = d.slice(0, 2);
    if (d.length > 2) out += '/' + d.slice(2, 4);
    if (d.length > 4) out += '/' + d.slice(4);
    if (e.inputType && e.inputType.indexOf('delete') === 0 && /\/$/.test(e.target.value)) out = e.target.value;
    e.target.value = out;
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ui.sheet) { ui.sheet = null; renderSheet(); } });
  (function () {
    var tip = null, cur = null;
    function hide() { if (tip) { tip.remove(); tip = null; } cur = null; }
    document.addEventListener('mouseover', function (e) {
      if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches || RS.tab !== 'glob' || !window.PA_PLAN) return;
      var b = e.target.closest ? e.target.closest('.glob-wrap .rg button') : null;
      if (!b) { hide(); return; }
      var h = b.getAttribute('data-v'); if (h === cur) return; hide(); cur = h;
      tip = document.createElement('div'); tip.className = 'hs-tip';
      tip.innerHTML = globHead(h) + ' <span class="small muted">· ' + PA.PROFILES[RS.profile].short + ' · ' + (window.PA_PLAN.state.stack === 25 ? '20-40' : window.PA_PLAN.state.stack) + ' BB</span>' + window.PA_PLAN.handSummary(h, RS.profile, null, globColors());
      document.body.appendChild(tip);
      var r = b.getBoundingClientRect(), w = tip.offsetWidth, hh = tip.offsetHeight;
      var x = r.right + 10; if (x + w > window.innerWidth - 8) x = Math.max(8, r.left - w - 10);
      var y = Math.min(Math.max(8, r.top - 20), window.innerHeight - hh - 8);
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    });
    document.addEventListener('scroll', hide, true);
  })();
  window.PA_UI_openRange = function (ctx) { openRange(ctx); };
  window.PA_UI = { onStorage: function () { if (window.PA_RANGEWIN) render(); else rerenderRange(); }, version: VERSION, render: render, shell: shell, yo: yo, esc: esc, actName: actName, describeSit: describeSit, handText: handText, IC: IC, explain: explain };
  render();
})();
