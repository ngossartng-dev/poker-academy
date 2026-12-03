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
    if (t === 'seats') return seatFig(f);
    return '';
  }
  function cardsTxt(hd) { return hd.replace('T', '10'); }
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
    if (t === 'seats') return seatFig(f);
    return '';
  }
  function cardsTxt(hd) { return hd.replace('T', '10'); }
  window.PA_LXFIG = { sec: secV2, fig: figHtml, seat: seatFig };
})();
