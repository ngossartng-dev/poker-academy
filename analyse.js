/* Poker Academy v2.0 — Analyser : import des historiques Winamax, statistiques, fuites, revue des coups */
(function () {
  'use strict';
  var PA = window.PA;
  var RANKS = 'AKQJT98765432';
  var POS9 = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO'];

  /* ---------- Lecture d'un fichier Winamax ---------- */
  function num(s) { return parseFloat(String(s).replace(/[€\s]/g, '').replace(',', '.')) || 0; }
  function handCode(c1, c2) {
    var r1 = c1[0].toUpperCase(), r2 = c2[0].toUpperCase();
    if (r1 === '1') r1 = 'T'; if (r2 === '1') r2 = 'T';
    var i1 = RANKS.indexOf(r1), i2 = RANKS.indexOf(r2);
    if (i1 < 0 || i2 < 0) return null;
    if (i1 === i2) return r1 + r2;
    var hi = i1 < i2 ? r1 : r2, lo = i1 < i2 ? r2 : r1;
    return hi + lo + (c1[1] === c2[1] ? 's' : 'o');
  }
  function positions(seatsInOrder, btnSeat) {
    // seatsInOrder : numéros de siège actifs triés ; renvoie {seat: pos}
    var n = seatsInOrder.length, out = {};
    var bi = seatsInOrder.indexOf(btnSeat);
    if (bi < 0) { // bouton sur un siège vide : le dernier siège avant lui
      bi = 0; seatsInOrder.forEach(function (s, i) { if (s < btnSeat) bi = i; });
    }
    var ord = []; for (var k = 0; k < n; k++) ord.push(seatsInOrder[(bi + k) % n]);
    if (n === 2) { out[ord[0]] = 'SB'; out[ord[1]] = 'BB'; return out; } // en tête-à-tête, le bouton est la SB
    out[ord[0]] = 'BTN'; out[ord[1]] = 'SB'; out[ord[2]] = 'BB';
    // positions comptées à rebours depuis le bouton (CO, HJ, LJ, MP…), comme pour les ranges : à 7 joueurs, le premier à parler joue la range MP
    var rest = ord.slice(3), labels = POS9.slice(Math.max(0, POS9.length - rest.length));
    rest.forEach(function (s, i) { out[s] = labels[i] || 'UTG'; });
    return out;
  }

  var RE_HEAD = /^Winamax Poker - (.*?)HandId: #([\w-]+) - (.*?)\((\s*[\d.,€\s/]+)\) - (\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2})/;
  function parseHand(block) {
    var lines = block.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var m = RE_HEAD.exec(lines[0]); if (!m) return null;
    var h = { id: m[2], date: m[5].replace(/\//g, '-'), game: m[3].trim(), seats: [], acts: [], board: [], won: {}, shown: {}, invest: {}, bounty: false };
    var head = m[1];
    var tm = /Tournament "([^"]*)"/.exec(head); h.tour = tm ? tm[1] : (/CashGame/i.test(head) ? 'Cash game' : head.replace(/ - $/, '').trim());
    h.cash = !tm;
    var bi = /buyIn:\s*([\d.,]+)€?\s*\+\s*([\d.,]+)€?(?:\s*\+\s*([\d.,]+)€?)?/.exec(head);
    if (bi) { h.buyin = num(bi[1]) + num(bi[2]) + (bi[3] ? num(bi[3]) : 0); if (bi[3]) h.bounty = true; }
    var lv = /level:\s*(\d+)/.exec(head); if (lv) h.level = +lv[1];
    if (/progressive-knockout|knockout|KO/i.test(head)) h.bounty = true;
    var bl = m[4].split('/').map(num);
    if (bl.length === 3) { h.ante = bl[0]; h.sb = bl[1]; h.bb = bl[2]; } else { h.ante = 0; h.sb = bl[0]; h.bb = bl[1]; }
    var street = 'pre', i;
    for (i = 1; i < lines.length; i++) {
      var L = lines[i], r;
      if ((r = /^Table: '([^']*)' (\d+)-max.*Seat #(\d+) is the button/.exec(L))) { h.table = r[1]; h.max = +r[2]; h.btn = +r[3]; var ti = /\((\d+)\)#/.exec(r[1]); if (ti) h.tid = ti[1]; continue; }
      if ((r = /^Seat (\d+): (.+?) \(([\d.,€]+)(?:, ([\d.,€]+) bounty)?\)\s*$/.exec(L)) && street === 'pre' && !h.summary) { h.seats.push({ seat: +r[1], name: r[2], stack: num(r[3]) }); if (r[4]) h.bounty = true; continue; }
      if ((r = /^Dealt to (.+?) \[(\S\S) (\S\S)\]/.exec(L))) { h.hero = r[1]; h.cards = r[2] + ' ' + r[3]; h.hand = handCode(r[2], r[3]); continue; }
      if (/^\*\*\* PRE-FLOP/.test(L)) { street = 'pre'; continue; }
      if ((r = /^\*\*\* (FLOP|TURN|RIVER) \*\*\* (.*)$/.exec(L))) { street = r[1].toLowerCase(); h.board = (r[2].match(/\w\w/g) || []).slice(0, 5); continue; }
      if (/^\*\*\* SHOW ?DOWN/.test(L)) { street = 'sd'; h.sd = true; continue; }
      if (/^\*\*\* SUMMARY/.test(L)) { h.summary = true; street = 'sum'; continue; }
      if (/^\*\*\* ANTE\/BLINDS/.test(L)) { street = 'blinds'; continue; }
      if ((r = /^(.+?) posts (ante|small blind|big blind) ([\d.,€]+)/.exec(L))) {
        if (r[2] === 'ante') h.invest[r[1]] = (h.invest[r[1]] || 0) + num(r[3]);
        else h.acts.push({ s: 'pre', p: r[1], a: r[2] === 'small blind' ? 'sb' : 'bb', to: num(r[3]), blind: true });
        continue;
      }
      if ((r = /^(.+?) (folds|checks|calls|bets|raises)(?: ([\d.,€]+))?(?: to ([\d.,€]+))?(.*)$/.exec(L)) && street !== 'sum') {
        var a = { s: street === 'blinds' ? 'pre' : street, p: r[1], a: r[2].replace(/s$/, '').replace('checke', 'check').replace('raise', 'raise'), amt: num(r[3] || 0), allin: /all-in/.test(r[5] || '') };
        if (a.a === 'fold') a.a = 'fold'; if (a.a === 'check') a.a = 'check'; if (a.a === 'call') a.a = 'call'; if (a.a === 'bet') a.a = 'bet';
        if (r[4]) a.to = num(r[4]);
        h.acts.push(a); continue;
      }
      if ((r = /^(.+?) shows \[(\S\S) (\S\S)\]/.exec(L))) { h.shown[r[1]] = r[2] + ' ' + r[3]; continue; }
      if ((r = /^(.+?) collected ([\d.,€]+) from/.exec(L))) { h.won[r[1]] = (h.won[r[1]] || 0) + num(r[2]); continue; }
      if (street === 'sum' && (r = /^Seat \d+: (.+?)(?: \((?:button|small blind|big blind)\))*(?: showed \[.*?\](?: and)?)? won ([\d.,€]+)/.exec(L))) { if (!h.won[r[1]]) h.won[r[1]] = num(r[2]); continue; }
    }
    if (!h.hero || !h.bb || !h.seats.length) return null;
    computeInvest(h);
    var seatNums = h.seats.map(function (s) { return s.seat; }).sort(function (a, b) { return a - b; });
    var pm = positions(seatNums, h.btn);
    h.pos = {}; h.seats.forEach(function (s) { h.pos[s.name] = pm[s.seat]; });
    h.n = h.seats.length;
    return h;
  }
  function computeInvest(h) {
    // jetons engagés par joueur sur chaque tour (« raises X to Y » = total Y sur le tour)
    var tot = {}, k; for (k in h.invest) tot[k] = h.invest[k]; // antes
    var cur = {}, street = 'pre', bet = 0;
    h.acts.forEach(function (a) {
      if (a.s !== street) { street = a.s; cur = {}; bet = 0; }
      var prev = cur[a.p] || 0, add = 0;
      if (a.blind) { add = a.to; cur[a.p] = prev + add; bet = Math.max(bet, cur[a.p]); tot[a.p] = (tot[a.p] || 0) + add; return; }
      if (a.a === 'call') add = a.amt;
      else if (a.a === 'bet') add = a.amt;
      else if (a.a === 'raise') add = (a.to || (bet + a.amt)) - prev;
      if (add > 0) { cur[a.p] = prev + add; bet = Math.max(bet, cur[a.p]); tot[a.p] = (tot[a.p] || 0) + add; }
    });
    h.total = tot;
  }
  function parseSummary(text) {
    var m = /Tournament summary : (.*)\((\d+)\)/.exec(text); if (!m) return null;
    var g = function (re) { var r = re.exec(text); return r ? r[1] : null; };
    var name = m[1].replace(/\\u([0-9a-f]{4})/gi, function (x, c) { return String.fromCharCode(parseInt(c, 16)); }).trim();
    return { id: m[2], name: name, players: +(g(/Registered players : (\d+)/) || 0), place: +(g(/finished in (\d+)/) || 0), won: g(/You won ([\d.,]+)\s*€/) ? num(g(/You won ([\d.,]+)\s*€/)) : 0,
      buyin: g(/Buy-In : ([^\n]*)/), start: (g(/started (\d{4}\/\d\d\/\d\d \d\d:\d\d)/) || '').replace(/\//g, '-'), dur: g(/You played ([^\n]*)/) };
  }
  function parseFile(text) {
    var blocks = String(text).split(/(?=^Winamax Poker - )/m), out = [];
    blocks.forEach(function (b) { if (/^Winamax Poker/.test(b)) { try { var h = parseHand(b); if (h) out.push(h); } catch (e) {} } });
    return out;
  }

  /* ---------- Lecture préflop du héros ---------- */
  function preflopInfo(h) {
    var hero = h.hero, pre = h.acts.filter(function (a) { return a.s === 'pre' && !a.blind; });
    var raises = 0, limpers = 0, opener = null, heroFirst = null, ctx = null, heroActs = [], threeBetBy = null;
    pre.forEach(function (a) {
      if (a.p === hero) {
        if (!heroFirst) {
          ctx = raises === 0 ? (limpers ? 'limped' : 'unopened') : (raises === 1 ? 'vsOpen' : 'vs3bet+');
          heroFirst = a;
        }
        heroActs.push(a);
      } else if (heroFirst && heroActs.length === 1 && ctx === 'unopened' && (a.a === 'raise') && heroFirst.a === 'raise' && !threeBetBy) {
        threeBetBy = a.p;
      }
      if (a.a === 'raise' || (a.a === 'bet')) { raises++; if (raises === 1) opener = a.p; }
      else if (a.a === 'call' && raises === 0) limpers++;
    });
    var stack = 0; h.seats.forEach(function (s) { if (s.name === hero) stack = s.stack; });
    var bbStack = h.bb ? stack / h.bb : 0;
    var act = heroFirst ? heroFirst.a : 'walk';
    if (heroFirst && heroFirst.a === 'call' && ctx === 'unopened') act = 'limp';
    if (heroFirst && (heroFirst.allin || (heroFirst.a === 'raise' && heroFirst.to >= stack * 0.95))) act = 'allin';
    var vsAct = null;
    if (threeBetBy) { var after = heroActs[1]; vsAct = after ? (after.allin ? 'allin' : after.a) : 'fold'; }
    return {
      ctx: ctx, act: act, opener: opener, openerPos: opener ? h.pos[opener] : null, pos: h.pos[hero], bbStack: bbStack,
      vpip: heroActs.some(function (a) { return a.a === 'call' || a.a === 'raise' || a.a === 'bet'; }),
      pfr: heroActs.some(function (a) { return a.a === 'raise' || a.a === 'bet'; }),
      threeBet: ctx === 'vsOpen' && (act === 'raise' || act === 'allin'),
      faced3b: !!threeBetBy, vs3bAct: vsAct, threeBetPos: threeBetBy ? h.pos[threeBetBy] : null
    };
  }


  /* ---------- Coups des chapitres d’approfondissement (11 à 26) : squeeze, cold call, 3-bet par position, coups après le flop ---------- */
  function moves(h) {
    var hero = h.hero, pre = h.acts.filter(function (a) { return a.s === 'pre' && !a.blind; }), m = {};
    var raises = 0, callersAfter = 0, done = false, lastRaiser = null;
    pre.forEach(function (a) {
      if (done) return;
      if (a.p === hero) {
        done = true;
        if (raises === 1 && callersAfter >= 1) { m.sqO = 1; if (a.a === 'raise' || a.allin) m.sq = 1; }
        if (raises === 1 && callersAfter === 0) {
          m.vo = 1; // face à une ouverture seule
          if (a.a === 'raise' || a.allin) m.b3 = 1;
          if (a.a === 'call' && h.pos[hero] !== 'BB') m.cc = 1;
        }
        return;
      }
      if (a.a === 'raise' || a.a === 'bet') { raises++; callersAfter = 0; }
      else if (a.a === 'call' && raises === 1) callersAfter++;
    });
    pre.forEach(function (a) { if (a.a === 'raise' || a.a === 'bet') lastRaiser = a.p; });
    // après le flop, en tête-à-tête seulement
    var folded = {}; pre.forEach(function (a) { if (a.a === 'fold') folded[a.p] = 1; });
    var live = h.seats.map(function (x) { return x.name; }).filter(function (n) { return !folded[n]; });
    if (live.length === 2 && live.indexOf(hero) >= 0 && lastRaiser) {
      var vil = live[0] === hero ? live[1] : live[0], pfa = lastRaiser === hero;
      var F = h.acts.filter(function (a) { return a.s === 'flop'; }), T = h.acts.filter(function (a) { return a.s === 'turn'; });
      var heroFirst = F.length && F[0].p === hero, betF = F.filter(function (a) { return a.a === 'bet' || a.a === 'raise'; });
      var flopChecked = F.length >= 2 && !betF.length && !F.some(function (a) { return a.a === 'fold'; });
      // check-raise : sans initiative, hors de position, tu checkes et il mise
      if (!pfa && heroFirst && F[0].a === 'check' && F[1] && F[1].p === vil && F[1].a === 'bet' && F[2] && F[2].p === hero) { m.xrO = 1; if (F[2].a === 'raise') m.xr = 1; }
      if (T.length) {
        var tFirst = T[0];
        // c-bet retardé : tu avais l’initiative, flop checké, tu peux miser la turn sans mise devant toi
        if (pfa && flopChecked) {
          var tH = T.filter(function (a) { return a.p === hero; })[0], before = T.slice(0, T.indexOf(tH));
          if (tH && !before.some(function (a) { return a.a === 'bet'; })) { m.dcO = 1; if (tH.a === 'bet') m.dc = 1; }
        }
        // mise sonde : il avait l’initiative, il a checké le flop derrière, tu parles en premier à la turn
        if (!pfa && flopChecked && heroFirst && tFirst.p === hero) { m.prO = 1; if (tFirst.a === 'bet') m.pr = 1; }
        // float : sans initiative, en position, tu as payé son c-bet ; il checke la turn
        if (!pfa && !heroFirst && betF.length === 1 && betF[0].p === vil && F[F.length - 1].p === hero && F[F.length - 1].a === 'call' && tFirst.p === vil && tFirst.a === 'check' && T[1] && T[1].p === hero) { m.flO = 1; if (T[1].a === 'bet') m.fl = 1; }
      }
    }
    return m;
  }

  /* ---------- Comparaison avec ta range ---------- */
  var ACT_FR = { fold: 'te coucher', raise: 'ouvrir', limp: 'limper', allin: 'faire tapis', call: 'payer', fourbet: 'sur-relancer', check: 'checker' };
  function actFr(a, type) { if (type === 'def' && (a === 'raise' || a === 'fourbet')) return 'sur-relancer (3-bet)'; if (type === 'def' && a === 'call') return 'payer'; return ACT_FR[a] || a; }
  function compare(profileId, h, pf) {
    if (!profileId || !h.hand || !pf.pos) return null;
    var s = null, mine = pf.act;
    if (pf.ctx === 'unopened' && pf.pos !== 'BB') s = { type: 'open', pos: pf.pos, bb: pf.bbStack };
    else if (pf.ctx === 'vsOpen' && pf.openerPos && pf.bbStack > 20 && pf.openerPos !== 'SB' && pf.openerPos !== 'BB' && !((pf.pos === 'BB' || pf.pos === 'SB') && pf.bbStack < 40)) s = { type: 'def', pos: pf.pos, opener: pf.openerPos, bb: pf.bbStack };
    if (!s) return null;
    var want; try { want = PA.actionFor(profileId, s, h.hand); } catch (e) { return null; }
    if (!want) return null;
    var norm = function (x) { return x === 'fourbet' ? 'raise' : x; };
    var w = norm(want), m = mine === 'allin' && w === 'raise' && s.type === 'open' && pf.bbStack <= 20 ? 'raise' : mine;
    if (s.type === 'open' && (w === 'allin') && mine === 'raise' && pf.bbStack <= 12) m = 'raise';
    var enter = function (x) { return x !== 'fold' && x !== 'check' && x !== 'walk'; };
    var verdict = 'ok';
    if (w === m || (w === 'raise' && m === 'allin' && s.type === 'def')) verdict = 'ok';
    else if (!enter(w) && enter(m)) verdict = 'loose';
    else if (enter(w) && !enter(m)) verdict = 'tight';
    else verdict = 'other';
    return { s: s, want: want, mine: mine, verdict: verdict };
  }

  /* ---------- Le flop en tête à tête (pour le solveur) ---------- */
  function flopInfo(h) {
    if (!h.board || h.board.length < 3 || !h.cards) return null;
    var hero = h.hero, folded = {}, raises = [], cur = {}, potPre = 0, k;
    h.acts.forEach(function (a) { if (a.s === 'pre') { if (a.a === 'fold') folded[a.p] = 1; if (a.a === 'raise' && !a.blind) raises.push(a.p); } });
    var live = h.seats.map(function (x) { return x.name; }).filter(function (n) { return !folded[n]; });
    if (live.length !== 2 || live.indexOf(hero) < 0 || !raises.length || raises.length > 2) return null;
    var vil = live[0] === hero ? live[1] : live[0];
    // le pot au flop : antes + mises préflop
    for (k in h.invest) potPre += h.invest[k];
    h.acts.forEach(function (a) {
      if (a.s !== 'pre') return;
      var prev = cur[a.p] || 0, add = 0;
      if (a.blind) add = a.to; else if (a.a === 'call' || a.a === 'bet') add = a.amt; else if (a.a === 'raise') add = (a.to || 0) - prev;
      if (add > 0) { cur[a.p] = prev + add; potPre += add; }
    });
    var st = {}; h.seats.forEach(function (x) { st[x.name] = x.stack; });
    var eff = Math.min(st[hero], st[vil]) / h.bb, pot = potPre, seq = [], fc = {};
    h.acts.forEach(function (a) {
      if (a.s !== 'flop' || (a.p !== hero && a.p !== vil)) return;
      var who = a.p === hero ? 'h' : 'v', prev = fc[a.p] || 0, tok;
      if (a.a === 'check') tok = 'x';
      else if (a.a === 'fold') tok = 'f';
      else if (a.a === 'call') { tok = a.allin ? 'c' : 'c'; fc[a.p] = prev + a.amt; pot += a.amt; }
      else if (a.a === 'bet') { tok = (a.allin ? 'A' : 'b') + Math.round(a.amt / pot * 100); fc[a.p] = prev + a.amt; pot += a.amt; }
      else if (a.a === 'raise') { var add = (a.to || 0) - prev; tok = (a.allin ? 'A' : 'r') + Math.round((a.to || 0) / h.bb * 10) / 10; fc[a.p] = prev + add; pot += add; }
      if (tok) seq.push(who + tok);
    });
    if (!seq.length) return null;
    return { b: h.board.slice(0, 3).join(''), c: h.cards.replace(' ', ''), t: raises.length === 1 ? 'srp' : '3bp', ag: raises[raises.length - 1] === hero ? 'h' : 'v',
      op: h.pos[raises[0]], hp: h.pos[hero], vp: h.pos[vil], eff: Math.round(eff * 10) / 10, pot: Math.round(potPre / h.bb * 10) / 10, s: seq };
  }

  /* ---------- Agressivité, tapis « corrigés de la chance », adversaires ---------- */
  function heroAgg(h) {
    var b = 0, c = 0; h.acts.forEach(function (a) { if (a.p !== h.hero || a.s === 'pre' || a.blind) return; if (a.a === 'bet' || a.a === 'raise') b++; else if (a.a === 'call') c++; });
    return b || c ? [b, c] : null;
  }
  var CARD_R = '23456789TJQKA', CARD_S = 'shdc';
  function cid(c) { return CARD_R.indexOf(c[0]) * 4 + CARD_S.indexOf(c[1]); }
  function equity(hero, vil, board) { // part du pot de hero, cartes exactes (Monte-Carlo avant le flop)
    var R = window.PA_RIVER; if (!R) return null;
    var used = {}, dead = hero.concat(vil, board); dead.forEach(function (c) { used[c] = 1; });
    var deck = []; for (var i = 0; i < 52; i++) if (!used[i]) deck.push(i);
    var need = 5 - board.length, w = 0, n = 0;
    function score(bd) { var a = R.eval7(hero.concat(bd)), b = R.eval7(vil.concat(bd)); n++; w += a > b ? 1 : a === b ? 0.5 : 0; }
    if (need === 0) score(board);
    else if (need <= 2) { for (var x = 0; x < deck.length; x++) { if (need === 1) score(board.concat([deck[x]])); else for (var y = x + 1; y < deck.length; y++) score(board.concat([deck[x], deck[y]])); } }
    else { var seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
      for (var t = 0; t < 4000; t++) { var d = deck.slice(), bd = board.slice(); for (var k = 0; k < need; k++) { var j = Math.floor(rnd() * d.length); bd.push(d[j]); d.splice(j, 1); } score(bd); } }
    return n ? w / n : null;
  }
  function allinEV(h) {
    if (!h.sd || !h.cards) return null;
    var folded = {}; h.acts.forEach(function (a) { if (a.a === 'fold') folded[a.p] = 1; });
    var live = h.seats.map(function (x) { return x.name; }).filter(function (n) { return !folded[n] && (h.total[n] || 0) > 0; });
    if (live.length !== 2 || live.indexOf(h.hero) < 0) return null;
    var vil = live[0] === h.hero ? live[1] : live[0]; if (!h.shown[vil]) return null;
    var ai = -1; h.acts.forEach(function (a, i) { if (a.allin) ai = i; }); if (ai < 0) return null;
    var st = h.acts[ai].s, last = ai; for (var i = ai + 1; i < h.acts.length; i++) if (h.acts[i].s === st) last = i;
    var nb = st === 'pre' ? 0 : st === 'flop' ? 3 : st === 'turn' ? 4 : 5; if (nb === 5) return null;
    var eq = equity(h.cards.split(' ').map(cid), h.shown[vil].split(' ').map(cid), h.board.slice(0, nb).map(cid)); if (eq === null) return null;
    var th = h.total[h.hero] || 0, tv = h.total[vil] || 0, m = Math.min(th, tv), dead = 0;
    Object.keys(h.total).forEach(function (n) { if (n !== h.hero && n !== vil) dead += h.total[n]; });
    var evNet = eq * (2 * m + dead) - m;
    return { ev: Math.round(evNet / h.bb * 10) / 10, eq: Math.round(eq * 100) };
  }
  function oppStats(h, db) {
    var O = db.opp = db.opp || {}, raised = {}, vol = {};
    h.acts.forEach(function (a) { if (a.s !== 'pre' || a.blind) return; if (a.a === 'raise') raised[a.p] = 1; if (a.a === 'call' || a.a === 'raise' || a.a === 'bet') vol[a.p] = 1; });
    h.seats.forEach(function (x) {
      if (x.name === h.hero) return;
      var o = O[x.name] || (O[x.name] = { n: 0, v: 0, r: 0, last: '' });
      o.n++; if (vol[x.name]) o.v++; if (raised[x.name]) o.r++; if (h.date > o.last) o.last = h.date;
    });
  }

  /* ---------- Stockage (compact) ---------- */

  /* ---------- Mains jouées dans l'appli (tables d'entraînement) ----------
     La partie envoie chaque main jouée sous une forme simple ; on la met au format d'une main importée,
     pour qu'elle compte dans les statistiques, les fuites, la progression et la revue (marquée « appli »). */
  function appHand(o) {
    var h = { id: o.id, date: o.date, game: 'Entraînement', tour: o.tour, tid: o.tid, cash: false, buyin: 0, bounty: !!o.bounty, level: o.level, ante: o.ante || 0, sb: o.sb, bb: o.bb,
      seats: o.seats, acts: o.acts, board: o.board || [], won: {}, shown: o.shown || {}, invest: o.invest || {}, hero: o.hero, cards: o.c1 + ' ' + o.c2, hand: handCode(o.c1, o.c2), btn: o.btn, sd: !!o.sd, max: o.max };
    computeInvest(h);
    var pm = positions(h.seats.map(function (s) { return s.seat; }).sort(function (x, y) { return x - y; }), h.btn);
    h.pos = {}; h.seats.forEach(function (s) { h.pos[s.name] = pm[s.seat]; }); h.n = h.seats.length;
    h.seats.forEach(function (s) { var end = o.end[s.name]; if (end === undefined) return; var w = end - s.stack + (h.total[s.name] || 0); if (w > 0.5) h.won[s.name] = w; });
    var r = compact(h); r.src = 'app'; return r;
  }
  function addAppHands(list) {
    if (!list || !list.length) return 0;
    var db = loadDB(), have = {}; db.hands.forEach(function (x) { have[x.id] = 1; }); var n = 0;
    list.forEach(function (o) { if (have[o.id]) return; try { db.hands.push(appHand(o)); n++; } catch (e) {} });
    if (n) { db.hands.sort(function (p, q) { return p.d < q.d ? -1 : (p.d > q.d ? 1 : 0); }); saveDB(db); }
    return n;
  }
  function key() { var p = PA.player(); return 'pa2hh_' + (p ? p.id : 'x'); }
  function loadDB() { var S = window.PA_STORE; if (S) { var v = S.get(key()); return v || { hands: [], hero: null }; } try { return JSON.parse(localStorage.getItem(key()) || 'null') || { hands: [], hero: null }; } catch (e) { return { hands: [], hero: null }; } }
  function saveDB(db) {
    if (window.PA_STORE) return window.PA_STORE.set(key(), db);
    try { localStorage.setItem(key(), JSON.stringify(db)); return true; }
    catch (e) { // trop gros : on garde les plus récentes
      db.hands = db.hands.slice(-Math.floor(db.hands.length * 0.7));
      try { localStorage.setItem(key(), JSON.stringify(db)); } catch (e2) {}
      return false;
    }
  }
  function compact(h) {
    var pf = preflopInfo(h), hero = h.hero;
    var net = ((h.won[hero] || 0) - (h.total[hero] || 0)) / h.bb;
    var r = {
      id: h.id, d: h.date, t: h.tour, ti: h.tid || null, bi: h.buyin || 0, ko: h.bounty ? 1 : 0, lv: h.level || 0, bb: h.bb, n: h.n,
      h: h.hand, c: h.cards, p: pf.pos, st: Math.round(pf.bbStack * 10) / 10, cx: pf.ctx, a: pf.act, op: pf.openerPos,
      v: pf.vpip ? 1 : 0, r: pf.pfr ? 1 : 0, b3: pf.threeBet ? 1 : 0, f3: pf.faced3b ? 1 : 0, f3a: pf.vs3bAct,
      sd: h.sd && h.shown[hero] ? 1 : 0, sw: h.sd && h.won[hero] ? 1 : 0, sf: h.acts.some(function (a) { return a.p === hero && a.s === 'flop'; }) ? 1 : 0,
      net: Math.round(net * 10) / 10
    };
    // on garde le déroulé des coups importants (pot ≥ 10 BB engagés) pour la revue
    var fl = null; try { fl = flopInfo(h); } catch (e) {}
    if (fl) r.fl = fl;
    if (window.PA_BILAN) { try { var yb = window.PA_BILAN.tags(h); if (yb) r.yb = yb; } catch (e) {} }
    var ag = heroAgg(h); if (ag) r.ag = ag;
    var ev = null; try { ev = allinEV(h); } catch (e) {} if (ev) { r.ev = ev.ev; r.eq = ev.eq; }
    try { r.mv = moves(h); } catch (e) { r.mv = {}; }
    r.x2 = 1;
    var big = (h.total[hero] || 0) / h.bb >= 10 || Math.abs(net) >= 10;
    if (big) r.log = logOf(h);
    return r;
  }
  function logOf(h) {
    var out = [], street = '', nr = 0;
    var names = {}; Object.keys(h.pos).forEach(function (n) { names[n] = n === h.hero ? 'Toi' : h.pos[n]; });
    h.acts.forEach(function (a) {
      if (a.blind) return;
      if (a.s !== street) { street = a.s; if (street !== 'pre') { var nb = street === 'flop' ? 3 : (street === 'turn' ? 4 : 5); out.push('#' + street + ' ' + h.board.slice(0, nb).join(' ')); } }
      var verb = { fold: 'se couche', check: 'checke', call: 'paie', bet: 'mise', raise: 'relance à' }[a.a] || a.a;
      if (a.a === 'raise' && a.s === 'pre' && nr === 0) verb = 'ouvre à';
      if (a.a === 'raise' && a.s === 'pre') nr++;
      var txt = names[a.p] + ' ' + verb;
      var amt = a.a === 'raise' ? (a.to || a.amt) : (a.a === 'call' || a.a === 'bet' ? a.amt : 0);
      if (amt) txt += ' ' + String(Math.round(amt / h.bb * 10) / 10).replace('.', ',') + ' BB';
      if (a.allin) txt += ' (tapis)';
      out.push(txt);
    });
    Object.keys(h.shown).forEach(function (n) { if (n !== h.hero) out.push((names[n] || n) + ' montre ' + h.shown[n]); });
    return out;
  }
  function importTexts(texts, src) {
    var db = loadDB(), have = {}, added = 0, read = 0, heroes = {};
    var byId = {}; db.hands.forEach(function (x) { have[x.id] = true; byId[x.id] = x; });
    db.sum = db.sum || {};
    texts.forEach(function (t) {
      var sm = parseSummary(t); if (sm) { db.sum[sm.id] = sm; return; }
      parseFile(t).forEach(function (h) {
        read++; if (src !== 'etude') heroes[h.hero] = (heroes[h.hero] || 0) + 1;
        if (have[h.id]) {
          var old = byId[h.id];
          if (old && old.src !== 'club' && !old.mv) { try { old.mv = moves(h); } catch (e) { old.mv = {}; } }
          if (old && old.src !== 'club' && !old.yb && window.PA_BILAN) { try { var yb2 = window.PA_BILAN.tags(h); if (yb2) old.yb = yb2; } catch (e) {} }
          if (old && old.src !== 'club' && !old.x2) {
            var f2 = null; try { f2 = flopInfo(h); } catch (e) {} if (f2 && !old.fl) old.fl = f2;
            var ag2 = heroAgg(h); if (ag2) old.ag = ag2;
            var ev2 = null; try { ev2 = allinEV(h); } catch (e) {} if (ev2) { old.ev = ev2.ev; old.eq = ev2.eq; }
            old.x2 = 1; try { oppStats(h, db); } catch (e) {}
          }
          return;
        }
        have[h.id] = true;
        var cx = compact(h); if (src === 'etude') cx.etu = 1; db.hands.push(cx); added++; if (src !== 'etude') { try { oppStats(h, db); } catch (e) {} }
      });
    });
    var best = null; Object.keys(heroes).forEach(function (k) { if (!best || heroes[k] > heroes[best]) best = k; });
    if (best) db.hero = best;
    db.hands.sort(function (a, b) { return a.d < b.d ? -1 : (a.d > b.d ? 1 : 0); });
    // journal des récupérations (gardé avec les mains, donc aussi reçu par le téléphone via la synchronisation)
    if (added) { db.imp = [{ at: Date.now(), added: added, read: read, src: src || 'fichier', dev: pcApp() ? 'PC' : window.PAAndroid ? 'téléphone' : 'navigateur', total: db.hands.length }].concat(db.imp || []).slice(0, 30); }
    var ok = saveDB(db);
    return { read: read, added: added, total: db.hands.length, hero: db.hero, full: !ok };
  }

  /* ---------- Dernières récupérations ---------- */
  function dtf(t) { var d = new Date(t); return d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
  function ago(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'à l’instant' : m < 60 ? 'il y a ' + m + ' min' : m < 1440 ? 'il y a ' + Math.round(m / 60) + ' h' : 'il y a ' + Math.round(m / 1440) + ' j'; }
  function lastHandDate(db) { var W = db.hands.filter(function (x) { return x.src !== 'club' && x.src !== 'app'; }); var d = W.length ? W[W.length - 1].d : null; return d ? new Date(d.replace(' ', 'T').slice(0, 19)) : null; }
  function importInfo(db) {
    var ui = U(), I = db.imp || [], L = I[0], chk = null; try { chk = JSON.parse(localStorage.getItem('pa2impchk') || 'null'); } catch (e) {}
    var lh = lastHandDate(db), srcTxt = function (x) { return (x.src === 'winamax' ? 'Winamax, automatique' : 'fichiers importés') + ' · sur le ' + (x.dev || 'PC'); };
    var h = '<div class="card stack imp-card"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><b>📥 Dernière récupération</b>' + (L ? '<span class="imp-ago">' + ago(L.at) + '</span>' : '') + '</div>';
    if (L) h += '<div class="imp-main"><b>+' + L.added + '</b><span>main' + (L.added > 1 ? 's' : '') + ' le ' + dtf(L.at) + '</span></div><div class="small muted">' + srcTxt(L) + '</div>';
    else h += '<div class="small muted">Pas encore de récupération enregistrée depuis cette mise à jour : la prochaine s’affichera ici.</div>';
    h += '<div class="imp-grid"><div><span>Mains en tout</span><b>' + db.hands.filter(function (x) { return x.src !== 'club' && x.src !== 'app'; }).length + '</b></div><div><span>Dernière main jouée</span><b>' + (lh && !isNaN(lh) ? lh.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + lh.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—') + '</b></div>' +
      (chk ? '<div><span>Dernière vérification</span><b>' + ago(chk.at) + '</b></div>' : '') + '</div>';
    if (I.length > 1) h += '<details><summary class="small" style="cursor:pointer">Historique des récupérations (' + I.length + ')</summary><table class="tbl" style="font-size:.9em;margin-top:6px"><tr><th>Quand</th><th>Mains</th><th>Source</th></tr>' + I.slice(0, 15).map(function (x) { return '<tr><td>' + dtf(x.at) + '</td><td>+' + x.added + '</td><td class="small">' + srcTxt(x) + '</td></tr>'; }).join('') + '</table></details>';
    if (!pcApp() && window.PAAndroid) h += '<div class="small muted">Sur le téléphone, les mains arrivent du PC par la synchronisation (Moi › Sauvegarde).</div>';
    return h + '</div>';
  }

  /* ---------- Statistiques ---------- */
  function pctOf(a, b) { return b ? Math.round(a / b * 1000) / 10 : null; }
  function stats(hands, profileId) {
    var S = { mv: { n: 0, sqO: 0, sq: 0, xrO: 0, xr: 0, dcO: 0, dc: 0, prO: 0, pr: 0, flO: 0, fl: 0, pos: {} }, agB: 0, agC: 0, evN: 0, evAdj: 0, curve: [], n: hands.length, v: 0, r: 0, b3o: 0, b3: 0, f3o: 0, f3f: 0, net: 0, sf: 0, sd: 0, sw: 0, stealO: 0, steal: 0, bbDefO: 0, bbDef: 0, limp: 0, byPos: {}, dev: [], tours: {} };
    hands.forEach(function (x) {
      if (x.ag) { S.agB += x.ag[0]; S.agC += x.ag[1]; }
      if (x.mv) {
        var M = S.mv, mv = x.mv; M.n++;
        ['sqO', 'sq', 'xrO', 'xr', 'dcO', 'dc', 'prO', 'pr', 'flO', 'fl'].forEach(function (k) { if (mv[k]) M[k]++; });
        if (mv.vo) { var Q = M.pos[x.p] || (M.pos[x.p] = { o: 0, b3: 0, cc: 0 }); Q.o++; if (mv.b3) Q.b3++; if (mv.cc) Q.cc++; }
      }
      if (x.ev !== undefined) { S.evN++; S.evAdj += x.ev - x.net; }
      S.curve.push([x.net, x.ev !== undefined ? x.ev : x.net]);
      S.v += x.v; S.r += x.r; S.net += x.net; S.sf += x.sf; S.sd += x.sd; S.sw += x.sw; if (x.src === 'club') S.club = (S.club || 0) + 1;
      if (x.cx === 'vsOpen') { S.b3o++; S.b3 += x.b3; }
      if (x.f3) { S.f3o++; if (x.f3a === 'fold') S.f3f++; }
      if (x.cx === 'unopened' && (x.p === 'CO' || x.p === 'BTN' || x.p === 'SB')) { S.stealO++; if (x.a === 'raise' || x.a === 'allin') S.steal++; }
      if (x.p === 'BB' && x.cx === 'vsOpen' && (x.op === 'CO' || x.op === 'BTN' || x.op === 'SB')) { S.bbDefO++; if (x.a !== 'fold') S.bbDef++; }
      if (x.a === 'limp') S.limp++;
      var P = S.byPos[x.p] || (S.byPos[x.p] = { n: 0, v: 0, r: 0, net: 0, ok: 0, tight: 0, loose: 0, cmp: 0 });
      P.n++; P.v += x.v; P.r += x.r; P.net += x.net;
      var c = compare(profileId, { hand: x.h }, { pos: x.p, ctx: x.cx, act: x.a, openerPos: x.op, bbStack: x.st });
      if (c) { P.cmp++; P[c.verdict === 'other' ? 'ok' : c.verdict]++; if (c.verdict === 'tight' || c.verdict === 'loose') S.dev.push({ x: x, c: c }); }
      var tk = x.ti || x.t, T = S.tours[tk] || (S.tours[tk] = { n: 0, net: 0, d: x.d, bi: x.bi, name: x.t, ti: x.ti, etu: x.etu });
      T.n++; T.net += x.net;
    });
    return S;
  }
  function leaks(S) {
    var L = [], groups = {};
    S.dev.forEach(function (d) {
      var k = d.c.verdict + '|' + d.c.s.type + '|' + d.x.p + (d.c.s.type === 'def' ? '|' + d.x.op : '');
      (groups[k] || (groups[k] = [])).push(d);
    });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k], p = k.split('|'), pos = p[2];
      var tot = (S.byPos[pos] || {}).cmp || 1;
      var where = p[1] === 'open' ? 'en ouverture depuis ' + PA.POS_LABEL[pos] : 'en défense ' + PA.POS_LABEL[pos] + ' contre une ouverture ' + PA.POS_LABEL[p[3]];
      var txt = p[0] === 'tight' ? 'Tu te couches trop ' + where : 'Tu joues trop de mains ' + where;
      L.push({ k: k, verdict: p[0], n: g.length, rate: g.length / tot, txt: txt, ex: g.slice(-4).map(function (d) { return d.x.h; }) });
    });
    L.sort(function (a, b) { return b.n - a.n; });
    return L;
  }


  /* ---------- Import automatique (appli PC) ---------- */
  var SY = { avail: null, busy: false, last: 0, info: null, msg: null };
  function pcApp() { return location.hostname === '127.0.0.1' && (location.port === '47816' || location.port === '47826'); }
  function autoSync(force) {
    if (!pcApp() || SY.busy || !window.PA.player()) return;
    if (window.PA_STORE && !window.PA_STORE.ready()) { window.PA_STORE.whenReady(function () { autoSync(force); }); return; }
    if (!force && Date.now() - SY.last < 60000) return;
    SY.busy = true; SY.last = Date.now();
    fetch('/api/winamax', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (L) {
      SY.avail = L.found; SY.info = L;
      if (!L.found) { SY.busy = false; return; }
      var db = loadDB(), seen = db.flv === 4 ? (db.files || {}) : {}, todo = L.files.filter(function (f) { return seen[f.p] !== f.s + '-' + f.m; });
      try { localStorage.setItem('pa2impchk', JSON.stringify({ at: Date.now(), dev: 'PC' })); } catch (e0) {}
      if (!todo.length) { SY.busy = false; SY.msg = force ? 'Tout est à jour : aucune nouvelle main Winamax.' : SY.msg; if (force) U().render(); return; }
      var texts = [], i = 0;
      (function next() {
        if (i >= todo.length) {
          var res = importTexts(texts, 'winamax'), db2 = loadDB(); db2.files = db2.files || {};
          todo.forEach(function (f) { db2.files[f.p] = f.s + '-' + f.m; }); db2.flv = 4; saveDB(db2);
          SY.busy = false; SY.msg = res.added ? res.added + ' nouvelles mains Winamax importées automatiquement.' : 'Tout est à jour : aucune nouvelle main Winamax.';
          if (/^#analyser/.test(location.hash)) U().render();
          return;
        }
        var f = todo[i++];
        fetch('/api/winamax/file?p=' + encodeURIComponent(f.p), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { if (t) texts.push(t); next(); }).catch(next);
      })();
    }).catch(function () { SY.busy = false; SY.avail = false; });
  }
  function syncPanel() {
    if (!pcApp()) return '';
    var I = SY.info, st = SY.avail === null ? 'Recherche du dossier Winamax…' : (SY.avail ? 'Dossier Winamax trouvé' + (I && I.accounts.length ? ' (compte ' + I.accounts.map(U().esc).join(', ') + ')' : '') + ' : tes nouvelles mains sont importées toutes seules à chaque ouverture de l’appli.' : 'Je ne trouve pas Winamax sur ce PC. Si tu l’installes, ses mains seront importées toutes seules.');
    return '<div class="card stack"><b>Import automatique</b><div class="small">' + st + '</div>' + (SY.msg ? '<div class="small muted">' + U().esc(SY.msg) + '</div>' : '') + (SY.avail ? '<button class="btn" data-hact="syncNow">' + (SY.busy ? 'Synchronisation…' : 'Synchroniser maintenant') + '</button>' : '') + '</div>';
  }
  setTimeout(function () { autoSync(true); }, 1500);
  window.addEventListener('hashchange', function () { if (/^#analyser/.test(location.hash)) autoSync(false); });
  /* ---------- Écran Analyser ---------- */
  var AV = { tab: 'resume', per: 'cur', busy: false, msg: null, open: null, armClear: false };
  var TARGET = { nit: [10, 13, 8, 11], tag: [16, 20, 13, 17], equilibre: [20, 24, 16, 20], lag: [26, 32, 21, 27], perso: [16, 20, 13, 17] };
  var SUITS = { s: ['♠', 0], h: ['♥', 1], d: ['♦', 1], c: ['♣', 0] };
  function U() { return window.PA_UI; }
  function cardsTxt(c) { if (!c) return ''; return c.split(' ').map(function (x) { var su = SUITS[x[1]] || ['?', 0]; return (x[0] === 'T' ? '10' : x[0]) + '<span style="color:' + (su[1] ? '#ff5a5a' : '#fff') + '">' + su[0] + '</span>'; }).join(' '); }
  function boardTxt(line) { return line.replace(/\b([2-9TJQKA][shdc])\b/g, function (m) { return cardsTxt(m); }); }
  /* ---------- Mois par mois : le mois choisi filtre toutes les statistiques (rien n'est effacé) ---------- */
  function ymNow() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function ymPrev(ym) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1; if (m < 1) { m = 12; y--; } return y + '-' + ('0' + m).slice(-2); }
  function ymLabel(ym, cap) { var t = MOIS[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4); return cap ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function deM(ym) { return /^[aeiouéèêâ]/.test(MOIS[+ym.slice(5, 7) - 1]) ? 'd’' + ymLabel(ym) : 'de ' + ymLabel(ym); }
  function perYM() { return AV.per === 'cur' ? ymNow() : AV.per === 'prev' ? ymPrev(ymNow()) : (/^\d{4}-\d{2}$/.test(AV.per) ? AV.per : null); }
  function srcHands(db) { var src = AV.src || 'all'; return db.hands.filter(function (x) { return src === 'all' || (src === 'club' ? x.src === 'club' : src === 'app' ? x.src === 'app' : src === 'etu' ? !!x.etu : (x.src !== 'club' && x.src !== 'app' && !x.etu)); }); }
  function inMonth(H, ym) { return H.filter(function (x) { return (x.d || '').slice(0, 7) === ym; }); }
  function monthsOf(H) { var o = {}; H.forEach(function (x) { var m = (x.d || '').slice(0, 7); if (/^\d{4}-\d{2}$/.test(m)) o[m] = 1; }); return Object.keys(o).sort().reverse(); }
  function filtered(db) {
    var H = srcHands(db), ym = perYM();
    return ym ? inMonth(H, ym) : H;
  }
  function confOf(S) { var c = 0, o = 0; Object.keys(S.byPos).forEach(function (p) { c += S.byPos[p].cmp; o += S.byPos[p].ok; }); return c ? o / c * 100 : null; }
  function itmOf(S, sum) { var n = 0, w = 0; Object.keys(S.tours).forEach(function (k) { var t = S.tours[k], sm = t.ti && sum[t.ti]; if (sm && sm.place) { n++; if (sm.won > 0) w++; } }); return { n: n, w: w }; }
  function monthNums(H, prof, sum) {
    var S = stats(H, prof), it = itmOf(S, sum || {});
    return { S: S, n: H.length, t: Object.keys(S.tours).length, vpip: H.length ? S.v / H.length * 100 : null, pfr: H.length ? S.r / H.length * 100 : null, b3: S.b3o ? S.b3 / S.b3o * 100 : null, conf: confOf(S), bb100: H.length ? S.net / H.length * 100 : null, itm: it };
  }
  // Bilan du mois : le mois choisi comparé au mois d'avant
  function bilanCard(db, ym, prof) {
    var ui = U(), all = srcHands(db), sum = db.sum || {}, A = inMonth(all, ym), B = inMonth(all, ymPrev(ym));
    if (!A.length) return ui.yo('Pas encore de mains en ' + ymLabel(ym) + '. ' + (B.length ? 'Choisis « Mois dernier » pour voir ' + ymLabel(ymPrev(ym)) + '.' : 'Choisis « Tout » pour voir toutes tes mains.'));
    var a = monthNums(A, prof, sum), b = B.length ? monthNums(B, prof, sum) : null, tg = TARGET[prof] || TARGET.tag;
    function f1(v) { return v === null ? '–' : (Math.round(v * 10) / 10).toString().replace('.', ','); }
    function arrow(va, vb, good) { // good : 1 plus haut = mieux, -1 plus bas = mieux, 0 neutre, 'vpip' : vers la cible
      if (va === null || vb === null) return '';
      var d = va - vb; if (Math.abs(d) < 0.5) return ' <span class="small muted">=</span>';
      var better = good === 'vpip' ? (Math.abs(va - (tg[0] + tg[1]) / 2) < Math.abs(vb - (tg[0] + tg[1]) / 2)) : good === 1 ? d > 0 : good === -1 ? d < 0 : null;
      var col = better === null ? '#a9a9b3' : better ? '#4fe08f' : '#ff8080';
      return ' <span class="small" style="color:' + col + '">' + (d > 0 ? '▲ +' : '▼ ') + f1(d) + '</span>';
    }
    var R = [['Mains', a.n, b && b.n, 0, ''], ['Tournois', a.t, b && b.t, 0, ''], ['VPIP', a.vpip, b && b.vpip, 'vpip', ' %'], ['PFR', a.pfr, b && b.pfr, 0, ' %'], ['3-bet', a.b3, b && b.b3, 0, ' %'], ['Conforme à ta range', a.conf, b && b.conf, 1, ' %'], ['BB/100', a.bb100, b && b.bb100, 1, '']];
    var rows = R.map(function (r) { return '<tr><td>' + r[0] + '</td><td><b>' + (r[1] === null ? '–' : (r[4] ? f1(r[1]) : (r[0] === 'BB/100' && r[1] > 0 ? '+' : '') + f1(r[1])) + r[4]) + '</b>' + (b ? arrow(r[1], r[2], r[3]) : '') + '</td><td class="muted">' + (b && r[2] !== null && r[2] !== undefined ? f1(r[2]) + r[4] : '–') + '</td></tr>'; }).join('');
    if (a.itm.n) rows += '<tr><td>Places payées</td><td><b>' + a.itm.w + ' / ' + a.itm.n + '</b></td><td class="muted">' + (b && b.itm.n ? b.itm.w + ' / ' + b.itm.n : '–') + '</td></tr>';
    var La = leaks(a.S).filter(function (l) { return l.n >= 2; }).slice(0, 3), Lb = b ? leaks(b.S) : [];
    var lk = La.length ? '<div class="stack" style="gap:4px"><b>Tes 3 fuites du mois</b>' + La.map(function (l) {
      var o = Lb.filter(function (x) { return x.k === l.k; })[0], tag;
      if (!b) tag = ''; else if (!o) tag = '<span class="chip" style="border-color:#ff8080;color:#ff8080">nouvelle</span>';
      else tag = l.rate > o.rate * 1.15 ? '<span class="chip" style="border-color:#ff8080;color:#ff8080">en hausse</span>' : l.rate < o.rate * 0.85 ? '<span class="chip" style="border-color:#4fe08f;color:#4fe08f">en baisse</span>' : '<span class="chip">stable</span>';
      return '<div class="small">' + ui.esc(l.txt) + ' (' + l.n + ' fois) ' + tag + '</div>';
    }).join('') + '</div>' : '<div class="small muted">Pas de fuite qui revient ce mois-ci.</div>';
    var msg = 'Ton bilan ' + deM(ym) + ' : ' + a.n + ' mains, ' + a.t + ' tournoi' + (a.t > 1 ? 's' : '') + '.';
    if (b && a.conf !== null && b.conf !== null) { var d = Math.round(a.conf - b.conf); msg += ' Décisions conformes à ta range : ' + Math.round(a.conf) + ' % (' + (d >= 0 ? '+' : '') + d + ' point' + (Math.abs(d) > 1 ? 's' : '') + ' par rapport à ' + MOIS[+ymPrev(ym).slice(5, 7) - 1] + ').' + (d >= 3 ? ' Tu progresses.' : d <= -3 ? ' Quelque chose a glissé : regarde tes fuites.' : ''); }
    if (a.n < 200) msg += ' Moins de 200 mains : les chiffres bougent encore beaucoup.';
    return ui.yo(msg) + '<div class="card stack" style="border-color:var(--gold)"><b style="color:var(--gold)">Bilan ' + deM(ym) + '</b><table class="tbl"><tr><th></th><th>' + ymLabel(ym, true) + '</th><th>' + (b ? ymLabel(ymPrev(ym), true) : 'Mois d’avant') + '</th></tr>' + rows + '</table>' + lk +
      '<div class="small muted">Flèches vertes : mieux qu’au mois d’avant (VPIP : plus proche de ton profil). Grises : simple écart. Toutes tes anciennes mains restent gardées : choisis « Tout » pour les voir ensemble.</div></div>';
  }
  // Rappel sur l'accueil, les 10 premiers jours du mois : le bilan du mois passé est prêt
  function homeBilan(p) {
    if (!p || new Date().getDate() > 10) return '';
    var db; try { db = loadDB(); } catch (e) { return ''; }
    var ym = ymPrev(ymNow()); if (p.bilanSeen === ym) return '';
    var n = inMonth(db.hands || [], ym).length; if (n < 30) return '';
    return '<div class="card stack" style="border-color:var(--gold)"><div class="row" style="gap:10px;align-items:center"><span style="font-size:26px">📊</span><div><b>Ton bilan ' + deM(ym) + ' est prêt</b><div class="small muted">' + n + ' mains : tes chiffres comparés au mois d’avant et tes 3 fuites du mois.</div></div></div><div class="row" style="gap:8px"><a class="btn gold" href="#analyser?bilan=' + ym + '">Voir mon bilan</a><button class="btn" data-hact="bilanno" data-v="' + ym + '">Plus tard</button></div></div>';
  }
  function fmtPct(x) { return x === null ? '—' : String(x).replace('.', ',') + ' %'; }
  function fmtBB(x) { var r = Math.round(x * 10) / 10; return (r > 0 ? '+' : '') + String(r).replace('.', ',') + ' BB'; }
  var MIN_OCC = 30;
  function stat(label, val, hint, cls, occ) { var low = occ !== undefined && occ < MIN_OCC; return '<div class="card"' + (low ? ' style="opacity:.45" title="Échantillon trop petit"' : '') + '><div class="muted small">' + label + '</div><div class="disp" style="font-size:34px' + (cls && !low ? ';color:' + cls : '') + '">' + val + '</div>' + (hint ? '<div class="small muted">' + hint + '</div>' : '') + (low ? '<div class="small" style="color:#ffd43b">Échantillon trop petit (' + occ + ' occasion' + (occ > 1 ? 's' : '') + ') : chiffre peu fiable</div>' : '') + '</div>'; }
  function importPanel(first) {
    return '<div class="card stack"><b>' + (first ? 'Importer tes mains Winamax' : 'Ajouter des mains') + '</b>' +
      '<p class="muted small">Choisis le dossier <b>history</b> de Winamax, ou quelques fichiers .txt. Sur PC, il se trouve en général dans <span style="overflow-wrap:anywhere">C:\\Users\\<i>toi</i>\\AppData\\Roaming\\winamax\\documents\\accounts\\<i>ton pseudo</i>\\history</span>. Les mains déjà importées ne sont pas comptées deux fois.</p>' +
      '<div class="row" style="flex-wrap:wrap">' +
      '<label class="btn gold" style="cursor:pointer">Choisir le dossier<input type="file" id="hhDir" webkitdirectory directory multiple style="display:none"></label>' +
      '<label class="btn" style="cursor:pointer">Choisir des fichiers<input type="file" id="hhFiles" accept=".txt,text/plain" multiple style="display:none"></label></div>' +
      (AV.busy ? '<div class="muted">Lecture en cours…</div>' : '') + (AV.msg ? '<div>' + AV.msg + '</div>' : '') + '</div>';
  }
  /* ---------- Après le flop : tes décisions face au solveur ---------- */
  function postflopTab(H) {
    var ui = U(), SV = window.PA_SOLVER, list = H.filter(function (x) { return x.fl; });
    var miss = SV ? SV.missCount() : 0;
    var head = '<div class="card stack"><b>Tes décisions au flop face au solveur</b><div class="small muted">Pour chaque coup en tête à tête, je retrouve le coup calculé le plus proche (positions, tapis) et le flop le plus proche de la bibliothèque, puis je compare ta décision à celle du solveur avec ta main, ou avec ta famille de mains si le flop n’est pas exactement le même.</div></div>';
    var withFl = H.filter(function (x) { return x.src !== 'club'; }).length;
    if (!list.length) return head + ui.yo(withFl ? 'Tes mains ont été importées avant cette version : je n’ai pas leur déroulé au flop. ' + (window.PA_SYNC && window.PA_SYNC.isPC ? 'Sur PC, elles vont être relues automatiquement au prochain passage dans Analyser.' : 'Réimporte tes fichiers Winamax (onglet Importer) : les mains déjà présentes seront complétées.') : 'Importe des mains Winamax pour voir tes décisions au flop comparées au solveur.');
    if (!SV) return head;
    var key = list.length + '|' + list[list.length - 1].id;
    if (!AV.pf || AV.pf.key !== key) { var R = SV.review(list, function () { ui.render(); }); if (!R) return head + '<div class="skel-w" role="status"><p class="muted">Chargement des solutions…</p><div class="skel"></div><div class="skel"></div><div class="skel s2"></div></div>'; if (R.err) return head + ui.yo('Les solutions du solveur ne sont pas incluses dans cette version.'); AV.pf = { key: key, R: R }; }
    var R2 = AV.pf.R, done = R2.filter(function (r) { return !r.skip; }), out = head;
    function pct(a, b) { return b ? Math.round(a / b * 100) + ' %' : '–'; }
    var ok = done.filter(function (r) { return r.v === 'ok'; }).length, mix = done.filter(function (r) { return r.v === 'mix'; }).length;
    out += '<div class="grid2"><div class="card"><div class="muted small">Comme le solveur</div><div class="disp" style="font-size:34px">' + pct(ok, done.length) + '</div><div class="small muted">' + done.length + ' décisions comparées sur ' + list.length + ' coups</div></div><div class="card"><div class="muted small">Jouable · erreur</div><div class="disp" style="font-size:34px">' + pct(mix, done.length) + ' · ' + pct(done.length - ok - mix, done.length) + '</div></div></div>';
    function row(label, rs, famK) {
      if (!rs.length) return '';
      var me = rs.filter(function (r) { return r.hf === famK; }).length, so = 0; rs.forEach(function (r) { so += r.fm[famK]; });
      return '<tr><td>' + label + '</td><td>' + pct(me, rs.length) + '</td><td>' + Math.round(so / rs.length * 100) + ' %</td><td>' + rs.length + '</td></tr>';
    }
    var cb = done.filter(function (r) { return r.kind === 'cbet'; }), fc = done.filter(function (r) { return r.kind === 'facecb'; }), pr = done.filter(function (r) { return r.kind === 'probe'; });
    out += '<div class="card stack"><b>Tableau de bord</b><table class="tbl"><tr><th>Situation</th><th>Toi</th><th>Solveur*</th><th>Coups</th></tr>' +
      row('C-bet (relanceur préflop)', cb, 'bet') + row('Fold face au c-bet', fc, 'f') + row('Payer le c-bet', fc, 'c') + row('Relancer le c-bet (dont check-raise)', fc, 'raise') + row('Miser quand le relanceur checke', pr, 'bet') +
      '</table><div class="small muted">* Le solveur avec les mêmes mains que toi (ou la même famille de mains), dans les mêmes coups.</div></div>';
    var bad = done.filter(function (r) { return r.v !== 'ok'; }).sort(function (a, b) { return (a.v === 'err' ? 0 : 1) - (b.v === 'err' ? 0 : 1) || (a.h.d < b.h.d ? 1 : -1); }).slice(0, 25);
    var FR = { x: 'check', bet: 'mise', f: 'fold', c: 'payer', raise: 'relance' };
    out += '<div class="card stack"><b>Coups à regarder</b>' + (bad.length ? bad.map(function (r) {
      var i = R2.indexOf(r), s1 = Object.keys(r.fm).filter(function (k) { return r.fm[k] >= 0.05; }).sort(function (a, b) { return r.fm[b] - r.fm[a]; }).map(function (k) { return FR[k] + ' ' + Math.round(r.fm[k] * 100) + ' %'; }).join(' · ');
      return '<div style="border-bottom:1px solid var(--line);padding:8px 0" class="stack"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="chip" style="border-color:' + (r.v === 'err' ? '#e03131' : '#ffd43b') + ';color:' + (r.v === 'err' ? '#ff8080' : '#ffd43b') + '">' + (r.v === 'err' ? 'Erreur' : 'Mixte') + '</span>' + SV.cardsTxt(r.h.fl.c) + ' <span class="small muted">sur</span> ' + SV.cardsTxt(r.h.fl.b) + '</div>' +
        '<div class="small">' + ui.esc(r.h.fl.hp) + ' contre ' + ui.esc(r.h.fl.vp) + (r.h.fl.t === '3bp' ? ', pot 3-bet' : '') + ' · ' + r.cat + ' · toi : <b>' + FR[r.hf] + (r.hf === 'bet' || r.hf === 'raise' ? ' ' + SV.shortLabel(r.heroTok) : '') + '</b></div>' +
        '<div class="small">Solveur : ' + s1 + (r.bestBet && r.fm.bet > 0.3 ? ' (taille préférée ' + SV.shortLabel(r.bestBet) + ')' : '') + '</div>' +
        '<div class="small muted">' + (r.how === 'exact' ? 'Même flop, ta main exacte.' : 'Flop proche ' + SV.cardsTxt(r.flop) + ', ta famille de mains.') + (r.exact ? '' : ' Coup approché (positions ou tapis différents).') + '</div>' +
        '<button class="btn" data-hact="pfopen" data-v="' + i + '" style="min-height:38px">Voir dans le solveur</button></div>';
    }).join('') : '<div class="small muted">Aucune décision très éloignée du solveur. Bravo.</div>') + '</div>';
    out += '<a class="btn gold" href="#apresflop?revoir">Rejouer mes coups ratés dans l’exercice' + (miss ? ' (' + miss + ')' : '') + '</a>';
    return out;
  }
  function tabs() {
    var T = [['resume', 'Résumé'], ['positions', 'Par position'], ['progres', 'Progression'], ['gains', 'Gains'], ['fuites', 'Fuites'], ['postflop', 'Après le flop'], ['coups', 'Coups clés'], ['tournois', 'Tournois'], ['club', 'Club'], ['adv', 'Adversaires'], ['import', 'Importer']];
    return '<div class="seg">' + T.map(function (t) { return '<button class="' + (AV.tab === t[0] ? 'on' : '') + '" data-hact="tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (AV.tab === 'import' || AV.tab === 'club' || AV.tab === 'adv' ? '' : (AV.tab === 'progres' ? '' : '<div class="seg">' + [['cur', 'Ce mois-ci'], ['prev', 'Mois dernier'], ['all', 'Tout']].map(function (t) { return '<button class="' + (AV.per === t[0] ? 'on' : '') + '" data-hact="per" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') +
        (AV.months && AV.months.length ? '<select data-hsel="per" aria-label="Choisir un mois" style="background:var(--panel2);color:#fff;border:1px solid ' + (/^\d{4}-\d{2}$/.test(AV.per) ? 'var(--gold)' : 'var(--line)') + ';border-radius:10px;padding:6px 8px;font:inherit"><option value="">Un autre mois…</option>' + AV.months.map(function (m) { return '<option value="' + m + '"' + (AV.per === m ? ' selected' : '') + '>' + ymLabel(m, true) + '</option>'; }).join('') + '</select>' : '') + '</div>') + '<div class="seg">' +
        [['all', 'Tout'], ['etu', 'Étude Viroise'], ['wina', 'Winamax'], ['club', 'Club'], ['app', 'Appli']].map(function (t) { return '<button class="' + ((AV.src || 'all') === t[0] ? 'on' : '') + '" data-hact="src" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>');
  }

  // repères (profil TAG, ranges de l’appli et solveur) et renvois aux chapitres
  var AUPOS = { HJ: 'Au hijack', CO: 'Au cut-off', BTN: 'Au bouton', SB: 'En petite blinde', BB: 'En grosse blinde' };
  var MV_T = { b3: { HJ: [4, 8], CO: [6, 10], BTN: [9, 14], SB: [7, 12], BB: [7, 13] }, cc: { HJ: [0, 4], CO: [3, 9], BTN: [4, 10], SB: [0, 3] } };
  function movesCard(S) {
    var M = S.mv, ui = U();
    if (!M || !M.n) return '<div class="card stack"><b>Squeeze, 3-bet, coups après le flop</b><div class="small muted">Ces statistiques se calculent sur les mains Winamax importées à partir de la version 2.8. Sur PC, l’appli relit tes dossiers toute seule ; sur téléphone, réimporte tes fichiers.</div></div>';
    var com = [], rows = [];
    function line(label, a, b, tgt, ch) { var p = pctOf(a, b); rows.push('<tr><td>' + label + '</td><td style="text-align:right"><b>' + fmtPct(p) + '</b></td><td class="small muted" style="text-align:right">' + b + ' fois</td><td class="small muted">' + tgt + '</td><td class="small"><a href="#lecon-' + ch + '">ch. ' + ch + '</a></td></tr>'); return p; }
    var sq = line('Squeeze', M.sq, M.sqO, 'repère 6-10 %', 40);
    if (M.sqO >= 25 && sq < 3) com.push('Tu ne squeezes presque jamais (' + fmtPct(sq) + ' sur ' + M.sqO + ' occasions) : une ouverture et un call devant toi, c’est 6,5 BB d’argent mort. Relis le chapitre 14.');
    if (M.sqO >= 25 && sq > 16) com.push('Tu squeezes beaucoup (' + fmtPct(sq) + ') : vérifie que tes bluffs sont des As assortis, pas des KJo ou QJo.');
    ['HJ', 'CO', 'BTN', 'SB', 'BB'].forEach(function (pos) {
      var Q = M.pos[pos]; if (!Q || !Q.o) return;
      var t = MV_T.b3[pos], p = line('3-bet ' + PA.POS_LABEL[pos], Q.b3, Q.o, 'repère ' + t[0] + '-' + t[1] + ' %', 39);
      if (Q.o >= 25 && p < t[0] - 3) com.push(AUPOS[pos] + ', tu 3-bet ' + fmtPct(p) + ' face à une ouverture (repère ' + t[0] + '-' + t[1] + ' %) : ajoute des 3-bets light avec les As assortis (chapitre 11).');
      if (MV_T.cc[pos]) {
        var c = MV_T.cc[pos], pc = line('Cold call ' + PA.POS_LABEL[pos], Q.cc, Q.o, 'repère ' + c[0] + '-' + c[1] + ' %', 41);
        if (Q.o >= 20 && pc > c[1] + 5) com.push(pos === 'SB' ? 'En petite blinde, tu paies ' + fmtPct(pc) + ' des ouvertures : c’est 3-bet ou couche (chapitres 11 et 15).' : AUPOS[pos] + ', tu paies ' + fmtPct(pc) + ' des ouvertures : beaucoup de cold calls, souvent dominés ou squeezés (chapitre 15).');
      }
    });
    var xr = line('Check-raise au flop', M.xr, M.xrO, 'repère 12-20 %', 44);
    if (M.xrO >= 20 && xr < 6) com.push('Tu ne check-raises presque jamais (' + fmtPct(xr) + ') : tes brelans et tes gros tirages devraient relancer plus souvent (chapitre 22).');
    if (M.xrO >= 20 && xr > 30) com.push('Tu check-raises beaucoup (' + fmtPct(xr) + ') : garde-le pour les mains fortes et les tirages avec des outs (chapitre 22).');
    var dc = line('C-bet retardé', M.dc, M.dcO, 'repère 55-70 %', 43);
    if (M.dcO >= 15 && dc < 35) com.push('Quand tu as checké le flop et qu’il checke la turn, tu ne mises que ' + fmtPct(dc) + ' : le solveur mise 65 à 75 % du temps (c-bet retardé, chapitre 26).');
    var pr = line('Mise sonde', M.pr, M.prO, 'repère 35-50 %', 43);
    if (M.prO >= 15 && pr < 20) com.push('Quand l’ouvreur checke le flop, tu ne sondes la turn que ' + fmtPct(pr) + ' du temps (repère 35-50 %, chapitre 26).');
    line('Float (mise à la turn après avoir payé)', M.fl, M.flO, 'repère 45-55 %', 43);
    return '<div class="card stack"><b>Squeeze, 3-bet, coups après le flop</b><div class="small muted">Sur ' + M.n + ' mains Winamax. Repères : profil TAG, ranges de l’appli et solveur.</div>' + (com.length ? ui.yo(com.join('<br><br>')) : '') +
      '<div style="overflow-x:auto"><table class="small" style="width:100%;border-collapse:collapse"><tbody>' + rows.join('') + '</tbody></table></div></div>';
  }
  function resume(H, S, prof) {
    var vp = pctOf(S.v, S.n), pr = pctOf(S.r, S.n), tg = TARGET[prof] || TARGET.tag, P = window.PA.PROFILES[prof] || window.PA.PROFILES.tag;
    var bb100 = S.n ? S.net / S.n * 100 : 0;
    var com = [];
    if (S.n < 300) com.push('Avec ' + S.n + ' mains, les chiffres bougent encore beaucoup : il en faut au moins 1 000 pour qu’ils veuillent vraiment dire quelque chose.');
    if (vp !== null && vp < tg[0] - 2) com.push('Tu joues ' + fmtPct(vp) + ' de tes mains, moins que ton profil ' + P.short + ' (' + tg[0] + ' à ' + tg[1] + ' %). Tu laisses passer des mains rentables : regarde l’onglet Fuites.');
    else if (vp !== null && vp > tg[1] + 2) com.push('Tu joues ' + fmtPct(vp) + ' de tes mains, plus que ton profil ' + P.short + ' (' + tg[0] + ' à ' + tg[1] + ' %). Regarde où tu entres trop souvent.');
    else if (vp !== null) com.push('Ton VPIP (' + fmtPct(vp) + ') colle à ton profil ' + P.short + '.');
    if (vp && pr !== null && vp - pr > 6) com.push('Écart VPIP-PFR de ' + Math.round(vp - pr) + ' points : tu paies beaucoup et relances peu. En tournoi, entre plutôt en relançant.');
    var st = pctOf(S.steal, S.stealO), bd = pctOf(S.bbDef, S.bbDefO);
    if (S.stealO >= 15 && st !== null && st < 25) com.push('Tu ne voles que ' + fmtPct(st) + ' du temps quand personne n’est entré en CO, au bouton ou en SB : c’est là que les jetons sont faciles. Vise au moins 30 à 40 %.');
    if (S.bbDefO >= 10 && bd !== null && bd < 30) com.push('En BB face à un vol, tu défends ' + fmtPct(bd) + ' : avec une cote déjà payée, tu peux défendre plus large.');
    if (S.limp > 0 && S.limp / Math.max(1, S.n) > 0.02) com.push('Tu limpes ' + S.limp + ' fois. Hors SB, ouvre ou couche-toi.');
    var it = itmOf(S, loadDB().sum || {}), cf = confOf(S), ag = S.agC ? S.agB / S.agC : (S.agB ? 5 : null);
    var g = '<div class="grid2">' + stat('Mains', S.n, '') + stat('Résultat', fmtBB(S.net), (Math.round(bb100 * 10) / 10 + ' BB / 100 mains').replace('.', ','), S.net >= 0 ? '#4fe08f' : '#ff8080') + '</div>' +
      '<div class="card"><div class="pg-donuts">' + donut(cf, 'Conformité à ta range', 'décisions avant le flop identiques à ta range', cf === null ? GC.txt : cf >= 85 ? GC.green : cf >= 70 ? GC.gold : GC.red) +
      donut(it.n ? it.w / it.n * 100 : null, 'Places payées', it.n ? it.w + ' sur ' + it.n + ' tournoi' + (it.n > 1 ? 's' : '') + ' dont la place est connue' : 'aucune place connue sur cette période', GC.blue) + '</div></div>' +
      '<div class="pg-grid">' + gauge('VPIP', vp, tg[0], tg[1], 50, 'mains jouées', S.n) + gauge('PFR', pr, tg[2], tg[3], 50, 'mains relancées', S.n) +
      gauge('3-bet', pctOf(S.b3, S.b3o), 6, 10, 25, 'face à une ouverture (' + S.b3o + ' fois)', S.b3o) + gauge('Vol', pctOf(S.steal, S.stealO), 30, 40, 80, 'CO, bouton, SB quand personne n’est entré', S.stealO) +
      gauge('Défense BB', pctOf(S.bbDef, S.bbDefO), null, null, 100, 'face à un vol (' + S.bbDefO + ' fois)', S.bbDefO) + gauge('Fold au 3-bet', pctOf(S.f3f, S.f3o), null, null, 100, 'après ton ouverture (' + S.f3o + ' fois)', S.f3o) +
      gauge('Abattage', pctOf(S.sd, S.sf), null, null, 60, 'quand tu vois le flop', S.sf) + gauge('Gagné à l’abattage', pctOf(S.sw, S.sd), null, null, 100, '', S.sd) +
      gauge('Agressivité', ag === null ? null : Math.round(ag * 10) / 10, 2, 3, 5, 'mises et relances ÷ paiements après le flop', S.agB + S.agC, '') + '</div>';
    return U().yo(com.join(' ')) + g + (!AV.src || AV.src === 'all' ? sourcesCard(H, prof) : '') + finishesCard(S) + movesCard(S) + luckCard(S);
  }
  // courbe de gains réelle et « corrigée de la chance » (tapis remplacés par leur espérance)
  function luckCard(S) {
    if (S.curve.length < 20) return '';
    var a = 0, b = 0, P = [[0, 0]], lab = ['0'], step = Math.max(1, Math.floor(S.curve.length / 200));
    S.curve.forEach(function (c, i) { a += c[0]; b += c[1]; if ((i + 1) % step === 0 || i === S.curve.length - 1) { P.push([a, b]); lab.push(String(i + 1)); } });
    var luck = Math.round(S.evAdj * 10) / 10;
    return '<div class="card stack"><b>Gains réels et gains « corrigés de la chance »</b><div class="small muted">En BB, main après main (axe du bas : nombre de mains).</div>' +
      lineChart({ labels: lab, w: 680, h: 230, zero: true, fmt: function (v) { return (v > 0 ? '+' : '') + n1(v); }, series: [{ name: 'gains corrigés de la chance', col: '#ffd43b', vals: P.map(function (p) { return p[1]; }), dash: true, w: 2, noLast: true }, { name: 'gains réels', col: GC.green, vals: P.map(function (p) { return p[0]; }), area: true }] }) +
      '<div class="small muted">Gains corrigés : les tapis payés sont remplacés par ce qu’ils valaient en moyenne. ' + S.evN + ' tapis payés avant la river avec les cartes adverses connues. ' + (S.evN ? (luck > 0 ? 'La chance t’a coûté environ ' + fmtBB(luck) + ' sur ces tapis.' : luck < 0 ? 'La chance t’a rapporté environ ' + fmtBB(-luck) + ' sur ces tapis.' : 'La chance s’est équilibrée sur ces tapis.') : '') + '</div></div>';
  }


  /* ---------- Progression mois par mois ---------- */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  /* ---------- v4.16 : graphiques de Mes mains (jauges, cercles, barres, courbes lissées, animés) ---------- */
  var GC = { gold: '#e8b84a', green: '#4fe08f', red: '#ff8080', blue: '#6aa8ff', violet: '#b197fc', orange: '#ffa94d', grid: '#2a2a31', txt: '#a9a9b3' };
  var SRC_COL = { etu: '#6aa8ff', wina: '#d0d0d8', club: '#e8b84a', app: '#b197fc' }, SRC_NAME = { etu: 'Étude Viroise', wina: 'Winamax', club: 'Club', app: 'Appli' };
  var GID = 0;
  function n1(v) { return String(Math.round(v * 10) / 10).replace('.', ','); }
  function srcOf(x) { return x.src === 'club' ? 'club' : x.src === 'app' ? 'app' : x.etu ? 'etu' : 'wina'; }
  // courbe lissée (Catmull-Rom vers Bézier), sans dépasser verticalement les points voisins
  function smoothPath(P) {
    if (!P.length) return ''; var d = 'M' + P[0][0].toFixed(1) + ',' + P[0][1].toFixed(1);
    for (var i = 0; i < P.length - 1; i++) {
      var p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2, lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]);
      var c1y = Math.max(lo, Math.min(hi, p1[1] + (p2[1] - p0[1]) / 6)), c2y = Math.max(lo, Math.min(hi, p2[1] - (p3[1] - p1[1]) / 6));
      d += ' C' + [p1[0] + (p2[0] - p0[0]) / 6, c1y, p2[0] - (p3[0] - p1[0]) / 6, c2y, p2[0], p2[1]].map(function (v) { return v.toFixed(1); }).join(',');
    }
    return d;
  }
  function niceTicks(lo, hi, n) {
    var span = hi - lo || 1, step = Math.pow(10, Math.floor(Math.log10(span / n))), err = span / n / step;
    step *= err >= 7 ? 10 : err >= 3 ? 5 : err >= 1.5 ? 2 : 1;
    var t = [], v = Math.ceil(lo / step) * step; for (; v <= hi + 1e-9; v += step) t.push(Math.round(v * 1000) / 1000);
    return t;
  }
  /* courbe : o = { labels:[], series:[{name, col, vals:[nombre|null], area}], band:[lo,hi], min, max, unit, h, dim:[bool], zero, fmt } */
  function lineChart(o) {
    var W = o.w || 340, H = o.h || 150, L = 38, R = 14, T = 12, B = 24, n = o.labels.length, all = [];
    o.series.forEach(function (s) { s.vals.forEach(function (v) { if (v !== null && v !== undefined && isFinite(v)) all.push(v); }); });
    if (!all.length || n < 2) return '';
    var lo = o.min !== undefined ? o.min : Math.min.apply(null, all), hi = o.max !== undefined ? o.max : Math.max.apply(null, all);
    if (o.band) { lo = Math.min(lo, o.band[0]); hi = Math.max(hi, o.band[1]); }
    if (o.zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    var pad = (hi - lo) * 0.12 || 1; if (o.min === undefined) lo -= pad; if (o.max === undefined) hi += pad;
    var fmt = o.fmt || function (v) { return n1(v) + (o.unit || ''); };
    var x = function (i) { return L + i * (W - L - R) / (n - 1); }, y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
    var id = 'pg' + (++GID), s = '<svg class="pg-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + U().esc(o.series.map(function (z) { return z.name; }).join(', ')) + '"><defs>';
    o.series.forEach(function (z, k) { s += '<linearGradient id="' + id + 'g' + k + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + z.col + '" stop-opacity=".32"/><stop offset="1" stop-color="' + z.col + '" stop-opacity="0"/></linearGradient>'; });
    s += '</defs>';
    if (o.band) s += '<rect x="' + L + '" width="' + (W - L - R) + '" y="' + y(o.band[1]).toFixed(1) + '" height="' + Math.max(1, y(o.band[0]) - y(o.band[1])).toFixed(1) + '" fill="rgba(79,224,143,.10)"/><text x="' + (L + 4) + '" y="' + (y(o.band[1]) + 11).toFixed(1) + '" fill="#4fe08f" font-size="9" opacity=".8">cible</text>';
    niceTicks(lo, hi, 4).forEach(function (t) { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" stroke="' + GC.grid + '"' + (t === 0 && o.zero ? ' stroke="#555" stroke-dasharray="4 4"' : '') + '/><text x="' + (L - 6) + '" y="' + (y(t) + 3.5).toFixed(1) + '" fill="' + GC.txt + '" font-size="10" text-anchor="end">' + fmt(t) + '</text>'; });
    var every = Math.max(1, Math.ceil(n / 7));
    o.labels.forEach(function (lb, i) { if (lb && (i % every === 0 || i === n - 1)) s += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 6) + '" fill="' + GC.txt + '" font-size="9.5" text-anchor="middle">' + lb + '</text>'; });
    o.series.forEach(function (z, k) {
      var segs = [], cur = [];
      z.vals.forEach(function (v, i) { if (v === null || v === undefined || !isFinite(v)) { if (cur.length) segs.push(cur); cur = []; } else cur.push([x(i), y(v), i, v]); });
      if (cur.length) segs.push(cur);
      segs.forEach(function (P) {
        var d = smoothPath(P);
        var base = o.zero ? y(0).toFixed(1) : (H - B), ap = d + ' L' + P[P.length - 1][0].toFixed(1) + ',' + base + ' L' + P[0][0].toFixed(1) + ',' + base + ' Z';
        if (z.area && P.length > 1) {
          if (o.zero) s += '<clipPath id="' + id + 'u"><rect x="0" y="0" width="' + W + '" height="' + base + '"/></clipPath><clipPath id="' + id + 'd"><rect x="0" y="' + base + '" width="' + W + '" height="' + H + '"/></clipPath>' +
            '<path class="pg-area" d="' + ap + '" fill="rgba(79,224,143,.16)" clip-path="url(#' + id + 'u)"/><path class="pg-area" d="' + ap + '" fill="rgba(255,128,128,.16)" clip-path="url(#' + id + 'd)"/>';
          else s += '<path class="pg-area" d="' + ap + '" fill="url(#' + id + 'g' + k + ')"/>';
        }
        if (P.length > 1) s += '<path class="pg-line" pathLength="1" d="' + d + '" fill="none" stroke="' + z.col + '" stroke-width="' + (z.w || 2.6) + '" stroke-linecap="round" stroke-linejoin="round"' + (z.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
        if (n <= 24) P.forEach(function (p) { var dim = o.dim && o.dim[p[2]]; s += '<circle class="pg-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (dim ? 3 : 4) + '" fill="' + (dim ? '#77777f' : z.col) + '" stroke="#17171a" stroke-width="1.5"><title>' + (o.labels[p[2]] || '') + ' : ' + fmt(p[3]) + '</title></circle>'; });
      });
      var last = segs.length ? segs[segs.length - 1] : null;
      if (last && !z.noLast) { var p = last[last.length - 1]; s += '<text class="pg-dot" x="' + Math.min(W - 2, p[0] + 2).toFixed(1) + '" y="' + (p[1] < T + 18 ? p[1] + 16 : p[1] - 9).toFixed(1) + '" fill="' + z.col + '" font-size="11" font-weight="700" text-anchor="end" stroke="#17171a" stroke-width="3" paint-order="stroke">' + fmt(p[3]) + '</text>'; }
    });
    s += '</svg>';
    var leg = o.series.length > 1 ? '<div class="pg-leg">' + o.series.map(function (z) { return '<span><i style="background:' + z.col + '"></i>' + z.name + '</span>'; }).join('') + '</div>' : '';
    return s + leg;
  }
  /* barres verticales : o = { labels:[], vals:[], col(v,i), fmt, h, unit } ; les valeurs négatives descendent sous zéro */
  function barChart(o) {
    var W = o.w || 340, H = o.h || 140, L = 38, R = 10, T = 14, B = 24, n = o.labels.length, vs = o.vals.filter(function (v) { return v !== null && isFinite(v); });
    if (!vs.length) return '';
    var lo = Math.min(0, Math.min.apply(null, vs)), hi = Math.max(0, Math.max.apply(null, vs)); if (hi === lo) hi = lo + 1; var pad = (hi - lo) * 0.14; hi += hi > 0 ? pad : 0; lo -= lo < 0 ? pad : 0;
    var fmt = o.fmt || function (v) { return n1(v) + (o.unit || ''); }, bw = (W - L - R) / n, y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
    var s = '<svg class="pg-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img">';
    niceTicks(lo, hi, 4).forEach(function (t) { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" stroke="' + (t === 0 ? '#555' : GC.grid) + '"/><text x="' + (L - 6) + '" y="' + (y(t) + 3.5).toFixed(1) + '" fill="' + GC.txt + '" font-size="10" text-anchor="end">' + fmt(t) + '</text>'; });
    var every = Math.max(1, Math.ceil(n / 7));
    o.vals.forEach(function (v, i) {
      var cx = L + bw * i + bw / 2, w = Math.min(28, bw * 0.62);
      if (v !== null && isFinite(v)) {
        var y0 = y(0), y1 = y(v), top = Math.min(y0, y1), h = Math.max(1.5, Math.abs(y1 - y0)), col = o.col ? o.col(v, i) : GC.blue;
        s += '<rect class="pgv-bar' + (v < 0 ? ' dn' : '') + '" style="animation-delay:' + (i * 40) + 'ms" x="' + (cx - w / 2).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + col + '"><title>' + (o.labels[i] || '') + ' : ' + fmt(v) + '</title></rect>';
        if (n <= 12) s += '<text class="pg-dot" x="' + cx.toFixed(1) + '" y="' + (v < 0 ? top + h + 11 : top - 4).toFixed(1) + '" fill="' + col + '" font-size="9.5" font-weight="700" text-anchor="middle">' + fmt(v) + '</text>';
      }
      if (o.labels[i] && (i % every === 0 || i === n - 1)) s += '<text x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" fill="' + GC.txt + '" font-size="9.5" text-anchor="middle">' + o.labels[i] + '</text>';
    });
    return s + '</svg>';
  }
  /* jauge : la zone verte est la cible de ton profil, le repère montre où tu es */
  function gauge(label, v, lo, hi, max, hint, occ, unit) {
    var low = occ !== undefined && occ < MIN_OCC, has = v !== null && v !== undefined, u = unit === undefined ? ' %' : unit;
    var pc = function (q) { return Math.max(0, Math.min(100, q / max * 100)); };
        var tgt = lo !== null && lo !== undefined, inT = tgt && has && v >= lo && v <= hi, col = !has ? GC.txt : !tgt ? GC.gold : inT ? GC.green : (v < lo ? GC.blue : GC.orange);
    var verdict = !has || !tgt ? '' : inT ? 'dans la cible' : v < lo ? 'en dessous' : 'au-dessus';
    return '<div class="pg-g' + (low ? ' pg-low' : '') + '"' + (low ? ' title="Échantillon trop petit"' : '') + '><div class="pg-gh"><span>' + label + '</span><b style="color:' + col + '">' + (has ? n1(v) + u : '–') + '</b></div>' +
      '<div class="pg-gt">' + (tgt ? '<div class="pg-gz" style="left:' + pc(lo) + '%;width:' + (pc(hi) - pc(lo)) + '%"></div>' : '') + (has ? '<div class="pg-gf" style="width:' + pc(v) + '%;background:' + col + '"></div><div class="pg-gm" style="left:' + pc(v) + '%;background:' + col + '"></div>' : '') + '</div>' +
      '<div class="small muted">' + (verdict ? '<span style="color:' + col + '">' + verdict + '</span> · ' : '') + (tgt ? 'cible ' + n1(lo) + '-' + n1(hi) + u + (hint ? ' · ' : '') : '') + (hint || '') + (low ? ((tgt || hint) ? ' · ' : '') + 'trop peu de cas' : '') + '</div></div>';
  }
  function donut(p, label, sub, col) {
    var r = 36, c = 2 * Math.PI * r, has = p !== null && p !== undefined, f = has ? Math.max(0, Math.min(100, p)) : 0, len = c * f / 100;
    return '<div class="pg-d"><svg viewBox="0 0 96 96" width="108" height="108" role="img" aria-label="' + label + '"><circle cx="48" cy="48" r="' + r + '" fill="none" stroke="#24242b" stroke-width="11"/>' +
      (has && f > 0 ? '<circle class="pg-arc" cx="48" cy="48" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + len.toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 48 48)"/>' : '') +
      '<text x="48" y="54" text-anchor="middle" fill="#fff" font-size="19" font-weight="700">' + (has ? Math.round(p) + ' %' : '–') + '</text></svg><div class="stack" style="gap:2px"><b>' + label + '</b><div class="small muted">' + sub + '</div></div></div>';
  }
  /* barres horizontales (HTML) : rows = [{label, v, max, col, txt, mark, markTxt}] */
  function hbars(rows) {
    return rows.map(function (r, i) {
      var w = Math.max(0, Math.min(100, (r.v || 0) / r.max * 100)), m = r.mark !== undefined && r.mark !== null ? Math.max(0, Math.min(100, r.mark / r.max * 100)) : null;
      return '<div class="pg-hr"><div class="pg-hl">' + r.label + '</div><div class="pg-ht">' + (r.v !== null && r.v !== undefined ? '<div class="pg-hb" style="width:' + w + '%;background:' + r.col + ';animation-delay:' + (i * 50) + 'ms"></div>' : '') +
        (m !== null ? '<div class="pg-hm" style="left:' + m + '%" title="' + (r.markTxt || '') + '"></div>' : '') + '</div><div class="pg-hv">' + (r.txt || '') + '</div></div>';
    }).join('');
  }
  // part des combinaisons qu'une grille joue (tout sauf « jeter »), avec cache
  var RPC = {};
  function rangePlay(prof, s) {
    var k = prof + '|' + s.type + '|' + s.pos + '|' + (s.opener || '') + '|' + s.bb;
    if (RPC[k] !== undefined) return RPC[k];
    var g = window.PA.chart(prof, s), c = 0; window.PA.HANDS.forEach(function (h) { if (g[h] && g[h] !== 'fold') c += window.PA.combos(h); });
    return (RPC[k] = c / 1326 * 100);
  }
  function finishesCard(S) {
    var sum = loadDB().sum || {}, f = { win: 0, pod: 0, itm: 0, out: 0 }, n = 0;
    Object.keys(S.tours).forEach(function (k) { var t = S.tours[k], sm = t.ti && sum[t.ti]; if (!sm || !sm.place) return; n++; if (sm.place === 1) f.win++; else if (sm.place <= 3) f.pod++; else if (sm.won > 0) f.itm++; else f.out++; });
    if (!n) return '';
    var rows = [['🏆 Victoires', f.win, GC.gold], ['Podiums (2e-3e)', f.pod, '#ffd43b'], ['Autres places payées', f.itm, GC.green], ['Éliminé avant les places payées', f.out, '#55555e']];
    return '<div class="card stack"><b>Tes classements</b><div class="small muted">Sur ' + n + ' tournoi' + (n > 1 ? 's' : '') + ' dont la place est connue (fichier « summary » de Winamax ou Étude Viroise).</div>' +
      hbars(rows.map(function (r) { return { label: r[0], v: r[1], max: n, col: r[2], txt: r[1] + ' · ' + Math.round(r[1] / n * 100) + ' %' }; })) + '</div>';
  }
  function sourcesCard(H, prof) {
    var by = {}; H.forEach(function (x) { var k = srcOf(x); (by[k] = by[k] || []).push(x); });
    var ks = ['etu', 'wina', 'club', 'app'].filter(function (k) { return by[k] && by[k].length >= 30; });
    if (ks.length < 2) return '';
    var sum = loadDB().sum || {}, M = ks.map(function (k) { var S = stats(by[k], prof), it = itmOf(S, sum); return { k: k, n: by[k].length, vpip: S.v / S.n * 100, pfr: S.r / S.n * 100, conf: confOf(S), bb: S.net / S.n * 100, itm: it.n ? it.w / it.n * 100 : null }; });
    function block(title, key, unit, max, signed) {
      var mx = max || Math.max.apply(null, M.map(function (m) { return Math.abs(m[key] || 0); }).concat([1]));
      return '<div class="stack" style="gap:4px"><div class="small"><b>' + title + '</b></div>' + hbars(M.map(function (m) { var v = m[key]; return { label: SRC_NAME[m.k], v: v === null ? null : Math.abs(v), max: mx, col: signed ? (v >= 0 ? GC.green : GC.red) : SRC_COL[m.k], txt: v === null ? '—' : (signed && v > 0 ? '+' : '') + n1(v) + unit }; })) + '</div>';
    }
    return '<div class="card stack"><b>Étude Viroise, Winamax, club : comparaison</b><div class="small muted">Sur la période choisie, pour chaque source d’au moins 30 mains (' + M.map(function (m) { return SRC_NAME[m.k] + ' ' + m.n; }).join(' · ') + ' mains).</div>' +
      '<div class="pg-grid">' + block('VPIP (mains jouées)', 'vpip', ' %', 60) + block('PFR (mains relancées)', 'pfr', ' %', 60) + block('Conformité à ta range', 'conf', ' %', 100) + block('Résultat (BB / 100 mains)', 'bb', '', 0, true) + (M.some(function (m) { return m.itm !== null; }) ? block('Places payées', 'itm', ' %', 100) : '') + '</div></div>';
  }

  /* ---------- v4.17 : mes gains en euros (fichiers « summary ») ---------- */
  function biOf(sm) { var bi = 0; if (sm && sm.buyin) String(sm.buyin).split('+').forEach(function (p) { var v = parseFloat(String(p).replace(/[^\d.,]/g, '').replace(',', '.')); if (isFinite(v)) bi += v; }); return Math.round(bi * 100) / 100; }
  function eurF(x, sign) { var r = Math.round(x * 100) / 100; return (sign && r > 0 ? '+' : '') + (r < 0 ? '−' : '') + Math.abs(r).toFixed(2).replace('.', ',') + ' €'; }
  function weekOf(d) { var t = new Date(d + 'T12:00:00'); if (isNaN(t)) return null; t.setDate(t.getDate() - (t.getDay() + 6) % 7); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function gainsList(S) {
    var sum = loadDB().sum || {}, L = [];
    Object.keys(S.tours).forEach(function (k) {
      var t = S.tours[k], sm = t.ti && sum[t.ti]; if (!sm || !sm.place) return;
      var bi = biOf(sm), won = +sm.won || 0, d = String(sm.start || t.d || '').slice(0, 10);
      L.push({ k: k, d: d, name: sm.name || t.name, place: sm.place, players: sm.players, bi: bi, won: won, net: won - bi, etu: t.etu });
    });
    return L.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
  }
  function gainsTab(S) {
    var ui = U(), L = gainsList(S);
    if (!L.length) return ui.yo('Pour suivre tes gains en euros, importe aussi les fichiers « summary » de Winamax (ils sont dans le même dossier que tes mains). Ils donnent ta place, le buy-in et ce que tu as gagné. Sur PC, l’appli les lit toute seule.');
    var cost = 0, won = 0, best = null, fr = 0, frItm = 0, itm = 0;
    L.forEach(function (x) { cost += x.bi; won += x.won; if (x.won > 0) itm++; if (!best || x.won > best.won) best = x; if (x.bi === 0) { fr++; if (x.won > 0) frItm++; } });
    var net = won - cost, roi = cost ? net / cost * 100 : null, cum = 0;
    var msg = 'Sur ' + L.length + ' tournoi' + (L.length > 1 ? 's' : '') + ', tu as gagné ' + eurF(won) + ' pour ' + eurF(cost) + ' de buy-ins : ' + (net >= 0 ? 'un bénéfice de ' : 'une perte de ') + eurF(Math.abs(net)) + (roi !== null ? ' (ROI ' + n1(roi) + ' %)' : '') + '.' + (fr ? ' Dont ' + fr + ' freeroll' + (fr > 1 ? 's' : '') + (frItm ? ', ' + frItm + ' dans les places payées : du bénéfice pur.' : '.') : '') + (L.length < 50 ? ' Avec si peu de tournois, la chance pèse encore beaucoup : juge surtout tes décisions.' : '');
    var g = '<div class="grid2">' + stat('Bénéfice', eurF(net, true), 'gains − buy-ins', net >= 0 ? '#4fe08f' : '#ff8080') + stat('ROI', roi === null ? '—' : n1(roi) + ' %', 'bénéfice ÷ buy-ins') +
      stat('Gains', eurF(won), itm + ' tournoi' + (itm > 1 ? 's' : '') + ' dans l’argent sur ' + L.length) + stat('Buy-ins', eurF(cost), fr ? fr + ' freeroll' + (fr > 1 ? 's' : '') + ' compris' : '') +
      (best && best.won > 0 ? stat('Meilleur gain', eurF(best.won), ui.esc(best.name) + ' · ' + best.place + '<sup>e</sup>' + (best.players ? '/' + best.players : '')) : '') + '</div>';
    var curve = lineChart({ labels: [''].concat(L.map(function (x) { return x.d.slice(8, 10) + '/' + x.d.slice(5, 7); })), w: 680, h: 220, zero: true, fmt: function (v) { return eurF(v, true).replace(',00', ''); }, series: [{ name: 'bénéfice cumulé', col: GC.green, vals: [0].concat(L.map(function (x) { cum += x.net; return cum; })), area: true }] });
    var per = AV.gper || 'mois', B = {}, keys = [];
    L.forEach(function (x) { var k = per === 'sem' ? weekOf(x.d) : x.d.slice(0, 7); if (!k) return; if (!B[k]) { B[k] = 0; keys.push(k); } B[k] += x.net; });
    keys.sort(); keys = keys.slice(-16);
    var lab = keys.map(function (k) { if (per === 'sem') return 'sem. ' + k.slice(8, 10) + '/' + k.slice(5, 7); var p = k.split('-'); return ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][+p[1] - 1] + ' ' + p[0].slice(2); });
    var bars = barChart({ labels: lab, vals: keys.map(function (k) { return B[k]; }), col: function (v) { return v >= 0 ? GC.green : GC.red; }, fmt: function (v) { return eurF(v, true).replace(',00', ''); } });
    var rows = L.slice().reverse().slice(0, 40).map(function (x) { return '<tr data-hact="tour" data-v="' + ui.esc(x.k) + '" style="cursor:pointer"><td style="white-space:nowrap">' + x.d.slice(8, 10) + '/' + x.d.slice(5, 7) + '</td><td>' + ui.esc(x.name) + ' ' + (window.PA_BILAN ? window.PA_BILAN.badge(x.etu) : '') + '<div class="small muted">' + x.place + '<sup>e</sup>' + (x.players ? ' / ' + x.players : '') + '</div></td><td>' + (x.bi ? eurF(x.bi) : '<span class="muted">gratuit</span>') + '</td><td style="color:' + (x.net >= 0 ? '#4fe08f' : '#ff8080') + ';white-space:nowrap">' + eurF(x.net, true) + '</td></tr>'; }).join('');
    return ui.yo(msg) + g +
      '<div class="card stack"><b>Ton bénéfice, tournoi après tournoi</b><div class="small muted">En euros : ce que tu as gagné moins tes buy-ins, cumulé.</div>' + curve + '</div>' +
      '<div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><b>Bénéfice par ' + (per === 'sem' ? 'semaine' : 'mois') + '</b><div class="seg" style="margin:0">' + [['sem', 'Semaine'], ['mois', 'Mois']].map(function (o) { return '<button class="' + (per === o[0] ? 'on' : '') + '" data-hact="gper" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>' + bars + '</div>' +
      '<div class="card stack"><b>Tournoi par tournoi</b><table class="tbl"><tr><th>Date</th><th>Tournoi</th><th>Buy-in</th><th>Bénéfice</th></tr>' + rows + '</table><div class="small muted">Touche un tournoi pour son bilan. Les gains viennent des fichiers « summary » de Winamax (primes comprises). Un gain payé en ticket n’y figure pas toujours, et les re-entries n’y sont pas : corrige-les dans Progrès › Bankroll si besoin.</div></div>';
  }
  function progresTab(all, prof) {
    var ui = U(), by = {}, sum = loadDB().sum || {};
    all.forEach(function (x) { var m = (x.d || '').slice(0, 7); if (/^\d{4}-\d{2}$/.test(m)) (by[m] = by[m] || []).push(x); });
    var months = Object.keys(by).sort().slice(-12);
    if (!months.length) return ui.yo('Pas encore de mains datées avec ce filtre.');
    var rows = months.map(function (m) {
      var H = by[m], S = stats(H, prof), cmp = 0, ok = 0, tours = {};
      Object.keys(S.byPos).forEach(function (p) { cmp += S.byPos[p].cmp; ok += S.byPos[p].ok; });
      H.forEach(function (x) { tours[x.ti || x.t] = 1; });
      var it = itmOf(S, sum);
      return { m: m, it: it, itm: it.n ? it.w / it.n * 100 : null, b3: S.b3o ? S.b3 / S.b3o * 100 : null, n: H.length, t: Object.keys(tours).length, bb100: S.net / H.length * 100, adj: (S.net + S.evAdj) / H.length * 100, vpip: S.v / H.length * 100, pfr: S.r / H.length * 100, conf: cmp ? ok / cmp * 100 : null, cmp: cmp, small: H.length < 200 };
    });
    function lab(m) { var p = m.split('-'); return ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][+p[1] - 1] + ' ' + p[0].slice(2); }
    function num(v, d) { return (v >= 0 && d ? '+' : '') + (Math.round(v * 10) / 10).toString().replace('.', ','); }
    var L = rows.map(function (r) { return lab(r.m); }), dim = rows.map(function (r) { return r.small; }), tg = TARGET[prof] || TARGET.tag;
    var last = rows[rows.length - 1], prev = rows.length > 1 ? rows[rows.length - 2] : null, msg;
    if (prev && last.conf !== null && prev.conf !== null) {
      var d = last.conf - prev.conf;
      msg = 'En ' + MOIS[+last.m.split('-')[1] - 1] + ', ' + Math.round(last.conf) + ' % de tes décisions avant le flop sont conformes à ta range (' + (d >= 0 ? '+' : '') + Math.round(d) + ' point' + (Math.abs(Math.round(d)) > 1 ? 's' : '') + ' par rapport au mois d’avant). ' + (d >= 3 ? 'Tu progresses.' : d <= -3 ? 'Regarde l’onglet Fuites : quelque chose a glissé.' : 'C’est stable.');
    } else msg = 'Tes courbes apparaîtront ici mois après mois, dès que tu auras des mains sur au moins deux mois.';
    if (last.small) msg += ' Attention : moins de 200 mains ce mois-ci, les chiffres bougent beaucoup.';
    var cards = [];
    function card(t, sub, html) { if (html) cards.push('<div class="card stack"><b>' + t + '</b>' + (sub ? '<div class="small muted">' + sub + '</div>' : '') + html + '</div>'); }
    if (rows.length >= 2) {
      card('Décisions conformes à ta range', 'Points gris : moins de 200 mains dans le mois.', lineChart({ labels: L, dim: dim, min: 50, max: 100, unit: ' %', series: [{ name: 'Conformité', col: GC.gold, vals: rows.map(function (r) { return r.conf; }), area: true }] }));
      card('VPIP et PFR', 'Zone verte : la cible de ton profil pour le VPIP.', lineChart({ labels: L, dim: dim, band: [tg[0], tg[1]], unit: ' %', series: [{ name: 'VPIP (mains jouées)', col: GC.gold, vals: rows.map(function (r) { return r.vpip; }) }, { name: 'PFR (mains relancées)', col: GC.blue, vals: rows.map(function (r) { return r.pfr; }) }] }));
      card('Résultat en BB / 100 mains', 'Barres vertes : mois gagnants ; rouges : mois perdants.', barChart({ labels: L, vals: rows.map(function (r) { return r.bb100; }), col: function (v) { return v >= 0 ? GC.green : GC.red; }, fmt: function (v) { return (v > 0 ? '+' : '') + Math.round(v); } }));
      card('3-bet face à une ouverture', 'Zone verte : repère de 6 à 10 %.', lineChart({ labels: L, dim: dim, band: [6, 10], min: 0, unit: ' %', series: [{ name: '3-bet', col: GC.violet, vals: rows.map(function (r) { return r.b3; }), area: true }] }));
      card('Mains jouées', '', barChart({ labels: L, vals: rows.map(function (r) { return r.n; }), col: function () { return GC.blue; }, fmt: function (v) { return String(Math.round(v)); } }));
      if (rows.some(function (r) { return r.itm !== null; })) card('Places payées', 'Part des tournois terminés dans les places payées (place connue).', lineChart({ labels: L, min: 0, max: 100, unit: ' %', series: [{ name: 'Places payées', col: GC.green, vals: rows.map(function (r) { return r.itm; }), area: true }] }));
    }
    return ui.yo(msg) + (cards.length ? '<div class="pg-grid2">' + cards.join('') + '</div>' : '') +
      '<div class="card stack"><b>Mois par mois</b><div style="overflow-x:auto"><table class="tbl" style="font-size:15px"><tr><th>Mois</th><th>Mains</th><th>BB/100</th><th>Corrigé</th><th>Conf.</th><th>3-bet</th><th>Payé</th></tr>' +
      rows.slice().reverse().map(function (r) { return '<tr data-hact="pmonth" data-v="' + r.m + '" style="cursor:pointer' + (r.small ? ';opacity:.6' : '') + '"><td style="white-space:nowrap"><b style="color:var(--gold)">›</b> ' + lab(r.m) + '<div class="small muted">' + r.t + ' tournoi' + (r.t > 1 ? 's' : '') + ' · ' + Math.round(r.vpip) + '/' + Math.round(r.pfr) + '</div></td><td>' + r.n + '</td><td style="color:' + (r.bb100 >= 0 ? '#4fe08f' : '#ff8080') + '">' + num(r.bb100, 1) + '</td><td>' + num(r.adj, 1) + '</td><td>' + (r.conf === null ? '–' : Math.round(r.conf) + ' %') + '</td><td>' + (r.b3 === null ? '–' : Math.round(r.b3) + ' %') + '</td><td>' + (r.it.n ? r.it.w + '/' + r.it.n : '–') + '</td></tr>'; }).join('') +
      '</table></div><div class="small muted">Sous chaque mois : nombre de tournois et VPIP/PFR. BB/100 : résultat en BB pour 100 mains. « Corrigé » : le même résultat en remplaçant tes tapis par leur espérance (ce que tu aurais gagné en moyenne). « Conf. » : décisions avant le flop conformes à ta range. « 3-bet » : part des ouvertures adverses que tu sur-relances. « Payé » : tournois dans l’argent sur ceux dont la place est connue. Touche un mois pour ouvrir son bilan et toutes ses statistiques.</div></div>';
  }
  function positionsTab(S, H, prof) {
    var order = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'], Q = {};
    (H || []).forEach(function (x) {
      if (order.indexOf(x.p) < 0 || !x.st) return; var bb = Math.max(1, Math.round(x.st)), q = Q[x.p] || (Q[x.p] = { uo: 0, uoR: 0, uoE: 0, vo: 0, voD: 0, voE: 0 });
      try {
        if (x.cx === 'unopened' && x.p !== 'BB') { q.uo++; if (x.a === 'raise' || x.a === 'allin' || x.a === 'limp') q.uoR++; q.uoE += rangePlay(prof, { type: 'open', pos: x.p, bb: bb }); }
        else if (x.cx === 'vsOpen' && x.op && order.indexOf(x.op) >= 0 && order.indexOf(x.op) < order.indexOf(x.p)) { q.vo++; if (x.a !== 'fold') q.voD++; q.voE += rangePlay(prof, { type: 'def', pos: x.p, opener: x.op, bb: bb }); }
      } catch (e) {}
    });
    function col(me, rg) { var d = me - rg; return Math.abs(d) <= 4 ? GC.green : d > 0 ? GC.orange : GC.blue; }
    var SC = 60; Object.keys(Q).forEach(function (p) { var q = Q[p]; if (q.uo) SC = Math.max(SC, q.uoR / q.uo * 110, q.uoE / q.uo * 1.1); if (q.vo) SC = Math.max(SC, q.voD / q.vo * 110, q.voE / q.vo * 1.1); }); SC = Math.min(100, Math.ceil(SC / 10) * 10);
    var op = order.filter(function (p) { return Q[p] && Q[p].uo >= 5; }), df = order.filter(function (p) { return Q[p] && Q[p].vo >= 5; }), cf = order.filter(function (p) { return S.byPos[p] && S.byPos[p].cmp; });
    var leg = '<div class="pg-leg"><span><i style="background:' + GC.green + '"></i>comme ta range (± 4 points)</span><span><i style="background:' + GC.orange + '"></i>plus large</span><span><i style="background:' + GC.blue + '"></i>plus serré</span><span><i class="pg-li"></i>ta range</span></div>';
    var out = '';
    if (op.length) out += '<div class="card stack"><b>Ouvrir quand personne n’est entré</b><div class="small muted">La barre : la part de ces mains que tu as jouées. Le trait blanc : ce que ta range joue à cette place, à tes profondeurs de tapis.</div>' +
      hbars(op.map(function (p) { var q = Q[p], me = q.uoR / q.uo * 100, rg = q.uoE / q.uo; return { label: window.PA.POS_LABEL[p], v: me, max: SC, col: col(me, rg), mark: rg, markTxt: 'ta range : ' + Math.round(rg) + ' %', txt: Math.round(me) + ' % <span class="muted">· range ' + Math.round(rg) + ' %</span>' }; })) + leg + '</div>';
    if (df.length) out += '<div class="card stack"><b>Défendre face à une ouverture</b><div class="small muted">La barre : la part des ouvertures adverses que tu paies ou sur-relances. Le trait blanc : ce que ta range défend face à ces ouvreurs.</div>' +
      hbars(df.map(function (p) { var q = Q[p], me = q.voD / q.vo * 100, rg = q.voE / q.vo; return { label: window.PA.POS_LABEL[p], v: me, max: SC, col: col(me, rg), mark: rg, markTxt: 'ta range : ' + Math.round(rg) + ' %', txt: Math.round(me) + ' % <span class="muted">· range ' + Math.round(rg) + ' %</span>' }; })) + leg + '</div>';
    if (cf.length) out += '<div class="card stack"><b>Conformité par position</b><div class="small muted">Part de tes décisions avant le flop identiques à ta range. Vert : 85 % et plus ; or : 70 à 85 % ; rouge : moins de 70 %.</div>' +
      hbars(cf.map(function (p) { var P = S.byPos[p], c = P.ok / P.cmp * 100; return { label: window.PA.POS_LABEL[p], v: c, max: 100, col: c >= 85 ? GC.green : c >= 70 ? GC.gold : GC.red, txt: Math.round(c) + ' % <span class="muted">· ' + P.cmp + ' décisions</span>' }; })) + '</div>';
    var order2 = order;
    return out + '<div class="card stack"><b>Le détail par position</b><div class="muted small">« Conforme » : part de tes décisions préflop (ouverture et défense) identiques à ta range.</div><table class="tbl"><tr><th>Position</th><th>Mains</th><th>VPIP</th><th>PFR</th><th>Résultat</th><th>Conforme</th></tr>' +
      order2.filter(function (p) { return S.byPos[p]; }).map(function (p) { var P = S.byPos[p]; return '<tr><td>' + window.PA.POS_LABEL[p] + '</td><td>' + P.n + '</td><td>' + fmtPct(pctOf(P.v, P.n)) + '</td><td>' + fmtPct(pctOf(P.r, P.n)) + '</td><td style="color:' + (P.net >= 0 ? '#4fe08f' : '#ff8080') + '">' + fmtBB(P.net) + '</td><td>' + (P.cmp ? fmtPct(pctOf(P.ok, P.cmp)) : '—') + '</td></tr>'; }).join('') + '</table></div>';
  }
  function fuitesTab(S) {
    var L = leaks(S).filter(function (l) { return l.n >= 2; }).slice(0, 8);
    var iso = S.dev.slice(-20).reverse().map(function (d) {
      var where = d.c.s.type === 'open' ? 'ouverture ' + window.PA.POS_LABEL[d.x.p] : window.PA.POS_LABEL[d.x.p] + ' face à ' + window.PA.POS_LABEL[d.x.op];
      return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span><b>' + showHand(d.x) + '</b> · ' + where + ' · ' + Math.round(d.x.st) + ' BB<br><span class="small muted">Toi : ' + actFr(d.c.mine, d.c.s.type) + ' · ta range : ' + actFr(d.c.want, d.c.s.type) + '</span></span><button class="btn" data-hact="range" data-v="' + S.dev.indexOf(d) + '" style="min-height:40px;padding:4px 10px">Range</button></div>';
    }).join('');
    var isoCard = S.dev.length ? '<div class="card stack"><b>Tous les écarts avec ta range</b><div class="small muted">' + S.dev.length + (S.dev.length > 1 ? ' décisions préflop différentes' : ' décision préflop différente') + ' de ta range, les plus récentes en premier.</div>' + iso + '</div>' : '';
    if (!L.length) return U().yo(S.dev.length ? 'Pas encore de fuite qui se répète : seulement des écarts isolés, listés ci-dessous. Il faut plus de mains pour voir une vraie tendance.' : 'Aucun écart avec ta range sur ces mains. Bravo.') + isoCard;
    return U().yo('Voici les écarts qui reviennent le plus entre tes mains et ta range. Commence par le premier : c’est celui qui te coûte le plus souvent.') +
      L.map(function (l, i) {
        var g = S.dev.filter(function (d) { return (d.c.verdict + '|' + d.c.s.type + '|' + d.x.p + (d.c.s.type === 'def' ? '|' + d.x.op : '')) === l.k; });
        var ex = g.slice(-1)[0];
        var cost = 0; g.forEach(function (d) { cost += d.x.net; });
        return '<div class="card stack"><div class="row" style="justify-content:space-between"><b>' + (i + 1) + '. ' + l.txt + '</b><span class="chip">' + l.n + ' fois</span></div>' +
          (l.verdict === 'loose' ? '<div class="small" style="color:' + (cost < 0 ? '#ff8080' : '#4fe08f') + '">Résultat de ces mains jouées en trop : ' + fmtBB(Math.round(cost * 10) / 10) + (l.n < 20 ? ' (peu de mains, à confirmer)' : '') + '</div>' : '<div class="small muted">Mains jetées : leur gain manqué ne peut pas se mesurer, mais ta range les joue avec profit.</div>') +
          '<div class="small muted">Exemples : ' + g.slice(-5).map(function (d) { return showHand(d.x) + ' (ta range : ' + actFr(d.c.want, d.c.s.type) + ')'; }).join(' · ') + '</div>' +
          '<button class="btn" data-hact="range" data-v="' + S.dev.indexOf(ex) + '">Voir dans ma range</button></div>';
      }).join('') + isoCard;
  }
  function coupsTab(H) {
    var db0 = loadDB();
    var big = H.filter(function (x) { return x.log; }).sort(function (a, b) { return Math.abs(b.net) - Math.abs(a.net); }).slice(0, 30);
    if (!big.length) return U().yo('Pas encore de gros coup (10 BB ou plus) dans ces mains.') + exchangeBlock(db0) + receivedBlock(db0);
    return U().yo('Les coups où tu as engagé ou gagné le plus. Ouvre-les pour les rejouer dans ta tête : qu’aurais-tu fait autrement ?') +
      big.map(handCard).join('') + exchangeBlock(db0) + receivedBlock(db0);
  }
  function handCard(x) {
        var open = AV.open === x.id;
        var c = compare(window.PA.player().profile || 'tag', { hand: x.h }, { pos: x.p, ctx: x.cx, act: x.a, openerPos: x.op, bbStack: x.st });
        var note = c ? (c.verdict === 'ok' || c.verdict === 'other' ? 'Préflop conforme à ta range.' : 'Préflop : ta range dit « ' + actFr(c.want, c.s.type) + ' », tu as choisi « ' + actFr(c.mine, c.s.type) + ' ».') : '';
        return '<div class="card stack"><button class="row" data-hact="open" data-v="' + x.id + '" style="justify-content:space-between;background:none;border:0;color:inherit;padding:0;text-align:left;width:100%"><span><b>' + showHand(x) + '</b> · ' + window.PA.POS_LABEL[x.p] + ' · ' + String(x.st).replace('.', ',') + ' BB</span><span style="color:' + (x.net >= 0 ? '#4fe08f' : '#ff8080') + ';font-weight:700">' + fmtBB(x.net) + '</span></button>' +
          (open ? '<div class="small muted">' + U().esc(x.t) + ' · ' + x.d.replace(/^(\d{4})-(\d\d)-(\d\d) (\d\d:\d\d).*/, '$3/$2/$1 $4') + '</div>' + (x.log ? '<div class="stack" style="gap:2px">' + x.log.map(function (l) { return l[0] === '#' ? '<div style="margin-top:6px"><b>' + ({ flop: 'Flop', turn: 'Turn', river: 'River' }[l.slice(1).split(' ')[0]]) + '</b> ' + boardTxt(l.split(' ').slice(1).join(' ')) + '</div>' : '<div>' + boardTxt(U().esc(l)) + '</div>'; }).join('') + '</div>' : '<div class="small muted">Petit coup : le déroulé n’est gardé que pour les coups de 10 BB ou plus.</div>') + (note ? U().yo(note) : '') + (x.log ? '<button class="btn" data-hact="share" data-v="' + x.id + '">Partager en image</button>' : '') + notesBlock(x) : '') + '</div>';
  }
  /* ---------- Commentaires et échange de mains (avec Lionel ou un autre joueur) ---------- */
  function notesBlock(x) {
    var ui = U(), N = x.notes || [];
    return '<div class="stack" style="gap:6px;border-top:1px solid var(--line);padding-top:8px"><b>Commentaires</b>' +
      (N.length ? N.map(function (n) { return '<div class="small"><b>' + ui.esc(n.by) + '</b> <span class="muted">' + new Date(n.at).toLocaleDateString('fr-FR') + '</span><br>' + ui.esc(n.t).replace(/\n/g, '<br>') + '</div>'; }).join('') : '<div class="small muted">Aucun commentaire. Note ce que tu en penses, ou envoie la main à Lionel pour avoir son avis.</div>') +
      '<textarea id="hn_' + x.id + '" rows="2" placeholder="Ton commentaire…" style="width:100%;background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:8px;font:inherit"></textarea>' +
      '<button class="btn" data-hact="addnote" data-v="' + x.id + '">Ajouter le commentaire</button></div>';
  }
  function exchangeBlock(db) {
    var n = db.hands.filter(function (x) { return x.log && x.notes && x.notes.length; }).length;
    return '<div class="card stack"><b>Échanger des mains commentées</b><div class="small muted">Envoie tes mains commentées à Lionel (ou à un autre joueur de l’appli) : il les importe, ajoute ses commentaires et te les renvoie. Ses commentaires s’ajoutent alors aux tiens.</div>' +
      '<button class="btn gold" data-hact="sendnotes"' + (n ? '' : ' disabled') + '>Envoyer mes ' + n + ' mains commentées</button>' +
      '<label class="btn" style="text-align:center">Importer des mains reçues<input type="file" accept=".json,application/json" data-hfile="mains" style="display:none"></label>' + (AV.xmsg ? '<div class="small">' + U().esc(AV.xmsg) + '</div>' : '') + '</div>';
  }
  function receivedBlock(db) {
    var R = db.recus || []; if (!R.length) return '';
    return '<h2>Mains reçues</h2>' + R.map(function (x) {
      var open = AV.open === 'r' + x.id;
      return '<div class="card stack"><button class="row" data-hact="open" data-v="r' + x.id + '" style="justify-content:space-between;background:none;border:0;color:inherit;padding:0;text-align:left;width:100%"><span><b>' + showHand(x) + '</b> · ' + U().esc(x.from || '') + '</span><span class="small muted">' + (x.notes || []).length + ' comm.</span></button>' +
        (open ? '<div class="stack" style="gap:2px">' + (x.log || []).map(function (l) { return l[0] === '#' ? '<div style="margin-top:6px"><b>' + ({ flop: 'Flop', turn: 'Turn', river: 'River' }[l.slice(1).split(' ')[0]]) + '</b> ' + boardTxt(l.split(' ').slice(1).join(' ')) + '</div>' : '<div>' + boardTxt(U().esc(l)) + '</div>'; }).join('') + '</div>' + notesBlock(x) : '') + '</div>';
    }).join('') + '<button class="btn gold" data-hact="sendrecus">Renvoyer les mains reçues avec mes commentaires</button>';
  }
  function findHand(db, id) { var r = null; db.hands.forEach(function (x) { if (x.id === id) r = x; }); (db.recus || []).forEach(function (x) { if (x.id === id) r = x; }); return r; }
  function deliver(obj, name) {
    var txt = typeof obj === 'string' ? obj : JSON.stringify(obj), mime = /\.txt$/.test(name) ? 'text/plain' : 'application/json';
    if (window.PAAndroid && PAAndroid.shareFile) { PAAndroid.shareFile(btoa(unescape(encodeURIComponent(txt))), name, mime); return; }
    if (pcApp()) { fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name, content: txt }) }).then(function (r) { return r.json(); }).then(function (j) { AV.xmsg = 'Fichier enregistré dans ' + j.path + ' : envoie-le par mail ou par message.'; U().render(); }).catch(function () { AV.xmsg = 'Enregistrement impossible.'; U().render(); }); return; }
    if (window.PA_SYNC && window.PA_SYNC.shareFile(txt, name)) return;
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function sendHands(list) {
    var me = window.PA.player().pseudo, d = new Date();
    deliver({ app: 'Poker Academy', kind: 'mains', from: me, at: Date.now(), hands: list.map(function (x) { return { id: x.id, d: x.d, t: x.t, h: x.h, c: x.c, p: x.p, st: x.st, net: x.net, bb: x.bb, log: x.log, notes: x.notes || [], from: x.from }; }) },
      'mains-commentees-' + me.replace(/[^A-Za-z0-9]/g, '') + '-' + d.toISOString().slice(0, 10) + '.json');
  }
  function importHands(text) {
    var j; try { j = JSON.parse(text); } catch (e) { j = null; }
    if (!j || j.kind !== 'mains' || !j.hands) { AV.xmsg = 'Ce fichier n’est pas un envoi de mains Poker Academy.'; return; }
    var db = loadDB(), me = window.PA.player().pseudo, back = 0, nw = 0; db.recus = db.recus || [];
    j.hands.forEach(function (h) {
      var mine = null; db.hands.forEach(function (x) { if (x.id === h.id) mine = x; });
      var tgt = mine; if (!tgt) (db.recus).forEach(function (x) { if (x.id === h.id) tgt = x; });
      if (!tgt) { tgt = { id: h.id, d: h.d, t: h.t, h: h.h, c: h.c, p: h.p, st: h.st, net: h.net, bb: h.bb, log: h.log, notes: [], from: j.from }; db.recus.unshift(tgt); nw++; } else back++;
      tgt.notes = tgt.notes || [];
      (h.notes || []).forEach(function (n) { if (!tgt.notes.some(function (m) { return m.at === n.at && m.by === n.by; })) tgt.notes.push(n); });
      tgt.notes.sort(function (a, b) { return a.at - b.at; });
    });
    saveDB(db); AV.xmsg = (nw ? nw + ' main(s) reçue(s) de ' + j.from + '. ' : '') + (back ? back + ' main(s) déjà connue(s), commentaires de ' + j.from + ' ajoutés.' : '');
  }
  function tourGroups(db) {
    var sum = db.sum || {}, seen = {}, G = [];
    db.hands.forEach(function (x) { if (x.src === 'club' || x.src === 'app') return; if (AV.src === 'etu' && !x.etu || AV.src === 'wina' && x.etu) return; var k = x.ti || x.t; if (!k || seen[k]) return; seen[k] = 1; });
    Object.keys(seen).forEach(function (k) { var H = tourHands(db, k); if (H.length >= 10) G.push({ k: k, name: H[0].t, d: H[0].d, H: H, sm: sum[H[0].ti] || null }); });
    return G.sort(function (a, b) { return a.d < b.d ? 1 : -1; });
  }
  function tournoisTab(S) {
    var db = loadDB(), sum = db.sum || {};
    var T = Object.keys(S.tours).map(function (k) { return S.tours[k]; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    var G = window.PA_BILAN ? tourGroups(db) : [];
    return (G.length ? window.PA_BILAN.compareHtml(G.slice(0, 15)) : '') + '<div class="card stack"><b>Par tournoi</b><table class="tbl"><tr><th>Tournoi</th><th>Mains</th><th>Jetons</th><th>Place</th></tr>' + T.map(function (t) {
      var sm = t.ti && sum[t.ti];
      var place = sm && sm.place ? sm.place + '<sup>e</sup>' + (sm.players ? ' / ' + sm.players : '') + (sm.won ? '<div class="small" style="color:#4fe08f">+' + String(sm.won).replace('.', ',') + ' €</div>' : '') : '<span class="muted">—</span>';
      return '<tr data-hact="tour" data-v="' + U().esc(t.ti || t.name) + '" style="cursor:pointer"><td><b style="color:var(--gold)">›</b> ' + U().esc(t.name) + ' ' + (window.PA_BILAN ? window.PA_BILAN.badge(t.etu) : '') + '<div class="small muted">' + t.d.slice(0, 10).split('-').reverse().join('/') + (t.bi ? ' · ' + String(t.bi).replace('.', ',') + ' €' : '') + (sm && sm.dur ? ' · ' + U().esc(sm.dur.replace(/\s*\d+s\s*$/, '')) : '') + '</div></td><td>' + t.n + '</td><td style="color:' + (t.net >= 0 ? '#4fe08f' : '#ff8080') + '">' + fmtBB(t.net) + '</td><td>' + place + '</td></tr>';
    }).join('') + '</table><div class="small muted">Touche un tournoi pour ouvrir son bilan détaillé. Jetons gagnés ou perdus, en BB, sur les mains jouées. La place vient du fichier « summary » de Winamax : importe-le avec les mains.</div></div>';
  }
  /* ---------- Bilan détaillé d'un tournoi ---------- */
  function tourHands(db, k) { return db.hands.filter(function (x) { return (x.ti || x.t) === k; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }); }
  function phaseOf(st) { return st >= 40 ? 'deep' : st >= 20 ? 'mid' : 'short'; }
  var PH = { deep: '40 BB et plus', mid: '20 à 40 BB', short: 'Moins de 20 BB' };
  function tourBilan(db, k, prof) {
    var H = tourHands(db, k); if (!H.length) return null;
    var S = stats(H, prof), first = H[0], last = H[H.length - 1], sm = (db.sum || {})[first.ti] || null;
    var cmp = 0, ok = 0; Object.keys(S.byPos).forEach(function (p) { cmp += S.byPos[p].cmp; ok += S.byPos[p].ok; });
    var conf = cmp ? Math.round(ok / cmp * 100) : null, vp = pctOf(S.v, S.n), pr = pctOf(S.r, S.n), tg = TARGET[prof] || TARGET.tag;
    // tapis en jetons au début de chaque main, puis après la dernière
    var chips = H.map(function (x) { return x.st * x.bb; }); chips.push(Math.max(0, last.st * last.bb + last.net * last.bb));
    var worst = null, best = null; H.forEach(function (x) { if (!worst || x.net * x.bb < worst.net * worst.bb) worst = x; if (!best || x.net * x.bb > best.net * best.bb) best = x; });
    var peak = 0, peakI = 0; chips.forEach(function (c, i) { if (c > peak) { peak = c; peakI = i; } });
    var ph = {}; H.forEach(function (x) { var q = ph[phaseOf(x.st)] || (ph[phaseOf(x.st)] = { n: 0, v: 0, r: 0, cmp: 0, ok: 0, net: 0 }); q.n++; q.v += x.v; q.r += x.r; q.net += x.net; var c = compare(prof, { hand: x.h }, { pos: x.p, ctx: x.cx, act: x.a, openerPos: x.op, bbStack: x.st }); if (c) { q.cmp++; if (c.verdict === 'ok' || c.verdict === 'other') q.ok++; } });
    var L = leaks(S).filter(function (l) { return l.n >= 2; });
    var luck = S.evN ? Math.round(S.evAdj * 10) / 10 : null;
    // ce que Yo en retient
    var com = [];
    if (conf !== null) com.push(conf + ' % de tes décisions avant le flop suivent ta range (' + cmp + ' décisions).' + (conf >= 85 ? ' C’est propre.' : conf >= 70 ? ' Correct, mais il y a des écarts à revoir ci-dessous.' : ' Trop d’écarts : c’est là qu’il faut travailler.'));
    if (L.length) com.push('L’écart qui revient : ' + L[0].txt.charAt(0).toLowerCase() + L[0].txt.slice(1) + ' (' + L[0].n + ' fois).');
    if (S.n >= 40 && vp !== null) { if (vp > tg[1] + 4) com.push('Tu as joué ' + fmtPct(vp) + ' de tes mains, plus que ta cible (' + tg[0] + ' à ' + tg[1] + ' %).'); else if (vp < tg[0] - 4) com.push('Tu as joué ' + fmtPct(vp) + ' de tes mains, moins que ta cible (' + tg[0] + ' à ' + tg[1] + ' %) : tu as peut-être attendu les cartes.'); }
    if (S.n >= 40 && vp && pr !== null && vp - pr > 6) com.push('Tu as souvent payé au lieu de relancer (' + fmtPct(vp) + ' joué, ' + fmtPct(pr) + ' relancé).');
    if (S.bbDefO >= 4 && S.bbDef / S.bbDefO > 0.7) com.push('En grosse blinde, tu as défendu ' + S.bbDef + ' fois sur ' + S.bbDefO + ' face à un vol : beaucoup.');
    if (worst && worst.net < -5) com.push('Le coup qui t’a coûté le plus : ' + worst.h + ' ' + PA.POS_LABEL[worst.p] + ', ' + fmtBB(worst.net) + (worst.eq !== undefined ? ' (tapis à ' + worst.eq + ' % d’équité' + (worst.eq >= 50 ? ' : pas de chance' : '') + ')' : '') + '.');
    if (luck !== null && Math.abs(luck) >= 10) com.push(luck > 0 ? 'Sur les tapis, tu as été malchanceux d’environ ' + fmtBB(luck).replace('+', '') + ' : ton jeu valait mieux que ton résultat.' : 'Sur les tapis, la chance t’a donné environ ' + fmtBB(-luck).replace('+', '') + ' de plus que ce que valait ton jeu.');
    return { H: H, S: S, sm: sm, first: first, last: last, conf: conf, cmp: cmp, vp: vp, pr: pr, chips: chips, worst: worst, best: best, peak: peak, peakI: peakI, ph: ph, L: L, luck: luck, com: com };
  }
  function sparkSVG(chips, mark) {
    var W = 320, Hh = 90, max = Math.max.apply(null, chips) || 1, n = chips.length - 1 || 1;
    var pts = chips.map(function (c, i) { return (i / n * W).toFixed(1) + ',' + (Hh - c / max * (Hh - 6) - 3).toFixed(1); }).join(' ');
    var mk = mark >= 0 ? '<circle cx="' + (mark / n * W).toFixed(1) + '" cy="' + (Hh - chips[mark] / max * (Hh - 6) - 3).toFixed(1) + '" r="5" fill="#ff8080"/>' : '';
    return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" style="width:100%;height:auto;display:block" role="img" aria-label="Ton tapis au fil des mains"><polyline points="' + pts + '" fill="none" stroke="#d4af37" stroke-width="2.5"/>' + mk + '</svg>';
  }
  function tourText(B, k) {
    var t = 'Bilan du tournoi ' + B.first.t + ' (' + B.first.d.slice(0, 10).split('-').reverse().join('/') + ')\n' + B.H.length + ' mains · résultat ' + fmtBB(B.S.net) + (B.sm && B.sm.place ? ' · ' + B.sm.place + 'e' + (B.sm.players ? ' / ' + B.sm.players : '') : '') + '\n';
    t += B.com.join('\n') + '\n';
    if (B.L.length) t += 'Écarts qui reviennent : ' + B.L.slice(0, 3).map(function (l) { return l.txt + ' (' + l.n + ')'; }).join(' ; ') + '\n';
    return t + '— Poker Academy';
  }
  function claudeCard(db, k, B) {
    var G = tourGroups(db), g = null, others = [];
    G.forEach(function (x) { if (x.k === k) g = x; else if (x.d < B.first.d) others.push(x); });
    if (!g) g = { k: k, name: B.first.t, d: B.first.d, H: B.H, sm: B.sm };
    g.hero = db.hero;
    AV.claude = window.PA_BILAN.claudePack(g, others);
    return '<div class="card stack"><b>🤖 Aller plus loin avec Claude</b><div class="small muted">L’appli prépare tout le tournoi (tes mains, tes chiffres, tes tournois précédents, les règles du club et la range de Lionel) avec la consigne d’analyse. Colle-le dans ton projet « Poker Academy » de l’appli Claude : tu reçois une analyse détaillée de coach, sans rien payer de plus que ton abonnement.</div>' +
      '<button class="btn gold" data-hact="claude">Demander l’analyse à Claude</button><button class="btn" data-hact="claudefile">Enregistrer le paquet en fichier</button>' + (AV.cmsg ? '<div class="small">' + U().esc(AV.cmsg) + '</div>' : '') + '</div>';
  }
  function tourView(db, k, prof) {
    var ui = U(), B = tourBilan(db, k, prof), back = '<button class="back" data-hact="tourback">‹ Tous les tournois</button>';
    if (!B) return back + ui.yo('Je ne retrouve plus les mains de ce tournoi.');
    AV.S = B.S; AV.B = { k: k, txt: tourText(B, k) };
    var sm = B.sm, out = back + '<h2>' + ui.esc(B.first.t) + '</h2><div class="small muted">' + B.first.d.slice(0, 10).split('-').reverse().join('/') + (B.first.bi ? ' · ' + String(B.first.bi).replace('.', ',') + ' €' : '') + (sm && sm.dur ? ' · ' + ui.esc(sm.dur.replace(/\s*\d+s\s*$/, '')) : '') + '</div>';
    out += '<div class="grid2">' + stat('Place', sm && sm.place ? sm.place + (sm.players ? ' / ' + sm.players : '') : '—', sm && sm.won ? 'gain ' + String(sm.won).replace('.', ',') + ' €' : (sm ? '' : 'importe le fichier « summary »')) + stat('Mains', B.H.length, '') +
      stat('Résultat', fmtBB(B.S.net), 'jetons en BB', B.S.net >= 0 ? '#4fe08f' : '#ff8080') + stat('Suivi de ta range', B.conf === null ? '—' : B.conf + ' %', 'décisions avant le flop') +
      stat('VPIP', fmtPct(B.vp), 'cible ' + (TARGET[prof] || TARGET.tag)[0] + '-' + (TARGET[prof] || TARGET.tag)[1] + ' %') + stat('PFR', fmtPct(B.pr), '') + '</div>';
    out += ui.yo(B.com.join(' ') || 'Rien de marquant sur ce tournoi.');
    if (window.PA_BILAN) out += window.PA_BILAN.html(B.H) + claudeCard(db, k, B);
    // le tapis au fil des mains
    var drop = B.H.indexOf(B.worst);
    out += '<div class="card stack"><b>Ton tapis au fil des mains</b>' + sparkSVG(B.chips, B.worst && B.worst.net < 0 ? drop + 1 : -1) +
      '<div class="small muted">Plus haut : ' + Math.round(B.peak).toLocaleString('fr-FR') + ' jetons, main ' + (B.peakI + 1) + '. ' + (B.worst && B.worst.net < 0 ? 'Point rouge : ta plus grosse perte, ' + showHand(B.worst) + ' ' + PA.POS_LABEL[B.worst.p] + ' (' + fmtBB(B.worst.net) + ').' : '') + '</div></div>';
    // par phase de tapis
    out += '<div class="card stack"><b>Selon ton tapis</b><table class="tbl"><tr><th></th><th>Mains</th><th>VPIP</th><th>Range suivie</th><th>BB</th></tr>' + ['deep', 'mid', 'short'].filter(function (q) { return B.ph[q]; }).map(function (q) { var o = B.ph[q]; return '<tr><td>' + PH[q] + '</td><td>' + o.n + '</td><td>' + fmtPct(pctOf(o.v, o.n)) + '</td><td>' + (o.cmp ? Math.round(o.ok / o.cmp * 100) + ' %' : '—') + '</td><td style="color:' + (o.net >= 0 ? '#4fe08f' : '#ff8080') + '">' + fmtBB(o.net) + '</td></tr>'; }).join('') + '</table></div>';
    // écarts avec la range
    if (B.S.dev.length) out += '<div class="card stack"><b>Tes écarts avec ta range (' + B.S.dev.length + ')</b>' + (B.S.dev.length > 15 ? '<div class="small muted">Les 15 derniers du tournoi. Tous les écarts : onglet Fuites.</div>' : '') + B.S.dev.map(function (d, i) { if (i < B.S.dev.length - 15) return '';
      var where = d.c.s.type === 'open' ? 'ouverture ' + PA.POS_LABEL[d.x.p] : PA.POS_LABEL[d.x.p] + ' face à ' + PA.POS_LABEL[d.x.op];
      return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span><b>' + showHand(d.x) + '</b> · ' + where + ' · ' + Math.round(d.x.st) + ' BB<br><span class="small muted">Toi : ' + actFr(d.c.mine, d.c.s.type) + ' · ta range : ' + actFr(d.c.want, d.c.s.type) + '</span></span><button class="btn" data-hact="range" data-v="' + i + '">Ma range</button></div>';
    }).join('') + '</div>';
    else out += '<div class="card">Aucun écart avec ta range avant le flop sur ce tournoi.</div>';
    // les coups clés de ce tournoi
    var keyH = B.H.filter(function (x) { return x.log || Math.abs(x.net) >= 8; }).sort(function (a, b) { return Math.abs(b.net) - Math.abs(a.net); }).slice(0, 8);
    if (keyH.length) out += '<h3>Les coups clés</h3><div class="small muted">Touche un coup pour le revoir et le commenter.</div>' + keyH.map(handCard).join('');
    out += '<div class="card stack"><b>Avec Lionel</b><div class="small muted">Envoie-lui les coups clés de ce tournoi (avec tes commentaires) : il les importe dans Analyser › Coups clés, ajoute son avis et te les renvoie. Ou copie le bilan en texte pour un message.</div><button class="btn gold" data-hact="toursend">Envoyer les coups clés à Lionel</button><button class="btn" data-hact="tourcopy">Copier le bilan (texte)</button>' + (AV.xmsg ? '<div class="small">' + ui.esc(AV.xmsg) + '</div>' : '') + '</div>';
    return out;
  }
  function view() {
    if (window.PA_STORE && !window.PA_STORE.ready()) { window.PA_STORE.whenReady(function () { U().render(); }); return U().shell('analyser', '<div class="stack"><h1>Analyser</h1><div class="skel-w" role="status"><p class="muted">Chargement de tes mains…</p><div class="skel"></div><div class="skel"></div><div class="skel s2"></div></div></div>'); }
    var qm = /[?&](club|adv)\b/.exec(location.hash); if (qm && AV._q !== location.hash) { AV.tab = qm[1]; } if (/[?&]app\b/.test(location.hash) && AV._q !== location.hash) { AV.src = 'app'; AV.tab = 'resume'; } var qb = /[?&]bilan=(\d{4}-\d{2})/.exec(location.hash); if (qb && AV._q !== location.hash) { AV.per = qb[1] === ymNow() ? 'cur' : qb[1] === ymPrev(ymNow()) ? 'prev' : qb[1]; AV.tab = 'resume'; AV.src = 'all'; var pb = window.PA.player(); if (pb) { pb.bilanSeen = qb[1]; window.PA.save(); } }
    AV._q = location.hash;
    var ui = U(), db = loadDB(), p = window.PA.player(), prof = p.profile || 'perso';
    var body = '<div class="stack"><a class="back" href="#progres">‹ Progrès</a><h1>Mes mains</h1>';
    body += '<div class="stack" style="display:none">' + [['bankroll', 'Bankroll', 'Résultats, ROI, variance, buy-ins : monter ou redescendre.'], ['review', 'Review de tournoi', 'Les fichiers de plusieurs membres, rejoués main par main.'], ['mestournois', 'Mes tournois d’entraînement', 'Les parties jouées dans l’appli.']].map(function (x) { return '<a class="tile" href="#' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></a>'; }).join('') + '</div>';
    if (!db.hands.length) {
      if (AV.tab === 'club') return ui.shell('analyser', body + '<button class="back" data-hact="tab" data-v="resume">‹ Mes mains</button>' + clubTab(db) + '</div>');
      if (AV.tab === 'adv') return ui.shell('analyser', body + '<button class="back" data-hact="tab" data-v="resume">‹ Mes mains</button><h2>Adversaires du club</h2>' + carnetTab() + '</div>');
      body += syncPanel();
      body += ui.yo('Envoie-moi tes mains Winamax ou note tes mains du club : je calcule tes statistiques, je les compare à ta range et je te montre où tu perds des jetons. Tout reste sur cet appareil.') + importPanel(true) +
        '<button class="btn gold" data-hact="tab" data-v="club">Noter une main du club</button><button class="btn" data-hact="tab" data-v="adv">Carnet des adversaires du club</button>';
      return ui.shell('analyser', body + '</div>');
    }
    AV.months = monthsOf(srcHands(db));
    var H = filtered(db), S = stats(H, prof);
    var nc = db.hands.filter(function (x) { return x.src === 'club'; }).length, na = db.hands.filter(function (x) { return x.src === 'app'; }).length;
    var ne = db.hands.filter(function (x) { return x.etu; }).length; body += '<div class="muted small">' + (db.hands.length - nc - na - ne) + ' mains Winamax' + (db.hero ? ' (<b>' + ui.esc(db.hero) + '</b>)' : '') + (ne ? ' · <span class="uv-tblue">' + ne + ' mains Étude Viroise</span>' : '') + ' · ' + nc + ' mains du club · ' + na + ' mains jouées dans l’appli</div>' + tabs();
    if (AV.tab === 'resume') body += (AV.src === 'app' ? '' : importInfo(db)) + (perYM() ? bilanCard(db, perYM(), prof) : '') + (H.length ? resume(H, S, prof) : '');
    else if (perYM() && !H.length && AV.tab !== 'progres' && AV.tab !== 'club' && AV.tab !== 'adv' && AV.tab !== 'import') body += ui.yo('Pas de mains en ' + ymLabel(perYM()) + ' avec ce filtre. Choisis un autre mois ou « Tout ».');
    else if (AV.tab === 'positions') body += positionsTab(S, H, prof);
    else if (AV.tab === 'progres') body += progresTab(srcHands(db), prof);
    else if (AV.tab === 'gains') body += gainsTab(S);
    else if (AV.tab === 'fuites') { AV.S = S; body += fuitesTab(S); }
    else if (AV.tab === 'coups') body += coupsTab(H);
    else if (AV.tab === 'postflop') body += postflopTab(H);
    else if (AV.tab === 'tournois') body += AV.tour ? tourView(db, AV.tour, prof) : tournoisTab(S);
    else if (AV.tab === 'club') body += clubTab(db);
    else if (AV.tab === 'adv') body += carnetTab();
    else body += importInfo(db) + syncPanel() + importPanel(false) + '<div class="card stack"><b>Effacer les mains importées</b><p class="muted small">Supprime les mains de ce joueur sur cet appareil. Tes fichiers Winamax ne sont pas touchés.</p><button class="btn" data-hact="clear" style="border-color:#e03131;color:#ff8080">' + (AV.armClear ? 'Confirmer : effacer les mains' : 'Effacer les mains') + '</button></div>';
    return ui.shell('analyser', body + '</div>');
  }
  function readFiles(list) {
    var files = Array.prototype.filter.call(list, function (f) { return /\.txt$/i.test(f.name); });
    if (!files.length) { AV.msg = 'Aucun fichier de mains (.txt) trouvé.'; U().render(); return; }
    AV.busy = true; AV.msg = null; U().render();
    var texts = [], left = files.length;
    files.forEach(function (f) {
      var r = new FileReader();
      r.onload = function () { texts.push(String(r.result)); done(); };
      r.onerror = done; r.readAsText(f, 'utf-8');
    });
    function done() {
      if (--left > 0) return;
      var res = importTexts(texts, 'fichier');
      AV.busy = false;
      AV.msg = res.read ? res.added + ' nouvelles mains importées (' + res.read + ' lues, ' + files.length + ' fichiers). Total : ' + res.total + '.' + (res.full ? ' La mémoire de l’appareil est pleine : seules les mains les plus récentes sont gardées.' : '') : 'Je n’ai reconnu aucune main Winamax dans ces fichiers.';
      if (res.added) AV.tab = 'resume';
      U().render();
    }
  }



  /* ---------- Partager une main en image ---------- */
  var SU = { s: ['♠', '#111'], h: ['♥', '#d61f1f'], d: ['♦', '#d61f1f'], c: ['♣', '#111'] };
  function drawCard(g, x, y, w, h, card) {
    g.fillStyle = '#fff'; g.strokeStyle = '#ffd43b'; g.lineWidth = 3;
    var r = 12; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); g.stroke();
    var su = SU[card[1]] || ['?', '#111'], rk = card[0] === 'T' ? '10' : card[0];
    g.fillStyle = su[1]; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 ' + Math.round(h * 0.38) + 'px "Big Shoulders Display", Impact, sans-serif'; g.fillText(rk, x + w / 2, y + h * 0.36);
    g.font = Math.round(h * 0.36) + 'px sans-serif'; g.fillText(su[0], x + w / 2, y + h * 0.74);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  }
  function wrapText(g, text, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function handImage(x) {
    var W = 1080, lines = [], P = window.PA.POS_LABEL[x.p] || x.p;
    var c = compare(window.PA.player().profile || 'tag', { hand: x.h }, { pos: x.p, ctx: x.cx, act: x.a, openerPos: x.op, bbStack: x.st });
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    g.font = '36px "IBM Plex Sans", Arial, sans-serif';
    var body = [];
    if (x.log) x.log.forEach(function (l) { body.push(l[0] === '#' ? { street: l.slice(1).split(' ')[0], cards: l.split(' ').slice(1) } : { t: l }); });
    else body.push({ t: (x.cx === 'unopened' ? 'Personne n’était entré' : x.cx === 'limped' ? 'Un ou des limps devant' : 'Ouverture ' + (window.PA.POS_LABEL[x.op] || '')) + ' · ' + actFr(x.a, x.cx === 'vsOpen' ? 'def' : 'open') });
    if (x.note) body.push({ t: 'Note : ' + x.note });
    // hauteur
    var H = 420; body.forEach(function (b) { H += b.street ? 150 : 52 * Math.max(1, wrapText(g, b.t, W - 120).length); });
    if (c) H += 120; H += 110;
    cv.width = W; cv.height = H;
    g.fillStyle = '#0b0b0d'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffd43b'; g.fillRect(0, 0, W, 14);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#ffd43b'; g.font = '800 64px "Big Shoulders Display", Impact, sans-serif'; g.fillText('POKER ACADEMY', 60, 100);
    g.fillStyle = '#c9c9cf'; g.font = '32px "IBM Plex Sans", Arial, sans-serif';
    g.fillText((x.t || '') + ' · ' + x.d.slice(0, 10).split('-').reverse().join('/'), 60, 150);
    // main
    if (x.c) { var cs = x.c.split(' '); drawCard(g, 60, 190, 130, 180, cs[0]); drawCard(g, 205, 190, 130, 180, cs[1]); }
    else { g.fillStyle = '#fff'; g.font = '800 120px "Big Shoulders Display", Impact, sans-serif'; g.fillText(x.h.replace(/T/g, '10'), 60, 330); }
    g.fillStyle = '#fff'; g.font = '700 44px "IBM Plex Sans", Arial, sans-serif'; g.fillText(P + ' · ' + String(Math.round(x.st)) + ' BB', 380, 260);
    g.fillStyle = x.net >= 0 ? '#4fe08f' : '#ff8080'; g.font = '700 40px "IBM Plex Sans", Arial, sans-serif'; g.fillText(fmtBB(x.net), 380, 320);
    var y = 430;
    body.forEach(function (b) {
      if (b.street) {
        g.fillStyle = '#ffd43b'; g.font = '700 36px "IBM Plex Sans", Arial, sans-serif'; g.fillText({ flop: 'Flop', turn: 'Turn', river: 'River' }[b.street] || b.street, 60, y + 70);
        b.cards.forEach(function (cd, i) { drawCard(g, 220 + i * 100, y + 10, 86, 120, cd); }); y += 150;
      } else {
        g.fillStyle = '#e8e8ec'; g.font = '36px "IBM Plex Sans", Arial, sans-serif';
        wrapText(g, b.t, W - 120).forEach(function (ln) { g.fillText(ln, 60, y + 36); y += 52; });
      }
    });
    if (c) {
      y += 20; g.fillStyle = '#1b1b20'; g.fillRect(40, y, W - 80, 90); g.fillStyle = '#ffd43b'; g.font = '700 32px "IBM Plex Sans", Arial, sans-serif';
      g.fillText('Ma range : ' + actFr(c.want, c.s.type) + ' · Mon choix : ' + actFr(c.mine, c.s.type), 64, y + 56); y += 100;
    }
    g.fillStyle = '#8a8a93'; g.font = '28px "IBM Plex Sans", Arial, sans-serif'; g.fillText('Partagé depuis Poker Academy', 60, H - 40);
    return cv;
  }
  function shareHand(id) {
    var x = loadDB().hands.filter(function (h) { return h.id === id; })[0]; if (!x) return;
    var cv = handImage(x), url = cv.toDataURL('image/png'), name = 'main-' + x.h + '-' + x.d.slice(0, 10) + '.png';
    var old = document.getElementById('paShare'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'paShare';
    box.setAttribute('style', 'position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;overflow:auto');
    var canShare = false; try { canShare = !!(navigator.canShare && navigator.share); } catch (e) {}
    box.innerHTML = '<img src="' + url + '" alt="La main en image" style="display:block;width:auto;height:auto;max-width:min(520px,100%);max-height:68vh;object-fit:contain;flex:none;border-radius:12px;border:2px solid #ffd43b">' +
      '<div class="row" style="flex-wrap:wrap;justify-content:center">' +
      (window.PAAndroid ? '<button class="btn gold" data-hact="shareAndroid">Partager</button>' : (canShare ? '<button class="btn gold" data-hact="shareNative">Partager</button>' : '')) +
      (window.PAAndroid ? '' : '<a class="btn' + (canShare ? '' : ' gold') + '" href="' + url + '" download="' + name + '">Enregistrer l’image</a>') +
      '<button class="btn" data-hact="shareClose">Fermer</button></div>' +
      '<div class="small muted" style="text-align:center">Sur PC, tu peux aussi faire un clic droit sur l’image puis « Copier l’image », et la coller dans un message.</div>';
    document.body.appendChild(box);
    AV.shareUrl = url; AV.shareName = name; AV.shareCanvas = cv;
  }
  /* ---------- Carnet des adversaires du club ---------- */
  var OPP = [
    ['nit', 'Nit (très serré)', '~10/8', 'Vole-le, couche-toi face à sa grosse mise.'],
    ['reg', 'Régulier', '~18/15', 'Joue standard, cherche ses petites fuites.'],
    ['lag', 'Large-agressif', '~28/22', 'Paie plus large, piège tes grosses mains.'],
    ['lp', 'Large-passif', '~35/10', 'Isole-le et mise fort pour la valeur ; respecte ses relances.'],
    ['station', 'Calling station', '~40/6', 'Jamais de bluff, mise gros sur trois rues.'],
    ['maniac', 'Maniac', '45+/35+', 'Laisse-le bluffer, paie plus large.'],
    ['fan', 'Récréatif fantasque', 'variable', 'Reste simple, lis ses tailles, mise pour la valeur.'],
    ['surv', 'Survivant', '~12/10', 'Vole-le à la bulle, respecte son tapis.']];
  var OPPI = {}; OPP.forEach(function (o) { OPPI[o[0]] = o; });
  // 4.7 : sa réaction face au 3-bet (chapitre 11)
  var F3 = [['', 'Je ne sais pas'], ['paie', 'Il paie trop'], ['jette', 'Il se couche trop']];
  var F3TIP = { paie: '3-bet contre lui : seulement pour la valeur, mais plus large (AJo, KQo, ATs, 99, 88). Aucun bluff : tes petits as et rois assortis, paie-les. S’il te 4-bet, garde JJ+ et AK.', jette: '3-bet contre lui : beaucoup de bluffs présentables (petits as et rois assortis, A5o, KTo) ; tes mains moyennes (AQ, TT, 99) paient. S’il relance, crois-le.' };
  var CA = { edit: null, q: '' };
  function opps() { var p = window.PA.player(); p.opps = p.opps || []; return p.opps; }
  function wmxOppCard() {
    var ui = U(), O = loadDB().opp || {}, L = Object.keys(O).map(function (k) { var o = O[k]; return { name: k, n: o.n, v: o.v, r: o.r }; }).filter(function (o) { return o.n >= 20; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 25);
    if (!L.length) return '';
    function prof(o) { var v = o.v / o.n * 100, r = o.r / o.n * 100; if (v < 14) return 'Nit'; if (v > 40 && r < 10) return 'Calling station'; if (v > 32 && r < 12) return 'Large-passif'; if (v > 32 && r >= 20) return 'Large-agressif'; if (v > 45 && r > 30) return 'Maniac'; return 'Régulier'; }
    return '<div class="card stack"><b>Adversaires Winamax les plus croisés</b><div class="small muted">Statistiques tirées de tes mains importées. À consulter après la session, pas pendant. Une estimation du profil apparaît à partir de 20 mains.</div><table class="tbl"><tr><th>Pseudo</th><th>Mains</th><th>VPIP</th><th>PFR</th><th>Profil probable</th></tr>' +
      L.map(function (o) { return '<tr' + (o.n < 50 ? ' style="opacity:.6"' : '') + '><td>' + ui.esc(o.name) + '</td><td>' + o.n + '</td><td>' + Math.round(o.v / o.n * 100) + ' %</td><td>' + Math.round(o.r / o.n * 100) + ' %</td><td>' + prof(o) + '</td></tr>'; }).join('') + '</table></div>';
  }
  function carnetTab() {
    var ui = U(), L = opps().slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'fr'); });
    var e = CA.edit ? (CA.edit === 'new' ? { id: 'new', name: '', prof: 'fan', note: '' } : opps().filter(function (o) { return o.id === CA.edit; })[0]) : null;
    if (e && (CA.tmpName !== undefined || CA.tmpNote !== undefined)) { e = { id: e.id, name: CA.tmpName !== undefined ? CA.tmpName : e.name, prof: e.prof, note: CA.tmpNote !== undefined ? CA.tmpNote : e.note }; }
    var form = e ? '<div class="card stack"><b>' + (e.id === 'new' ? 'Nouvel adversaire' : 'Modifier la fiche') + '</b>' +
      '<label class="stack" style="gap:4px"><span class="small muted">Pseudo ou prénom</span><input id="opName" value="' + ui.esc(e.name) + '" style="min-height:44px;background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:4px 10px;font:inherit"></label>' +
      '<div class="small muted">Son profil</div><div class="seg">' + OPP.map(function (o) { return '<button class="' + (CA.prof === o[0] ? 'on' : '') + '" data-hact="opProf" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      (CA.prof ? '<div class="small muted">Mains jouées / relance : ' + OPPI[CA.prof][2] + ' · ' + OPPI[CA.prof][3] + '</div>' : '') +
      '<div class="small muted">Quand on le sur-relance (3-bet)</div><div class="seg">' + F3.map(function (o) { return '<button class="' + ((CA.f3 || '') === o[0] ? 'on' : '') + '" data-hact="opF3" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<label class="stack" style="gap:4px"><span class="small muted">Note libre (ce qu’il a montré, ses habitudes, ses tailles)</span><textarea id="opNote" rows="3" style="background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:8px;font:inherit">' + ui.esc(e.note || '') + '</textarea></label>' +
      '<div class="row"><button class="btn gold" data-hact="opSave" style="flex:1">Enregistrer</button><button class="btn" data-hact="opCancel">Annuler</button>' + (e.id !== 'new' ? '<button class="btn" data-hact="opDel" style="border-color:#e03131;color:#ff8080">' + (CA.armDel ? 'Confirmer' : 'Supprimer') + '</button>' : '') + '</div></div>' : '';
    var list = L.length ? L.map(function (o) {
      var P = OPPI[o.prof] || OPPI.fan;
      return '<div class="card stack" style="gap:6px"><div class="row" style="justify-content:space-between"><b class="disp" style="font-size:1.3em">' + ui.esc(o.name) + '</b><span class="chip">' + P[1] + '</span></div><div class="small">' + P[3] + '</div>' + (o.f3 && F3TIP[o.f3] ? '<div class="small"><b>' + (o.f3 === 'paie' ? 'Paie trop les 3-bets' : 'Se couche trop face au 3-bet') + '</b> · ' + F3TIP[o.f3] + '</div>' : '') + (o.note ? '<div class="small muted">' + ui.esc(o.note) + '</div>' : '') + '<div class="row" style="justify-content:space-between"><span class="small muted">Mis à jour le ' + new Date(o.upd).toLocaleDateString('fr-FR') + '</span><button class="btn" data-hact="opEdit" data-v="' + o.id + '" style="min-height:40px;padding:4px 12px">Modifier</button></div></div>';
    }).join('') : '';
    return ui.yo(L.length ? 'Relis ces fiches avant une soirée au club : un seul ajustement par joueur suffit. Mets-les à jour quand quelqu’un montre ses cartes.' : 'Crée une fiche par habitué du club : son profil parmi les huit, et ce que tu as remarqué. Avant chaque soirée, tu relis ses fiches et tu sais comment jouer contre chacun.') +
      (e ? form : '<button class="btn gold" data-hact="opNew">Ajouter un adversaire</button>') + list +
      (L.length ? '<div class="small muted">Entraîne-toi contre eux : S’entraîner › Jouer une partie, adversaires « Mes adversaires du club ». Ils jouent avec le profil de leur fiche.</div>' : '') + wmxOppCard();
  }
  function opSave() {
    var name = (document.getElementById('opName').value || '').trim(), note = document.getElementById('opNote').value || '';
    if (!name) return;
    var L = opps();
    if (CA.edit === 'new') L.push({ id: 'o' + Date.now(), name: name, prof: CA.prof || 'fan', f3: CA.f3 || '', note: note, upd: Date.now() });
    else L.forEach(function (o) { if (o.id === CA.edit) { o.name = name; o.prof = CA.prof || o.prof; o.f3 = CA.f3 || ''; o.note = note; o.upd = Date.now(); } });
    window.PA.save(); CA.edit = null; CA.prof = null; CA.f3 = ''; CA.tmpName = undefined; CA.tmpNote = undefined;
  }
  /* ---------- Saisie rapide des mains du club ---------- */
  var CF = { pos: null, r1: null, r2: null, suited: false, st: 40, cx: 'unopened', op: null, a: null, res: 'pre', amt: '', note: '', fb: null };
  var POS_ALL = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
  function clubHand() {
    if (!CF.r1 || !CF.r2) return null;
    var i1 = RANKS.indexOf(CF.r1), i2 = RANKS.indexOf(CF.r2);
    if (i1 === i2) return CF.r1 + CF.r2;
    return (i1 < i2 ? CF.r1 + CF.r2 : CF.r2 + CF.r1) + (CF.suited ? 's' : 'o');
  }
  function showHand(x) { return x.c ? cardsTxt(x.c) : '<span class="disp" style="font-size:1.1em">' + x.h.replace('T', '10') + '</span>'; }
  function segBtns(k, opts, cur) { return '<div class="seg">' + opts.map(function (o) { return '<button class="' + (String(cur) === String(o[0]) ? 'on' : '') + '" data-hact="cf" data-k="' + k + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function actOptions() {
    if (CF.cx === 'unopened') return CF.pos === 'BB' ? [['check', 'Checker']] : [['fold', 'Fold'], ['limp', 'Limp'], ['raise', 'Ouvrir'], ['allin', 'Tapis']];
    if (CF.cx === 'limped') return [['fold', 'Fold'], ['call', CF.pos === 'BB' ? 'Checker' : 'Limper aussi'], ['raise', 'Relancer'], ['allin', 'Tapis']];
    return [['fold', 'Fold'], ['call', 'Payer'], ['raise', 'Sur-relancer (3-bet)'], ['allin', 'Tapis']];
  }
  function clubForm() {
    var h = clubHand(), pair = CF.r1 && CF.r1 === CF.r2;
    var ranks = function (k) { return '<div class="seg">' + RANKS.split('').map(function (r) { return '<button class="' + (CF[k] === r ? 'on' : '') + '" data-hact="cf" data-k="' + k + '" data-v="' + r + '" style="min-width:44px">' + (r === 'T' ? '10' : r) + '</button>'; }).join('') + '</div>'; };
    var openers = POS_ALL.slice(0, CF.pos ? POS_ALL.indexOf(CF.pos) : 9).filter(function (p) { return p !== 'BB'; });
    var mic = voiceAvailable() ? '<button class="btn" data-hact="mic" style="min-height:44px">' + (AV.listening ? 'J’écoute…' : '🎤 Dicter') + '</button>' : '';
    var ready = CF.pos && h && CF.a;
    return '<div class="card stack"><b>Nouvelle main du club</b>' +
      (mic ? '<div class="row" style="align-items:center">' + mic + '<span class="small muted" style="flex:1">Dis par exemple : « bouton, as roi assortis, 25 blindes, personne n’est entré, j’ai ouvert, gagné 6 blindes ».</span></div>' : '') +
      '<div class="small muted">Ta position</div>' + segBtns('pos', POS_ALL.map(function (p) { return [p, window.PA.POS_LABEL[p].replace('UTG+2 (MP)', 'MP')]; }), CF.pos) +
      '<div class="small muted">Ta main · 1<sup>re</sup> carte</div>' + ranks('r1') + '<div class="small muted">2<sup>e</sup> carte</div>' + ranks('r2') +
      (CF.r1 && CF.r2 && !pair ? segBtns('suited', [['true', 'Assorties'], ['false', 'Dépareillées']], CF.suited) : '') +
      (h ? '<div>Main : <b class="disp" style="font-size:1.3em">' + h.replace(/T/g, '10') + '</b></div>' : '') +
      '<div class="small muted">Ton tapis</div>' + segBtns('st', [[10, '10 BB'], [15, '15'], [20, '20'], [25, '25'], [30, '30'], [40, '40'], [60, '60'], [100, '100+']], CF.st) +
      '<div class="small muted">Avant toi</div>' + segBtns('cx', [['unopened', 'Personne n’est entré'], ['limped', 'Un ou des limps'], ['vsOpen', 'Quelqu’un a ouvert']], CF.cx) +
      (CF.cx === 'vsOpen' ? '<div class="small muted">Qui a ouvert ?</div>' + (openers.length ? segBtns('op', openers.map(function (p) { return [p, window.PA.POS_LABEL[p].replace('UTG+2 (MP)', 'MP')]; }), CF.op) : '<div class="small muted">Choisis d’abord ta position.</div>') : '') +
      '<div class="small muted">Ce que tu as fait</div>' + segBtns('a', actOptions(), CF.a) +
      '<div class="small muted">Résultat du coup</div>' + segBtns('res', [['pre', 'Fini avant le flop'], ['win', 'Gagné'], ['lose', 'Perdu']], CF.res) +
      (CF.res !== 'pre' ? '<label class="small muted">Combien (en BB, facultatif) <input id="cfAmt" inputmode="decimal" value="' + U().esc(CF.amt) + '" style="width:90px;min-height:40px;margin-left:6px;background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:4px 8px"></label>' : '') +
      '<div class="small muted">Note (facultative)</div><div class="row"><textarea id="cfNote" rows="2" style="flex:1;background:var(--panel2);color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:8px;font:inherit">' + U().esc(CF.note) + '</textarea></div>' +
      '<button class="btn gold" data-hact="cfSave"' + (ready ? '' : ' disabled style="opacity:.5"') + '>Enregistrer la main</button>' +
      (CF.fb ? U().yo(CF.fb) : '') + '</div>';
  }
  function clubTab(db) {
    var club = db.hands.filter(function (x) { return x.src === 'club'; }).slice(-30).reverse();
    var list = club.length ? '<div class="card stack"><b>Tes mains du club</b>' + club.map(function (x) {
      return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>' + showHand(x) + ' · ' + window.PA.POS_LABEL[x.p] + ' · ' + x.st + ' BB · ' + actFr(x.a, x.cx === 'vsOpen' ? 'def' : 'open') + '<br><span class="small muted">' + x.d.slice(0, 10).split('-').reverse().join('/') + (x.note ? ' · ' + U().esc(x.note) : '') + '</span></span><span class="row" style="gap:6px"><button class="btn" data-hact="share" data-v="' + x.id + '" style="min-height:40px;padding:4px 10px">Image</button><button class="btn" data-hact="cfDel" data-v="' + x.id + '" style="min-height:40px;padding:4px 10px">Suppr.</button></span></div>';
    }).join('') + '</div>' : '';
    return U().yo('Note tes mains du club dès que possible, entre deux coups ou le soir même : position, main, ce qui s’est passé avant toi et ton choix. Je te dis tout de suite ce que dit ta range, et ces mains comptent dans tes statistiques.') + clubForm() + list;
  }
  function saveClub() {
    var nEl = document.getElementById('cfNote'), aEl = document.getElementById('cfAmt');
    if (nEl) CF.note = nEl.value; if (aEl) CF.amt = aEl.value;
    var h = clubHand(); if (!CF.pos || !h || !CF.a) return;
    var now = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var d = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
    var a = CF.a === 'check' ? 'check' : CF.a, cx = CF.cx === 'vsOpen' && !CF.op ? 'limped' : CF.cx;
    var amt = num(CF.amt || 0), net = CF.res === 'win' ? amt : (CF.res === 'lose' ? -amt : 0);
    var x = { id: 'club-' + now.getTime(), src: 'club', d: d, t: 'Club du ' + d.slice(0, 10).split('-').reverse().join('/'), ti: 'club-' + d.slice(0, 10), bi: 0, ko: 0, lv: 0, bb: 1, n: 9,
      h: h, c: null, p: CF.pos, st: CF.st, cx: cx, a: a, op: cx === 'vsOpen' ? CF.op : null,
      v: (a === 'call' && !(CF.pos === 'BB' && cx === 'limped')) || a === 'limp' || a === 'raise' || a === 'allin' ? 1 : 0, r: a === 'raise' || a === 'allin' ? 1 : 0,
      b3: cx === 'vsOpen' && (a === 'raise' || a === 'allin') ? 1 : 0, f3: 0, f3a: null, sd: 0, sw: 0, sf: 0, net: net, note: CF.note || '' };
    var db = loadDB(); db.hands.push(x); db.hands.sort(function (p, q) { return p.d < q.d ? -1 : (p.d > q.d ? 1 : 0); }); saveDB(db);
    var c = compare(window.PA.player().profile || 'tag', { hand: h }, { pos: x.p, ctx: x.cx, act: x.a, openerPos: x.op, bbStack: x.st });
    var hs = h.replace(/T/g, '10');
    CF.fb = 'Main enregistrée. ' + (!c ? 'Pas de comparaison possible avec ta range sur ce coup-là (limps ou blindes).' : (c.verdict === 'ok' || c.verdict === 'other' ? 'Avec ' + hs + ' en ' + window.PA.POS_LABEL[x.p] + ', c’est ce que dit ta range. Bien joué.' : 'Avec ' + hs + ' en ' + window.PA.POS_LABEL[x.p] + ', ta range dit « ' + actFr(c.want, c.s.type) + ' » et tu as choisi « ' + actFr(c.mine, c.s.type) + ' ». ' + (c.verdict === 'tight' ? 'Tu as été trop prudent sur ce coup.' : 'Cette main est hors de ta range ici.')));
    AV.lastClub = c ? { sit: c.s, hand: h } : null;
    CF.pos = null; CF.r1 = null; CF.r2 = null; CF.suited = false; CF.cx = 'unopened'; CF.op = null; CF.a = null; CF.res = 'pre'; CF.amt = ''; CF.note = '';
  }
  // Dictée : « bouton, as roi assortis, 25 blindes, personne n'est entré, j'ai ouvert, gagné 8 blindes »
  function parseVoice(t) {
    var s = ' ' + String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’',.;:!?-]/g, ' ').replace(/\s+/g, ' ') + ' ', got = [];
    function has(re) { return re.test(s); }
    var NUM = { un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100 };
    s = s.replace(/ (vingt|trente|quarante|cinquante|soixante) (et )?(un|deux|trois|quatre|cinq|six|sept|huit|neuf) /g, function (m, a, e, b) { return ' ' + (NUM[a] + NUM[b]) + ' '; });
    s = s.replace(/ (quinze|vingt|trente|quarante|cinquante|soixante|cent|dix|douze|huit|cinq|six|sept|neuf|onze|treize|quatorze|seize) (grosses? blindes?|blindes?|bb) /g, function (m, w, u) { return ' ' + NUM[w] + ' ' + u + ' '; });
    // positions : la première citée est la tienne, celle suivie de « a ouvert » est l'ouvreur
    var P = [[/ (utg|under the gun) ?(plus|\+) ?(un|1) /, 'UTG+1'], [/ (utg|under the gun) /, 'UTG'], [/ (middle position|milieu|mp) /, 'MP'], [/ (lojack|lowjack|lo jack) /, 'LJ'], [/ (hijack|high jack|hi jack) /, 'HJ'], [/ (cut ?off|co) /, 'CO'], [/ (bouton|button|donneur) /, 'BTN'], [/ (petite blinde|small blind|sb) /, 'SB'], [/ (grosse blinde|big blind|bb) /, 'BB']];
    var OPEN = / (a|avait) (ouvert|relance|raise)| ouvre /;
    var opener = null, hero = null, best = 1e9;
    P.forEach(function (pp) {
      var re = new RegExp(pp[0].source, 'g'), m;
      while ((m = re.exec(s))) {
        if (pp[1] === 'BB' && /^ \d/.test(s.slice(m.index - 4, m.index + 1).slice(-2)) ) continue;
        if (/ \d+ $/.test(s.slice(0, m.index + 1))) continue; // « 30 bb » = un tapis
        var after = s.slice(m.index + m[0].length - 1, m.index + m[0].length + 14);
        if (OPEN.test(after + ' ')) { if (!opener) opener = pp[1]; continue; }
        if (m.index < best) { best = m.index; hero = pp[1]; }
        re.lastIndex = m.index + 1;
      }
    });
    if (hero) { CF.pos = hero; got.push('position'); }
    // retire les phrases qui parlent des autres pour lire ton action
    var mine = s.replace(/ (le |la |l )?(utg|under the gun|middle position|milieu|mp|lojack|hijack|cut ?off|co|bouton|button|petite blinde|grosse blinde|sb|bb|quelqu un|un joueur|il)( plus un)? (a|avait) (ouvert|relance|raise|paye|limpe)/g, ' ').replace(/ (tout le monde|ils|elles|les autres|il|personne)( ne)? (s est|se sont|se sont tous|s etaient|a) ?(couche|couches|couchee|couchees|paye|suivi|entre)s? /g, ' ');
    // cartes
    var RW = [['as', 'A'], ['roi', 'K'], ['dame', 'Q'], ['reine', 'Q'], ['valet', 'J'], ['dix', 'T'], ['10', 'T'], ['neuf', '9'], ['9', '9'], ['huit', '8'], ['8', '8'], ['sept', '7'], ['7', '7'], ['six', '6'], ['6', '6'], ['cinq', '5'], ['5', '5'], ['quatre', '4'], ['4', '4'], ['trois', '3'], ['3', '3'], ['deux', '2'], ['2', '2']];
    var words = s.trim().split(' '), seq = [];
    var pairM = s.match(/ (paire|pair) (d |de |des )?(as|rois?|dames?|valets?|dix|neuf|huit|sept|six|cinq|quatre|trois|deux|\d+) /);
    if (pairM) { var pw = pairM[3], w = pw === 'as' ? 'as' : pw.replace(/s$/, ''); RW.forEach(function (r) { if (!seq.length && (r[0] === w || r[0] === pw)) seq = [r[1], r[1]]; }); }
    if (!seq.length) for (var k = 0; k < words.length - 1 && seq.length < 2; k++) {
      var w1 = words[k], w2 = words[k + 1], c1 = null, c2 = null;
      RW.forEach(function (r) { if (r[0] === w1 && !c1) c1 = r[1]; if (r[0] === w2 && !c2) c2 = r[1]; });
      if (c1 && c2) { seq = [c1, c2]; break; }
    }
    if (seq.length === 2) {
      var a = RANKS.indexOf(seq[0]), b = RANKS.indexOf(seq[1]);
      CF.r1 = a <= b ? seq[0] : seq[1]; CF.r2 = a <= b ? seq[1] : seq[0];
      if (seq[0] === seq[1]) CF.suited = false; else if (has(/ (assortie?s?|suited|meme couleur|de (coeur|carreau|pique|trefle)) /)) CF.suited = true; else if (has(/ (depareillee?s?|offsuit|off) /)) CF.suited = false;
      got.push('main');
    }
    // tapis
    var reSt = / (\d+) ?(grosses? blindes?|blindes?|bb) /g, st;
    while ((st = reSt.exec(s))) {
      if (/ (gagne|gagnee|perdu|perdue|a|de|pour|ouvert|relance|mise|paye) $/.test(s.slice(0, st.index + 1))) { reSt.lastIndex = st.index + 1; continue; }
      var n = +st[1], opts = [10, 15, 20, 25, 30, 40, 60, 100], bst = 40;
      opts.forEach(function (o) { if (Math.abs(o - n) < Math.abs(bst - n)) bst = o; }); CF.st = bst; got.push('tapis'); break;
    }
    // avant moi
    if (has(/ (a limpe|ont limpe|limpers?|limps?|limpeurs?) /)) CF.cx = 'limped';
    if (opener || has(/ (quelqu un|un joueur|il) (a|avait) (ouvert|relance) /)) { CF.cx = 'vsOpen'; CF.op = opener && POS_ALL.indexOf(opener) < POS_ALL.indexOf(CF.pos || 'BB') ? opener : null; }
    else if (has(/ (personne|tout le monde s est couche|tout le monde se couche|ca se couche) /)) { CF.cx = 'unopened'; CF.op = null; }
    // mon action
    var A = [[/ (fait tapis|j ?ai pousse|all ?in|shove|je pousse|tapis) /, 'allin'], [/ (3 ?bet|trois ?bet|sur ?relance|surrelance) /, 'raise'], [/ (j ?ai|je) (ouvert|ouvre|relance|raise|isole) /, 'raise'], [/ (j ?ai|je) (paye|suivi|call|complete|paie) /, 'call'], [/ (j ?ai|je) (limpe|limp) /, 'limp'], [/ (j ?ai|je) check/, 'check'], [/ (couche|fold|jete|jette|lache) /, 'fold'], [/ (ouvert|relance|isole) /, 'raise'], [/ (paye|call|suivi) /, 'call'], [/ check /, 'check']];
    for (var q = 0; q < A.length; q++) if (A[q][0].test(mine)) {
      var act = A[q][1];
      if (act === 'call' && CF.cx === 'unopened') act = CF.pos === 'BB' ? 'check' : 'limp';
      if (act === 'check' && CF.cx === 'limped') act = 'call';
      if (act === 'limp' && CF.cx !== 'unopened') act = 'call';
      if (act === 'check' && CF.cx === 'unopened' && CF.pos !== 'BB') break;
      var ok = actOptions().some(function (o) { return o[0] === act; }); if (ok) { CF.a = act; got.push('action'); }
      break;
    }
    // résultat
    var r = s.match(/ (gagne|gagnee|perdu|perdue) (\d+(?: \d+)?) ?(blindes?|bb|grosses blindes)? /) || s.match(/ (gagne|perdu)/);
    if (r) { CF.res = /gagn/.test(r[1]) ? 'win' : 'lose'; if (r[2]) CF.amt = r[2].replace(' ', ','); got.push('résultat'); }
    else if (has(/ (avant le flop|preflop|ils se sont couches|ils se couchent|ramasse|pas de flop) /) || (CF.a === 'fold')) { CF.res = 'pre'; got.push('résultat'); }
    return got;
  }
  function onVoice(t) {
    AV.listening = false;
    if (t === null) { CF.fb = 'La dictée n’est pas disponible sur cet appareil. Remplis les cases à la main.'; U().render(); return; }
    if (!t) { U().render(); return; }
    var nEl = document.getElementById('cfNote'); if (nEl) CF.note = nEl.value;
    var got = parseVoice(t);
    CF.note = (CF.note ? CF.note + ' ' : '') + t;
    CF.fb = 'J’ai compris : « ' + U().esc(t) + ' ». ' + (got.length ? 'Rempli : ' + got.join(', ') + '. Vérifie les cases, puis enregistre.' : 'Je n’ai rien pu ranger dans les cases : c’est dans la note. Remplis les cases à la main.');
    U().render();
  }
  window.__paVoice = function (t) { if (window.__paVoiceCb) { var f = window.__paVoiceCb; window.__paVoiceCb = null; f(t); return; } onVoice(t); };
  function voiceAvailable() { return (window.PAAndroid && window.PAAndroid.voiceOk && (function () { try { return window.PAAndroid.voiceOk(); } catch (e) { return false; } })()) || !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  function dictate() {
    var nEl = document.getElementById('cfNote'); if (nEl) CF.note = nEl.value;
    if (window.PAAndroid && window.PAAndroid.voice) { AV.listening = true; U().render(); try { window.PAAndroid.voice(); } catch (e) { onVoice(null); } return; }
    var R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return;
    try {
      var rec = new R(), heard = ''; rec.lang = 'fr-FR'; rec.interimResults = false; rec.maxAlternatives = 1;
      rec.onresult = function (e) { heard = e.results[0][0].transcript; };
      rec.onend = function () { if (AV.listening) onVoice(heard); };
      rec.onerror = function (e) { AV.listening = false; CF.fb = e && (e.error === 'not-allowed' || e.error === 'service-not-allowed') ? 'Le micro est refusé. Autorise-le dans les réglages du navigateur, ou remplis les cases à la main.' : (e && e.error === 'no-speech' ? 'Je n’ai rien entendu. Réessaie en parlant près du micro.' : 'La dictée ne fonctionne pas ici (il faut une connexion internet). Remplis les cases à la main.'); U().render(); };
      AV.listening = true; rec.start(); U().render();
    } catch (e) { AV.listening = false; }
  }
  window.PA_HH_RESET = function () { CF.pos = null; CF.r1 = null; CF.r2 = null; CF.suited = false; CF.st = 40; CF.cx = 'unopened'; CF.op = null; CF.a = null; CF.res = 'pre'; CF.amt = ''; };
  window.PA_HH_VOICE = function (t) { var g = parseVoice(t); return { got: g, cf: JSON.parse(JSON.stringify(CF)) }; };
  document.addEventListener('change', function (e) { if (e.target && (e.target.id === 'hhDir' || e.target.id === 'hhFiles')) readFiles(e.target.files); if (e.target && e.target.getAttribute && e.target.getAttribute('data-hsel') === 'per' && e.target.value) { var m = e.target.value; AV.per = m === ymNow() ? 'cur' : m === ymPrev(ymNow()) ? 'prev' : m; U().render(); } });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-hact]') : null; if (!t) return;
    var a = t.getAttribute('data-hact'), v = t.getAttribute('data-v');
    if (a === 'tab') { AV.tab = v; AV.armClear = false; AV.tour = null; }
    else if (a === 'per') AV.per = v;
    else if (a === 'gper') AV.gper = v;
    else if (a === 'pmonth') { AV.per = v === ymNow() ? 'cur' : v === ymPrev(ymNow()) ? 'prev' : v; AV.tab = 'resume'; window.scrollTo(0, 0); }
    else if (a === 'bilanno') { var pn = window.PA.player(); if (pn) { pn.bilanSeen = v; window.PA.save(); } }
    else if (a === 'open') AV.open = AV.open === v ? null : v;
    else if (a === 'tour') { AV.tab = 'tournois'; AV.tour = v; AV.open = null; AV.xmsg = null; window.scrollTo(0, 0); }
    else if (a === 'tourback') { AV.tour = null; AV.xmsg = null; }
    else if (a === 'toursend') { var dbt = loadDB(), kh = tourHands(dbt, AV.tour || '').filter(function (x) { return x.log; }); if (!kh.length) AV.xmsg = 'Pas de gros coup (10 BB ou plus) à envoyer dans ce tournoi.'; else { sendHands(kh); return; } }
    else if (a === 'claude') {
      var tx2 = AV.claude || ''; if (!tx2) return;
      var go = function (ok) { AV.cmsg = ok ? 'Copié ! Claude s’ouvre : va dans ton projet « Poker Academy », nouvelle conversation, et colle (appui long › Coller, ou Ctrl+V).' : 'La copie automatique n’a pas marché : utilise « Enregistrer le paquet en fichier », puis joins le fichier dans Claude.'; U().render(); if (ok) window.PA_BILAN.openUrl('https://claude.ai/projects'); };
      try { if (window.PAAndroid && PAAndroid.copyText) { PAAndroid.copyText(tx2); go(true); } else navigator.clipboard.writeText(tx2).then(function () { go(true); }, function () { go(false); }); } catch (er2) { go(false); }
      return;
    }
    else if (a === 'claudefile') { var d0 = new Date(); deliver(AV.claude || '', 'tournoi-pour-claude-' + d0.toISOString().slice(0, 10) + '.txt'); AV.cmsg = AV.cmsg || 'Paquet enregistré : joins ce fichier dans une conversation de ton projet « Poker Academy » de l’appli Claude.'; U().render(); return; }
    else if (a === 'tourcopy') { var tx = AV.B ? AV.B.txt : ''; try { navigator.clipboard.writeText(tx).then(function () { AV.xmsg = 'Bilan copié : colle-le dans un message.'; U().render(); }, function () { AV.xmsg = tx; U().render(); }); } catch (er) { AV.xmsg = tx; } return; }
    else if (a === 'addnote') { var ta = document.getElementById('hn_' + v), txt = ta && ta.value.trim(); if (txt) { var db = loadDB(), x = findHand(db, v); if (x) { x.notes = x.notes || []; x.notes.push({ by: window.PA.player().pseudo, at: Date.now(), t: txt }); saveDB(db); } } }
    else if (a === 'sendnotes') { sendHands(loadDB().hands.filter(function (x) { return x.log && x.notes && x.notes.length; })); return; }
    else if (a === 'sendrecus') { sendHands(loadDB().recus || []); return; }
    else if (a === 'pfopen') { var rr = AV.pf && AV.pf.R[+t.getAttribute('data-v')]; if (rr && window.PA_SOLVER) window.PA_SOLVER.openExplorer(rr); return; }
    else if (a === 'clear') { if (!AV.armClear) AV.armClear = true; else { window.PA_HH.clear(); AV.armClear = false; AV.msg = null; AV.tab = 'resume'; } }
    else if (a === 'cf') {
      var k = t.getAttribute('data-k'), nEl = document.getElementById('cfNote'), aEl = document.getElementById('cfAmt');
      if (nEl) CF.note = nEl.value; if (aEl) CF.amt = aEl.value;
      CF.fb = null;
      if (k === 'st') CF.st = +v; else if (k === 'suited') CF.suited = v === 'true'; else CF[k] = v;
      if (k === 'pos' || k === 'cx') { CF.a = null; if (CF.op && CF.pos && POS_ALL.indexOf(CF.op) >= POS_ALL.indexOf(CF.pos)) CF.op = null; }
    }
    else if (a === 'cfSave') saveClub();
    else if (a === 'syncNow') { SY.msg = null; autoSync(true); }
    else if (a === 'share') { shareHand(v); return; }
    else if (a === 'shareClose') { var bx = document.getElementById('paShare'); if (bx) bx.remove(); return; }
    else if (a === 'shareAndroid') { try { window.PAAndroid.shareImage(AV.shareUrl.split(',')[1], AV.shareName); } catch (er) {} return; }
    else if (a === 'shareNative') { AV.shareCanvas.toBlob(function (bl) { var f = new File([bl], AV.shareName, { type: 'image/png' }); try { if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Une main de poker' }).catch(function () {}); } catch (er) {} }); return; }
    else if (a === 'opNew') { CA.tmpName = undefined; CA.tmpNote = undefined; CA.edit = 'new'; CA.prof = 'fan'; CA.f3 = ''; CA.armDel = false; }
    else if (a === 'opEdit') { CA.tmpName = undefined; CA.tmpNote = undefined; CA.edit = v; CA.prof = (opps().filter(function (o) { return o.id === v; })[0] || {}).prof; CA.f3 = (opps().filter(function (o) { return o.id === v; })[0] || {}).f3 || ''; CA.armDel = false; }
    else if (a === 'opProf') { var ne = document.getElementById('opName'), no = document.getElementById('opNote'); CA.prof = v; if (ne) CA.tmpName = ne.value; if (no) CA.tmpNote = no.value; }
    else if (a === 'opF3') { var ne3 = document.getElementById('opName'), no3 = document.getElementById('opNote'); CA.f3 = v; if (ne3) CA.tmpName = ne3.value; if (no3) CA.tmpNote = no3.value; }
    else if (a === 'opCancel') { CA.edit = null; CA.prof = null; CA.tmpName = undefined; CA.tmpNote = undefined; }
    else if (a === 'opSave') opSave();
    else if (a === 'opDel') { if (!CA.armDel) CA.armDel = true; else { var p0 = window.PA.player(); p0.opps = opps().filter(function (o) { return o.id !== CA.edit; }); window.PA.save(); CA.edit = null; CA.armDel = false; } }
    else if (a === 'cfDel') { var db2 = loadDB(); db2.hands = db2.hands.filter(function (x) { return x.id !== v; }); saveDB(db2); }
    else if (a === 'mic') { dictate(); return; }
    else if (a === 'src') AV.src = v;
    else if (a === 'range') { var d = AV.S && AV.S.dev[+v]; if (d && window.PA_UI_openRange) window.PA_UI_openRange({ sit: d.c.s, hand: d.x.h }); return; }
    U().render();
  });

  document.addEventListener('change', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-hfile') === 'mains' && t.files && t.files[0]) { var r = new FileReader(); r.onload = function () { importHands(String(r.result)); U().render(); }; r.readAsText(t.files[0]); } });
  if (window.PA_STORE) window.PA_STORE.whenReady(function () { setTimeout(function () { if (U() && U().render && window.PA.player()) U().render(); }, 0); });
  window.PA_CHARTS = { lineChart: lineChart, barChart: barChart, hbars: hbars, donut: donut };
  window.PA_HH = { compact: compact, parseSummary: parseSummary, homeBilan: homeBilan, addAppHands: addAppHands, appHand: appHand, moves: moves, flopInfo: flopInfo, parseFile: parseFile, parseHand: parseHand, preflopInfo: preflopInfo, compare: compare, importTexts: importTexts, loadDB: loadDB, saveDB: saveDB, stats: stats, leaks: leaks, pctOf: pctOf, positions: positions, handCode: handCode, ACT_FR: ACT_FR,
    view: view, opps: opps, OPP: OPP, leaksFor: function () { var db = loadDB(), p = window.PA.player(); return db.hands.length ? leaks(stats(db.hands, p.profile || 'perso')) : []; }, statsAll: function () { var db = loadDB(), p = window.PA.player(); return db.hands.length ? stats(db.hands, p.profile || 'perso') : null; }, clear: function () { if (window.PA_STORE) window.PA_STORE.del(key()); try { localStorage.removeItem(key()); } catch (e) {} } };
})();
