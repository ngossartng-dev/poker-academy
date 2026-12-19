/* Poker Academy — synchronisation du championnat entre l'appli complète et l'appli Club (et entre PC et téléphones)
   Un fichier partagé dans Google Drive : Poker Academy › Club › championnat-club.json.
   Fusion sans perte : les tournois s'additionnent (par identifiant), les suppressions sont mémorisées,
   la liste du club, la structure des niveaux et les clôtures de saison gardent la version la plus récente. */
(function () {
  'use strict';
  function U() { return window.PA_UI; }
  var TESTBOT = !!(typeof navigator !== 'undefined' && navigator.webdriver) || /[?&]test=1/.test(location.search);
  var IS_PC = location.hostname === '127.0.0.1' && (location.port === '47816' || location.port === '47826');
  var IS_ANDROID = !!(window.PAAndroid && window.PAAndroid.clubRead);
  var CS = { busy: false, at: 0, msg: '', err: '', path: '', remoteAt: 0, timer: null };
  function app() { return window.PA_CLUB ? 'Club' : 'Complète'; }
  function device() { return IS_PC ? 'PC' : IS_ANDROID ? 'Android' : 'Web'; }
  // serveur du club (script Google dans le compte de Nicolas) : prioritaire sur le fichier Drive, marche partout (PC, Android, iPhone, web)
  var SRV_URL = 'https://script.google.com/macros/s/AKfycbyvOf8xMcYNXUD6_Cn4Qeu6BWX8IiHxQQm-_XmrDaLsyaygRGQcIWeo-qEDxWu7jonX/exec', SRV_CODE = 'G0HZy1wc4l9lXt30';
  function srvUrl() { var u = ''; try { u = (JSON.parse(localStorage.getItem('pa2srv') || '{}').url) || ''; } catch (e) {} return u || SRV_URL; }
  function configured() { if (srvUrl()) return true; if (IS_PC) return true; if (IS_ANDROID) { try { return !!window.PAAndroid.clubInfo(); } catch (e) { return false; } } return false; }
  function league() { return window.PA_LEAGUE; }
  function timer() { return window.PA_TIMER; }

  function localData() {
    var d = league().load(), st = timer() && timer().getStruct ? timer().getStruct() : null;
    return { app: 'Poker Academy Club', v: 1, at: Date.now(), by: app() + ' · ' + device(),
      league: { list: d.list || [], deleted: d.deleted || [], roster: d.roster || null, rosterAt: d.rosterAt || 0, closed: d.closed || {}, carry: d.carry || {}, hands: d.hands || [], handsDel: d.handsDel || [] }, struct: st, structs: timer() && timer().getStructs ? timer().getStructs() : null };
  }
  function sig(x) { try { return JSON.stringify([x.league.list.map(function (t) { return t.id + ':' + (t.editAt || 0); }).sort(), x.league.deleted.slice().sort(), x.league.rosterAt, x.league.roster, x.league.closed, x.league.carry || {}, x.struct && x.struct.at, x.structs ? x.structs.list.map(function (t) { return t.name + ':' + t.at; }).sort().concat(Object.keys(x.structs.del || {}).sort()) : null, (x.league.hands || []).map(function (h) { return h.id + ':' + (h.editAt || 0); }).sort(), (x.league.handsDel || []).slice().sort()]); } catch (e) { return ''; } }
  function merge(a, b) {
    if (!b || !b.league) return a;
    var del = {}; (a.league.deleted || []).concat(b.league.deleted || []).forEach(function (id) { del[id] = 1; });
    var m = {};
    (a.league.list || []).concat(b.league.list || []).forEach(function (t) { if (!t || !t.id || del[t.id]) return; var o = m[t.id]; if (!o || (t.editAt || 0) > (o.editAt || 0)) m[t.id] = t; });
    var list = Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : 0; });
    var ra = a.league.rosterAt || 0, rb = b.league.rosterAt || 0;
    var closed = {}; [a.league.closed || {}, b.league.closed || {}].forEach(function (c) { Object.keys(c).forEach(function (y) { if (!closed[y] || (c[y].at || 0) > (closed[y].at || 0)) closed[y] = c[y]; }); });
    var carry = {}; [a.league.carry || {}, b.league.carry || {}].forEach(function (c) { Object.keys(c).forEach(function (y) { if (!carry[y] || (c[y].at || 0) > (carry[y].at || 0)) carry[y] = c[y]; }); });
    var sa = a.struct, sb = b.struct, struct = !sa ? sb : !sb ? sa : ((sb.at || 0) > (sa.at || 0) ? sb : sa);
    // les mains du club commentées : par identifiant, la version la plus récente gagne ; les suppressions sont mémorisées
    var hdel = {}; (a.league.handsDel || []).concat(b.league.handsDel || []).forEach(function (id) { hdel[id] = 1; });
    var hm = {}; (a.league.hands || []).concat(b.league.hands || []).forEach(function (h) { if (!h || !h.id || hdel[h.id]) return; var o = hm[h.id]; if (!o || (h.editAt || 0) > (o.editAt || 0)) hm[h.id] = h; });
    var hands = Object.keys(hm).map(function (k) { return hm[k]; }).sort(function (x, y) { return (y.at || 0) - (x.at || 0); });
    return { app: a.app, v: 1, at: Date.now(), by: a.by, league: { list: list, deleted: Object.keys(del), roster: rb > ra ? b.league.roster : a.league.roster, rosterAt: Math.max(ra, rb), closed: closed, carry: carry, hands: hands, handsDel: Object.keys(hdel) }, struct: struct, structs: mergeStructs(a.structs, b.structs) };
  }
  // Mes structures : par nom, la plus récente gagne ; une structure supprimée ne revient pas (sauf si elle est réenregistrée après)
  function mergeStructs(a, b) {
    if (!a) return b || null; if (!b) return a;
    var del = {}; [a.del || {}, b.del || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { del[k] = Math.max(del[k] || 0, o[k]); }); });
    var m = {}; (a.list || []).concat(b.list || []).forEach(function (t) { if (!t || !t.name) return; var k = t.name.toLowerCase(); if ((del[k] || 0) >= (t.at || 0)) return; if (!m[k] || (t.at || 0) > (m[k].at || 0)) m[k] = t; });
    return { list: Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return (y.at || 0) - (x.at || 0); }), del: del };
  }
  function applyLocal(x) {
    var d = league().load();
    d.list = x.league.list; d.deleted = x.league.deleted; d.closed = x.league.closed; d.carry = x.league.carry || d.carry || {}; if (x.league.hands) { d.hands = x.league.hands; d.handsDel = x.league.handsDel || []; }
    if (x.league.roster) { d.roster = x.league.roster; d.rosterAt = x.league.rosterAt; }
    league().saveRaw(d);
    if (x.struct && timer() && timer().setStruct) timer().setStruct(x.struct);
    if (x.structs && timer() && timer().setStructs) timer().setStructs(x.structs);
  }
  function rRead(cb) {
    if (IS_PC) { fetch('/api/clubsync', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && j.path) CS.path = j.path; cb(j && !j.none ? j : null, !j); }).catch(function () { cb(null, true); }); return; }
    if (IS_ANDROID) { var t = null; try { t = window.PAAndroid.clubRead(); } catch (e) {} var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} cb(j, false); return; }
    cb(null, true);
  }
  function rWrite(x, cb) {
    var txt = JSON.stringify(x);
    if (IS_PC) { fetch('/api/clubsync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: txt }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { CS.path = j.path || CS.path; cb(true); }).catch(function () { cb(false); }); return; }
    if (IS_ANDROID) { var ok = false; try { ok = window.PAAndroid.clubWrite(txt); } catch (e) {} cb(ok); return; }
    cb(false);
  }
  /* PDF du championnat à ranger dans le Drive par le serveur du club (Mon Drive › Poker Academy › Classement) :
     mis en file après chaque tournoi enregistré ou corrigé, envoyé avec la synchro suivante, gardé tant qu'il n'est pas rangé. */
  var PQ = 'pa2pdfq';
  function pq() { try { var q = JSON.parse(localStorage.getItem(PQ) || '[]'); return q.filter(function (x) { return x && x.name && x.b64 && Date.now() - (x.at || 0) < 14 * 864e5; }); } catch (e) { return []; } }
  function pqSet(q) { try { localStorage.setItem(PQ, JSON.stringify(q.slice(-8))); } catch (e0) { try { localStorage.setItem(PQ, JSON.stringify(q.slice(-4))); } catch (e) { try { localStorage.setItem(PQ, JSON.stringify(q.slice(-1))); } catch (e2) {} } } }
  function queuePdf(name, b64) { var q = pq().filter(function (x) { return x.name !== name; }); q.push({ name: name, b64: b64, at: Date.now(), tries: 0 }); pqSet(q); CS.pdfMsg = (/\.pdf$/i.test(name) ? 'PDF' : 'Fichier') + ' en route vers le Drive : ' + name; dirty(); }
  // v3.29 : code organisateur, tapé une fois sur l'appareil de l'organisateur ; il n'est jamais dans le code de l'appli
  // ce qui compte pour « en attente » : tournois, effacements, liste des joueurs, mains du club (pas la structure du chrono, propre à chaque appareil)
  function psig(x) { try { var L = x.league; return JSON.stringify([L.list.map(function (t) { return t.id + ':' + (t.editAt || 0); }).sort(), (L.deleted || []).slice().sort(), L.rosterAt || 0, (L.hands || []).map(function (h) { return h.id + ':' + (h.editAt || 0); }).sort(), (L.handsDel || []).slice().sort()]); } catch (e) { return ''; } }
  function orga() { try { return localStorage.getItem('pa2orga') || ''; } catch (e) { return ''; } }
  function setOrga(v) { try { if (v) localStorage.setItem('pa2orga', v); else localStorage.removeItem('pa2orga'); } catch (e) {} }
  function srvSync(manual) {
    if (TESTBOT) return;
    CS.busy = true; CS.err = '';
    var loc = localData(), before = loc.league.list.length, sl = sig(loc), q = pq(), pdf = q[0] || null;
    var body = { code: SRV_CODE, data: loc }, oc = orga(); if (oc) body.orga = oc; if (pdf && oc) { body.pdf = { name: pdf.name, b64: pdf.b64 }; var more = q.slice(1, 5); if (more.length) body.files = more.map(function (x) { return { name: x.name, b64: x.b64 }; }); }
    fetch(srvUrl(), { method: 'POST', body: JSON.stringify(body), redirect: 'follow', cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        CS.busy = false; CS.at = Date.now();
        if (j && j.orga) CS.orga = j.orga;
        // v3.29 : sans le code organisateur, le serveur ne change rien ; l'appli fusionne chez elle sans rien perdre
        if (j && j.ok && j.ro) {
          var cur = j.data && j.data.league ? j.data : null, mgr = cur ? merge(loc, cur) : loc;
          CS.pend = !cur || psig(mgr) !== psig(cur);
          if (sig(mgr) !== sl) { if (sig(localData()) !== sl) { setTimeout(function () { srvSync(manual); }, 300); return; } applyLocal(mgr); }
          var added0 = mgr.league.list.length - before;
          CS.msg = added0 > 0 ? added0 + ' tournoi' + (added0 > 1 ? 's' : '') + ' reçu' + (added0 > 1 ? 's' : '') + ' du serveur du club.' : manual ? 'Championnat à jour (lecture seule).' : CS.msg;
          if (q.length && oc) CS.pdfMsg = 'PDF en attente : le serveur a refusé le code organisateur.';
          var h0 = location.hash || ''; if (added0 > 0 || manual || /^#(sauvegarde|classement|tournoi)/.test(h0)) U().render();
          return;
        }
        if (j && j.err === 'garde-fou') { CS.err = 'Le serveur du club a refusé : ' + j.lost + ' tournois auraient été effacés d’un coup. Rien n’a été changé.'; if (manual) U().render(); return; }
        if (j && j.ok) CS.pend = false;
        if (pdf && j && j.ok) {
          var q2 = pq(), res = j.pdf;
          if (res === undefined) { CS.pdfMsg = 'Le serveur du club ne range pas encore les PDF : il faut mettre son code à jour (voir le mode d’emploi).'; }
          else {
            var drop = typeof res === 'string' && res !== 'err' || (q2[0] && q2[0].name === pdf.name && ++q2[0].tries >= 5);
            if (drop) q2 = q2.filter(function (x) { return x.name !== pdf.name; });
            // v4.4 : les images et le tableau Excel envoyés avec (serveur mis à jour)
            if (body.files && j.files && j.files.length) body.files.forEach(function (f, k) { var r = j.files[k]; if (typeof r === 'string' && r !== 'err') q2 = q2.filter(function (x) { return x.name !== f.name; }); });
            if (body.files && !j.files && !/\.pdf$/i.test(pdf.name)) q2 = q2.filter(function (x) { return x.name !== pdf.name; });
            pqSet(q2);
            if (res === 'refus') CS.pdfMsg = /\.pdf$/i.test(pdf.name) ? 'Le serveur a refusé le PDF ' + pdf.name + '.' : 'Le serveur du club ne range pas encore les images et le tableau Excel : mets son code à jour (mode d’emploi).';
            else if (res !== 'err') CS.pdfMsg = '✓ Rangé dans le Drive (Poker Academy › Classement) : ' + pdf.name + (j.files && j.files.length ? ' + ' + j.files.filter(function (r) { return typeof r === 'string' && r !== 'err' && r !== 'refus'; }).length + ' fichier(s)' : '');
            if (q2.length) setTimeout(function () { srvSync(false); }, 1500);
          }
          if (U() && /^#(classement|tournoi|minuteur)/.test(location.hash || '')) U().render();
        }
        if (!j || !j.ok) { CS.err = j && j.err === 'code' ? 'Le serveur du club refuse le code : mets l’appli à jour.' : 'Réponse inattendue du serveur du club.'; if (manual) U().render(); return; }
        var mg = j.data, pulled = mg && mg.league && sig(mg) !== sl;
        // une modification faite pendant la synchro (correction, tournoi enregistré) ne doit pas être écrasée par la réponse : on resynchronise
        if (pulled && sig(localData()) !== sl) { setTimeout(function () { srvSync(manual); }, 300); return; }
        if (pulled) applyLocal(mg);
        var added = pulled ? mg.league.list.length - before : 0;
        CS.remoteAt = mg ? mg.at : 0;
        CS.msg = pulled ? (added > 0 ? added + ' tournoi' + (added > 1 ? 's' : '') + ' reçu' + (added > 1 ? 's' : '') + ' du serveur du club.' : 'Championnat mis à jour depuis le serveur du club.') : manual ? 'Tout est à jour.' : CS.msg;
        if (pulled || manual) { var h = location.hash || ''; if (!h || /^#(classement|tournoi|minuteur|home|club|sauvegarde)?$|^#(classement|tournoi|minuteur)/.test(h) || manual) U().render(); }
      })
      .catch(function () { CS.busy = false; CS.err = navigator.onLine === false ? 'Pas d’internet : la synchro reprendra toute seule.' : 'Serveur du club injoignable pour le moment : la synchro reprendra toute seule.'; if (manual) U().render(); });
  }
  function sync(manual) {
    // v3.27.3 : un navigateur piloté par un robot de test (navigator.webdriver) ne touche jamais au championnat réel du club
    if (TESTBOT) return;
    if (league() && !CS.busy && srvUrl()) return srvSync(manual);
    if (!league() || CS.busy || !configured()) { if (manual) { CS.msg = configured() ? '' : 'Choisis d’abord le fichier partagé.'; U() && U().render(); } return; }
    CS.busy = true; CS.err = '';
    rRead(function (remote, fail) {
      if (fail && IS_PC) { CS.busy = false; CS.err = 'Synchronisation indisponible : mets l’appli PC à jour.'; if (manual) U().render(); return; }
      if (remote && remote.app !== 'Poker Academy Club') { CS.busy = false; CS.err = 'Ce fichier n’est pas un fichier de championnat.'; if (manual) U().render(); return; }
      var loc = localData(), mg = merge(loc, remote), sl = sig(loc), sm = sig(mg), sr = remote ? sig(remote) : '';
      var pulled = sm !== sl, before = loc.league.list.length;
      if (pulled) applyLocal(mg);
      function fin(ok) {
        CS.busy = false; CS.at = Date.now(); CS.remoteAt = remote ? remote.at : 0;
        if (!ok) CS.err = 'Écriture du fichier partagé impossible.';
        var added = mg.league.list.length - before;
        CS.msg = pulled ? (added > 0 ? added + ' tournoi' + (added > 1 ? 's' : '') + ' reçu' + (added > 1 ? 's' : '') + ' de l’autre appli.' : 'Championnat mis à jour depuis l’autre appli.') : manual ? 'Tout est à jour.' : CS.msg;
        if (pulled || manual) { var h = location.hash || ''; if (!h || /^#(classement|tournoi|minuteur|home|club|sauvegarde)?$|^#(classement|tournoi|minuteur)/.test(h) || manual) U().render(); }
      }
      if (sm !== sr) { mg.at = Date.now(); rWrite(mg, fin); } else fin(true);
    });
  }
  function dirty() { clearTimeout(CS.timer); CS.timer = setTimeout(function () { sync(false); }, 2500); }

  /* ---------- Fichier manuel (version web, ou sans Drive) ---------- */
  function exportFile() {
    var x = localData(), txt = JSON.stringify(x, null, 1), name = 'championnat-club-' + new Date().toISOString().slice(0, 10) + '.json';
    try { if (window.PAAndroid && window.PAAndroid.shareFile) { window.PAAndroid.shareFile(btoa(unescape(encodeURIComponent(txt))), name, 'application/json'); return; } } catch (e) {}
    if (IS_PC) { fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name, content: txt }) }).then(function (r) { return r.json(); }).then(function (j) { CS.msg = 'Fichier enregistré : ' + j.path; U().render(); }).catch(function () {}); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function importText(t) {
    var j = null; try { j = JSON.parse(t); } catch (e) {}
    if (!j || j.app !== 'Poker Academy Club') { CS.err = 'Ce fichier n’est pas un fichier de championnat.'; U().render(); return; }
    var loc = localData(), before = loc.league.list.length, mg = merge(loc, j); applyLocal(mg);
    CS.err = ''; CS.msg = 'Fichier importé : ' + (mg.league.list.length - before) + ' tournoi(s) ajouté(s), rien n’a été effacé.'; U().render(); dirty();
  }

  function orgaBlock() {
    var has = !!orga(), st = CS.orga || '', h = '<div class="card stack" style="background:var(--panel2)"><b>🔐 Code organisateur</b>';
    if (has && (st === 'ok' || st === 'open')) h += '<div class="small">✅ Cet appareil est celui de l’organisateur : tes tournois, la liste des joueurs et les mains du club partent au serveur.' + (st === 'open' ? ' <span style="color:var(--gold)">Le serveur accepte encore les changements de tout le monde : règle CODE_ORGA dans Apps Script (mode d’emploi › Synchroniser).</span>' : '') + '</div>';
    else if (has && st === 'bad') h += '<div class="small" style="color:#ff8a8f">Code organisateur refusé par le serveur. Vérifie-le.</div>';
    else if (has && st === 'bloque') h += '<div class="small" style="color:#ff8a8f">Trop de codes faux : le serveur bloque les changements pendant 10 minutes.</div>';
    else if (has) h += '<div class="small">Code organisateur enregistré sur cet appareil.</div>';
    else h += '<div class="small muted">Cet appareil reçoit le championnat à jour mais ne le modifie pas. Seul l’organisateur, avec son code, envoie les tournois au serveur.</div>';
    if (CS.pend && !(has && (st === 'ok' || st === 'open'))) h += '<div class="small" style="color:var(--gold)">⚠ Des changements faits sur cet appareil (tournoi, joueurs…) attendent le code organisateur : ils sont gardés ici, rien n’est perdu.</div>';
    h += '<div class="row" style="gap:8px;flex-wrap:wrap"><input id="csOrga" type="password" autocomplete="off" placeholder="' + (has ? 'Changer le code' : 'Ton code organisateur') + '" style="flex:2;min-width:160px"><button class="btn gold" data-csact="orga" style="flex:1">Enregistrer</button>' + (has ? '<button class="btn" data-csact="orgaOff" style="flex:1">Retirer de cet appareil</button>' : '') + '</div>';
    return h + '</div>';
  }
  function card() {
    var esc = U().esc, h = '<div class="card stack"><div class="row" style="justify-content:space-between;gap:8px"><b>🔄 Appli complète ↔ appli Club</b>' + (window.PA_GUIDE ? window.PA_GUIDE.link('synchro') : '') + '</div>';
    h += srvUrl() ? '<div class="small muted">Le championnat, la liste du club, les structures et les mains du club sont partagés entre toutes les applis, sur le PC et les téléphones. Rien n’est jamais perdu : les tournois s’additionnent.</div>' : '<div class="small muted">Le championnat, la liste du club et la structure des niveaux sont partagés entre l’appli complète et l’appli Club, sur le PC et les téléphones, par un fichier dans ton Google Drive. Rien n’est jamais perdu : les tournois s’additionnent.</div>';
    if (srvUrl()) h += '<div class="small">✅ <b>Serveur du club</b> : la synchro passe par internet, sur tous les appareils, sans fichier à choisir. Les données et une sauvegarde à chaque modification restent dans ton Google Drive (Poker Academy › Club). Après chaque tournoi enregistré ou corrigé, le PDF du championnat et sa sauvegarde y sont rangés tout seuls (Poker Academy › Classement).</div>';
    else if (IS_PC) h += '<div class="small">Fichier partagé : <b>' + esc(CS.path || 'Mon Drive › Poker Academy › Club › championnat-club.json') + '</b></div>';
    else if (IS_ANDROID) {
      var nm = ''; try { nm = window.PAAndroid.clubInfo(); } catch (e) {}
      h += nm ? '<div class="small">Fichier partagé : <b>' + esc(nm) + '</b></div>' : '<div class="small">Sur ce téléphone, choisis le fichier <b>championnat-club.json</b> dans Mon Drive › Poker Academy › Club (le PC le crée tout seul), ou crée-le ici s’il n’existe pas encore.</div>';
      h += '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn' + (nm ? '' : ' gold') + '" data-csact="pick" style="flex:1">' + (nm ? 'Changer de fichier' : 'Choisir le fichier') + '</button>' + (nm ? '' : '<button class="btn" data-csact="create" style="flex:1">Créer le fichier</button>') + '</div>';
    } else h += '<div class="small muted">Version web : pas d’accès direct au Drive. Utilise l’export et l’import ci-dessous.</div>';
    if (configured()) h += '<div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><span class="small">' + (CS.at ? 'Dernière synchro : ' + new Date(CS.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'Pas encore synchronisé') + '</span><button class="btn gold" data-csact="now">' + (CS.busy ? 'Synchro…' : 'Synchroniser maintenant') + '</button></div>';
    if (CS.msg) h += '<div class="small" style="color:var(--gold)">' + esc(CS.msg) + '</div>';
    if (CS.pdfMsg) h += '<div class="small" style="color:var(--gold)">📄 ' + esc(CS.pdfMsg) + (pq().length ? ' (' + pq().length + ' en attente)' : '') + '</div>';
    if (CS.err) h += '<div class="small" style="color:#ff8a8f">' + esc(CS.err) + '</div>';
    if (srvUrl()) h += orgaBlock();
    h += '<details><summary class="small" style="cursor:pointer">Adresse du serveur du club</summary><div class="stack" style="margin-top:8px"><div class="small muted">Elle est déjà intégrée à l’appli. Ne la change que si on te le demande.</div><input id="csSrv" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc((function () { try { return JSON.parse(localStorage.getItem('pa2srv') || '{}').url || ''; } catch (e) { return ''; } })()) + '" style="width:100%"><button class="btn" data-csact="srv">Enregistrer l’adresse</button></div></details>';
    h += '<details><summary class="small" style="cursor:pointer">Sans Drive : par fichier</summary><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" data-csact="export" style="flex:1">Exporter le championnat</button><label class="btn" style="flex:1;text-align:center;cursor:pointer">Importer un fichier<input id="csImport" type="file" accept=".json,application/json" style="display:none"></label></div></details>';
    return h + '</div>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-csact]') : null; if (!t) return;
    var a = t.getAttribute('data-csact');
    if (a === 'now') sync(true);
    else if (a === 'orga') { var box = t.closest('.card'), inp = box && box.querySelector('#csOrga'), v = ((inp || document.getElementById('csOrga') || {}).value || '').trim(); if (!v) return; setOrga(v); CS.orga = ''; CS.msg = 'Code organisateur enregistré sur cet appareil.'; sync(true); }
    else if (a === 'orgaOff') { setOrga(''); CS.orga = ''; CS.msg = 'Code organisateur retiré de cet appareil.'; U().render(); }
    else if (a === 'pick' || a === 'create') window.PAAndroid.clubPick(a === 'create');
    else if (a === 'export') exportFile();
    else if (a === 'srv') { var v = (document.getElementById('csSrv') || {}).value || ''; v = v.trim(); try { localStorage.setItem('pa2srv', JSON.stringify({ url: v })); } catch (e) {} CS.msg = v ? 'Adresse du serveur enregistrée.' : 'Adresse personnalisée effacée.'; sync(true); }
  });
  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'csImport' || !e.target.files || !e.target.files[0]) return;
    var rd = new FileReader(); rd.onload = function () { importText(String(rd.result || '')); }; rd.readAsText(e.target.files[0]);
  });
  window.__paClubPicked = function (name) { if (name) { CS.msg = 'Fichier choisi : ' + name + '.'; sync(true); } else U() && U().render(); };
  if ((IS_PC || IS_ANDROID || srvUrl()) && !window.PA_RANGEWIN) {
    setTimeout(function () { sync(false); }, 2500);
    setInterval(function () { if (!document.hidden) sync(false); }, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(false); });
  }
  window.PA_CLUBSYNC = { isOrga: function () { return !!orga(); }, queuePdf: queuePdf, pdfQueue: pq, sync: sync, dirty: dirty, card: card, merge: merge, _local: localData, _import: importText, state: CS, server: srvUrl };
})();
