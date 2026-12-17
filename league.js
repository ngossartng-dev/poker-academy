/* Poker Academy — championnat du club : points par tournoi, primes sur le dernier vainqueur, classements hebdomadaire et annuel */
(function () {
  'use strict';
  function U() { return window.PA_UI; }
  var KEY = 'pa2league';
  var TYPES = { mercredi: { name: 'Tournoi du mercredi', short: 'Mercredi', mult: 1 }, deep: { name: 'Deep du vendredi', short: 'Deep', mult: 1.5 }, libre: { name: 'Hors championnat', short: 'Hors champ.', mult: 0 } };
  var BONUS = 2;
  // les joueurs du club depuis la rentrée (liste de départ, modifiable dans l'appli)
  var CLUB = ["MONPIERROT", "YO", "VILVOORD", "JR", "ENFANT2GUETTO", "ENFANT2FISH", "BASTOSS", "ENFANT2COEUR", "KAKTUSSE", "BANEEST", "VINCENT", "NARUTI", "GREG", "PALLIX", "POOLSHARKS", "SIM", "UNDERTAKER", "TA_1_PB", "JOHNY", "AIGLEFOUR", "JUJU", "MACHINEGUN"];
  function roster() { var d = load(); return (d.roster || CLUB).slice(); }
  function setRoster(list) { var d = load(), seen = {}; d.roster = list.map(function (x) { return String(x || '').trim().slice(0, 30); }).filter(function (x) { var k = x.toLowerCase(); if (!x || seen[k]) return false; seen[k] = 1; return true; }); d.rosterAt = Date.now(); save(d); return d.roster; }
  // les points se recalculent à chaque lecture avec le barème en vigueur (deep passé de ×1,4 à ×1,5 ; bonus podium 5/3/1 depuis le 26/11/2026, appliqué à toute la saison)
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.list) {
      // v3.27.3 : nettoyage des tournois de test (« t0 » à « t9 », joueurs fictifs) arrivés par erreur dans le championnat réel.
      // Leur numéro passe dans « deleted » : la synchro les retire du serveur du club et de tous les appareils.
      var bad = d.list.filter(function (tn) { return /^t\d+$/.test(tn.id || ''); }).map(function (tn) { return tn.id; });
      if (bad.length) { d.list = d.list.filter(function (tn) { return bad.indexOf(tn.id) < 0; }); d.deleted = (d.deleted || []).concat(bad.filter(function (id) { return (d.deleted || []).indexOf(id) < 0; })); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e0) {} } d.list.forEach(function (tn) { if (!TYPES[tn.type]) return; tn.rows.forEach(function (r) { r.pts = placePts(tn.n, r.place, tn.type); r.total = Math.round((r.pts + (r.bonus || 0)) * 100) / 100; }); }); return d; } } catch (e) {}
    return { list: [] };
  }
  function saveRaw(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} if (window.PA_EXPORT && window.PA_EXPORT.autoSoon) window.PA_EXPORT.autoSoon(); }
  // reprise du championnat 2026 du club (classement au 15/11/2026, têtes mises à prix) : posée une seule fois sur chaque appareil,
  // sauf si une reprise plus récente existe déjà ; la synchro garde ensuite la plus récente
  var SEED2026 = {"at": 1794757123000, "date": "2026-11-15", "rows": [{"name": "MONPIERROT", "pts": 112}, {"name": "YO", "pts": 109.5}, {"name": "VILVOORD", "pts": 104}, {"name": "JR", "pts": 89.5}, {"name": "BASTOSS", "pts": 81}, {"name": "ENFANT2COEUR", "pts": 81}, {"name": "NARUTI", "pts": 79}, {"name": "ENFANT2GUETTO", "pts": 76}, {"name": "ENFANT2FISH", "pts": 75}, {"name": "TA_1_PB", "pts": 61}, {"name": "KAKTUSSE", "pts": 55}, {"name": "BANEEST", "pts": 53}, {"name": "VINCENT", "pts": 52.5}, {"name": "POOLSHARKS", "pts": 51.5}, {"name": "SIM", "pts": 48.5}, {"name": "PALLIX", "pts": 39}, {"name": "GREG", "pts": 38}, {"name": "UNDERTAKER", "pts": 36.5}, {"name": "JOHNY", "pts": 35}, {"name": "AIGLEFOUR", "pts": 25}, {"name": "JUJU", "pts": 10.5}, {"name": "NARDOS", "pts": 3}, {"name": "ROBIN", "pts": 3}, {"name": "MACHINEGUN", "pts": 2}, {"name": "ANNAELLE", "pts": 1}], "holders": {"mercredi": "YO", "deep": ["NARUTI", "VILVOORD"]}};
  function seedClub() {
    try {
      var d = load(); if (d.seed2026) return;
      d.seed2026 = true; d.carry = d.carry || {};
      var cur = d.carry['2026']; if (!cur || !cur.rows || !cur.rows.length || (cur.at || 0) < SEED2026.at) d.carry['2026'] = JSON.parse(JSON.stringify(SEED2026));
      var ros = (d.roster || CLUB).slice(), ks = ros.map(key); SEED2026.rows.forEach(function (r) { if (ks.indexOf(key(r.name)) < 0) { ros.push(r.name); ks.push(key(r.name)); } });
      d.roster = ros; d.rosterAt = Math.max(d.rosterAt || 0, SEED2026.at); saveRaw(d);
    } catch (e) {}
  }
  function save(d) { saveRaw(d); if (window.PA_CLUBSYNC) window.PA_CLUBSYNC.dirty(); }
  function key(n) { return String(n || '').trim().toLowerCase(); }
  function f1(x) { return (Math.round(x * 100) / 100).toString().replace('.', ','); }
  function dfr(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // semaine ISO : « 2026-S45 »
  function week(iso) {
    var d = new Date(iso + 'T12:00:00'), day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3);
    var y = d.getFullYear(), first = new Date(y, 0, 4), n = 1 + Math.round(((d - first) / 864e5 - 3 + ((first.getDay() + 6) % 7)) / 7);
    return y + '-S' + ('0' + n).slice(-2);
  }
  function weekLabel(w) {
    var y = +w.slice(0, 4), n = +w.slice(6), j4 = new Date(y, 0, 4), mon = new Date(j4); mon.setDate(j4.getDate() - ((j4.getDay() + 6) % 7) + (n - 1) * 7);
    var sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    var f = function (d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); };
    return 'Semaine ' + n + ' (du ' + f(mon) + ' au ' + f(sun) + ')';
  }
  // tête mise à prix : vainqueur du dernier tournoi du même type, avant cette date.
  // S'il est absent ce soir, c'est le 2e de ce tournoi, puis le 3e, etc. (present = pseudos inscrits ce soir)
  function holderChain(type, date) {
    if (!TYPES[type] || type === 'libre') return [];
    var dt = date || today(), prev = load().list.filter(function (x) { return x.type === type && x.date < dt; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
    // reprise du classement : la tête mise à prix indiquée à la main (une pour le mercredi, une pour le vendredi), tant qu'aucun tournoi de ce type n'a été joué depuis ;
    // ses remplaçants sont alors pris dans l'ordre du classement de la saison
    // la tête mise à prix peut avoir des remplaçants désignés (liste) : on les prend dans l'ordre avant le reste du classement
    var cy = carryOf(dt.slice(0, 4)), ch = cy && cy.holders && cy.holders[type], chs = holdArr(ch);
    if (chs.length && cy.date <= dt && (!prev || prev.date < cy.date)) { var ks = chs.map(key); return chs.concat(standings(load().list.filter(function (x) { return x.date.slice(0, 4) === dt.slice(0, 4) && x.date < dt; }), dt.slice(0, 4)).map(function (r) { return r.name; }).filter(function (n) { return ks.indexOf(key(n)) < 0; })); }
    return prev ? prev.rows.slice().sort(function (a, b) { return a.place - b.place; }).map(function (r) { return r.name; }) : [];
  }
  function holderInfo(type, date, present) {
    var ch = holderChain(type, date); if (!ch.length) return null;
    if (present && present.length) {
      var pk = {}; present.forEach(function (n) { pk[key(n)] = 1; });
      for (var i = 0; i < ch.length; i++) if (pk[key(ch[i])]) return { name: ch[i], rank: i + 1, first: ch[0] };
    }
    return { name: ch[0], rank: 1, first: ch[0] };
  }
  function holder(type, date, present) { var h = holderInfo(type, date, present); return h ? h.name : null; }
  // mains du club commentées (partagées avec la synchronisation du championnat)
  function hands() { return (load().hands || []).slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); }
  function saveHand(h) { var d = load(); d.hands = d.hands || []; h.editAt = Date.now(); if (!h.id) { h.id = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); h.at = Date.now(); d.hands.push(h); } else { d.hands = d.hands.map(function (x) { return x.id === h.id ? h : x; }); } save(d); return h; }
  function delHand(id) { var d = load(); d.hands = (d.hands || []).filter(function (x) { return x.id !== id; }); d.handsDel = (d.handsDel || []).concat([id]); save(d); }
  // corrige un pseudo dans un tournoi enregistré (place, « sorti par », vainqueur, tête mise à prix)
  function renameInRec(id, old, nu) {
    nu = String(nu || '').trim().slice(0, 30); if (!nu) return 'Écris le bon pseudo.';
    var d = load(), tn = d.list.filter(function (x) { return x.id === id; })[0]; if (!tn) return 'Tournoi introuvable.';
    var k = key(old);
    if (key(nu) !== k && tn.rows.some(function (r) { return key(r.name) === key(nu); })) return nu + ' est déjà dans ce tournoi.';
    tn.rows.forEach(function (r) { if (key(r.name) === k) r.name = nu; if (r.koBy && key(r.koBy) === k) r.koBy = nu; if (r.bountyFrom && key(String(r.bountyFrom)) === k) r.bountyFrom = nu; });
    if (tn.winner && key(tn.winner) === k) tn.winner = nu;
    if (tn.holder && key(tn.holder) === k) tn.holder = nu;
    tn.editAt = Date.now();
    var still = d.list.some(function (x) { return x.rows.some(function (r) { return key(r.name) === k; }); }) || Object.keys(d.carry || {}).some(function (y) { return ((d.carry[y] || {}).rows || []).some(function (r) { return key(r.name) === k; }); });
    var r = (d.roster || CLUB).slice(), seen = {}; r.forEach(function (x) { seen[key(x)] = 1; });
    if (!seen[key(nu)]) r.push(nu);
    if (!still) r = r.filter(function (x) { return key(x) !== k; });
    d.roster = r; d.rosterAt = Date.now();
    save(d);
    if (window.PA_TIMER && window.PA_TIMER.renameLive) window.PA_TIMER.renameLive(id, old, nu);
    return '';
  }
  // points de place (1er = nombre de joueurs … dernier = 1, ×1,5 au deep) + bonus podium fixe : 5 / 3 / 1
  var PODIUM = [0, 5, 3, 1];
  function podiumPts(place, type) { return type !== 'libre' && TYPES[type].mult && place >= 1 && place <= 3 ? PODIUM[place] : 0; }
  function placePts(n, place, type) { return Math.round(((n - place + 1) * TYPES[type].mult + podiumPts(place, type)) * 100) / 100; }
  // enregistre un tournoi terminé (état du tournoi du minuteur)
  function record(t) {
    var type = t.type || 'mercredi', date = t.date || today(), n = t.players.length, d = load();
    var winner = t.players.filter(function (x) { return !x.out; })[0];
    var rows = t.players.map(function (x) {
      var place = x.out ? x.place : 1, pts = placePts(n, place, type), bonus = x.bonus || 0;
      return { name: x.name, place: place, pts: pts, bonus: bonus, total: Math.round((pts + bonus) * 100) / 100, prize: ((t.payout || [])[place - 1] || {}).amt || null, entries: x.entries || 1, koBy: x.koBy || null, koAt: x.koAt || null, koLevel: x.koLevel || null, bountyFrom: x.bountyFrom || null };
    }).sort(function (a, b) { return a.place - b.place; });
    var rec = { prize: +t.prize || 0, id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: date, type: type, n: n, re: t.re || 0, add: t.add || 0, winner: winner ? winner.name : null, holder: t.holder || null, rows: rows };
    d.list.push(rec); d.list.sort(function (a, b) { return a.date < b.date ? -1 : 1; }); save(d);
    return rec;
  }
  function years() { var y = {}, dd = load(); dd.list.forEach(function (x) { y[x.date.slice(0, 4)] = 1; }); Object.keys(dd.carry || {}).forEach(function (k) { if (dd.carry[k] && dd.carry[k].rows && dd.carry[k].rows.length) y[k] = 1; }); var a = Object.keys(y).sort().reverse(); return a.length ? a : [String(new Date().getFullYear())]; }
  // reprise du classement : les points déjà acquis avant de commencer à utiliser l'appli, par saison
  function covered(year, date) { var c = carryOf(year), dd = load(); return (dd.list || []).filter(function (x) { return x.type !== 'libre' && x.date.slice(0, 4) === year && c && x.date <= (date || c.date); }); }
  function lastDate(year) { var m = ''; (load().list || []).forEach(function (x) { if (x.type !== 'libre' && x.date.slice(0, 4) === year && x.date > m) m = x.date; }); return m; }
    function carryOf(year) { var c = (load().carry || {})[year]; return c && c.rows && c.rows.length ? c : null; }
  function holdArr(h) { return (Array.isArray(h) ? h : String(h || '').split(/\s*(?:,|;|\bpuis\b)\s*/i)).map(function (x) { return String(x || '').trim().toUpperCase(); }).filter(Boolean); }
  function setCarry(year, date, rows, holders) { var d = load(); d.carry = d.carry || {}; d.carry[year] = { at: Date.now(), date: date, rows: rows, holders: holders || {} }; save(d); }
  // enregistre à la main un tournoi déjà joué : la liste des joueurs du 1er au dernier
  function recordManual(o) {
    var type = TYPES[o.type] ? o.type : 'mercredi', n = o.names.length, d = load(), bk = key(o.bonusTo);
    var rows = o.names.map(function (nm, i) { var pts = placePts(n, i + 1, type), bonus = bk && type !== 'libre' && key(nm) === bk ? BONUS : 0; return { name: nm, place: i + 1, pts: pts, bonus: bonus, total: Math.round((pts + bonus) * 100) / 100, prize: null, entries: 1, koBy: null, koAt: null, koLevel: null, bountyFrom: null }; });
    var rec = { prize: 0, id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: o.date, type: type, n: n, re: 0, add: 0, winner: o.names[0], holder: null, rows: rows, manual: true };
    d.list.push(rec); d.list.sort(function (a, b) { return a.date < b.date ? -1 : 1; }); save(d);
    return rec;
  }
  // v4.1 : tournois joués et place moyenne avant la reprise du 18/11/2026 (tableau du club) — pour le départage à la place moyenne
  var BEFORE = { 2026: { MONPIERROT: [10, 5.2], YO: [10, 6.3], VILVOORD: [10, 6.4], ENFANT2FISH: [9, 7.0], JR: [7, 5.3], ENFANT2GUETTO: [8, 6.6], ENFANT2COEUR: [9, 6.9], BASTOSS: [10, 8.8], NARUTI: [7, 7.7], TA_1_PB: [6, 7.0], POOLSHARKS: [9, 8.7], SIM: [7, 8.1], KAKTUSSE: [7, 8.4], JOHNY: [6, 8.0], BANEEST: [5, 6.6], VINCENT: [7, 9.6], UNDERTAKER: [6, 8.2], PALLIX: [5, 9.8], GREG: [3, 4.3], AIGLEFOUR: [7, 11.1], JUJU: [1, 11.0], NARDOS: [1, 11.0], ROBIN: [1, 16.0], MACHINEGUN: [1, 12.0], ANNAELLE: [1, 17.0] } };
  // place moyenne de la saison : places avant la reprise + places des tournois enregistrés depuis
  function avgPlace(o, year) { var b = (BEFORE[year] || {})[String(o.name).toUpperCase()] || [0, 0], n = b[0] + (o.plN || 0); return n ? (b[0] * b[1] + (o.plSum || 0)) / n : 99; }
  function standings(list, year) {
    var m = {}, cy = year ? carryOf(year) : null;
    // un tournoi joué jusqu'à la date de la reprise (comprise) est déjà dans ses points : on ne le recompte pas
    list.forEach(function (tn) { if (tn.type === 'libre' || (cy && cy.date && tn.date <= cy.date)) return; tn.rows.forEach(function (r) {
      var k = key(r.name), o = m[k] = m[k] || { name: r.name, total: 0, pts: 0, mer: 0, deep: 0, bonus: 0, n: 0, nT: 0, bty: 0, wins: 0, pod: 0, best: 99, kos: 0, places: 0 };
      o.total += r.total; o.pts += r.pts; if (tn.type === 'deep') o.deep += r.pts; else o.mer += r.pts; o.bonus += r.bonus; if (r.bonus) o.bty += Math.max(1, Math.round(r.bonus / BONUS)); o.n++; o.nT++; if (r.place === 1) o.wins++; if (r.place <= 3) o.pod++; o.places += r.place / tn.n; o.plSum = (o.plSum || 0) + r.place; o.plN = (o.plN || 0) + 1; o.best = Math.min(o.best, r.place);
    }); tn.rows.forEach(function (r) { if (r.koBy && m[key(r.koBy)]) m[key(r.koBy)].kos++; }); });
    if (cy) cy.rows.forEach(function (r) {
      var k = key(r.name), o = m[k] = m[k] || { name: r.name, total: 0, pts: 0, mer: 0, deep: 0, bonus: 0, n: 0, nT: 0, bty: 0, wins: 0, pod: 0, best: 99, kos: 0, places: 0 };
      o.total += r.pts; o.pts += r.pts; o.carry = r.pts; if (r.n) { o.n += r.n; o.carryN = r.n; } if (r.b) { o.bty += r.b; o.bonus += r.b * BONUS; o.carryB = r.b; }
    });
    return Object.keys(m).map(function (k) { var o = m[k]; o.total = Math.round(o.total * 100) / 100; o.mer = Math.round(o.mer * 100) / 100; o.deep = Math.round(o.deep * 100) / 100; o.bonus = Math.round(o.bonus * 100) / 100; o.moy = o.n ? Math.round((o.total - (o.carry && !o.carryN ? o.carry : 0)) / o.n * 100) / 100 : 0; o.cls = Math.round((o.total - o.bonus) * 100) / 100; return o; }).map(function (o) { o.avgPl = avgPlace(o, year); return o; }).sort(function (a, b) { return b.total - a.total || a.avgPl - b.avgPl || b.wins - a.wins || a.best - b.best; })
      .map(function (o, i, a) { o.rank = i && a[i - 1].total === o.total && Math.abs(a[i - 1].avgPl - o.avgPl) < 1e-9 ? a[i - 1].rank : i + 1; return o; }); // même total : la meilleure place moyenne passe devant (règle du club)
  }

  /* ---------- Trophées de la saison ---------- */
  function trophies(list) {
    var st = standings(list), champ = list.filter(function (x) { return x.type !== 'libre'; }), nT = champ.length, out = [];
    if (!st.length) return out;
    function best(f, filt, fmtv, min) { var c = st.filter(filt || function () { return true; }).filter(function (o) { return f(o) > (min || 0); }).sort(function (a, b) { return f(b) - f(a) || b.total - a.total; }); return c[0] ? { who: c[0].name, val: fmtv ? fmtv(f(c[0]), c[0]) : f(c[0]), second: c[1] ? c[1].name : null } : null; }
    function add(k, t, ic, d, r) { if (r) out.push({ k: k, title: t, icon: ic, desc: d, who: r.who, val: r.val }); }
    add('champion', 'Champion du club', '🏆', 'Le plus de points sur la saison', { who: st[0].name, val: f1(st[0].total) + ' points' });
    add('bourreau', 'Le Bourreau', '🔪', 'Le plus de joueurs éliminés', best(function (o) { return o.kos; }, null, function (v) { return v + ' éliminations'; }));
    add('deep', 'Roi du deep', '🌊', 'Le plus de points au deep du vendredi', best(function (o) { return o.deep; }, null, function (v) { return f1(v) + ' points au deep'; }));
    var minN = Math.max(3, Math.ceil(nT * 0.3));
    add('moyenne', 'Meilleure moyenne', '🎯', 'Points par tournoi (au moins ' + minN + ' tournois)', best(function (o) { return o.moy; }, function (o) { return o.n >= minN; }, function (v) { return f1(v) + ' points par tournoi'; }));
    add('podiums', 'Abonné au podium', '🥇', 'Le plus de top 3', best(function (o) { return o.pod; }, null, function (v) { return v + ' podiums'; }));
    add('primes', 'Chasseur de primes', '💰', 'Le plus de points de prime', best(function (o) { return o.bonus; }, null, function (v) { return '+' + f1(v) + ' points de prime'; }));
    add('fidele', 'Le plus fidèle', '📅', 'Le plus de tournois joués', best(function (o) { return o.n + o.moy / 1000; }, null, function (v, o) { return o.n + ' tournois sur ' + nT; }));
    // la remontée : gain de places entre le premier tiers de la saison et la fin
    var ws = {}; champ.forEach(function (x) { (ws[week(x.date)] = ws[week(x.date)] || []).push(x); }); var wk = Object.keys(ws).sort();
    if (wk.length >= 3) {
      var cut = Math.ceil(wk.length / 3), early = [], rk = {}; wk.slice(0, cut).forEach(function (w) { early = early.concat(ws[w]); }); standings(early).forEach(function (o, i) { rk[key(o.name)] = i + 1; });
      add('remontee', 'La remontée de l’année', '🚀', 'Le plus de places gagnées depuis le début de saison', best(function (o) { var r0 = rk[key(o.name)]; return r0 ? r0 - (st.indexOf(o) + 1) : 0; }, null, function (v, o) { return 'de la ' + rk[key(o.name)] + 'e à la ' + (st.indexOf(o) + 1) + (st.indexOf(o) === 0 ? 're' : 'e') + ' place'; }));
    }
    return out;
  }
  function closedInfo(year) { var d = load(), c = (d.closed || {})[year]; return c && !c.open ? c : null; }
  function closeSeason(year) {
    var d = load(), list = d.list.filter(function (x) { return x.date.slice(0, 4) === year; }), st = standings(list, year);
    d.closed = d.closed || {}; d.closed[year] = { at: Date.now(), podium: st.slice(0, 3).map(function (o) { return { name: o.name, total: o.total }; }), trophies: trophies(list).map(function (t) { return { title: t.title, icon: t.icon, who: t.who, val: t.val }; }), n: list.length };
    save(d);
  }
  function palmares() {
    var d = load(), ys = years(), cur = String(new Date().getFullYear());
    return ys.map(function (y) { var c = (d.closed || {})[y]; if (c && !c.open) return { year: y, closed: true, podium: c.podium }; var st = standings(d.list.filter(function (x) { return x.date.slice(0, 4) === y; }), y); return { year: y, closed: false, current: y === cur, podium: st.slice(0, 3).map(function (o) { return { name: o.name, total: o.total }; }) }; }).filter(function (p) { return p.podium.length; });
  }

  /* ---------- Fiche d'un joueur ---------- */
  function playerData(name, year) {
    var k = key(name), list = load().list.filter(function (x) { return x.date.slice(0, 4) === year; }), st = standings(list, year), me = null, rank = 0;
    st.forEach(function (o, i) { if (key(o.name) === k) { me = o; rank = o.rank || i + 1; } });
    var hist = [], by = {}, vic = {};
    list.forEach(function (tn) { tn.rows.forEach(function (r) {
      if (key(r.name) === k) { hist.push({ tn: tn, r: r }); if (r.koBy) by[r.koBy] = (by[r.koBy] || 0) + 1; }
      if (r.koBy && key(r.koBy) === k) vic[r.name] = (vic[r.name] || 0) + 1;
    }); });
    function top(m) { var ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }); return ks[0] && m[ks[0]] > 0 ? { name: ks[0], n: m[ks[0]] } : null; }
    // courbe : points cumulés et rang après chaque semaine
    var ws = {}; list.forEach(function (x) { (ws[week(x.date)] = ws[week(x.date)] || []).push(x); }); var cum = [], curve = [];
    Object.keys(ws).sort().forEach(function (w) { cum = cum.concat(ws[w]); var g = standings(cum, year), pt = 0, rr = null; g.forEach(function (o, i) { if (key(o.name) === k) { pt = o.total; rr = i + 1; } }); curve.push({ w: w, pts: pt, rank: rr }); });
    return { me: me, rank: rank, of: st.length, hist: hist.reverse(), nemesis: top(by), victim: top(vic), curve: curve, troph: trophies(list).filter(function (t) { return key(t.who) === k; }) };
  }
  function curveSvg(c) {
    if (c.length < 2) return '';
    var W = 600, H = 170, P = 26, max = Math.max.apply(null, c.map(function (x) { return x.pts; }).concat([1]));
    var X = function (i) { return P + i / (c.length - 1) * (W - 2 * P); }, Y = function (v) { return H - P - v / max * (H - 2 * P); };
    var pts = c.map(function (x, i) { return X(i).toFixed(1) + ',' + Y(x.pts).toFixed(1); }).join(' ');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto" role="img" aria-label="Points cumulés semaine après semaine">' +
      '<polyline points="' + X(0) + ',' + (H - P) + ' ' + pts + ' ' + X(c.length - 1) + ',' + (H - P) + '" fill="rgba(232,184,74,.12)" stroke="none"/>' +
      '<polyline points="' + pts + '" fill="none" stroke="#e8b84a" stroke-width="3" stroke-linejoin="round"/>' +
      c.map(function (x, i) { return '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(x.pts).toFixed(1) + '" r="4" fill="#e8b84a"/>' + (x.rank && (i === c.length - 1 || i % Math.ceil(c.length / 8) === 0) ? '<text x="' + X(i).toFixed(1) + '" y="' + (Y(x.pts) - 9).toFixed(1) + '" fill="#fff" font-size="13" text-anchor="middle">' + x.rank + (x.rank === 1 ? 'er' : 'e') + '</text>' : '') + '<text x="' + X(i).toFixed(1) + '" y="' + (H - 6) + '" fill="#999" font-size="11" text-anchor="middle">' + (i % Math.ceil(c.length / 8) === 0 || i === c.length - 1 ? 'S' + x.w.slice(6) : '') + '</text>'; }).join('') + '</svg>';
  }
  function playerView(name) {
    var ui = U(), D = playerData(name, V.year), o = D.me, esc = ui.esc;
    var out = '<div class="stack"><button class="back" data-lgact="pl" data-v="">‹ Championnat ' + V.year + '</button><h1>' + esc(name) + '</h1>';
    if (!o) return out + '<div class="card small muted">Aucun tournoi du championnat en ' + V.year + '.</div></div>';
    out += '<div class="lg-kpis"><div><span>Classement</span><b>' + D.rank + (D.rank === 1 ? 'er' : 'e') + '</b><small>sur ' + D.of + '</small></div><div><span>Points</span><b>' + f1(o.total) + '</b><small>' + (o.carry ? f1(o.carry) + ' repris · ' : '') + f1(o.mer) + ' mer. · ' + f1(o.deep) + ' deep</small></div><div><span>Primes</span><b>' + (o.bty || 0) + '</b><small>' + (o.bty ? 'tête' + (o.bty > 1 ? 's' : '') + ' mise' + (o.bty > 1 ? 's' : '') + ' à prix éliminée' + (o.bty > 1 ? 's' : '') + ' · +' + f1(o.bonus) + ' points · ' + f1(o.cls) + ' sans les primes' : 'aucune tête mise à prix éliminée') + '</small></div><div><span>Moyenne</span><b>' + (o.nT ? f1(o.moy) : '—') + '</b><small>points par tournoi</small></div><div><span>Tournois</span><b>' + o.n + '</b><small>' + o.wins + ' victoire' + (o.wins > 1 ? 's' : '') + ' · ' + o.pod + ' podium' + (o.pod > 1 ? 's' : '') + '</small></div></div>';
    if (D.troph.length) out += '<div class="lg-troph-me">' + D.troph.map(function (t) { return '<span>' + t.icon + ' ' + t.title + '</span>'; }).join('') + '</div>';
    if (D.curve.length > 1) out += '<div class="card stack"><b>Sa saison</b><div class="small muted">Points cumulés semaine après semaine, avec son rang.</div>' + curveSvg(D.curve) + '</div>';
    out += '<div class="lg-duo"><div class="card"><span class="small muted">Sa bête noire</span><b>' + (D.nemesis ? esc(D.nemesis.name) : '—') + '</b><small>' + (D.nemesis ? 'l’a sorti ' + D.nemesis.n + ' fois' : 'personne ne l’a sorti deux fois') + '</small></div><div class="card"><span class="small muted">Sa victime préférée</span><b>' + (D.victim ? esc(D.victim.name) : '—') + '</b><small>' + (D.victim ? 'sortie ' + D.victim.n + ' fois' : '') + '</small></div></div>';
    out += '<div class="card stack"><b>Ses tournois · ' + o.kos + ' élimination' + (o.kos > 1 ? 's' : '') + ' faites</b><table class="tbl" style="font-size:.9em"><tr><th>Date</th><th>Tournoi</th><th>Place</th><th>Points</th><th>Sorti par</th></tr>' + D.hist.map(function (h) {
      var r = h.r; return '<tr' + (r.place <= 3 ? ' style="color:var(--gold);font-weight:700"' : '') + '><td>' + dfr(h.tn.date).slice(0, 5) + '</td><td>' + TYPES[h.tn.type].short + '</td><td style="white-space:nowrap">' + r.place + ' / ' + h.tn.n + '</td><td>' + (h.tn.type === 'libre' ? '—' : f1(r.total) + (r.bonus ? ' (prime)' : '')) + (r.prize ? ' · ' + r.prize + ' €' : '') + '</td><td>' + (r.koBy ? esc(r.koBy) : (r.place === 1 ? 'vainqueur' : '')) + '</td></tr>'; }).join('') + '</table></div></div>';
    return out;
  }

  /* ---------- Résumé texte (WhatsApp) ---------- */
  // places gagnées ou perdues au classement général par un tournoi (avant / après)
  function moves(id) {
    var d = load(), tn = d.list.filter(function (x) { return x.id === id; })[0]; if (!tn || tn.type === 'libre') return null;
    var yr = tn.date.slice(0, 4), idx = d.list.indexOf(tn);
    var upto = d.list.filter(function (x, i) { return x.date.slice(0, 4) === yr && (x.date < tn.date || (x.date === tn.date && i <= idx)); });
    var st = standings(upto, yr), prev = standings(upto.filter(function (x) { return x !== tn; }), yr), pr = {}, pl = {};
    prev.forEach(function (o) { if (o.total > 0) pr[key(o.name)] = o.rank; });
    tn.rows.forEach(function (r) { pl[key(r.name)] = 1; });
    return st.filter(function (o) { return o.total > 0; }).map(function (o) { var b = pr[key(o.name)]; return { name: o.name, rank: o.rank, prev: b == null ? null : b, total: o.total, played: !!pl[key(o.name)], d: b == null ? null : b - o.rank }; });
  }
  // pour le classement général : la place de chacun avant le dernier tournoi du championnat de l’année
  function lastMoves(year) {
    var d = load(), l = d.list.filter(function (x) { return x.date.slice(0, 4) === year && x.type !== 'libre'; }); if (!l.length) return null;
    var tn = l[l.length - 1], mv = moves(tn.id), m = {}; (mv || []).forEach(function (x) { m[key(x.name)] = x; });
    return { map: m, date: tn.date, type: tn.type };
  }
  function mvTxt(x) { return x.prev == null ? 'entre au classement : ' + x.rank + 'e' : x.d > 0 ? 'passe de la ' + x.prev + 'e à la ' + x.rank + 'e place' : x.d < 0 ? 'passe de la ' + x.prev + 'e à la ' + x.rank + 'e place' : 'reste ' + x.rank + 'e'; }
  function mvBadge(x, was) { if (!x) return ''; var c = x.prev == null ? 'mv-new' : x.d > 0 ? 'mv-up' : x.d < 0 ? 'mv-down' : 'mv-eq'; return '<span class="mv ' + c + '">' + (x.prev == null ? '🆕' : (x.d > 0 ? '▲ ' + x.d : x.d < 0 ? '▼ ' + (-x.d) : '●') + (was && x.d !== 0 ? ' · était ' + x.prev + 'e' : '')) + '</span>'; }
  function movesHtml(id) {
    var ui = U(), mv = moves(id); if (!mv || !mv.length) return '';
    return '<div class="card stack" style="gap:6px"><b>📊 Le classement général après ce tournoi</b><div class="small muted">Pour chaque joueur, sa place avant et après ce tournoi. <span class="mv mv-up">▲</span> places gagnées · <span class="mv mv-down">▼</span> places perdues · <span class="mv mv-eq">●</span> même place. En gras : ceux qui ont joué ce tournoi.</div>' +
      '<div class="mv-list">' + mv.map(function (x) { return '<div class="mv-row"><b class="mv-rk">' + x.rank + '</b>' + mvBadge(x) + '<span class="mv-nm">' + (x.played ? '<b>' + ui.esc(x.name) + '</b>' : ui.esc(x.name)) + '</span><span class="small mv-tx">' + (x.prev == null ? 'nouveau' : x.prev === x.rank ? 'reste ' + x.rank + 'e' : x.prev + 'e → ' + x.rank + 'e') + '</span></div>'; }).join('') + '</div></div>';
  }
  function summary(id) {
    var d = load(), tn = d.list.filter(function (x) { return x.id === id; })[0]; if (!tn) return '';
    var med = ['🥇', '🥈', '🥉'], ko = {}; tn.rows.forEach(function (r) { if (r.koBy) ko[r.koBy] = (ko[r.koBy] || 0) + 1; });
    var kk = Object.keys(ko).sort(function (a, b) { return ko[b] - ko[a]; })[0], times = tn.rows.map(function (r) { return r.koAt; }).filter(Boolean);
    var hmf = function (t) { return new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h '); };
    var dur = times.length > 1 ? Math.round((Math.max.apply(null, times) - Math.min.apply(null, times)) / 60000) : 0, last = tn.rows.filter(function (r) { return r.place === 2; })[0];
    var L = ['🏆 ' + TYPES[tn.type].name + ' · ' + dfr(tn.date), '👥 ' + tn.n + ' joueurs' + (tn.re ? ' · ' + tn.re + ' re-entry' : '') + (tn.add ? ' · ' + tn.add + ' add-on' : '') + (dur ? ' · ' + Math.floor(dur / 60) + ' h ' + ('0' + dur % 60).slice(-2) + ' de jeu' : '') + (tn.type === 'deep' ? ' · points ×1,5' : ''), ''];
    tn.rows.slice(0, 3).forEach(function (r, i) { L.push(med[i] + ' ' + r.name + (tn.type !== 'libre' ? ' — ' + f1(r.total) + ' pts' : '') + (r.prize ? ' (' + r.prize + ' €)' : '')); });
    var bo = tn.rows.filter(function (r) { return r.bonus; })[0], hd = tn.holder ? tn.rows.filter(function (r) { return key(r.name) === key(tn.holder); })[0] : null;
    L.push('');
    if (bo) L.push('💥 Prime : ' + bo.name + ' élimine ' + (bo.bountyFrom || tn.holder) + ' (+' + f1(bo.bonus) + ' pts)');
    else if (hd) L.push('🛡️ ' + hd.name + ', tête mise à prix, n’a pas été chassé' + (hd.place === 1 ? ' : il gagne encore !' : (hd.koBy ? '' : '')));
    if (kk && ko[kk] > 1) L.push('🔪 Le plus de sorties : ' + kk + ' (' + ko[kk] + ')');
    if (last && last.koAt) L.push('🏁 Dernière main à ' + hmf(last.koAt) + (last.koLevel ? ' (' + last.koLevel + ')' : ''));
    if (tn.type !== 'libre') {
      // classement après ce tournoi, avec les places gagnées ou perdues depuis le précédent
      var yr = tn.date.slice(0, 4);
      L.push('', '📊 Classement ' + yr + ' après ce tournoi :');
      (moves(id) || []).forEach(function (o) {
        var mv = o.prev == null ? '🆕' : o.d > 0 ? '🟢⬆️ +' + o.d + ' (était ' + o.prev + 'e)' : o.d < 0 ? '🔴⬇️ −' + (-o.d) + ' (était ' + o.prev + 'e)' : '🟠 =';
        L.push(o.rank + '. ' + o.name + ' — ' + f1(o.total) + ' pts  ' + mv);
      });
      L.push('(🟢 places gagnées · 🔴 places perdues · 🟠 même place · 🆕 entre au classement)');
    }
    L.push('', 'Merci à tous ! ♠️♥️♦️♣️');
    return L.join('\n');
  }
  function shareText(txt, done) {
    try { if (window.PAAndroid && window.PAAndroid.shareText) { window.PAAndroid.shareText(txt); done('Choisis WhatsApp dans la liste.'); return; } } catch (e) {}
    try { if (navigator.share && !(window.PA_SYNC && window.PA_SYNC.isPC)) { navigator.share({ text: txt }).then(function () { done('Résumé partagé.'); }, function () {}); return; } } catch (e) {}
    try { navigator.clipboard.writeText(txt).then(function () { done('Résumé copié : colle-le dans WhatsApp.'); }, function () { done('Copie impossible : sélectionne le texte ci-dessous.'); }); } catch (e) { done('Copie impossible.'); }
  }

  /* ---------- Vue ---------- */
  var V = { tab: 'annuel', year: null, week: null, open: null, msg: '' };
  function table(st, medals) {
    var ui = U();
    if (!st.length) return '<div class="small muted">Aucun tournoi du championnat sur cette période.</div>';
    var md = ['🥇', '🥈', '🥉'];
    return '<table class="tbl" style="font-size:.95em"><tr><th>#</th><th>Joueur</th><th>Points</th><th>Tournois</th><th>Moy.</th><th>Victoires</th><th>Primes</th></tr>' + st.map(function (o, i) {
      return '<tr' + (medals && i < 3 ? ' style="color:var(--gold);font-weight:700"' : '') + '><td>' + (medals && i < 3 ? md[i] : i + 1) + '</td><td>' + ui.esc(o.name) + '</td><td><b>' + f1(o.total) + '</b></td><td>' + o.n + '</td><td>' + f1(o.moy || 0) + '</td><td>' + (o.wins || '') + '</td><td>' + (o.bonus ? '+' + f1(o.bonus) : '') + '</td></tr>';
    }).join('') + '</table>';
  }
  // classement en barres : mercredi (or), deep (bronze), primes (rouge)
  function bars(st, pm) {
    var ui = U(), max = Math.max.apply(null, st.map(function (o) { return o.total; }).concat([1]));
    return '<div class="lg-leg"><span><i style="background:#22b14c"></i>Mercredi</span><span><i style="background:#ffc400"></i>Deep ×1,5</span><span><i style="background:#e5262b"></i>Primes</span>' + (st.some(function (o) { return o.carry; }) ? '<span><i style="background:#2f6fe4"></i>Reprise</span>' : '') + '<span class="lg-legr">Total · moyenne</span></div><div>' +
      st.map(function (o, i) {
        var seg = function (v, c) { return v > 0 ? '<i style="width:' + (v / max * 100).toFixed(1) + '%;background:' + c + '"></i>' : ''; };
        return '<div class="lg-row' + (i < 3 ? ' lg-p' + (i + 1) : '') + '" data-lgact="pl" data-v="' + ui.esc(o.name) + '" role="button" tabindex="0"><b class="lg-rk">' + (o.rank || i + 1) + '</b><div class="lg-nm"><b>' + ui.esc(o.name) + '</b><small>' + (pm && pm.map[key(o.name)] ? mvBadge(pm.map[key(o.name)], true) + ' ' : '') + (o.n ? o.n + ' t.' : 'reprise') + (o.wins ? ' · ' + o.wins + ' vict.' : '') + (o.bty ? ' · 🎯 ' + o.bty + ' prime' + (o.bty > 1 ? 's' : '') + ' (+' + f1(o.bonus) + ')' : '') + (o.kos ? ' · ' + o.kos + ' élim.' : '') + '</small><div class="lg-bar">' + seg(o.carry || 0, '#2f6fe4') + seg(o.mer, '#22b14c') + seg(o.deep, '#ffc400') + seg(o.bonus, '#e5262b') + '</div></div><div class="lg-tot"><b>' + f1(o.total) + '</b><small>' + (o.nT ? 'moy. ' + f1(o.moy || 0) : (o.carry ? 'repris' : '')) + '</small></div></div>';
      }).join('') + '</div>';
  }
  function tnCard(tn) {
    var ui = U(), op = V.open === tn.id;
    var head = '<button class="card stack" data-lgact="open" data-v="' + tn.id + '" style="text-align:left;width:100%;cursor:pointer;color:var(--ink)"><div class="row" style="justify-content:space-between;gap:8px"><b>' + TYPES[tn.type].name + ' · ' + dfr(tn.date) + '</b><span class="small muted">' + tn.n + ' joueurs' + (tn.type === 'deep' ? ' · points ×1,5' : '') + '</span></div><div class="small">Vainqueur : <b style="color:var(--gold)">' + ui.esc(tn.winner || '—') + '</b>' + (tn.holder ? ' · tête mise à prix : ' + ui.esc(tn.holder) : '') + '</div></button>';
    if (!op) return head;
    if (V.ed && V.ed.id === tn.id) return head + edHtml(tn);
    return head + '<div class="card stack"><table class="tbl" style="font-size:.9em"><tr><th>Place</th><th>Joueur</th><th>Points</th><th>Sorti par</th><th>Heure · niveau</th></tr>' + tn.rows.map(function (r) {
      var h = r.koAt ? new Date(r.koAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
      return '<tr><td>' + r.place + '</td><td>' + ui.esc(r.name) + (r.entries > 1 ? ' <span class="small muted">(' + r.entries + ' entrées)</span>' : '') + '</td><td>' + f1(r.total) + (r.bonus || podiumPts(r.place, tn.type) ? ' <span class="small muted">(' + (podiumPts(r.place, tn.type) ? 'dont +' + podiumPts(r.place, tn.type) + ' podium' : '') + (r.bonus ? (podiumPts(r.place, tn.type) ? ', ' : '') + '+' + f1(r.bonus) + ' prime' : '') + ')</span>' : '') + '</td><td>' + (r.koBy ? ui.esc(r.koBy) : (r.place === 1 ? 'vainqueur' : '')) + '</td><td>' + h + (r.koLevel ? ' · ' + r.koLevel : '') + '</td></tr>';
    }).join('') + '</table>' + movesHtml(tn.id) + (window.PA_EXPORT ? '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-lgact="xt" data-f="xlsx" data-v="' + tn.id + '" style="flex:1">Excel de ce tournoi</button><button class="btn" data-lgact="xt" data-f="pdf" data-v="' + tn.id + '" style="flex:1">PDF de ce tournoi</button><button class="btn" data-lgact="xt" data-f="png" data-v="' + tn.id + '" style="flex:1">🖼️ Image de ce tournoi</button></div>' : '') + (V.edDone && V.edDone.id === tn.id ? '<div class="tn-done">' + ui.esc(V.edDone.txt) + '</div>' : '') + (V.pdfMsg ? '<div class="small" style="color:var(--gold)">📄 ' + ui.esc(V.pdfMsg) + '</div>' : '') + (window.PA_CLUBSYNC && PA_CLUBSYNC.state.pdfMsg ? '<div class="small" style="color:var(--gold)">☁️ ' + ui.esc(PA_CLUBSYNC.state.pdfMsg) + '</div>' : '') + '<button class="btn gold block" data-lgact="edOpen" data-v="' + tn.id + '">✏️ Corriger le classement</button>' + (tn.prev ? '<button class="btn block" data-lgact="edUndo" data-v="' + tn.id + '">↩︎ Annuler la dernière correction</button>' : '') + '<button class="btn block" data-lgact="sum" data-v="' + tn.id + '">📝 Résumé texte pour WhatsApp</button>' + (V.sum === tn.id ? '<textarea class="tn-in" rows="9" readonly style="width:100%">' + ui.esc(summary(tn.id)) + '</textarea>' : '') + renHtml(tn) + '<button class="btn" data-lgact="del" data-v="' + tn.id + '">Supprimer ce tournoi du classement</button></div>';
  }
  // ✏️ corriger le classement d'un tournoi terminé : places (▲▼), « éliminé par », prime, joueur oublié ou en trop.
  // Les lignes sont des « places » : l'heure et le niveau de sortie, les gains et « éliminé par » restent à la place,
  // seuls le joueur (et ses entrées) changent de place. La prime suit le joueur qui a éliminé la tête mise à prix.
  function ord(p) { return p === 1 ? '1er' : p + 'e'; }
  function edOpen(tn) {
    var rows = tn.rows.slice().sort(function (a, b) { return a.place - b.place; }).map(function (r) { return { name: r.name, entries: r.entries || 1, koBy: r.koBy || null, koAt: r.koAt || null, koLevel: r.koLevel || null, prize: r.prize == null ? null : r.prize, bonus: r.bonus || 0, bountyFrom: r.bountyFrom || null }; });
    var bon = rows.filter(function (r) { return r.bonus > 0; });
    V.ed = { id: tn.id, rows: rows, bonusTo: bon.length === 1 ? bon[0].name : '', bonusVal: bon.length ? bon[0].bonus : BONUS, bountyFrom: bon.length ? bon[0].bountyFrom : null, multi: bon.length > 1, msg: '' };
  }
  function edHolders(tn) { return holdArr(tn.holder).map(key).concat(V.ed && V.ed.bountyFrom ? [key(V.ed.bountyFrom)] : []); }
  function edBuild(tn) { // le tournoi tel qu'il sera enregistré
    var E = V.ed, n = E.rows.length, bk = key(E.bonusTo);
    var rows = E.rows.map(function (r, i) {
      var place = i + 1, bonus = E.multi ? (r.bonus || 0) : (bk && key(r.name) === bk && tn.type !== 'libre' ? E.bonusVal : 0), pts = placePts(n, place, tn.type);
      return { name: r.name, place: place, pts: pts, bonus: bonus, total: Math.round((pts + bonus) * 100) / 100, prize: r.prize, entries: r.entries || 1, koBy: place === 1 ? null : (r.koBy || null), koAt: place === 1 ? null : r.koAt, koLevel: place === 1 ? null : r.koLevel, bountyFrom: E.multi ? r.bountyFrom : (bonus ? (E.bountyFrom || tn.holder || null) : null) };
    });
    var o = JSON.parse(JSON.stringify(tn)); delete o.prev; o.rows = rows; o.n = n; o.winner = rows[0] ? rows[0].name : null; return o;
  }
  function edCheck() { var E = V.ed, seen = {}, dup = []; E.rows.forEach(function (r) { var k = key(r.name); if (seen[k]) dup.push(r.name); seen[k] = 1; }); if (dup.length) return 'Pseudo en double : ' + dup.join(', ') + '.'; if (E.rows.length < 2) return 'Il faut au moins 2 joueurs.'; return ''; }
  function edPreview(tn) {
    var ui = U(), nw = edBuild(tn), old = {}, nu = {}, out = [];
    tn.rows.forEach(function (r) { old[key(r.name)] = r; }); nw.rows.forEach(function (r) { nu[key(r.name)] = r; });
    nw.rows.forEach(function (r) { var o = old[key(r.name)]; if (!o) out.push('<b>' + ui.esc(r.name) + '</b> ajouté : ' + ord(r.place) + ', ' + f1(r.total) + ' pts'); else if (o.place !== r.place || o.total !== r.total) out.push('<b>' + ui.esc(r.name) + '</b> : ' + (o.place !== r.place ? ord(o.place) + ' → ' + ord(r.place) + ', ' : '') + f1(o.total) + ' → ' + f1(r.total) + ' pts'); });
    tn.rows.forEach(function (r) { if (!nu[key(r.name)]) out.push('<b>' + ui.esc(r.name) + '</b> retiré (' + f1(r.total) + ' pts en moins)'); });
    var y = tn.date.slice(0, 4), all = load().list.filter(function (x) { return x.date.slice(0, 4) === y; });
    var before = standings(all, y), after = standings(all.map(function (x) { return x.id === tn.id ? nw : x; }), y), rb = {}, gen = [];
    before.forEach(function (o, i) { rb[key(o.name)] = i + 1; });
    after.forEach(function (o, i) { var p = rb[key(o.name)]; if (p !== i + 1) gen.push(ui.esc(o.name) + ' ' + (p ? ord(p) : '—') + ' → ' + ord(i + 1)); });
    if (!out.length) return '<div class="small muted">Aucun changement pour l’instant.</div>';
    return '<div class="small" style="line-height:1.6"><b style="color:var(--gold)">Ce qui change dans ce tournoi</b><br>' + out.join('<br>') + (gen.length ? '<br><b style="color:var(--gold)">Classement général</b><br>' + gen.slice(0, 12).join(' · ') : '<br><span class="muted">Le classement général garde le même ordre.</span>') + '</div>';
  }
  function edHtml(tn) {
    var ui = U(), E = V.ed, nw = edBuild(tn), names = E.rows.map(function (r) { return r.name; });
    var SB = 'padding:4px 9px;min-width:0;font-size:.95em';
    var lines = E.rows.map(function (r, i) {
      var t = nw.rows[i];
      var ko = i === 0 ? '<span class="small" style="color:var(--gold)">vainqueur</span>' : '<select class="tn-in lg-edko" data-i="' + i + '" style="' + INP + ';padding:4px 6px;font-size:.9em;max-width:100%"><option value="">éliminé par : ?</option>' + names.filter(function (n) { return key(n) !== key(r.name); }).map(function (n) { return '<option value="' + ui.esc(n) + '"' + (key(n) === key(r.koBy) ? ' selected' : '') + '>éliminé par ' + ui.esc(n) + '</option>'; }).join('') + '</select>';
      return '<div style="border-top:1px solid var(--line,#333);padding:7px 0;display:grid;grid-template-columns:2.2em 1fr auto;gap:4px 8px;align-items:center">' +
        '<b style="font-size:1.15em;color:var(--gold)">' + (i + 1) + '</b><div><b>' + ui.esc(r.name) + '</b> <span class="small muted">' + f1(t.total) + ' pts' + (t.bonus ? ' (dont +' + f1(t.bonus) + ' prime)' : '') + '</span></div>' +
        '<div class="row" style="gap:4px"><button class="btn" style="' + SB + '" data-lgact="edUp" data-v="' + i + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Monter">▲</button><button class="btn" style="' + SB + '" data-lgact="edDown" data-v="' + i + '"' + (i === E.rows.length - 1 ? ' disabled' : '') + ' aria-label="Descendre">▼</button><button class="btn" style="' + SB + '" data-lgact="edDel" data-v="' + i + '" aria-label="Retirer">✕</button></div>' +
        '<span></span><div style="grid-column:2 / 4">' + ko + '</div></div>';
    }).join('');
    var bon = tn.type === 'libre' ? '' : E.multi ? '<div class="small muted">Plusieurs primes dans ce tournoi : chacune reste au joueur qui l’a gagnée.</div>' :
      '<label class="small">Prime de la tête mise à prix (+' + f1(E.bonusVal) + ')' + (tn.holder ? ' · tête : ' + ui.esc(holdArr(tn.holder).join(', ')) : '') + '</label><select class="tn-in lg-edbo" style="' + INP + '"><option value="">Pas de prime</option>' + names.map(function (n) { return '<option value="' + ui.esc(n) + '"' + (key(n) === key(E.bonusTo) ? ' selected' : '') + '>' + ui.esc(n) + '</option>'; }).join('') + '</select>';
    var add = '<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><input id="lgEdAdd" list="lgEdList" autocomplete="off" placeholder="Joueur oublié" style="' + INP + ';flex:2;min-width:9em"><datalist id="lgEdList">' + roster().filter(function (n) { return names.map(key).indexOf(key(n)) < 0; }).map(function (n) { return '<option value="' + ui.esc(n) + '">'; }).join('') + '</datalist><input id="lgEdPlace" type="number" min="1" max="' + (E.rows.length + 1) + '" value="' + (E.rows.length + 1) + '" style="' + INP + ';width:4.5em" aria-label="Place"><button class="btn" data-lgact="edAdd" data-v="' + tn.id + '">+ Ajouter</button></div>';
    return '<div class="card stack" style="gap:8px;border-color:var(--gold)"><b>✏️ Corriger le classement · ' + TYPES[tn.type].name + ' du ' + dfr(tn.date) + '</b>' +
      '<div class="small muted">▲ ▼ pour changer un joueur de place, ✕ pour le retirer. Les points se recalculent avec le barème ; l’heure et le niveau de sortie restent à la place.</div>' +
      '<div>' + lines + '</div>' + bon + '<label class="small">Ajouter un joueur oublié, à la place :</label>' + add +
      (E.msg ? '<div class="small" style="color:var(--gold)">' + ui.esc(E.msg) + '</div>' : '') +
      '<div class="card" style="padding:10px">' + edPreview(tn) + '</div>' +
      '<div class="row" style="gap:8px"><button class="btn gold" style="flex:1" data-lgact="edSave" data-v="' + tn.id + '">Enregistrer la correction</button><button class="btn" data-lgact="edCancel">Annuler</button></div></div>';
  }
  function edSave(id) {
    var d = load(), i = -1; d.list.forEach(function (x, k) { if (x.id === id) i = k; }); if (i < 0) return null;
    var old = d.list[i], nw = edBuild(old), pv = JSON.parse(JSON.stringify(old)); delete pv.prev;
    nw.prev = pv; nw.editAt = Date.now(); d.list[i] = nw; save(d); addToRoster(nw.rows.map(function (r) { return r.name; }));
    return nw;
  }
  function edUndo(id) {
    var d = load(), i = -1; d.list.forEach(function (x, k) { if (x.id === id) i = k; }); if (i < 0 || !d.list[i].prev) return null;
    var back = JSON.parse(JSON.stringify(d.list[i].prev)); delete back.prev; back.editAt = Date.now(); d.list[i] = back; save(d); return back;
  }
  function pdfAfter(rec, what) { if (window.PA_EXPORT && window.PA_EXPORT.afterChange && rec && rec.type !== 'libre') window.PA_EXPORT.afterChange(rec, what, function (m) { V.pdfMsg = m; U().render(); }); }
  function renHtml(tn) {
    var ui = U();
    if (V.ren !== tn.id) return (V.renDone && V.renDone.id === tn.id ? '<div class="tn-done">' + ui.esc(V.renDone.txt) + '</div>' : '') + '<button class="btn block" data-lgact="renOpen" data-v="' + tn.id + '">✏️ Corriger un pseudo</button>';
    var names = tn.rows.map(function (r) { return r.name; });
    return '<div class="card stack" style="gap:8px;border-color:var(--gold)"><b>✏️ Corriger un pseudo dans ce tournoi</b><div class="small muted">Ses points, ses éliminations et la prime passent au bon nom. Le classement se recalcule tout seul.</div>' +
      '<label class="small">Le pseudo à remplacer</label><select id="lgRenOld" class="tn-in" style="' + INP + '">' + names.map(function (n) { return '<option' + (n === V.renOld ? ' selected' : '') + '>' + ui.esc(n) + '</option>'; }).join('') + '</select>' +
      '<label class="small">Le bon pseudo</label><input id="lgRenNew" list="lgRenList" autocomplete="off" placeholder="Ex. : ENFANTS 2FISH" style="' + INP + '"><datalist id="lgRenList">' + roster().map(function (n) { return '<option value="' + ui.esc(n) + '">'; }).join('') + '</datalist>' +
      (V.renMsg ? '<div class="small" style="color:var(--gold)">' + ui.esc(V.renMsg) + '</div>' : '') +
      '<div class="row" style="gap:8px"><button class="btn gold" style="flex:1" data-lgact="renDo" data-v="' + tn.id + '">Remplacer</button><button class="btn" data-lgact="renOpen" data-v="">Fermer</button></div></div>';
  }
  function autoLine() {
    var ui = U(), E = window.PA_EXPORT, pc = window.PA_SYNC && window.PA_SYNC.isPC;
    if (pc && E && E.autoInfo) { var A = E.autoInfo(); return '<div class="small" style="color:var(--gold)">📁 Sur ce PC, le PDF du classement se met à jour tout seul après chaque tournoi : Mon Drive › Poker Academy › Classement' + (A.at ? ' (dernière mise à jour : ' + new Date(A.at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ')' : '') + '.</div>' + (A.err ? '<div class="small" style="color:#ff8a8f">' + ui.esc(A.err) + '</div>' : ''); }
    return '<div class="small">📁 Pour le ranger dans ton Drive : touche « 📄 PDF », puis « Enregistrer dans Drive ». Sur le PC, il se met à jour tout seul après chaque synchro.</div>';
  }
  // saisie manuelle : reprendre un classement en cours, ou ajouter un tournoi déjà joué
  var INP = 'min-height:48px;background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:6px 10px;font:inherit;font-size:1.05em';
  function pastNames() { return String((document.getElementById('lgPastTxt') || {}).value || '').split('\n').map(function (ln) { return cleanName(ln.replace(/^\s*\d+\s*[.)\-:]?\s+/, '')); }).filter(Boolean); }
  function pastPickOpts(names) {
    var ui = U(), used = {}; names.forEach(function (n) { used[key(n)] = 1; });
    var r = roster().filter(function (n) { return !used[key(n)]; }).sort(function (a, b) { return a.localeCompare(b, 'fr'); });
    return '<option value="">' + (names.length ? '➕ ' + (names.length + 1) + 'e place : choisir le joueur…' : '🏆 1er (le vainqueur) : choisir le joueur…') + '</option>' + r.map(function (n) { return '<option>' + ui.esc(n) + '</option>'; }).join('');
  }
  function pastBonusOpts(names, cur) { var ui = U(); return '<option value="">Pas de prime</option>' + names.map(function (n) { return '<option' + (key(n) === key(cur) ? ' selected' : '') + '>' + ui.esc(n) + '</option>'; }).join(''); }
  function pastRefresh() {
    var nm = pastNames(), pk = document.getElementById('lgPastPick'), bo = document.getElementById('lgPastBonus'), ct = document.getElementById('lgPastCount');
    if (pk) pk.innerHTML = pastPickOpts(nm);
    if (bo) bo.innerHTML = pastBonusOpts(nm, bo.value);
    if (ct) ct.textContent = nm.length + ' joueur' + (nm.length > 1 ? 's' : '');
  }
  // reprise : en changeant la date, la liste des tournois déjà compris dans la reprise se met à jour
  document.addEventListener('change', function (e) {
    var tg = e.target; if (!tg || !V.ed || !tg.classList) return;
    var tn = load().list.filter(function (x) { return x.id === V.ed.id; })[0]; if (!tn) return;
    if (tg.classList.contains('lg-edko')) { var r = V.ed.rows[+tg.getAttribute('data-i')]; r.koBy = tg.value || null; if (!V.ed.multi && edHolders(tn).indexOf(key(r.name)) >= 0) V.ed.bonusTo = r.koBy || ''; U().render(); }
    else if (tg.classList.contains('lg-edbo')) { V.ed.bonusTo = tg.value || ''; U().render(); }
  });
  document.addEventListener('change', function (e) { if (e.target && e.target.id === 'lgCarryDate' && V.form === 'carry') { readCrows(); U().render(); } });
  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'lgPastPick' || !e.target.value) return;
    var ta = document.getElementById('lgPastTxt'); if (!ta) return;
    var v = ta.value.replace(/\s+$/, ''); ta.value = (v ? v + '\n' : '') + e.target.value; pastRefresh();
  });
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'lgPastTxt') pastRefresh(); });
  function manualCard(cy) {
    var ui = U(), h = '<div class="card stack"><b>✍️ Saisie manuelle</b>';
    if (V.form === 'carry') {
      if (!V.crows) V.crows = cy ? cy.rows.map(function (r) { return { name: r.name, pts: String(r.pts).replace('.', ','), n: r.n ? String(r.n) : '', b: r.b ? String(r.b) : '' }; }) : roster().map(function (nm) { return { name: nm, pts: '', n: '', b: '' }; });
      if (!V.crows.length) V.crows.push({ name: '', pts: '', n: '', b: '' });
      var hd = (cy && cy.holders) || {};
      // date proposée : celle de la reprise existante, sinon le dernier tournoi déjà saisi (ou aujourd'hui)
      var cdef = V.cdate || (cy ? cy.date : (lastDate(V.year) || today())), cov = covered(V.year, cdef), aft = (load().list || []).filter(function (x) { return x.type !== 'libre' && x.date.slice(0, 4) === V.year && x.date > cdef; });
      h += '<div class="small muted">La saison a déjà commencé : pour chaque joueur, son pseudo et ses points actuels. Facultatifs : le nombre de tournois joués (pour une moyenne juste) et le nombre de primes gagnées (têtes mises à prix éliminées). Les points de ces primes (+' + BONUS + ' chacune) sont déjà dans ses points : l’appli les sépare seulement dans les colonnes Primes et Classement. Une ligne sans points est ignorée.</div>' +
        '<label class="small muted" for="lgCarryDate">Classement arrêté au :</label><input type="date" id="lgCarryDate" value="' + cdef + '" style="' + INP + '">' +
        '<div class="small muted">Les tournois joués jusqu’à cette date (comprise) doivent déjà être dans les points ci-dessous : ils ne seront pas recomptés.' + (cov.length ? ' <b style="color:var(--gold)">Déjà dans la reprise : ' + cov.map(function (x) { return x.date.slice(8, 10) + '/' + x.date.slice(5, 7) + ' (' + x.type + ')'; }).join(', ') + '.</b>' : '') + (aft.length ? ' Comptés en plus de la reprise : ' + aft.map(function (x) { return x.date.slice(8, 10) + '/' + x.date.slice(5, 7) + ' (' + x.type + ')'; }).join(', ') + '.' : '') + '</div>' +
        '<datalist id="lgNames">' + roster().map(function (x) { return '<option value="' + ui.esc(x) + '">'; }).join('') + '</datalist>' +
        '<div class="lg-crows"><div class="lg-crow lg-crh"><span>Pseudo</span><span>Points</span><span>Tourn.</span><span>Primes</span><span></span></div>' + V.crows.map(function (r, i) {
          return '<div class="lg-crow"><input class="lg-cr" data-i="' + i + '" data-f="name" list="lgNames" autocapitalize="characters" value="' + ui.esc(r.name) + '" placeholder="Pseudo" style="' + INP + '"><input class="lg-cr" data-i="' + i + '" data-f="pts" inputmode="decimal" value="' + ui.esc(r.pts) + '" placeholder="0" style="' + INP + '"><input class="lg-cr" data-i="' + i + '" data-f="n" inputmode="numeric" value="' + ui.esc(r.n) + '" placeholder="–" style="' + INP + '"><input class="lg-cr" data-i="' + i + '" data-f="b" inputmode="numeric" value="' + ui.esc(r.b || '') + '" placeholder="–" aria-label="Primes gagnées" style="' + INP + '"><button class="btn" data-lgact="crDel" data-v="' + i + '" aria-label="Retirer">✕</button></div>';
        }).join('') + '</div>' +
        '<button class="btn" data-lgact="crAdd">+ Ajouter un joueur</button>' +
        '<b>Les têtes mises à prix (+' + BONUS + ' points pour qui les élimine)</b><div class="small muted">Chaque type de tournoi a la sienne : le vainqueur du dernier mercredi pour le mercredi, le vainqueur du dernier deep pour le vendredi. Indique-les pour le prochain tournoi ; ensuite l’appli les suit toute seule.</div>' +
        '<label class="small muted" for="lgHoldM">Tête mise à prix du mercredi :</label><input id="lgHoldM" list="lgNames" autocapitalize="characters" value="' + ui.esc(V.choldM != null ? V.choldM : holdArr(hd.mercredi).join(', ')) + '" placeholder="Pseudo, puis ses remplaçants s’il est absent (virgules)" style="' + INP + '">' +
        '<label class="small muted" for="lgHoldD">Tête mise à prix du vendredi (deep) :</label><input id="lgHoldD" list="lgNames" autocapitalize="characters" value="' + ui.esc(V.choldD != null ? V.choldD : holdArr(hd.deep).join(', ')) + '" placeholder="Pseudo, puis ses remplaçants s’il est absent (virgules)" style="' + INP + '">' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" data-lgact="saveCarry" style="flex:1">Enregistrer la reprise ' + V.year + '</button><button class="btn" data-lgact="formCancel">Annuler</button></div>' +
        (cy ? '<button class="btn" data-lgact="delCarry">Supprimer la reprise ' + V.year + '</button>' : '');
    } else if (V.form === 'past') {
      h += '<div class="small muted">Pour un tournoi déjà joué : un joueur par ligne, <b>du 1er au dernier</b>. Les points sont calculés avec le barème habituel (bonus podium compris).</div>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><input type="date" id="lgPastDate" value="' + today() + '" style="' + INP + ';flex:1"><select id="lgPastType" style="' + INP + ';flex:1"><option value="mercredi">Tournoi du mercredi</option><option value="deep">Deep du vendredi (×1,5)</option><option value="libre">Hors championnat</option></select></div>' +
        '<label class="small" for="lgPastPick"><b>Choisis les joueurs dans l’ordre</b> : le vainqueur d’abord, puis le 2e, le 3e… jusqu’au premier sorti.</label>' +
        '<select id="lgPastPick" style="' + INP + ';width:100%;border-color:var(--gold)">' + pastPickOpts([]) + '</select>' +
        '<div class="small muted">La liste ci-dessous se remplit toute seule, une place par ligne. Tu peux aussi y écrire un pseudo à la main (nouveau joueur) ou corriger l’ordre.</div>' +
        '<textarea id="lgPastTxt" rows="10" spellcheck="false" autocapitalize="characters" placeholder="VAINQUEUR&#10;DEUXIÈME&#10;TROISIÈME&#10;…" style="' + INP + ';width:100%;font-family:monospace"></textarea>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-lgact="pastUndo" style="flex:1">↩︎ Retirer le dernier</button><span id="lgPastCount" class="small muted" style="align-self:center">0 joueur</span></div>' +
        '<label class="small muted" for="lgPastBonus">Prime de ' + BONUS + ' points (celui qui a sorti la tête mise à prix), si elle a été gagnée :</label><select id="lgPastBonus" style="' + INP + '">' + pastBonusOpts([], '') + '</select>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" data-lgact="savePast" style="flex:1">Enregistrer ce tournoi</button><button class="btn" data-lgact="formCancel">Annuler</button></div>';
    } else {
      h += '<div class="small muted">La saison a commencé avant l’appli ? Reprends le classement en cours, ou ajoute un par un les tournois déjà joués.</div>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" data-lgact="formCarry" style="flex:1">' + (cy ? 'Modifier la reprise du classement' : 'Reprendre le classement en cours') + '</button><button class="btn" data-lgact="formPast" style="flex:1">Ajouter un tournoi déjà joué</button></div>';
    }
    return h + (V.fmsg ? '<div class="small" style="color:var(--gold)">' + ui.esc(V.fmsg) + '</div>' : '') + (V.fmsg && V.pdfMsg ? '<div class="small" style="color:var(--gold)">📄 ' + ui.esc(V.pdfMsg) + '</div>' : '') + '</div>';
  }
  // garde ce qui est tapé dans le tableau de reprise avant de redessiner la page
  function readCrows() {
    if (!V.crows) V.crows = [];
    document.querySelectorAll('.lg-cr').forEach(function (el) { var i = +el.getAttribute('data-i'), f = el.getAttribute('data-f'); if (V.crows[i]) V.crows[i][f] = el.value; });
    var dEl = document.getElementById('lgCarryDate'), m = document.getElementById('lgHoldM'), d2 = document.getElementById('lgHoldD');
    if (dEl) V.cdate = dEl.value; if (m) V.choldM = m.value; if (d2) V.choldD = d2.value;
  }
  function cleanName(x) { return String(x || '').trim().replace(/\s+/g, ' ').slice(0, 30); }
  function addToRoster(names) { var r = roster(), seen = {}; r.forEach(function (x) { seen[key(x)] = 1; }); var nw = names.filter(function (x) { return !seen[key(x)] && (seen[key(x)] = 1); }); if (nw.length) setRoster(r.concat(nw)); }
  function view() {
    var ui = U(), d = load(), ys = years(); V.year = V.year && ys.indexOf(V.year) >= 0 ? V.year : ys[0];
    var inY = d.list.filter(function (x) { return x.date.slice(0, 4) === V.year; });
    if (V.pl) return ui.shell('club', playerView(V.pl));
    var out = '<div class="stack"><a class="back" href="#tournoi">‹ Tournoi du club</a><h1>Championnat du club</h1>' +
      (window.PA_GUIDE ? '<div style="text-align:right">' + window.PA_GUIDE.link('championnat') + '</div>' : '') +
      ui.yo('Barème : le 1er marque autant de points qu’il y a de joueurs, le 2e un de moins… le dernier 1 point. Deep du vendredi : points ×1,5. Bonus podium à chaque tournoi : +5 points au 1er, +3 au 2e, +1 au 3e (pareil au deep). Prime : celui qui élimine le vainqueur du tournoi précédent du même type (mercredi ou deep) gagne ' + BONUS + ' points. Les 3 premiers du classement annuel sont récompensés. À égalité de points, la meilleure place moyenne passe devant.') +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><div class="seg">' + [['annuel', 'Classement'], ['semaine', 'Semaines'], ['tournois', 'Tournois'], ['trophees', 'Trophées']].map(function (o) { return '<button class="' + (V.tab === o[0] ? 'on' : '') + '" data-lgact="tab" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      (ys.length > 1 ? '<div class="seg">' + ys.map(function (y) { return '<button class="' + (V.year === y ? 'on' : '') + '" data-lgact="year" data-v="' + y + '">' + y + '</button>'; }).join('') + '</div>' : '') + '</div>';
    if (V.tab === 'annuel') {
      var st = standings(inY, V.year), cyv = carryOf(V.year), avgP = inY.length ? inY.reduce(function (a, x) { return a + x.n; }, 0) / inY.length : 0, prim = st.reduce(function (a, o) { return a + o.bonus; }, 0);
      var cvd = cyv ? covered(V.year) : [];
      if (inY.length) out += '<div class="lg-kpis"><div><span>Tournois</span><b>' + inY.length + '</b><small>' + inY.filter(function (x) { return x.type === 'mercredi'; }).length + ' mer. · ' + inY.filter(function (x) { return x.type === 'deep'; }).length + ' deep</small></div><div><span>Joueurs classés</span><b>' + st.length + '</b><small>au championnat</small></div><div><span>Moyenne de joueurs</span><b>' + f1(avgP) + '</b><small>par tournoi</small></div><div><span>Primes</span><b style="color:#e0464c">+' + f1(prim) + '</b><small>points</small></div></div>';
      out += '<div class="card stack"><b>Classement ' + V.year + '</b><div class="small muted">' + inY.filter(function (x) { return x.type !== 'libre'; }).length + ' tournois au championnat (' + inY.filter(function (x) { return x.type === 'mercredi'; }).length + ' mercredi(s), ' + inY.filter(function (x) { return x.type === 'deep'; }).length + ' deep(s)).</div>' +
        (cvd.length ? '<div class="small" style="color:var(--gold)">Reprise arrêtée au ' + cyv.date.slice(8, 10) + '/' + cyv.date.slice(5, 7) + ' : ' + (cvd.length > 1 ? 'les tournois du ' : 'le tournoi du ') + cvd.map(function (x) { return x.date.slice(8, 10) + '/' + x.date.slice(5, 7); }).join(', ') + (cvd.length > 1 ? ' sont déjà dans la reprise, ils ne sont pas comptés une deuxième fois.' : ' est déjà dans la reprise, il n’est pas compté une deuxième fois.') + '</div>' : '') +
        (st.length ? '<div class="lg-pod">' + [1, 0, 2].map(function (i) { var o = st[i]; if (!o) return '<div></div>'; return '<div class="lg-pod' + (i + 1) + '"><div class="lg-med">' + ['🥇', '🥈', '🥉'][i] + '</div><b>' + ui.esc(o.name) + '</b><span>' + f1(o.total) + ' pts</span><div class="lg-step">' + (i + 1) + '</div></div>'; }).join('') + '</div>' : '') +
        (cyv ? '<div class="small muted">Dont la reprise du classement au ' + dfr(cyv.date) + ' (' + cyv.rows.length + ' joueurs, en bleu).</div>' : '') +
        (st.length ? (function () { var pm = lastMoves(V.year); return (pm ? '<div class="small muted">▲▼● : places gagnées ou perdues au dernier tournoi (' + TYPES[pm.type].name.toLowerCase() + ' du ' + dfr(pm.date) + ').</div>' : '') + bars(st, pm); })() : '<div class="small muted">Aucun tournoi du championnat sur cette période.</div>') + '</div>';
      out += manualCard(cyv);
    } else if (V.tab === 'semaine') {
      var ws = {}; inY.forEach(function (x) { (ws[week(x.date)] = ws[week(x.date)] || []).push(x); });
      var wk = Object.keys(ws).sort().reverse();
      if (!wk.length) out += '<div class="card small muted">Aucun tournoi enregistré en ' + V.year + '.</div>';
      var cum = [];
      wk.slice().reverse().forEach(function (w) { cum = cum.concat(ws[w]); ws[w].cum = standings(cum, V.year); });
      out += wk.map(function (w) {
        var stw = standings(ws[w]), stc = ws[w].cum;
        return '<div class="card stack"><b>' + weekLabel(w) + '</b><div class="small muted">' + ws[w].map(function (x) { return TYPES[x.type].short + ' du ' + dfr(x.date) + ' : ' + ui.esc(x.winner || '—'); }).join(' · ') + '</div>' + table(stw, false) +
          '<details><summary class="small" style="cursor:pointer">Classement général après cette semaine</summary>' + table(stc.slice(0, 10), true) + '</details></div>';
      }).join('');
    } else if (V.tab === 'trophees') {
      var tr = trophies(inY), ci = closedInfo(V.year), pal = palmares();
      out += tr.length ? '<div class="lg-troph">' + tr.map(function (t) { return '<button class="lg-tc" data-lgact="pl" data-v="' + ui.esc(t.who) + '"><i>' + t.icon + '</i><span>' + t.title + '</span><b>' + ui.esc(t.who) + '</b><small>' + t.val + '</small></button>'; }).join('') + '</div>' : '<div class="card small muted">Les trophées apparaissent après les premiers tournois du championnat.</div>';
      if (window.PA_EXPORT && tr.length) out += '<button class="btn gold block" data-lgact="awards">📄 PDF de la remise des prix ' + V.year + '</button>';
      out += '<div class="card stack"><b>Saison ' + V.year + '</b>' + (ci ? '<div class="small">✅ Saison clôturée le ' + new Date(ci.at).toLocaleDateString('fr-FR') + ' : podium et trophées figés au palmarès.</div><button class="btn" data-lgact="reopen">Rouvrir la saison</button>' : '<div class="small muted">À la fin de l’année, clôture la saison : le podium et les trophées entrent au palmarès. Les tournois de janvier partent automatiquement dans la saison suivante.</div><button class="btn" data-lgact="close">🔒 Clôturer la saison ' + V.year + '</button>') + '</div>';
      if (pal.length) out += '<div class="card stack"><b>Palmarès du club</b>' + pal.map(function (p) { return '<div class="lg-pal"><b>' + p.year + '</b><span>' + p.podium.map(function (o, i) { return ['🥇', '🥈', '🥉'][i] + ' ' + ui.esc(o.name) + ' <small>' + f1(o.total) + '</small>'; }).join('  ') + '</span><em>' + (p.closed ? 'clôturée' : 'en cours') + '</em></div>'; }).join('') + '</div>';
    } else {
      out += inY.length ? inY.slice().reverse().map(tnCard).join('') : '<div class="card small muted">Aucun tournoi enregistré en ' + V.year + '.</div>';
    }
    if (window.PA_EXPORT && (d.list.length || carryOf(V.year))) out += '<div class="card stack"><div class="row" style="justify-content:space-between;gap:8px"><b>Exporter ' + V.year + '</b>' + (window.PA_GUIDE ? window.PA_GUIDE.link('exports') : '') + '</div><div class="small muted">Un seul fichier avec le classement annuel, le détail semaine par semaine, tous les tournois (joués avec le chrono ou saisis à la main : qui a sorti qui, heure, niveau) et la reprise du classement.</div>' + autoLine() + '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" data-lgact="xy" data-f="xlsx" style="flex:1">📊 Excel (.xlsx)</button><button class="btn gold" data-lgact="xy" data-f="pdf" style="flex:1">📄 PDF</button></div>' + (window.PA_EXPORT && window.PA_EXPORT.sendLatest ? '<button class="btn gold block" data-lgact="sendall">📤 Envoyer tous les classements (dernier tournoi, classement général, PDF, tableau Excel)</button>' : '') + (window.PA_XLCLUB ? '<button class="btn gold block" data-lgact="xclub">📊 Tableau Excel du club (formules, tournoi par tournoi)</button>' : '') + '<button class="btn block" data-lgact="img">🖼️ Image du classement pour WhatsApp</button>' + (V.msg ? '<div class="small" style="color:var(--gold)">' + ui.esc(V.msg) + '</div>' : '') + '</div>';
    if (window.PA_CLUBSYNC) out += window.PA_CLUBSYNC.card();
    out += '<div class="small muted">Les tournois s’enregistrent depuis la page Tournoi du club, quand il ne reste qu’un joueur. Le championnat est inclus dans la sauvegarde Drive.</div></div>';
    return ui.shell('club', out);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-lgact]') : null; if (!t) return;
    var a = t.getAttribute('data-lgact'), v = t.getAttribute('data-v');
    function done(m) { V.msg = m; U().render(); }
    if (a === 'formCarry' || a === 'formPast' || a === 'formCancel') { V.form = a === 'formCarry' ? 'carry' : a === 'formPast' ? 'past' : null; V.fmsg = ''; V.crows = null; V.cdate = null; V.choldM = V.choldD = null; U().render(); return; }
    if (a === 'crAdd' || a === 'crDel') { readCrows(); if (a === 'crAdd') V.crows.push({ name: '', pts: '', n: '' }); else V.crows.splice(+t.getAttribute('data-v'), 1); U().render(); if (a === 'crAdd') setTimeout(function () { var L = document.querySelectorAll('.lg-cr[data-f="name"]'); if (L.length) L[L.length - 1].focus(); }, 50); return; }
    if (a === 'saveCarry') {
      readCrows();
      var seenC = {}, rowsC = [], badC = [];
      V.crows.forEach(function (r) {
        var nm = cleanName(r.name).toUpperCase(), ps = String(r.pts || '').replace(/\s/g, '').replace(',', '.'); if (!nm || ps === '') return;
        var pts = Math.round(parseFloat(ps) * 100) / 100; if (isNaN(pts)) { badC.push(nm + ' (points illisibles)'); return; }
        if (seenC[key(nm)]) { badC.push(nm + ' (en double)'); return; } seenC[key(nm)] = 1;
        var rw = { name: nm, pts: pts }, nn = parseInt(r.n, 10), nb = parseInt(r.b, 10); if (nn > 0) rw.n = nn; if (nb > 0) rw.b = nb; rowsC.push(rw);
      });
      if (badC.length) { V.fmsg = 'À corriger : ' + badC.join(', ') + '.'; U().render(); return; }
      if (!rowsC.length) { V.fmsg = 'Aucun joueur avec des points : remplis au moins une ligne.'; U().render(); return; }
      var hmA = holdArr(V.choldM).map(cleanName), hdA = holdArr(V.choldD).map(cleanName), hm2 = hmA.join(' puis '), hdp = hdA.join(' puis '), hol = {}; if (hmA.length) hol.mercredi = hmA.length > 1 ? hmA : hmA[0]; if (hdA.length) hol.deep = hdA.length > 1 ? hdA : hdA[0];
      setCarry(V.year, V.cdate || today(), rowsC, hol); addToRoster(rowsC.map(function (r) { return r.name; }).concat(hmA, hdA));
      V.form = null; V.crows = null; V.cdate = null; V.choldM = V.choldD = null; V.fmsg = 'Reprise enregistrée : ' + rowsC.length + ' joueurs' + (hm2 || hdp ? ' ; têtes mises à prix : ' + [hm2 ? hm2 + ' (mercredi)' : '', hdp ? hdp + ' (vendredi)' : ''].filter(Boolean).join(', ') : '') + '.'; U().render(); return;
    }
    if (a === 'delCarry') { if (typeof confirm === 'function' && !confirm('Supprimer la reprise du classement ' + V.year + ' ?')) return; setCarry(V.year, today(), []); V.form = null; V.fmsg = 'Reprise supprimée.'; U().render(); return; }
    if (a === 'pastUndo') { var tu = document.getElementById('lgPastTxt'); if (tu) { var ls = tu.value.replace(/\s+$/, '').split('\n'); ls.pop(); tu.value = ls.join('\n'); pastRefresh(); } return; }
    if (a === 'savePast') {
      var seenP = {}, namesP = [], dupP = [];
      String((document.getElementById('lgPastTxt') || {}).value || '').split('\n').forEach(function (ln) { var nm = cleanName(ln.replace(/^\s*\d+\s*[.)\-:]?\s+/, '')); if (!nm) return; if (seenP[key(nm)]) { dupP.push(nm); return; } seenP[key(nm)] = 1; namesP.push(nm); });
      if (dupP.length) { V.fmsg = 'Pseudo en double : ' + dupP.join(', ') + '. Corrige la liste.'; U().render(); return; }
      if (namesP.length < 2) { V.fmsg = 'Il faut au moins 2 joueurs, un par ligne, du 1er au dernier.'; U().render(); return; }
      var dp = (document.getElementById('lgPastDate') || {}).value || today(), tp = (document.getElementById('lgPastType') || {}).value || 'mercredi', bo = cleanName((document.getElementById('lgPastBonus') || {}).value);
      if (bo && !seenP[key(bo)]) { V.fmsg = 'La prime est pour « ' + bo + ' », qui n’est pas dans la liste des joueurs.'; U().render(); return; }
      var recP = recordManual({ date: dp, type: tp, names: namesP, bonusTo: bo }); addToRoster(namesP);
      V.year = dp.slice(0, 4); V.form = null; V.fmsg = TYPES[tp].name + ' du ' + dfr(dp) + ' enregistré : ' + namesP.length + ' joueurs, vainqueur ' + recP.winner + '.'; pdfAfter(recP, 'new'); U().render(); return;
    }
    if (a === 'edOpen') { var te = load().list.filter(function (x) { return x.id === v; })[0]; if (te) { edOpen(te); V.edDone = null; V.ren = null; } U().render(); return; }
    if (a === 'edCancel') { V.ed = null; U().render(); return; }
    if (V.ed && (a === 'edUp' || a === 'edDown' || a === 'edDel')) {
      var R0 = V.ed.rows, ix = +v; V.ed.msg = '';
      if (a === 'edDel') { var gone = R0.splice(ix, 1)[0]; if (key(V.ed.bonusTo) === key(gone.name)) V.ed.bonusTo = ''; }
      else {
        var jx = a === 'edUp' ? ix - 1 : ix + 1; if (jx < 0 || jx >= R0.length) return;
        var A1 = R0[ix], B1 = R0[jx], nA = A1.name, eA = A1.entries; A1.name = B1.name; A1.entries = B1.entries; B1.name = nA; B1.entries = eA;
        // « éliminé par lui-même » après l'échange : c'était l'autre joueur échangé
        [[A1, B1], [B1, A1]].forEach(function (p) { if (p[0].koBy && key(p[0].koBy) === key(p[0].name)) p[0].koBy = p[1].name; });
      }
      U().render(); return;
    }
    if (a === 'edAdd' && V.ed) {
      var inA = document.getElementById('lgEdAdd'), inP = document.getElementById('lgEdPlace'), nmA = cleanName(inA ? inA.value : '').toUpperCase(), pl = parseInt(inP ? inP.value : '', 10) || V.ed.rows.length + 1;
      if (!nmA) { V.ed.msg = 'Écris le pseudo du joueur à ajouter.'; U().render(); return; }
      if (V.ed.rows.some(function (r) { return key(r.name) === key(nmA); })) { V.ed.msg = nmA + ' est déjà dans ce tournoi.'; U().render(); return; }
      pl = Math.max(1, Math.min(V.ed.rows.length + 1, pl)); V.ed.rows.splice(pl - 1, 0, { name: nmA, entries: 1, koBy: null, koAt: null, koLevel: null, prize: null, bonus: 0, bountyFrom: null }); V.ed.msg = ''; U().render(); return;
    }
    if (a === 'edSave' && V.ed) {
      var er2 = edCheck(); if (er2) { V.ed.msg = er2; U().render(); return; }
      var saved = edSave(v); V.ed = null;
      if (saved) { V.edDone = { id: v, txt: '✓ Classement corrigé : ' + saved.winner + ' gagne. Le classement général est à jour et part sur les autres appareils.' }; pdfAfter(saved, 'fix'); }
      U().render(); return;
    }
    if (a === 'edUndo') { if (typeof confirm === 'function' && !confirm('Remettre ce tournoi comme avant la dernière correction ?')) return; var bk2 = edUndo(v); if (bk2) { V.edDone = { id: v, txt: '↩︎ Correction annulée : le tournoi est revenu comme avant.' }; pdfAfter(bk2, 'fix'); } U().render(); return; }
    if (a === 'sum') { V.sum = V.sum === v ? null : v; if (V.sum) shareText(summary(v), done); else U().render(); return; }
    if (a === 'pl') { V.pl = v || null; U().render(); window.scrollTo(0, 0); return; }
    if (a === 'awards') { V.msg = ''; window.PA_EXPORT.awards(V.year, done); return; }
    if (a === 'close') { if (typeof confirm === 'function' && !confirm('Clôturer la saison ' + V.year + ' ? Le podium et les trophées entrent au palmarès.')) return; closeSeason(V.year); U().render(); return; }
    if (a === 'reopen') { var dd = load(); dd.closed = dd.closed || {}; dd.closed[V.year] = { open: true, at: Date.now() }; save(dd); U().render(); return; }
    if (a === 'img') { V.msg = ''; window.PA_EXPORT.image(V.year, done); return; }
    if (a === 'sendall') { V.msg = 'Préparation…'; U().render(); window.PA_EXPORT.sendLatest(V.year, done); return; }
    if (a === 'xclub') { V.msg = ''; window.PA_EXPORT.clubXlsx(V.year, done); return; }
    if (a === 'xy') { V.msg = ''; window.PA_EXPORT.year(V.year, t.getAttribute('data-f'), done); return; }
    if (a === 'xt') { V.msg = ''; window.PA_EXPORT.tournament(v, t.getAttribute('data-f'), done); return; }
    V.msg = ''; if (a === 'tab') V.tab = v; else if (a === 'year') V.year = v; else if (a === 'open') V.open = V.open === v ? null : v;
    else if (a === 'renOpen') { V.ren = v || null; V.renMsg = ''; V.renOld = ''; V.renDone = null; }
    else if (a === 'renDo') { var o = document.getElementById('lgRenOld'), nn = document.getElementById('lgRenNew'), ov = o ? o.value : '', nv = nn ? nn.value : ''; var er = renameInRec(v, ov, nv); if (er) { V.renMsg = er; V.renOld = ov; } else { V.ren = null; V.renDone = { id: v, txt: '✓ « ' + ov + ' » est devenu « ' + nv.trim() + ' » dans ce tournoi. Le classement est à jour.' };  pdfAfter(load().list.filter(function (x) { return x.id === v; })[0], 'fix'); } }
    else if (a === 'del') { if (typeof confirm === 'function' && !confirm('Supprimer ce tournoi du classement ?')) return; var d = load(); d.list = d.list.filter(function (x) { return x.id !== v; }); d.deleted = (d.deleted || []).concat([v]); save(d); V.open = null; }
    U().render();
  });
  // retirer un tournoi du classement (il sera réenregistré corrigé)
  function removeRec(id) { var d = load(); d.list = d.list.filter(function (x) { return x.id !== id; }); d.deleted = (d.deleted || []).concat([id]); save(d); }
  seedClub();
  window.PA_LEAGUE = { BEFORE: BEFORE, avgPlace: avgPlace, moves: moves, lastMoves: lastMoves, rename: renameInRec, remove: removeRec, hands: hands, saveHand: saveHand, delHand: delHand, holderInfo: holderInfo, holderChain: holderChain, saveRaw: saveRaw, roster: roster, setRoster: setRoster, openPlayer: function (n) { V.pl = n; V.year = String(new Date().getFullYear()); if (years().indexOf(V.year) < 0) V.year = years()[0]; if (location.hash === '#classement') U().render(); else location.hash = '#classement'; }, trophies: trophies, palmares: palmares, summary: summary, shareText: shareText, closedInfo: closedInfo, playerData: playerData, years: years, TYPES: TYPES, BONUS: BONUS, PODIUM: PODIUM, podiumPts: podiumPts, holder: holder, record: record, recordManual: recordManual, carryOf: carryOf, covered: covered, setCarry: setCarry, standings: standings, week: week, weekLabel: weekLabel, load: load, today: today, view: view };
})();
