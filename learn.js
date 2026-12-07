/* Poker Academy v2.0 — Apprendre : leçons, quiz, podcasts, examens */
(function () {
  'use strict';
  var PA = window.PA, LS = window.PA_LESSONS;
  function U() { return window.PA_UI; }
  function prog(p) { p.lessons = p.lessons || {}; return p.lessons; }
  function embed() { try { return window.self !== window.top; } catch (e) { return true; } }

  /* ---------- Liste des leçons ---------- */
  function listView() {
    var ui = U(), p = PA.player(), pr = prog(p);
    var ready = LS.CHAPTERS.filter(function (c) { return c.ready; }).length, done = Object.keys(pr).filter(function (k) { return pr[k].done; }).length;
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="apprendre">‹ Apprendre</button><h1>Le cours</h1>' +
      '<div class="shortcuts"><a href="#podcasts">🎧<span>Podcasts</span></a><a href="#examens">📝<span>Examens</span></a><a href="#cours">📄<span>Le PDF</span></a></div>' +
      ui.yo('Lis les chapitres dans l’ordre, de 1 à ' + LS.CHAPTERS.length + '. Les chapitres marqués « ↳ Pour aller plus loin » approfondissent celui juste au-dessus : garde-les pour après. ' + (ready === LS.CHAPTERS.length ? 'Les ' + ready + ' chapitres du cours sont en leçons, avec quiz et version à écouter.' : 'Le nouveau cours compte ' + LS.CHAPTERS.length + ' chapitres. ' + ready + ' sont déjà en leçons ; les autres s’ouvrent dans le PDF actuel, à la bonne page.') + ' Leçons acquises : ' + done + ' sur ' + ready + '.') +
      (window.PA_SITINDEX ? window.PA_SITINDEX.view() : '') + LS.PARTS.map(function (part) {
        return '<div class="card stack"><h3>Partie ' + part.id + ' · ' + part.title + '</h3>' + LS.CHAPTERS.filter(function (c) { return c.part === part.id; }).map(function (c) {
          var st = pr[c.n], badge = c.ready ? (st && st.done ? '<span class="chip" style="border-color:#2f9e44;color:#4fe08f">Acquise</span>' : (st ? '<span class="chip">Quiz ' + st.best + ' %</span>' : '<span class="chip" style="border-color:#555;color:#c9c9cf">' + c.minutes + ' min</span>')) : '<span class="small muted">PDF p. ' + c.page + '</span>';
          return c.ready ? '<a class="row lc-row' + (c.deep ? ' lc-deep' : '') + '" href="#lecon-' + c.n + '" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>' + (c.deep ? '<span class="lc-tag">↳ Pour aller plus loin' + (LS.get(c.deep) && LS.get(c.deep).part !== c.part ? ' (complète le chapitre ' + c.deep + ')' : '') + '</span>' : '') + '<b class="lc-step">' + c.step + '.</b> ' + c.title + '</span>' + badge + '</a>'
            : '<a class="row" ' + (embed() ? '' : 'href="cours/poker-academy-cours.pdf#page=' + c.page + '" target="_blank" rel="noopener"') + ' style="justify-content:space-between;text-decoration:none;color:#c9c9cf;padding:8px 0;border-bottom:1px solid var(--line)"><span>' + c.n + '. ' + c.title + '</span>' + badge + '</a>';
        }).join('') + '</div>';
      }).join('') + '<div class="card stack"><h3>Annexes · à garder sous la main</h3>' +
      '<a class="row" href="#memo" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche mémo</span><span class="chip">1 page</span></a>' +
      (embed() ? '' : '<a class="row" href="fiches/Fiche-ouvertures-et-tailles-de-mise.pdf" target="_blank" rel="noopener" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche ouvertures et tailles de mise</span><span class="chip">PDF · 2 p.</span></a>' + '<a class="row" href="fiches/Fiche-defense-grosse-blinde.pdf" target="_blank" rel="noopener" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche défendre ma grosse blinde (le plan)</span><span class="chip">PDF · 2 p.</span></a><a class="row" href="fiches/Fiche-defense-bouton.pdf" target="_blank" rel="noopener" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche défendre au bouton (le plan)</span><span class="chip">PDF · 2 p.</span></a><a class="row" href="fiches/Fiche-petite-blinde.pdf" target="_blank" rel="noopener" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche petite blinde (le plan)</span><span class="chip">PDF · 2 p.</span></a><a class="row" href="fiches/Fiche-apres-le-flop.pdf" target="_blank" rel="noopener" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche après le flop (le plan, les chiffres)</span><span class="chip">PDF · 2 p.</span></a><a class="row" href="fiches/Fiche-fin-de-tournoi.pdf" target="_blank" rel="noopener" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche fin de tournoi (tapis, bulle, table finale)</span><span class="chip">PDF · 2 p.</span></a><a class="row" href="fiches/Fiche-bankroll.pdf" target="_blank" rel="noopener" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche bankroll (buy-ins, monter, redescendre)</span><span class="chip">PDF · 2 p.</span></a><a class="row" href="fiches/Fiche-defense-et-reponse-au-3-bet.pdf" target="_blank" rel="noopener" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span>Fiche défense et réponse au 3-bet</span><span class="chip">PDF · 4 p.</span></a>') +
      '<a class="row" href="#lexique" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0"><span>Lexique</span><span class="chip">' + (window.PA_LEX ? window.PA_LEX.TERMS.length : '') + ' termes</span></a></div>' + (embed() ? '<p class="muted small">Le PDF n’est pas inclus dans cette version de test en ligne : il est dans l’appli installée.</p>' : '') + '</div>';
    return ui.shell('apprendre', body);
  }

  /* ---------- Une leçon ---------- */
  var QZ = null; // quiz en cours {n, i, score, answered}
  // ordre des réponses mélangé à chaque quiz ou examen (la bonne réponse ne tombe plus toujours au même endroit)
  var ORD = new Map();
  function ord(q) { if (!ORD.has(q)) { var a = q.o.map(function (x, k) { return k; }); for (var j = a.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[r]; a[r] = t; } ORD.set(q, a); } return ORD.get(q); }
  function lessonView(n) {
    var ui = U(), c = LS.get(n); if (!c || !c.ready) { location.hash = '#lecons'; return ''; }
    var p = PA.player(), st = prog(p)[n], seen = {};
    function lx(t) { return window.PA_LEX ? window.PA_LEX.link(t, seen) : t; }
    var h = '<div class="stack"><button class="back" data-act="nav" data-v="lecons">‹ Leçons</button>' +
      '<div class="small muted">Chapitre ' + c.n + ' sur ' + LS.CHAPTERS.length + ' · partie ' + c.part + ' · ' + c.minutes + ' min</div><h1>' + c.title + '</h1>' +
      (c.deep ? '<div class="card small" style="border-color:#4da3ff">↳ Pour aller plus loin : ce chapitre approfondit le <a href="#lecon-' + c.deep + '" style="color:#ffd23f">chapitre ' + c.deep + ' (' + LS.get(c.deep).title + ')</a>. Lis-le d’abord.</div>' : '') +
      '<div class="row"><button class="btn gold" data-lact="listen" data-v="' + n + '">' + (POD.n === n && POD.playing ? 'Pause' : 'Écouter la leçon') + '</button>' + (c.range ? '<button class="btn" data-lact="range" data-v="' + n + '">Voir dans ma range</button>' : '') + (c.sit ? '<button class="btn" data-act="startSit" data-v="' + c.sit + '">S’entraîner sur ce point</button>' : '') + (c.link ? '<a class="btn" href="' + c.link.href + '">' + c.link.label + '</a>' : '') + (c.links ? c.links.map(function (k) { return '<a class="btn" href="' + k.href + '">' + k.label + '</a>'; }).join('') : '') + '</div>' +
      (POD.n === n ? podControls() : '') +
      (c.v2 ? '<div class="lx-key"><span>L’essentiel</span>' + c.key.map(function (k) { return '<p>' + lx(k) + '</p>'; }).join('') + '</div>' + (c.plan ? '<div class="lx-plan">' + c.sections.map(function (s, i) { return '<a href="#lx-' + c.n + '-' + i + '" data-lact="lxgo" data-v="lx-' + c.n + '-' + i + '"><b>' + (i + 1) + '</b>' + s.h + '</a>'; }).join('') + '</div>' : '')
        : '<div class="card stack" style="border-color:#ffd23f"><b style="color:#ffd23f">L’idée clé</b>' + c.key.map(function (k) { return '<p>' + lx(k) + '</p>'; }).join('') + '</div>') +
      c.sections.map(function (s, i) { return c.v2 ? secV2(s, lx, 'lx-' + c.n + '-' + i, i + 1) : '<div class="stack" style="gap:8px"><h3>' + s.h + '</h3>' + paras(s, lx) + '</div>'; }).join('') +
      '<div class="card fb-err stack"><b>L’erreur fréquente</b><p>' + lx(c.mistake) + '</p></div>' +
      '<div class="card stack"><b>À retenir</b>' + c.retain.map(function (r) { return '<div>• ' + lx(r) + '</div>'; }).join('') + '</div>' +
      '<div class="small muted">Les mots soulignés en pointillés s’ouvrent d’un appui. Tous les termes sont dans le <a href="#lexique" style="color:#ffd23f">lexique</a>.</div>' +
      quizHtml(c, st) + nextHtml(c) + '</div>';
    return ui.shell('apprendre', h);
  }
  // la suite du parcours : étape suivante, approfondissements de ce chapitre
  function nextHtml(c) {
    var nx = LS.CHAPTERS[c.step], pv = LS.CHAPTERS[c.step - 2], kids = LS.CHAPTERS.filter(function (x) { return x.deep === c.n; });
    var lk = function (x, lbl) { return '<a class="row" href="#lecon-' + x.n + '" style="justify-content:space-between;text-decoration:none;color:#fff;padding:8px 0;border-bottom:1px solid var(--line)"><span><span class="small muted">' + lbl + '</span><br><b>' + x.step + '.</b> ' + x.title+ '</span><span style="color:var(--gold)">›</span></a>'; };
    return '<div class="card stack"><b>La suite du parcours</b>' + (nx ? lk(nx, nx.deep === c.n ? 'Étape suivante : pour aller plus loin sur ce chapitre' : 'Étape suivante') : '<div class="small muted">C’est la dernière étape du cours.</div>') +
      kids.filter(function (x) { return x !== nx; }).map(function (x) { return lk(x, 'Pour aller plus loin'); }).join('') + (pv ? lk(pv, 'Étape précédente') : '') + '</div>';
  }
  function quizHtml(c, st) {
    if (!QZ || QZ.n !== c.n) return '<div class="card stack"><b>Mini-quiz (' + c.quiz.length + ' questions)</b><p class="muted">Réussis au moins 80 % pour marquer la leçon comme acquise.' + (st ? ' Meilleur score : ' + st.best + ' %.' : '') + '</p><button class="btn gold block" data-lact="quiz" data-v="' + c.n + '">Commencer le quiz</button></div>';
    if (QZ.i >= c.quiz.length) {
      var pct = Math.round(QZ.score / c.quiz.length * 100);
      return '<div class="card stack ' + (pct >= 80 ? 'fb-ok' : 'fb-style') + '">' + U().yo('<b>' + QZ.score + ' / ' + c.quiz.length + ' (' + pct + ' %).</b> ' + (pct >= 80 ? 'Leçon acquise, bravo.' : 'Pas encore : relis les points où tu t’es trompé et retente le quiz.')) + '<button class="btn" data-lact="quiz" data-v="' + c.n + '">Refaire le quiz</button></div>';
    }
    var q = c.quiz[QZ.i];
    var out = '<div class="card stack"><div class="small muted">Question ' + (QZ.i + 1) + ' / ' + c.quiz.length + '</div><b>' + q.q + '</b><div class="stack" style="gap:8px">';
    ord(q).forEach(function (k) {
      var o = q.o[k], cls = 'btn block', st2 = '';
      if (QZ.answered !== null) { if (k === q.a) st2 = 'background:#2f9e44;border-color:#2f9e44;color:#fff'; else if (k === QZ.answered) st2 = 'background:#e03131;border-color:#e03131;color:#fff'; }
      out += '<button class="' + cls + '" style="justify-content:flex-start;text-align:left;' + st2 + '" data-lact="ans" data-v="' + k + '"' + (QZ.answered !== null ? ' disabled' : '') + '>' + o + '</button>';
    });
    out += '</div>';
    if (QZ.answered !== null) out += U().yo((QZ.answered === q.a ? '<b>Exact.</b> ' : '<b>Pas tout à fait.</b> ') + q.why) + '<button class="btn gold block" data-lact="qnext">' + (QZ.i + 1 >= c.quiz.length ? 'Voir le résultat' : 'Question suivante') + '</button>';
    return out + '</div>';
  }

  /* ---------- Podcast (voix du téléphone ou du PC) ---------- */
  var POD = { n: null, lines: [], i: 0, playing: false, rate: 1 };
  var RANK = { A: 'as', K: 'roi', Q: 'dame', J: 'valet', T: 'dix', '9': 'neuf', '8': 'huit', '7': 'sept', '6': 'six', '5': 'cinq', '4': 'quatre', '3': 'trois', '2': 'deux' };
  var SUITN = { '♠': 'de pique', '♥': 'de cœur', '♦': 'de carreau', '♣': 'de trèfle' };
  function speakable(t) {
    return t.replace(/<[^>]+>/g, '')
      .replace(/([AKQJT2-9])([♠♥♦♣])/g, function (m, r, s) { return RANK[r] + ' ' + SUITN[s] + ' '; })
      .replace(/\bBB\b/g, 'grosses blindes').replace(/\bSB\b/g, 'petite blinde').replace(/\bUTG\b/g, 'U T G').replace(/\bCO\b/g, 'cut-off')
      .replace(/c-bet/g, 'ci-bette').replace(/3-bet/g, 'trois-bette').replace(/4-bet/g, 'quatre-bette').replace(/\bSPR\b/g, 'S P R').replace(/\bICM\b/g, 'I C M')
      .replace(/(\d) ?%/g, '$1 pour cent').replace(/ ÷ /g, ' divisé par ').replace(/ × /g, ' fois ').replace(/≈/g, 'environ');
  }
  function script(c) {
    if (c.podcast) return c.podcast;
    var L = [['J', 'Salut Yo ! Aujourd’hui, on parle de quoi ?'], ['Y', 'Salut ! Chapitre ' + c.n + ' : ' + c.title + '. L’idée clé : ' + c.key.join(' ')]];
    c.sections.forEach(function (s) { L.push(['J', s.ask]); [].concat(s.lead ? [s.lead] : [], s.p || [], s.after || [], s.retain ? [s.retain] : []).forEach(function (x) { L.push(['Y', String(x).replace(/<[^>]+>/g, '')]); }); });
    L.push(['J', 'Et l’erreur à éviter ?']); L.push(['Y', c.mistake]);
    L.push(['J', 'On résume ?']); L.push(['Y', c.retain.join(' ') + ' À toi de jouer : fais le quiz de la leçon, et on se retrouve à la table.']);
    return L;
  }
  function voices() {
    var vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    var fr = vs.filter(function (v) { return /^fr/i.test(v.lang); });
    return { yo: fr[0] || null, j: fr[1] || fr[0] || null };
  }
  function speakNext() {
    if (!POD.playing) return;
    if (POD.i >= POD.lines.length) { POD.playing = false; POD.i = 0; savePos(); finished(POD.n); return; }
    var line = POD.lines[POD.i];
    if (line[0] === 'P') { refreshPod(); setTimeout(function () { if (!POD.playing) return; POD.i++; savePos(); refreshPod(); speakNext(); }, line[1] * 1000); return; }
    var u = new SpeechSynthesisUtterance(speakable(line[1])), v = voices();
    u.lang = 'fr-FR'; u.rate = POD.rate; u.voice = line[0] === 'Y' ? v.yo : v.j; u.pitch = line[0] === 'Y' ? 0.9 : 1.15;
    u.onend = function () { if (!POD.playing) return; POD.i++; savePos(); refreshPod(); speakNext(); };
    u.onerror = function () { POD.playing = false; refreshPod(); };
    speechSynthesis.speak(u); refreshPod();
  }
  function savePos() { var p = PA.player(); if (!p) return; p.podPos = p.podPos || {}; p.podPos[POD.n] = POD.i; PA.save(); }
  function podControls() {
    var line = POD.lines[POD.i] || ['Y', ''];
    var info = POD.audio && AU ? ' · ' + mmss(AU.currentTime) + ' / ' + mmss((window.PA_AUDIO[POD.n] || {}).d || AU.duration || 0) : ' · réplique ' + Math.min(POD.i + 1, POD.lines.length) + ' / ' + POD.lines.length;
    var c = LS.get(POD.n) || { n: '', title: '' }, ch = chainOn();
    return '<div class="card stack" id="podbox" style="border-color:#ffd23f"><div class="row" style="justify-content:space-between;gap:8px"><a href="#lecon-' + c.n + '" style="color:#ffd23f;text-decoration:none"><b>' + c.n + '. ' + c.title + '</b></a><span class="small muted">' + (POD.playing ? 'Lecture' : 'En pause') + info + '</span></div>' +
      '<div class="seg"><button data-lact="podprev"' + (prevEp(POD.n) ? '' : ' disabled') + '>‹ Épisode précédent</button><button class="on" data-lact="podtoggle">' + (POD.playing ? 'Pause' : 'Lecture') + '</button><button data-lact="podnext"' + (nextEp(POD.n) ? '' : ' disabled') + '>Épisode suivant ›</button></div>' +
      '<div>' + (line[0] === 'P' ? '<i>Pause : réfléchis…</i>' : '<b style="color:#ffd23f">' + (line[0] === 'Y' ? 'Yo' : 'Le joueur') + ' :</b> ' + line[1]) + '</div>' +
      '<div class="seg">' + [1, 1.25, 1.5].map(function (r) { return '<button class="' + (POD.rate === r ? 'on' : '') + '" data-lact="rate" data-v="' + r + '">' + String(r).replace('.', ',') + '×</button>'; }).join('') + '<button data-lact="back10">Réplique précédente</button><button data-lact="stop">Arrêter</button></div>' + '<div class="small muted">' + (ch ? 'Enchaînement automatique activé : l’épisode suivant démarre tout seul.' : 'Enchaînement automatique désactivé.') + '</div></div>';
  }
  function mmss(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function refreshPod() { var b = document.getElementById('podbox'); if (b) b.outerHTML = podControls(); var m = document.getElementById('podmini'); if (m) m.outerHTML = mini(); }
  /* ---------- Podcasts enregistrés (voix neuronales) ---------- */
  function hasAudio(n) { return !!(window.PA_AUDIO && window.PA_AUDIO[n]); }
  var AU = null, lastSave = 0;
  /* ---------- Écoute à la suite ---------- */
  function eps() { return LS.CHAPTERS.filter(function (c) { return c.ready; }).map(function (c) { return c.n; }); }
  function nextEp(n) { var l = eps(), i = l.indexOf(n); return i >= 0 && i < l.length - 1 ? l[i + 1] : null; }
  function prevEp(n) { var l = eps(), i = l.indexOf(n); return i > 0 ? l[i - 1] : null; }
  function chainOn() { var p = PA.player(); return !p || p.podChain !== false; }
  function firstToHear() {
    var p = PA.player() || {}, l = eps(), done = p.podDone || {}, sec = p.podSec || {};
    for (var i = 0; i < l.length; i++) if (sec[l[i]] > 2) return l[i];
    for (var j = 0; j < l.length; j++) if (!done[l[j]]) return l[j];
    return l[0];
  }
  function finished(n) {
    var p = PA.player(); if (p) { p.podDone = p.podDone || {}; p.podDone[n] = Date.now(); PA.save(); }
    var nx = nextEp(n);
    if (chainOn() && nx) { startEp(nx, true); return; } // tout de suite : un délai bloquerait la suite écran verrouillé
    POD.n = null; POD.audio = false; msState(); U().render();
  }
  function startEp(n, fromStart) {
    var p = PA.player();
    if (fromStart && p) { if (p.podSec) p.podSec[n] = 0; if (p.podPos) p.podPos[n] = 0; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    POD.n = null; POD.playing = false; listen(n);
  }
  function togglePod() { if (POD.n === null) return; listen(POD.n); }
  function mini() {
    if (POD.n === null || /^#(lecon-|podcasts)/.test(location.hash)) return '<div id="podmini" hidden></div>';
    var c = LS.get(POD.n) || { title: '' };
    return '<div id="podmini" class="podmini"><a href="#podcasts" class="pm-t"><span class="small muted">Podcast ' + POD.n + (POD.playing ? '' : ' · en pause') + '</span><b>' + c.title + '</b></a><button data-lact="podtoggle" aria-label="' + (POD.playing ? 'Pause' : 'Lecture') + '">' + (POD.playing ? '❚❚' : '▶') + '</button><button data-lact="podnext" aria-label="Épisode suivant"' + (nextEp(POD.n) ? '' : ' disabled') + '>⏭</button></div>';
  }
  /* commandes de l’écran verrouillé et des casques */
  function msMeta() {
    var ms = navigator.mediaSession; if (!ms || POD.n === null) return;
    try {
      var c = LS.get(POD.n);
      ms.metadata = new MediaMetadata({ title: POD.n + '. ' + c.title, artist: 'Yo · Poker Academy', album: 'Podcasts du cours', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
      ms.setActionHandler('play', function () { if (!POD.playing) togglePod(); });
      ms.setActionHandler('pause', function () { if (POD.playing) togglePod(); });
      ms.setActionHandler('nexttrack', function () { var nx = nextEp(POD.n); if (nx) startEp(nx, true); });
      ms.setActionHandler('previoustrack', function () { var pv = prevEp(POD.n); if (pv) startEp(pv, true); });
    } catch (e) {}
    msState();
  }
  function msState() { try { if (navigator.mediaSession) navigator.mediaSession.playbackState = POD.n === null ? 'none' : POD.playing ? 'playing' : 'paused'; } catch (e) {} }
  function audioEl() {
    if (AU) return AU;
    AU = new Audio(); AU.preload = 'auto';
    AU.addEventListener('timeupdate', function () {
      var m = (window.PA_AUDIO[POD.n] || {}).m || [], t = AU.currentTime, i = 0;
      for (var k = 0; k < m.length; k++) if (m[k] <= t + 0.05) i = k;
      if (i !== POD.i) { POD.i = i; refreshPod(); }
      if (Date.now() - lastSave > 4000) { lastSave = Date.now(); saveSec(); }
    });
    AU.addEventListener('ended', function () { POD.playing = false; POD.i = 0; var p = PA.player(); if (p && p.podSec) { p.podSec[POD.n] = 0; PA.save(); } finished(POD.n); });
    AU.addEventListener('play', function () { msState(); });
    AU.addEventListener('pause', function () { msState(); });
    AU.addEventListener('error', function () { if (POD.audio) { POD.audio = false; POD.playing = false; alertBox('Le fichier audio de cet épisode est introuvable : je passe à la voix de l’appareil.'); U().render(); } });
    return AU;
  }
  function saveSec() { var p = PA.player(); if (!p || !AU || POD.n === null) return; p.podSec = p.podSec || {}; p.podSec[POD.n] = Math.floor(AU.currentTime); p.podPos = p.podPos || {}; p.podPos[POD.n] = POD.i; PA.save(); }
  function seekLine(i) { var m = window.PA_AUDIO[POD.n].m; i = Math.max(0, Math.min(m.length - 1, i)); POD.i = i; audioEl().currentTime = m[i]; refreshPod(); }
  function listenAudio(n) {
    var a = audioEl(), c = LS.get(n);
    if (POD.n === n && POD.audio) {
      if (POD.playing) { a.pause(); POD.playing = false; saveSec(); }
      else { a.playbackRate = POD.rate; a.play().catch(function () {}); POD.playing = true; }
      U().render(); return;
    }
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (AU) AU.pause();
    var p = PA.player(), start = (p.podSec && p.podSec[n]) || 0;
    POD = { n: n, lines: script(c), i: 0, playing: true, rate: POD.rate || 1, audio: true };
    var rel = window.PA.audioFile(n); a.src = window.PA_PACK ? window.PA_PACK.url(rel) : rel;
    a.addEventListener('loadedmetadata', function once() { a.removeEventListener('loadedmetadata', once); if (start > 2 && start < a.duration - 5) a.currentTime = start; a.playbackRate = POD.rate; }, false);
    a.playbackRate = POD.rate; a.play().catch(function () {});
    msMeta(); U().render();
  }
  function listen(n) {
    if (hasAudio(n)) { listenAudio(n); return; }
    if (!window.speechSynthesis) { alertBox('La lecture à voix haute n’est pas disponible sur cet appareil.'); return; }
    var c = LS.get(n);
    if (POD.n === n && POD.playing) { POD.playing = false; speechSynthesis.cancel(); U().render(); return; }
    if (POD.n !== n) { speechSynthesis.cancel(); if (AU) AU.pause(); var p = PA.player(); POD = { n: n, lines: script(c), i: (p.podPos && p.podPos[n]) || 0, playing: false, rate: POD.rate || 1 }; }
    POD.playing = true; msMeta(); U().render(); speakNext();
  }
  function alertBox(t) { var d = document.createElement('div'); d.className = 'zoom'; d.innerHTML = '<div>' + t + '<br><button class="btn" style="margin-top:12px">OK</button></div>'; d.onclick = function () { d.remove(); }; document.body.appendChild(d); }

  function suiteCard(p) {
    var l = eps(), nd = l.filter(function (n) { return p.podDone && p.podDone[n]; }).length, f = firstToHear(), fc = LS.get(f), ch = chainOn();
    var tot = Math.round(l.reduce(function (a, n) { return a + (hasAudio(n) ? window.PA_AUDIO[n].d : LS.get(n).minutes * 60); }, 0) / 3600 * 10) / 10;
    return (POD.n !== null ? podControls() : '') + '<div class="card stack"><b>Écouter tout le cours à la suite</b><div class="small muted">' + l.length + ' épisodes dans l’ordre du cours, environ ' + String(tot).replace('.', ',') + ' h. ' + nd + ' déjà écouté' + (nd > 1 ? 's' : '') + '. Quand un épisode se termine, le suivant démarre tout seul, même si tu changes d’écran.</div>' +
      (POD.n === null ? '<button class="btn gold block" data-lact="podsuite">' + ((p.podSec && p.podSec[f] > 2) || nd ? 'Reprendre : ' : 'Commencer : ') + f + '. ' + fc.title + '</button>' : '') +
      '<div class="row" style="justify-content:space-between;gap:8px"><span>Enchaîner les épisodes automatiquement</span><div class="seg"><button class="' + (ch ? 'on' : '') + '" data-lact="podchain" data-v="1">Oui</button><button class="' + (ch ? '' : 'on') + '" data-lact="podchain" data-v="0">Non</button></div></div>' +
      (nd ? '<button class="btn block" data-lact="podreset">Repartir du chapitre 1</button>' : '') + '</div>';
  }
  function podcastsView() {
    var ui = U(), p = PA.player();
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="apprendre">‹ Apprendre</button><h1>Podcasts</h1>' + ui.yo(window.PA_AUDIO ? 'Chaque leçon existe en version à écouter : je t’explique, le joueur pose les questions et répond aux quiz. Les épisodes sont enregistrés dans l’appli : ils marchent sans internet, et tu reprends là où tu t’étais arrêté.' : 'Chaque leçon existe en version à écouter : je t’explique, le joueur pose les questions. Dans cette version de test, la lecture utilise la voix de ton appareil ; l’appli installée a les épisodes enregistrés.') + suiteCard(p) +
      LS.CHAPTERS.filter(function (c) { return c.ready; }).map(function (c) { var pos = p.podPos && p.podPos[c.n]; var sec = p.podSec && p.podSec[c.n]; var mins = hasAudio(c.n) ? Math.round(window.PA_AUDIO[c.n].d / 60) : c.podcast ? Math.round(c.podcast.reduce(function (a, l) { return a + (l[0] === 'P' ? l[1] / 60 : l[1].split(/\s+/).length / 150); }, 0)) : c.minutes; return '<div class="card row" style="justify-content:space-between"><div><b>' + c.n + '. ' + c.title + '</b><div class="small muted">' + mins + ' min' + (hasAudio(c.n) ? (sec ? ' · reprise à ' + mmss(sec) : '') : (pos ? ' · reprise à la réplique ' + (pos + 1) : '')) + (p.podDone && p.podDone[c.n] ? ' · <span style="color:#4fe08f">écouté</span>' : '') + '</div></div><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn' + (POD.n === c.n ? ' gold' : '') + '" data-lact="podfrom" data-v="' + c.n + '" aria-label="Écouter à partir de cet épisode">' + (POD.n === c.n && POD.playing ? '❚❚' : '▶') + '</button><a class="btn" href="#lecon-' + c.n + '">Ouvrir</a></div></div>'; }).join('') + '</div>';
    return ui.shell('apprendre', body);
  }

  /* ---------- Examens ---------- */
  var EX = null;
  function examsView() {
    var ui = U();
    if (EX && EX.qs) return examRun();
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="apprendre">‹ Apprendre</button><h1>Examens</h1>' + ui.yo('Un examen mélange les questions des leçons d’une partie. Il s’enrichit à chaque nouvelle leçon.') +
      badgesRow() + '<div class="grid4">' + LS.PARTS.map(function (pt) { var n = pool(pt.id).length, b = best(pt.id); return n ? '<button class="tile" data-lact="exam" data-v="' + pt.id + '"><b>' + (b >= 80 ? '🏅 ' : '') + 'Partie ' + pt.id + '</b><span>' + pt.title + ' · 15 questions parmi ' + n + (b ? ' · meilleur score ' + b + ' %' : '') + '</span></button>' : ''; }).join('') +
      '<button class="tile" data-lact="exam" data-v="all"><b>' + (best('all') >= 80 ? '🏅 ' : '') + 'Examen général</b><span>15 questions de tout le cours' + (best('all') ? ' · meilleur score ' + best('all') + ' %' : '') + '</span></button></div></div>';
    return ui.shell('apprendre', body);
  }
  function best(part) { var e = (window.PA.player().exams || {})[part]; return e ? e.best : 0; }
  function badgesRow() {
    var L = LS.PARTS.filter(function (pt) { return pool(pt.id).length; }), got = L.filter(function (pt) { return best(pt.id) >= 80; }).length + (best('all') >= 80 ? 1 : 0), tot = L.length + 1;
    return '<div class="card stack"><b>Tes badges : ' + got + ' / ' + tot + '</b><div style="font-size:1.6em;letter-spacing:.15em">' + L.map(function (pt) { return best(pt.id) >= 80 ? '🏅' : '<span style="opacity:.25">🏅</span>'; }).join('') + (best('all') >= 80 ? '🏆' : '<span style="opacity:.25">🏆</span>') + '</div><div class="small muted">Un badge par partie réussie à 80 % ou plus, le trophée pour l’examen général.</div></div>';
  }
  function pool(part) { var out = []; LS.CHAPTERS.forEach(function (c) { if (c.ready && (part === 'all' || c.part === part)) c.quiz.forEach(function (q) { out.push({ q: q, c: c }); }); }); return out; }
  function examRun() {
    var ui = U();
    if (EX.i >= EX.qs.length) {
      var pct = Math.round(EX.score / EX.qs.length * 100);
      // meilleur score par partie, et badge à 80 % et plus (enregistré une seule fois par examen)
      if (!EX.saved) { EX.saved = true; var pp = window.PA.player(); pp.exams = pp.exams || {}; var prev = pp.exams[EX.part] || { best: 0, n: 0 }; EX.prevBest = prev.best; EX.newBadge = pct >= 80 && prev.best < 80; pp.exams[EX.part] = { best: Math.max(prev.best, pct), n: (prev.n || 0) + 1, at: pct >= prev.best ? Date.now() : (prev.at || Date.now()) }; window.PA.save(); }
      var miss = EX.miss.map(function (m) { return '<div>• ' + m.c.n + '. ' + m.c.title + ' : ' + m.q.q + '</div>'; }).join('');
      return ui.shell('apprendre', '<div class="stack"><h1>Résultat</h1>' + ui.yo('<b>' + EX.score + ' / ' + EX.qs.length + ' (' + pct + ' %).</b> ' + (pct >= 80 ? 'Très bien.' : 'Relis les leçons des questions ratées.') + (EX.newBadge ? ' 🏅 <b>Badge gagné' + (EX.part === 'all' ? ' : examen général' : ' : partie ' + EX.part) + ' !</b>' : (EX.prevBest ? ' Ton meilleur score : ' + Math.max(EX.prevBest, pct) + ' %.' : ''))) + (miss ? '<div class="card stack"><b>À revoir</b>' + miss + '</div>' : '') + '<button class="btn gold" data-lact="exitExam">Terminer</button></div>');
    }
    var it = EX.qs[EX.i], q = it.q;
    var out = '<div class="stack"><div class="drill-top"><button class="back" data-lact="exitExam">‹ Quitter</button><span class="muted small">Examen · ' + (EX.i + 1) + '/' + EX.qs.length + '</span><span></span></div><div class="small muted">Chapitre ' + it.c.n + ' · ' + it.c.title + '</div><h3 style="text-transform:none">' + q.q + '</h3><div class="stack" style="gap:8px">';
    ord(q).forEach(function (k) { var o = q.o[k], st = ''; if (EX.answered !== null) { if (k === q.a) st = 'background:#2f9e44;border-color:#2f9e44;color:#fff'; else if (k === EX.answered) st = 'background:#e03131;border-color:#e03131;color:#fff'; } out += '<button class="btn block" style="justify-content:flex-start;text-align:left;' + st + '" data-lact="exans" data-v="' + k + '"' + (EX.answered !== null ? ' disabled' : '') + '>' + o + '</button>'; });
    out += '</div>';
    if (EX.answered !== null) out += ui.yo(q.why) + '<button class="btn gold block" data-lact="exnext">Suivante</button>';
    return ui.shell('apprendre', out + '</div>', true);
  }


  var seatFig = function (f) { return window.PA_LXFIG.seat(f); }, secV2 = function (s, lx, id, n) { return window.PA_LXFIG.sec(s, lx, id, n); };
  function paras(s, link) { return s.p.map(function (x, i) { return '<p>' + link(x) + '</p>' + (s.figs && s.figs[i] ? seatFig(s.figs[i]) : ''); }).join(''); }
  /* ---------- Version imprimable du nouveau cours ---------- */
  function printView() {
    var ui = U();
    var body = '<div class="stack"><button class="back" data-act="nav" data-v="cours">‹ Le cours</button><h1>Le cours (texte seul)</h1>' + (embed() ? '' : '<button class="btn gold" data-lact="print">Imprimer ou enregistrer en PDF</button>') +
      LS.CHAPTERS.filter(function (c) { return c.ready; }).map(function (c) {
        return '<div class="stack" style="page-break-before:always"><h2>' + c.n + '. ' + c.title + '</h2><p><b>L’idée clé.</b> ' + c.key.join(' ') + '</p>' + c.sections.map(function (s, i) { return c.v2 ? secV2(s, function (x) { return x; }, 'pr-' + c.n + '-' + i, i + 1) : '<h3>' + s.h + '</h3>' + paras(s, function (x) { return x; }); }).join('') + '<p><b>L’erreur fréquente.</b> ' + c.mistake + '</p><p><b>À retenir.</b> ' + c.retain.join(' · ') + '</p></div>';
      }).join('') +
      (window.PA_MEMO && window.PA_MEMO.body ? '<div class="stack memo" style="page-break-before:always"><h2>Annexe 1 · La fiche mémo</h2>' + window.PA_MEMO.body() + '</div>' : '') +
      (window.PA_LEX ? '<div class="stack" style="page-break-before:always"><h2>Annexe 2 · Le lexique</h2>' + window.PA_LEX.printHtml() + '</div>' : '') + '</div>';
    return ui.shell('apprendre', body);
  }

  /* ---------- Événements ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-lact]'); if (!t) return;
    var a = t.getAttribute('data-lact'), v = t.getAttribute('data-v'), p = PA.player();
    if (a === 'quiz') { ORD = new Map(); QZ = { n: parseInt(v, 10), i: 0, score: 0, answered: null }; U().render(); var el = document.querySelector('[data-lact=ans]'); if (el) el.scrollIntoView({ block: 'center' }); }
    else if (a === 'ans') { var c = LS.get(QZ.n), k = parseInt(v, 10); QZ.answered = k; if (k === c.quiz[QZ.i].a) QZ.score++; U().render(); var y = document.querySelector('[data-lact=qnext]'); if (y) y.scrollIntoView({ block: 'center' }); }
    else if (a === 'qnext') {
      var c2 = LS.get(QZ.n); QZ.i++; QZ.answered = null;
      if (QZ.i >= c2.quiz.length) { var pr = prog(p), pct = Math.round(QZ.score / c2.quiz.length * 100); pr[QZ.n] = pr[QZ.n] || { best: 0, done: false }; pr[QZ.n].best = Math.max(pr[QZ.n].best, pct); if (pct >= 80) pr[QZ.n].done = true; PA.save(); }
      U().render(); var z = document.querySelector('[data-lact=ans],[data-lact=quiz]'); if (z) z.scrollIntoView({ block: 'center' });
    }
    else if (a === 'listen') listen(parseInt(v, 10));
    else if (a === 'podtoggle') togglePod();
    else if (a === 'podnext') { var nx = nextEp(POD.n); if (nx) startEp(nx, true); }
    else if (a === 'podprev') { var pv = prevEp(POD.n); if (pv) startEp(pv, true); }
    else if (a === 'podsuite') listen(firstToHear());
    else if (a === 'podfrom') { var nf = parseInt(v, 10); if (POD.n === nf) togglePod(); else listen(nf); }
    else if (a === 'podchain') { p.podChain = v === '1'; PA.save(); U().render(); }
    else if (a === 'podreset') { p.podDone = {}; p.podSec = {}; p.podPos = {}; PA.save(); startEp(eps()[0], true); }
    else if (a === 'rate' && POD.audio) { POD.rate = parseFloat(v); if (AU) AU.playbackRate = POD.rate; refreshPod(); }
    else if (a === 'back10' && POD.audio) { seekLine(POD.i - 1); }
    else if (a === 'stop' && POD.audio) { if (AU) { saveSec(); AU.pause(); } POD.playing = false; POD.n = null; POD.audio = false; U().render(); }
    else if (a === 'rate') { POD.rate = parseFloat(v); if (POD.playing) { speechSynthesis.cancel(); POD.playing = true; setTimeout(speakNext, 50); } refreshPod(); }
    else if (a === 'back10') { POD.i = Math.max(0, POD.i - 1); if (POD.playing) { POD.playing = false; speechSynthesis.cancel(); POD.playing = true; setTimeout(speakNext, 50); } refreshPod(); }
    else if (a === 'stop') { POD.playing = false; speechSynthesis.cancel(); POD.n = null; msState(); U().render(); }
    else if (a === 'range') { var c3 = LS.get(parseInt(v, 10)); if (window.PA_UI_openRange) window.PA_UI_openRange({ sit: c3.range, hand: null }); }
    else if (a === 'exam') { ORD = new Map(); var pl = pool(v).sort(function () { return Math.random() - 0.5; }).slice(0, 15); EX = { qs: pl, i: 0, score: 0, answered: null, miss: [], part: v }; U().render(); }
    else if (a === 'exans') { var it = EX.qs[EX.i], k2 = parseInt(v, 10); EX.answered = k2; if (k2 === it.q.a) EX.score++; else EX.miss.push(it); U().render(); }
    else if (a === 'exnext') { EX.i++; EX.answered = null; U().render(); }
    else if (a === 'exitExam') { EX = null; location.hash = '#examens'; U().render(); }
    else if (a === 'print') window.print();
    else if (a === 'lxgo') { e.preventDefault(); var el2 = document.getElementById(v); if (el2) el2.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  window.addEventListener('hashchange', function () { if (POD.playing && !/^#lecon-/.test(location.hash)) { /* la lecture continue en arrière-plan */ } if (location.hash.indexOf('#lecon-') !== 0) QZ = null; });

  window.PA_LEARN = {
    views: { lecons: listView, podcasts: podcastsView, examens: examsView, 'cours-imprimable': printView },
    lesson: lessonView,
    mini: mini
  };
})();
