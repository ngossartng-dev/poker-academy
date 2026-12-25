/* Poker Academy : « Bilan de Yo » après le flop.
   tags(h)      : lit une main complète (format Winamax lu par analyse.js) et repère ce qui compte pour progresser
                  (gros pot perdu avec une paire, mise qui engage, 3-bet trop petit, valeur ratée, donk bets, bluffs risqués…).
                  Le résultat, court, est gardé avec la main (x.yb) : il voyage avec la sauvegarde vers le téléphone.
   report(H)    : rassemble les repères d’un tournoi en bilan rédigé.
   tourStats(H) : chiffres d’un tournoi pour la comparaison entre tournois.
   claudePack() : prépare le texte à coller dans Claude (projet « Poker Academy ») pour une analyse détaillée. */
(function () {
  'use strict';
  var ORD = ['SB', 'BB', 'UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN'];
  var SU = { s: '♠', h: '♥', d: '♦', c: '♣' };
  function R() { return window.PA_RIVER; }
  function ct(c) { return c ? c[0].replace('T', '10') + SU[c[1]] : '?'; }
  function cts(s) { return s ? (Array.isArray(s) ? s : s.split(' ')).map(ct).join(' ') : ''; }
  function bbf(x) { var r = Math.round(x * 10) / 10; return String(r).replace('.', ',') + ' BB'; }
  function sgn(x) { var r = Math.round(x * 10) / 10; return (r > 0 ? '+' : r < 0 ? '−' : '') + String(Math.abs(r)).replace('.', ',') + ' BB'; }
  function posL(p) { return (window.PA && PA.POS_LABEL && PA.POS_LABEL[p]) || p || '?'; }
  function cat(cards, board) {
    var E = R(); if (!E || !cards || !board || board.length < 3) return -1;
    try { return Math.floor(E.eval7(cards.concat(board).map(function (c) { return E.cid(c); })) / 371293); } catch (e) { return -1; }
  }
  // force réelle : ce que la main du joueur ajoute au tableau (une paire posée sur le tableau ne compte pas)
  function eff(cards, board) {
    var a = cat(cards, board); if (a < 0) return -1;
    var b = board.length >= 5 ? cat([], board) : (board.length >= 3 ? catBoard(board) : 0);
    return a > b ? a : 0;
  }
  function catBoard(board) { var n = {}, m = 0; board.forEach(function (c) { n[c[0]] = (n[c[0]] || 0) + 1; m = Math.max(m, n[c[0]]); }); return m >= 3 ? 3 : m === 2 ? 1 : 0; }
  function boardAt(h, s) { return h.board.slice(0, s === 'flop' ? 3 : s === 'turn' ? 4 : 5); }

  /* déroulé : pot, mise à payer et tapis avant chaque action */
  function walk(h) {
    var stack = {}, pot = 0, street = null, cur = {}, bet = 0, out = [], gone = {}, live = {};
    h.seats.forEach(function (s) { stack[s.name] = s.stack; });
    Object.keys(h.invest || {}).forEach(function (k) { pot += h.invest[k]; if (stack[k] !== undefined) stack[k] -= h.invest[k]; });
    h.acts.forEach(function (a) {
      if (a.s !== street) { street = a.s; cur = {}; bet = 0; }
      var prev = cur[a.p] || 0, add = 0;
      if (a.blind) add = a.to; else if (a.a === 'call' || a.a === 'bet') add = a.amt; else if (a.a === 'raise') add = (a.to || 0) - prev;
      var ev = { a: a, s: a.s, pot: pot, call: Math.max(0, bet - prev), st: stack[a.p] || 0, betBefore: bet };
      pot += add; stack[a.p] = (stack[a.p] || 0) - add; cur[a.p] = prev + add; bet = Math.max(bet, cur[a.p]);
      if (a.a === 'fold') gone[a.p] = 1; else live[a.p] = 1;
      var om = 0; Object.keys(stack).forEach(function (n) { if (n !== a.p && !gone[n] && live[n]) om = Math.max(om, stack[n]); });
      ev.potAfter = pot; ev.stAfter = stack[a.p]; ev.add = add; ev.oppMax = om; out.push(ev);
    });
    return out;
  }

  var VERB = { fold: 'se couche', check: 'checke', call: 'paie', bet: 'mise', raise: 'relance' };
  var TU = { fold: 'te couches', check: 'checkes', call: 'paies', bet: 'mises', raise: 'relances' };
  /* la ligne de jeu du héros, en clair (pour la liste des mains et pour Claude) */
  function line(h, W, hero) {
    var bb = h.bb, parts = [], st = null;
    W.forEach(function (e) {
      if (e.a.blind) return;
      if (e.s !== st && e.s !== 'pre') { st = e.s; var bd = boardAt(h, e.s); parts.push('| ' + { flop: 'flop', turn: 'turn', river: 'river' }[e.s] + ' ' + cts(e.s === 'flop' ? bd : bd.slice(-1))); }
      var who = e.a.p === hero ? 'MOI' : e.a.p;
      var amt = e.a.a === 'raise' ? ' à ' + bbf(e.a.to / bb) : (e.a.a === 'bet' || e.a.a === 'call') ? ' ' + bbf(e.add / bb) : '';
      if (e.a.a === 'fold' && e.a.p !== hero && e.s === 'pre') return; // les folds préflop des autres : sans intérêt
      parts.push(who + ' ' + VERB[e.a.a] + amt + (e.a.allin ? ' (tapis)' : '') + (e.a.a === 'bet' && e.pot ? ' [' + Math.round(e.add / e.pot * 100) + ' % du pot]' : ''));
    });
    var sh = Object.keys(h.shown).filter(function (n) { return n !== hero; }).map(function (n) { return n + ' montre ' + cts(h.shown[n]); });
    if (sh.length) parts.push('| abattage : ' + sh.join(', '));
    return parts.join(' · ').replace(/ · \| /g, ' | ');
  }

  function tags(h) {
    var hero = h.hero, bb = h.bb; if (!hero || !bb) return null;
    var W = walk(h), mine = W.filter(function (e) { return e.a.p === hero && !e.a.blind; });
    var start = 0; h.seats.forEach(function (s) { if (s.name === hero) start = s.stack; });
    var stBB = start / bb, cards = (h.cards || '').split(' '), pos = h.pos[hero];
    var net = ((h.won[hero] || 0) - ((h.total && h.total[hero]) || 0)) / bb;
    var pre = W.filter(function (e) { return e.s === 'pre' && !e.a.blind; });
    var raisers = pre.filter(function (e) { return e.a.a === 'raise' || e.a.a === 'bet'; }), lr = raisers.length ? raisers[raisers.length - 1].a.p : null;
    var folded = {}; W.forEach(function (e) { if (e.a.a === 'fold') folded[e.a.p] = 1; });
    var y = { e: [], st: Math.round(stBB) }, E = function (k, txt, cost, sev) { y.e.push({ k: k, t: txt, c: Math.round((cost || 0) * 10) / 10, v: sev || 1 }); };
    var sawFlop = h.acts.some(function (a) { return a.s === 'flop'; }) && !folded[hero] || W.some(function (e) { return e.s === 'flop' && e.a.p === hero; });
    var heroVP = mine.some(function (e) { return e.s === 'pre' && (e.a.a === 'call' || e.a.a === 'raise' || e.a.a === 'bet'); });
    // ligne de jeu : gardée pour les mains jouées et les gros pots
    var potBB = W.length ? W[W.length - 1].potAfter / bb : 0;
    if (heroVP || Math.abs(net) >= 5) y.ln = line(h, W, hero);
    y.pot = Math.round(potBB * 10) / 10;

    /* --- avant le flop --- */
    var first = mine.filter(function (e) { return e.s === 'pre'; })[0];
    if (first && first.a.a === 'raise') {
      var before = pre.slice(0, pre.indexOf(first)), rb = before.filter(function (e) { return e.a.a === 'raise' || e.a.a === 'bet'; });
      if (rb.length === 1 && !first.a.allin && first.a.to < start * 0.6 && stBB >= 25) {
        var op = rb[0], callers = before.slice(before.indexOf(op) + 1).filter(function (e) { return e.a.a === 'call'; }).length;
        var oop = ORD.indexOf(pos) < ORD.indexOf(h.pos[op.a.p]), want = (stBB >= 70 ? (oop ? 5 : 3.5) : (oop ? 4 : 3.25)) + callers, ratio = first.a.to / op.a.to;
        if (ratio < want - 0.6) E('small3b', '3-bet à ' + String(Math.round(ratio * 10) / 10).replace('.', ',') + ' fois l’ouverture ' + (oop ? 'hors de position' : 'en position') + (callers ? ' avec ' + callers + ' payeur' + (callers > 1 ? 's' : '') : '') + ' : la règle du club donne ' + String(want).replace('.', ',') + ' fois (' + bbf(op.a.to * want / bb) + '). Trop petit, tu donnes une bonne cote et tu joues le coup sans initiative claire.', Math.max(0, -net) * 0.3 + 1, 2);
      }
      // sous 20 BB : relancer puis payer un 3-bet, au lieu du tapis direct
      if (rb.length === 0 && stBB <= 20 && !first.a.allin && first.a.to < start * 0.6) {
        var nxt = mine.filter(function (e) { return e.s === 'pre'; })[1];
        if (nxt && nxt.a.a === 'call') E('shortOpen', 'Avec ' + bbf(stBB) + ', tu ouvres puis tu paies une relance : à ce tapis, c’est tapis directement (ou se coucher). Relancer petit puis payer te laisse sans jetons pour jouer après le flop.', Math.max(0, -net) * 0.4 + 1, 2);
      }
      if (rb.length === 0 && first.a.allin && stBB <= 12) E('goodShove', 'Tapis préflop à ' + bbf(stBB) + ' avec ' + cts(cards) + ' ' + posL(pos) + ' : la bonne décision à ce tapis' + (net < 0 ? ', même si le coup est perdu.' : '.'), 0, 0);
    }
    if (first && first.a.a === 'call' && pos === 'SB' && pre.slice(0, pre.indexOf(first)).some(function (e) { return e.a.a === 'raise'; }) && stBB >= 20)
      E('sbFlat', 'Payé une relance depuis la petite blinde avec ' + cts(cards) + ' : hors de position pour tout le coup, et la grosse blinde peut encore relancer. Depuis la SB, c’est 3-bet ou se coucher.', Math.max(0, -net) * 0.5 + 0.5, net < 0 ? 2 : 1);

    /* --- après le flop --- */
    var cbO = 0, cbM = 0, dkM = 0, dkF = 0;
    if (h.board.length >= 3 && mine.some(function (e) { return e.s !== 'pre'; })) {
      var fl = W.filter(function (e) { return e.s === 'flop'; });
      var lrActs = fl.filter(function (e) { return e.a.p === lr; }), heroFl = fl.filter(function (e) { return e.a.p === hero; });
      var firstBet = fl.filter(function (e) { return e.a.a === 'bet'; })[0];
      if (lr === hero && heroFl.length && (!firstBet || firstBet.a.p === hero)) { cbO = 1; if (firstBet && firstBet.a.p === hero) cbM = 1; }
      // donk bet : un payeur mise avant que le dernier relanceur ait parlé au flop
      if (lr && firstBet && firstBet.a.p !== lr && lrActs.length) {
        if (fl.indexOf(firstBet) < fl.indexOf(lrActs[0])) {
          if (firstBet.a.p === hero) { dkM = 1; E('donkMade', 'Donk bet : tu mises ' + bbf(firstBet.add / bb) + ' au flop ' + cts(boardAt(h, 'flop')) + ' avant le relanceur. À réserver aux tableaux qui t’avantagent nettement ; sinon, checke vers lui.', 0, 1); }
          else if (lr === hero) {
            dkF = 1; var resp = heroFl[0], pct = firstBet.pot ? firstBet.add / firstBet.pot : 1, odds = firstBet.add ? (firstBet.potAfter / firstBet.add) : 0;
            if (resp && resp.a.a === 'fold' && pct <= 0.36) E('foldDonk', firstBet.a.p + ' te fait une donk bet de ' + Math.round(pct * 100) + ' % du pot au flop ' + cts(boardAt(h, 'flop')) + ' et tu te couches avec ' + cts(cards) + ' : tu avais ' + String(Math.round(odds * 10) / 10).replace('.', ',') + ' contre 1. Une si petite mise se paie (ou se relance).', 1.5, 2);
            else E('donkFaced', firstBet.a.p + ' te fait une donk bet de ' + Math.round(pct * 100) + ' % du pot au flop ' + cts(boardAt(h, 'flop')) + ' ; tu ' + (resp ? TU[resp.a.a] : 'réponds') + '.', 0, 0);
          }
        }
      }
      // se coucher face à une toute petite mise (hors donk déjà notée)
      mine.forEach(function (e) {
        if (e.s === 'pre' || e.a.a !== 'fold' || !e.call) return;
        var odds = (e.pot) / e.call; if (odds >= 4 && !y.e.some(function (q) { return q.k === 'foldDonk'; })) E('foldCheap', 'Couché au ' + e.s + ' face à une mise de ' + bbf(e.call / bb) + ' dans un pot de ' + bbf((e.pot - e.call) / bb) + ' : tu avais ' + String(Math.round(odds * 10) / 10).replace('.', ',') + ' contre 1. Avec une telle cote, un tirage ou une petite paire suffit pour payer.', 1, 1);
      });
      // mise au turn qui engage tout le tapis avec une simple paire
      mine.forEach(function (e) {
        if (e.s !== 'turn' || (e.a.a !== 'bet' && e.a.a !== 'raise') || e.a.allin) return;
        var f = eff(cards, boardAt(h, 'turn'));
        var left = Math.min(e.stAfter, Math.max(0, e.oppMax - e.add)), potC = e.potAfter + Math.min(e.add, e.oppMax);
        if (f === 1 && left > 0 && left < potC && stBB >= 25)
          E('turnCommit', 'Au turn ' + cts(boardAt(h, 'turn')) + ', ta mise de ' + bbf(e.add / bb) + ' avec une paire ne laisse que ' + bbf(left / bb) + ' derrière pour un pot de ' + bbf(potC / bb) + ' s’il paie : tu es engagé pour la river. Avec une seule paire, mise plus petit ou checke pour contrôler le pot.', Math.max(0, -net) * 0.5 + 2, 3);
      });
      // gros pot perdu avec une paire (ou moins), tapis profond
      var lost = net <= -20 || (start && -net * bb >= start * 0.5);
      if (lost && stBB >= 25) {
        var fr = h.board.length >= 5 ? eff(cards, h.board) : eff(cards, h.board);
        var shown = Object.keys(h.shown).filter(function (n) { return n !== hero; }).map(function (n) { return cts(h.shown[n]); })[0];
        if (fr === 0) E('bigAir', 'Gros pot perdu (' + sgn(net) + ') sans main faite, avec ' + cts(cards) + ' sur ' + cts(h.board) + (shown ? ' contre ' + shown : '') + '. Quand ton tirage ne rentre pas ou que ton bluff est payé une fois, ralentis : ne remets pas des jetons sans main.', -net, 3);
        else if (fr === 1) E('bigPair', 'Gros pot perdu (' + sgn(net) + ') avec ' + cts(cards) + (fr === 1 ? ', une seule paire,' : ' sans paire,') + ' à ' + bbf(stBB) + ' de tapis sur ' + cts(h.board) + (shown ? ' contre ' + shown : '') + '. Une paire vaut rarement tout un tapis profond, surtout quand l’adversaire paie plusieurs fois : contrôle le pot, et couche-toi face à la grosse mise finale.', -net, 3);
      }
      // valeur ratée à la river
      var riv = mine.filter(function (e) { return e.s === 'river'; });
      if (h.board.length === 5 && riv.length) {
        var fv = eff(cards, h.board), rv = W.filter(function (e) { return e.s === 'river'; }), lastR = rv[rv.length - 1];
        var onlyCall = riv.every(function (e) { return e.a.a === 'call' || e.a.a === 'check'; }) && riv.some(function (e) { return e.a.a === 'call'; });
        var checkBehind = lastR && lastR.a.p === hero && lastR.a.a === 'check' && rv.every(function (e) { return e.a.a === 'check'; });
        if (fv >= 3 && (onlyCall || checkBehind) && riv[riv.length - 1].stAfter > 0)
          E('missedValue', 'Valeur ratée : ' + ['', '', '', 'brelan', 'quinte', 'couleur', 'full', 'carré', 'quinte flush'][fv] + ' avec ' + cts(cards) + ' sur ' + cts(h.board) + ', et tu ' + (onlyCall ? 'te contentes de payer' : 'checkes derrière') + '. Relance (ou mise) : c’est là que tu gagnes des jetons.', 2, 2);
      }
      // bluffs risqués
      var heroBets = function (s) { return mine.some(function (e) { return e.s === s && (e.a.a === 'bet' || e.a.a === 'raise'); }); };
      var calledBy = function (s) { return W.some(function (e) { return e.s === s && e.a.p !== hero && e.a.a === 'call'; }); };
      if (h.board.length === 5 && heroBets('flop') && heroBets('turn') && heroBets('river') && calledBy('flop') && calledBy('turn') && eff(cards, h.board) === 0)
        E('bluff3', 'Trois mises sans rien (' + cts(cards) + ' sur ' + cts(h.board) + ') contre un joueur qui avait déjà payé deux fois' + (net > 0 ? ' : ça a marché cette fois' : '') + '. Face à quelqu’un qui paie, bluffe moins et garde tes jetons.', net < 0 ? -net : 1, net < 0 ? 2 : 1);
      var nOpp = h.seats.filter(function (s) { return s.name !== hero && !W.some(function (e) { return e.s === 'pre' && e.a.p === s.name && e.a.a === 'fold'; }); }).length;
      if (cbM && nOpp >= 2 && eff(cards, boardAt(h, 'flop')) === 0 && !/^(A|K)/.test(cards[0][0] + cards[1][0]) && (cards[0][0] !== cards[1][0]))
        E('multiBluff', 'C-bet à ' + (nOpp + 1) + ' joueurs sans rien (' + cts(cards) + ' sur ' + cts(boardAt(h, 'flop')) + ') : à plusieurs, quelqu’un a souvent touché. Garde tes c-bets multiway pour les mains faites ou les gros tirages.', net < 0 ? -net : 0.5, 1);
      if (cards[0][0] === cards[1][0] && cbM && nOpp >= 2 && eff(cards, boardAt(h, 'flop')) === 1 && boardAt(h, 'flop').some(function (c) { return '23456789TJQKA'.indexOf(c[0]) > '23456789TJQKA'.indexOf(cards[0][0]); }))
        E('multiBluff', 'C-bet à ' + (nOpp + 1) + ' joueurs avec ' + cts(cards) + ' sous des cartes hautes (' + cts(boardAt(h, 'flop')) + ') : à plusieurs, ta paire est souvent battue. Checke et vois venir.', net < 0 ? -net : 0.5, 1);
      // ce qui est bien joué
      if (cbM && net > 0 && !h.sd) E('goodCbet', 'C-bet gagnante avec ' + cts(cards) + ' au flop ' + cts(boardAt(h, 'flop')) + ' (' + sgn(net) + ').', 0, 0);
      if (h.sd && net >= 10 && riv.some(function (e) { return e.a.a === 'bet' || e.a.a === 'raise'; })) E('goodValue', 'Mise de valeur à la river avec ' + cts(cards) + ', payée : ' + sgn(net) + '.', 0, 0);
    }
    y.cb = [cbO, cbM]; y.dk = [dkM, dkF];
    return y;
  }

  /* ---------- Bilan rédigé d’un tournoi ---------- */
  var BAD = { bigPair: 1, bigAir: 1, turnCommit: 1, small3b: 1, sbFlat: 1, shortOpen: 1, foldDonk: 1, foldCheap: 1 };
  var ADV = {
    bigPair: 'Tu perds tes jetons dans les gros pots joués avec une seule paire : contrôle la taille du pot et sache te coucher face à la grosse mise finale.',
    bigAir: 'Tu remets trop de jetons sans main faite quand ton tirage ou ton bluff ne passe pas : ralentis.',
    turnCommit: 'Tes mises au turn t’engagent trop vite avec une paire : mise plus petit ou checke pour garder la main sur le pot.',
    small3b: 'Tes 3-bets sont trop petits : 3 fois en position, 4 fois hors de position, plus 1 par payeur.',
    sbFlat: 'Tu paies trop depuis la petite blinde : 3-bet ou se coucher.',
    shortOpen: 'Sous 20 BB, passe au tapis-ou-se-coucher au lieu de relancer petit.',
    foldDonk: 'Tu te couches trop vite face aux petites mises : regarde la cote avant de jeter ta main.',
    foldCheap: 'Tu te couches trop vite face aux petites mises : regarde la cote avant de jeter ta main.',
    missedValue: 'Tu rates de la valeur avec tes très bonnes mains : relance à la river quand tu as brelan ou mieux.',
    bluff3: 'Tu bluffes trop contre des joueurs qui paient : garde tes barrels pour ceux qui se couchent.',
    multiBluff: 'Tes c-bets à plusieurs joueurs sans main sont risqués : à 3 ou plus, mise surtout pour la valeur.',
    donkMade: 'Tu fais des donk bets : checke plus souvent vers le relanceur.'
  };
  function group(L) {
    var by = {}, out = [];
    L.forEach(function (o) { var g = by[o.x.id]; if (!g) { g = by[o.x.id] = { x: o.x, e: { k: o.e.k, t: o.e.t, c: o.e.c, v: o.e.v }, more: [] }; out.push(g); } else { g.more.push(o.e.t); g.e.v = Math.max(g.e.v, o.e.v); g.e.c = Math.max(g.e.c, o.e.c); } });
    out.forEach(function (g) { if (g.more.length) g.e = { k: g.e.k, t: [g.e.t].concat(g.more).join(' — '), c: g.e.c, v: g.e.v }; });
    return out.sort(function (a, b) { return (b.e.v * 10 + b.e.c) - (a.e.v * 10 + a.e.c); });
  }
  function evs(H) { var L = []; H.forEach(function (x) { (x.yb && x.yb.e || []).forEach(function (e) { L.push({ e: e, x: x }); }); }); return L; }
  function report(H) {
    var withY = H.filter(function (x) { return x.yb; }); if (!withY.length) return null;
    var L = evs(H);
    var costly = group(L.filter(function (o) { return BAD[o.e.k]; }));
    var val = L.filter(function (o) { return o.e.k === 'missedValue'; });
    var dkm = L.filter(function (o) { return o.e.k === 'donkMade'; }), dkf = L.filter(function (o) { return o.e.k === 'donkFaced' || o.e.k === 'foldDonk'; });
    var bl = L.filter(function (o) { return o.e.k === 'bluff3' || o.e.k === 'multiBluff'; });
    var good = L.filter(function (o) { return /^good/.test(o.e.k); }).sort(function (a, b) { return b.x.net - a.x.net; });
    // à retenir : les deux défauts qui coûtent le plus (en jetons et en nombre)
    var w = {}; L.forEach(function (o) { if (ADV[o.e.k]) { var k = ADV[o.e.k]; w[k] = (w[k] || 0) + o.e.v * 3 + Math.min(o.e.c, 40); } });
    var keep = Object.keys(w).sort(function (a, b) { return w[b] - w[a]; }).slice(0, 2);
    return { n: H.length, cover: withY.length, costly: costly, val: val, dkm: dkm, dkf: dkf, bl: bl, good: good, keep: keep };
  }
  function tourStats(H) {
    var n = H.length, v = 0, r = 0, cbO = 0, cb = 0, sd = 0, sw = 0, dk = 0, bad = 0, net = 0, ok = 0;
    H.forEach(function (x) { v += x.v || 0; r += x.r || 0; sd += x.sd || 0; sw += x.sw || 0; net += x.net || 0; if (x.yb) { ok++; cbO += x.yb.cb[0]; cb += x.yb.cb[1]; dk += x.yb.dk[0]; x.yb.e.forEach(function (e) { if (BAD[e.k] && e.v >= 2) bad++; }); } });
    return { n: n, vp: n ? Math.round(v / n * 100) : null, pr: n ? Math.round(r / n * 100) : null, cb: ok ? [cb, cbO] : null, sd: [sw, sd], dk: ok ? dk : null, bad: ok ? bad : null, net: net, ok: ok };
  }
  // tendances sur plusieurs tournois
  function trends(groups) {
    var all = []; groups.forEach(function (g) { all = all.concat(g.H); });
    var w = {}, cnt = {}, tours = {};
    groups.forEach(function (g, gi) { evs(g.H).forEach(function (o) { if (ADV[o.e.k] && (BAD[o.e.k] || o.e.k === 'missedValue' || o.e.k === 'bluff3')) { var k = ADV[o.e.k]; w[k] = (w[k] || 0) + o.e.v * 3 + Math.min(o.e.c, 40); cnt[k] = (cnt[k] || 0) + 1; (tours[k] || (tours[k] = {}))[gi] = 1; } }); });
    var top = Object.keys(w).sort(function (a, b) { return w[b] - w[a]; }).slice(0, 2);
    var S = tourStats(all), msg = [];
    var rec = top.filter(function (t) { return Object.keys(tours[t]).length >= 2; });
    if (rec.length) msg.push('Ce qui revient d’un tournoi à l’autre : ' + rec.map(function (t) { return t.charAt(0).toLowerCase() + t.slice(1).replace(/\.$/, '') + ' (' + cnt[t] + ' fois, dans ' + Object.keys(tours[t]).length + ' tournois)'; }).join(' ; ') + '.');
    else if (top.length) msg.push('Pas encore de défaut qui revient d’un tournoi à l’autre. Le plus coûteux jusqu’ici : ' + top[0].charAt(0).toLowerCase() + top[0].slice(1));
    if (S.vp !== null && S.pr !== null && S.n >= 60 && S.vp - S.pr >= 7) msg.push('Tu joues ' + S.vp + ' % de tes mains mais n’en relances que ' + S.pr + ' % : ce sont des mains payées au lieu d’être relancées ou couchées, souvent depuis les blindes.');
    return msg;
  }

  /* ---------- Rendu ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function red(s) { return esc(s).replace(/(10|[2-9JQKA])([♥♦])/g, '<span class="bl-red">$1$2</span>'); }
  function item(o, showNet) {
    var x = o.x, head = cts(x.c) + ' · ' + posL(x.p) + ' · ' + Math.round(x.st) + ' BB';
    return '<div class="bl-it"><div class="small"><b>' + red(head) + '</b>' + (showNet !== false && x.net ? ' <span style="color:' + (x.net < 0 ? '#ff8080' : '#4fe08f') + '">' + sgn(x.net) + '</span>' : '') + '</div><div>' + red(o.e.t) + '</div>' +
      (x.yb && x.yb.ln ? '<details class="small muted"><summary>Le coup en entier</summary>' + red(x.yb.ln) + '</details>' : '') + '</div>';
  }
  function html(H) {
    var B = report(H); if (!B) return '<div class="card stack"><b>🎓 Bilan de Yo après le flop</b><div class="small muted">Ces mains ont été importées avant la v3.27 : réimporte le fichier du tournoi (ou ouvre l’appli PC, qui relit ton dossier Winamax) pour avoir le bilan complet.</div></div>';
    var o = '<div class="card stack"><b>🎓 Bilan de Yo après le flop</b>';
    if (B.cover < B.n) o += '<div class="small muted">' + B.cover + ' mains sur ' + B.n + ' analysées : réimporte le fichier pour les autres.</div>';
    if (B.keep.length) o += '<div class="bl-keep"><b>À retenir</b>' + B.keep.map(function (k) { return '<div>• ' + esc(k) + '</div>'; }).join('') + '</div>';
    o += '<b class="small">Ce qui t’a coûté le plus</b>' + (B.costly.length ? B.costly.slice(0, 6).map(function (q) { return item(q); }).join('') : '<div class="small muted">Rien de coûteux repéré : propre.</div>');
    o += '<b class="small">La valeur ratée</b>' + (B.val.length ? B.val.map(function (q) { return item(q); }).join('') : '<div class="small muted">Aucune très bonne main jouée trop timidement.</div>');
    o += '<b class="small">Les donk bets</b><div class="small">Faits : ' + B.dkm.length + ' · subis : ' + B.dkf.length + '</div>' + B.dkm.concat(B.dkf.filter(function (q) { return q.e.k === 'foldDonk'; })).map(function (q) { return item(q); }).join('');
    if (B.bl.length) o += '<b class="small">Les bluffs risqués</b>' + B.bl.map(function (q) { return item(q); }).join('');
    o += '<b class="small">Ce que tu as bien joué</b>' + (B.good.length ? B.good.slice(0, 4).map(function (q) { return item(q); }).join('') : '<div class="small muted">Pas de coup gagnant marquant après le flop.</div>');
    return o + '</div>';
  }
  // badge de l'univers du tournoi : bleu Étude Viroise (en ligne, club), gris Winamax
  function badge(etu) { return etu ? '<span class="uv-badge uv-bblue">ÉTUDE VIROISE</span>' : '<span class="uv-badge uv-bgrey">WINAMAX</span>'; }
  function compareHtml(groups) {
    var rows = groups.map(function (g) { var S = tourStats(g.H); return { g: g, S: S }; });
    var msg = trends(groups);
    var t = '<div class="card stack"><b>Comparaison de tes tournois</b><div style="overflow-x:auto"><table class="tbl" style="font-size:13px"><tr><th>Tournoi</th><th>Mains</th><th>Joué</th><th>Relancé</th><th>C-bet</th><th>Abattages gagnés</th><th>Donk</th><th>Coups chers</th></tr>' +
      rows.map(function (r) { var S = r.S; return '<tr data-hact="tour" data-v="' + esc(r.g.k) + '" style="cursor:pointer"><td style="white-space:nowrap"><b style="color:var(--gold)">›</b> ' + esc(r.g.name) + ' ' + badge(r.g.H[0] && r.g.H[0].etu) + '<div class="small muted">' + r.g.d.slice(0, 10).split('-').reverse().join('/') + '</div></td><td>' + S.n + '</td><td>' + S.vp + ' %</td><td>' + S.pr + ' %</td><td>' + (S.cb ? S.cb[0] + '/' + S.cb[1] : '—') + '</td><td>' + S.sd[0] + '/' + S.sd[1] + '</td><td>' + (S.dk === null ? '—' : S.dk) + '</td><td>' + (S.bad === null ? '—' : S.bad) + '</td></tr>'; }).join('') +
      '</table></div><div class="small muted">Joué / Relancé : part des mains jouées et relancées avant le flop. C-bet : mises de continuation faites / occasions. Donk : donk bets que tu as faites. Coups chers : erreurs coûteuses repérées par Yo. « — » : tournoi importé avant la v3.27, réimporte-le.</div></div>';
    return (msg.length && window.PA_UI ? window.PA_UI.yo(msg.join(' ')) : '') + t;
  }

  /* ---------- Paquet pour Claude ---------- */
  var RULES = [
    'Règles et habitudes du club VIPoker Vire Normandie (à prendre en compte) :',
    '- Ouverture standard à 2 BB (2,5 BB plus rare). Pas de limp, sauf petite blinde contre grosse blinde.',
    '- 3-bet : face à 2 BB, 7 BB en position et 10 BB hors de position à 70 BB et plus ; 6,5 BB et 8 BB de 40 à 70 BB ; tapis sous 40 BB ; plus 1 fois l’ouverture par payeur.',
    '- Sous 40 BB, pas de défense des blindes en payant : resteal à tapis ou se coucher (payer un tapis reste permis).',
    '- Face à une grosse relance, les petites paires (2-2 à 5-5) se couchent.',
    '- Tapis au bouton à 10 BB (range de Lionel « Yo », dès 11 BB) : 22+, A2s+, K2s+, Q4s+, J7s+, T7s+, 97s+, 87s, 76s, 65s, A2o+, K8o+, Q9o+, J9o+, T9o.'
  ];
  function claudePack(g, others) {
    var H = g.H, S = tourStats(H), sm = g.sm, me = g.hero || '';
    var t = ['Bonjour Claude, voici mon tournoi « ' + g.name + ' » du ' + g.d.slice(0, 10).split('-').reverse().join('/') + ' (exporté par l’appli Poker Academy).',
      'Fais-m’en une analyse détaillée de coach, en français et en langage simple :',
      '1) mes chiffres comparés à mes tournois précédents (tableau) ;',
      '2) mes donk bets (faits et subis) et ma réaction ;',
      '3) ce que j’ai mal joué, du coup le plus cher au moins cher, avec ce qu’il fallait faire (tailles de mise en BB et en jetons) ;',
      '4) la valeur ratée et les bluffs risqués ;',
      '5) ce que j’ai bien joué ;',
      '6) « À retenir » : les 2 points à travailler.',
      'Base-toi sur les règles du club ci-dessous et sur la range de Lionel. Dans les mains, « MOI » c’est moi (pseudo ' + me + ').', ''].concat(RULES).concat(['',
      'RÉSULTAT : ' + (sm && sm.place ? sm.place + 'e' + (sm.players ? ' sur ' + sm.players : '') : 'place inconnue') + ' · ' + S.n + ' mains · ' + sgn(S.net) + ' au total.',
      'MES CHIFFRES : joué ' + S.vp + ' %, relancé ' + S.pr + ' %, c-bet ' + (S.cb ? S.cb[0] + '/' + S.cb[1] : '?') + ', abattages gagnés ' + S.sd[0] + '/' + S.sd[1] + ', donk bets faits ' + (S.dk === null ? '?' : S.dk) + '.']);
    if (others && others.length) {
      t.push('', 'MES TOURNOIS PRÉCÉDENTS :');
      others.slice(0, 10).forEach(function (o) { var Q = tourStats(o.H); t.push('- ' + o.name + ' (' + o.d.slice(0, 10).split('-').reverse().join('/') + ') : ' + Q.n + ' mains, joué ' + Q.vp + ' %, relancé ' + Q.pr + ' %, c-bet ' + (Q.cb ? Q.cb[0] + '/' + Q.cb[1] : '?') + ', abattages gagnés ' + Q.sd[0] + '/' + Q.sd[1] + ', ' + sgn(Q.net)); });
    }
    var B = report(H);
    if (B && B.costly.length) { t.push('', 'CE QUE L’APPLI (YO) A DÉJÀ REPÉRÉ (à vérifier et approfondir) :'); B.costly.slice(0, 6).concat(B.val).forEach(function (q) { t.push('- ' + cts(q.x.c) + ' ' + q.x.p + ' : ' + q.e.t); }); }
    t.push('', 'LES MAINS (cartes, position, tapis au début de la main, déroulé) :');
    H.forEach(function (x, i) {
      if (!x.yb || !x.yb.ln) return;
      t.push('Main ' + (i + 1) + ' · niveau ' + (x.lv || '?') + ' (BB ' + x.bb + ') · ' + cts(x.c) + ' · ' + x.p + ' · ' + bbf(x.st) + ' · résultat ' + sgn(x.net) + '\n  ' + x.yb.ln);
    });
    var folds = H.filter(function (x) { return !x.v; }).length;
    t.push('(' + folds + ' autres mains couchées avant le flop sans rien investir.)');
    return t.join('\n');
  }
  function openUrl(u) {
    if (location.hostname === '127.0.0.1') { fetch('/api/open?u=' + encodeURIComponent(u)); return; }
    if (window.PAAndroid && PAAndroid.openUrl) { PAAndroid.openUrl(u); return; }
    window.open(u, '_blank', 'noopener');
  }
  window.PA_BILAN = { badge: badge, tags: tags, report: report, html: html, compareHtml: compareHtml, tourStats: tourStats, trends: trends, claudePack: claudePack, openUrl: openUrl, walk: walk, line: line };
})();
