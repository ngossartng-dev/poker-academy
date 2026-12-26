/* Poker Academy — rendu des leçons au nouveau format (v2) : blocs, schémas, encadrés. Partagé par l'appli (learn.js) et le PDF (pdf/build_pdf.js). */
(function () {
  'use strict';
  var PA = window.PA;
  /* ---------- mini-table : qui parle en premier / en dernier après le flop ---------- */
  var SEATS = ['SB', 'BB', 'UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN'];   // ordre de parole après le flop
  function seatFig(f) {
    if (!f || !f.seats) return '';
    var inH = f.seats, out = f.out || [], W = 360, H = 230, cx = 180, cy = 108, rx = 140, ry = 78, svg = '';
    // places autour de la table, le bouton en bas à droite, dans le sens des aiguilles d’une montre
    var ang = { BTN: 60, SB: 100, BB: 140, UTG: 180, 'UTG+1': 215, MP: 250, LJ: 285, HJ: 320, CO: 15 };
    var order = SEATS.filter(function (x) { return inH.indexOf(x) >= 0 && out.indexOf(x) < 0; });
    svg += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx - 34) + '" ry="' + (ry - 24) + '" fill="#0f5132" stroke="#c9a227" stroke-width="3"/>';
    SEATS.forEach(function (n) {
      var a = ang[n] * Math.PI / 180, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, i = order.indexOf(n), gone = out.indexOf(n) >= 0, on = inH.indexOf(n) >= 0;
      svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="21" fill="' + (on && !gone ? '#ffd23f' : '#2a2a2e') + '" stroke="' + (on ? '#ffd23f' : '#55555c') + '" stroke-width="2"' + (gone ? ' stroke-dasharray="4 3"' : '') + '/>';
      svg += '<text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" text-anchor="middle" font-size="' + (n.length > 3 ? 11 : 13) + '" font-weight="800" fill="' + (on && !gone ? '#111' : '#9a9aa2') + '">' + n + '</text>';
      if (gone) svg += '<line x1="' + (x - 14).toFixed(1) + '" y1="' + (y - 14).toFixed(1) + '" x2="' + (x + 14).toFixed(1) + '" y2="' + (y + 14).toFixed(1) + '" stroke="#e53935" stroke-width="3"/>';
      if (i >= 0) svg += '<circle cx="' + (x + 17).toFixed(1) + '" cy="' + (y - 17).toFixed(1) + '" r="11" fill="#111" stroke="#ffd23f" stroke-width="2"/><text x="' + (x + 17).toFixed(1) + '" y="' + (y - 12.5).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#ffd23f">' + (i + 1) + '</text>';
      if (n === 'BTN') svg += '<circle cx="' + (x - 26).toFixed(1) + '" cy="' + (y - 20).toFixed(1) + '" r="9" fill="#fff" stroke="#111"/><text x="' + (x - 26).toFixed(1) + '" y="' + (y - 16).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#111">D</text>';
    });
    var txt = order.join(' → ');
    return '<figure class="seatfig" style="margin:4px 0 6px;text-align:center"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Ordre de parole : ' + txt + '" style="width:100%;max-width:420px;height:auto">' + svg + '</svg>' +
      '<figcaption class="small" style="color:#ffd23f;font-weight:700">' + (f.when || 'Après le flop') + ' : ' + txt + (order.length ? ' · ' + order[order.length - 1] + ' a la position' : '') + '</figcaption></figure>';
  }
  /* ---------- Nouveau format de leçon (v2) : une idée par bloc, une phrase clé, un schéma, un encadré ---------- */
  var COLS = { rouge: ['#c62828', '#fff'], vert: ['#63e083', '#06280f'], bleu: ['#a9d2f7', '#0a2340'], gris: ['#3a3a42', '#d4d4da'], or: ['#ffd23f', '#1a1400'], cyan: ['#22c3e6', '#03222b'], orange: ['#ff8f3a', '#2a1200'] };
  function rs(x) { return String(x).replace(/([AKQJT2-9]|10)?([♥♦])/g, '<span style="color:#e5383b;font-weight:800">$1$2</span>'); }
  function secV2(s, lx, id, num) {
    return rs('<section class="lx-sec" id="' + id + '"><div class="lx-h"><b>' + num + '</b><h3>' + s.h + '</h3></div>' +
      (s.lead ? '<div class="lx-lead">' + lx(s.lead) + '</div>' : '') +
      (s.p || []).map(function (x, i) { return '<p>' + lx(x) + '</p>' + (s.figs && s.figs[i] ? seatFig(s.figs[i]) : ''); }).join('') +
      (s.fig || []).map(figHtml).join('') +
      (s.after || []).map(function (x) { return '<p>' + lx(x) + '</p>'; }).join('') +
      (s.warn ? '<div class="lx-box lx-warn"><span>Erreur classique</span><div>' + lx(s.warn) + '</div></div>' : '') +
      (s.retain ? '<div class="lx-box"><span>À retenir</span><div>' + lx(s.retain) + '</div></div>' : '') + '</section>');
  }
  function col(c) { return COLS[c] || [c, '#111']; }
  function figHtml(f) {
    var t = f.t, h = '';
    if (t === 'img') return '<figure class="lx-fig"><a href="' + f.src + '" target="_blank" rel="noopener"><img src="' + f.src + '" alt="' + (f.alt || '') + '" loading="lazy"></a>' + (f.cap ? '<figcaption>' + f.cap + '</figcaption>' : '') + '</figure>';
    if (t === 'chips') return '<div class="lx-chips' + (f.light ? ' light' : '') + '">' + f.items.map(function (x) { var c = col(x.c); return '<div><i style="background:' + c[0] + (x.line ? ';height:6px;border-radius:3px;width:34px' : '') + '"></i><span>' + x.t + '</span>' + (x.v ? '<em>' + x.v + '</em>' : '') + '</div>'; }).join('') + '</div>';
    if (t === 'bars') {
      var mx = f.max || 100;
      h = f.title ? '<div class="lx-ft">' + f.title + '</div>' : '';
      h += f.rows.map(function (r) { var c = col(r.c || 'or'); return '<div class="lx-bar"><div class="lx-bl"><b>' + r.l + '</b>' + (r.s ? '<small>' + r.s + '</small>' : '') + '</div><div class="lx-bt"><i style="width:' + Math.max(2, Math.min(100, r.v / mx * 100)).toFixed(1) + '%;background:' + c[0] + '"></i></div><div class="lx-bv">' + String(r.v).replace('.', ',') + (f.unit === undefined ? ' %' : f.unit) + '</div></div>'; }).join('');
      return '<figure class="lx-card">' + h + (f.cap ? '<figcaption>' + f.cap + '</figcaption>' : '') + '</figure>';
    }
    if (t === 'cards') return '<div class="lx-cards' + (f.cols === 1 ? ' one' : '') + '">' + f.items.map(function (x) { var c = col(x.c || 'or'); return '<div class="lx-cd" style="border-top-color:' + c[0] + '">' + (x.k ? '<small>' + x.k + '</small>' : '') + '<b>' + x.t + '</b>' + (x.tag ? '<span class="lx-tag" style="background:' + c[0] + ';color:' + c[1] + '">' + x.tag + '</span>' : '') + (x.p ? '<p>' + x.p + '</p>' : '') + '</div>'; }).join('') + '</div>';
    if (t === 'steps') return '<div class="lx-steps">' + f.items.map(function (x, i) { return '<div><b>' + (i + 1) + '</b><span>' + x + '</span></div>'; }).join('<i>›</i>') + '</div>';
    if (t === 'ex') return '<div class="lx-ex">' + (f.title ? '<div class="lx-ft">' + f.title + '</div>' : '') + f.rows.map(function (r, i) { var c = col(r.c || 'or'); return '<div class="lx-exr"><div class="lx-exh"><small>Exemple ' + (i + 1) + '</small><b>' + r.sit + '</b>' + (r.hand ? '<span class="lx-hand">' + cardsTxt(r.hand) + '</span>' : '') + '</div><ol>' + r.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><div class="lx-ans"><span class="lx-tag" style="background:' + c[0] + ';color:' + c[1] + '">' + r.ans + '</span>' + (r.why ? '<small>' + r.why + '</small>' : '') + '</div></div>'; }).join('') + '</div>';
    if (t === 'grid') {
      var set = {}; window.PA.expand(f.hands).forEach(function (x) { set[x] = 1; });
      var R = 'AKQJT98765432', c = col(f.c || 'cyan'), n = 0, g = '';
      for (var i = 0; i < 13; i++) for (var j = 0; j < 13; j++) {
        var hd = i === j ? R[i] + R[j] : (i < j ? R[i] + R[j] + 's' : R[j] + R[i] + 'o'), on = set[hd];
        if (on) n += i === j ? 6 : (i < j ? 4 : 12);
        g += '<i style="' + (on ? 'background:' + c[0] + ';color:' + c[1] : '') + '">' + hd.slice(0, 2).replace(/T/g, '10') + (hd.length > 2 ? '<sub>' + hd[2] + '</sub>' : '') + '</i>';
      }
      return '<figure class="lx-card">' + (f.title ? '<div class="lx-ft">' + f.title + ' <em>' + String((n / 1326 * 100).toFixed(1)).replace('.', ',') + ' %</em></div>' : '') + '<div class="lx-grid">' + g + '</div>' + (f.cap ? '<figcaption>' + f.cap + '</figcaption>' : '') + '</figure>';
    }
    if (t === 'bvb') {
      var B = window.PA_BVB; if (!B) return '';
      var node = f.node || 'sb', band = f.band || 'deep', str = node === 'sb' ? B.sb[band] : B.bb[band][node];
      var LB = { sb: { F: ['gris', 'Se coucher'], L: ['vert', 'Compléter'], R: ['orange', band === 'deep' ? 'Relancer 3,5 BB' : 'Relancer'], A: ['cyan', 'Tapis'] }, limp: { C: ['vert', 'Checker'], R: ['orange', 'Relancer'], A: ['cyan', 'Tapis'] }, raise: { F: ['gris', 'Se coucher'], C: ['vert', 'Payer'], R: ['orange', '3-bet'], A: ['cyan', 'Tapis'] }, shove: { F: ['gris', 'Se coucher'], C: ['vert', 'Payer'] } }[node];
      var R2 = 'AKQJT98765432', pc = (B.pct[band] || {})[node] || {}, g2 = '';
      for (var a = 0; a < 13; a++) for (var b2 = 0; b2 < 13; b2++) {
        var hd2 = a === b2 ? R2[a] + R2[b2] : (a < b2 ? R2[a] + R2[b2] + 's' : R2[b2] + R2[a] + 'o'), k = str.charAt(B.hands.indexOf(hd2)), cc = col((LB[k] || ['gris'])[0]);
        g2 += '<i style="background:' + cc[0] + ';color:' + cc[1] + '">' + hd2.slice(0, 2).replace(/T/g, '10') + (hd2.length > 2 ? '<sub>' + hd2[2] + '</sub>' : '') + '</i>';
      }
      var lg = Object.keys(LB).filter(function (k) { return pc[k] !== undefined && (pc[k] > 0 || k === 'F'); }).map(function (k) { var cc = col(LB[k][0]); return '<div><i style="background:' + cc[0] + '"></i><span>' + LB[k][1] + '</span><em>' + String(pc[k]).replace('.', ',') + ' %</em></div>'; }).join('');
      return '<figure class="lx-card">' + (f.title ? '<div class="lx-ft">' + f.title + '</div>' : '') + '<div class="lx-grid">' + g2 + '</div><div class="lx-chips">' + lg + '</div>' + (f.cap ? '<figcaption>' + f.cap + '</figcaption>' : '') + '</figure>';
    }
    /* jauge animée : la barre passe de la valeur a à la valeur b (peut traverser le zéro) */
    if (t === 'gauge') {
      var gmin = f.min || 0, gmax = f.max || 100, span = gmax - gmin, z = (0 - gmin) / span * 100, gu = f.unit === undefined ? ' %' : f.unit;
      var pos = function (v) { var x = (v - gmin) / span * 100; return v >= 0 ? [z, x - z] : [x, z - x]; };
      var fmtv = function (v) { return (v > 0 && gmin < 0 ? '+' : '') + String(v).replace('.', ',') + gu; };
      h = f.title ? '<div class="lx-ft">' + f.title + '</div>' : '';
      h += f.rows.map(function (r, i) {
        var a = pos(r.a), b = pos(r.b), c0 = col(r.c || 'rouge')[0], c1 = col(r.c2 || r.c || 'vert')[0];
        return '<div class="lx-bar lx-gbar"><div class="lx-bl"><b>' + r.l + '</b>' + (r.s ? '<small>' + r.s + '</small>' : '') + '</div>' +
          '<div class="lx-gt">' + (gmin < 0 ? '<u style="left:' + z.toFixed(1) + '%"></u>' : '') + '<i style="--l0:' + a[0].toFixed(1) + '%;--w0:' + Math.max(.6, a[1]).toFixed(1) + '%;--c0:' + c0 + ';--c1:' + c1 + ';left:' + b[0].toFixed(1) + '%;width:' + Math.max(.6, b[1]).toFixed(1) + '%;background:' + c1 + ';animation-delay:' + (0.4 + i * 0.5).toFixed(1) + 's"></i></div>' +
          '<div class="lx-bv lx-gv"><s>' + fmtv(r.a) + '</s><b>' + fmtv(r.b) + '</b></div></div>';
      }).join('');
      if (f.legend) h += '<div class="lx-glg"><span><i style="background:' + col(f.legend[0][1])[0] + '"></i>' + f.legend[0][0] + '</span><span>→</span><span><i style="background:' + col(f.legend[1][1])[0] + '"></i>' + f.legend[1][0] + '</span></div>';
      return '<figure class="lx-card lx-anim">' + h + (f.cap ? '<figcaption>' + f.cap + '</figcaption>' : '') + '</figure>';
    }
    /* courbe animée : une ou plusieurs séries qui se dessinent */
    if (t === 'curve') {
      var W = 640, Hc = 360, L0 = 58, R0 = 22, T0 = 30, B0 = 70, pw = W - L0 - R0, ph = Hc - T0 - B0, nx = f.x.length, ymax = f.ymax || 100, cu = f.unit === undefined ? ' %' : f.unit;
      var X = function (i) { return L0 + (nx === 1 ? pw / 2 : i * pw / (nx - 1)); }, Y = function (v) { return T0 + ph - v / ymax * ph; };
      var sv = '', step = f.ystep || ymax / 4;
      for (var yv = 0; yv <= ymax + 1e-9; yv += step) sv += '<line x1="' + L0 + '" x2="' + (W - R0) + '" y1="' + Y(yv).toFixed(1) + '" y2="' + Y(yv).toFixed(1) + '" stroke="#3a3a44" stroke-width="1"/><text x="' + (L0 - 6) + '" y="' + (Y(yv) + 4).toFixed(1) + '" text-anchor="end" font-size="16" fill="#9a9aa2">' + String(Math.round(yv * 10) / 10).replace('.', ',') + cu + '</text>';
      (f.zones || []).forEach(function (zn) { sv += '<rect x="' + X(zn.from).toFixed(1) + '" y="' + T0 + '" width="' + (X(zn.to) - X(zn.from)).toFixed(1) + '" height="' + ph + '" fill="' + col(zn.c || 'or')[0] + '" opacity=".12"/><text x="' + ((X(zn.from) + X(zn.to)) / 2).toFixed(1) + '" y="' + (T0 + ph - 8) + '" text-anchor="middle" font-size="16" font-weight="800" fill="' + col(zn.c || 'or')[0] + '">' + zn.t + '</text>'; });
      f.x.forEach(function (lb, i) { var parts = String(lb).split('|'); sv += '<text x="' + X(i).toFixed(1) + '" y="' + (Hc - B0 + 22) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#d4d4da">' + parts[0] + '</text>' + (parts[1] ? '<text x="' + X(i).toFixed(1) + '" y="' + (Hc - B0 + 42) + '" text-anchor="middle" font-size="14" fill="#9a9aa2">' + parts[1] + '</text>' : ''); });
      f.series.forEach(function (se, k) {
        var cc = col(se.c || 'or')[0], d = se.v.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
        sv += '<path d="' + d + ' L' + X(nx - 1).toFixed(1) + ' ' + Y(0).toFixed(1) + ' L' + X(0).toFixed(1) + ' ' + Y(0).toFixed(1) + ' Z" fill="' + cc + '" opacity=".10" class="lx-fade" style="animation-delay:' + (1.2 + k * 1.4).toFixed(1) + 's"/>';
        sv += '<path d="' + d + '" fill="none" stroke="' + cc + '" stroke-width="' + (k ? 3 : 4) + '" stroke-linejoin="round" stroke-linecap="round"' + (se.dash ? ' stroke-dasharray="7 6"' : '') + ' pathLength="1" class="' + (se.dash ? 'lx-fade' : 'lx-draw') + '" style="animation-delay:' + (k * 1.4).toFixed(1) + 's"/>';
        se.v.forEach(function (v, i) { sv += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="5" fill="#111" stroke="' + cc + '" stroke-width="3" class="lx-fade" style="animation-delay:' + (k * 1.4 + 0.15 * i + 0.3).toFixed(2) + 's"/>' + (se.labels !== false ? '<text x="' + X(i).toFixed(1) + '" y="' + (Y(v) + (k ? 24 : -12)).toFixed(1) + '" text-anchor="middle" font-size="16" font-weight="800" fill="' + cc + '" class="lx-fade" style="animation-delay:' + (k * 1.4 + 0.15 * i + 0.4).toFixed(2) + 's">' + (se.lab ? se.lab[i] : String(v).replace('.', ',')) + '</text>' : ''); });
      });
      var lg2 = '<div class="lx-chips">' + f.series.map(function (se) { return '<div><i style="background:' + col(se.c || 'or')[0] + ';height:6px;border-radius:3px;width:34px"></i><span>' + se.l + '</span></div>'; }).join('') + '</div>';
      return '<figure class="lx-card lx-anim">' + (f.title ? '<div class="lx-ft">' + f.title + '</div>' : '') + '<svg viewBox="0 0 ' + W + ' ' + Hc + '" style="width:100%;height:auto" role="img" aria-label="' + (f.title || '') + '">' + sv + '</svg>' + lg2 + (f.cap ? '<figcaption>' + f.cap + '</figcaption>' : '') + '</figure>';
    }
    /* grille en plusieurs couleurs, avec onglets pour comparer deux ranges */
    if (t === 'mgrid') {
      var uid = 'mg' + (++MGN), views = f.views, R3 = 'AKQJT98765432';
      var tabs = views.length > 1 ? views.map(function (v, i) { return '<input type="radio" name="' + uid + '" id="' + uid + i + '"' + (i ? '' : ' checked') + '>'; }).join('') + '<div class="lx-mgt">' + views.map(function (v, i) { return '<label for="' + uid + i + '">' + v.l + '</label>'; }).join('') + '</div>' : '';
      var body = views.map(function (v, vi) {
        var own = {}, cnt = v.groups.map(function () { return 0; });
        v.groups.forEach(function (g, gi) { window.PA.expand(g.h).forEach(function (x) { if (own[x] === undefined) own[x] = gi; }); });
        var g3 = '';
        for (var a = 0; a < 13; a++) for (var b = 0; b < 13; b++) {
          var hd = a === b ? R3[a] + R3[b] : (a < b ? R3[a] + R3[b] + 's' : R3[b] + R3[a] + 'o'), gi = own[hd], st = '';
          if (gi !== undefined) { var cc = col(v.groups[gi].c); st = 'background:' + cc[0] + ';color:' + cc[1] + ';'; cnt[gi] += a === b ? 6 : (a < b ? 4 : 12); }
          g3 += '<i style="' + st + 'animation-delay:' + ((a + b) * 0.035).toFixed(3) + 's">' + hd.slice(0, 2).replace(/T/g, '10') + (hd.length > 2 ? '<sub>' + hd[2] + '</sub>' : '') + '</i>';
        }
        var lg3 = '<div class="lx-chips">' + v.groups.map(function (g, gi) { return '<div><i style="background:' + col(g.c)[0] + '"></i><span>' + g.l + '</span><em>' + String((cnt[gi] / 1326 * 100).toFixed(1)).replace('.', ',') + ' %</em></div>'; }).join('') + '</div>';
        return '<div class="lx-mgv">' + (views.length > 1 ? '<div class="lx-mgn">' + v.l + '</div>' : '') + '<div class="lx-grid lx-wave">' + g3 + '</div>' + lg3 + (v.note ? '<div class="small muted">' + v.note + '</div>' : '') + '</div>';
      }).join('');
      return '<figure class="lx-card lx-mg">' + (f.title ? '<div class="lx-ft">' + f.title + '</div>' : '') + tabs + '<div class="lx-mgvs">' + body + '</div>' + (f.cap ? '<figcaption>' + f.cap + '</figcaption>' : '') + '</figure>';
    }
    if (t === 'seats') return seatFig(f);
    return '';
  }
  var MGN = 0;
  function cardsTxt(hd) { return hd.replace('T', '10'); }

  /* animations des schémas : elles démarrent quand le schéma arrive à l’écran */
  if (typeof document !== 'undefined' && document.body !== undefined && typeof MutationObserver !== 'undefined') {
    var io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('lx-on'); io.unobserve(e.target); } }); }, { threshold: 0.15 }) : null;
    var scan = function () { var els = document.querySelectorAll('.lx-card:not(.lx-seen),.lx-cards:not(.lx-seen)'); for (var i = 0; i < els.length; i++) { els[i].classList.add('lx-seen'); if (io) io.observe(els[i]); else els[i].classList.add('lx-on'); } };
    var start = function () { scan(); new MutationObserver(function () { scan(); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
  window.PA_LXFIG = { sec: secV2, fig: figHtml, seat: seatFig };
})();
