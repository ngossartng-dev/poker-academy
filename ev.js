/* Poker Academy v3.28 — Étude Viroise : le tournoi en ligne du club (site https://poker-academy-live.ngossart-ng.workers.dev).
   Dans l'appli : prochain tournoi, inscription, classement Étude Viroise (barème du championnat, sans prime, 0 point au championnat
   du club), derniers résultats, et tes mains rapatriées dans Analyser (Bilan de Yo). Couleur : bleu. */
(function () {
  'use strict';
  var URL0 = (function () { try { return localStorage.getItem('paEVurl') || ''; } catch (e) { return ''; } })() || 'https://poker-academy-live.ngossart-ng.workers.dev', KEY = 'paEV', DKEY = 'paEVdata', SKEY = 'paEVhands';
  var E = { busy: false, err: '', msg: '', y: null };
  function U() { return window.PA_UI; }
  function esc(s) { return U() ? U().esc(s) : String(s); }
  function acc() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function setAcc(a) { try { if (a) localStorage.setItem(KEY, JSON.stringify(a)); else localStorage.removeItem(KEY); } catch (e) {} }
  function data() { try { return JSON.parse(localStorage.getItem(DKEY) || 'null'); } catch (e) { return null; } }
  function setData(d) { try { localStorage.setItem(DKEY, JSON.stringify(d)); } catch (e) {} }
  function pseudoGuess() { var p = window.PA && PA.player && PA.player(); return p && p.pseudo ? String(p.pseudo).toUpperCase() : ''; }
  function fmtN(n) { return Math.round(n).toLocaleString('fr-FR'); }
  function when(t) { var d = new Date(t), j = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'][d.getDay()]; return j + ' ' + ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + ' à ' + d.getHours() + ' h' + (d.getMinutes() ? ' ' + ('0' + d.getMinutes()).slice(-2) : ''); }
  function inDays(t) { var a = new Date(); a.setHours(0, 0, 0, 0); var b = new Date(t); b.setHours(0, 0, 0, 0); var n = Math.round((b - a) / 864e5); return n <= 0 ? 'ce soir' : n === 1 ? 'demain' : 'dans ' + n + ' j'; }
  function openSite(path) {
    var u = URL0 + '/' + (path || '');
    if (location.hostname === '127.0.0.1' && window.PA_SYNC && window.PA_SYNC.isPC) { fetch('/api/open?u=' + encodeURIComponent(u)); return; }
    if (window.PAAndroid && PAAndroid.openUrl) { PAAndroid.openUrl(u); return; }
    window.open(u, '_blank', 'noopener');
  }
  function get(path, cb) {
    var a = acc(); if (!a || !a.token) { cb(null, 'login'); return; }
    fetch(URL0 + path, { headers: { authorization: 'Bearer ' + a.token } }).then(function (r) {
      if (r.status === 401) { setAcc(null); throw 'login'; }
      return /export/.test(path) ? r.text() : r.json();
    }).then(function (j) { cb(j); }, function (e) { cb(null, e === 'login' ? 'login' : 'net'); });
  }
  // rafraîchit les infos (au plus toutes les 2 minutes, sauf demande), puis rapatrie les mains des tournois terminés
  function refresh(force, done) {
    // n'appelle done (qui réaffiche) qu'après un vrai échange avec le site, jamais tout de suite : sinon boucle d'affichage
    var d = data(); if (!force && d && Date.now() - (d.at || 0) < 120e3) return;
    if (!acc() || E.busy) return;
    E.busy = true;
    get('/api/ev', function (j, err) {
      E.busy = false; E.at = Date.now();
      if (!j) { if (Date.now() - (E.fail || 0) < 120e3) return; E.fail = Date.now(); E.err = err === 'login' ? '' : 'Pas de connexion au site Étude Viroise.'; done && done(); return; }
      j.at = Date.now(); setData(j); E.err = ''; pullHands(j, done);
    });
  }
  function pullHands(j, done) {
    var seen = {}; try { seen = JSON.parse(localStorage.getItem(SKEY) || '{}'); } catch (e) {}
    var todo = (j.recent || []).filter(function (t) { return t.me && !seen[t.id]; }).slice(0, 3);
    if (!todo.length || !window.PA_HH) { setTimeout(function () { done && done(); }, 0); return; }
    var k = 0, added = 0;
    (function next() {
      if (k >= todo.length) { try { localStorage.setItem(SKEY, JSON.stringify(seen)); } catch (e) {} if (added) E.msg = added + ' main' + (added > 1 ? 's' : '') + ' de l’Étude Viroise ajoutée' + (added > 1 ? 's' : '') + ' dans Analyser.'; done && done(); return; }
      var t = todo[k++];
      get('/api/t/' + t.id + '/export?mine=1', function (txt) {
        if (typeof txt === 'string' && txt.length > 50) { try { var r = window.PA_HH.importTexts([txt], 'etude'); added += (r && r.added) || 0; seen[t.id] = 1; } catch (e) {} }
        next();
      });
    })();
  }
  function login() {
    var p = (document.getElementById('evP') || {}).value || '', c = (document.getElementById('evC') || {}).value || '', k = (document.getElementById('evK') || {}).value || '';
    p = p.trim().toUpperCase(); if (!p || !c) { E.err = 'Ton pseudo du club et le code joueur.'; U().render(); return; }
    E.busy = true; E.err = ''; U().render();
    fetch(URL0 + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pseudo: p, code: c, pin: k }) }).then(function (r) { return r.json(); }).then(function (j) {
      E.busy = false;
      if (!j || !j.token) { E.err = (j && j.err) || 'Connexion impossible.'; U().render(); return; }
      setAcc({ token: j.token, pseudo: j.pseudo, role: j.role, at: Date.now() }); refresh(true, function () { U().render(); }); U().render();
    }, function () { E.busy = false; E.err = 'Pas de connexion au site Étude Viroise.'; U().render(); });
  }
  /* ---------- carte d'accueil (appli complète et appli Club) : seulement si un tournoi est programmé ---------- */
  function homeCard() {
    var d = data(); refresh(false, function () { if (/^#?(home)?$/.test(location.hash.replace('#', '')) && U()) U().render(); });
    if (!d || !d.next || !d.next.length) return '';
    var t = d.next[0], run = t.status !== 'announced';
    return '<div class="uv-card uv-blue stack"><div class="row" style="justify-content:space-between;align-items:center"><span class="uv-badge uv-bblue">ÉTUDE VIROISE · EN LIGNE</span><span class="small uv-tblue">' + (run ? 'en cours' : inDays(t.startAt)) + '</span></div>' +
      '<div style="font-size:1.15em;font-weight:700">' + esc(t.name) + ' · ' + when(t.startAt) + '</div><div class="small">' + fmtN(t.stack) + ' jetons · niveaux de ' + t.levelMin + ' min · ' + t.nReg + ' inscrit' + (t.nReg > 1 ? 's' : '') + (t.mine ? ' · tu es inscrit' : '') + '</div>' +
      '<div class="row" style="gap:8px"><button class="btn uv-btn-blue" style="flex:1" data-evact="site">' + (run ? 'Rejoindre la table' : t.mine ? 'Ouvrir' : 'S’inscrire') + '</button><a class="btn uv-btn-line" style="flex:1" href="#etude">Classement</a></div></div>';
  }
  /* ---------- la page Étude Viroise ---------- */
  function view() {
    var a = acc(), d = data(), yr = String(new Date().getFullYear());
    var o = '<div class="stack"><a href="#club" class="small uv-tblue" style="text-decoration:none">‹ Club</a><div class="row" style="gap:12px;align-items:center"><span class="uv-ico uv-bblue">' + globe() + '</span><div class="disp uv-tblue" style="font-size:2em">Étude Viroise</div></div>';
    if (!a) {
      o += '<div class="uv-card uv-blue stack"><b>Connexion au site du club</b><div class="small">Une fois sur cet appareil : ton pseudo du club, le code joueur et ton code perso (les mêmes que sur le site).</div>' +
        '<label class="small stack" style="gap:4px">Pseudo<input id="evP" class="inp" style="width:100%" value="' + esc(pseudoGuess()) + '" autocomplete="username"></label><label class="small stack" style="gap:4px">Code joueur<input id="evC" class="inp" style="width:100%" type="password" autocomplete="current-password"></label><label class="small stack" style="gap:4px">Ton code perso (4 chiffres ou plus, choisi à ta première connexion)<input id="evK" class="inp" style="width:100%" type="password" inputmode="numeric" autocomplete="off"></label>' +
        '<button class="btn uv-btn-blue" data-evact="login">' + (E.busy ? 'Connexion…' : 'Se connecter') + '</button>' + (E.err ? '<div class="small" style="color:#ff8a8f">' + esc(E.err) + '</div>' : '') +
        '<div class="small muted">Sans connexion, tu peux aussi ouvrir le site : <button class="btn" data-evact="site">Ouvrir le site Étude Viroise</button></div></div>';
      return U().shell('club', o + bareme() + '</div>');
    }
    refresh(false, function () { if (/^#etude/.test(location.hash) && U()) U().render(); });
    var next = d && d.next || [];
    o += next.length ? next.map(function (t, i) { var run = t.status !== 'announced'; return '<div class="uv-card uv-blue stack"><div class="small uv-tblue" style="font-weight:700;letter-spacing:.06em">' + (run ? 'EN COURS' : i ? 'ENSUITE' : 'PROCHAINE ÉTUDE VIROISE') + '</div><div style="font-size:1.25em;font-weight:700">' + esc(t.name) + ' · ' + when(t.startAt) + '</div><div class="small">' + fmtN(t.stack) + ' jetons · niveaux de ' + t.levelMin + ' min · ' + t.nReg + ' inscrit' + (t.nReg > 1 ? 's' : '') + (t.reg && t.reg.length ? ' : ' + esc(t.reg.join(', ')) : '') + '</div><button class="btn uv-btn-blue" data-evact="site">' + (run ? 'Rejoindre la table' : t.mine ? 'Ouvrir le tournoi' : 'S’inscrire sur le site') + '</button></div>'; }).join('')
      : '<div class="uv-card uv-blue"><div class="small">Aucune Étude Viroise programmée pour l’instant.</div></div>';
    o += bareme();
    var cl = d && d.classement || {}, ys = Object.keys(cl).sort().reverse(), y = E.y && cl[E.y] ? E.y : (cl[yr] ? yr : ys[0]);
    o += '<div class="uv-card stack" style="border-color:#1f4470"><div class="row" style="justify-content:space-between;align-items:baseline"><b>Classement Étude Viroise ' + (y || yr) + '</b>' + (ys.length > 1 ? '<span>' + ys.map(function (k) { return '<button class="btn" data-evact="y" data-v="' + k + '"' + (k === y ? ' style="border-color:#5aa9ff"' : '') + '>' + k + '</button>'; }).join(' ') + '</span>' : '') + '</div>';
    if (!y) o += '<div class="small muted">Aucun tournoi classé pour l’instant.</div>';
    else o += '<table class="tbl" style="font-size:14px"><tr><th>#</th><th style="text-align:left">Joueur</th><th>Tournois</th><th>Vict.</th><th>Points</th></tr>' + cl[y].map(function (r, i) { return '<tr' + (r.name === a.pseudo ? ' style="background:rgba(90,169,255,.15)"' : '') + '><td>' + (i + 1) + '</td><td style="text-align:left">' + esc(r.name) + '</td><td>' + r.n + '</td><td>' + r.wins + '</td><td><b>' + String(r.pts).replace('.', ',') + '</b></td></tr>'; }).join('') + '</table>';
    o += '</div>';
    var rec = (d && d.recent || []).slice(0, 6);
    if (rec.length) o += '<b>Les derniers tournois</b>' + rec.map(function (t) { return '<div class="uv-card" style="border-color:#1f4470"><div class="row" style="justify-content:space-between"><b>' + esc(t.name) + '</b><span class="small muted">' + t.date.split('-').reverse().join('/') + ' · ' + t.n + ' joueurs</span></div><div class="small">' + t.podium.map(function (r, i) { return ['🥇', '🥈', '🥉'][i] + ' ' + esc(r.name) + ' (' + r.pts + ' pts)'; }).join(' · ') + '</div>' + (t.me ? '<div class="small uv-tblue">Toi : ' + t.me.place + (t.me.place === 1 ? 'er' : 'e') + ' · ' + t.me.pts + ' pts</div>' : '') + '</div>'; }).join('');
    o += '<div class="stack" style="gap:8px"><b>Après chaque Étude Viroise</b><button class="btn uv-btn-line" data-evact="site">Review cartes sur table (sur le site)</button><a class="btn uv-btn-line" href="#analyser">Tes mains dans Analyser, avec le Bilan de Yo</a></div>';
    if (E.msg) o += '<div class="small uv-tblue">' + esc(E.msg) + '</div>';
    if (E.err) o += '<div class="small" style="color:#ff8a8f">' + esc(E.err) + '</div>';
    o += '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-evact="refresh">' + (E.busy ? 'Mise à jour…' : 'Mettre à jour') + '</button><button class="btn" data-evact="logout">Se déconnecter (' + esc(a.pseudo) + ')</button></div>';
    return U().shell('club', o + '</div>');
  }
  function bareme() { return '<div class="uv-card stack" style="border-color:#1f4470"><b>Le barème</b><div class="small">Comme le championnat du club : points de place (le dernier marque 1 point, l’avant-dernier 2…) + podium <b>5 / 3 / 1</b>. Pas de prime. Aucun point au championnat du club, qui ne compte que le mercredi et le deep du vendredi. L’Étude Viroise privée sur Winamax ne compte pas non plus.</div></div>'; }
  function globe() { return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#06223f" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>'; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-evact]') : null; if (!t) return;
    var a = t.getAttribute('data-evact');
    if (a === 'login') login();
    else if (a === 'site') openSite();
    else if (a === 'logout') { setAcc(null); try { localStorage.removeItem(DKEY); } catch (er) {} E.msg = ''; U().render(); }
    else if (a === 'refresh') { E.msg = ''; refresh(true, function () { U().render(); }); U().render(); }
    else if (a === 'y') { E.y = t.getAttribute('data-v'); U().render(); }
  });
  window.PA_EV = { view: view, homeCard: homeCard, refresh: refresh, url: URL0 };
})();
