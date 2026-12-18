/* Poker Academy v2.0 — Minuteur de niveaux pour le club (grand écran) */
(function () {
  'use strict';
  function U() { return window.PA_UI; }
  var KEY = 'pa2timer';
  var DEF = ['25/50', '50/100', '75/150', '100/200 bbante 200', '150/300 bbante 300', 'pause 10', '200/400 bbante 400', '300/600 bbante 600', '400/800 bbante 800', '500/1000 bbante 1000', 'pause 10', '600/1200 bbante 1200', '800/1600 bbante 1600', '1000/2000 bbante 2000', '1500/3000 bbante 3000', '2000/4000 bbante 4000'].join('\n');
  var ST = load(), EDIT = false, lock = null, lastBeep = -1;
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.text) return s; } catch (e) {} return { text: DEF, mins: 20, idx: 0, rem: 20 * 60, since: null }; }
  function sendCard(t) {
    var D = t.sent || {}, PC = !!(window.PA_SYNC && window.PA_SYNC.isPC), ok = function (k) { return D[k] ? ' <b style="color:#0d5c2a">✓ fait</b>' : ''; };
    var h = '<div class="card stack" style="gap:8px;border-color:var(--gold)"><b>📤 Envoyer au groupe Messenger</b>';
    if (PC) return h + '<div class="small muted">Sur le PC : un seul bouton range les 2 images, le PDF et le tableau Excel dans un dossier qui s’ouvre, copie le résumé et ouvre Messenger. Il ne reste qu’à coller le résumé et glisser les fichiers dans le groupe.</div><button class="btn gold block" data-tmact="sendPC">📤 Tout préparer pour Messenger' + ok('pc') + '</button></div>';
    return h + (window.PA_EXPORT && window.PA_EXPORT.sendEverything ? '<button class="btn gold block" data-tmact="sendAll">📤 Tout envoyer d’un coup : les 2 images, le PDF et le tableau Excel' + ok('all') + '</button><div class="small muted">Choisis Messenger, puis le groupe : tous les classements partent ensemble, et le résumé est copié (colle-le dans le groupe). Ou un par un :</div>' : '<div class="small muted">' + (window.PA_XLCLUB ? 'Quatre' : 'Trois') + ' envois, dans l’ordre ; à chaque fois choisis Messenger, puis le groupe.</div>') +
      '<button class="btn gold block" data-tmact="shareSum">1. 📝 Le résultat (texte)' + ok('txt') + '</button>' +
      (window.PA_EXPORT ? '<button class="btn gold block" data-tmact="sendImgs">2. 🖼️ Les 2 images : tournoi et classement général' + ok('img') + '</button><button class="btn gold block" data-tmact="sendPdf">3. 📄 Le PDF du championnat' + ok('pdf') + '</button>' + (window.PA_XLCLUB ? '<button class="btn gold block" data-tmact="sendXls">4. 📊 Le tableau Excel du championnat' + ok('xls') + '</button>' : '') : '') + '</div>';
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  /* ---------- Sauvegarde automatique du tournoi en cours (toutes les 3 minutes) ----------
     Copies horodatées gardées à part (clé pa2tbak, 20 dernières) : en cas de plantage, de fausse manœuvre
     (« Nouveau tournoi », remise à zéro…) ou de données abîmées, on repart de la dernière copie.
     Sur PC, la dernière copie est aussi écrite dans le dossier Sauvegardes du Drive. */
  var BKEY = 'pa2tbak', BEVERY = 3 * 60 * 1000, BMAX = 20, lastSig = null;
  function baks() { try { var a = JSON.parse(localStorage.getItem(BKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function hasT(st) { var t = st && st.t; return !!(t && ((t.players && t.players.length) || t.entrants)); }
  function bakNow(force) {
    if (!hasT(ST)) return false;
    var s = live(), snap = JSON.parse(JSON.stringify(ST));
    snap.idx = s.idx; snap.rem = Math.round(s.rem); snap.wasRunning = !!ST.since; snap.since = null; // horloge figée à l'instant de la copie
    var sig = JSON.stringify(ST.t) + '|' + s.idx;
    if (!force && sig === lastSig) { touchBak(); return false; }
    lastSig = sig;
    var t = T(), a = baks();
    a.unshift({ at: Date.now(), left: t.left, entrants: t.entrants, lvl: s.idx, st: snap });
    a = a.slice(0, BMAX);
    for (var k = 0; k < 3; k++) { try { localStorage.setItem(BKEY, JSON.stringify(a)); break; } catch (e) { a = a.slice(0, Math.max(3, a.length >> 1)); } }
    if (IS_PC_APP()) try { fetch('/api/tournoibak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: 'Poker Academy', kind: 'tournoi', savedAt: Date.now(), st: snap }) }).catch(function () {}); } catch (e) {}
    return true;
  }
  function touchBak() { try { localStorage.setItem(BKEY + 'chk', String(Date.now())); } catch (e) {} }
  function IS_PC_APP() { return location.hostname === '127.0.0.1' && (location.port === '47816' || location.port === '47826'); }
  // PC : si l'appli a été réinstallée ou ses données effacées, on récupère la copie du Drive
  setTimeout(function () {
    if (!IS_PC_APP() || hasT(ST) || baks().length) return;
    fetch('/api/tournoibak', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.st || !j.savedAt || Date.now() - j.savedAt > 24 * 3600e3 || hasT(ST) || baks().length) return;
      var t = j.st.t || {}, pl = t.players || [];
      try { localStorage.setItem(BKEY, JSON.stringify([{ at: j.savedAt, left: pl.length ? pl.filter(function (x) { return !x.out; }).length : t.left, entrants: pl.length || t.entrants, lvl: j.st.idx || 0, st: j.st }])); } catch (e) {}
      if (U() && /^#tournoi/.test(location.hash)) U().render();
    }).catch(function () {});
  }, 2000);
  if (!window.PA_RANGEWIN) setInterval(function () { var a = baks(); if (!a.length || Date.now() - a[0].at >= BEVERY) bakNow(false); }, 30000);
  // copie aussi quand l'appli passe en arrière-plan (écran éteint, autre appli ouverte) : c'est souvent là qu'Android ferme une appli
  document.addEventListener('visibilitychange', function () { if (document.hidden && !window.PA_RANGEWIN) bakNow(false); });
  function restoreBak(i) {
    var b = baks()[i]; if (!b) return false;
    bakNow(true); // l'état actuel est gardé avant d'être remplacé
    ST = JSON.parse(JSON.stringify(b.st)); delete ST.wasRunning; ST.since = null; save(); lastSig = null; return true;
  }
  function ago(ms) { var m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'à l’instant' : m < 60 ? 'il y a ' + m + ' min' : 'il y a ' + Math.floor(m / 60) + ' h ' + (m % 60 < 10 ? '0' : '') + (m % 60); }
  function hhmm(ms) { var d = new Date(ms); return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
  // « Non, nouveau tournoi » : on ne propose plus de reprendre les copies déjà faites (elles restent dans la liste)
  function bakSkip() { try { localStorage.setItem(BKEY + 'skip', String(Date.now())); } catch (e) {} }
  function bakCard() {
    var a = baks(), t = T(), esc = U().esc, out = '';
    var chk = 0; try { chk = +localStorage.getItem(BKEY + 'chk') || 0; } catch (e) {}
    // tournoi vide alors qu'une copie récente existe : on propose de le reprendre
    var skip = 0; try { skip = +localStorage.getItem(BKEY + 'skip') || 0; } catch (e) {}
    if (!hasT(ST) && a.length && Date.now() - a[0].at < 24 * 3600e3 && a[0].at > skip && a[0].left > 1) {
      var b0 = a[0], L0 = levels()[b0.lvl];
      out += '<div class="card stack tn-bak tn-bak-alert"><b>💾 Un tournoi interrompu a été sauvegardé</b><div>' + hhmm(b0.at) + ' (' + ago(b0.at) + ') · ' + b0.left + ' joueur' + (b0.left > 1 ? 's' : '') + ' en jeu sur ' + b0.entrants + (L0 ? ' · ' + (L0.pause ? 'pause' : 'niveau ' + L0.n) : '') + '</div><button class="btn" data-tmact="bakSkip">Non, nouveau tournoi</button><button class="btn gold" data-tmact="bakRestore" data-v="0">Reprendre ce tournoi</button><div class="small muted">Le chrono repart en pause, au temps qu’il restait au moment de la copie.</div></div>';
      return out;
    }
    if (!hasT(ST) && !a.length) return '';
    var last = a.length ? Math.max(a[0].at, chk) : 0;
    out += '<details class="card tn-bak"><summary style="cursor:pointer"><b>💾 Sauvegarde automatique</b> <span class="small muted">· ' + (last ? ago(last) : 'bientôt') + ' · toutes les 3 min</span></summary><div class="stack" style="gap:8px;margin-top:8px">' +
      '<div class="small muted">Joueurs en jeu et éliminés, places, tables, re-entries, add-ons, jetons en jeu, niveau et temps restant : tout est copié toutes les 3 minutes' + (IS_PC_APP() ? ', et la dernière copie est aussi écrite dans ton Drive (Poker Academy › Sauvegardes › tournoi-en-cours.json)' : '') + '. Si l’appli plante, rouvre-la : le tournoi est là. En cas de fausse manœuvre, reprends une copie ci-dessous.</div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-tmact="bakNow">Sauvegarder maintenant</button>' + (window.PA_GUIDE ? window.PA_GUIDE.link('sauvetournoi') : '') + '</div>';
    if (a.length) out += '<div class="stack" style="gap:6px">' + a.map(function (b, i) { var Lb = levels()[b.lvl]; return '<div class="row" style="justify-content:space-between;gap:8px;align-items:center;flex-wrap:nowrap;border-top:1px solid var(--line);padding-top:6px"><span style="flex:1;min-width:0">' + hhmm(b.at) + ' · ' + b.left + ' / ' + b.entrants + ' en jeu' + (Lb ? ' · ' + (Lb.pause ? 'pause' : 'niv. ' + Lb.n) : '') + '</span><button class="btn" data-tmact="bakRestore" data-v="' + i + '" style="min-height:36px;padding:4px 12px;flex:none">Reprendre</button></div>'; }).join('') + '</div>';
    return out + '</div></details>';
  }
  var SKEY = 'pa2structs', STMSG = null;
  function myStructs() { try { var a = JSON.parse(localStorage.getItem(SKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  // structure du club (export du logiciel Blinds, 15/11/2026) : ajoutée une fois dans « Mes structures » sur chaque appareil
  var CLUB_STRUCT = { name: 'Structure du club (Blinds)', text: "100/200 20 min\n100/300 20 min\n200/400 20 min\n200/500 20 min\n300/600 20 min\n400/800 20 min\n500/1000 20 min\npause 45\n600/1200 20 min\n800/1600 20 min\n1000/2000 20 min\n1000/2500 20 min\n1500/3000 20 min\npause 10\n2000/4000 20 min\n3000/6000 20 min\n4000/8000 20 min\n5000/10000 20 min\n6000/12000 20 min\n8000/16000 20 min\npause 10\n10000/20000 20 min\n15000/30000 20 min\n20000/40000 20 min\n25000/50000 20 min\n30000/60000 20 min\n35000/70000 20 min\npause 10\n40000/80000 20 min\n50000/100000 20 min\n60000/120000 20 min\n70000/140000 20 min\n80000/160000 20 min\n100000/200000 20 min\npause 10\n100000/250000 20 min\n150000/300000 20 min\n200000/400000 20 min\n250000/500000 20 min\n300000/600000 20 min", mins: 20, at: 1794758400000 };
  // structures relevées dans le logiciel du club (The Tournament Director) : vendredi 17 min, ante de grosse blinde dès le niveau 1, telle que relevée le 18/12/2026 (photos de Nicolas : 200 à 600 = la grosse blinde, puis 600, 1000, puis la petite blinde) ;
  // mercredi 13 min, ante de grosse blinde après la première pause (10 min), égale à la petite blinde (précisé par Nicolas, 10/12/2026). Les pauses se sautent avec ⏭.
  var CLUB_STRUCTS2 = [{ name: 'Deep du vendredi', text: "100/200 bbante 200 17 min\n100/300 bbante 300 17 min\n200/400 bbante 400 17 min\n200/500 bbante 500 17 min\n300/600 bbante 600 17 min\npause 40\n400/800 bbante 600 17 min\n500/1000 bbante 600 17 min\n600/1200 bbante 600 17 min\n1000/1500 bbante 1000 17 min\n1000/2000 bbante 1000 17 min\n1000/2500 bbante 1000 17 min\npause 10\n1500/3000 bbante 1500 17 min\n2000/4000 bbante 2000 17 min\n2500/5000 bbante 2500 17 min\n3000/6000 bbante 3000 17 min\n4000/8000 bbante 4000 17 min\n5000/10000 bbante 5000 17 min\npause 10\n6000/12000 bbante 6000 17 min\n8000/16000 bbante 8000 17 min\n10000/20000 bbante 10000 17 min\n12500/25000 bbante 12500 17 min\n15000/30000 bbante 15000 17 min\n20000/40000 bbante 20000 17 min\n25000/50000 bbante 25000 17 min\n30000/60000 bbante 30000 17 min\n40000/80000 bbante 40000 17 min\n50000/100000 bbante 50000 17 min", mins: 17, at: 1796400000000 }, { name: 'Tournoi du mercredi', text: "100/200 13 min\n100/300 13 min\n200/400 13 min\n200/500 13 min\n300/600 13 min\npause 10\n400/800 bbante 400 13 min\n500/1000 bbante 500 13 min\n600/1200 bbante 600 13 min\n1000/1500 bbante 1000 13 min\n1000/2000 bbante 1000 13 min\n1000/2500 bbante 1000 13 min\npause 10\n1500/3000 bbante 1500 13 min\n2000/4000 bbante 2000 13 min\n2500/5000 bbante 2500 13 min\n3000/6000 bbante 3000 13 min\n4000/8000 bbante 4000 13 min\n5000/10000 bbante 5000 13 min\npause 10\n6000/12000 bbante 6000 13 min\n8000/16000 bbante 8000 13 min\n10000/20000 bbante 10000 13 min\n12500/25000 bbante 12500 13 min\n15000/30000 bbante 15000 13 min\n20000/40000 bbante 20000 13 min\n25000/50000 bbante 25000 13 min\n30000/60000 bbante 30000 13 min\n40000/80000 bbante 40000 13 min\n50000/100000 bbante 50000 13 min", mins: 13, at: 1796400000000 }];
  // 3.13 : le mercredi, l'ante (payée par la grosse blinde) est égale à la petite blinde : on corrige la structure enregistrée et celle en cours
  function wedAnte(t) { return String(t).split('\n').map(function (l) { return l.replace(/^(\s*(\d+)\s*\/\s*\d+\s+bbante\s+)\d+/, function (m0, a, sb) { return a.replace(/\d+\s*$/, '') + sb; }); }).join('\n'); }
  /* ---------- Déplacer la pause prévue pendant le tournoi (3.14) ----------
     Le mercredi, l'ante (grosse blinde, égale à la petite blinde) commence après la première pause : si la pause bouge,
     l'ante suit. Le deep garde son ante dès le niveau 1. */
  function isWed() { return /mercredi/i.test(ST.sname || '') || /mercredi/i.test((ST.t && ST.t.type) || ''); }
  var LVRE = /^(\s*)(\d[\d\s.]*?)\s*\/\s*(\d[\d\s.]*?)(?:\s*(?:bbante|bb ante|ante|a)\s*\d[\d\s.]*?)?(\s+\d+\s*min)?\s*$/i;
  function wedApply() {
    if (!isWed() || !ST.text) return;
    var lines = ST.text.split('\n'), n = 0, from = ST.wedAnteFrom || 0;
    if (!from) { var seen = false, k = 0; lines.forEach(function (l) { if (/^\s*pause/i.test(l)) { seen = true; return; } if (LVRE.test(l)) { k++; if (seen && !from) from = k; } }); }
    if (!from) return;
    ST.text = lines.map(function (l) { if (/^\s*pause/i.test(l)) return l; var m = LVRE.exec(l); if (!m) return l; n++; var sb = m[2].replace(/\D/g, ''); return m[1] + sb + '/' + m[3].replace(/\D/g, '') + (n >= from ? ' bbante ' + sb : '') + (m[4] || ''); }).join('\n');
  }
  // index (dans levels()) de la prochaine pause prévue après le niveau en cours
  function nextPauseIdx(s) { for (var k = s.idx + 1; k < s.L.length; k++) if (s.L[k].pause) return k; return -1; }
  // ligne du texte correspondant à l'index k de levels()
  function lineOf(k) { var lines = ST.text.split('\n'), c = -1; for (var i = 0; i < lines.length; i++) { var l = lines[i].trim().toLowerCase(); if (!l) continue; if (/^pause\s*(\d+)?/.test(l) || LVRE.test(lines[i])) { c++; if (c === k) return i; } } return -1; }
  function isFirstPause(k, L) { for (var j = 0; j < k; j++) if (L[j].pause) return false; return true; }
  // 3.16 : le deep aussi, ante (grosse blinde) égale à la petite blinde dès le niveau 1
  (function fixDeepAnte() {
    try { if (localStorage.getItem(SKEY + 'DeepAnte')) return; localStorage.setItem(SKEY + 'DeepAnte', '1');
      var lst = myStructs(), ch = false; lst.forEach(function (x) { if (/^deep du vendredi$/i.test(x.name || '')) { var n = wedAnte(x.text); if (n !== x.text) { x.text = n; x.at = Date.now(); ch = true; } } });
      if (ch) localStorage.setItem(SKEY, JSON.stringify(lst));
      if (ST && /deep/i.test(ST.sname || '') && ST.text) { var n2 = wedAnte(ST.text); if (n2 !== ST.text) { ST.text = n2; ST.structAt = Date.now(); try { save(); } catch (e2) {} } }
      if (ch && window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0);
    } catch (e) {}
  })();
  // 4.3.1 : structure du deep relevée dans The Tournament Director le 18/12/2026 (photos de Nicolas) : elle remplace l'ancienne « Deep du vendredi »
  (function deep1812() {
    try { if (localStorage.getItem(SKEY + 'Deep1812')) return; localStorage.setItem(SKEY + 'Deep1812', '1');
      var nt = CLUB_STRUCTS2[0].text, lst = myStructs(), found = false;
      lst.forEach(function (x) { if (/^deep du vendredi$/i.test(x.name || '')) { found = true; if (x.text !== nt) { x.text = nt; x.at = Date.now(); } } });
      if (!found) lst.push({ name: 'Deep du vendredi', text: nt, at: Date.now() });
      localStorage.setItem(SKEY, JSON.stringify(lst));
      // le deep pas encore commencé prend aussi la nouvelle structure (jamais un tournoi en cours)
      if (ST && /deep/i.test(ST.sname || '') && !ST.since && !ST.idx) { ST.text = nt; ST.structAt = Date.now(); ST.rem = 17 * 60; try { save(); } catch (e2) {} }
      if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0);
    } catch (e) {}
  })();
  (function fixWedAnte() {
    try { if (localStorage.getItem(SKEY + 'WedAnte')) return; localStorage.setItem(SKEY + 'WedAnte', '1');
      var lst = myStructs(), ch = false; lst.forEach(function (x) { if (/^tournoi du mercredi$/i.test(x.name || '')) { var n = wedAnte(x.text); if (n !== x.text) { x.text = n; x.at = Date.now(); ch = true; } } });
      if (ch) localStorage.setItem(SKEY, JSON.stringify(lst));
      if (ST && /^tournoi du mercredi$/i.test(ST.sname || '') && ST.text) { var n2 = wedAnte(ST.text); if (n2 !== ST.text) { ST.text = n2; ST.structAt = Date.now(); try { save(); } catch (e2) {} } }
      if (ch && window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0);
    } catch (e) {}
  })();
  (function seedStruct2() {
    try { if (localStorage.getItem(SKEY + 'Seed2')) return; localStorage.setItem(SKEY + 'Seed2', '1');
      var lst = myStructs(); CLUB_STRUCTS2.forEach(function (cs) { if (!lst.some(function (x) { return x.name.toLowerCase() === cs.name.toLowerCase(); }) && !structsDel()[cs.name.toLowerCase()]) lst.push(JSON.parse(JSON.stringify(cs))); }); localStorage.setItem(SKEY, JSON.stringify(lst)); } catch (e) {}
  })();
  (function seedStruct() {
    try { if (localStorage.getItem(SKEY + 'Seed1')) return; localStorage.setItem(SKEY + 'Seed1', '1');
      var lst = myStructs(); if (!lst.some(function (x) { return x.name.toLowerCase() === CLUB_STRUCT.name.toLowerCase(); }) && !structsDel()[CLUB_STRUCT.name.toLowerCase()]) { lst.push(JSON.parse(JSON.stringify(CLUB_STRUCT))); localStorage.setItem(SKEY, JSON.stringify(lst)); } } catch (e) {}
  })();
  function setMyStructs(a) { try { localStorage.setItem(SKEY, JSON.stringify(a)); } catch (e) {} if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0); }
  function structsDel() { try { var o = JSON.parse(localStorage.getItem(SKEY + 'Del') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function delStruct(name) { var o = structsDel(); o[name.toLowerCase()] = Date.now(); try { localStorage.setItem(SKEY + 'Del', JSON.stringify(o)); } catch (e) {} }
  // pour la synchro entre appareils : la liste et les suppressions
  function getStructs() { return { list: myStructs(), del: structsDel() }; }
  function setStructs(x) { if (!x) return; try { localStorage.setItem(SKEY, JSON.stringify(x.list || [])); localStorage.setItem(SKEY + 'Del', JSON.stringify(x.del || {})); } catch (e) {} }
  function structsHtml(IN) {
    var a = myStructs(), nm = function (st) { var L = st.text.split(/\n/).filter(function (x) { return x.trim(); }), np = L.filter(function (x) { return /^\s*pause/i.test(x); }).length; return (L.length - np) + ' niveaux' + (np ? ', ' + np + ' pause' + (np > 1 ? 's' : '') : ''); };
    var out = '<div class="card stack"><b style="font-size:1.15em">📂 Mes structures</b><div class="small muted">« Charger » remplace la structure en cours. Pour garder ta version modifiée, donne-lui un nom et enregistre-la ici.</div>' +
      (a.length ? a.map(function (st, i) { return '<div class="row" style="justify-content:space-between;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:6px"><span style="flex:1;min-width:0"><b>' + U().esc(st.name) + '</b><br><span class="small muted">' + nm(st) + ' · ' + new Date(st.at).toLocaleDateString('fr-FR') + '</span></span><button class="btn gold" data-tmact="stLoad" data-v="' + i + '" style="font-weight:700">Charger</button><button class="btn" data-tmact="stDel" data-v="' + i + '" title="Supprimer">✕</button></div>'; }).join('') : '<div class="small muted">Aucune structure enregistrée pour l’instant.</div>') +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><input id="tmStName" type="text" maxlength="40" placeholder="Nom : Deep du vendredi" style="flex:1;min-width:180px;' + IN + '"><button class="btn" data-tmact="stSave">💾 Enregistrer cette structure</button></div>' + (STMSG ? '<div class="small" style="color:var(--gold)">' + U().esc(STMSG) + '</div>' : '') + '</div>';
    STMSG = null; return out;
  }
  function levels() {
    var out = [], n = 0;
    ST.text.split(/\n/).forEach(function (l) {
      l = l.trim().toLowerCase(); if (!l) return;
      var pm = /^pause\s*(\d+)?/.exec(l);
      if (pm) { out.push({ pause: true, min: +(pm[1] || 10) }); return; }
      var m = /^(\d[\d\s.]*?)\s*\/\s*(\d[\d\s.]*?)(?:\s*(bbante|bb ante|ante|a)\s*(\d[\d\s.]*?))?(?:\s+(\d+)\s*min)?\s*$/.exec(l);
      if (!m) return;
      n++; out.push({ n: n, sb: +m[1].replace(/\D/g, ''), bb: +m[2].replace(/\D/g, ''), ante: m[4] ? +m[4].replace(/\D/g, '') : 0, bbAnte: !!m[3] && (/bb/.test(m[3]) || +m[4].replace(/\D/g, '') >= +m[2].replace(/\D/g, '')), min: m[5] ? +m[5] : ST.mins });
    });
    return out;
  }
  /* ---------- Générateur de structure de tournoi ---------- */
  // montants ronds : 1 · 1,2 · 1,5 · 2 · 2,5 · 3 · 4 · 5 · 6 · 8 × 10^k (de quoi aller jusqu’au 90e niveau)
  function series(from, mant) { var out = []; for (var e = 0; e <= 20; e++) mant.forEach(function (m) { var v = Math.round(m * Math.pow(10, e)); if (v >= from) out.push(v); }); return out; }
  var NICE = series(20, [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8]);
  var ANTES = series(5, [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8]);
  var SPEED = { lente: [1.25, 'Lente (+25 % par niveau)'], normale: [1.33, 'Normale (+33 %)'], rapide: [1.5, 'Rapide (+50 %)'] };
  var CFG0 = { sb: 50, bb: 100, n: 18, mins: 20, speed: 'normale', ante: 'bb', anteFrom: 4, pauseEvery: 5, pauseMin: 10, chips: 20000, reStack: 0, addStack: 0, reEnd: 0, addPause: 0, colorUp: '', chipSet: '25, 100, 500, 1000, 5000' };
  // les jetons du club (pas de jeton de 50) et le plus petit jeton encore en jeu à un niveau donné (après les retraits)
  function chipSet() { var c = cfg(); return String(c.chipSet || CFG0.chipSet).split(/[^\d]+/).map(Number).filter(function (x) { return x > 0; }).sort(function (a, b) { return a - b; }); }
  function unitAt(n) { var cs = chipSet(), gone = {}; colorUps().forEach(function (cu) { if (n >= cu.lvl) gone[cu.chip] = 1; }); var left = cs.filter(function (x) { return !gone[x]; }); return left[0] || cs[cs.length - 1] || 25; }
  function upTo(x, u) { return Math.max(u, Math.ceil(x / u) * u); }
  // une structure en texte, à partir de la liste des niveaux
  function toText(L) { return L.map(function (l) { return l.pause ? 'pause ' + l.min : l.sb + '/' + l.bb + (l.ante ? (l.bbAnte ? ' bbante ' : ' ante ') + l.ante : '') + (l.min !== ST.mins ? ' ' + l.min + ' min' : ''); }).join('\n'); }
  // les montants impossibles à payer avec les jetons en jeu à ce niveau
  function badAmounts(l) { if (l.pause) return []; var u = unitAt(l.n), b = []; ['sb', 'bb', 'ante'].forEach(function (k) { if (l[k] && l[k] % u) b.push(k); }); return b; }
  function cfg() { return Object.assign({}, CFG0, ST.cfg || {}); }
  function nearest(list, x) { var b = list[0]; list.forEach(function (v) { if (Math.abs(v - x) < Math.abs(b - x)) b = v; }); return b; }
  function generate(c) {
    var lines = [], sb = c.sb, bb = c.bb, f = SPEED[c.speed] ? SPEED[c.speed][0] : 1.33;
    for (var i = 1; i <= c.n; i++) {
      var ante = '';
      // montants payables avec les jetons du club en jeu à ce niveau (pas de jeton de 50 : tout est en multiples du plus petit jeton)
      var u = unitAt(i); bb = upTo(bb, 2 * u); sb = bb / 2;
      if (c.ante !== 'none' && i >= c.anteFrom) ante = c.ante === 'bb' ? ' bbante ' + bb : ' ante ' + upTo(nearest(ANTES, bb / 8), u);
      lines.push(sb + '/' + bb + ante);
      if (c.pauseEvery > 0 && i % c.pauseEvery === 0 && i < c.n) lines.push('pause ' + c.pauseMin);
      // niveau suivant : la grosse blinde « ronde » la plus proche de bb × facteur, toujours au-dessus
      var target = bb * f, nb = NICE.filter(function (v) { return v > bb; }).reduce(function (best, v) { return Math.abs(v - target) < Math.abs(best - target) ? v : best; }, bb * 2);
      bb = nb; sb = bb / 2;
    }
    return lines.join('\n');
  }
  /* ---------- Suivi du tournoi : joueurs, re-entries, add-ons, jetons en jeu, tapis moyen ---------- */
  function T() {
    ST.t = ST.t || { entrants: 0, left: 0, re: 0, add: 0 };
    var t = ST.t; t.players = t.players || []; t.size = t.size || 9;
    // avec des pseudos inscrits, les compteurs suivent la liste
    if (t.players.length) { t.entrants = t.players.length; t.left = t.players.filter(function (x) { return !x.out; }).length; }
    return t;
  }
  function chipsInPlay() { var c = cfg(), t = T(); return t.entrants * c.chips + t.re * (c.reStack || c.chips) + t.add * (c.addStack || c.chips); }
  function curBB(s) { for (var k = s.idx; k < s.L.length; k++) if (!s.L[k].pause) return s.L[k].bb; for (k = s.idx; k >= 0; k--) if (!s.L[k].pause) return s.L[k].bb; return 0; }
  function statsHtml(s) {
    var t = T(), chips = chipsInPlay(), avg = t.left > 0 ? chips / t.left : 0, bb = curBB(s);
    var box = function (lab, val, sub, id) { return '<div class="card" style="flex:1;min-width:150px;padding:12px;text-align:center"><div class="small muted">' + lab + '</div><div class="disp" id="' + id + '" style="font-size:clamp(28px,6vw,56px);line-height:1.1">' + val + '</div><div class="small muted">' + (sub || '&nbsp;') + '</div></div>'; };
    return '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:stretch">' +
      box('Joueurs restants', t.left + (t.entrants + t.re ? ' / ' + (t.entrants + t.re) : ''), t.entrants + ' inscrit' + (t.entrants > 1 ? 's' : '') + (t.re ? ' · ' + t.re + ' re-entr' + (t.re > 1 ? 'ies' : 'y') : '') + (t.add ? ' · ' + t.add + ' add-on' + (t.add > 1 ? 's' : '') : ''), 'tmLeft') +
      box('Jetons en jeu', fmt(chips), 'tapis de départ ' + fmt(cfg().chips), 'tmChipsTot') +
      box('Tapis moyen', avg ? fmt(Math.round(avg)) : '—', avg && bb ? Math.round(avg / bb) + ' grosses blindes' : '', 'tmAvg') + '</div>';
  }
  function countersHtml() {
    var t = T(), b = function (a, txt, cls) { return '<button class="btn' + (cls ? ' ' + cls : '') + '" data-tmact="' + a + '" style="min-width:48px">' + txt + '</button>'; };
    var line = function (lab, minus, val, plus) { return '<div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span>' + lab + '</span><span class="row" style="gap:6px;align-items:center">' + b(minus, '−') + '<b style="min-width:44px;font-size:1.3em">' + val + '</b>' + b(plus, '+') + '</span></div>'; };
    var named = t.players.length > 0;
    return '<div class="card stack" style="text-align:left"><b>' + (named ? 'Re-entries et add-ons' : 'Les compteurs (sans pseudos)') + '</b>' +
      (named ? '' : line('Joueurs inscrits', 'entMinus', t.entrants, 'entPlus') +
      '<div class="row" style="gap:8px"><button class="btn gold" data-tmact="out" style="flex:1;font-size:1.15em"' + (t.left > 0 ? '' : ' disabled') + '>Joueur éliminé</button><button class="btn" data-tmact="undoOut">Annuler</button></div>') +
      (named ? '<div class="small muted">Re-entries : ' + t.re + ' (comptées avec le bouton « Re-entry » de chaque joueur).</div>' : line('Re-entries', 'reMinus', t.re, 'rePlus')) +
      line('Add-ons', 'addMinus', t.add, 'addPlus') +
      '<div class="small muted">Un éliminé ne retire aucun jeton : ses jetons sont passés à un autre joueur. Une re-entry remet un joueur en jeu et ajoute un tapis. Le tapis moyen = jetons en jeu ÷ joueurs restants.</div></div>';
  }
  /* ---------- Tirage des tables ---------- */
  function shuffle(a) { for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), x = a[j]; a[j] = a[k]; a[k] = x; } return a; }
  // habitués : joueurs déjà passés au championnat (les plus fidèles d'abord) et membres du club
  function regulars() {
    var m = {}, LG = window.PA_LEAGUE;
    if (LG) LG.load().list.forEach(function (tn) { tn.rows.forEach(function (r) { var k = r.name.toLowerCase(); m[k] = m[k] || { name: r.name, n: 0, last: '' }; m[k].n++; if (tn.date >= m[k].last) { m[k].last = tn.date; m[k].name = r.name; } }); });
    if (LG && LG.roster) LG.roster().forEach(function (nm) { var k = nm.toLowerCase(); if (!m[k]) m[k] = { name: nm, n: 0, last: '' }; m[k].club = true; });
    // v3.27.2 : plus les adversaires notés (pseudos Winamax, profils d’entraînement) : les habitués, ce sont les joueurs du classement et les membres du club
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.n - a.n || (a.last === b.last ? 0 : a.last < b.last ? 1 : -1) || a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }); });
  }
  function inT(nm) { return T().players.some(function (x) { return x.name.toLowerCase() === String(nm).toLowerCase(); }); }
  function addOne(nm) {
    var tt = T(); nm = String(nm || '').trim(); if (!nm || inT(nm)) return false;
    var pl = { name: nm.slice(0, 30), out: false, entries: 1 }, sn2 = tt.drawn ? snap() : null;
    if (tt.drawn) { pl.late = Date.now(); tt.players.forEach(function (q) { if (q.out && q.place) q.place++; }); } // un joueur de plus : les sortis reculent d'une place
    tt.players.push(pl);
    if (tt.drawn) { seatSomewhere(pl); noteMoves(sn2, 'inscription tardive'); var sn3 = snap(); rebalance(); noteMoves(sn3); fixPrizes(tt); markDirty(tt); }
    return true;
  }
  function fixPrizes(t) { var pay = payout(t); t.players.forEach(function (q) { q.prize = q.out && pay[q.place - 1] ? pay[q.place - 1].amt : null; }); }
  // le tournoi a changé après l'enregistrement au classement
  function markDirty(t) { if (t.saved) t.dirty = true; }
  // arrivées tardives : jusqu'à la fin de la 1re pause (réglable), une fois les tables tirées
  function firstPause(L) { for (var i = 0; i < L.length; i++) if (L[i].pause) return i; return -1; }
  function lateOpen(s) { var c = cfg(), t = T(); if (!t.drawn || c.lateEnd === 'none' || t.lateForce) return true; s = s || live(); if (t.pzTaken) return !!(ST.brk && ST.brk.pzNo === 1); var fp = firstPause(s.L); return fp < 0 || s.idx <= fp; }
  function lateMsg() { return 'Les arrivées tardives sont fermées depuis la fin de la 1re pause. <button class="btn" data-tmact="lateForce">Inscrire quand même</button>'; }
  function alivePl() { return T().players.filter(function (x) { return !x.out; }); }
  /* ---------- Modifier les blindes du niveau en cours (toucher les blindes sur la page du tournoi) ---------- */
  var BLED = false, BL_KIND = null;
  function lineOfLevel(idx) {
    var lines = ST.text.split(/\n/), n = -1;
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim().toLowerCase(); if (!l) continue;
      if (/^pause\s*(\d+)?/.test(l) || /^(\d[\d\s.]*?)\s*\/\s*(\d[\d\s.]*?)(?:\s*(bbante|bb ante|ante|a)\s*(\d[\d\s.]*?))?(?:\s+(\d+)\s*min)?\s*$/.test(l)) { n++; if (n === idx) return i; }
    }
    return -1;
  }
  function setLevel(idx, sb, bb, ante, bbAnte, min) {
    var lines = ST.text.split(/\n/), i = lineOfLevel(idx); if (i < 0) return false;
    var L = levels()[idx]; if (!L || L.pause) return false;
    lines[i] = sb + '/' + bb + (ante > 0 ? (bbAnte ? ' bbante ' : ' ante ') + ante : '') + (min && min !== ST.mins ? ' ' + min + ' min' : '');
    ST.text = lines.join('\n'); ST.structAt = Date.now(); if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0);
    return true;
  }
  function blEditor(s) {
    var l = s.L[s.idx], inp = function (id, v, lab) { return '<label class="tn-bl-f"><span>' + lab + '</span><input id="' + id + '" type="number" inputmode="numeric" min="0" value="' + v + '" class="tn-in"></label>'; };
    return '<div class="tn-bl-ed"><div class="tn-bl-t">Niveau ' + l.n + ' : modifier les blindes</div><div class="tn-bl-g">' + inp('blSb', l.sb, 'Petite blinde') + inp('blBb', l.bb, 'Grosse blinde') + inp('blAn', l.ante || 0, 'Ante (0 = aucune)') + inp('blMin', l.min, 'Durée (min)') + '</div>' +
      '<div class="seg"><button class="' + (l.bbAnte || !l.ante ? 'on' : '') + '" data-tmact="blAnteKind" data-v="bb">Ante de grosse blinde</button><button class="' + (!l.bbAnte && l.ante ? 'on' : '') + '" data-tmact="blAnteKind" data-v="cl">Ante classique</button></div>' +
      '<div class="row" style="gap:8px;justify-content:center"><button class="btn gold" data-tmact="blSave">Valider</button><button class="btn" data-tmact="blCancel">Annuler</button></div><div class="small muted">Seul ce niveau change ; le chrono continue. Pour toute la structure : Réglages › Structure.</div></div>';
  }
  /* ---------- Diffuser sur la télé ---------- */
  function canCast() { return !!(window.PAAndroid && window.PAAndroid.cast) || IS_PC_APP(); }
  function doCast() {
    if (window.PAAndroid && window.PAAndroid.cast) { try { window.PAAndroid.cast(); } catch (e) {} return; }
    if (IS_PC_APP()) fetch('/api/cast', { method: 'POST' }).catch(function () {});
  }
  /* ---------- Liste des places (sans imprimante) ---------- */
  var SEATS = false;
  function seatList() { return alivePl().filter(function (x) { return x.table; }).slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }); }); }
  function seatText() {
    var t = T(), L = seatList();
    return '🃏 Placement' + (t.date ? ' du ' + t.date.split('-').reverse().join('/') : '') + '\n' + L.map(function (x) { return x.name + ' : table ' + x.table + ', siège ' + x.seat; }).join('\n');
  }
  function tablesOf() { var o = {}; alivePl().forEach(function (x) { if (x.table) (o[x.table] = o[x.table] || []).push(x); }); return o; }
  // combien de tables et de joueurs par table pour un format donné
  var SIZES = [6, 8, 9, 10], DRAWASK = false, DRAWMODE = 'auto', MAN = null;
  function split(n, size) { var nt = Math.max(1, Math.ceil(n / size)), base = Math.floor(n / nt), extra = n % nt, out = []; for (var i = 0; i < nt; i++) out.push(base + (i < extra ? 1 : 0)); return out; }
  // le format conseillé : le moins de tables possible, puis les tables les plus petites (plus de place autour de chacune)
  function bestSize(n) { var b = 9, bt = 99; SIZES.forEach(function (z) { var nt = split(n, z).length; if (nt < bt) { bt = nt; b = z; } }); return b; }
  function askHtml() {
    var n = alivePl().length, best = bestSize(n);
    return '<div class="card stack tn-ask"><b style="font-size:1.15em">Comment placer les joueurs ?</b><div class="seg">' + [['auto', '🎲 Tirage au sort'], ['manual', '✋ Je place moi-même']].map(function (m) { return '<button class="' + (DRAWMODE === m[0] ? 'on' : '') + '" data-tmact="drawMode" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      (DRAWMODE === 'manual' ? '<div class="small" style="color:var(--gold)">Tu choisis le format, puis tu touches chaque siège pour y asseoir un joueur (pour recopier le plan d’une autre appli, par exemple).</div>' : '') +
      '<b style="font-size:1.15em">Tu préfères jouer à combien par table ?</b><div class="small muted">' + n + ' joueurs inscrits. Voici la répartition pour chaque format ; le conseil est en doré.</div>' +
      SIZES.map(function (z) { var sp = split(n, z); return '<button class="btn block' + (z === best ? ' gold' : '') + '" data-tmact="drawSize" data-v="' + z + '" style="justify-content:space-between;align-items:center;display:flex;gap:10px;text-align:left"><b style="white-space:nowrap">' + z + ' max</b><span style="text-align:right">' + sp.length + ' table' + (sp.length > 1 ? 's' : '') + ' · ' + sp.join(', ') + ' joueurs' + (z === best ? ' · conseillé' : '') + '</span></button>'; }).join('') +
      '<button class="btn block" data-tmact="drawCancel">Annuler</button></div>';
  }
  function draw() {
    var t = T(), live = shuffle(alivePl().slice()), n = live.length; if (!n) return;
    var nt = Math.ceil(n / t.size), base = Math.floor(n / nt), extra = n % nt, k = 0;
    t.buttons = {};
    for (var tb = 1; tb <= nt; tb++) {
      var cnt = base + (tb <= extra ? 1 : 0), seats = shuffle(Array.from({ length: t.size }, function (_, i) { return i + 1; })).slice(0, cnt).sort(function (a, b) { return a - b; });
      seats.forEach(function (st) { live[k].table = tb; live[k].seat = st; k++; });
      t.buttons[tb] = seats[Math.floor(Math.random() * seats.length)];
    }
    t.drawn = true; t.finalSaid = nt === 1; t.pending = []; t.closed = []; t.msg = 'Tirage fait : ' + n + ' joueurs sur ' + nt + ' table' + (nt > 1 ? 's' : '') + ' de ' + t.size + ' places maximum.';
  }
  /* plan de table à la main : tu touches un siège, puis le joueur qui s’y assoit */
  function manStart(size, keep) {
    var t = T(), L = alivePl(), n = L.length; t.size = size;
    var bak = {}; t.players.forEach(function (x) { bak[x.name] = [x.table || null, x.seat || null]; });
    MAN = { bak: bak, bakBtn: JSON.parse(JSON.stringify(t.buttons || {})), wasDrawn: !!t.drawn, sel: null, q: '' };
    if (!keep) L.forEach(function (x) { x.table = null; x.seat = null; });
    var used = L.filter(function (x) { return x.table; }).map(function (x) { return x.table; });
    MAN.nt = Math.max(split(n, size).length, used.length ? Math.max.apply(null, used) : 0);
    if (!keep) t.buttons = {};
  }
  function manUnplaced() { return alivePl().filter(function (x) { return !x.table; }).sort(function (a, b) { return a.name.localeCompare(b.name); }); }
  function manAt(tb, st) { return alivePl().filter(function (x) { return x.table === tb && x.seat === st; })[0]; }
  function manFill() { // les non placés : au hasard, dans les tables les moins remplies
    var t = T(), un = shuffle(manUnplaced());
    un.forEach(function (pl) {
      var best = null, bc = 99;
      for (var tb = 1; tb <= MAN.nt; tb++) { var c = alivePl().filter(function (x) { return x.table === tb; }).length; if (c < t.size && c < bc) { bc = c; best = tb; } }
      if (best == null) { MAN.nt++; best = MAN.nt; }
      var fr = []; for (var st = 1; st <= t.size; st++) if (!manAt(best, st)) fr.push(st);
      pl.table = best; pl.seat = fr[Math.floor(Math.random() * fr.length)];
    });
  }
  function manDone() {
    var t = T(), L = alivePl(), tb = tablesOf(), ids = Object.keys(tb).map(Number).sort(function (a, b) { return a - b; });
    // tables renumérotées sans trou (1, 2, 3…)
    var ren = {}; ids.forEach(function (id, i) { ren[id] = i + 1; });
    var btn = {}; ids.forEach(function (id) { var b = t.buttons && t.buttons[id]; if (!b || !manAt(id, b)) { var ss = tb[id].map(function (x) { return x.seat; }); b = ss[Math.floor(Math.random() * ss.length)]; } btn[ren[id]] = b; });
    L.forEach(function (x) { if (x.table) x.table = ren[x.table]; });
    t.buttons = btn;
    var nt = ids.length, was = MAN.wasDrawn; MAN = null;
    if (!was) { t.drawn = true; t.finalSaid = nt === 1; t.pending = []; t.closed = []; }
    t.manual = true;
    t.msg = 'Plan de table manuel : ' + L.length + ' joueurs sur ' + nt + ' table' + (nt > 1 ? 's' : '') + ' de ' + t.size + ' places maximum.';
  }
  function manCancel() {
    var t = T(); if (!MAN) return;
    t.players.forEach(function (x) { var b = MAN.bak[x.name]; if (b) { x.table = b[0]; x.seat = b[1]; } });
    t.buttons = MAN.bakBtn; MAN = null;
  }
  function manHtml() {
    var esc = U().esc, t = T(), un = manUnplaced(), L = alivePl(), out = '';
    out += '<div class="card stack" style="gap:8px;border-color:var(--gold)"><b style="font-size:1.15em">✋ Plan de table à la main · ' + t.size + ' max</b>' +
      '<div class="small muted">Touche un siège, puis le joueur qui s’y assoit. Touche un siège occupé pour changer ou libérer. « D » = le bouton du donneur.</div>' +
      '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span>Tables :</span><button class="btn" data-tmact="manNt" data-v="-1" aria-label="Une table de moins">−</button><b style="font-size:1.2em">' + MAN.nt + '</b><button class="btn" data-tmact="manNt" data-v="1" aria-label="Une table de plus">+</button>' +
      '<span class="small" style="margin-left:auto;color:' + (un.length ? 'var(--gold)' : 'var(--muted)') + '">' + (un.length ? un.length + ' joueur' + (un.length > 1 ? 's' : '') + ' à placer' : 'Tout le monde est placé ✔') + '</span></div></div>';
    if (MAN.sel) {
      var cur = manAt(MAN.sel[0], MAN.sel[1]), q = (MAN.q || '').toLowerCase();
      var cand = un.filter(function (x) { return !q || x.name.toLowerCase().indexOf(q) >= 0; });
      out += '<div class="card stack tn-ask" id="manPick" style="gap:8px"><b style="font-size:1.15em">Table ' + MAN.sel[0] + ' · siège ' + MAN.sel[1] + (cur ? ' : ' + esc(cur.name) : '') + '</b>' +
        (un.length > 8 ? '<input id="manQ" type="search" autocomplete="off" placeholder="Taper le début du pseudo…" value="' + esc(MAN.q || '') + '" class="tn-in">' : '') +
        '<div class="man-pick">' + cand.map(function (x) { return '<button class="btn" data-tmact="manPut" data-v="' + t.players.indexOf(x) + '">' + esc(x.name) + '</button>'; }).join('') + (cand.length ? '' : '<span class="small muted">' + (un.length ? 'Aucun pseudo ne correspond.' : 'Tout le monde est déjà placé : libère un siège pour déplacer quelqu’un.') + '</span>') + '</div>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap">' + (cur ? '<button class="btn" data-tmact="manFree">Libérer ce siège</button><button class="btn" data-tmact="manDealer">Mettre le bouton (D) ici</button>' : '') + '<button class="btn" data-tmact="manSel" data-v="">Fermer</button></div></div>';
    }
    out += '<div class="tn-tables">';
    for (var id = 1; id <= MAN.nt; id++) {
      var cnt = L.filter(function (x) { return x.table === id; }).length;
      var h = '<div class="tn-table"><div class="tn-felt"><b>Table ' + id + '</b><span>' + cnt + ' / ' + t.size + '</span></div>';
      for (var st = 1; st <= t.size; st++) {
        var ang = Math.PI / 2 + (st - 1) * 2 * Math.PI / t.size, x = 50 + 38 * Math.cos(ang), y = 50 + 44 * Math.sin(ang);
        var pl = manAt(id, st), on = MAN.sel && MAN.sel[0] === id && MAN.sel[1] === st, dB = t.buttons && t.buttons[id] === st;
        h += '<div class="tn-seat" style="left:' + x + '%;top:' + y + '%"><button class="tn-p' + (on ? ' tn-h' : '') + (pl ? '' : ' man-empty') + '" data-tmact="manSel" data-v="' + id + ':' + st + '"><span>' + (pl ? esc(pl.name) : '+ ' + st) + '</span></button>' + (pl ? '<em class="tn-sn">S' + st + '</em>' : '') + (dB && pl ? '<em class="tn-d">D</em>' : '') + '</div>';
      }
      out += h + '</div>';
    }
    out += '</div>';
    out += '<div class="card stack" style="gap:8px">' + (un.length ? '<button class="btn block" data-tmact="manFill">🎲 Placer les ' + un.length + ' autres au hasard</button>' : '') +
      '<button class="btn gold block" data-tmact="manOk">Valider le plan de table</button><button class="btn block" data-tmact="manCancel">Annuler</button></div>';
    return out;
  }
  function freeSeat(tb) { var t = T(), used = {}; alivePl().forEach(function (x) { if (x.table === tb) used[x.seat] = 1; }); var fr = []; for (var i = 1; i <= t.size; i++) if (!used[i]) fr.push(i); return fr.length ? fr[Math.floor(Math.random() * fr.length)] : null; }
  function seatSomewhere(pl) { // la table la moins remplie
    var tb = tablesOf(), ids = Object.keys(tb).map(Number); if (!ids.length) { pl.table = 1; pl.seat = 1; return; }
    ids.sort(function (a, b) { return tb[a].length - tb[b].length || a - b; });
    for (var i = 0; i < ids.length; i++) { var st = freeSeat(ids[i]); if (st) { pl.table = ids[i]; pl.seat = st; return; } }
    var nt = Math.max.apply(null, ids) + 1; pl.table = nt; pl.seat = 1;
  }
  // après une élimination : fermer une table si les joueurs tiennent sur une de moins, sinon équilibrer (écart de 2 ou plus)
  function rebalance() {
    var t = T(), moves = [];
    if (!t.drawn) return moves;
    for (var guard = 0; guard < 50; guard++) {
      var tb = tablesOf(), ids = Object.keys(tb).map(Number), n = alivePl().length;
      if (ids.length > 1 && n <= (ids.length - 1) * t.size) {
        var close = Math.max.apply(null, ids);
        tb[close].slice().forEach(function (pl) { var from = 'table ' + pl.table + ' siège ' + pl.seat; pl.table = null; var others = tablesOf(), oid = Object.keys(others).map(Number).filter(function (x) { return x !== close; }).sort(function (a, b) { return others[a].length - others[b].length; }); for (var i = 0; i < oid.length; i++) { var st = freeSeat(oid[i]); if (st) { pl.table = oid[i]; pl.seat = st; break; } } moves.push(pl.name + ' : ' + from + ' → table ' + pl.table + ' siège ' + pl.seat); });
        moves.unshift('Fermeture de la table ' + close + '.');
        continue;
      }
      if (ids.length < 2) break;
      ids.sort(function (a, b) { return tb[b].length - tb[a].length; });
      var big = ids[0], small = ids[ids.length - 1];
      if (tb[big].length - tb[small].length < 2) break;
      var pl = tb[big][Math.floor(Math.random() * tb[big].length)], from2 = 'table ' + big + ' siège ' + pl.seat, st2 = freeSeat(small);
      pl.table = small; pl.seat = st2; moves.push('Équilibrage : ' + pl.name + ' passe de la ' + from2 + ' à la table ' + small + ' siège ' + st2 + '.');
    }
    var left = alivePl().length;
    if (left > 1 && left <= t.size && Object.keys(tablesOf()).length === 1 && !t.finalSaid) { t.finalSaid = true; moves.push('Table finale !'); }
    return moves;
  }
  var FIND = { q: '', listening: false, msg: '' }, KO = null, MSHEET = false, STOP = null, STOPMSG = '', FULL = false;
  function endBreak() { if (!ST.brk) return; ST.brk = null; ST.since = Date.now(); awake(true); beep(3); say('Fin de la pause, retour aux tables.'); }
  // changements de place : on compare les places avant et après, pour lister clairement qui doit bouger
  function snap() { var o = {}; alivePl().forEach(function (x) { o[x.name] = [x.table, x.seat]; }); return o; }
  function noteMoves(before, why) {
    var t = T(), after = snap(), list = [], tbBefore = {}, tbAfter = {};
    Object.keys(before).forEach(function (n) { if (before[n][0]) tbBefore[before[n][0]] = 1; });
    Object.keys(after).forEach(function (n) { if (after[n][0]) tbAfter[after[n][0]] = 1; });
    Object.keys(after).forEach(function (n) { var a = after[n], b = before[n]; if (!a[0]) return; if (!b || !b[0]) list.push({ name: n, ft: null, fs: null, tt: a[0], ts: a[1], why: why || 'arrivée' }); else if (b[0] !== a[0] || b[1] !== a[1]) list.push({ name: n, ft: b[0], fs: b[1], tt: a[0], ts: a[1], why: why || 'équilibrage' }); });
    var closed = Object.keys(tbBefore).filter(function (k) { return !tbAfter[k]; }).map(Number);
    if (!list.length) return 0;
    var at = Date.now();
    list.forEach(function (m) { m.at = at; if (closed.indexOf(m.ft) >= 0) m.why = 'fermeture de la table ' + m.ft; });
    list.sort(function (a, b) { return a.tt - b.tt || a.ts - b.ts; });
    t.pending = (t.pending || []).filter(function (m) { return !list.some(function (x) { return x.name === m.name; }); }).concat(list);
    t.closed = (t.closed || []).concat(closed);
    t.moveLog = (t.moveLog || []).concat(list);
    MSHEET = true; try { beep(2); } catch (e) {}
    return list.length;
  }
  function movesHtml(inSheet) {
    var ui = U(), t = T(), P = t.pending || []; if (!P.length) return '';
    var cl = (t.closed || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    return '<div class="card stack tn-moves"><b style="font-size:1.15em">⚠ ' + P.length + ' changement' + (P.length > 1 ? 's' : '') + ' de place</b>' +
      (cl.length ? '<div class="tn-closed">Table' + (cl.length > 1 ? 's' : '') + ' ' + cl.join(', ') + ' fermée' + (cl.length > 1 ? 's' : '') + '</div>' : '') +
      P.map(function (m) { return '<div class="tn-mv"><b>' + ui.esc(m.name) + '</b><span>' + (m.ft ? 'T' + m.ft + ' · S' + m.fs : 'nouveau') + '</span><em>→</em><span class="tn-to">Table ' + m.tt + ' · siège ' + m.ts + '</span></div>'; }).join('') +
      '<div class="row" style="gap:8px"><button class="btn gold" data-tmact="movesDone" style="flex:1">Fait, les joueurs sont installés</button>' + (inSheet ? '<button class="btn" data-tmact="movesLater">Plus tard</button>' : '') + '</div></div>';
  }
  function lvlNow() { var s = live(), l = s.L[s.idx]; if (!l) return ''; return l.pause ? 'pendant la pause' : 'niveau ' + l.n + ' (' + fmt(l.sb) + ' / ' + fmt(l.bb) + ')'; }
  function koPanel() {
    var ui = U(), t = T(), pk = t.players[KO]; if (!pk || pk.out) return '';
    var others = alivePl().filter(function (x) { return x !== pk; }).sort(function (a, b) { return (a.table || 0) - (b.table || 0) || a.name.localeCompare(b.name, 'fr'); });
    var same = others.filter(function (x) { return x.table === pk.table; }), rest = others.filter(function (x) { return x.table !== pk.table; });
    return '<div class="card stack" style="border-color:var(--gold)"><b style="font-size:1.2em">❌ ' + ui.esc(pk.name) + ' sort</b>' +
      (t.holder && pk.name.toLowerCase() === t.holder.toLowerCase() ? '<div style="color:var(--gold)">C’est la tête mise à prix : son éliminateur gagne ' + (window.PA_LEAGUE ? window.PA_LEAGUE.BONUS : 2) + ' points.</div>' : '') +
      '<div class="small muted">Table ' + pk.table + ', siège ' + pk.seat + ' · ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + lvlNow() + '</div>' +
      fxRow() + '<b>Éliminé par :</b><div class="tn-pick">' + same.map(function (x) { return '<button class="tn-kb" data-tmact="koBy" data-v="' + t.players.indexOf(x) + '">' + ui.esc(x.name) + '</button>'; }).join('') + '<button class="tn-kb tn-kb-q" data-tmact="koBy" data-v="">Je ne sais pas</button></div>' +
      (rest.length ? '<div class="row" style="gap:8px;flex-wrap:nowrap"><select id="koBy" style="flex:1;min-width:0;min-height:48px;background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:4px 10px;font:inherit;font-size:1em"><option value="-">Un joueur d’une autre table…</option>' +
        rest.map(function (x) { return '<option value="' + t.players.indexOf(x) + '">' + ui.esc(x.name) + ' (table ' + x.table + ')</option>'; }).join('') + '</select><button class="btn gold" data-tmact="koOk">Valider</button></div>' : '') +
      '<button class="btn" data-tmact="koCancel">Annuler</button></div>';
  }
  // sortie : 1er toucher « Sortie », 2e toucher le joueur, 3e celui qui l'élimine
  function pickPanel() {
    var ui = U(), t = T(), tb = tablesOf(), ids = Object.keys(tb).map(Number).sort(function (a, b) { return a - b; });
    return '<div class="card stack" style="border-color:#e0464c"><b style="font-size:1.2em">❌ Qui sort ?</b>' + ids.map(function (id) {
      return '<div class="tn-pick-h">Table ' + id + '</div><div class="tn-pick">' + tb[id].slice().sort(function (a, b) { return a.seat - b.seat; }).map(function (q) { return '<button class="tn-kb" data-tmact="ko" data-v="' + t.players.indexOf(q) + '"><small>' + q.seat + '</small> ' + ui.esc(q.name) + '</button>'; }).join('') + '</div>';
    }).join('') + '<button class="btn" data-tmact="koCancel">Annuler</button></div>';
  }
  // arrêter un tournoi en cours : annuler, ou classer les joueurs restants selon leur tapis
  function stopCard(t) {
    var ui = U(), c = cfg(), al = alivePl().slice().sort(function (a, b) { return (a.table || 0) - (b.table || 0) || (a.seat || 0) - (b.seat || 0); });
    var h = '<div class="card stack" style="border-color:#e0464c"><b>Pause, suspension, arrêt</b>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-tmact="brk" data-v="10">☕ Pause imprévue 10 min</button><button class="btn" data-tmact="susp">⏸ Suspendre la soirée</button></div>' +
      '<div class="small muted">Suspendre : tout est gardé, tu reprends quand tu veux, même un autre jour. Arrivées tardives : ' + (c.lateEnd === 'none' ? 'sans limite' : 'jusqu’à la fin de la 1re pause') + ' <button class="btn" data-tmact="lateMode">' + (c.lateEnd === 'none' ? 'Limiter à la 1re pause' : 'Sans limite') + '</button></div>' +
      '<button class="btn block" data-tmact="stopT" style="border-color:#e0464c">' + (STOP ? 'Fermer' : '⏹ Arrêter le tournoi…') + '</button>';
    if (STOP === 'menu') h += '<button class="btn block" data-tmact="stopStacks">Arrêter maintenant et classer les joueurs restants selon leur tapis</button><button class="btn block" data-tmact="stopAnnul">Annuler le tournoi (rien au classement)</button><div class="small muted">Pour revenir à un moment précis de la soirée : « Copies de secours » plus bas.</div>';
    if (STOP === 'stacks') h += '<div class="small muted">Compte les jetons de chaque joueur encore en jeu. Le plus gros tapis termine 1er, le plus petit ' + al.length + 'e.</div>' + al.map(function (q) { var i = t.players.indexOf(q); return '<div class="tn-set"><span>' + ui.esc(q.name) + ' <small class="muted">T' + q.table + ' · S' + q.seat + '</small></span><input id="stk' + i + '" type="number" inputmode="numeric" min="0" class="tn-in" style="width:140px" placeholder="jetons"></div>'; }).join('') +
      (STOPMSG ? '<div class="small" style="color:#e0464c">' + STOPMSG + '</div>' : '') + '<div class="row" style="gap:8px"><button class="btn gold" data-tmact="stopRank" style="flex:1">Classer et terminer</button><button class="btn" data-tmact="stopCancel">Annuler</button></div>';
    return h + '</div>';
  }
  function lastOuts(n) { return T().players.filter(function (x) { return x.out; }).sort(function (a, b) { return (b.koAt || 0) - (a.koAt || 0) || a.place - b.place; }).slice(0, n); }
  function lastOutsHtml() {
    var ui = U(), t = T(), L = lastOuts(3); if (!L.length) return '';
    return '<div class="card stack tn-last"><b>Dernières sorties</b>' + L.map(function (x) { var i = t.players.indexOf(x); return '<div class="tn-row tn-out"><i>' + x.place + '</i><span><b>' + ui.esc(x.name) + '</b><small>' + (x.koBy ? 'par ' + ui.esc(x.koBy) + ' · ' : '') + (x.koAt ? '' + new Date(x.koAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '') + (x.prize ? ' · ' + eur(x.prize) : '') + '</small></span><button class="btn" data-tmact="unko" data-v="' + i + '">Annuler</button></div>'; }).join('') + '</div>';
  }
  // la soirée en 4 étapes
  function stepOf(t) { if (t.drawn && t.players.length > 1 && alivePl().length === 1) return 3; if (t.drawn) return 2; return t.players.length >= 2 ? 1 : 0; }
  function stepsHtml(t) {
    var k = stepOf(t), N = [['Inscriptions', 'joueurs'], ['Tirage', 'tables'], ['Jeu', 'tables'], ['Fin', 'tables']], nOut = t.players.filter(function (x) { return x.out; }).length;
    var tip = ['Touche les présents dans « Les habitués » ou tape les pseudos.', (MAN ? 'Place chaque joueur sur le plan (onglet Tables), puis « Valider le plan de table ».' : t.players.length + ' inscrits. Quand tout le monde est là : <button class="btn gold tn-tipbtn" data-tmact="draw">Tirer les tables</button>'), nOut ? '' : 'Lance le chrono. À chaque élimination : « ❌ Sortie », le joueur, puis qui l’a sorti.', ''][k];
    return '<div class="tn-steps">' + N.map(function (n, i) { return '<button class="' + (i < k ? 'ok' : i === k ? 'on' : '') + '" data-tmact="tab" data-v="' + n[1] + '"><i>' + (i < k ? '✓' : i + 1) + '</i>' + n[0] + '</button>'; }).join('<em>›</em>') + '</div>' + (tip ? '<div class="tn-tip">' + tip + '</div>' : '');
  }
  // fin : podium, enregistrement, envoi
  function finHtml(t) {
    var ui = U(), LG = window.PA_LEAGUE, pay = payout(t), pod = [alivePl()[0]].concat(t.players.filter(function (x) { return x.out; }).sort(function (a, b) { return a.place - b.place; }).slice(0, 2));
    var h = '<div class="card stack tn-fin"><div class="tn-fin-t">🏆 Fin du tournoi</div><div class="tn-pod">' + pod.map(function (x, i) { return '<div class="tp' + (i + 1) + '"><i>' + ['🥇', '🥈', '🥉'][i] + '</i><b>' + ui.esc(x.name) + '</b><span>' + (i + 1) + (i ? 'e' : 'er') + (pay[i] ? ' · ' + eur(pay[i].amt) : '') + '</span></div>'; }).join('') + '</div>';
    if (LG && t.saved && t.dirty) h += '<div class="tn-msg">Le tournoi a été corrigé depuis l’enregistrement.</div><button class="btn gold block" data-tmact="saveLeague">Mettre à jour le classement</button>';
    if (LG) h += t.saved ? '<div class="tn-done">✓ Tournoi enregistré au classement</div>' + sendCard(t)
      : '<button class="btn gold block" data-tmact="saveLeague">1. Enregistrer au classement</button><div class="small muted" style="text-align:center">Ensuite : 2. envoyer le résultat au groupe.</div>';
    return h + '<button class="btn block" data-tmact="newT">Nouveau tournoi</button></div>';
  }
  function findHtml() {
    var ui = U(), t = T(), V = window.PA_VOICE, n = V ? V.norm(FIND.q) : FIND.q.toLowerCase();
    if (!t.players.length) return '<div class="small muted">Inscris d’abord les joueurs.</div>';
    if (!n) return '<div class="small muted">Tape le début d’un pseudo' + (V && V.ok() ? ' ou touche le micro et dis-le' : '') + '.</div>';
    var hit = t.players.filter(function (x) { return (V ? V.norm(x.name) : x.name.toLowerCase()).indexOf(n) >= 0; }).slice(0, 8);
    if (!hit.length) return '<div class="small muted">Aucun inscrit ne correspond à « ' + ui.esc(FIND.q) + ' ».</div>';
    return hit.map(function (x) { var i = t.players.indexOf(x);
      return '<div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span><b>' + ui.esc(x.name) + '</b> <span class="small muted">' + (x.out ? 'éliminé, ' + x.place + 'e' : (x.table ? 'table ' + x.table + ', siège ' + x.seat : 'pas encore placé')) + '</span></span><span class="row" style="gap:6px">' +
        (x.out ? '<button class="btn" data-tmact="reentry" data-v="' + i + '">Re-entry</button><button class="btn" data-tmact="unko" data-v="' + i + '">Annuler</button>' : '<button class="btn gold" data-tmact="ko" data-v="' + i + '">Éliminé</button>') + '</span></div>'; }).join('');
  }
  var TAB = null, ROSTER = false;
  function clearSheet() { try { document.querySelectorAll('body > .tn-sheet, body > .tn-sheet-bg').forEach(function (el) { el.parentNode.removeChild(el); }); } catch (e) {} }
  window.addEventListener('hashchange', function () { if (!/^#tournoi/.test(location.hash)) { KO = null; clearSheet(); } if (!/^#minuteur/.test(location.hash)) EDIT = false; });
  // tête mise à prix : le vainqueur du dernier tournoi du même type ; absent ce soir → le 2e, puis le 3e…
  // figée dès que la prime est tombée
  function syncHolder(t) {
    var LG = window.PA_LEAGUE; if (!LG || !t) return;
    if (t.players.some(function (x) { return x.bountyFrom; })) return;
    var h = LG.holderInfo ? LG.holderInfo(t.type || 'mercredi', t.date || LG.today(), t.players.map(function (x) { return x.name; })) : null;
    t.holder = h ? h.name : null; t.holderFor = h && h.rank > 1 ? h.first : null; t.holderRank = h ? h.rank : 0;
  }
  function tournoiView() {
    var ui = U(), t = T(), s = live(), c = cfg(), LG = window.PA_LEAGUE, esc = ui.esc;
    if (LG) { t.date = t.date || LG.today(); t.type = t.type || ({ 3: 'mercredi', 5: 'deep' }[new Date(t.date + 'T12:00:00').getDay()] || 'libre'); } syncHolder(t);
    var tab = TAB || (t.drawn ? 'tables' : 'joueurs');
    var typeName = LG ? { mercredi: 'Tournoi du mercredi', deep: 'Deep du vendredi', libre: 'Hors championnat' }[t.type] : 'Tournoi';
    var dateTxt = t.date ? t.date.split('-').reverse().join('/') : '';
    var out = '<div class="stack tn">';
    // ---- en-tête : la table de jeu, le minuteur ----
    var lv = s.L[s.idx], run = !!ST.since, chips = chipsInPlay(), avg = t.left > 0 ? chips / t.left : 0, bb = curBB(s);
    out += '<div class="tn-hero">' +
      '<div class="tn-top"><button class="tn-ghost" data-act="nav" data-v="home" aria-label="Accueil">‹</button><div class="tn-title"><span class="tn-badge tn-' + (t.type || 'mercredi') + '">' + (t.type === 'deep' ? 'Deep ×1,5' : t.type === 'libre' ? 'Hors championnat' : 'Championnat') + '</span><b>' + typeName + '</b><span>' + dateTxt + '</span></div><a class="tn-ghost" href="#classement" aria-label="Classement">🏆</a></div>';
    if (lv) {
      out += '<div class="tn-lvl">' + (lv.pause ? 'Pause' : 'Niveau ' + lv.n) + '</div>' + (BLED && !lv.pause ? blEditor(s) : (lv.pause ? '<div class="tn-blinds">Pause</div>' : '<button class="tn-blinds tn-bl-btn" data-tmact="blEdit" title="Toucher pour modifier les blindes">' + fmt(lv.sb) + ' / ' + fmt(lv.bb) + '<span class="tn-bl-pen">✏️</span></button>') + (lv.ante ? '<div class="tn-ante">' + anteTxt(lv) + '</div>' : '')) +
        '<div class="tn-clock" id="tmClock2">' + mmss(s.rem) + '</div><div class="tn-next">' + nextInfo(s) + '</div>' +
        '<div class="tn-ctrl"><button data-tmact="prev" aria-label="Niveau précédent">⏮</button><button data-tmact="minus">−1</button><button class="tn-play" data-tmact="toggle">' + (run ? '❚❚ Pause' : (ST.brk || ST.idx || ST.rem !== s.L[0].min * 60 ? '▶ Reprendre' : '▶ Lancer')) + '</button><button data-tmact="plus">+1</button><button data-tmact="next" aria-label="Niveau suivant">⏭</button></div>' +
        '<div class="tn-links"><a class="tn-big" href="#ecran">📺 Écran télé ›</a>' + (canCast() ? '<button class="tn-big tn-vb" data-tmact="cast">📡 Diffuser sur la télé</button>' : '') + '<a class="tn-big" href="#minuteur">Minuteur ›</a><a class="tn-big" href="#guide?g=soiree">❓ Aide</a><button class="tn-big tn-vb" data-tmact="voice">' + (vOn() ? '🔊 Voix' : '🔇 Voix') + '</button>' + (RM.on ? '<button class="tn-big tn-vb" data-tmact="tab" data-v="reglages">📱 Télécommande ' + RM.code + '</button>' : '') + '</div>';
    }
    out += '</div>';
    if (ST.brk) out += '<div class="card stack tn-brk"><b style="font-size:1.3em">☕ Pause · reprise dans <span id="tnBrk">' + mmss(Math.max(0, (ST.brk.until - Date.now()) / 1000)) + '</span></b><div class="small muted">Le niveau en cours est arrêté et reprendra où il en était. ' + (ST.brk.pzNo ? 'C’est la pause prévue, prise plus tôt : elle n’aura plus lieu plus tard.' : 'La structure ne change pas.') + '</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-tmact="brk" data-v="5">+5 min</button><button class="btn gold" data-tmact="brkEnd">▶ Reprendre maintenant</button></div></div>';
    else if (t.suspAt && !ST.since) out += '<div class="card stack tn-brk"><b>⏸ Tournoi suspendu le ' + new Date(t.suspAt).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' à ' + new Date(t.suspAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '</b><div class="small muted">Tables, sorties et chrono sont gardés tels quels.</div><button class="btn gold block" data-tmact="toggle">▶ Reprendre le tournoi</button></div>';
    else if (t.drawn && alivePl().length > 1 && run) out += '<div class="row tn-pz" style="gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn" data-tmact="brk" data-v="10">☕ Pause imprévue 10 min</button><button class="btn" data-tmact="brk" data-v="5">☕ 5 min</button></div>';
    if (!ST.brk && t.drawn && alivePl().length > 1) { var pzI = nextPauseIdx(s); if (pzI > 0) { var befN = null; for (var q0 = pzI - 1; q0 >= 0; q0--) if (!s.L[q0].pause) { befN = s.L[q0].n; break; }
      out += '<div class="card stack" style="gap:8px"><div class="small"><b>Pause prévue</b> (' + s.L[pzI].min + ' min) après le niveau ' + befN + (isWed() ? ' · le mercredi, l’ante commence après la première pause et suit son déplacement' : '') + '</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" data-tmact="pzNow">☕ La prendre maintenant</button>' + (pzI - 1 > s.idx && !s.L[pzI - 1].pause ? '<button class="btn" data-tmact="pzMove" data-v="-1">◀ Un niveau plus tôt</button>' : '') + (s.L[pzI + 1] && !s.L[pzI + 1].pause ? '<button class="btn" data-tmact="pzMove" data-v="1">Un niveau plus tard ▶</button>' : '') + '</div></div>'; } }
    var ended = stepOf(t) === 3;
    out += stepsHtml(t);
    if (ended) out += finHtml(t);
    if (!ended) out += '<div class="tn-rules" id="tnRules">' + rulesInner(s, t) + '</div>';
    // ---- chiffres clés ----
    out += '<div class="tn-stats"><div><span>Joueurs</span><b>' + t.left + '<small> / ' + (t.entrants + t.re) + '</small></b></div><div><span>Jetons en jeu</span><b>' + fmt(chips) + '</b></div><div><span>Tapis moyen</span><b>' + (avg ? fmt(Math.round(avg)) : '—') + '</b>' + (avg && bb ? '<small>' + Math.round(avg / bb) + ' BB</small>' : '') + '</div></div>';
    // ---- tête mise à prix ----
    if (LG && t.type !== 'libre' && t.holder) {
      var hIn = t.players.some(function (x) { return x.name.toLowerCase() === t.holder.toLowerCase() && !x.out; });
      out += '<div class="tn-wanted"><div class="tn-wanted-t">Tête mise à prix</div><div class="tn-wanted-n">' + esc(t.holder) + '</div><div class="tn-wanted-s">' + (hIn ? '+' + LG.BONUS + ' points pour qui l’élimine' : 'pas en jeu ce soir') + (t.holderFor ? '<br>à la place de ' + esc(t.holderFor) + ', absent ce soir' : '') + '</div></div>';
    }
    if (DRAWASK && alivePl().length) out += askHtml();
    if (t.msg) out += '<div class="tn-msg">' + t.msg + '</div>';
    out += movesHtml(false);
    // ---- onglets ----
    var canKO = t.drawn && alivePl().length > 1;
    out += '<div class="tn-stick" id="tnStick">' + (lv ? '<div class="tn-mini"><b>' + (lv.pause ? 'Pause' : 'Niv. ' + lv.n + ' · ' + fmt(lv.sb) + ' / ' + fmt(lv.bb)) + '</b><span class="tn-clk" id="tmClock3">' + mmss(s.rem) + '</span><button data-tmact="toggle" aria-label="Lancer ou mettre en pause">' + (run ? '❚❚' : '▶') + '</button>' + (canKO ? '<button class="tn-mko" data-tmact="koPick">❌ Sortie</button>' : '') + '</div>' : '') + '<div class="tn-tabs">' + [['tables', 'Tables'], ['joueurs', 'Joueurs'], ['reglages', 'Réglages']].map(function (o) { return '<button class="' + (tab === o[0] ? 'on' : '') + '" data-tmact="tab" data-v="' + o[0] + '">' + o[1] + (o[0] === 'joueurs' && t.players.length ? ' <small>' + t.players.length + '</small>' : '') + '</button>'; }).join('') + '</div></div>';
    if (tab === 'tables') {
      if (canKO) out += '<button class="btn block tn-ko-big" data-tmact="koPick">❌ Sortie d’un joueur</button>' + lastOutsHtml();
      if (t.players.length) out += '<div class="tn-search"><input id="tnFind" type="search" autocomplete="off" placeholder="Trouver un joueur…" value="' + esc(FIND.q) + '">' + (window.PA_VOICE ? window.PA_VOICE.mic('data-tmact="findMic"', FIND.listening) : '') + '</div>' + (FIND.msg ? '<div class="small" style="color:var(--gold)">' + esc(FIND.msg) + '</div>' : '') + '<div id="tnFound" class="stack" style="gap:8px">' + (FIND.q ? findHtml() : '') + '</div>';
      if (MAN) out += manHtml();
      else if (!t.drawn) out += '<div class="tn-empty">' + (t.players.length ? '<b>' + t.players.length + ' inscrits</b><span>Les tables ne sont pas encore tirées.</span><button class="btn gold" data-tmact="draw">Tirer les tables et les sièges</button>' : '<b>Pas encore de joueurs</b><span>Inscris-les dans l’onglet Joueurs.</span><button class="btn gold" data-tmact="tab" data-v="joueurs">Inscrire les joueurs</button>') + '</div>';
      else {
        var tb = tablesOf(), ids = Object.keys(tb).map(Number).sort(function (a, b) { return a - b; });
        out += '<div class="small muted" style="text-align:center">Touche le joueur qui sort. Les tables s’équilibrent et se ferment toutes seules.</div><div class="tn-tables">' + ids.map(function (id) {
          var h = '<div class="tn-table"><div class="tn-felt"><b>Table ' + id + '</b><span>' + tb[id].length + ' / ' + t.size + '</span></div>';
          for (var st = 1; st <= t.size; st++) {
            var ang = Math.PI / 2 + (st - 1) * 2 * Math.PI / t.size, x = 50 + 38 * Math.cos(ang), y = 50 + 44 * Math.sin(ang);
            var pl = tb[id].filter(function (q) { return q.seat === st; })[0], dB = t.buttons && t.buttons[id] === st;
            var isH = pl && t.holder && pl.name.toLowerCase() === t.holder.toLowerCase(), isM = pl && (t.pending || []).some(function (m) { return m.name === pl.name; });
            h += '<div class="tn-seat" style="left:' + x + '%;top:' + y + '%">' + (pl ? '<button class="tn-p' + (isH ? ' tn-h' : '') + (isM ? ' tn-moved' : '') + '" data-tmact="ko" data-v="' + t.players.indexOf(pl) + '"><span>' + esc(pl.name) + '</span></button><em class="tn-sn">S' + st + '</em>' : '<span class="tn-free">' + st + '</span>') + (dB && pl ? '<em class="tn-d">D</em>' : '') + '</div>';
          }
          return h + '</div>';
        }).join('') + '</div>';
        var SL = seatList();
        out += '<details class="card tn-seats"' + (SEATS ? ' open' : '') + '><summary data-tmact="seatsToggle" style="cursor:pointer"><b>📋 Liste des places</b> <span class="small muted">· ' + SL.length + ' joueurs, par ordre alphabétique</span></summary>' +
          '<div class="tn-seatlist">' + SL.map(function (x) { return '<div><span>' + esc(x.name) + '</span><b>Table ' + x.table + ' · siège ' + x.seat + '</b></div>'; }).join('') + '</div>' +
          '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn gold" data-tmact="seatsShare" style="flex:1">📤 Envoyer la liste (WhatsApp…)</button><button class="btn" data-tmact="seatsTv" style="flex:1">' + (t.seatsTv ? '📺 Retirer de l’écran télé' : '📺 Afficher sur l’écran télé') + '</button></div></details>' +
          '<button class="btn block" data-tmact="print">Imprimer le plan des tables</button><button class="btn block" data-tmact="manEdit">✋ Modifier le plan à la main</button>';
      }
    } else if (tab === 'joueurs') {
      out += '<div class="card stack"><b>Inscrire</b><textarea id="tnNames" rows="3" class="tn-in" placeholder="Un pseudo par ligne (ou séparés par des virgules)"></textarea><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" data-tmact="addNames" style="flex:1">Inscrire</button>' + ((window.PA.player() || {}).opps && window.PA.player().opps.length ? '<button class="btn" data-tmact="addOpps">Mes adversaires du club</button>' : '') + '</div>' +
        (t.players.length && !t.drawn ? '<button class="btn gold block" data-tmact="draw">Tirer les tables et les sièges</button>' : '') + '</div>';
      var regs = regulars();
      if (regs.length) out += '<div class="card stack"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><b>Les habitués · un toucher = présent</b>' + (window.PA_GUIDE ? window.PA_GUIDE.link('joueurs') : '') + '<span class="small muted">' + regs.filter(function (r) { return inT(r.name); }).length + ' / ' + regs.length + '</span></div><div class="tn-regs">' + regs.map(function (r, i) {
        var on = inT(r.name); return '<button class="tn-reg' + (on ? ' on' : '') + '" data-tmact="reg" data-v="' + i + '">' + (on ? '✓ ' : '') + esc(r.name) + (r.n ? '<small>' + r.n + '</small>' : '') + '</button>';
      }).join('') + '</div><div class="tn-newm"><input id="tnNewM" type="text" class="tn-in" maxlength="30" placeholder="Pseudo du nouveau membre" autocomplete="off"><button class="btn gold" data-tmact="addMember">＋ Ajouter au club</button></div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-tmact="regAll">Tout le club présent</button><button class="btn" data-tmact="rosterEdit">' + (ROSTER ? 'Fermer' : 'Modifier la liste du club') + '</button></div>' +
        (ROSTER && window.PA_LEAGUE ? '<div class="stack" style="gap:8px"><textarea id="tnRoster" rows="8" class="tn-in" style="width:100%">' + esc(window.PA_LEAGUE.roster().join('\n')) + '</textarea><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" data-tmact="rosterSave" style="flex:1">Enregistrer la liste</button><label class="btn" style="flex:1;text-align:center;cursor:pointer">Importer un .txt<input id="tnRosterFile" type="file" accept=".txt,text/plain" style="display:none"></label></div><div class="small muted">Un pseudo par ligne. Les joueurs déjà venus au championnat restent proposés même s’ils ne sont plus dans la liste.</div></div>' : '') +
        '<div class="small muted">Le chiffre = tournois joués au championnat. ' + (t.drawn ? 'Tables tirées : un nouveau présent est placé à la table la moins remplie.' : 'Retouche un nom pour le retirer.') + '</div></div>';
      var inG = t.players.filter(function (x) { return !x.out; }).sort(function (a, b) { return (a.table || 99) - (b.table || 99) || (a.seat || 0) - (b.seat || 0); });
      var outL = t.players.filter(function (x) { return x.out; }).sort(function (a, b) { return a.place - b.place; });
      if (inG.length) out += '<div class="card stack"><b>En jeu · ' + inG.length + '</b>' + inG.map(function (x) { var i = t.players.indexOf(x); return '<div class="tn-row"><i>' + esc(x.name.charAt(0).toUpperCase()) + '</i><span><b>' + esc(x.name) + '</b><small>' + (x.table ? 'Table ' + x.table + ' · siège ' + x.seat : 'pas encore placé') + (x.entries > 1 ? ' · ' + x.entries + ' entrées' : '') + (x.bonus ? ' · prime +' + x.bonus : '') + '</small></span>' + (t.drawn ? '<button class="btn" data-tmact="rmP" data-v="' + i + '" title="Inscrit par erreur : retirer sans place ni points" aria-label="Retirer">✕</button><button class="btn" data-tmact="ko" data-v="' + i + '">Sorti</button>' : '<button class="btn" data-tmact="delP" data-v="' + i + '" aria-label="Retirer">✕</button>') + '</div>'; }).join('') + '</div>';
      if (outL.length) out += '<div class="card stack"><b>Éliminés · ' + outL.length + '</b>' + outL.map(function (x) { var i = t.players.indexOf(x); return '<div class="tn-row tn-out"><i>' + x.place + '</i><span><b>' + esc(x.name) + '</b><small>' + (x.koBy ? 'par ' + esc(x.koBy) : '') + (x.koAt ? ' · ' + new Date(x.koAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '') + (x.koLevel ? ' · ' + x.koLevel : '') + '</small></span><button class="btn" data-tmact="reentry" data-v="' + i + '">Re-entry</button><button class="btn" data-tmact="unko" data-v="' + i + '" aria-label="Annuler">↺</button></div>'; }).join('') + '</div>';
      var ML = t.moveLog || [];
      if (ML.length) out += '<details class="card"><summary style="cursor:pointer"><b>Historique des déplacements · ' + ML.length + '</b></summary><div class="stack" style="gap:6px;margin-top:8px">' + ML.slice().reverse().map(function (m) { return '<div class="small">' + new Date(m.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' · <b>' + esc(m.name) + '</b> : ' + (m.ft ? 'table ' + m.ft + ' siège ' + m.fs : 'nouveau') + ' → table ' + m.tt + ' siège ' + m.ts + ' <span class="muted">(' + m.why + ')</span></div>'; }).join('') + '</div></details>';
      out += countersHtml();
    } else {
      var cin = function (id, v, lab) { return '<div class="tn-set"><span>' + lab + '</span><input id="' + id + '" type="number" inputmode="numeric" min="0" value="' + v + '" class="tn-in" style="width:130px"></div>'; };
      out += '<div class="card stack"><b>Le tournoi</b>' + (LG ? '<div class="seg">' + Object.keys(LG.TYPES).map(function (k) { return '<button class="' + (t.type === k ? 'on' : '') + '" data-tmact="ttype" data-v="' + k + '">' + LG.TYPES[k].short + (k === 'deep' ? ' ×1,5' : '') + '</button>'; }).join('') + '</div><div class="tn-set"><span>Date</span><input id="tnDate" type="date" value="' + t.date + '" class="tn-in"></div>' : '') +
        (t.drawn ? '<div class="small muted">Tables de ' + t.size + ' places maximum.</div><button class="btn block" data-tmact="draw">Refaire le tirage des tables</button>' : '<div class="small muted">Le nombre de joueurs par table (6, 8, 9 ou 10 max) se choisit au moment du tirage.</div>') + '</div>' +
        '<div class="card stack"><div class="row" style="justify-content:space-between;gap:8px"><b>La dotation</b>' + (window.PA_GUIDE ? window.PA_GUIDE.link('lots') : '') + '</div><div class="small muted">Valeur totale des lots (bons, lots…). Laisse 0 s’il n’y en a pas.</div>' + cin('tnPrize', t.prize || 0, 'Dotation (€)') + cin('tnPaid', t.paid || 0, 'Places récompensées (0 = auto : ' + paidAuto(t.players.length || t.entrants || 0) + ')') + (payout(t).length ? '<div class="tn-pay">' + payout(t).map(function (p) { return '<span><b>' + p.place + (p.place === 1 ? 'er' : 'e') + '</b>' + eur(p.amt) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
        '<div class="card stack"><b>Re-entry, add-on, jetons</b><div class="small muted">Annoncés à la voix et affichés sur l’écran télé. 0 = pas de règle.</div>' + cin('tnReEnd', c.reEnd || 0, 'Re-entry jusqu’à la fin du niveau') + cin('tnAddP', c.addPause || 0, 'Add-on à la pause n°') +
        '<div class="tn-set"><span>Retrait des petits jetons</span><input id="tnColor" type="text" value="' + esc(c.colorUp || '') + '" placeholder="25 au niveau 8, 100 au niveau 14" class="tn-in" style="width:230px"></div></div>' +
        '<div class="card stack"><b>Les jetons</b>' + cin('tnChips', c.chips, 'Tapis de départ') + cin('tnRe', c.reStack, 'Re-entry (0 = départ)') + cin('tnAdd', c.addStack, 'Add-on (0 = départ)') + '</div>' +
        rmCard() + '<div class="card stack"><b>Les annonces</b><div class="small muted">La voix annonce chaque niveau, la dernière minute, les pauses, les éliminations, la prime et les changements de place.</div>' + voiceBtn() + '</div>' + fxCard() +
        '<div class="card stack"><b>Les niveaux</b><button class="btn block" data-tmact="editFromT">⚙️ Structure · 📂 Mes structures (charger, modifier)</button><a class="btn block" href="#minuteur">Minuteur en grand écran</a></div>' +
        (t.drawn && alivePl().length > 1 ? stopCard(t) : '<button class="btn block" data-tmact="newT">Nouveau tournoi (tout effacer)</button>');
    }
    out += bakCard();
    out += '</div>';
    // ---- élimination : panneau du bas ----
    // le panneau d’élimination est placé hors de la page (au-dessus de la barre de navigation)
    clearSheet();
    var sheet = KO === 'pick' ? pickPanel() : KO !== null ? koPanel() : (MSHEET && (t.pending || []).length ? movesHtml(true) : '');
    if (sheet) setTimeout(function () { clearSheet(); var bg = document.createElement('div'); bg.className = 'tn-sheet-bg'; bg.setAttribute('data-tmact', KO !== null ? 'koCancel' : 'movesLater'); var sh = document.createElement('div'); sh.className = 'tn-sheet'; sh.innerHTML = sheet; document.body.appendChild(bg); document.body.appendChild(sh); }, 0);
    return ui.shell('club', out);
  }
  function schedule(L) { var t = 0; return L.map(function (l) { var st = t; t += l.min; return st; }); }
  function hm(m) { var h = Math.floor(m / 60), r = m % 60; return h + ' h ' + (r < 10 ? '0' : '') + r; }
  function fmt(x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function live() {
    var L = levels(); if (!L.length) return { L: L, idx: 0, rem: 0 };
    var idx = Math.min(ST.idx, L.length - 1), rem = ST.rem;
    if (ST.since) {
      rem -= (Date.now() - ST.since) / 1000;
      while (rem <= 0 && idx < L.length - 1) { idx++; rem += L[idx].min * 60; }
      if (rem < 0) rem = 0;
    }
    return { L: L, idx: idx, rem: rem };
  }
  function keepScroll(fn) { var y = window.scrollY || 0; fn(); try { window.scrollTo(0, y); } catch (e) {} }
  function freeze() { var s = live(); ST.idx = s.idx; ST.rem = s.rem; ST.since = ST.since ? Date.now() : null; save(); }
  // iPhone : le son et la voix ne marchent qu'après un premier toucher ; on les « déverrouille » au premier clic
  var ACTX = null, UNLOCK = false;
  function actx() { try { if (!ACTX) ACTX = new (window.AudioContext || window.webkitAudioContext)(); if (ACTX.state === 'suspended') ACTX.resume(); } catch (e) {} return ACTX; }
  document.addEventListener('click', function () { if (UNLOCK) return; UNLOCK = true; actx(); try { if (window.speechSynthesis && window.SpeechSynthesisUtterance) { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {} }, true);
  function beep(n) {
    try {
      var ctx = actx(); if (!ctx) return;
      for (var i = 0; i < n; i++) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.4); o.start(ctx.currentTime + i * 0.4); o.stop(ctx.currentTime + i * 0.4 + 0.25); }
    } catch (e) {}
  }
  function awake(on) {
    try { if (window.PAAndroid) PAAndroid.keepAwake(on); } catch (e) {}
    try { if (on && navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {}); if (!on && lock) { lock.release(); lock = null; } } catch (e) {}
  }
  /* ---------- Lots et règles du tournoi ---------- */
  var PCT = { 1: [100], 2: [65, 35], 3: [50, 30, 20], 4: [45, 27, 17, 11], 5: [40, 25, 16, 11, 8], 6: [37, 23, 15, 11, 8, 6], 7: [35, 22, 14, 10, 8, 6, 5], 8: [33, 21, 13, 10, 8, 6, 5, 4], 9: [32, 20, 13, 9, 7, 6, 5, 4, 4] };
  function paidAuto(n) { return n < 4 ? 1 : Math.max(1, Math.min(9, Math.ceil(n * 0.15))); }
  // répartition : [{ place, amt }] ; arrondi à l'euro (au 5 € au-delà de 200 €), le reste va au 1er
  function payout(t) {
    t = t || T(); var prize = +t.prize || 0, n = t.players.length || t.entrants || 0; if (!prize || !n) return [];
    var k = Math.min(n, +t.paid || paidAuto(n)), pc = PCT[Math.min(9, k)], sum = pc.reduce(function (a, b) { return a + b; }, 0), step = prize >= 200 ? 5 : 1;
    var out = pc.slice(0, k).map(function (x, i) { return { place: i + 1, amt: Math.max(step, Math.floor(prize * x / sum / step) * step) }; });
    out[0].amt += prize - out.reduce(function (a, b) { return a + b.amt; }, 0);
    return out;
  }
  function eur(x) { return fmt(x) + ' €'; }
  function prizeLine(t) { var P = payout(t); return P.length ? 'Dotation ' + eur(t.prize) + ' · ' + P.length + ' place' + (P.length > 1 ? 's' : '') + ' : ' + P.map(function (p) { return eur(p.amt); }).join(' / ') : ''; }
  function colorUps() { var out = [], re = /(\d[\d\s]*)\s*(?:au\s+niveau|au\s+niv\.?|@|niv\.?|niveau)\s*(\d+)/gi, m; while ((m = re.exec(cfg().colorUp || ''))) out.push({ chip: +m[1].replace(/\s/g, ''), lvl: +m[2] }); return out; }
  function pauseNo(L, idx) { var k = (ST.t && ST.t.pzTaken) || 0; for (var i = 0; i <= idx; i++) if (L[i] && L[i].pause) k++; return k; }
  function nextPlay(L, idx) { for (var i = idx; i < L.length; i++) if (!L[i].pause) return L[i]; return null; }
  function reOpen(s) { var c = cfg(); if (!c.reEnd) return true; var l = s.L[s.idx]; if (!l) return true; var np = l.pause ? nextPlay(s.L, s.idx) : l; return !!np && np.n <= c.reEnd && !(l.pause && np.n > c.reEnd); }
  // texte à ajouter aux annonces quand on arrive sur le niveau idx (venant de prev)
  function rulesSay(L, prev, idx) {
    var c = cfg(), l = L[idx], pl = L[prev], out = [];
    if (c.reEnd && pl && !pl.pause && pl.n === c.reEnd) out.push('Fin des re-entry.');
    var tl = ST.t; if (tl && tl.drawn && c.lateEnd !== 'none' && !tl.lateForce && prev === firstPause(L) && idx > prev) out.push('Fin des arrivées tardives.');
    if (c.reEnd && pl && pl.pause && l && !l.pause && l.n === c.reEnd + 1 && !(L[prev - 1] && !L[prev - 1].pause && L[prev - 1].n === c.reEnd)) out.push('Fin des re-entry.');
    if (l && l.pause && c.addPause && pauseNo(L, idx) === c.addPause) out.push('C’est le moment de l’add-on : prenez-le maintenant.');
    var np = l && l.pause ? nextPlay(L, idx + 1) : l;
    colorUps().forEach(function (cu) { if (np && np.n === cu.lvl && (l.pause || !(pl && pl.pause))) out.push('Retrait des jetons de ' + cu.chip + ' : échangez-les maintenant.'); });
    return out.join(' ');
  }
  // secondes restantes jusqu'à la fin du premier niveau (à partir du niveau en cours) qui vérifie ok(niveau, index)
  function secsTo(s, ok) { var secs = s.rem; if (ok(s.L[s.idx], s.idx)) return secs; for (var k = s.idx + 1; k < s.L.length; k++) { secs += s.L[k].min * 60; if (ok(s.L[k], k)) return secs; } return -1; }
  function dur(secs) { var m = Math.max(1, Math.ceil(secs / 60)); return m >= 60 ? hm(m) : m + ' min'; }
  function rulesBadges(s) {
    var c = cfg(), l = s.L[s.idx], b = [], tl = ST.t, fp = firstPause(s.L);
    if (tl && tl.drawn && c.lateEnd !== 'none' && !tl.lateForce && tl.pzTaken) b.push(ST.brk && ST.brk.pzNo === 1 ? 'Arrivées tardives jusqu’à la fin de la pause' : 'Arrivées tardives fermées');
    else if (tl && tl.drawn && c.lateEnd !== 'none' && !tl.lateForce && fp >= 0) { if (s.idx <= fp) { var sl = secsTo(s, function (x, k) { return k === fp; }); b.push(s.idx === fp ? 'Arrivées tardives jusqu’à la fin de la pause' : 'Arrivées tardives jusqu’à la fin de la 1re pause' + (sl > 0 ? ' : encore ' + dur(sl) : '')); } else b.push('Arrivées tardives fermées'); }
    if (c.reEnd) {
      var se = secsTo(s, function (x) { return !x.pause && x.n === c.reEnd; });
      if (!reOpen(s)) b.push('Re-entry fermées');
      else if (se < 0) b.push('Re-entry jusqu’à la fin du niveau ' + c.reEnd);
      else b.push(l && !l.pause && l.n === c.reEnd ? 'Dernier niveau pour les re-entry : encore ' + dur(se) : 'Re-entry encore possible pendant ' + dur(se));
    }
    if (c.addPause && ST.brk && ST.brk.pzNo === c.addPause) b.push('Add-on ouverts : c’est maintenant');
    else if (c.addPause && l) {
      var pn = pauseNo(s.L, s.idx);
      if (l.pause && pn === c.addPause) b.push('Add-on ouverts : c’est maintenant');
      else if (pn < c.addPause) {
        var sa = secsTo(s, function (x, k) { return !x.pause && s.L[k + 1] && s.L[k + 1].pause && pauseNo(s.L, k + 1) === c.addPause; });
        if (sa >= 0) b.push(!l.pause && s.L[s.idx + 1] && s.L[s.idx + 1].pause && pauseNo(s.L, s.idx + 1) === c.addPause ? 'Dernier niveau avant l’add-on : ' + dur(sa) : 'Add-on à la pause, dans ' + dur(sa));
      }
    }
    var np = l && l.pause ? nextPlay(s.L, s.idx + 1) : l, nn = l && !l.pause ? nextPlay(s.L, s.idx + 1) : null;
    colorUps().forEach(function (cu) { if (np && np.n === cu.lvl) b.push('Retrait des jetons de ' + fmt(cu.chip)); else if (nn && nn.n === cu.lvl) b.push('Retrait des jetons de ' + fmt(cu.chip) + ' au prochain niveau'); });
    return b;
  }
  function badgeHtml(b) { return '<span class="' + (/fermées/.test(b) ? 'off' : /^Dernier niveau|maintenant/.test(b) ? 'hot' : '') + '">' + b + '</span>'; }
  function rulesInner(s, t) { var pzl = prizeLine(t); return (s.L.length ? rulesBadges(s).map(badgeHtml).join('') : '') + (pzl ? '<span class="pz">🎁 ' + pzl + '</span>' : ''); }
  // annonces vocales : voix du téléphone (Android) ou du navigateur / PC
  var sayN = 0;
  function vOn() { return ST.voice !== false; }
  function sayLater(d, txt) { if (d > 0) setTimeout(function () { say(txt); }, d * 1000); else say(txt); }
  var KOFX = null;
  function fxRow() {
    var F = window.PA_FX; if (!F || !F.cfg().on) return '';
    var cur = KOFX || F.cfg().def;
    return '<b>Animation :</b><div class="tn-pick fx-pick">' + F.LIST.concat([{ id: 'hasard', e: '🎲', name: 'Au hasard' }, { id: 'aucune', e: '🔇', name: 'Aucune' }]).map(function (x) { return '<button class="tn-kb' + (cur === x.id ? ' fx-on' : '') + '" data-tmact="koFx" data-v="' + x.id + '" title="' + x.name + '" aria-label="' + x.name + '" style="font-size:1.6em;min-width:56px">' + x.e + '</button>'; }).join('') + '</div>';
  }
  function fxCard() {
    var F = window.PA_FX; if (!F) return '';
    var c = F.cfg();
    return '<div class="card stack"><b>🎉 Animations sonores et visuelles</b><div class="small muted">À chaque élimination : une animation en grand et son bruitage (aussi sur l’écran télé). La tête mise à prix et le vainqueur ont la leur. Au moment de la sortie, tu peux en choisir une autre.</div>' +
      '<label class="row" style="gap:10px;align-items:center;font-size:1.1em;cursor:pointer"><input type="checkbox" data-tmact="fxOn"' + (c.on ? ' checked' : '') + ' style="width:26px;height:26px"> Animations activées</label>' +
      (c.on ? '<div class="small">Animation par défaut :</div><div class="tn-pick fx-pick">' + F.LIST.concat([{ id: 'hasard', e: '🎲', name: 'Au hasard' }]).map(function (x) { return '<button class="tn-kb' + (c.def === x.id ? ' fx-on' : '') + '" data-tmact="fxDef" data-v="' + x.id + '">' + x.e + ' ' + x.name + '</button>'; }).join('') + '</div>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="small">Volume :</span>' + [[0.35, 'Doux'], [0.7, 'Moyen'], [1, 'Fort']].map(function (v) { return '<button class="btn' + (Math.abs(c.vol - v[0]) < 0.05 ? ' gold' : '') + '" data-tmact="fxVol" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '<button class="btn" data-tmact="fxTest" style="margin-left:auto">▶️ Tester</button></div>' : '') + '</div>';
  }
  function say(txt, force) {
    if (!vOn() && !force) return;
    try {
      if (window.PAAndroid && window.PAAndroid.ttsOk && window.PAAndroid.ttsOk()) { window.PAAndroid.speak(txt, 0.95, 1, 7700 + (sayN++ % 100)); return; }
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        var u = new SpeechSynthesisUtterance(txt), vs = speechSynthesis.getVoices().filter(function (x) { return /^fr/i.test(x.lang); });
        u.lang = 'fr-FR'; if (vs.length) u.voice = vs.filter(function (x) { return /fr-FR/i.test(x.lang); })[0] || vs[0]; u.rate = 0.95;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      }
    } catch (e) {}
  }
  function lvlSay(l) { return l.pause ? 'Pause de ' + l.min + ' minutes.' : 'Niveau ' + l.n + '. Blindes ' + l.sb + ', ' + l.bb + (l.ante ? (l.bbAnte ? '. Ante grosse blinde ' + l.ante : '. Ante ' + l.ante + ' par joueur') : '') + '.'; }
  function ordSay(n) { return n === 1 ? 'première' : n + 'e'; }
  function voiceBtn() { return '<button class="btn" data-tmact="voice">' + (vOn() ? '🔊 Annonces vocales : oui' : '🔇 Annonces vocales : non') + '</button>'; }
  function anteTxt(l) { return l.ante ? (l.bbAnte ? 'ante grosse blinde ' + fmt(l.ante) : 'ante ' + fmt(l.ante) + ' par joueur') : ''; }
  function lvlTxt(l) { return l.pause ? 'Pause' : fmt(l.sb) + ' / ' + fmt(l.bb) + (l.ante ? ' · ' + anteTxt(l) : ''); }
  function mmss(s) { s = Math.ceil(s); var m = Math.floor(s / 60); return (m < 10 ? '0' : '') + m + ':' + ((s % 60) < 10 ? '0' : '') + (s % 60); }
  function nextInfo(s) {
    var nx = s.L[s.idx + 1], pz = -1, secs = s.rem;
    for (var k = s.idx + 1; k < s.L.length; k++) { if (s.L[k].pause) { pz = k; break; } secs += s.L[k].min * 60; }
    var mins = Math.ceil(secs / 60);
    return (nx ? 'Prochain niveau : ' + lvlTxt(nx) : 'Dernier niveau') + (pz > 0 && !(nx && nx.pause) ? ' · prochaine pause dans ' + (mins >= 60 ? hm(mins) : mins + ' min') : '');
  }
  var EDROW = -1;
  function lvList(L) {
    var IN2 = 'background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:8px;padding:3px 6px;font:inherit;min-height:44px;box-sizing:border-box';
    var inp = function (i, f, v, w, bad) { return '<input class="lv-in" data-i="' + i + '" data-f="' + f + '" type="number" inputmode="numeric" min="0" value="' + v + '" style="width:' + w + 'px;' + IN2 + (bad ? ';border-color:#e0464c;color:#ff8a8a' : '') + '">'; };
    if (!L.length) return '<div class="small muted">Aucun niveau : charge une structure de « Mes structures » ou crée-en une avec le générateur.</div>';
    var sch = schedule(L);
    return '<div class="lv-list">' + L.map(function (l, i) {
      var bad = badAmounts(l), open = EDROW === i, start = hm(sch[i]);
      var head = l.pause
        ? '<button class="lv-r lv-rp" data-tmact="lvOpen" data-v="' + i + '"><span class="lv-n">☕</span><span class="lv-b">Pause ' + l.min + ' min</span><span class="lv-t">' + start + '</span></button><span class="lv-mv"><button data-tmact="lvUp" data-v="' + i + '" title="Monter la pause d’un niveau"' + (i ? '' : ' disabled') + '>▲</button><button data-tmact="lvDown" data-v="' + i + '" title="Descendre la pause d’un niveau"' + (i < L.length - 1 ? '' : ' disabled') + '>▼</button></span>'
        : '<button class="lv-r' + (bad.length ? ' lv-bad' : '') + '" data-tmact="lvOpen" data-v="' + i + '"><span class="lv-n">' + l.n + '</span><span class="lv-b">' + fmt(l.sb) + ' / ' + fmt(l.bb) + (l.ante ? '<small>' + (l.bbAnte ? 'ante GB ' : 'ante ') + fmt(l.ante) + '</small>' : '') + '</span><span class="lv-d">' + l.min + ' min</span><span class="lv-t">' + start + '</span></button>';
      var ed = !open ? '' : '<div class="lv-ed">' + (l.pause ? '<label>Durée de la pause ' + inp(i, 'min', l.min, 70) + ' min</label>'
        : '<label>Petite ' + inp(i, 'sb', l.sb, 96, bad.indexOf('sb') >= 0) + '</label><label>Grosse ' + inp(i, 'bb', l.bb, 104, bad.indexOf('bb') >= 0) + '</label><label>Ante <select class="lv-in" data-i="' + i + '" data-f="kind" style="' + IN2 + '"><option value="none"' + (!l.ante ? ' selected' : '') + '>Non</option><option value="bb"' + (l.ante && l.bbAnte ? ' selected' : '') + '>Grosse blinde</option><option value="classic"' + (l.ante && !l.bbAnte ? ' selected' : '') + '>Par joueur</option></select></label>' + (l.ante && !l.bbAnte ? '<label>Montant ' + inp(i, 'ante', l.ante, 90, bad.indexOf('ante') >= 0) + '</label>' : '') + '<label>Durée ' + inp(i, 'min', l.min, 70) + ' min</label>') +
        '<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-tmact="lvAdd" data-v="' + i + '">+ Niveau dessous</button><button class="btn" data-tmact="lvPause" data-v="' + i + '">☕ Pause dessous</button><button class="btn" data-tmact="lvDel" data-v="' + i + '">✕ Supprimer</button><button class="btn gold" data-tmact="lvOpen" data-v="-1">OK</button></div></div>';
      return '<div class="lv-item' + (l.pause ? ' lv-ip' : '') + (open ? ' lv-open' : '') + '"><div class="lv-line">' + head + '</div>' + ed + '</div>';
    }).join('') + '</div>' + (L.some(function (l) { return badAmounts(l).length; }) ? '<div class="small" style="color:#ff8a8a">Les niveaux en rouge ne tombent pas juste avec les jetons en jeu (plus petit jeton : ' + chipSet()[0] + ', puis selon les retraits). Touche-les pour corriger.</div>' : '');
  }
  function lvEditor(L) {
    var IN2 = 'background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:8px;padding:3px 4px;font:inherit;min-height:40px;box-sizing:border-box';
    var inp = function (i, f, v, w, bad) { return '<input class="lv-in" data-i="' + i + '" data-f="' + f + '" type="number" inputmode="numeric" min="0" value="' + v + '" style="width:' + w + 'px;' + IN2 + (bad ? ';border-color:#e0464c;color:#ff8a8a' : '') + '">'; };
    if (!L.length) return '<div class="small muted">Aucun niveau : touche « Créer la structure » ou « + Un niveau à la fin ».</div>';
    return '<div style="overflow-x:auto"><table class="tbl lv-tbl"><tr><th>N°</th><th>Petite</th><th>Grosse</th><th>Ante</th><th>Min</th><th></th></tr>' + L.map(function (l, i) {
      var bad = badAmounts(l), ctl = '<td class="lv-ctl"><button data-tmact="lvAdd" data-v="' + i + '" title="Ajouter un niveau dessous">+</button><button data-tmact="lvPause" data-v="' + i + '" title="Ajouter une pause dessous">☕</button><button data-tmact="lvDel" data-v="' + i + '" title="Supprimer">✕</button></td>';
      if (l.pause) return '<tr class="lv-pause"><td>☕</td><td colspan="3">Pause <span class="lv-mv"><button data-tmact="lvUp" data-v="' + i + '" title="Monter la pause d’un niveau"' + (i ? '' : ' disabled') + '>▲</button><button data-tmact="lvDown" data-v="' + i + '" title="Descendre la pause d’un niveau"' + (i < L.length - 1 ? '' : ' disabled') + '>▼</button></span></td><td>' + inp(i, 'min', l.min, 42) + '</td>' + ctl + '</tr>';
      return '<tr><td><b>' + l.n + '</b></td><td>' + inp(i, 'sb', l.sb, 56, bad.indexOf('sb') >= 0) + '</td><td>' + inp(i, 'bb', l.bb, 60, bad.indexOf('bb') >= 0) + '</td><td><select class="lv-in" data-i="' + i + '" data-f="kind" style="' + IN2 + ';width:60px"><option value="none"' + (!l.ante ? ' selected' : '') + '>Non</option><option value="bb"' + (l.ante && l.bbAnte ? ' selected' : '') + '>GB</option><option value="classic"' + (l.ante && !l.bbAnte ? ' selected' : '') + '>Joueur</option></select>' + (l.ante && !l.bbAnte ? inp(i, 'ante', l.ante, 60, bad.indexOf('ante') >= 0) : '') + '</td><td>' + inp(i, 'min', l.min, 42) + '</td>' + ctl + '</tr>';
    }).join('') + '</table></div>' + (L.some(function (l) { return badAmounts(l).length; }) ? '<div class="small" style="color:#ff8a8a">Les cases en rouge ne tombent pas juste avec les jetons en jeu (plus petit jeton : ' + chipSet()[0] + ', puis selon les retraits).</div>' : '');
  }
  function view() {
    var ui = U(), s = live();
    if (EDIT || !s.L.length) {
      var c = cfg(), IN = 'min-height:44px;background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:4px 10px;font:inherit';
      var num = function (id, v, w, mn, mx) { return '<input id="' + id + '" type="number" inputmode="numeric" min="' + mn + '" max="' + mx + '" value="' + v + '" style="width:' + w + 'px;' + IN + '">'; };
      var sel = function (id, v, opts) { return '<select id="' + id + '" style="max-width:100%;' + IN + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
      var row = function (lab, ctl) { return '<div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><span>' + lab + '</span><span class="row" style="gap:6px">' + ctl + '</span></div>'; };
      var L0 = levels(), sch = schedule(L0), first = L0.filter(function (l) { return !l.pause; })[0];
      var prev = L0.length ? '<table class="tbl" style="white-space:nowrap;font-size:.9em"><tr><th>Niveau</th><th>Blindes</th><th>Ante</th><th>Durée</th><th>Début</th></tr>' + L0.map(function (l, i) { return '<tr' + (l.pause ? ' style="color:var(--gold)"' : '') + '><td>' + (l.pause ? 'Pause' : l.n) + '</td><td>' + (l.pause ? '' : fmt(l.sb) + ' / ' + fmt(l.bb)) + '</td><td>' + (l.ante ? (l.bbAnte ? fmt(l.ante) + ' (BB)' : fmt(l.ante)) : '') + '</td><td>' + l.min + ' min</td><td>' + hm(sch[i]) + '</td></tr>'; }).join('') + '</table>' +
        '<div class="small muted">Durée totale : ' + hm(sch.length ? sch[sch.length - 1] + L0[L0.length - 1].min : 0) + (c.chips && first ? ' · tapis de départ ' + fmt(c.chips) + ' = ' + Math.round(c.chips / first.bb) + ' grosses blindes au niveau 1' : '') + '</div>' : '';
      var nLv = L0.filter(function (l) { return !l.pause; }).length, nPz = L0.length - nLv, tot = sch.length ? sch[sch.length - 1] + L0[L0.length - 1].min : 0;
      var fa = L0.filter(function (l) { return !l.pause && l.ante; })[0], durs = {}; L0.forEach(function (l) { if (!l.pause) durs[l.min] = (durs[l.min] || 0) + 1; });
      var dMain = +Object.keys(durs).sort(function (a, b) { return durs[b] - durs[a]; })[0] || c.mins;
      return ui.shell('apprendre', '<div class="stack"><button class="back" data-tmact="done">‹ Minuteur</button><h1>Structure du tournoi</h1>' +
        '<div class="card stack st-sum"><div class="small muted">Structure en cours</div><b style="font-size:1.25em">' + ui.esc(ST.sname || 'Structure personnalisée') + (ST.smod ? ' <span class="small muted">· modifiée</span>' : '') + '</b><div>' + nLv + ' niveaux · ' + nPz + ' pause' + (nPz > 1 ? 's' : '') + ' · durée totale ' + hm(tot) + (fa ? ' · antes dès le niveau ' + fa.n : ' · sans ante') + '</div>' +
        (c.chips && first ? '<div class="small muted">Tapis de départ ' + fmt(c.chips) + ' = ' + Math.round(c.chips / first.bb) + ' grosses blindes au niveau 1</div>' : '') + '</div>' +
        structsHtml(IN) +
        '<div class="card stack"><b>Réglages rapides</b>' +
        '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span>Tous les niveaux durent</span>' + num('qMins', dMain, 80, 1, 120) + '<span>min</span><button class="btn" data-tmact="qMins">Appliquer</button></div>' +
        '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span>Ante</span>' + sel('qAnteK', fa ? (fa.bbAnte ? 'bb' : 'classic') : 'bb', [['bb', 'de grosse blinde'], ['classic', 'par joueur'], ['none', 'aucune']]) + '<span>à partir du niveau</span>' + num('qAnteN', fa ? fa.n : (c.anteFrom || 4), 70, 1, 90) + '<button class="btn" data-tmact="qAnte">Appliquer</button></div>' +
        '<div class="small muted">Les pauses gardent leur durée ; touche une pause pour la changer.</div></div>' +
        '<div class="card stack"><b>Les niveaux</b><div class="small muted">Touche un niveau pour le modifier ; ▲ ▼ déplacent une pause.</div>' + lvList(L0) +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-tmact="lvAdd" data-v="' + (L0.length - 1) + '">+ Un niveau à la fin</button><button class="btn" data-tmact="lvPause" data-v="' + (L0.length - 1) + '">+ Une pause à la fin</button></div></div>' +
        '<button class="btn gold block" data-tmact="savestruct" style="font-size:1.1em">Enregistrer et revenir au minuteur</button>' +
        '<details class="card"><summary style="cursor:pointer"><b>🪙 Jetons</b> <span class="small muted">· tapis ' + fmt(c.chips) + '</span></summary><div class="stack" style="gap:10px;margin-top:10px">' +
        row('Tapis de départ', num('tmChips', c.chips, 130, 0, 100000000)) +
        row('Tapis d’une re-entry (0 = comme le départ)', num('tmRe', c.reStack, 130, 0, 100000000)) +
        row('Tapis d’un add-on (0 = comme le départ)', num('tmAdd', c.addStack, 130, 0, 100000000)) +
        row('Valeurs des jetons', '<input id="tmChipSet" type="text" value="' + ui.esc(c.chipSet || CFG0.chipSet) + '" style="width:210px;' + IN + '">') +
        row('Retrait des petits jetons', '<input id="tmColorUp" type="text" value="' + ui.esc(c.colorUp || '') + '" placeholder="25 au niveau 8" style="width:210px;' + IN + '">') +
        '<button class="btn" data-tmact="preview">Enregistrer les jetons</button></div></details>' +
        '<details class="card"><summary style="cursor:pointer"><b>⚙️ Créer une nouvelle structure automatiquement</b></summary><div class="stack" style="gap:10px;margin-top:10px"><div class="small muted">Remplace tous les niveaux ci-dessus par une structure calculée.</div>' +
        row('Blindes de départ', num('tmSb', c.sb, 100, 1, 1000000) + ' / ' + num('tmBb', c.bb, 100, 1, 1000000)) +
        row('Progression', sel('tmSpeed', c.speed, Object.keys(SPEED).map(function (k) { return [k, SPEED[k][1]]; }))) +
        row('Nombre de niveaux', num('tmN', c.n, 80, 1, 90)) +
        row('Durée des niveaux (minutes)', num('tmMins', c.mins, 80, 1, 120)) +
        row('Type d’ante', sel('tmAnte', c.ante, [['none', 'Pas d’ante'], ['bb', 'Ante de grosse blinde'], ['classic', 'Ante classique (par joueur)']])) +
        row('Ante à partir du niveau', num('tmAnteFrom', c.anteFrom, 80, 1, 90)) +
        row('Une pause tous les … niveaux (0 = aucune)', num('tmPEvery', c.pauseEvery, 80, 0, 30)) +
        row('Durée des pauses (minutes)', num('tmPMin', c.pauseMin, 80, 1, 60)) +
        '<button class="btn block" data-tmact="gen">Créer la structure (remplace la liste)</button></div></details>' +
        '<details class="card"><summary style="cursor:pointer"><b>Saisir ou coller la structure en texte</b></summary><div class="stack" style="gap:8px;margin-top:10px"><div class="small muted">Un niveau par ligne : « 100/200 », « 100/200 bbante 200 » ou « 100/200 ante 25 ». « pause 10 » ajoute une pause. Une durée : « 600/1200 30 min ».</div><textarea id="tmText" rows="10" style="width:100%;' + IN + ';padding:8px">' + ui.esc(ST.text) + '</textarea><button class="btn" data-tmact="txtApply">Remplacer les niveaux par ce texte</button></div></details></div>');
    }
    var l = s.L[s.idx], run = !!ST.since;
    var body = '<div class="stack" style="text-align:center;align-items:stretch;max-width:900px;margin:0 auto">' +
      '<div class="row" style="justify-content:space-between"><a class="back" href="#tournoi">‹ Tournoi du club</a><span class="small muted">' + (l.pause ? 'Pause' : 'Niveau ' + l.n) + ' sur ' + s.L.filter(function (x) { return !x.pause; }).length + '</span></div>' +
      '<div class="card stack" style="align-items:center;gap:6px;padding:24px 12px">' +
      '<div class="disp" id="tmLvl" style="font-size:clamp(40px,11vw,120px);line-height:1;color:var(--gold)">' + lvlTxt(l).split(' · ')[0] + '</div>' +
      '<div id="tmAnte" style="font-size:clamp(20px,5vw,44px)">' + (l.ante ? anteTxt(l) : (l.pause ? 'Bonne pause !' : '&nbsp;')) + '</div>' +
      '<div class="disp" id="tmClock" style="font-size:clamp(70px,24vw,260px);line-height:1;margin-top:8px">' + mmss(s.rem) + '</div>' +
      '<div class="muted" id="tmNext" style="font-size:clamp(15px,3vw,26px)">' + nextInfo(s) + '</div></div>' +
      '<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px"><button class="btn" data-tmact="prev">‹ Niveau</button><button class="btn gold" data-tmact="toggle" style="min-width:160px;font-size:1.2em">' + (run ? 'Pause' : (ST.idx || ST.rem !== s.L[0].min * 60 ? 'Reprendre' : 'Démarrer')) + '</button><button class="btn" data-tmact="next">Niveau ›</button></div>' +
      '<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px"><button class="btn" data-tmact="minus">− 1 min</button><button class="btn" data-tmact="plus">+ 1 min</button><a class="btn" href="#ecran">📺 Écran télé</a>' + voiceBtn() + '<button class="btn" data-tmact="full">Plein écran</button><button class="btn gold" data-tmact="edit">⚙️ Structure · 📂 Mes structures</button><button class="btn" data-tmact="reset">Remettre à zéro</button></div>' +
      statsHtml(s) + '<a class="btn block" href="#tournoi">Le tournoi : joueurs, tables, éliminations ›</a>' +
      (window.PA_GUIDE ? window.PA_GUIDE.link('chrono') : '') + '<p class="small muted">Un signal sonore et une voix annoncent la dernière minute et chaque nouveau niveau (les blindes et l’ante), la pause et la reprise. L’écran reste allumé pendant que le minuteur tourne.</p></div>';
    return ui.shell('apprendre', body, true);
  }
  setInterval(function () {
    if (!/^#(minuteur|tournoi|ecran)/.test(location.hash) || (EDIT && /^#minuteur/.test(location.hash))) return;
    var s = live(), cs = ['tmClock', 'tmClock2', 'tmClock3', 'ecClock'].map(function (id) { return document.getElementById(id); }).filter(Boolean); if (!cs.length || !s.L.length) return;
    var eb = document.getElementById('ecBar'); if (eb) { var lv0 = s.L[s.idx]; eb.style.width = Math.max(0, Math.min(100, 100 - s.rem / (lv0.min * 60) * 100)).toFixed(1) + '%'; var en = document.getElementById('ecNext'); if (en) en.textContent = nextInfo(s); var ew = document.getElementById('ecNow'); if (ew) ew.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
    // règles avec le temps restant, panneaux tournants de l'écran télé
    ['tnRules', 'ecRules'].forEach(function (id) { var el = document.getElementById(id); if (!el) return; var h = id === 'tnRules' ? rulesInner(s, T()) : rulesBadges(s).map(badgeHtml).join(''); if (RULES_H[id] !== h) { RULES_H[id] = h; el.innerHTML = h; } });
    rotTick();
    if (ST.brk) { var br = Math.max(0, (ST.brk.until - Date.now()) / 1000); ['tnBrk', 'ecBrk'].forEach(function (id) { var el = document.getElementById(id); if (el) el.textContent = mmss(br); }); if (br <= 0) { endBreak(); save(); U().render(); return; } if (Math.ceil(br) === 60 && lastBrk !== Math.floor(ST.brk.until / 1000)) { lastBrk = Math.floor(ST.brk.until / 1000); beep(1); say('Fin de la pause dans une minute. Retour aux tables.'); } }
    var stk = document.getElementById('tnStick'), hero = document.querySelector('.tn-hero'); if (stk && hero) stk.classList.toggle('stuck', hero.getBoundingClientRect().bottom < 0);
    if (ST.since) {
      if (s.idx !== ST.shown) {
        if (ST.shown !== undefined) { beep(3); var was = s.L[ST.shown], now = s.L[s.idx], extra = rulesSay(s.L, ST.shown, s.idx); setTimeout(function () { say((was && was.pause && !now.pause ? 'Fin de la pause, on reprend. ' : '') + lvlSay(now) + (extra ? ' ' + extra : '')); }, 1300); }
        ST.shown = s.idx; U().render(); return;
      }
      var r = Math.ceil(s.rem); if (r === 120 && warnBeep !== s.idx && s.L[s.idx].min > 2) { warnBeep = s.idx; beep(1); }
      if (r === 60 && lastBeep !== s.idx) { lastBeep = s.idx; beep(1); var cl = s.L[s.idx], nx = s.L[s.idx + 1]; setTimeout(function () { say(cl.pause ? 'Fin de la pause dans une minute. Retour aux tables.' : 'Plus qu’une minute' + (nx ? (nx.pause ? ' avant la pause.' : ' avant le niveau ' + nx.n + ' : ' + nx.sb + ', ' + nx.bb + '.') : '.') + (!cl.pause && cfg().reEnd === cl.n ? ' Dernière minute pour les re-entry.' : '')); }, 600); }
    }
    var hot = !!ST.since && s.rem <= 60, warm = !!ST.since && !hot && s.rem <= 120;
    cs.forEach(function (c) { c.textContent = mmss(s.rem); c.classList.toggle('ck-hot', hot); c.classList.toggle('ck-warm', warm); });
  }, 500);
  var RULES_H = {}, warnBeep = -1, lastBrk = -1;
  function rotK(n) { return Math.floor(Date.now() / 15000) % n; }
  function rotTick() { var R = document.querySelectorAll('.ec-rot > div'); if (!R.length) return; var k = rotK(R.length); R.forEach(function (d, i) { d.classList.toggle('on', i === k); }); }
  window.addEventListener('scroll', function () { var stk = document.getElementById('tnStick'), hero = document.querySelector('.tn-hero'); if (stk && hero) stk.classList.toggle('stuck', hero.getBoundingClientRect().bottom < 0); }, { passive: true });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-tmact]') : null; if (!t) return;
    var a = t.getAttribute('data-tmact'), s = live(), L = s.L;
    if (a === 'cast') { doCast(); return; }
    if (a === 'blEdit') { BLED = true; BL_KIND = null; keepScroll(function () { U().render(); }); setTimeout(function () { var i = document.getElementById('blBb'); if (i) i.select(); }, 50); return; }
    if (a === 'blCancel') { BLED = false; keepScroll(function () { U().render(); }); return; }
    if (a === 'blAnteKind') { BL_KIND = t.getAttribute('data-v'); document.querySelectorAll('[data-tmact="blAnteKind"]').forEach(function (b) { b.classList.toggle('on', b === t); }); return; }
    if (a === 'blSave') {
      var gv = function (id) { var el = document.getElementById(id); return Math.max(0, parseInt(el && el.value, 10) || 0); };
      var nsb = gv('blSb'), nbb = gv('blBb'), nan = gv('blAn'), nmin = gv('blMin'), lv0 = s.L[s.idx];
      if (!nbb || !nsb) { T().msg = 'Indique une petite et une grosse blinde.'; U().render(); return; }
      var kind = BL_KIND || (lv0.bbAnte || !lv0.ante ? 'bb' : 'cl'), oldMin = lv0.min;
      freeze();
      if (setLevel(s.idx, nsb, nbb, nan, kind === 'bb', nmin || oldMin)) {
        if (nmin && nmin !== oldMin) ST.rem = Math.max(1, ST.rem + (nmin - oldMin) * 60);
        T().msg = 'Niveau ' + lv0.n + ' : ' + fmt(nsb) + ' / ' + fmt(nbb) + (nan ? ', ante ' + fmt(nan) : '') + '.';
      }
      BLED = false; save(); keepScroll(function () { U().render(); }); return;
    }
    if (a === 'seatsToggle') { SEATS = !SEATS; return; }
    if (a === 'seatsShare') { var txt = seatText(), dn = function (m) { T().msg = m; save(); U().render(); }; if (window.PA_LEAGUE && window.PA_LEAGUE.shareText) window.PA_LEAGUE.shareText(txt, dn); else { try { navigator.clipboard.writeText(txt).then(function () { dn('Liste copiée : colle-la dans WhatsApp.'); }); } catch (e) {} } return; }
    if (a === 'seatsTv') { T().seatsTv = !T().seatsTv; T().msg = T().seatsTv ? 'La liste des places s’affiche en grand sur l’écran télé.' : null; save(); keepScroll(function () { U().render(); }); return; }
    if (a === 'bakSkip') { bakSkip(); keepScroll(function () { U().render(); }); return; }
    if (a === 'bakNow') { bakNow(true); T().msg = 'Tournoi sauvegardé.'; save(); keepScroll(function () { U().render(); }); return; }
    if (a === 'bakRestore') { var bi = +t.getAttribute('data-v'), bb0 = baks()[bi]; if (bb0 && (typeof confirm !== 'function' || !hasT(ST) || confirm('Reprendre la copie de ' + hhmm(bb0.at) + ' ? L’état actuel est gardé dans les copies.'))) { restoreBak(bi); T().msg = 'Tournoi repris tel qu’il était le ' + hhmm(bb0.at) + '. Le chrono est en pause : relance-le.'; save(); } U().render(); return; }
    if (a === 'toggle') { if (ST.brk) { endBreak(); } else if (ST.since) { freeze(); ST.since = null; awake(false); } else { if (ST.t) ST.t.suspAt = null; ST.idx = s.idx; ST.rem = s.rem; ST.since = Date.now(); ST.shown = s.idx; awake(true); beep(1); } }
    else if (a === 'next' || a === 'prev') { var k = Math.max(0, Math.min(L.length - 1, s.idx + (a === 'next' ? 1 : -1))); ST.idx = k; ST.rem = L[k].min * 60; ST.shown = k; if (ST.since) ST.since = Date.now(); if (k !== s.idx) { var ex = rulesSay(L, s.idx, k); say(lvlSay(L[k]) + (ex ? ' ' + ex : '')); } }
    else if (a === 'plus' || a === 'minus') { freeze(); ST.rem = Math.max(1, ST.rem + (a === 'plus' ? 60 : -60)); }
    else if (a === 'size') { T().size = +t.getAttribute('data-v'); T().msg = T().drawn ? 'Format changé : refais le tirage des tables.' : null; }
    else if ((a === 'addNames' || a === 'addOpps' || a === 'addMember' || a === 'regAll') && !lateOpen(s)) { T().msg = lateMsg(); }
    else if (a === 'lateMode') { ST.cfg = cfg(); ST.cfg.lateEnd = ST.cfg.lateEnd === 'none' ? 'pause' : 'none'; ST.structAt = Date.now(); if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0); }
    else if (a === 'lateForce') { T().lateForce = true; T().msg = 'Arrivées tardives rouvertes pour ce tournoi : inscris le joueur.'; }
    else if (a === 'rmP') {
      var tr0 = T(), ir = +t.getAttribute('data-v'), pr0 = tr0.players[ir];
      if (pr0 && !pr0.out && (typeof confirm !== 'function' || confirm('Retirer ' + pr0.name + ' du tournoi (inscrit par erreur) ? Il n’aura ni place ni points.'))) {
        var snr = snap(); tr0.players.splice(ir, 1); tr0.players.forEach(function (q) { if (q.out && q.place > 1) q.place--; });
        rebalance(); noteMoves(snr); fixPrizes(tr0); markDirty(tr0); tr0.msg = pr0.name + ' est retiré du tournoi.';
      }
    }
    else if (a === 'brk') { var mn = +t.getAttribute('data-v') || 10; if (ST.brk) ST.brk.until += mn * 60000; else { freeze(); ST.since = null; ST.brk = { until: Date.now() + mn * 60000 }; awake(true); say('Pause de ' + mn + ' minutes.'); } T().msg = null; }
    else if (a === 'brkEnd') { endBreak(); }
    else if (a === 'pzMove' || a === 'pzNow') {
      var sP = live(), pk = nextPauseIdx(sP); if (pk < 0) return;
      var first = isFirstPause(pk, sP.L), lines = ST.text.split('\n'), li = lineOf(pk);
      if (li < 0) return;
      freeze();
      if (a === 'pzMove') {
        var dir = +t.getAttribute('data-v'), tk = pk + dir; if (tk <= sP.idx || !sP.L[tk] || sP.L[tk].pause) return;
        var lj = lineOf(tk); if (lj < 0) return; var tmpL = lines[li]; lines[li] = lines[lj]; lines[lj] = tmpL; ST.text = lines.join('\n');
        if (first && isWed()) { ST.wedAnteFrom = 0; wedApply(); }
        var Ln = levels(), np = nextPauseIdx({ L: Ln, idx: ST.idx }), bn = null; for (var q1 = np - 1; q1 >= 0; q1--) if (!Ln[q1].pause) { bn = Ln[q1].n; break; }
        T().msg = 'Pause déplacée : elle aura lieu après le niveau ' + bn + '.' + (first && isWed() ? ' L’ante commence au niveau suivant.' : '');
      } else {
        // la pause prévue est prise tout de suite : elle sort de la structure, le niveau en cours reprendra où il en était
        var mn = sP.L[pk].min, curN = sP.L[sP.idx] && !sP.L[sP.idx].pause ? sP.L[sP.idx].n : null;
        var pzNo = pauseNo(sP.L, pk); lines.splice(li, 1); ST.text = lines.join('\n'); T().pzTaken = (T().pzTaken || 0) + 1;
        if (first && isWed() && curN) { ST.wedAnteFrom = curN + 1; wedApply(); }
        ST.since = null; ST.brk = { until: Date.now() + mn * 60000, pzNo: pzNo }; awake(true); say('Pause de ' + mn + ' minutes.' + (cfg().addPause === pzNo ? ' C’est le moment de l’add-on.' : ''));
        T().msg = 'Pause prévue prise maintenant (' + mn + ' min). Le niveau en cours reprendra où il en était.' + (first && isWed() && curN ? ' L’ante commence au niveau ' + (curN + 1) + '.' : '');
      }
      ST.structAt = Date.now(); ST.smod = true; if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0);
    }
    else if (a === 'susp') { freeze(); ST.since = null; ST.brk = null; awake(false); T().suspAt = Date.now(); T().msg = 'Tournoi suspendu : tables, sorties et chrono sont gardés. Tu pourras reprendre à tout moment, même un autre jour.'; }
    else if (a === 'stopT') { STOP = STOP ? null : 'menu'; }
    else if (a === 'stopCancel') { STOP = null; }
    else if (a === 'stopStacks') { STOP = 'stacks'; }
    else if (a === 'stopAnnul') {
      if (typeof confirm !== 'function' || confirm('Annuler ce tournoi ? Rien ne va au classement. Une copie de secours est gardée.')) { bakNow(true); ST.t = null; bakSkip(); ST.since = null; ST.brk = null; awake(false); STOP = null; TAB = null; T().msg = 'Tournoi annulé. Rien n’est allé au classement ; une copie est gardée dans « Copies de secours ».'; }
    }
    else if (a === 'stopRank') {
      var ts0 = T(), alv = alivePl(), stk = alv.map(function (q) { var el = document.getElementById('stk' + ts0.players.indexOf(q)); var v = el ? parseInt(String(el.value).replace(/\s/g, ''), 10) : NaN; return { q: q, v: isNaN(v) ? -1 : v }; });
      if (stk.some(function (x) { return x.v < 0; })) { STOPMSG = 'Indique le tapis de chaque joueur encore en jeu.'; }
      else {
        stk.sort(function (x, y) { return x.v - y.v; }); // du plus petit tapis au plus gros
        var now0 = Date.now(), lvn = lvlNow();
        stk.slice(0, -1).forEach(function (x, k) { var q = x.q; q.out = true; q.place = alv.length - k; q.from = 'table ' + q.table + ' siège ' + q.seat; q.table = null; q.koAt = now0; q.koLevel = lvn; q.koBy = null; q.stack = x.v; q.stopped = true; });
        stk[stk.length - 1].q.stack = stk[stk.length - 1].v;
        fixPrizes(ts0); var pz0 = payout(ts0); if (pz0[0]) stk[stk.length - 1].q.prize = pz0[0].amt;
        ts0.stoppedAt = now0; markDirty(ts0); freeze(); ST.since = null; ST.brk = null; awake(false); STOP = null; STOPMSG = ''; TAB = 'tables';
        ts0.msg = 'Tournoi arrêté : les joueurs encore en jeu sont classés selon leur tapis. ' + stk[stk.length - 1].q.name + ' termine 1er.';
      }
    }
    else if (a === 'addNames' || a === 'addOpps') {
      var tt = T(), names = a === 'addOpps' ? (window.PA.player().opps || []).map(function (o) { return o.name; }) : (document.getElementById('tnNames').value || '').split(/[\n,;]+/);
      var added = 0; names.forEach(function (nm) { if (addOne(nm)) added++; });
      tt.msg = added ? added + ' joueur' + (added > 1 ? 's' : '') + ' inscrit' + (added > 1 ? 's' : '') + (tt.drawn ? ', placé' + (added > 1 ? 's' : '') + ' à la table la moins remplie.' : '.') : 'Aucun nouveau pseudo (déjà inscrits ?).';
    }
    else if (a === 'addMember') {
      var im = document.getElementById('tnNewM'), nm2 = im ? im.value.trim().slice(0, 30) : '';
      if (nm2 && window.PA_LEAGUE) {
        var rl = window.PA_LEAGUE.roster(), exists = rl.some(function (x) { return x.toLowerCase() === nm2.toLowerCase(); });
        if (!exists) window.PA_LEAGUE.setRoster(rl.concat([nm2]));
        var added2 = addOne(nm2), tm = T();
        tm.msg = (exists ? nm2 + ' est déjà membre du club' : nm2 + ' ajouté au club') + (added2 ? ' et inscrit au tournoi' + (tm.drawn ? ' : table ' + tm.players[tm.players.length - 1].table + ', siège ' + tm.players[tm.players.length - 1].seat : '') : '') + '.';
      }
    }
    else if (a === 'rosterEdit') { ROSTER = !ROSTER; }
    else if (a === 'rosterSave') { var ta = document.getElementById('tnRoster'); if (ta && window.PA_LEAGUE) { var nl = window.PA_LEAGUE.setRoster(ta.value.split(/[\n,;]+/)); T().msg = 'Liste du club enregistrée : ' + nl.length + ' joueurs.'; ROSTER = false; } }
    else if (a === 'regAll') { var ra = regulars().filter(function (r) { return r.club; }), nA = 0; ra.forEach(function (r) { if (addOne(r.name)) nA++; }); T().msg = nA + ' joueur' + (nA > 1 ? 's' : '') + ' du club inscrit' + (nA > 1 ? 's' : '') + '. Retouche les absents pour les retirer.'; }
    else if (a === 'reg') {
      var rg = regulars()[+t.getAttribute('data-v')], tr = T();
      if (rg) { if (inT(rg.name)) { var ix = -1; tr.players.forEach(function (x, j) { if (x.name.toLowerCase() === rg.name.toLowerCase()) ix = j; }); var px = tr.players[ix]; if (!tr.drawn) { tr.players.splice(ix, 1); tr.msg = null; } else tr.msg = px.out ? px.name + ' est déjà sorti.' : px.name + ' est en jeu (table ' + px.table + ') : s’il est inscrit par erreur, retire-le avec ✕ dans la liste « En jeu ».'; } else if (!lateOpen(s)) { tr.msg = lateMsg(); } else { addOne(rg.name); tr.msg = tr.drawn ? rg.name + ' inscrit : table ' + tr.players[tr.players.length - 1].table + ', siège ' + tr.players[tr.players.length - 1].seat + '.' : null; } }
    }
    else if (a === 'delP') { T().players.splice(+t.getAttribute('data-v'), 1); }
    else if (a === 'draw') { if (!alivePl().length) return; DRAWASK = true; try { window.scrollTo(0, 0); } catch (e6) {} }
    else if (a === 'drawSize') { DRAWASK = false; if (DRAWMODE === 'manual') manStart(+t.getAttribute('data-v'), false); else { T().size = +t.getAttribute('data-v'); draw(); } TAB = 'tables'; }
    else if (a === 'drawMode') { DRAWMODE = t.getAttribute('data-v'); }
    else if (a === 'manEdit') { manStart(T().size, true); TAB = 'tables'; }
    else if (a === 'manNt') { var dn = +t.getAttribute('data-v'), nn = MAN.nt + dn; if (nn >= 1 && nn <= alivePl().length) { if (dn < 0) alivePl().forEach(function (x) { if (x.table > nn) { x.table = null; x.seat = null; } }); MAN.nt = nn; MAN.sel = null; } }
    else if (a === 'manSel') { var sv = t.getAttribute('data-v'); MAN.sel = sv ? sv.split(':').map(Number) : null; MAN.q = ''; if (MAN.sel) setTimeout(function () { var el = document.getElementById('manPick'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30); }
    else if (a === 'manPut') { var mp = T().players[+t.getAttribute('data-v')]; if (mp && MAN.sel) { var occ = manAt(MAN.sel[0], MAN.sel[1]); if (occ) { occ.table = null; occ.seat = null; } mp.table = MAN.sel[0]; mp.seat = MAN.sel[1]; MAN.sel = null; MAN.q = ''; } }
    else if (a === 'manFree') { var fo = MAN.sel && manAt(MAN.sel[0], MAN.sel[1]); if (fo) { fo.table = null; fo.seat = null; } MAN.sel = null; }
    else if (a === 'manDealer') { if (MAN.sel) { T().buttons = T().buttons || {}; T().buttons[MAN.sel[0]] = MAN.sel[1]; } MAN.sel = null; }
    else if (a === 'manFill') { manFill(); MAN.sel = null; }
    else if (a === 'manOk') { if (manUnplaced().length) { if (typeof confirm === 'function' && !confirm(manUnplaced().length + ' joueur(s) pas encore placé(s) : les placer au hasard ?')) return; manFill(); } if (!alivePl().some(function (x) { return x.table; })) return; manDone(); }
    else if (a === 'manCancel') { manCancel(); }
    else if (a === 'drawCancel') { DRAWASK = false; }
    else if (a === 'tab') { TAB = t.getAttribute('data-v'); }
    else if (a === 'movesDone') { T().pending = []; T().closed = []; MSHEET = false; }
    else if (a === 'movesLater') { MSHEET = false; }
    else if (a === 'ttype') { T().type = t.getAttribute('data-v'); }
    else if (a === 'saveLeague') { var ts = T(), wasFix = !!(ts.saved && ts.dirty); if (ts.saved && ts.dirty && window.PA_LEAGUE && ts.recId) { window.PA_LEAGUE.remove(ts.recId); ts.saved = false; ts.dirty = false; } if (!ts.saved && window.PA_LEAGUE) { ts.payout = payout(ts); var rec = window.PA_LEAGUE.record(ts); ts.recId = rec.id; ts.saved = true; ts.msg = 'Tournoi enregistré : ' + rec.winner + ' gagne ' + (rec.rows[0] ? String(rec.rows[0].total).replace('.', ',') : '') + ' points. Le classement est à jour.';  // PDF du classement nommé et horodaté : menu de partage sur téléphone, Drive sur le PC
      if (window.PA_EXPORT && window.PA_EXPORT.afterChange && rec.type !== 'libre') window.PA_EXPORT.afterChange(rec, wasFix ? 'fix' : 'new', function (m) { var t2 = T(); t2.msg = (t2.msg ? t2.msg + ' ' : '') + '📄 ' + m; save(); U().render(); });
    } }
    else if (a === 'shareSum') { var tz = T(); if (tz.recId && window.PA_LEAGUE) { (tz.sent = tz.sent || {}).txt = 1; window.PA_LEAGUE.shareText(window.PA_LEAGUE.summary(tz.recId), function (m) { T().msg = m; save(); U().render(); }); } return; }
    else if (a === 'sendImgs' || a === 'sendPdf') { var tg = T(); if (!tg.recId || !window.PA_EXPORT) return; (tg.sent = tg.sent || {})[a === 'sendImgs' ? 'img' : 'pdf'] = 1; tg.msg = 'Préparation…'; save(); U().render(); window.PA_EXPORT[a](tg.recId, function (m) { T().msg = m; save(); U().render(); }); return; }
    else if (a === 'sendAll') { var ta = T(); if (!ta.recId || !window.PA_EXPORT) return; (ta.sent = ta.sent || {}).all = 1; ta.msg = 'Préparation…'; save(); U().render(); window.PA_EXPORT.sendEverything(ta.recId, window.PA_LEAGUE ? window.PA_LEAGUE.summary(ta.recId) : '', function (m) { T().msg = m; save(); U().render(); }); return; }
    else if (a === 'sendXls') { var tx = T(); if (!tx.recId || !window.PA_EXPORT) return; (tx.sent = tx.sent || {}).xls = 1; tx.msg = 'Préparation…'; save(); U().render(); window.PA_EXPORT.sendXls(tx.recId, function (m) { T().msg = m; save(); U().render(); }); return; }
    else if (a === 'sendPC') { var tp = T(); if (!tp.recId || !window.PA_EXPORT) return; (tp.sent = tp.sent || {}).pc = 1; tp.msg = 'Préparation…'; save(); U().render(); window.PA_EXPORT.sendAllPC(tp.recId, window.PA_LEAGUE ? window.PA_LEAGUE.summary(tp.recId) : '', function (m) { T().msg = m; save(); U().render(); }); return; }
    else if (a === 'shareTnImg') { var tq = T(); if (tq.recId) window.PA_EXPORT.tournament(tq.recId, 'png', function (m) { T().msg = m; save(); U().render(); }); return; }
    else if (a === 'shareImg') { window.PA_EXPORT.image((T().date || '').slice(0, 4) || String(new Date().getFullYear()), function (m) { T().msg = m; save(); U().render(); }); return; }
    else if (a === 'editFromT') { EDIT = true; save(); location.hash = '#minuteur'; return; }
    else if (a === 'findMic') { FIND.listening = true; FIND.msg = ''; U().render(); window.PA_VOICE.listen('Quel joueur ?', function (txt, err) { FIND.listening = false; if (txt === null) FIND.msg = err || 'La dictée n’est pas disponible sur cet appareil.'; else if (!txt) FIND.msg = 'Je n’ai rien entendu.'; else FIND.q = txt.replace(/^(élimine|elimine|éliminer|sortir|sort)\s+/i, '').trim(); U().render(); }); return; }
    else if (a === 'ko') { var pk0 = T().players[+t.getAttribute('data-v')]; if (pk0 && !pk0.out) { KO = +t.getAttribute('data-v'); FIND.q = ''; } }
    else if (a === 'koCancel') { KO = null; }
    else if (a === 'koPick') { KO = 'pick'; FIND.q = ''; KOFX = null; }
    else if (a === 'koFx') { KOFX = t.getAttribute('data-v'); }
    else if (a === 'fxOn') { if (window.PA_FX) window.PA_FX.set('on', !window.PA_FX.cfg().on); }
    else if (a === 'fxDef') { if (window.PA_FX) { window.PA_FX.set('def', t.getAttribute('data-v')); window.PA_FX.test(t.getAttribute('data-v')); } }
    else if (a === 'fxVol') { if (window.PA_FX) { window.PA_FX.set('vol', +t.getAttribute('data-v')); window.PA_FX.test(); } }
    else if (a === 'fxTest') { if (window.PA_FX) window.PA_FX.test(); return; }
    else if (a === 'koOk' || a === 'koBy') {
      var sel = document.getElementById('koBy'), byv = a === 'koBy' ? t.getAttribute('data-v') : (sel ? sel.value : '');
      if (byv === '-') return;
      if (typeof KO === 'number') doKO(KO, byv); KO = null;
      if (T().drawn && alivePl().length === 1) { TAB = 'tables'; save(); U().render(); try { window.scrollTo(0, 0); } catch (e5) {} return; }
    }
    else if (a === 'reentry' && !reOpen(s) && !T().reForce) { T().msg = 'Les re-entry sont fermées (fin du niveau ' + cfg().reEnd + '). <button class="btn" data-tmact="reForce">Autoriser quand même</button>'; }
    else if (a === 'reForce') { T().reForce = true; T().msg = 'Re-entry rouvertes pour ce tournoi : touche à nouveau « Re-entry ».'; }
    else if (a === 'unko' || a === 'reentry') { var tu = T(), pu = tu.players[+t.getAttribute('data-v')]; if (pu && pu.out) { markDirty(tu); if (pu.stopped) { tu.stoppedAt = null; }  if (pu.bountyTakenBy) { tu.players.forEach(function (q) { if (q.name === pu.bountyTakenBy && q.bountyFrom === pu.name) { q.bonus = Math.max(0, (q.bonus || 0) - (window.PA_LEAGUE ? window.PA_LEAGUE.BONUS : 2)); q.bountyFrom = null; } }); pu.bountyTakenBy = null; } var oldPl = pu.place; pu.out = false; pu.place = null; pu.prize = null;
        // les joueurs sortis après lui remontent d'une place, et les lots suivent
        tu.players.forEach(function (q) { if (q.out && q !== pu && oldPl && q.place < oldPl) q.place++; });
        var pay2 = payout(tu); tu.players.forEach(function (q) { q.prize = q.out && pay2[q.place - 1] ? pay2[q.place - 1].amt : null; }); pu.koBy = null; pu.koAt = null; pu.koLevel = null; if (a === 'reentry') { tu.re++; pu.entries = (pu.entries || 1) + 1; } var sn1 = snap(); delete sn1[pu.name]; seatSomewhere(pu); noteMoves(sn1, 'retour en jeu'); tu.msg = (a === 'reentry' && !reOpen(live()) ? '⚠️ Les re-entry sont fermées (fin du niveau ' + cfg().reEnd + '), enregistrée quand même. ' : '') + pu.name + (a === 'reentry' ? ' fait une re-entry' : ' revient (élimination annulée)') + ' : table ' + pu.table + ', siège ' + pu.seat + '.'; } }
    else if (a === 'newT') { bakNow(true); if (typeof confirm !== 'function' || confirm('Effacer les inscrits, les tables et les compteurs ? Le chrono repart au niveau 1.')) { ST.t = null; ST.brk = null; ST.wedAnteFrom = 0; ST.idx = 0; ST.rem = L.length ? L[0].min * 60 : 0; ST.since = null; ST.shown = 0; awake(false); bakSkip(); TAB = null; } }
    else if (a === 'print') { try { if (window.PAAndroid && window.PAAndroid.print) window.PAAndroid.print(); else window.print(); } catch (e3) {} return; }
    else if (a === 'entPlus') { T().entrants++; T().left++; }
    else if (a === 'entMinus') { if (T().entrants > 0) { T().entrants--; T().left = Math.max(0, T().left - 1); } }
    else if (a === 'out') { if (T().left > 0) T().left--; }
    else if (a === 'undoOut') { if (T().left < T().entrants + T().re) T().left++; }
    else if (a === 'rePlus') { T().re++; if (!T().players.length) T().left++; }
    else if (a === 'reMinus') { if (T().re > 0) { T().re--; if (!T().players.length) T().left = Math.max(0, T().left - 1); } }
    else if (a === 'addPlus') T().add++;
    else if (a === 'addMinus') { if (T().add > 0) T().add--; }
    else if (a === 'reset') { bakNow(true); var inProg = T().drawn && alivePl().length > 1;
      if (inProg && typeof confirm === 'function' && !confirm('Un tournoi est en cours. Remettre seulement le chrono au niveau 1 ? Les joueurs et les tables ne bougent pas (pour arrêter le tournoi : page Tournoi › Réglages › Arrêter le tournoi).')) return;
      if (!inProg && typeof confirm === 'function' && (T().entrants || T().re || T().add) && confirm('Remettre aussi à zéro les joueurs, re-entries et add-ons ?')) ST.t = null; ST.brk = null; ST.wedAnteFrom = 0; ST.idx = 0; ST.rem = L.length ? L[0].min * 60 : 0; ST.since = null; ST.shown = 0; awake(false); }
    else if (a === 'full') { if (window.PAAndroid && window.PAAndroid.fullscreen) { FULL = !FULL; window.PAAndroid.fullscreen(FULL); return; } try { var d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else d.requestFullscreen(); } catch (e2) {} return; }
    else if (a === 'edit') { EDIT = true; setTimeout(function () { try { window.scrollTo(0, 0); } catch (e7) {} }, 0); }
    else if (a === 'voice') { ST.voice = !vOn(); if (ST.voice) say('Annonces vocales activées. ' + (L[s.idx] ? lvlSay(L[s.idx]) : ''), true); else { try { if (window.speechSynthesis) speechSynthesis.cancel(); if (window.PAAndroid && window.PAAndroid.stop) window.PAAndroid.stop(); } catch (e4) {} } }
    else if (a === 'rmOn') { rmStart(true); return; }
    else if (a === 'rmOff') { rmStart(false); return; }
    else if (a === 'rmNew') { RM.code = String(1000 + Math.floor(Math.random() * 9000)); rmStart(true); return; }
    else if (a === 'ecranOut') { location.hash = T().players.length ? '#tournoi' : '#minuteur'; return; }
    else if (a === 'done') EDIT = false;
    else if (a === 'txtApply') { var tx = document.getElementById('tmText'); if (tx) { ST.text = tx.value; ST.structAt = Date.now(); ST.smod = true; EDROW = -1; } }
    else if (a === 'lvUp' || a === 'lvDown') {
      var LM = levels(), im = +t.getAttribute('data-v'), jm = im + (a === 'lvUp' ? -1 : 1);
      if (LM[im] && LM[jm]) { var tmp = LM[im]; LM[im] = LM[jm]; LM[jm] = tmp; ST.text = toText(LM); if (isWed() && !ST.wedAnteFrom && (LM[im].pause || LM[jm].pause)) wedApply(); ST.structAt = Date.now(); ST.smod = true; if (EDROW === im) EDROW = jm; if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0); }
    }
    else if (a === 'stSave') {
      var nmE = document.getElementById('tmStName'), nm = (nmE && nmE.value || '').trim();
      if (!nm) { STMSG = 'Donne un nom à ta structure (par exemple « Deep du vendredi »).'; }
      else if (!levels().length) { STMSG = 'La structure est vide : rien à enregistrer.'; }
      else {
        var lst = myStructs(), ex = lst.filter(function (x) { return x.name.toLowerCase() === nm.toLowerCase(); })[0];
        if (ex && typeof confirm === 'function' && !confirm('Remplacer la structure « ' + ex.name + ' » ?')) return;
        ST.sname = nm; ST.smod = false; lst = lst.filter(function (x) { return x !== ex; }); lst.unshift({ name: nm, text: ST.text, cfg: JSON.parse(JSON.stringify(cfg())), mins: ST.mins, at: Date.now() });
        setMyStructs(lst); STMSG = 'Structure « ' + nm + ' » enregistrée dans Mes structures.';
      }
    }
    else if (a === 'stLoad') {
      var sl = myStructs()[+t.getAttribute('data-v')];
      if (sl) { ST.text = sl.text; ST.sname = sl.name; ST.smod = false; ST.wedAnteFrom = 0; EDROW = -1; setTimeout(function () { try { window.scrollTo(0, 0); } catch (e9) {} }, 0); if (sl.cfg) ST.cfg = JSON.parse(JSON.stringify(sl.cfg)); if (sl.mins) ST.mins = sl.mins; ST.structAt = Date.now(); if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0); STMSG = 'Structure « ' + sl.name + ' » chargée. Ajuste les durées et les antes (réglages rapides), puis « Enregistrer et revenir au minuteur ».'; }
    }
    else if (a === 'stDel') {
      var lsd = myStructs(), kd = +t.getAttribute('data-v'), sd = lsd[kd];
      if (sd && (typeof confirm !== 'function' || confirm('Supprimer la structure « ' + sd.name + ' » ?'))) { lsd.splice(kd, 1); delStruct(sd.name); setMyStructs(lsd); STMSG = 'Structure « ' + sd.name + ' » supprimée.'; }
    }
    else if (a === 'lvDel' || a === 'lvAdd' || a === 'lvPause') {
      var LL = levels(), i0 = +t.getAttribute('data-v');
      if (a === 'lvDel') LL.splice(i0, 1);
      else if (a === 'lvPause') LL.splice(i0 + 1, 0, { pause: true, min: cfg().pauseMin || 10 });
      else {
        var prevL = LL.slice(0, i0 + 1).filter(function (x) { return !x.pause; }).pop(), nn = (LL.slice(0, i0 + 1).filter(function (x) { return !x.pause; }).length) + 1, u0 = unitAt(nn);
        var nb0 = prevL ? upTo(NICE.filter(function (x) { return x > prevL.bb; }).reduce(function (bst, x) { return Math.abs(x - prevL.bb * 1.33) < Math.abs(bst - prevL.bb * 1.33) ? x : bst; }, prevL.bb * 2), 2 * u0) : upTo(cfg().bb, 2 * u0);
        LL.splice(i0 + 1, 0, { n: 0, sb: nb0 / 2, bb: nb0, ante: prevL && prevL.ante ? (prevL.bbAnte ? nb0 : upTo(prevL.ante * nb0 / prevL.bb, u0)) : 0, bbAnte: !!(prevL && prevL.bbAnte), min: prevL ? prevL.min : ST.mins });
      }
      ST.text = toText(LL); ST.structAt = Date.now(); ST.smod = true; EDROW = a === 'lvDel' ? -1 : i0 + 1;
    }
    else if (a === 'lvOpen') { var vo = +t.getAttribute('data-v'); EDROW = EDROW === vo ? -1 : vo; }
    else if (a === 'qMins' || a === 'qAnte') {
      var LQ = levels(), gv = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
      if (a === 'qMins') { var qm = Math.max(1, Math.min(240, parseInt(gv('qMins'), 10) || 0)); if (qm) LQ.forEach(function (l) { if (!l.pause) l.min = qm; }); }
      else { var qk = gv('qAnteK'), qn = Math.max(1, parseInt(gv('qAnteN'), 10) || 1); LQ.forEach(function (l) { if (l.pause) return; if (qk === 'none' || l.n < qn) { l.ante = 0; l.bbAnte = false; } else if (qk === 'bb') { l.bbAnte = true; l.ante = l.bb; } else { l.bbAnte = false; l.ante = upTo(l.bb / 8, unitAt(l.n)); } }); }
      ST.text = toText(LQ); ST.structAt = Date.now(); ST.smod = true; if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0);
    }
    else if (a === 'gen' || a === 'preview' || a === 'savestruct') {
      var v = function (id, d) { var el = document.getElementById(id); var x = el ? parseInt(el.value, 10) : NaN; return isNaN(x) ? d : x; };
      var g = function (id, d) { var el = document.getElementById(id); return el ? el.value : d; };
      var c0 = cfg();
      ST.cfg = Object.assign(cfg(), { sb: Math.max(1, v('tmSb', c0.sb)), bb: Math.max(1, v('tmBb', c0.bb)), n: Math.max(1, Math.min(90, v('tmN', c0.n))), mins: Math.max(1, Math.min(120, v('tmMins', c0.mins))), speed: g('tmSpeed', c0.speed), ante: g('tmAnte', c0.ante), anteFrom: Math.max(1, v('tmAnteFrom', c0.anteFrom)), pauseEvery: Math.max(0, v('tmPEvery', c0.pauseEvery)), pauseMin: Math.max(1, v('tmPMin', c0.pauseMin)), chips: Math.max(0, v('tmChips', c0.chips)), reStack: Math.max(0, v('tmRe', c0.reStack)), addStack: Math.max(0, v('tmAdd', c0.addStack)) });
      if (ST.cfg.sb > ST.cfg.bb) ST.cfg.sb = Math.round(ST.cfg.bb / 2);
      if (a === 'gen') ST.mins = ST.cfg.mins; // la durée par défaut ne change qu'en créant une structure (sinon les niveaux sans durée écrite bougeraient)
      var csE = document.getElementById('tmChipSet'), cuE = document.getElementById('tmColorUp'); if (csE) ST.cfg.chipSet = csE.value; if (cuE) ST.cfg.colorUp = cuE.value;
      if (a === 'gen') { ST.text = generate(ST.cfg); ST.sname = 'Structure créée automatiquement'; ST.smod = false; EDROW = -1; }
      ST.structAt = Date.now(); if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0);
      if (a === 'savestruct') {
        // un tournoi lancé continue au même niveau ; sinon le chrono repart du niveau 1
        var L2 = levels(), started = ST.since || ST.idx > 0 || (ST.t && ST.t.drawn && L2.length && ST.rem !== L2[0].min * 60);
        if (!started) { ST.idx = 0; ST.rem = L2.length ? L2[0].min * 60 : 0; ST.since = null; awake(false); }
        else { var sv = live(); ST.idx = Math.min(sv.idx, Math.max(0, L2.length - 1)); ST.rem = Math.min(sv.rem, L2[ST.idx] ? L2[ST.idx].min * 60 : sv.rem); if (ST.since) ST.since = Date.now(); }
        EDIT = false; EDROW = -1; try { window.scrollTo(0, 0); } catch (e8) {}
      }
    }
    save(); keepScroll(function () { U().render(); });
  });
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.classList || !el.classList.contains('lv-in')) return;
    var LL = levels(), i = +el.getAttribute('data-i'), f = el.getAttribute('data-f'), x = parseInt(String(el.value).replace(/\s/g, ''), 10), l = LL[i]; if (!l) return;
    if (f === 'kind') { l.bbAnte = el.value === 'bb'; if (el.value === 'none') l.ante = 0; else if (!l.ante) l.ante = l.bbAnte ? l.bb : upTo(l.bb / 8, unitAt(l.n)); if (l.bbAnte) l.ante = l.bb; }
    else if (!isNaN(x) && x >= 0) { l[f] = f === 'min' ? Math.max(1, Math.min(240, x)) : x; if (f === 'bb' && l.bbAnte && l.ante) l.ante = x; }
    ST.text = toText(LL); ST.structAt = Date.now(); ST.smod = true; save(); keepScroll(function () { U().render(); });
  });
  document.addEventListener('change', function (e) { if (e.target && e.target.id === 'tnDate') { T().date = e.target.value; save(); U().render(); return; } });
  document.addEventListener('change', function (e) { var id = e.target && e.target.id;
    if (id === 'tnPrize' || id === 'tnPaid') { T()[id === 'tnPrize' ? 'prize' : 'paid'] = Math.max(0, parseInt(e.target.value, 10) || 0); save(); U().render(); return; }
    if (id === 'tnColor') { ST.structAt = Date.now(); if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0); ST.cfg = cfg(); ST.cfg.colorUp = String(e.target.value || '').slice(0, 120); save(); U().render(); return; }
    var k = { tnChips: 'chips', tnRe: 'reStack', tnAdd: 'addStack', tnReEnd: 'reEnd', tnAddP: 'addPause' }[id]; if (!k) return; ST.structAt = Date.now(); if (window.PA_CLUBSYNC) setTimeout(window.PA_CLUBSYNC.dirty, 0); ST.cfg = cfg(); ST.cfg[k] = Math.max(0, parseInt(e.target.value, 10) || 0); save(); U().render(); });
  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'tnRosterFile' || !e.target.files || !e.target.files[0]) return;
    var rd = new FileReader(); rd.onload = function () { var ta = document.getElementById('tnRoster'); if (ta) ta.value = String(rd.result || '').replace(/\r/g, '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).join('\n'); }; rd.readAsText(e.target.files[0]);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'tnNewM') { var bt = document.querySelector('[data-tmact="addMember"]'); if (bt) { e.preventDefault(); bt.click(); } } });
  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'manQ' || !MAN) return;
    MAN.q = e.target.value; var esc = U().esc, t = T(), q = MAN.q.toLowerCase(), un = manUnplaced(), cand = un.filter(function (x) { return !q || x.name.toLowerCase().indexOf(q) >= 0; }), box = document.querySelector('#manPick .man-pick');
    if (box) box.innerHTML = cand.map(function (x) { return '<button class="btn" data-tmact="manPut" data-v="' + t.players.indexOf(x) + '">' + esc(x.name) + '</button>'; }).join('') || '<span class="small muted">Aucun pseudo ne correspond.</span>';
  });
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'tnFind') { FIND.q = e.target.value; FIND.msg = ''; var r = document.getElementById('tnFound'); if (r) r.innerHTML = findHtml(); } });
  // élimination : idx = joueur qui sort, by = index de celui qui l'élimine ('' = inconnu)
  function doKO(idx, by) {
    if (by === null || by === undefined || by === -1) by = '';
    var tk = T(), pk = tk.players[idx]; syncHolder(tk);
      if (pk && !pk.out) {
        var lft = alivePl().length, killer = by !== '' ? tk.players[+by] : null;
        pk.out = true; pk.place = lft; pk.from = 'table ' + pk.table + ' siège ' + pk.seat; pk.table = null;
        pk.koAt = Date.now(); pk.koLevel = lvlNow(); pk.koBy = killer ? killer.name : null;
        var bmsg = '';
        if (killer && tk.holder && pk.name.toLowerCase() === tk.holder.toLowerCase()) { killer.bonus = (killer.bonus || 0) + (window.PA_LEAGUE ? window.PA_LEAGUE.BONUS : 2); killer.bountyFrom = pk.name; pk.bountyTakenBy = killer.name; bmsg = '<br><b>Prime : ' + killer.name + ' élimine le dernier vainqueur et gagne ' + (window.PA_LEAGUE ? window.PA_LEAGUE.BONUS : 2) + ' points !</b>'; }
        var snap0 = snap(), mv = rebalance(), nmv = noteMoves(snap0);
        mv = mv.filter(function (x) { return /Table finale/.test(x); });
        var newMv = nmv ? (tk.pending || []).slice(-nmv) : [], pay = payout(tk), lot = pay[lft - 1], wlot = pay[0];
        if (lot) pk.prize = lot.amt;
        var win1 = alivePl().length === 1 ? alivePl()[0] : null; if (win1 && wlot) win1.prize = wlot.amt;
        if (win1) { freeze(); ST.since = null; awake(false); } // fin du tournoi : le chrono s'arrête
        var fxd = 0; try { if (window.PA_FX) fxd = window.PA_FX.ko({ kind: KOFX, name: pk.name, place: lft, by: killer ? killer.name : '', bounty: !!bmsg, bonus: window.PA_LEAGUE ? window.PA_LEAGUE.BONUS : 2, winner: win1 ? win1.name : null }); } catch (eFx) {} KOFX = null;
        sayLater(fxd, pk.name + ' sort à la ' + ordSay(lft) + ' place' + (killer ? ', éliminé par ' + killer.name : '') + (lot ? ', et remporte ' + lot.amt + ' euros' : '') + '.' + (bmsg ? ' Prime de ' + (window.PA_LEAGUE ? window.PA_LEAGUE.BONUS : 2) + ' points pour ' + killer.name + ' !' : '') +
          (alivePl().length === 1 ? ' ' + alivePl()[0].name + ' remporte le tournoi' + (wlot ? ' et ' + wlot.amt + ' euros' : '') + ' ! Bravo !' : (mv.length ? ' Table finale !' : '') + (newMv.length ? (newMv.length <= 4 ? ' Changement de place : ' + newMv.map(function (m) { return m.name + ', table ' + m.tt + ', siège ' + m.ts; }).join(' ; ') + '.' : ' ' + newMv.length + ' joueurs changent de place, regardez l’écran.') : '')));
        tk.msg = pk.name + ' sort à la ' + lft + 'e place' + (killer ? ', éliminé par ' + killer.name : '') + (lot ? ' — lot : ' + eur(lot.amt) : '') + ' (' + new Date(pk.koAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ', ' + pk.koLevel + ').' + bmsg + (nmv ? '<br>' + nmv + ' joueur' + (nmv > 1 ? 's changent' : ' change') + ' de place : voir la liste.' : '') + (mv.length ? '<br><b>Table finale !</b>' : '') + (alivePl().length === 1 ? '<br><b>' + alivePl()[0].name + ' gagne le tournoi !</b>' : '');
      }
  }
  /* ---------- Télécommande : le téléphone pilote le tournoi, le PC sert de relais sur le wifi ---------- */
  var RM = { on: false, code: '', urls: [], seen: -1, err: '', h: null };
  function isPC() { return !!(window.PA_SYNC && window.PA_SYNC.isPC); }
  function rmSave() { try { localStorage.setItem('pa2remote', JSON.stringify({ on: RM.on, code: RM.code })); } catch (e) {} }
  function rmStart(on) {
    if (!isPC()) return;
    if (!RM.code) RM.code = String(1000 + Math.floor(Math.random() * 9000));
    fetch('/api/remote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on: on, code: RM.code }) }).then(function (r) { return r.json(); }).then(function (j) {
      RM.on = !!j.on; RM.urls = j.urls || []; RM.err = j.err || ''; RM.seen = j.seen; rmSave(); clearInterval(RM.h); if (RM.on) { RM.h = setInterval(rmPush, 1000); rmPush(); } U().render();
    }).catch(function () { RM.err = 'Télécommande indisponible : mets l’appli PC à jour.'; U().render(); });
  }
  function rmPush() {
    if (!RM.on) return;
    fetch('/api/remote/state', { method: 'POST', body: JSON.stringify(remoteState()) }).then(function (r) { return r.json(); }).then(function (j) {
      var was = RM.seen >= 0 && RM.seen < 6; RM.seen = j.seen; var now = RM.seen >= 0 && RM.seen < 6;
      if (j.cmds && j.cmds.length) { j.cmds.forEach(remoteDo); save(); keepScroll(function () { U().render(); }); }
      else if (was !== now) { var el = document.getElementById('rmStat'); if (el) el.innerHTML = rmStatus(); }
    }).catch(function () {});
  }
  function rmStatus() { return RM.seen >= 0 && RM.seen < 6 ? '<span style="color:#3ddc84">● Téléphone connecté</span>' : '<span class="muted">○ En attente du téléphone…</span>'; }
  function rmCard() {
    var h = '<div class="card stack"><div class="row" style="justify-content:space-between;gap:8px"><b>📱 Télécommande</b>' + (window.PA_GUIDE ? window.PA_GUIDE.link('telecommande') : '') + '</div>';
    if (!isPC()) return h + '<div class="small muted">Pilote le tournoi depuis ton téléphone (lancer, pause, sorties, re-entry, changements de place) pendant que le PC affiche l’écran télé. Elle s’active depuis l’appli PC, qui sert de relais sur le wifi du club.</div></div>';
    if (!RM.on) return h + '<div class="small muted">Le PC affiche l’écran télé, toi tu gères tout depuis ton téléphone à la table. Le téléphone et le PC doivent être sur le même wifi.</div>' + (RM.err ? '<div class="small" style="color:#ff8a8f">' + RM.err + '</div>' : '') + '<button class="btn gold block" data-tmact="rmOn">Activer la télécommande</button></div>';
    return h + '<div class="small muted">Sur ton téléphone, connecté au même wifi, ouvre :</div>' + (RM.urls.length ? RM.urls.map(function (u) { return '<div class="rm-url">' + u + '</div>'; }).join('') : '<div class="small" style="color:#ff8a8f">Pas de réseau local trouvé : connecte le PC au wifi.</div>') +
      '<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>Code : <b class="rm-code">' + RM.code + '</b></span><span id="rmStat">' + rmStatus() + '</span></div>' +
      '<div class="small muted">Si Windows demande d’autoriser Poker Academy sur le pare-feu, accepte pour les réseaux privés.</div><div class="row" style="gap:8px"><button class="btn" data-tmact="rmNew" style="flex:1">Nouveau code</button><button class="btn" data-tmact="rmOff" style="flex:1">Arrêter</button></div></div>';
  }
  function remoteState() {
    var s = live(), t = T(), l = s.L[s.idx] || {}, chips = chipsInPlay(), bb = curBB(s), avg = t.left > 0 ? chips / t.left : 0, LG = window.PA_LEAGUE; syncHolder(t);
    var al = alivePl();
    return { at: Date.now(), lvl: l.pause ? 'Pause' : 'Niveau ' + l.n, bl: l.pause ? 'Pause' : fmt(l.sb) + ' / ' + fmt(l.bb), ante: l.ante ? anteTxt(l) : '', rem: s.rem, run: !!ST.since, next: nextInfo(s),
      left: t.left, total: t.entrants + t.re, avg: avg ? fmt(Math.round(avg)) : '', avgBB: avg && bb ? Math.round(avg / bb) : 0, voice: vOn(), name: LG && t.players.length ? { mercredi: 'Tournoi du mercredi', deep: 'Deep du vendredi', libre: 'Tournoi' }[t.type || 'mercredi'] : 'Tournoi du club',
      holder: t.holder || '', drawn: !!t.drawn, msg: String(t.msg || '').replace(/<br>/g, ' · ').replace(/<[^>]+>/g, ''), badges: s.L.length ? rulesBadges(s) : [], prize: prizeLine(t),
      players: t.players.map(function (x, i) { return { i: i, n: x.name, t: x.table || 0, s: x.seat || 0, o: x.out ? 1 : 0, p: x.place || 0, by: x.koBy || '', e: x.entries || 1 }; }),
      pend: (t.pending || []).map(function (m) { return { n: m.name, tt: m.tt, ts: m.ts, ft: m.ft || 0, fs: m.fs || 0 }; }), win: al.length === 1 && t.players.length > 1 ? al[0].name : '', saved: !!t.saved, canLeague: !!LG };
  }
  function remoteDo(c) {
    if (!c || !c.a) return;
    if (c.a === 'ko') { doKO(+c.i, c.by === '' || c.by === null || c.by === undefined ? '' : +c.by); return; }
    if (['toggle', 'next', 'prev', 'plus', 'minus', 'voice', 'movesDone', 'reentry', 'unko', 'addPlus', 'saveLeague'].indexOf(c.a) < 0) return;
    var b = document.createElement('button'); b.setAttribute('data-tmact', c.a); if (c.i !== undefined) b.setAttribute('data-v', String(c.i)); b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove();
  }
  setTimeout(function () { try { var r = JSON.parse(localStorage.getItem('pa2remote') || 'null'); if (r) { RM.code = r.code || ''; if (r.on) rmStart(true); } } catch (e) {} }, 1500);
  /* ---------- Écran pour la télé du club ---------- */
  function ecranView() {
    var ui = U(), esc = ui.esc, s = live(), t = T(), LG = window.PA_LEAGUE, c = cfg();
    if (!s.L.length) return view(); syncHolder(t);
    var l = s.L[s.idx], run = !!ST.since, chips = chipsInPlay(), avg = t.left > 0 ? chips / t.left : 0, bb = curBB(s), al = alivePl();
    var typeName = LG && t.players.length ? { mercredi: 'Tournoi du mercredi', deep: 'Deep du vendredi', libre: 'Tournoi' }[t.type || 'mercredi'] : 'Tournoi du club';
    var pz = -1, secs = s.rem; for (var k = s.idx + 1; k < s.L.length; k++) { if (s.L[k].pause) { pz = k; break; } secs += s.L[k].min * 60; }
    var stat = function (lab, val, sub) { return '<div class="ec-stat"><span>' + lab + '</span><b>' + val + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; };
    var seatMode = !!(t.seatsTv && t.drawn && al.length > 1), ended = t.drawn && al.length === 1 && t.players.length > 1;
    var wanted = LG && t.type !== 'libre' && t.holder && t.players.some(function (x) { return !x.out && x.name.toLowerCase() === t.holder.toLowerCase(); }) ? '<div class="ec-wanted"><span>Tête mise à prix</span><b>' + esc(t.holder) + '</b><small>+' + LG.BONUS + ' points pour qui l’élimine</small></div>' : '';
    var y = (t.date || (LG ? LG.today() : '')).slice(0, 4), top5 = '';
    if (LG && y) { try { var stg = LG.standings(LG.load().list.filter(function (x) { return x.date.slice(0, 4) === y; }), y).slice(0, 5); if (stg.length) top5 = '<div class="ec-stat ec-list"><span>Championnat ' + y + ' · top 5</span>' + stg.map(function (o, i) { return '<p><i>' + (i + 1) + '</i><em>' + esc(o.name) + '</em><b>' + String(o.total).replace('.', ',') + ' pts</b></p>'; }).join('') + '</div>'; } catch (e) {} }
    var h = '<div class="ec' + (l.pause ? ' ec-pause' : '') + (seatMode ? ' ec-seatmode' : '') + '">' +
      '<div class="ec-top"><img class="ec-logo" src="img/club-logo.webp" alt="VIPoker Vire Normandie"><span class="ec-title">' + esc(typeName) + (t.date ? ' · ' + t.date.split('-').reverse().slice(0, 2).join('/') : '') + '</span><span id="ecNow">' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '</span></div>';
    var bdg = ended ? '' : '<div class="ec-rules" id="ecRules">' + rulesBadges(s).map(badgeHtml).join('') + '</div>';
    var bar = '<div class="ec-bar"><i id="ecBar" style="width:' + Math.max(0, 100 - s.rem / (l.min * 60) * 100).toFixed(1) + '%"></i></div>';
    if (ST.brk) {
      var bk = Math.max(0, (ST.brk.until - Date.now()) / 1000);
      h = h.replace('<div class="ec' + (seatMode ? ' ec-seatmode' : ''), '<div class="ec ec-pause' + (seatMode ? ' ec-seatmode' : ''));
      h += '<div class="ec-main"><div class="ec-clockbox"><div class="ec-lvl">☕ Pause</div><div class="ec-clock ec-pclock" id="ecBrk">' + mmss(bk) + '</div>' +
        '<div class="ec-ante">Retour aux tables à <b>' + new Date(ST.brk.until).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '</b></div>' +
        '<div class="ec-next">Reprise : ' + (l.pause ? 'pause' : 'niveau ' + l.n + ' · ' + fmt(l.sb) + ' / ' + fmt(l.bb) + ' · encore ' + mmss(s.rem)) + '</div></div><div class="ec-side">' + wanted + top5 + (!wanted && !top5 ? (t.entrants || t.players.length ? stat('Joueurs', t.left + '<small> / ' + (t.entrants + t.re) + '</small>', '') : '') + (avg ? stat('Tapis moyen', fmt(Math.round(avg)), bb ? Math.round(avg / bb) + ' grosses blindes' : '') : '') : '') + '</div></div>';
    } else if (l.pause) {
      // ---- écran de pause : grand compte à rebours, reprise, retrait des jetons, prime, championnat ----
      var np = nextPlay(s.L, s.idx + 1), cu = colorUps().filter(function (x) { return np && x.lvl === np.n; }), addOn = c.addPause && pauseNo(s.L, s.idx) === c.addPause;
      var back = run ? new Date(Date.now() + s.rem * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
      h += '<div class="ec-main"><div class="ec-clockbox"><div class="ec-lvl">☕ Pause' + (run ? '' : ' · <em>chrono arrêté</em>') + '</div>' +
        '<div class="ec-clock ec-pclock" id="ecClock">' + mmss(s.rem) + '</div>' + bar +
        '<div class="ec-ante">' + (back ? 'Retour aux tables à <b>' + back + '</b>' : 'Retour aux tables à la fin du compte à rebours') + '</div>' +
        '<div class="ec-next" id="ecNext">' + nextInfo(s) + '</div>' + bdg + '</div><div class="ec-side">' +
        cu.map(function (x) { return '<div class="ec-alert"><span>Retrait des jetons</span><b>Jetons de ' + fmt(x.chip) + '</b><small>À échanger maintenant, avant la reprise</small></div>'; }).join('') +
        (addOn ? '<div class="ec-alert"><span>Add-on</span><b>C’est maintenant</b><small>' + (c.addStack || c.chips ? fmt(c.addStack || c.chips) + ' jetons' : '') + '</small></div>' : '') +
        wanted + top5 + (!cu.length && !addOn && !wanted && !top5 ? stat('Joueurs', t.left + '<small> / ' + (t.entrants + t.re) + '</small>', '') + (avg ? stat('Tapis moyen', fmt(Math.round(avg)), '') : '') : '') + '</div></div>';
    } else {
      // ---- jeu : chrono à gauche, 2 chiffres fixes + un panneau qui tourne toutes les 15 s à droite ----
      var outs = lastOuts(4), R = [];
      if (prizeLine(t)) R.push('<div class="ec-stat ec-prize"><span>Dotation ' + eur(t.prize) + ' · ' + payout(t).length + ' places payées</span><b class="ec-pz">' + payout(t).map(function (p) { return '<i>' + p.place + (p.place === 1 ? 'er' : 'e') + ' <em>' + eur(p.amt) + '</em></i>'; }).join('') + '</b></div>');
      if (outs.length) R.push('<div class="ec-stat ec-list"><span>Dernières sorties</span>' + outs.map(function (x) { return '<p><i>' + x.place + 'e</i><em>' + esc(x.name) + '</em>' + (x.koBy ? '<small>par ' + esc(x.koBy) + '</small>' : '') + '</p>'; }).join('') + '</div>');
      if (wanted) R.push(wanted);
      R.push('<div class="ec-stat ec-list"><span>Les chiffres</span>' + (chips ? '<p><em>Jetons en jeu</em><b>' + fmt(chips) + '</b></p>' : '') + (pz > 0 ? '<p><em>Prochaine pause</em><b>dans ' + dur(secs) + '</b></p>' : '') + (t.re ? '<p><em>Re-entry</em><b>' + t.re + '</b></p>' : '') + (t.add ? '<p><em>Add-on</em><b>' + t.add + '</b></p>' : '') + '<p><em>Niveau</em><b>' + l.n + ' / ' + s.L.filter(function (x) { return !x.pause; }).length + '</b></p></div>');
      if (top5) R.push(top5);
      var rk = rotK(R.length);
      h += '<div class="ec-main"><div class="ec-clockbox">' +
        '<div class="ec-lvl">Niveau ' + l.n + (run ? '' : ' · <em>en attente</em>') + '</div>' +
        '<div class="ec-bl">' + fmt(l.sb) + ' / ' + fmt(l.bb) + '</div>' +
        '<div class="ec-ante">' + (l.ante ? anteTxt(l) : '&nbsp;') + '</div>' +
        '<div class="ec-clock" id="ecClock">' + mmss(s.rem) + '</div>' + bar +
        '<div class="ec-next" id="ecNext">' + nextInfo(s) + '</div>' + bdg + '</div>' +
        '<div class="ec-side">' + (t.entrants || t.players.length ? stat('Joueurs', t.left + '<small> / ' + (t.entrants + t.re) + '</small>', '') : '') +
        (avg ? stat('Tapis moyen', fmt(Math.round(avg)), bb ? Math.round(avg / bb) + ' grosses blindes' : '') : '') +
        '<div class="ec-rot">' + R.map(function (x, i) { return '<div' + (i === rk ? ' class="on"' : '') + '>' + x + '</div>'; }).join('') + '</div></div></div>';
    }
    // bas : changements de place, puis les tables en colonnes
    var P = t.pending || [];
    if (seatMode) h += '<div class="ec-seats"><b>Placement des joueurs</b><div>' + seatList().map(function (x) { return '<span><em>' + esc(x.name) + '</em> T' + x.table + ' · S' + x.seat + '</span>'; }).join('') + '</div></div>';
    else if (P.length) h += '<div class="ec-moves"><b>Changements de place</b>' + P.slice(-12).map(function (m) { return '<span><em>' + esc(m.name) + '</em> → table ' + m.tt + ' · siège ' + m.ts + '</span>'; }).join('') + '</div>';
    if (t.drawn && al.length > 1 && !seatMode) {
      var tb = tablesOf(), ids = Object.keys(tb).map(Number).sort(function (a, b) { return a - b; });
      h += '<div class="ec-tables" style="--n:' + ids.length + '">' + ids.map(function (id) { return '<div><b>Table ' + id + '</b><div>' + tb[id].slice().sort(function (a, b) { return a.seat - b.seat; }).map(function (q) { return '<span><i>' + q.seat + '</i>' + esc(q.name) + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div>';
    }
    if (ended) { var pod = [al[0]].concat(t.players.filter(function (x) { return x.out; }).sort(function (a, b) { return a.place - b.place; }).slice(0, 2)), pay = payout(t);
      h += '<div class="ec-win">🏆 ' + esc(al[0].name) + ' remporte le tournoi !</div><div class="ec-pod">' + pod.map(function (x, i) { return '<span>' + ['🥇', '🥈', '🥉'][i] + ' <em>' + esc(x.name) + '</em>' + (pay[i] ? ' · ' + eur(pay[i].amt) : '') + '</span>'; }).join('') + '</div>'; }
    h += '<div class="ec-ctrl"><button data-tmact="ecranOut" aria-label="Quitter">‹ Quitter</button><button data-tmact="prev">⏮</button><button class="ec-play" data-tmact="toggle">' + (run ? '❚❚ Pause' : ST.brk ? '▶ Reprendre' : '▶ Lancer') + '</button><button data-tmact="next">⏭</button><button data-tmact="voice">' + (vOn() ? '🔊' : '🔇') + '</button><button data-tmact="full">⛶ Plein écran</button>' + (canCast() ? '<button data-tmact="cast">📡 Diffuser</button>' : '') + '</div></div>';
    return h;
  }
  // clavier sur l’écran télé et le minuteur : espace = lancer / pause, flèches = niveau
  document.addEventListener('keydown', function (e) {
    if (!/^#(ecran|minuteur)/.test(location.hash) || EDIT || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
    var m = { ' ': 'toggle', ArrowRight: 'next', ArrowLeft: 'prev', f: 'full', v: 'voice' }[e.key]; if (!m) return;
    var b = document.querySelector('[data-tmact="' + m + '"]'); if (b) { e.preventDefault(); b.click(); }
  });
  // structure partagée avec l'autre appli (jamais pendant qu'un tournoi tourne)
  function getStruct() { return { text: ST.text, cfg: ST.cfg || null, at: ST.structAt || 0 }; }
  function setStruct(o) {
    if (!o || !o.text || (o.at || 0) <= (ST.structAt || 0) || ST.since) return false;
    var running = ST.idx || (ST.rem && levels()[0] && ST.rem !== levels()[0].min * 60);
    ST.text = o.text; if (o.cfg) ST.cfg = o.cfg; ST.structAt = o.at;
    if (!running) { var L0 = levels(); ST.idx = 0; ST.rem = L0.length ? L0[0].min * 60 : 0; }
    save(); return true;
  }
  function renameLive(recId, old, nu) { // un pseudo corrigé dans le classement : même correction dans le tournoi du chrono
    var t = T(); if (!t || t.recId !== recId) return;
    var k = old.toLowerCase();
    t.players.forEach(function (x) { if (x.name.toLowerCase() === k) x.name = nu; if (x.koBy && x.koBy.toLowerCase() === k) x.koBy = nu; if (x.bountyFrom && String(x.bountyFrom).toLowerCase() === k) x.bountyFrom = nu; });
    if (t.holder && t.holder.toLowerCase() === k) t.holder = nu;
    save();
  }
  window.PA_TIMER = { renameLive: renameLive, tab: function (v) { TAB = v; }, getStruct: getStruct, setStruct: setStruct, getStructs: getStructs, setStructs: setStructs, view: view, tournoi: tournoiView, ecran: ecranView, payout: payout, _rulesSay: rulesSay, _reOpen: reOpen, _live: live, _levels: levels, _generate: generate };
})();
