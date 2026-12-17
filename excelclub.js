/* Poker Academy v4.1 — le tableau Excel du club (« version académique ») fabriqué dans l’appli.
   Trois onglets, comme le tableau du club : Classement (général à gauche, chaque tournoi du 1er au dernier à droite),
   Saisie (les rangs de chaque manche, cases jaunes) et Barème. Toutes les cases sont des formules Excel ; leurs valeurs
   sont aussi écrites dans le fichier, pour qu’il s’affiche juste même sur un téléphone qui ne calcule pas.
   Couleurs : vert, bleu, orange pour le 1er, le 2e et le 3e du classement général, sur leur ligne à gauche et à leur
   place dans chaque tournoi. À égalité de points, la meilleure place moyenne passe devant. Deep : en-tête or. */
(function () {
  'use strict';
  function L() { return window.PA_LEAGUE; }
  // tournois joués et place moyenne avant la reprise du 18/11/2026 (tableau du club de Nicolas)
  var BEFORE = { 2026: { MONPIERROT: [10, 5.2], YO: [10, 6.3], VILVOORD: [10, 6.4], ENFANT2FISH: [9, 7.0], JR: [7, 5.3], ENFANT2GUETTO: [8, 6.6], ENFANT2COEUR: [9, 6.9], BASTOSS: [10, 8.8], NARUTI: [7, 7.7], TA_1_PB: [6, 7.0], POOLSHARKS: [9, 8.7], SIM: [7, 8.1], KAKTUSSE: [7, 8.4], JOHNY: [6, 8.0], BANEEST: [5, 6.6], VINCENT: [7, 9.6], UNDERTAKER: [6, 8.2], PALLIX: [5, 9.8], GREG: [3, 4.3], AIGLEFOUR: [7, 11.1], JUJU: [1, 11.0], NARDOS: [1, 11.0], ROBIN: [1, 16.0], MACHINEGUN: [1, 12.0], ANNAELLE: [1, 17.0] } };
  var NICE = { MONPIERROT: 'MonPierrot', YO: 'Yo', VILVOORD: 'Vilvoord', ENFANT2FISH: 'Enfant2Fish', JR: 'Jr', ENFANT2GUETTO: 'Enfant2Guetto', ENFANT2COEUR: 'Enfant2Coeur', BASTOSS: 'Bastoss', NARUTI: 'Naruti', TA_1_PB: 'Ta_1_Pb', POOLSHARKS: 'PoolSharks', SIM: 'Sim', KAKTUSSE: 'KakTusse', JOHNY: 'Johny', BANEEST: 'Baneest', VINCENT: 'Vincent', UNDERTAKER: 'Undertaker', PALLIX: 'Pallix', GREG: 'Greg', AIGLEFOUR: 'AigleFour', JUJU: 'Juju', NARDOS: 'Nardos', ROBIN: 'Robin', MACHINEGUN: 'MachineGun', ANNAELLE: 'Annaelle', PTICHAT: 'PtiChat' };
  function up(n) { return String(n || '').trim().toUpperCase(); }
  function nice(n) { var k = up(n); return NICE[k] || (k.charAt(0) + k.slice(1).toLowerCase()); }
  function col(i) { var s = ''; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; } // 1 = A
  function xe(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  function serial(iso) { var p = iso.split('-').map(Number); return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - Date.UTC(1899, 11, 30)) / 864e5); }
  function r2(x) { return Math.round(x * 1e6) / 1e6; }

  /* ---------- styles (registre : chaque combinaison devient un xf) ---------- */
  var FONTS, FILLS, BORDERS, XFS, XK;
  function resetStyles() {
    FONTS = ['<font><sz val="10"/><name val="Arial"/></font>']; FILLS = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
    BORDERS = ['<border><left/><right/><top/><bottom/><diagonal/></border>']; XFS = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>']; XK = { '': 0 };
  }
  function reg(arr, x) { var i = arr.indexOf(x); if (i < 0) { arr.push(x); i = arr.length - 1; } return i; }
  var NUMF = { date: 165, n2: 166, n1: 167 };
  // o : { b gras, i italique, c couleur texte, sz, fill, bd:'t' (fin) | 'L' (épais à gauche) | 'R' (épais à droite), al:'center'|'left'|'right', wrap, nf }
  function S(o) {
    o = o || {}; var key = JSON.stringify(o); if (XK[key] !== undefined) return XK[key];
    var f = reg(FONTS, '<font>' + (o.b ? '<b/>' : '') + (o.i ? '<i/>' : '') + '<sz val="' + (o.sz || 10) + '"/>' + (o.c ? '<color rgb="' + o.c + '"/>' : '') + '<name val="Arial"/></font>');
    var fi = o.fill ? reg(FILLS, '<fill><patternFill patternType="solid"><fgColor rgb="' + o.fill + '"/><bgColor rgb="' + o.fill + '"/></patternFill></fill>') : 0;
    var th = '<color rgb="FFBFBFBF"/>', tk = '<color rgb="FF000000"/>';
    var bd = o.bd ? reg(BORDERS, '<border><left style="' + (o.bd === 'L' ? 'medium' : 'thin') + '">' + (o.bd === 'L' ? tk : th) + '</left><right style="' + (o.bd === 'R' ? 'medium' : 'thin') + '">' + (o.bd === 'R' ? tk : th) + '</right><top style="thin">' + th + '</top><bottom style="thin">' + th + '</bottom><diagonal/></border>') : 0;
    var nf = o.nf ? NUMF[o.nf] : 0;
    var x = '<xf numFmtId="' + nf + '" fontId="' + f + '" fillId="' + fi + '" borderId="' + bd + '" xfId="0" applyFont="1"' + (fi ? ' applyFill="1"' : '') + (bd ? ' applyBorder="1"' : '') + (nf ? ' applyNumberFormat="1"' : '') +
      (o.al || o.wrap ? ' applyAlignment="1"><alignment' + (o.al ? ' horizontal="' + o.al + '"' : '') + ' vertical="center"' + (o.wrap ? ' wrapText="1"' : '') + '/></xf>' : '/>');
    XFS.push(x); XK[key] = XFS.length - 1; return XK[key];
  }
  var COL3 = { 1: 'FF70AD47', 2: 'FF00B0F0', 3: 'FFFFC000' }, GOLD = 'FFE8B84A', INP = 'FFFFF2CC', DARK = 'FF1F1F23', ALT = ['FFFFFFFF', 'FFEDEDED'], BLUEF = 'FF0000FF';
  function stylesXml() {
    var dx = [COL3[1], COL3[2], COL3[3], 'FFFFFFFF', GOLD].map(function (c, i) { return '<dxf>' + (i < 3 ? '<font><b/></font>' : i === 3 ? '<font><b val="0"/></font>' : '') + '<fill><patternFill patternType="solid"><fgColor rgb="' + c + '"/><bgColor rgb="' + c + '"/></patternFill></fill></dxf>'; }).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="3"><numFmt numFmtId="165" formatCode="dd/mm/yy"/><numFmt numFmtId="166" formatCode="0.##;-0.##;0"/><numFmt numFmtId="167" formatCode="0.0"/></numFmts>' +
      '<fonts count="' + FONTS.length + '">' + FONTS.join('') + '</fonts><fills count="' + FILLS.length + '">' + FILLS.join('') + '</fills><borders count="' + BORDERS.length + '">' + BORDERS.join('') + '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + XFS.length + '">' + XFS.join('') + '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="5">' + dx + '</dxfs></styleSheet>';
  }
  var DXF = { 1: 0, 2: 1, 3: 2, white: 3, gold: 4 };

  /* ---------- feuille : cellules (valeur, formule, style) ---------- */
  function Sheet(name) { return { name: name, cells: {}, merges: [], cf: [], dv: [], widths: {}, heights: {}, freeze: null, hidden: {}, land: true }; }
  // c : { v (nombre ou texte), f (formule sans =), s (style), t:'d' date }
  function put(sh, r, c, cell) { (sh.cells[r] = sh.cells[r] || {})[c] = cell; }
  function cellXml(ref, c) {
    var s = c.s ? ' s="' + c.s + '"' : '', v = c.v;
    if (c.f) {
      var fx = '<f>' + xe(c.f) + '</f>';
      if (v === '' || v === null || v === undefined) return '<c r="' + ref + '"' + s + ' t="str">' + fx + '<v></v></c>';
      return typeof v === 'number' ? '<c r="' + ref + '"' + s + '>' + fx + '<v>' + r2(v) + '</v></c>' : '<c r="' + ref + '"' + s + ' t="str">' + fx + '<v>' + xe(v) + '</v></c>';
    }
    if (v === '' || v === null || v === undefined) return '<c r="' + ref + '"' + s + '/>';
    return typeof v === 'number' ? '<c r="' + ref + '"' + s + '><v>' + r2(v) + '</v></c>' : '<c r="' + ref + '"' + s + ' t="inlineStr"><is><t xml:space="preserve">' + xe(v) + '</t></is></c>';
  }
  function sheetXml(sh) {
    var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>';
    x += '<sheetViews><sheetView workbookViewId="0"' + (sh.grid === false ? ' showGridLines="0"' : '') + '>';
    if (sh.freeze) x += '<pane xSplit="' + (sh.freeze[1] - 1) + '" ySplit="' + (sh.freeze[0] - 1) + '" topLeftCell="' + col(sh.freeze[1]) + sh.freeze[0] + '" activePane="bottomRight" state="frozen"/>';
    x += '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="13"/>';
    var wk = Object.keys(sh.widths).map(Number).sort(function (a, b) { return a - b; });
    if (wk.length) x += '<cols>' + wk.map(function (k) { return '<col min="' + k + '" max="' + k + '" width="' + sh.widths[k] + '" customWidth="1"' + (sh.hidden[k] ? ' hidden="1"' : '') + '/>'; }).join('') + '</cols>';
    x += '<sheetData>';
    Object.keys(sh.cells).map(Number).sort(function (a, b) { return a - b; }).forEach(function (r) {
      var row = sh.cells[r]; x += '<row r="' + r + '"' + (sh.heights[r] ? ' ht="' + sh.heights[r] + '" customHeight="1"' : '') + '>';
      Object.keys(row).map(Number).sort(function (a, b) { return a - b; }).forEach(function (c) { x += cellXml(col(c) + r, row[c]); });
      x += '</row>';
    });
    x += '</sheetData>';
    if (sh.merges.length) x += '<mergeCells count="' + sh.merges.length + '">' + sh.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>';
    var pr = 0; sh.cf.forEach(function (c) { x += '<conditionalFormatting sqref="' + c.ref + '">' + c.rules.map(function (ru) { return '<cfRule type="expression" dxfId="' + ru.dxf + '" priority="' + (++pr) + '"' + (ru.stop ? ' stopIfTrue="1"' : '') + '><formula>' + xe(ru.f) + '</formula></cfRule>'; }).join('') + '</conditionalFormatting>'; });
    if (sh.dv.length) x += '<dataValidations count="' + sh.dv.length + '">' + sh.dv.map(function (d) { return '<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="' + d.ref + '"><formula1>' + xe(d.list) + '</formula1></dataValidation>'; }).join('') + '</dataValidations>';
    return x + '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>';
  }
  function merge(sh, r1, c1, r2_, c2) { sh.merges.push(col(c1) + r1 + ':' + col(c2) + r2_); }

  /* ---------- les données ---------- */
  function data(year) {
    var lg = L(), d = lg.load(), cy = lg.carryOf ? lg.carryOf(year) : null, rep = cy ? cy.date : '';
    var TN = d.list.filter(function (t) { return t.date.slice(0, 4) === year && t.type !== 'libre' && (!rep || t.date > rep); }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var carry = {}, before = (lg.BEFORE || BEFORE)[year] || {}, players = [];
    (cy ? cy.rows : []).forEach(function (r) { var k = up(r.name); carry[k] = r.pts; if (players.indexOf(k) < 0) players.push(k); });
    TN.forEach(function (t) { t.rows.forEach(function (r) { var k = up(r.name); if (players.indexOf(k) < 0) players.push(k); }); });
    var P = {};
    players.forEach(function (k) {
      var b = before[k] || (cy && cy.rows.filter(function (r) { return up(r.name) === k && r.n; })[0] ? [cy.rows.filter(function (r) { return up(r.name) === k; })[0].n, 0] : [0, 0]);
      P[k] = { k: k, name: nice(k), carry: carry[k], n0: b[0], a0: b[1], tot: carry[k] || 0, n: b[0], sumpl: b[0] * b[1] };
    });
    var blocks = TN.map(function (t) {
      var mult = (lg.TYPES[t.type] || {}).mult || 0, n = t.rows.length, rows = {};
      t.rows.forEach(function (r) {
        var k = up(r.name), place = r.place, pts = (n - place + 1) * mult, pod = place <= 3 && mult > 0 ? [0, 5, 3, 1][place] : 0, prime = r.bonus ? Math.round(r.bonus / (lg.BONUS || 2)) : 0;
        var tot = pts + pod + (mult > 0 ? prime * (lg.BONUS || 2) : 0);
        rows[k] = { place: place, pts: pts, pod: pod, prime: prime, tot: tot };
        P[k].tot += tot; P[k].n += 1; P[k].sumpl += place;
      });
      return { date: t.date, type: t.type === 'deep' ? 'Deep' : 'Mercredi', mult: mult, n: n, holder: t.holder ? (Array.isArray(t.holder) ? t.holder.join(', ') : nice(t.holder)) : '', rows: rows };
    });
    var list = players.map(function (k) { var o = P[k]; o.avg = o.n ? o.sumpl / o.n : ''; return o; });
    list.sort(function (a, b) { return b.tot - a.tot || (a.avg === '' ? 99 : a.avg) - (b.avg === '' ? 99 : b.avg); });
    list.forEach(function (o) { o.rank = 1 + list.filter(function (q) { return q.tot > o.tot + 1e-9 || (Math.abs(q.tot - o.tot) < 1e-9 && q.avg !== '' && o.avg !== '' && q.avg < o.avg - 1e-9); }).length; });
    return { year: year, rep: rep, list: list, P: P, blocks: blocks };
  }

  /* ---------- le classeur ---------- */
  function build(year) {
    resetStyles();
    var D = data(year), CAP = Math.max(40, D.list.length + 15), R0 = 8, R1 = R0 + CAP - 1, FC = 9, BW = 5, NE = 25, ENDC = 'AZZ';
    var blocks = D.blocks.concat([]); for (var e = 0; e < NE; e++) blocks.push(null);
    var maxPts = D.list.length ? Math.max.apply(null, D.list.map(function (o) { return o.tot; })) : 0;
    var st = {
      head: S({ b: 1, c: 'FFFFFFFF', fill: DARK, al: 'center', wrap: 1, bd: 't' }), title: S({ b: 1, sz: 15, fill: 'FFDDEBF7' }), note: S({ i: 1, c: 'FF595959' }), bold: S({ b: 1 }),
      inp: S({ c: BLUEF, fill: INP, bd: 't', al: 'center' }), inpL: S({ c: BLUEF, fill: INP, bd: 't', al: 'left' }), inp1: S({ c: BLUEF, fill: INP, bd: 't', al: 'center', nf: 'n1' })
    };
    // ===== Barème =====
    var B = Sheet('Barème'); B.grid = true;
    put(B, 1, 1, { v: 'Barème du championnat (le même que l’appli Poker Academy)', s: S({ b: 1, sz: 13 }) });
    [['Multiplicateur mercredi', 1, 'Points de place = (nombre de joueurs − rang + 1) × multiplicateur'], ['Multiplicateur deep (vendredi)', 1.5, 'Le deep vaut 1,5 fois plus'], ['Bonus podium 1er', 5, 'Ajouté tel quel (pas multiplié au deep)'], ['Bonus podium 2e', 3, ''], ['Bonus podium 3e', 1, ''], ['Prime (élimination du précédent vainqueur)', L().BONUS || 2, 'Saisie › colonne « Prime » : 1 pour le joueur qui l’a éliminé']].forEach(function (a, i) {
      put(B, 3 + i, 1, { v: a[0] }); put(B, 3 + i, 2, { v: a[1], s: st.inp }); put(B, 3 + i, 3, { v: a[2], s: st.note });
    });
    B.widths = { 1: 44, 2: 10, 3: 80 };
    var MM = 'Barème!$B$3', MD = 'Barème!$B$4', P1 = 'Barème!$B$5', P2 = 'Barème!$B$6', P3 = 'Barème!$B$7', PR = 'Barème!$B$8';
    // ===== Saisie =====
    var Sa = Sheet('Saisie');
    put(Sa, 1, 1, { v: 'Saisie des manches : remplis les cases jaunes. Tout le reste se calcule.', s: S({ b: 1, sz: 12 }) });
    put(Sa, 2, 1, { v: 'Reprise au', s: st.bold }); put(Sa, 2, 2, D.rep ? { v: serial(D.rep), s: S({ c: BLUEF, fill: INP, nf: 'date' }) } : { v: '', s: S({ c: BLUEF, fill: INP, nf: 'date' }) });
    [[2, 'Date'], [3, 'Type (Mercredi / Deep)'], [4, 'Multiplicateur'], [5, 'Nombre de joueurs'], [6, 'Ancien vainqueur visé']].forEach(function (a) { put(Sa, a[0], 8, { v: a[1], s: S({ b: 1, al: 'right' }) }); });
    ['Pseudonyme', 'Points à la reprise', 'Tournois à la reprise', 'Place moy. à la reprise', 'POINTS', 'TOURNOIS', 'Somme des places'].forEach(function (h, i) { put(Sa, 7, 1 + i, { v: h, s: st.head }); });
    var bcols = [];
    blocks.forEach(function (b, bi) {
      var c0 = FC + bi * BW, rk = col(c0), pp = col(c0 + 1), pd = col(c0 + 2), pr = col(c0 + 3), tt = col(c0 + 4), alt = ALT[bi % 2]; bcols.push(c0);
      for (var rr = 2; rr <= 6; rr++) merge(Sa, rr, c0, rr, c0 + 4);
      var deep = b && b.type === 'Deep', hf = deep ? GOLD : alt;
      var bdL = function (k, o) { o = o || {}; o.bd = k === 0 ? 'L' : k === 4 ? 'R' : 't'; return o; };
      for (var k = 0; k < 5; k++) for (rr = 2; rr <= 6; rr++) put(Sa, rr, c0 + k, { v: '', s: S(bdL(k, { fill: rr === 4 || rr === 5 ? hf : INP })) });
      put(Sa, 2, c0, b ? { v: serial(b.date), s: S(bdL(0, { b: 1, c: BLUEF, fill: INP, al: 'center', nf: 'date' })) } : { v: '', s: S(bdL(0, { b: 1, c: BLUEF, fill: INP, al: 'center', nf: 'date' })) });
      put(Sa, 3, c0, { v: b ? b.type : '', s: S(bdL(0, { c: BLUEF, fill: INP, al: 'center' })) });
      put(Sa, 4, c0, { f: 'IF(' + rk + '$3="Deep",' + MD + ',IF(' + rk + '$3="Mercredi",' + MM + ',0))', v: b ? b.mult : 0, s: S(bdL(0, { fill: hf, al: 'center' })) });
      put(Sa, 5, c0, { f: 'COUNT(' + rk + '$' + R0 + ':' + rk + '$' + R1 + ')', v: b ? b.n : 0, s: S(bdL(0, { fill: hf, al: 'center' })) });
      put(Sa, 6, c0, { v: b ? b.holder : '', s: S(bdL(0, { c: BLUEF, fill: INP, al: 'center' })) });
      Sa.dv.push({ ref: rk + '3', list: '"Mercredi,Deep,Hors championnat"' });
      Sa.cf.push({ ref: rk + '2:' + tt + '6', rules: [{ f: '$' + rk + '$3="Deep"', dxf: DXF.gold }] });
      ['Rang', 'Points', 'Podium', 'Prime', 'Total'].forEach(function (h, k2) { put(Sa, 7, c0 + k2, { v: h, s: S(bdL(k2, { b: 1, c: 'FFFFFFFF', fill: DARK, al: 'center' })) }); });
      for (var i = 0; i < CAP; i++) {
        var r = R0 + i, o = D.list[i], x = o && b ? b.rows[o.k] : null;
        put(Sa, r, c0, { v: x ? x.place : '', s: S(bdL(0, { c: BLUEF, fill: INP, al: 'center' })) });
        put(Sa, r, c0 + 1, { f: 'IF(' + rk + r + '="","",(' + rk + '$5-' + rk + r + '+1)*' + rk + '$4)', v: x ? x.pts : '', s: S(bdL(1, { al: 'center', nf: 'n2' })) });
        put(Sa, r, c0 + 2, { f: 'IF(' + rk + r + '="","",IF(AND(' + rk + r + '<=3,' + rk + '$4>0),CHOOSE(' + rk + r + ',' + P1 + ',' + P2 + ',' + P3 + '),0))', v: x ? x.pod : '', s: S(bdL(2, { al: 'center', nf: 'n2' })) });
        put(Sa, r, c0 + 3, { v: x && x.prime ? x.prime : '', s: S(bdL(3, { c: BLUEF, fill: INP, al: 'center' })) });
        put(Sa, r, c0 + 4, { f: 'IF(' + rk + r + '="","",' + pp + r + '+' + pd + r + '+IF(' + rk + '$4>0,N(' + pr + r + ')*' + PR + ',0))', v: x ? x.tot : '', s: S(bdL(4, { al: 'center', nf: 'n2' })) });
      }
      for (k = 0; k < 5; k++) Sa.widths[c0 + k] = 7.5;
    });
    for (var i = 0; i < CAP; i++) {
      var r = R0 + i, o = D.list[i], HDR = '$I$7:$' + ENDC + '$7', ROW = '$I' + r + ':$' + ENDC + r, MUL = '$I$4:$' + ENDC + '$4';
      put(Sa, r, 1, { v: o ? o.name : '', s: st.inpL });
      put(Sa, r, 2, { v: o && o.carry !== undefined ? o.carry : '', s: st.inp });
      put(Sa, r, 3, { v: o && o.n0 ? o.n0 : '', s: st.inp });
      put(Sa, r, 4, { v: o && o.n0 ? o.a0 : '', s: st.inp1 });
      put(Sa, r, 5, { f: 'IF($A' + r + '="","",N($B' + r + ')+SUMIF(' + HDR + ',"Total",' + ROW + '))', v: o ? o.tot : '', s: S({ b: 1, bd: 't', al: 'center', nf: 'n2' }) });
      put(Sa, r, 6, { f: 'IF($A' + r + '="","",N($C' + r + ')+COUNTIFS(' + HDR + ',"Rang",' + MUL + ',">0",' + ROW + ',">0"))', v: o ? o.n : '', s: S({ bd: 't', al: 'center' }) });
      put(Sa, r, 7, { f: 'IF($A' + r + '="","",N($C' + r + ')*N($D' + r + ')+SUMIFS(' + ROW + ',' + HDR + ',"Rang",' + MUL + ',">0"))', v: o ? o.sumpl : '', s: S({ bd: 't', al: 'center', nf: 'n1' }) });
    }
    Sa.widths[1] = 16; [2, 3, 4, 5, 6, 7].forEach(function (k) { Sa.widths[k] = 10; }); Sa.widths[8] = 22; Sa.heights[7] = 30; Sa.freeze = [R0, FC];
    put(Sa, R1 + 2, 1, { v: blocks.length + ' manches prêtes. Pour en ajouter : copie les 5 colonnes de la dernière manche et colle-les juste à droite ; les totaux les comptent jusqu’à la colonne ' + ENDC + '. Nouveau joueur : son pseudo dans une ligne vide de la colonne A, et en bas de la colonne B du Classement.', s: st.note });

    // ===== Classement =====
    var K = Sheet('Classement'); K.grid = false;
    var KH = 10, KA = 11, KB = KA + CAP - 1, KC = 10, KW = 5, SA = 'Saisie!$A$' + R0 + ':$A$' + R1;
    merge(K, 1, 1, 1, 7); put(K, 1, 1, { v: 'Classement des tournois de l’ASVIP · saison ' + year, s: st.title });
    ['1er du classement général', '2e du classement général', '3e du classement général'].forEach(function (t, j) { merge(K, 2 + j, 4, 2 + j, 7); put(K, 2 + j, 4, { v: t, s: S({ b: 1, fill: COL3[j + 1], al: 'center' }) }); });
    put(K, 3, 2, { v: 'Reprise au', s: S({ i: 1, al: 'right' }) }); put(K, 3, 3, { f: 'Saisie!$B$2', v: D.rep ? serial(D.rep) : '', s: S({ b: 1, nf: 'date' }) });
    merge(K, 5, 1, 5, 7); put(K, 5, 1, { v: 'Joueur a éliminé : (+2 pts bonus si élimination du précédent vainqueur)', s: S({ b: 1, fill: 'FFDDEBF7' }) });
    merge(K, 6, 1, 6, 7); put(K, 6, 1, { v: 'À égalité de points : la meilleure place moyenne passe devant.', s: S({ i: 1, sz: 9 }) });
    ['Rang', 'Pseudonyme', 'Points', 'Écart', 'Nb de tournois', 'Moyenne', 'Place moyenne'].forEach(function (h, j) { put(K, KH, 1 + j, { v: h, s: st.head }); });
    function lk(c, r) { return 'INDEX(Saisie!$' + c + '$' + R0 + ':$' + c + '$' + R1 + ',MATCH($B' + r + ',' + SA + ',0))'; }
    var CR = '$C$' + KA + ':$C$' + KB, GR = '$G$' + KA + ':$G$' + KB;
    for (i = 0; i < CAP; i++) {
      r = KA + i; o = D.list[i]; var top = o && o.rank <= 3 ? COL3[o.rank] : null;
      var cs = function (extra) { var x = { bd: 't', al: 'center' }; for (var z in extra) x[z] = extra[z]; if (top) { x.fill = top; x.b = 1; } return S(x); };
      put(K, r, 2, { v: o ? o.name : '', s: cs({ b: 1 }) });
      put(K, r, 3, { f: 'IF($B' + r + '="","",IFERROR(' + lk('E', r) + ',0))', v: o ? o.tot : '', s: cs({ b: 1, nf: 'n2' }) });
      put(K, r, 1, { f: 'IF($B' + r + '="","",1+SUMPRODUCT(ISNUMBER(' + CR + ')*(' + CR + '>$C' + r + '))+SUMPRODUCT(ISNUMBER(' + CR + ')*(' + CR + '=$C' + r + ')*ISNUMBER(' + GR + ')*(' + GR + '<$G' + r + ')))', v: o ? o.rank : '', s: cs({}) });
      put(K, r, 4, { f: 'IF($B' + r + '="","",$C' + r + '-MAX(' + CR + '))', v: o ? o.tot - maxPts : '', s: cs({ nf: 'n2' }) });
      put(K, r, 5, { f: 'IF($B' + r + '="","",IFERROR(' + lk('F', r) + ',0))', v: o ? o.n : '', s: cs({}) });
      put(K, r, 6, { f: 'IF(OR($B' + r + '="",N($E' + r + ')=0),"",$C' + r + '/$E' + r + ')', v: o && o.n ? o.tot / o.n : '', s: cs({ nf: 'n1' }) });
      put(K, r, 7, { f: 'IF(OR($B' + r + '="",N($E' + r + ')=0),"",IFERROR(' + lk('G', r) + ',0)/$E' + r + ')', v: o && o.n ? o.avg : '', s: cs({ nf: 'n1' }) });
    }
    K.cf.push({ ref: 'A' + KA + ':G' + KB, rules: [{ f: '$A' + KA + '=1', dxf: DXF[1], stop: 1 }, { f: '$A' + KA + '=2', dxf: DXF[2], stop: 1 }, { f: '$A' + KA + '=3', dxf: DXF[3], stop: 1 }, { f: 'AND($A' + KA + '<>"",$A' + KA + '>3)', dxf: DXF.white, stop: 1 }] });
    var byRank = {}; D.list.forEach(function (o2) { byRank[o2.k] = o2.rank; });
    blocks.forEach(function (b, bi) {
      var c0 = bcols[bi], k0 = KC + bi * KW, sr = col(c0), sp = col(c0 + 1), sd = col(c0 + 2), spr = col(c0 + 3), stt = col(c0 + 4), kr = col(k0), kn = col(k0 + 1);
      var deep = b && b.type === 'Deep', hf = deep ? GOLD : ALT[bi % 2], bdK = function (k, o2) { o2 = o2 || {}; o2.bd = k === 0 ? 'L' : k === KW - 1 ? 'R' : 't'; return o2; };
      for (var rr = 3; rr <= 6; rr++) { merge(K, rr, k0, rr, k0 + KW - 1); for (var k = 0; k < KW; k++) put(K, rr, k0 + k, { v: '', s: S(bdK(k, { fill: hf })) }); }
      put(K, 3, k0, { f: 'IF(Saisie!' + sr + '$2="","",Saisie!' + sr + '$2)', v: b ? serial(b.date) : '', s: S(bdK(0, { b: 1, fill: hf, al: 'center', nf: 'date' })) });
      put(K, 4, k0, { f: 'IF(Saisie!' + sr + '$3="Deep","DEEP · points ×"&Barème!$B$4,IF(Saisie!' + sr + '$3="","",Saisie!' + sr + '$3))', v: b ? (deep ? 'DEEP · points ×1,5' : b.type) : '', s: S(bdK(0, { b: 1, fill: hf, al: 'center' })) });
      put(K, 5, k0, { f: 'IF(Saisie!' + sr + '$6="","","Prime sur : "&Saisie!' + sr + '$6)', v: b && b.holder ? 'Prime sur : ' + b.holder : '', s: S(bdK(0, { i: 1, fill: hf, al: 'center' })) });
      put(K, 6, k0, { f: 'IF(Saisie!' + sr + '$5=0,"",Saisie!' + sr + '$5&" joueurs")', v: b ? b.n + ' joueurs' : '', s: S(bdK(0, { fill: hf, al: 'center' })) });
      K.cf.push({ ref: kr + '3:' + col(k0 + KW - 1) + '6', rules: [{ f: 'LEFT($' + kr + '$4,4)="DEEP"', dxf: DXF.gold }] });
      ['Place', 'Pseudo', 'Points', 'Bonus', 'Total'].forEach(function (h, k2) { put(K, KH, k0 + k2, { v: h, s: S(bdK(k2, deep ? { b: 1, c: 'FF1A1405', fill: GOLD, al: 'center' } : { b: 1, c: 'FFFFFFFF', fill: DARK, al: 'center' })) }); });
      var order = b ? Object.keys(b.rows).sort(function (a, z) { return b.rows[a].place - b.rows[z].place; }) : [], RK = 'Saisie!$' + sr + '$' + R0 + ':$' + sr + '$' + R1;
      for (var j = 0; j < CAP; j++) {
        var rw = KA + j, n = j + 1, who = order[j], x = who ? b.rows[who] : null, g = who ? byRank[who] : 0, fill = g && g <= 3 ? COL3[g] : null;
        var m = 'MATCH(' + n + ',' + RK + ',0)', gi = function (c) { return 'INDEX(Saisie!$' + c + '$' + R0 + ':$' + c + '$' + R1 + ',' + m + ')'; };
        var cs2 = function (k2, extra) { var o3 = bdK(k2, { al: k2 === 1 ? 'left' : 'center', nf: k2 >= 2 ? 'n2' : undefined }); if (!o3.nf) delete o3.nf; if (fill) { o3.fill = fill; o3.b = 1; } return S(o3); };
        put(K, rw, k0, { f: 'IF(N(Saisie!' + sr + '$5)<' + n + ',"",' + n + ')', v: x ? n : '', s: cs2(0) });
        put(K, rw, k0 + 1, { f: 'IF(' + kr + rw + '="","",IFERROR(INDEX(' + SA + ',' + m + '),"?"))', v: x ? nice(who) : '', s: cs2(1) });
        put(K, rw, k0 + 2, { f: 'IF(' + kr + rw + '="","",IFERROR(' + gi(sp) + ',""))', v: x ? x.pts : '', s: cs2(2) });
        put(K, rw, k0 + 3, { f: 'IF(' + kr + rw + '="","",IFERROR(N(' + gi(sd) + ')+IF(Saisie!' + sr + '$4>0,N(' + gi(spr) + ')*Barème!$B$8,0),""))', v: x ? x.pod + (b.mult > 0 ? x.prime * (L().BONUS || 2) : 0) : '', s: cs2(3) });
        put(K, rw, k0 + 4, { f: 'IF(' + kr + rw + '="","",IFERROR(' + gi(stt) + ',""))', v: x ? x.tot : '', s: cs2(4) });
      }
      var GRk = 'IFERROR(INDEX($A$' + KA + ':$A$' + KB + ',MATCH($' + kn + KA + ',$B$' + KA + ':$B$' + KB + ',0)),0)';
      K.cf.push({ ref: kr + KA + ':' + col(k0 + KW - 1) + KB, rules: [{ f: GRk + '=1', dxf: DXF[1], stop: 1 }, { f: GRk + '=2', dxf: DXF[2], stop: 1 }, { f: GRk + '=3', dxf: DXF[3], stop: 1 }, { f: GRk + '>3', dxf: DXF.white, stop: 1 }] });
      for (k = 0; k < KW; k++) K.widths[k0 + k] = 7; K.widths[k0 + 1] = 14;
    });
    K.widths[1] = 6; K.widths[2] = 17; K.widths[3] = 9; K.widths[4] = 8; K.widths[5] = 10; K.widths[6] = 9; K.widths[7] = 10; K.widths[8] = 2; K.widths[9] = 2;
    K.heights[KH] = 30; K.freeze = [KA, 3]; K.printArea = '$A$1:$' + col(KC + (D.blocks.length + 1) * KW - 1) + '$' + (KA + D.list.length);
    put(K, KB + 2, 2, { v: 'Pour retrier après une manche : sélectionne les lignes ' + KA + ' à ' + KB + ' (toutes les colonnes), Données › Trier › colonne C (Points), du plus grand au plus petit.', s: st.note });
    put(K, KB + 3, 2, { v: 'Fabriqué par l’appli Poker Academy le ' + new Date().toLocaleDateString('fr-FR') + '. Tout se calcule depuis « Saisie » (cases jaunes) et « Barème ».', s: st.note });
    return { sheets: [K, Sa, B], D: D };
  }
  function bytes(year) {
    var W = build(year), sh = W.sheets, Z = window.PA_EXPORT && window.PA_EXPORT._zip;
    var files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sh.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sh.map(function (s, i) { return '<sheet name="' + xe(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets>' + (sh[0].printArea ? '<definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">' + xe(sh[0].name) + '!' + sh[0].printArea + '</definedName></definedNames>' : '') + '<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sh.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sh.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' }
    ];
    sh.forEach(function (s, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s) }); });
    files.push({ name: 'xl/styles.xml', data: stylesXml() });
    return Z(files);
  }
  function fileName(year) { return 'Championnat-ASVIP-' + year + '.xlsx'; }
  window.PA_XLCLUB = { bytes: bytes, fileName: fileName, data: data };
})();
