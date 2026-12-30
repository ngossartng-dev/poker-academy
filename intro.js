/* Poker Academy : animation d'ouverture « quinte flush royale » (une fois par jour, toucher pour passer).
   La lampe s'allume sur la table du club, cinq cartes tombent face cachée puis se retournent (A K Q J 10 de pique),
   elles laissent place au médaillon et au titre doré, puis Yo salue le joueur. Se coupe avec Réglages › Animations de la table. */
(function () {
  'use strict';
  try {
    var st = (window.PA && PA.player && PA.player() && PA.player().settings) || {};
    if (st.tableFx === false) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (localStorage.getItem('paIntroDay') === day) return;
    localStorage.setItem('paIntroDay', day);
  } catch (e) { return; }

  var css = '' +
    '#paIntro{position:fixed;inset:0;z-index:99999;background:#050505;overflow:hidden;perspective:900px;container-type:size;cursor:pointer;transition:opacity .6s}' +
    '#paIntro .tb{position:absolute;inset:0;background:url(img/table/t3d-vert-m.webp) center 46%/auto 78% no-repeat;opacity:0;filter:brightness(.25);transition:opacity .7s,filter 1s}' +
    '@media (min-aspect-ratio:1/1){#paIntro .tb{background-image:url(img/table/t3d-vert-d.webp);background-size:auto 92%}}' +
    '#paIntro.s1 .tb{opacity:1;filter:brightness(.55)}#paIntro.s2 .tb{filter:brightness(.95)}' +
    '#paIntro .lp{position:absolute;left:50%;top:-10%;width:130%;height:85%;transform:translateX(-50%);background:radial-gradient(ellipse 45% 55% at 50% 30%,rgba(255,236,180,.22),transparent 70%);opacity:0;transition:opacity .8s;pointer-events:none}' +
    '#paIntro.s1 .lp{opacity:1}' +
    '#paIntro .cd{position:absolute;left:50%;top:46%;width:min(17cqw,12cqh);aspect-ratio:.7;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.2,.8,.25,1)}' +
    '#paIntro .cd .f,#paIntro .cd .b{position:absolute;inset:0;border-radius:8px;backface-visibility:hidden}' +
    '#paIntro .cd .f{background:linear-gradient(160deg,#fff,#ebe6da);box-shadow:0 1.5px 0 #d6cfbd,0 3px 0 #b3ab97,0 10px 16px rgba(0,0,0,.5);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;color:#141414;font-weight:800;font-family:"IBM Plex Sans",system-ui,sans-serif}' +
    '#paIntro .cd .f b{font-size:min(6cqw,4.4cqh)}#paIntro .cd .f i{font-style:normal;font-size:min(6.4cqw,4.6cqh)}' +
    '#paIntro .cd .b{transform:rotateY(180deg);background:url(img/club-medal.png) center/72% auto no-repeat,repeating-linear-gradient(45deg,#16245a 0 3px,#101a42 3px 6px);border:2px solid #fff;box-shadow:inset 0 0 0 2px #c9a227,0 10px 16px rgba(0,0,0,.5)}' +
    '#paIntro .cd.glow .f{box-shadow:0 1.5px 0 #d6cfbd,0 3px 0 #b3ab97,0 0 24px rgba(232,184,74,.75)}#paIntro .cd.gone{visibility:hidden}' +
    '#paIntro .tt{position:absolute;z-index:2;left:0;right:0;top:32%;text-align:center;opacity:0;transform:scale(.7);transition:all .6s cubic-bezier(.2,1.3,.4,1)}' +
    '#paIntro .tt img{width:min(30cqw,18cqh);border-radius:50%;box-shadow:0 0 0 3px #c9a227,0 0 30px rgba(232,184,74,.55)}' +
    '#paIntro .tt h1{font:800 min(12cqw,8cqh)/.95 "Big Shoulders Display","Arial Narrow",Impact,sans-serif;color:#e8b84a;letter-spacing:.04em;text-shadow:0 0 24px rgba(232,184,74,.55),0 3px 0 #6b4f00;margin:10px 0 0}' +
    '#paIntro .tt small{display:block;margin-top:8px;color:#e8e1c8;font-size:13px;letter-spacing:.08em}' +
    '#paIntro.s4 .tt{opacity:1;transform:none}' +
    '#paIntro .yo{position:absolute;left:50%;bottom:calc(7% + env(safe-area-inset-bottom,0px));width:min(88cqw,460px);transform:translate(-50%,24px);display:flex;flex-direction:column;gap:6px;background:#17171a;border:1px solid #2a2a2f;color:#ededef;border-radius:18px;padding:16px;font:500 15px/1.35 Inter,"IBM Plex Sans",system-ui,sans-serif;opacity:0;transition:all .45s cubic-bezier(.2,.8,.2,1)}' +
    '#paIntro .yo small{color:#e8b84a;font-weight:700;font-size:11px;letter-spacing:.08em}#paIntro .yo b{font-size:18px;font-weight:700}#paIntro .yo span{color:#a0a0a8;font-size:13px}' +
    '#paIntro .tt .hi{display:block;margin-top:14px;font:700 22px Inter,"IBM Plex Sans",system-ui,sans-serif;color:#ededef;letter-spacing:0}#paIntro .tt .se{display:block;margin-top:4px;font:600 14px Inter,system-ui,sans-serif;color:#f59e3b;letter-spacing:0}' +
    '#paIntro.s5 .yo{opacity:1;transform:translate(-50%,0)}' +
    '#paIntro .sk{position:absolute;right:16px;top:calc(14px + env(safe-area-inset-top,0px));font:12px "IBM Plex Sans",system-ui,sans-serif;color:#d8d2c0;background:rgba(0,0,0,.45);border-radius:12px;padding:3px 10px}' +
    '#paIntro .sp{position:absolute;width:6px;height:6px;border-radius:50%;background:#ffe38a;box-shadow:0 0 8px #e8b84a;pointer-events:none}' +
    '#paIntro.out{opacity:0;pointer-events:none}';
  var p = null; try { p = PA.player(); } catch (e) {}
  if (!p || !p.profile) return; // premier lancement : c’est l’accueil du club (onglet de bienvenue) qui fait l’ouverture
  var name = p && p.pseudo ? String(p.pseudo).replace(/[<>&"]/g, '') : '';
  var hello = (new Date().getHours() < 18 && new Date().getHours() >= 5 ? 'Bonjour' : 'Bonsoir') + (name ? ' ' + name : '');
  var streak = 0; try { var dk = function (t) { var d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }, D = {}; (p.sessions || []).forEach(function (x) { D[dk(x.at)] = 1; }); var d0 = new Date(); if (!D[dk(d0)]) d0.setDate(d0.getDate() - 1); while (D[dk(d0)]) { streak++; d0.setDate(d0.getDate() - 1); } } catch (e) {}
  var VER = '4.17.1', isNew = false; try { var VM = VER.split('.').slice(0, 2).join('.'), pv = String(localStorage.getItem('paIntroVer') || '').split('.').slice(0, 2).join('.'); isNew = !!pv && pv !== VM; localStorage.setItem('paIntroVer', VER); } catch (e) {}
  var card = isNew ? '<small>QUOI DE NEUF · VERSION ' + VER + '</small>' + ({ '4.8': '<b>Le c-bet en pot 3-bet</b><span>Nouveau chapitre 54 : quel c-bet selon le flop, la défense de celui qui a payé, et deux cas surprenants. Nouvel exercice « Quel c-bet sur ce flop ? », et le solveur calcule maintenant le pot 3-bet à 60 BB.</span>', '4.7': '<b>Le 3-bet selon le profil</b><span>Chapitre 11 : contre celui qui paie trop, que de la valeur ; contre celui qui se couche trop, des bluffs. Nouvel exercice « 3-bet selon le profil », profils dans tes fiches d’adversaires, et Yo te conseille en partie.</span>', '4.6': '<b>Nouveau chapitre : Space KO avancé</b><span>Chapitre 53 : qui couvre qui, le risk premium, la bulle et la table finale en Space KO, avec des graphiques animés. Yo te dit en partie quand tu couvres un joueur à prime. Nouvelle fiche Space KO.</span>', '4.5': '<b>Le 3-bet revu</b><span>Chapitres 10 et 11 : la taille suit la profondeur (7 et 10 BB à 100 BB), 3-bet mergé ou polarisé, débloqueurs, fin de tournoi. Podcasts et fiches à jour.</span>', '4.4': '<b>Les images aussi dans le Drive</b><span>Après chaque tournoi, l’image du tournoi, celle du classement et le tableau Excel rejoignent le PDF dans le Drive.</span>', '4.3': '<b>Tous les classements d’un coup</b><span>Fin de tournoi ou Club › Championnat : les 2 images, le PDF et le tableau Excel partent ensemble dans Messenger.</span>', '4.2': '<b>Le tableau Excel du club</b><span>Club › Championnat et l’envoi Messenger de fin de tournoi : le tableau avec ses formules, chaque tournoi du 1er au dernier.</span>', '4.1': '<b>Le tableau Excel du club</b><span>Club › Championnat et l’envoi Messenger de fin de tournoi : le tableau avec ses formules, chaque tournoi du 1er au dernier.</span>' }[VM] || '<b>Nouveau visage pour l’appli</b><span>Quatre onglets, l’onglet Progrès, des animations et des petits sons. Tout le reste est à sa place.</span>')
    : '<small>TA PROCHAINE ÉTAPE</small><b>' + (p && p.profile ? 'Ta séance du jour' : 'Bienvenue au club') + '</b><span>' + (p && p.profile ? '20 décisions choisies pour toi · environ 10 min' : 'On commence par ton pseudo et ton niveau.') + '</span>';
  var root = document.createElement('div');
  root.id = 'paIntro'; root.setAttribute('role', 'presentation');
  root.innerHTML = '<style>' + css + '</style><div class="tb"></div><div class="lp"></div>' +
    '<div class="tt"><img src="img/club-medal.png" alt=""><span class="hi">' + hello + '</span>' + (streak > 1 ? '<span class="se">Série : ' + streak + ' jours</span>' : '<small>VIPOKER · VIRE NORMANDIE</small>') + '</div>' +
    '<div class="yo">' + card + '</div><span class="sk">Toucher pour passer</span>';
  var done = false, timers = [];
  function snd(k) { try { var G = window.PA_GAME; if (G && G.introSound) G.introSound(k); } catch (e) {} }
  function at(ms, f) { timers.push(setTimeout(function () { if (!done) f(); }, ms)); }
  function close() { if (done) return; done = true; timers.forEach(clearTimeout); root.classList.add('out'); setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, 650); }
  root.addEventListener('click', close);
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { close(); document.removeEventListener('keydown', k); } });
  (document.body || document.documentElement).appendChild(root);

  var ROYAL = [['A', '♠'], ['K', '♠'], ['Q', '♠'], ['J', '♠'], ['10', '♠']], cs = [];
  ROYAL.forEach(function (rs) {
    var c = document.createElement('div'); c.className = 'cd';
    c.innerHTML = '<div class="f"><b>' + rs[0] + '</b><i>' + rs[1] + '</i></div><div class="b"></div>';
    c.style.transform = 'translate(-50%,-50%) rotateY(180deg) scale(.25)'; c.style.visibility = 'hidden'; root.appendChild(c); cs.push(c);
  });
  function pos(i, face) { var x = (i - 2) * 19, rot = (i - 2) * 6; return 'translate(calc(-50% + min(' + x + 'cqw,' + (x * 0.75) + 'cqh)),-50%) translateY(' + Math.abs(i - 2) * 6 + 'px) rotate(' + rot + 'deg) rotateY(' + (face ? 0 : 180) + 'deg)'; }
  at(80, function () { root.classList.add('s1'); });
  at(300, function () { snd('deal'); cs.forEach(function (c, i) { c.style.visibility = 'visible'; setTimeout(function () { c.style.transform = pos(i, false); }, i * 80); }); });
  at(950, function () { root.classList.add('s2'); cs.forEach(function (c, i) { setTimeout(function () { if (done) return; snd('flip'); c.style.transform = pos(i, true); c.classList.add('glow'); }, i * 110); }); });
  at(1850, function () { cs.forEach(function (c) { c.style.transform = 'translate(-50%,-50%) scale(.3) rotateY(0deg)'; setTimeout(function () { c.classList.add('gone'); }, 280); }); });
  at(2050, function () {
    root.classList.add('s4'); snd('chips');
    var r = root.getBoundingClientRect();
    for (var i = 0; i < 36; i++) {
      var s = document.createElement('div'); s.className = 'sp'; root.appendChild(s);
      var x0 = r.width / 2, y0 = r.height * .42, a = Math.random() * Math.PI * 2, dd = 60 + Math.random() * Math.min(r.width, r.height) * .45;
      if (s.animate) s.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px)', opacity: 1 }, { transform: 'translate(' + (x0 + Math.cos(a) * dd) + 'px,' + (y0 + Math.sin(a) * dd) + 'px) scale(.2)', opacity: 0 }], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    }
  });
  at(2400, function () { root.classList.add('s5'); });
  at(isNew ? 6500 : 4200, close);
})();
