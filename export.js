/* Poker Academy — export du championnat : classeur Excel (.xlsx) et PDF illustré, fabriqués dans l’appli, sans connexion */
(function () {
  'use strict';
  function L() { return window.PA_LEAGUE; }
  function f1(x) { return (Math.round(x * 100) / 100).toString().replace('.', ','); }
  function dfr(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function dm(iso) { var p = iso.split('-'); return p[2] + '/' + p[1]; }
  function hm(t) { return t ? new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''; }
  function utf8(s) { return new TextEncoder().encode(s); }
  function r1(x) { return Math.round(x * 100) / 100; }

  /* ---------- Les données, une fois pour les deux formats ---------- */
  function yearData(year) {
    var lg = L(), list = lg.load().list.filter(function (x) { return x.date.slice(0, 4) === year; });
    var champ = list.filter(function (x) { return x.type !== 'libre'; });
    var st = lg.standings(list, year), seen = {}, prim = 0;
    champ.forEach(function (tn) { tn.rows.forEach(function (r) { seen[r.name.toLowerCase()] = 1; prim += r.bonus || 0; }); });
    var ws = {}; list.forEach(function (x) { (ws[lg.week(x.date)] = ws[lg.week(x.date)] || []).push(x); });
    var weeks = [], cum = [];
    Object.keys(ws).sort().forEach(function (w) {
      cum = cum.concat(ws[w]);
      var gen = lg.standings(cum, year), rk = {}, pts = {};
      gen.forEach(function (o, i) { rk[o.name.toLowerCase()] = { r: i + 1, t: o.total }; });
      var stw = lg.standings(ws[w]); stw.forEach(function (o) { pts[o.name.toLowerCase()] = o.total; });
      var first = ws[w].map(function (x) { return x.date; }).sort()[0];
      weeks.push({ w: w, short: 'S' + w.slice(6), from: first, label: lg.weekLabel(w), deep: ws[w].some(function (x) { return x.type === 'deep'; }),
        games: ws[w].map(function (x) { return lg.TYPES[x.type].short + ' du ' + dfr(x.date) + ' : ' + (x.winner || '—'); }).join(' · '),
        pts: pts, rk: rk, rows: stw.map(function (o, i) { var g = rk[o.name.toLowerCase()] || {}; return { rank: i + 1, name: o.name, pts: o.total, cum: g.t, gen: g.r }; }) });
    });
    var nT = list.length;
    return { year: year, list: list, nT: nT, nChamp: champ.length, nMer: list.filter(function (x) { return x.type === 'mercredi'; }).length, nDeep: list.filter(function (x) { return x.type === 'deep'; }).length,
      nLib: list.filter(function (x) { return x.type === 'libre'; }).length, nPlayers: Object.keys(seen).length, avgPlayers: nT ? r1(list.reduce(function (a, x) { return a + x.n; }, 0) / nT) : 0,
      primes: r1(prim), st: st, weeks: weeks };
  }
  function carryNote(year) { var c = L().carryOf ? L().carryOf(year) : null; return c ? ' · le total inclut la reprise du classement au ' + dfr(c.date) : ''; }
  function tnTitle(tn) { return L().TYPES[tn.type].name + ' du ' + dfr(tn.date); }
  function tnSub(tn) { return tn.n + ' joueurs' + (tn.re ? ' · ' + tn.re + ' re-entry' : '') + (tn.add ? ' · ' + tn.add + ' add-on' : '') + (tn.type === 'deep' ? ' · points ×1,5' : tn.type === 'libre' ? ' · hors championnat' : '') + (tn.holder ? ' · tête mise à prix : ' + tn.holder : '') + (tn.prize ? ' · dotation ' + tn.prize + ' €' : ''); }
  function tnBounty(tn) { var r = tn.rows.filter(function (x) { return x.bonus; })[0]; return r ? r.name : ''; }
  function tnLength(tn) { var t = tn.rows.map(function (r) { return r.koAt; }).filter(Boolean); if (t.length < 2) return ''; var m = Math.round((Math.max.apply(null, t) - Math.min.apply(null, t)) / 60000); return Math.floor(m / 60) + ' h ' + ('0' + m % 60).slice(-2); }
  /* ---------- Excel ---------- */
  var CRC = (function () { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  // archive zip sans compression (suffisant pour un classeur de quelques Ko)
  function zip(files) {
    var parts = [], central = [], off = 0, d = new Date();
    var dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
    function hdr(n) { return new DataView(new ArrayBuffer(n)); }
    files.forEach(function (f) {
      var name = utf8(f.name), data = typeof f.data === 'string' ? utf8(f.data) : f.data, crc = crc32(data);
      var h = hdr(30); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = hdr(46); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    var csize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var e = hdr(22); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    var all = parts.concat(central, [new Uint8Array(e.buffer)]), len = all.reduce(function (a, b) { return a + b.length; }, 0), out = new Uint8Array(len), p = 0;
    all.forEach(function (b) { out.set(b, p); p += b.length; });
    return out;
  }
  function xe(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  function col(i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; }
  // styles : 1 en-tête or sur noir · 2 titre · 3 sous-titre · 4 podium · 5 podium centré · 6 centré · 7 bandeau · 8 texte · 9 bandeau deep
  // 10 moyenne 0,0 · 11 étiquette de chiffre clé · 12 chiffre clé · 13 podium moyenne 0,0 · 14 total en gras · 15 prime en rouge
  function xf(a) { return '<xf xfId="0" numFmtId="' + (a.n || 0) + '" fontId="' + (a.f || 0) + '" fillId="' + (a.l || 0) + '" borderId="' + (a.b || 0) + '"' + (a.n ? ' applyNumberFormat="1"' : '') + (a.f ? ' applyFont="1"' : '') + (a.l ? ' applyFill="1"' : '') + (a.b ? ' applyBorder="1"' : '') + (a.al ? ' applyAlignment="1"><alignment horizontal="' + a.al + '" vertical="center"' + (a.w ? ' wrapText="1"' : '') + '/></xf>' : '/>'); }
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<numFmts count="1"><numFmt numFmtId="164" formatCode="General"/></numFmts>' +
    '<fonts count="7"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF8A6A12"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFE3C26A"/><name val="Calibri"/></font><font><i/><sz val="10"/><color rgb="FF666666"/><name val="Calibri"/></font><font><b/><sz val="18"/><color rgb="FF8A6A12"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFC0262D"/><name val="Calibri"/></font></fonts>' +
    '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF141414"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF7ECC9"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEDEDED"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFD0D0D0"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="17">' +
    [{}, { f: 3, l: 2, al: 'center', w: 1 }, { f: 2 }, { f: 4 }, { f: 1, l: 3, b: 1 }, { f: 1, l: 3, b: 1, al: 'center' }, { b: 1, al: 'center' }, { f: 1, l: 4 }, { b: 1 }, { f: 3, l: 2 },
      { n: 164, b: 1, al: 'center' }, { f: 4, l: 3, al: 'center', w: 1 }, { f: 5, l: 3, al: 'center' }, { n: 164, f: 1, l: 3, b: 1, al: 'center' }, { f: 1, b: 1, al: 'center' }, { f: 6, b: 1, al: 'center' }, { f: 4, al: 'left', w: 1 }].map(xf).join('') +
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  // barres de données et dégradés (mise en forme conditionnelle d’Excel)
  var prio = 0;
  function bar(ref, rgb) { return '<conditionalFormatting sqref="' + ref + '"><cfRule type="dataBar" priority="' + (++prio) + '"><dataBar><cfvo type="num" val="0"/><cfvo type="max"/><color rgb="' + rgb + '"/></dataBar></cfRule></conditionalFormatting>'; }
  function heat(ref) { return '<conditionalFormatting sqref="' + ref + '"><cfRule type="colorScale" priority="' + (++prio) + '"><colorScale><cfvo type="num" val="0"/><cfvo type="max"/><color rgb="FFFFFFFF"/><color rgb="FFD4A72C"/></colorScale></cfRule></conditionalFormatting>'; }
  // feuille : { name, widths, rows: [[cellule…]], freeze } ; cellule = valeur ou { v, s }
  function sheetXml(sh) {
    var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>';
    if (sh.freeze) x += '<sheetViews><sheetView workbookViewId="0"><pane ySplit="' + sh.freeze + '" topLeftCell="A' + (sh.freeze + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>';
    x += '<cols>' + sh.widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>';
    sh.rows.forEach(function (r, ri) {
      x += '<row r="' + (ri + 1) + '"' + (r.h ? ' ht="' + r.h + '" customHeight="1"' : '') + '>';
      r.forEach(function (c, ci) {
        if (c === null || c === undefined || c === '') return;
        var v = typeof c === 'object' ? c.v : c, s = typeof c === 'object' && c.s ? ' s="' + c.s + '"' : '', ref = col(ci) + (ri + 1);
        if (v === null || v === undefined || v === '') { if (s) x += '<c r="' + ref + '"' + s + '/>'; return; }
        x += typeof v === 'number' ? '<c r="' + ref + '"' + s + '><v>' + v + '</v></c>' : '<c r="' + ref + '"' + s + ' t="inlineStr"><is><t xml:space="preserve">' + xe(v) + '</t></is></c>';
      });
      x += '</row>';
    });
    x += '</sheetData>';
    if (sh.merge && sh.merge.length) x += '<mergeCells count="' + sh.merge.length + '">' + sh.merge.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>';
    if (sh.cf) x += sh.cf.join('');
    return x + '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="' + (sh.land ? 'landscape' : 'portrait') + '" fitToWidth="1" fitToHeight="0"/></worksheet>';
  }
  function xlsx(sheets) {
    var ns = sheets.map(function (s, i) { return { name: s.name.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31), i: i + 1 }; });
    var files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + ns.map(function (s) { return '<Override PartName="/xl/worksheets/sheet' + s.i + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + ns.map(function (s) { return '<sheet name="' + xe(s.name) + '" sheetId="' + s.i + '" r:id="rId' + s.i + '"/>'; }).join('') + '</sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ns.map(function (s) { return '<Relationship Id="rId' + s.i + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + s.i + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (ns.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: STYLES }
    ];
    sheets.forEach(function (s, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s) }); });
    return zip(files);
  }
  function H(a) { return a.map(function (t) { return { v: t, s: 1 }; }); }
  function band(cells, s) { return cells.map(function (v) { return { v: v, s: s }; }); }
  function tnRowsXl(tn) {
    return tn.rows.map(function (r) {
      var p = r.place <= 3, s = p ? 4 : 8, sc = p ? 5 : 6;
      return [{ v: p ? ['1er', '2e', '3e'][r.place - 1] : r.place, s: sc }, { v: r.name, s: s }, { v: r.entries || 1, s: sc }, { v: r.pts, s: sc }, { v: r.bonus ? r.bonus : '', s: r.bonus ? 15 : sc }, { v: r.total, s: p ? 5 : 14 }, { v: r.koBy || (r.place === 1 ? 'vainqueur' : ''), s: s }, { v: hm(r.koAt), s: sc }, { v: r.koLevel || '', s: sc }, { v: r.prize || '', s: p ? 5 : 14 }];
    });
  }
  var TN_HEAD = ['Place', 'Joueur', 'Entrées', 'Points de place', 'Prime', 'Total', 'Éliminé par', 'Heure', 'Niveau', 'Lot (€)'], TN_W = [8, 22, 9, 10, 8, 9, 22, 9, 12, 9];
  function kpiRows(pairs) { var a = [], b = []; pairs.forEach(function (p) { a.push({ v: p[0], s: 11 }); b.push({ v: p[1], s: 12 }); }); a.h = 30; b.h = 34; return [a, b]; }
  function yearXlsx(year) {
    var D = yearData(year), now = new Date().toLocaleDateString('fr-FR'); prio = 0;
    // 1. classement : chiffres clés, puis le tableau avec barres
    var head = H(['Rang', 'Joueur', 'Total', 'Classement (sans primes)', 'Reprise', 'Mercredi', 'Deep ×1,5', 'Primes gagnées', 'Points de prime', 'Tournois', 'Moyenne / tournoi', 'Victoires', 'Meilleure place', 'Éliminations']); head.h = 32;
    var r1s = [[{ v: 'Championnat du club · ' + year, s: 2 }], [{ v: 'Édité le ' + now + ' · Poker Academy · le deep rapporte ×1,5 et compte dans le même classement que les mercredis' + carryNote(year), s: 3 }], []]
      .concat(kpiRows([['Tournois', D.nT], ['Mercredis', D.nMer], ['Deeps (×1,5)', D.nDeep], ['Joueurs classés', D.st.length], ['Moyenne de joueurs par tournoi', D.nT ? D.avgPlayers : ''], ['Points de prime', D.primes]]), [[], head]);
    var top = r1s.length;
    D.st.forEach(function (o, i) {
      var rk = o.rank || i + 1, p = rk <= 3, s = p ? 4 : 8, sc = p ? 5 : 6;
      r1s.push([{ v: p ? ['1er', '2e', '3e'][rk - 1] : rk, s: sc }, { v: o.name, s: s }, { v: o.total, s: p ? 5 : 14 }, { v: o.cls, s: sc }, { v: o.carry || '', s: sc }, { v: o.mer || '', s: sc }, { v: o.deep || '', s: sc }, { v: o.bty || '', s: o.bty ? 15 : sc }, { v: o.bonus || '', s: o.bonus ? 15 : sc }, { v: o.n || '', s: sc }, { v: o.nT ? o.moy : '', s: p ? 13 : 10 }, { v: o.wins || '', s: sc }, { v: o.best < 99 ? o.best : '', s: sc }, { v: o.kos || '', s: sc }]);
    });
    var last = r1s.length;
    r1s.push([], [{ v: 'Barème : le 1er marque autant de points qu’il y a de joueurs, le dernier 1 point. Deep du vendredi ×1,5. Bonus podium : +5 au 1er, +3 au 2e, +1 au 3e. Prime de ' + L().BONUS + ' points pour qui élimine le vainqueur du tournoi précédent du même type. Moyenne = total ÷ tournois joués. À égalité de points, la meilleure place moyenne passe devant. Classement = points sans les primes. Reprise = points repris d’un classement déjà en cours. Les 3 premiers sont récompensés.', s: 16 }]);
    var s1 = { name: 'Classement ' + year, widths: [8, 22, 11, 13, 10, 11, 11, 10, 10, 10, 12, 10, 11, 12], freeze: top, rows: r1s, merge: ['A' + (last + 2) + ':N' + (last + 2)],
      cf: D.st.length ? [bar('C' + (top + 1) + ':C' + last, 'FFD4A72C'), heat('K' + (top + 1) + ':K' + last)] : [] };
    r1s[last + 1].h = 32;
    // 2. semaine par semaine : une colonne par semaine, couleur selon les points
    var W = D.weeks, h2 = H(['Rang', 'Joueur'].concat(W.map(function (w) { return w.short + '\n' + dm(w.from) + (w.deep ? ' · deep' : ''); }), ['Total'])); h2.h = 34;
    var r2 = [[{ v: 'Semaine par semaine · ' + year, s: 2 }], [{ v: 'Points marqués chaque semaine (plus la case est dorée, plus il y a de points). Total = classement général.', s: 3 }], [], h2];
    D.st.forEach(function (o, i) {
      var k = o.name.toLowerCase(), p = i < 3;
      r2.push([{ v: p ? ['1er', '2e', '3e'][i] : i + 1, s: p ? 5 : 6 }, { v: o.name, s: p ? 4 : 8 }].concat(W.map(function (w) { var v = w.pts[k]; return { v: v === undefined ? '' : v, s: 6 }; }), [{ v: o.total, s: 14 }]));
    });
    var r2end = r2.length, lastCol = col(W.length + 1);
    r2.push([], [{ v: 'Vainqueurs', s: 7 }]); W.forEach(function (w) { r2.push([{ v: w.short, s: 8 }, { v: w.games, s: 8 }]); });
    var s2 = { name: 'Semaine par semaine', widths: [7, 22].concat(W.map(function () { return 9; }), [10]), freeze: 4, rows: r2, cf: W.length && D.st.length ? [heat('C5:' + lastCol + r2end), bar(col(W.length + 2) + '5:' + col(W.length + 2) + r2end, 'FFD4A72C')] : [] };
    // 3. les tournois en un coup d’œil
    var h3 = H(['Date', 'Tournoi', 'Joueurs', 'Re-entry', 'Add-on', 'Vainqueur', 'Tête mise à prix', 'Prime gagnée par', 'Durée']); h3.h = 30;
    var r3 = [[{ v: 'Les tournois · ' + year, s: 2 }], [{ v: D.nT + ' tournois · moyenne de ' + f1(D.avgPlayers) + ' joueurs par tournoi', s: 3 }], [], h3];
    D.list.slice().reverse().forEach(function (tn) {
      var dp = tn.type === 'deep';
      r3.push([{ v: dfr(tn.date), s: 6 }, { v: L().TYPES[tn.type].name + (dp ? ' ×1,5' : ''), s: dp ? 9 : 8 }, { v: tn.n, s: 6 }, { v: tn.re || '', s: 6 }, { v: tn.add || '', s: 6 }, { v: tn.winner || '', s: 4 }, { v: tn.holder || '', s: 8 }, { v: tnBounty(tn), s: tnBounty(tn) ? 15 : 8 }, { v: tnLength(tn), s: 6 }]);
    });
    var s3 = { name: 'Tournois', widths: [11, 24, 9, 9, 9, 18, 18, 18, 9], freeze: 4, rows: r3, cf: D.list.length ? [bar('C5:C' + r3.length, 'FFD4A72C')] : [] };
    // 4. le détail de chaque tournoi
    var r4 = [[{ v: 'Résultats détaillés · ' + year, s: 2 }], [{ v: 'Qui a sorti qui, à quelle heure, à quel niveau.', s: 3 }], []];
    D.list.slice().reverse().forEach(function (tn) {
      r4.push(band([tnTitle(tn) + ' · vainqueur : ' + (tn.winner || '—'), '', '', tnSub(tn), '', '', '', '', '', ''], tn.type === 'deep' ? 9 : 7));
      var hh = H(TN_HEAD); hh.h = 30; r4.push(hh);
      r4 = r4.concat(tnRowsXl(tn)); r4.push([]);
    });
    var s4 = { name: 'Résultats détaillés', widths: TN_W, rows: r4, land: true };
    var trs = L().trophies(D.list), h5 = H(['Trophée', 'Gagnant', 'Résultat', 'Ce qui compte']); h5.h = 28;
    var s5 = { name: 'Trophées', widths: [26, 20, 30, 44], rows: [[{ v: 'Trophées de la saison ' + year, s: 2 }], [{ v: 'Remis à la fin de l’année · merci à tous', s: 3 }], [], h5].concat(trs.map(function (t, i) { return [{ v: t.title, s: i ? 7 : 4 }, { v: t.who, s: i ? 8 : 4 }, { v: t.val, s: i ? 8 : 4 }, { v: t.desc, s: i ? 8 : 4 }]; })) };
    return xlsx(trs.length ? [s1, s5, s2, s3, s4] : [s1, s2, s3, s4]);
  }
  function tnXlsx(tn) {
    prio = 0;
    var hh = H(TN_HEAD); hh.h = 30;
    var r = [[{ v: tnTitle(tn), s: 2 }], [{ v: tnSub(tn), s: 3 }], []].concat(kpiRows([['Joueurs', tn.n], ['Re-entry', tn.re || 0], ['Add-on', tn.add || 0], ['Vainqueur', tn.winner || '—'], ['Durée', tnLength(tn) || '—']].concat(tn.prize ? [['Dotation (€)', tn.prize]] : [])), [[], hh], tnRowsXl(tn));
    return xlsx([{ name: 'Résultats', widths: TN_W, freeze: 7, rows: r, cf: [bar('F8:F' + r.length, 'FFD4A72C')] }]);
  }
  var WR = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  var WB = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
  var WIN = { 8364: 128, 8230: 133, 8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 338: 140, 339: 156, 8240: 137 };
  function win(s) { var o = ''; s = String(s); for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); o += String.fromCharCode(c < 128 || (c >= 160 && c < 256) ? c : WIN[c] || 63); } return o; }
  function tw(s, size, bold) {
    var t = String(s).normalize('NFD').replace(/[̀-ͯ]/g, ''), W = bold ? WB : WR, w = 0;
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); w += c >= 32 && c <= 126 ? W[c - 32] : 556; }
    return w * size / 1000;
  }
  function fit(s, w, size, bold) { s = String(s); if (tw(s, size, bold) <= w) return s; while (s.length > 1 && tw(s + '…', size, bold) > w) s = s.slice(0, -1); return s + '…'; }
  function pdesc(s) { return win(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }
  /* ---------- PDF illustré (A4, polices Helvetica intégrées aux lecteurs) ---------- */
  var PW = 595.28, PH = 841.89, M = 36, CW = PW - 2 * M;
  var UPC = '0.10 0.62 0.30', DNC = '0.85 0.16 0.18', EQC = '0.98 0.58 0.08', GOLD = '0.80 0.63 0.20', DEEPC = '0.36 0.25 0.07', RED = '0.76 0.15 0.17', INK = '0.10 0.10 0.10', GREY = '0.45 0.45 0.45', DARK = '0.07 0.07 0.07',
    BAR_C = '0.18 0.44 0.89', BAR_M = '0.13 0.69 0.30', BAR_D = '1.00 0.77 0.00', BAR_P = '0.90 0.15 0.17', // barres du classement : reprise bleu, mercredi vert, deep jaune, primes rouge
    PALE = '0.98 0.95 0.84', ZEB = '0.965 0.965 0.965', TRACK = '0.93 0.93 0.93', WHITE = '1 1 1', SILVER = '0.66 0.67 0.70', BRONZE = '0.70 0.44 0.20', CARRYC = '0.55 0.57 0.62';
  var MEDAL = [GOLD, SILVER, BRONZE], LINES = [GOLD, RED, DARK, '0.18 0.42 0.72', '0.20 0.56 0.32'];
  function mix(t) { // blanc → or selon t (0..1)
    var a = [1, 1, 1], b = [0.83, 0.63, 0.16]; return a.map(function (v, i) { return (v + (b[i] - v) * t).toFixed(3); }).join(' ');
  }
  // logo du club (en-tête des PDF et des images de classement)
  var LOGO_JPG = null, LOGO_IMG = null;
  try { fetch('img/club-logo-band.jpg').then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (ab) { if (!ab) return; var u = new Uint8Array(ab), t = ''; for (var i = 0; i < u.length; i++) t += String.fromCharCode(u[i]); LOGO_JPG = t; }).catch(function () {}); } catch (e) {}
  try { LOGO_IMG = new Image(); LOGO_IMG.src = 'img/club-logo.webp'; } catch (e) {}
  function Doc(title) {
    var pages = [], cur = null, d = {}; d.y = 0;
    function n2(v) { return (+v).toFixed(2); }
    function page() { cur = []; pages.push(cur); d.band(); }
    d.rect = function (x, y, w, h, rgb) { if (w <= 0 || h <= 0) return; cur.push(rgb + ' rg ' + n2(x) + ' ' + n2(y) + ' ' + n2(w) + ' ' + n2(h) + ' re f'); };
    d.circle = function (cx, cy, r, rgb) { var k = 0.5523 * r; cur.push(rgb + ' rg ' + n2(cx + r) + ' ' + n2(cy) + ' m ' + [[cx + r, cy + k, cx + k, cy + r, cx, cy + r], [cx - k, cy + r, cx - r, cy + k, cx - r, cy], [cx - r, cy - k, cx - k, cy - r, cx, cy - r], [cx + k, cy - r, cx + r, cy - k, cx + r, cy]].map(function (c) { return c.map(n2).join(' ') + ' c'; }).join(' ') + ' f'); };
    d.line = function (pts, rgb, w, dash) { cur.push((dash ? '[2 2] 0 d ' : '') + rgb + ' RG ' + w + ' w 1 J 1 j ' + pts.map(function (p, i) { return n2(p[0]) + ' ' + n2(p[1]) + (i ? ' l' : ' m'); }).join(' ') + ' S' + (dash ? ' [] 0 d' : '')); };
    d.tri = function (x, y, sz, up, rgb) { cur.push(rgb + ' rg ' + (up ? [[x, y - sz / 2], [x + sz, y - sz / 2], [x + sz / 2, y + sz / 2]] : [[x, y + sz / 2], [x + sz, y + sz / 2], [x + sz / 2, y - sz / 2]]).map(function (p, i) { return n2(p[0]) + ' ' + n2(p[1]) + (i ? ' l' : ' m'); }).join(' ') + ' f'); };
    d.mvIcon = function (x, yc, mv) { // ▲ vert, ▼ rouge, ● orange
      if (!mv) return;
      if (mv.prev == null) { d.text(x - 2, yc - 2.5, 'NOUV.', 5.5, true, GOLD); return; }
      if (mv.d > 0) d.tri(x, yc, 7, true, UPC); else if (mv.d < 0) d.tri(x, yc, 7, false, DNC); else d.circle(x + 3.5, yc, 3.3, EQC);
    };
    d.moves = function (mv, title) { // le classement général après un tournoi, en deux colonnes
      if (!mv || !mv.length) return;
      var half = Math.ceil(mv.length / 2), cw2 = CW / 2, lh = 13;
      d.need(34 + lh * Math.min(half, 6));
      d.text(M, d.y - 10, title || 'Classement général après ce tournoi', 9.5, true, INK); d.text(M, d.y - 10, 'vert : places gagnées · rouge : perdues · orange : même place · en gras : a joué', 7, false, GREY, 'r', CW); d.y -= 16;
      for (var q = 0; q < half; q++) {
        if (d.y - lh < M + 22) page();
        [mv[q], mv[q + half]].forEach(function (x, c) {
          if (!x) return; var x0 = M + c * cw2, yc = d.y - lh / 2;
          if (q % 2 === 0) d.rect(x0, d.y - lh, cw2 - 6, lh, ZEB);
          d.text(x0 + 2, yc - 3, String(x.rank), 8, true, '0.55 0.42 0.08', 'r', 16);
          d.mvIcon(x0 + 22, yc, x);
          d.text(x0 + 34, yc - 3, x.name, 8, x.played, INK, null, 112);
          var tx = x.prev == null ? 'entre au classement' : x.d === 0 ? 'reste ' + x.rank + 'e' : x.prev + 'e  >  ' + x.rank + 'e  (' + (x.d > 0 ? '+' : '-') + Math.abs(x.d) + ')';
          d.text(x0 + 148, yc - 3, tx, 7.5, x.d !== 0 && x.prev != null, x.prev == null ? GOLD : x.d > 0 ? UPC : x.d < 0 ? DNC : EQC, null, cw2 - 156);
        });
        d.y -= lh;
      }
      d.y -= 8;
    };
    d.text = function (x, y, s, size, bold, rgb, align, w) {
      var t = w ? fit(s, w, size, bold) : String(s), xx = x;
      if (align === 'c') xx = x + (w - tw(t, size, bold)) / 2; else if (align === 'r') xx = x + w - tw(t, size, bold);
      cur.push('BT ' + (rgb || INK) + ' rg /' + (bold ? 'F2' : 'F1') + ' ' + size + ' Tf ' + n2(xx) + ' ' + n2(y) + ' Td (' + pdesc(t) + ') Tj ET');
    };
    // une carte : la valeur en Helvetica gras, la couleur en ZapfDingbats (♠ ♥ ♦ ♣), cœur et carreau en rouge ; renvoie la largeur
    var ZD = { s: '\\253', h: '\\252', d: '\\251', c: '\\250' };
    d.card = function (x, y, c, size) {
      var r = c[0] === 'T' ? '10' : c[0], red = c[1] === 'h' || c[1] === 'd', col = red ? '0.80 0.12 0.15' : INK, w = tw(r, size, true);
      cur.push('BT ' + col + ' rg /F2 ' + size + ' Tf ' + n2(x) + ' ' + n2(y) + ' Td (' + r + ') Tj ET');
      cur.push('BT ' + col + ' rg /F3 ' + (size * 0.82).toFixed(2) + ' Tf ' + n2(x + w + 0.6) + ' ' + n2(y) + ' Td (' + ZD[c[1]] + ') Tj ET');
      return w + size * 0.82 * 0.79 + 3;
    };
    d.cards = function (x, y, L, size, maxW) { var x0 = x; L.forEach(function (c) { if (maxW && x - x0 > maxW - 14) return; x += d.card(x, y, c, size); }); return x - x0; };
    // paragraphe coupé en lignes, à partir de x, sur la largeur w
    d.para = function (x, s, size, rgb, w, bold) { w = w || (M + CW - x); var line = ''; String(s).split(' ').forEach(function (wd) { if (line && tw(line + ' ' + wd, size, bold) > w) { d.need(size + 3.5); d.text(x, d.y - size, line, size, bold, rgb || INK); d.y -= size + 3.5; line = wd; } else line = line ? line + ' ' + wd : wd; }); if (line) { d.need(size + 3.5); d.text(x, d.y - size, line, size, bold, rgb || INK); d.y -= size + 3.5; } };
    d.tw = tw;
    d.band = function () { d.rect(0, PH - 30, PW, 30, DARK); d.rect(0, PH - 32.5, PW, 2.5, GOLD); if (LOGO_JPG) { cur.push('q 44.35 0 0 27.65 ' + n2(M - 6) + ' ' + n2(PH - 29.3) + ' cm /Im1 Do Q'); d.text(M + 44, PH - 19.5, 'VIPOKER · POKER ACADEMY', 8.5, true, GOLD); } else d.text(M, PH - 19.5, 'POKER ACADEMY', 10, true, GOLD); d.text(M + 120, PH - 19.5, title, 9.5, false, '0.85 0.85 0.85', 'r', CW - 120); d.y = PH - 54; };
    d.newPage = page;
    d.need = function (h) { if (!cur || d.y - h < M + 22) page(); };
    d.h1 = function (s, sub, right) {
      d.need(70); d.text(M, d.y - 22, s, 24, true, INK, null, CW - 90); if (right) d.text(M, d.y - 22, right, 24, true, GOLD, 'r', CW); d.y -= 30;
      if (sub) { d.text(M, d.y - 11, sub, 9.5, false, GREY, null, CW); d.y -= 17; } d.rect(M, d.y - 2, 54, 3, GOLD); d.y -= 16;
    };
    d.h2 = function (s, sub) { d.need(46); d.text(M, d.y - 13, s, 14, true, INK, null, CW); d.y -= 18; if (sub) { d.text(M, d.y - 10, sub, 8.5, false, GREY, null, CW); d.y -= 14; } d.y -= 6; };
    d.note = function (s, size) { size = size || 8.5; var line = ''; String(s).split(' ').forEach(function (w) { if (tw(line + ' ' + w, size) > CW) { d.need(12); d.text(M, d.y - 9, line.trim(), size, false, GREY); d.y -= 12; line = ''; } line += ' ' + w; }); if (line.trim()) { d.need(12); d.text(M, d.y - 9, line.trim(), size, false, GREY); d.y -= 12; } };
    // tuiles de chiffres clés : [[étiquette, valeur, précision]]
    d.kpis = function (list) {
      d.need(70); var g = 10, w = (CW - g * (list.length - 1)) / list.length, h = 62, y0 = d.y - h;
      list.forEach(function (k, i) {
        var x = M + i * (w + g); d.rect(x, y0, w, h, PALE); d.rect(x, y0 + h - 3, w, 3, k[3] || GOLD);
        d.text(x + 8, y0 + h - 15, String(k[0]).toUpperCase(), 7, true, GREY, null, w - 16);
        d.text(x + 8, y0 + 22, String(k[1]), String(k[1]).length > 9 ? 13 : 20, true, k[3] === RED ? RED : INK, null, w - 16);
        if (k[2]) d.text(x + 8, y0 + 8, k[2], 7, false, GREY, null, w - 16);
      });
      d.y = y0 - 16;
    };
    // podium : 2e, 1er, 3e
    d.podium = function (st, sub) {
      if (!st.length) return; d.need(130);
      var w = 130, g = 14, x0 = M + (CW - 3 * w - 2 * g) / 2, base = d.y - 124, H = [50, 36, 26];
      [1, 0, 2].forEach(function (k, j) {
        var o = st[k]; if (!o) return; var x = x0 + j * (w + g), h = H[k];
        d.rect(x, base, w, h, k === 0 ? DARK : '0.20 0.20 0.20'); d.rect(x, base + h - 3, w, 3, MEDAL[k]);
        d.text(x, base + h / 2 - 7, String(k + 1), k === 0 ? 22 : 17, true, MEDAL[k], 'c', w);
        var cy = base + h + 20; d.circle(x + w / 2, cy, 16, MEDAL[k]); d.circle(x + w / 2, cy, 12.5, WHITE); d.circle(x + w / 2, cy, 11, MEDAL[k]);
        d.text(x + w / 2 - 11, cy - 4.5, ['1er', '2e', '3e'][k], 9.5, true, k === 0 ? DARK : WHITE, 'c', 22);
        d.text(x, cy + 37, o.name, 12.5, true, INK, 'c', w);
        d.text(x, cy + 22, f1(o.total) + ' pts' + (sub ? '' : ''), 10, true, '0.55 0.42 0.08', 'c', w);
      });
      d.y = base - 14;
    };
    d.legend = function (items) { var x = M; d.need(16); items.forEach(function (it) { d.rect(x, d.y - 9, 9, 9, it[1]); d.text(x + 13, d.y - 8, it[0], 8, false, INK); x += 22 + tw(it[0], 8); }); d.y -= 18; };
    // classement en barres : mercredi (or), deep (bronze), primes (rouge)
    d.bars = function (st, PMX) {
      // colonnes à droite : tournois joués, primes (nombre et points), points de classement, total
      var nameW = 120, CO = [['TOURN.', 34], ['PRIMES', 52], ['CLASS.', 46], ['TOTAL', 48]], cwS = CO.reduce(function (a, c) { return a + c[1]; }, 0);
      var bx = M + 26 + nameW, bw = CW - 26 - nameW - cwS - 8, max = Math.max.apply(null, st.map(function (o) { return o.total; }).concat([1]));
      function colX(k) { var x = bx + bw + 8; for (var j = 0; j < k; j++) x += CO[j][1]; return x; }
      function head() { d.text(bx, d.y - 8, 'POINTS', 7, true, GREY); CO.forEach(function (c, k) { d.text(colX(k), d.y - 8, c[0], 7, true, GREY, 'r', c[1] - 4); }); d.y -= 14; }
      d.need(60); head();
      st.forEach(function (o, i) {
        if (d.y - 23 < M + 22) { page(); head(); }
        var yc = d.y - 11.5, p = i < 3;
        if (p) d.rect(M, d.y - 23, CW, 23, PALE); else if (i % 2) d.rect(M, d.y - 23, CW, 23, ZEB);
        var rk = o.rank || i + 1, pm = rk <= 3; p = pm;
        if (pm && !(i < 3)) d.rect(M, d.y - 23, CW, 23, PALE);
        d.circle(M + 11, yc, 9, pm ? MEDAL[rk - 1] : '0.86 0.86 0.86'); d.text(M + 2, yc - 3.2, String(rk), 8.5, true, pm && rk !== 1 ? WHITE : INK, 'c', 18);
        var mvo = PMX && PMX.map[String(o.name).trim().toLowerCase()];
        d.text(M + 26, yc + 1, o.name, 10.5, true, INK, null, nameW - (mvo ? 40 : 4));
        if (mvo) { d.mvIcon(M + 26 + Math.min(tw(o.name, 10.5, true), nameW - 40) + 5, yc + 4.5, mvo); if (mvo.prev != null && mvo.d !== 0) d.text(M + 26 + Math.min(tw(o.name, 10.5, true), nameW - 40) + 14, yc + 1.5, 'av. ' + mvo.prev + 'e', 6.5, true, mvo.d > 0 ? UPC : DNC); }
        d.text(M + 26, yc - 9, (o.nT ? (o.wins ? o.wins + ' victoire' + (o.wins > 1 ? 's' : '') : 'moy. ' + f1(o.moy)) : o.carry ? 'repris : ' + f1(o.carry) + ' pts' : '') + (o.kos ? ' · ' + o.kos + ' élim.' : ''), 7, false, GREY, null, nameW - 4);
        d.rect(bx, yc - 5, bw, 10, TRACK);
        var x = bx, sc = bw / max;
        [[o.carry || 0, BAR_C], [o.mer, BAR_M], [o.deep, BAR_D], [o.bonus, BAR_P]].forEach(function (s) { if (s[0] > 0) { d.rect(x, yc - 5, s[0] * sc, 10, s[1]); x += s[0] * sc; } });
        d.text(colX(0), yc - 3.5, o.n ? String(o.n) : '—', 9.5, false, INK, 'r', CO[0][1] - 4);
        d.text(colX(1), yc - 3.5, o.bty ? o.bty + ' · +' + f1(o.bonus) : '—', 9.5, !!o.bty, o.bty ? RED : INK, 'r', CO[1][1] - 4);
        d.text(colX(2), yc - 3.5, f1(o.cls != null ? o.cls : o.total - o.bonus), 9.5, false, INK, 'r', CO[2][1] - 4);
        d.text(colX(3), yc - 4, f1(o.total), 11.5, true, INK, 'r', CO[3][1] - 4);
        d.y -= 23;
      });
      d.y -= 8;
    };
    // la course au titre : points cumulés des 5 premiers, semaine après semaine
    d.race = function (D) {
      var top = D.st.slice(0, 5), W = D.weeks; if (!top.length || W.length < 2) return;
      d.need(200); var lw = 120, x0 = M + 30, x1 = M + CW - lw - 10, y0 = d.y - 165, y1 = d.y - 8;
      var max = Math.max.apply(null, top.map(function (o) { return o.total; })), step = max > 120 ? 40 : max > 60 ? 20 : 10, top2 = Math.ceil(max / step) * step || step;
      for (var v = 0; v <= top2; v += step) { var yy = y0 + v / top2 * (y1 - y0); d.line([[x0, yy], [x1, yy]], v ? '0.85 0.85 0.85' : '0.5 0.5 0.5', v ? 0.5 : 0.8, !!v); d.text(M, yy - 3, String(v), 7, false, GREY, 'r', 24); }
      var X = function (i) { return x0 + (W.length === 1 ? 0 : i / (W.length - 1) * (x1 - x0)); };
      var lab = Math.ceil(W.length / 12);
      W.forEach(function (w, i) { if (i % lab === 0 || i === W.length - 1) d.text(X(i) - 20, y0 - 12, w.short, 7, false, GREY, 'c', 40); if (w.deep) d.rect(X(i) - 1, y0, 2, 4, DEEPC); });
      top.slice().reverse().forEach(function (o, jj) {
        var j = top.length - 1 - jj, k = o.name.toLowerCase(), pts = [];
        W.forEach(function (w, i) { var g = w.rk[k]; pts.push([X(i), y0 + (g ? g.t : 0) / top2 * (y1 - y0)]); });
        d.line(pts, LINES[j], j === 0 ? 2.6 : 1.8);
        pts.forEach(function (p) { d.circle(p[0], p[1], j === 0 ? 2.6 : 2, LINES[j]); });
      });
      top.forEach(function (o, j) { var yy = y1 - 6 - j * 22; d.rect(x1 + 14, yy - 2, 12, 4, LINES[j]); d.circle(x1 + 20, yy, 3, LINES[j]); d.text(x1 + 32, yy - 1, o.name, 9, true, INK, null, lw - 30); d.text(x1 + 32, yy - 11, f1(o.total) + ' pts', 7.5, false, GREY); });
      d.y = y0 - 26;
    };
    // carte des semaines : une colonne par semaine, case dorée selon les points
    d.heat = function (D) {
      var W = D.weeks, st = D.st; if (!W.length || !st.length) return;
      var per = 13, max = 0; W.forEach(function (w) { Object.keys(w.pts).forEach(function (k) { max = Math.max(max, w.pts[k]); }); });
      for (var c0 = 0; c0 < W.length; c0 += per) {
        var ws = W.slice(c0, c0 + per), nameW = 110, cw = Math.min(30, (CW - 20 - nameW - 46) / ws.length), gx = M + 20 + nameW;
        var headH = 26, head = function () {
          ws.forEach(function (w, i) { d.rect(gx + i * cw + 1, d.y - headH, cw - 2, headH, w.deep ? DEEPC : DARK); d.text(gx + i * cw, d.y - 11, w.short, 7.5, true, GOLD, 'c', cw); d.text(gx + i * cw, d.y - 21, dm(w.from), 6.5, false, '0.85 0.85 0.85', 'c', cw); });
          d.rect(gx + ws.length * cw + 4, d.y - headH, 42, headH, GOLD); d.text(gx + ws.length * cw + 4, d.y - 16, 'TOTAL', 7.5, true, DARK, 'c', 42); d.y -= headH + 2;
        };
        d.need(headH + 18 * Math.min(4, st.length)); head();
        st.forEach(function (o, i) {
          if (d.y - 17 < M + 22) { page(); head(); }
          var k = o.name.toLowerCase(), yc = d.y - 8.5;
          d.text(M, yc - 3, String(i + 1), 8, true, i < 3 ? '0.55 0.42 0.08' : GREY, 'r', 14); d.text(M + 20, yc - 3, o.name, 8.5, i < 3, INK, null, nameW - 4);
          ws.forEach(function (w, j) {
            var v = w.pts[k], x = gx + j * cw + 1;
            if (v === undefined) { d.rect(x, d.y - 16, cw - 2, 15, '0.975 0.975 0.975'); d.text(x, yc - 3, '–', 7, false, '0.75 0.75 0.75', 'c', cw - 2); }
            else { var t = v / (max || 1); d.rect(x, d.y - 16, cw - 2, 15, mix(0.12 + 0.88 * t)); d.text(x, yc - 3, f1(v), 7, t > 0.55, INK, 'c', cw - 2); }
          });
          d.rect(gx + ws.length * cw + 4, d.y - 16, 42, 15, PALE); d.text(gx + ws.length * cw + 4, yc - 3.5, f1(o.total), 8.5, true, INK, 'c', 42);
          d.y -= 17;
        });
        d.y -= 10;
      }
    };
    // fiche d’un tournoi : bandeau coloré, chiffres, tableau avec médailles et prime en rouge
    // hauteur d'un bloc « classement général après ce tournoi »
    d.movesH = function (mv) { return mv && mv.length ? 16 + 13 * Math.ceil(mv.length / 2) + 8 + 10 : 0; };
    d.tourney = function (tn, bare, extra) {
      var dp = tn.type === 'deep', lib = tn.type === 'libre', bg = dp ? DARK : lib ? '0.55 0.55 0.55' : GOLD, fg = dp ? GOLD : lib ? WHITE : DARK;
      var cols = [[0, 30, 'c', '#'], [30, 130, 'l', 'Joueur'], [160, 46, 'c', 'Points'], [206, 36, 'c', 'Prime'], [242, 130, 'l', 'Éliminé par'], [372, 44, 'c', 'Heure'], [416, CW - 416, 'c', 'Niveau']];
      function thead() { d.rect(M, d.y - 15, CW, 15, '0.20 0.20 0.20'); cols.forEach(function (c) { d.text(M + c[0] + 4, d.y - 10.5, c[3].toUpperCase(), 6.8, true, '0.85 0.85 0.85', c[2], c[1] - 8); }); d.y -= 15; }
      // un tournoi reste sur une seule page avec son classement général quand ça tient : sinon il commence sur une page neuve
      var full = (bare ? 0 : 54) + 15 + 17 * tn.rows.length + 16 + (extra || 0), room = PH - 54 - (M + 22);
      d.need(Math.min(full, room));
      if (!bare) {
      d.rect(M, d.y - 30, CW, 30, bg); d.text(M + 10, d.y - 19.5, L().TYPES[tn.type].name + (dp ? '  ×1,5' : ''), 13, true, fg, null, CW - 150); d.text(M, d.y - 19.5, dfr(tn.date), 11, true, fg, 'r', CW - 10); d.y -= 30;
      var chips = [tn.n + ' joueurs'].concat(tn.manual ? ['saisi à la main'] : [], tn.re ? [tn.re + ' re-entry'] : [], tn.add ? [tn.add + ' add-on'] : [], tnLength(tn) ? ['durée ' + tnLength(tn)] : [], ['vainqueur : ' + (tn.winner || '—')], tn.holder ? ['tête mise à prix : ' + tn.holder] : []);
      d.rect(M, d.y - 22, CW, 22, PALE); var x = M + 8;
      chips.forEach(function (c, i) { var w = tw(c, 8, i === chips.length - 1 && tn.holder); if (x + w > M + CW - 6) return; d.text(x, d.y - 14.5, c, 8, /vainqueur/.test(c), /tête/.test(c) ? RED : INK); x += w + 16; });
      d.y -= 24; }
      thead();
      tn.rows.forEach(function (r, i) {
        if (d.y - 17 < M + 22) { page(); thead(); }
        var p = r.place <= 3, yc = d.y - 8.5;
        if (p) d.rect(M, d.y - 17, CW, 17, PALE); else if (i % 2) d.rect(M, d.y - 17, CW, 17, ZEB);
        if (p) { d.circle(M + 15, yc, 7, MEDAL[r.place - 1]); d.text(M + 8, yc - 2.8, String(r.place), 7.5, true, r.place === 1 ? DARK : WHITE, 'c', 14); }
        else d.text(M + 4, yc - 3, String(r.place), 8.5, false, GREY, 'c', 22);
        d.text(M + cols[1][0] + 4, yc - 3, r.name + (r.entries > 1 ? '  (' + r.entries + ' entrées)' : '') + (r.prize ? '  · ' + r.prize + ' €' : ''), 9, p, INK, null, cols[1][1] - 8);
        d.text(M + cols[2][0] + 4, yc - 3, f1(r.total), 9, true, INK, 'c', cols[2][1] - 8);
        if (r.bonus) d.text(M + cols[3][0] + 4, yc - 3, '+' + f1(r.bonus), 9, true, RED, 'c', cols[3][1] - 8);
        d.text(M + cols[4][0] + 4, yc - 3, r.koBy || (r.place === 1 ? 'vainqueur' : ''), 9, false, r.koBy ? INK : '0.55 0.42 0.08', null, cols[4][1] - 8);
        d.text(M + cols[5][0] + 4, yc - 3, hm(r.koAt), 8.5, false, GREY, 'c', cols[5][1] - 8);
        d.text(M + cols[6][0] + 4, yc - 3, String(r.koLevel || '').replace(/^niveau\s+/i, ''), 8.5, false, GREY, 'c', cols[6][1] - 8);
        d.y -= 17;
      });
      d.y -= 16;
    };
    d.bytes = function () {
      var n = pages.length, objs = [];
      objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
      objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
      objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
      var kids = [], imgNo = LOGO_JPG ? 5 + n * 2 : 0;
      pages.forEach(function (p, i) {
        var po = 5 + i * 2, co = po + 1;
        p.push(GOLD + ' rg ' + M + ' 34 ' + CW.toFixed(2) + ' 0.6 re f');
        p.push('BT ' + GREY + ' rg /F1 7.5 Tf ' + M + ' 22 Td (' + pdesc('Édité le ' + new Date().toLocaleDateString('fr-FR') + ' à ' + hhmm(new Date()) + ' avec Poker Academy · merci à tous') + ') Tj ET');
        var pg = 'Page ' + (i + 1) + ' / ' + n; p.push('BT ' + GREY + ' rg /F1 7.5 Tf ' + (PW - M - tw(pg, 7.5)).toFixed(2) + ' 22 Td (' + pg + ') Tj ET');
        var s = p.join('\n');
        objs[po] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 << /Type /Font /Subtype /Type1 /BaseFont /ZapfDingbats >> >>' + (imgNo ? ' /XObject << /Im1 ' + imgNo + ' 0 R >>' : '') + ' >> /Contents ' + co + ' 0 R >>';
        objs[co] = '<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream';
        kids.push(po + ' 0 R');
      });
      objs[2] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>';
      if (imgNo) objs[imgNo] = '<< /Type /XObject /Subtype /Image /Width 154 /Height 96 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + LOGO_JPG.length + ' >>\nstream\n' + LOGO_JPG + '\nendstream';
      var out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', off = [];
      for (var i = 1; i < objs.length; i++) { off[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
      var xr = out.length; out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
      for (var j = 1; j < objs.length; j++) out += ('000000000' + off[j]).slice(-10) + ' 00000 n \n';
      out += 'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R /Info << /Title (' + pdesc(title) + ') /Producer (Poker Academy) >> >>\nstartxref\n' + xr + '\n%%EOF\n';
      var b = new Uint8Array(out.length); for (var k = 0; k < out.length; k++) b[k] = out.charCodeAt(k) & 255; return b;
    };
    return d;
  }
  function yearPdf(year, stamp) {
    var D = yearData(year), doc = Doc('Championnat du club ' + year);
    doc.newPage();
    doc.h1('Championnat du club', 'Classement général : mercredis et deeps comptent ensemble (le deep rapporte ×1,5) · les 3 premiers sont récompensés' + carryNote(year), year);
    if (stamp) { doc.text(M, doc.y - 10, stamp, 10.5, true, GOLD, null, CW); doc.y -= 20; } // horodatage : quand et après quoi ce PDF a été fait
    var cyK = L().carryOf ? L().carryOf(year) : null;
    doc.kpis([['Tournois', D.nT, (cyK ? 'depuis la reprise du ' + dfr(cyK.date) + ' · ' : '') + D.nMer + ' mercredi · ' + D.nDeep + ' deep' + (D.nLib ? ' · ' + D.nLib + ' hors champ.' : '')], ['Joueurs classés', D.st.length, cyK ? 'reprise comprise' : 'au moins un tournoi'], ['Moyenne de joueurs', D.nT ? f1(D.avgPlayers) : '—', 'par tournoi'], ['Primes', '+' + f1(D.primes), 'points de prime', RED]]);
    doc.podium(D.st);
    doc.h2('Classement général');
    doc.legend([['Mercredi', BAR_M], ['Deep ×1,5', BAR_D], ['Primes', BAR_P]].concat(cyK ? [['Reprise au ' + dfr(cyK.date), BAR_C]] : []));
    var PMV = L().lastMoves ? L().lastMoves(year) : null;
    if (PMV) doc.note('Triangle vert : places gagnées au dernier tournoi (' + L().TYPES[PMV.type].name.toLowerCase() + ' du ' + dfr(PMV.date) + '), rouge : perdues, rond orange : même place ; « av. 3e » = sa place avant ce tournoi.', 7.5);
    doc.bars(D.st, PMV);
    doc.note('Barème : le 1er marque autant de points qu’il y a de joueurs, le 2e un de moins… le dernier 1 point, plus un bonus podium de 5, 3 et 1 points aux 3 premiers. Deep du vendredi : points de place ×1,5, ajoutés au même total que les mercredis. Colonnes : TOURN. = tournois joués, PRIMES = têtes mises à prix éliminées · points rapportés, CLASS. = points de classement sans les primes. Prime : ' + L().BONUS + ' points pour qui élimine le vainqueur du tournoi précédent du même type. Moyenne = total ÷ tournois joués. À égalité de points, la meilleure place moyenne passe devant.');
    if (D.weeks.length) {
      doc.newPage(); doc.h1('La saison semaine après semaine', 'Course au titre (points cumulés des 5 premiers), puis les points marqués chaque semaine.');
      if (D.weeks.length > 1) { doc.h2('La course au titre'); doc.race(D); }
      doc.h2('Points par semaine', 'Plus la case est dorée, plus le joueur a marqué · en-tête bronze : semaine avec un deep');
      doc.heat(D);
      doc.h2('Vainqueurs de la semaine');
      var wl = D.weeks.slice().reverse(), half = Math.ceil(wl.length / 2), cw2 = CW / 2;
      for (var q = 0; q < half; q++) { doc.need(13); [wl[q], wl[q + half]].forEach(function (w, c) { if (!w) return; var x = M + c * cw2; doc.text(x, doc.y - 9, w.short, 8, true, '0.55 0.42 0.08'); doc.text(x + 28, doc.y - 9, w.games, 8, false, INK, null, cw2 - 34); }); doc.y -= 13; }
    }
    if (D.list.length) { doc.newPage(); doc.h1('Les tournois', D.list.length + ' tournoi' + (D.list.length > 1 ? 's' : '') + ', du plus récent au plus ancien · qui a sorti qui, heure, niveau · prime en rouge'); D.list.slice().reverse().forEach(function (tn) { var mv = L().moves ? L().moves(tn.id) : null; doc.tourney(tn, false, doc.movesH(mv)); if (mv) doc.moves(mv); }); }
    if (cyK && cyK.rows && cyK.rows.length) {
      doc.newPage(); doc.h1('La reprise du classement', 'Les points de chaque joueur au ' + dfr(cyK.date) + ', avant le premier tournoi joué avec l’appli · ils comptent dans le total');
      var rws = cyK.rows.slice().sort(function (a, b) { return b.pts - a.pts; }), cc = [[0, 40, 'c', 'Rang'], [40, 220, 'l', 'Joueur'], [260, 80, 'c', 'Points'], [340, 80, 'c', 'Tournois'], [420, CW - 420, 'c', 'Primes']];
      doc.rect(M, doc.y - 15, CW, 15, '0.20 0.20 0.20'); cc.forEach(function (c) { doc.text(M + c[0] + 4, doc.y - 10.5, c[3].toUpperCase(), 6.8, true, '0.85 0.85 0.85', c[2], c[1] - 8); }); doc.y -= 15;
      var rk = 0;
      rws.forEach(function (r, i) {
        doc.need(17); if (i === 0 || r.pts !== rws[i - 1].pts) rk = i + 1;
        if (i % 2) doc.rect(M, doc.y - 17, CW, 17, PALE);
        var v = [String(rk), r.name, f1(r.pts), r.n ? String(r.n) : '–', r.b ? String(r.b) : '–'];
        cc.forEach(function (c, j) { doc.text(M + c[0] + 4, doc.y - 12, v[j], 9, j < 3, INK, c[2], c[1] - 8); });
        doc.y -= 17;
      });
    }
    return doc.bytes();
  }
  function awardsPdf(year) {
    var lg = L(), list = lg.load().list.filter(function (x) { return x.date.slice(0, 4) === year; }), st = lg.standings(list, year), tr = lg.trophies(list), doc = Doc('Remise des prix ' + year);
    doc.newPage(); doc.h1('Remise des prix', 'Championnat du club · ' + list.length + ' tournois · merci à tous', year);
    doc.podium(st);
    doc.h2('Les trophées de la saison');
    var cw = (CW - 12) / 2, h = 64;
    tr.forEach(function (t, i) {
      var col = i % 2; if (col === 0) doc.need(h + 10); var x = M + col * (cw + 12), y0 = doc.y - h;
      doc.rect(x, y0, cw, h, PALE); doc.rect(x, y0, 4, h, GOLD);
      doc.circle(x + 30, y0 + h / 2, 17, t.k === 'champion' ? GOLD : DARK); doc.text(x + 13, y0 + h / 2 - 4.5, String(i + 1), 13, true, t.k === 'champion' ? DARK : GOLD, 'c', 34);
      doc.text(x + 58, y0 + h - 17, t.title.toUpperCase(), 8, true, '0.55 0.42 0.08', null, cw - 66);
      doc.text(x + 58, y0 + h - 36, t.who, 15, true, INK, null, cw - 66);
      doc.text(x + 58, y0 + 11, t.val + ' · ' + t.desc, 7.5, false, GREY, null, cw - 66);
      if (col === 1 || i === tr.length - 1) doc.y = y0 - 10;
    });
    var pal = lg.palmares();
    if (pal.length) { doc.h2('Palmarès du club'); pal.forEach(function (p) { doc.need(16); doc.text(M, doc.y - 11, p.year, 11, true, '0.55 0.42 0.08'); doc.text(M + 46, doc.y - 11, p.podium.map(function (o, i) { return ['1er', '2e', '3e'][i] + ' ' + o.name + ' (' + f1(o.total) + ')'; }).join('   ·   ') + (p.closed ? '' : '   — en cours'), 9.5, false, INK, null, CW - 46); doc.y -= 17; }); }
    return doc.bytes();
  }
  function tnPdf(tn) {
    var doc = Doc(tnTitle(tn)); doc.newPage();
    doc.h1(L().TYPES[tn.type].name, tnSub(tn), dm(tn.date));
    doc.kpis([['Joueurs', tn.n, tn.re ? tn.re + ' re-entry' : ''], ['Add-on', tn.add || 0, ''], ['Durée', tnLength(tn) || '—', 'première à dernière sortie'], ['Vainqueur', tn.winner || '—', tn.type === 'deep' ? 'points ×1,5' : '']]);
    doc.tourney(tn, true);
    if (L().moves) { doc.y -= 10; doc.moves(L().moves(tn.id)); }
    return doc.bytes();
  }
  /* ---------- Image du classement pour le groupe WhatsApp (1080 × 1350) ---------- */
  function rankCanvas(year) {
    var lg = L(), D = yearData(year), list = D.list.filter(function (x) { return x.type !== 'libre'; });
    var last = D.list[D.list.length - 1], lastW = last ? lg.week(last.date) : null;
    var prev = lg.standings(D.list.filter(function (x) { return lg.week(x.date) !== lastW; }), year), pr = {};
    prev.forEach(function (o, i) { pr[o.name.toLowerCase()] = i + 1; });
    var st = D.st, W = 1080, Hh = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
    var c = cv.getContext('2d'), G = '#ffd23f', GD = '#b8901f', BR = '#9a6a18', RD = '#e0464c', DISP = '800 {s}px "Big Shoulders Display", Impact, "Arial Narrow", sans-serif', TXT = '{w} {s}px "IBM Plex Sans", system-ui, sans-serif';
    function F(t, s, w) { return t.replace('{s}', s).replace('{w}', w || 400); }
    function txt(s, x, y, font, col, al) { c.font = font; c.fillStyle = col; c.textAlign = al || 'left'; c.fillText(s, x, y); }
    function fitTxt(s, w, font) { c.font = font; s = String(s); while (s.length > 1 && c.measureText(s).width > w) s = s.slice(0, -2) + '…'; return s; }
    function rr(x, y, w, h, r, col) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fillStyle = col; c.fill(); }
    function circ(x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
    // fond
    var g = c.createRadialGradient(300, 200, 50, 540, 600, 1100); g.addColorStop(0, '#231c09'); g.addColorStop(1, '#0b0b0d'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.fillStyle = G; c.fillRect(0, 0, W, 10);
    if (LOGO_IMG && LOGO_IMG.complete && LOGO_IMG.naturalWidth) { var lh = 80, lw = lh * LOGO_IMG.naturalWidth / LOGO_IMG.naturalHeight; c.drawImage(LOGO_IMG, 52, 14, lw, lh); } else txt('POKER ACADEMY', 60, 74, F(DISP, 30), G); c.letterSpacing = '0px';
    [['♣', '#999'], ['♦', RD], ['♥', RD], ['♠', '#999']].forEach(function (q, i) { txt(q[0], W - 60 - i * 40, 74, F(TXT, 32, 700), q[1], 'right'); });
    txt('CHAMPIONNAT', 60, 170, F(DISP, 100), '#fff'); txt('DU CLUB ' + year, 60, 262, F(DISP, 100), G);
    if (last) {
      rr(60, 292, W - 120, 74, 16, 'rgba(255,255,255,.06)');
      var lab = lg.TYPES[last.type].short + ' du ' + dfr(last.date).slice(0, 5) + ' · ' + last.n + ' joueurs';
      txt(lab, 84, 340, F(TXT, 28, 400), '#ccc'); c.font = F(TXT, 28, 400); var lw = c.measureText(lab + '   ').width;
      txt('🏆 ' + (last.winner || '—'), 84 + lw, 340, F(TXT, 30, 700), G);
    }
    // podium
    var pw = 290, gap = 30, x0 = (W - 3 * pw - 2 * gap) / 2, base = 770, HS = [165, 120, 90], MC = [G, '#c3c6cc', '#c8814a'];
    [1, 0, 2].forEach(function (k, j) {
      var o = st[k]; if (!o) return; var x = x0 + j * (pw + gap), h = HS[k];
      var gg = c.createLinearGradient(0, base - h, 0, base); gg.addColorStop(0, k === 0 ? '#2a2210' : '#202024'); gg.addColorStop(1, '#141416'); c.fillStyle = gg; c.fillRect(x, base - h, pw, h);
      c.fillStyle = MC[k]; c.fillRect(x, base - h, pw, 8);
      txt(String(k + 1), x + pw / 2, base - h / 2 + 30, F(DISP, k === 0 ? 92 : 72), MC[k], 'center');
      var cy = base - h - 62; circ(x + pw / 2, cy, 44, MC[k]); circ(x + pw / 2, cy, 36, '#111'); circ(x + pw / 2, cy, 31, MC[k]);
      txt(['1er', '2e', '3e'][k], x + pw / 2, cy + 12, F(DISP, 34), '#111', 'center');
      txt(fitTxt(o.name, pw - 10, F(DISP, 52)), x + pw / 2, cy - 98, F(DISP, 52), '#fff', 'center');
      txt(f1(o.total) + ' pts', x + pw / 2, cy - 56, F(TXT, 30, 700), MC[k], 'center');
      var ev = pr[o.name.toLowerCase()], d = ev ? ev - (k + 1) : 0;
      if (d) txt((d > 0 ? '▲ ' : '▼ ') + Math.abs(d), x + pw - 16, base - h + 46, F(TXT, 26, 700), d > 0 ? '#3ddc84' : RD, 'right');
    });
    // classement 4 à 12
    var rows = st.slice(3, 12), y = 792, rh = Math.min(56, (1255 - y) / Math.max(rows.length, 1)), max = st.length ? st[0].total : 1;
    rows.forEach(function (o, i) {
      var r = o.rank || i + 4, yy = y + i * rh, yc = yy + rh / 2;
      if (i % 2 === 0) rr(50, yy + 3, W - 100, rh - 6, 12, 'rgba(255,255,255,.04)');
      circ(92, yc, 22, '#26262c'); txt(String(r), 92, yc + 9, F(DISP, 28), '#ddd', 'center');
      txt(fitTxt(o.name, 230, F(TXT, 30, 700)), 130, yc + 10, F(TXT, 30, 700), '#fff');
      var bx = 380, bw = 420, sc = bw / max; rr(bx, yc - 9, bw, 18, 9, 'rgba(255,255,255,.08)');
      var xx = bx; [[o.carry || 0, '#2f6fe4'], [o.mer, '#22b14c'], [o.deep, '#ffc400'], [o.bonus, '#e5262b']].forEach(function (sg) { if (sg[0] > 0) { c.fillStyle = sg[1]; c.fillRect(xx, yc - 9, sg[0] * sc, 18); xx += sg[0] * sc; } });
      txt(f1(o.total), 900, yc + 12, F(DISP, 40), G, 'right');
      var ev = pr[o.name.toLowerCase()], d = ev ? ev - r : null;
      txt(d === null ? 'nouveau' : d > 0 ? '▲ ' + d : d < 0 ? '▼ ' + (-d) : '=', 1020, yc + 9, F(TXT, d === null ? 20 : 26, 700), d === null ? G : d > 0 ? '#3ddc84' : d < 0 ? RD : '#888', 'right');
    });
    // pied
    c.fillStyle = '#2e2e35'; c.fillRect(60, 1268, W - 120, 2);
    var lx = 60; [['Mercredi', '#22b14c'], ['Deep ×1,5', '#ffc400'], ['Prime', '#e5262b']].concat(L().carryOf && L().carryOf(year) ? [['Reprise', '#2f6fe4']] : []).forEach(function (it) { c.fillStyle = it[1]; c.fillRect(lx, 1291, 22, 22); txt(it[0], lx + 32, 1310, F(TXT, 24, 400), '#bbb'); c.font = F(TXT, 24, 400); lx += 60 + c.measureText(it[0]).width; });
    var cyI = L().carryOf ? L().carryOf(year) : null;
    // la légende a toute la ligne ; les chiffres et le merci passent sur la ligne du dessous
    txt(list.length ? list.length + ' tournois · moyenne ' + f1(D.avgPlayers) + ' joueurs' + (cyI ? ' · reprise au ' + dfr(cyI.date) : '') : (cyI ? 'Classement repris au ' + dfr(cyI.date) : '0 tournoi'), 60, 1340, F(TXT, 20, 400), '#999', 'left');
    c.font = F(TXT, 20, 700); txt('♥', W - 60, 1340, F(TXT, 20, 700), RD, 'right'); var hw = c.measureText('♥').width; txt('Merci à tous', W - 66 - hw, 1340, F(TXT, 20, 400), '#999', 'right');
    return cv;
  }

  /* ---------- Image du résultat d'un tournoi (1080 de large, la hauteur suit le nombre de joueurs) ---------- */
  function tnCanvas(tn) {
    var lg = L(), rows = tn.rows.slice().sort(function (a, b) { return a.place - b.place; }), rest = rows.slice(3), rh = 52;
    var W = 1080, Hh = Math.max(1350, 830 + rest.length * rh + 120), cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
    var c = cv.getContext('2d'), G = '#ffd23f', RD = '#e0464c', DISP = '800 {s}px "Big Shoulders Display", Impact, "Arial Narrow", sans-serif', TXT = '{w} {s}px "IBM Plex Sans", system-ui, sans-serif';
    function F(t, sz, w) { return t.replace('{s}', sz).replace('{w}', w || 400); }
    function txt(t, x, y, font, col, al) { c.font = font; c.fillStyle = col; c.textAlign = al || 'left'; c.fillText(t, x, y); }
    function fitTxt(t, w, font) { c.font = font; t = String(t); while (t.length > 1 && c.measureText(t).width > w) t = t.slice(0, -2) + '…'; return t; }
    function rr(x, y, w, h, r, col) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fillStyle = col; c.fill(); }
    function circ(x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
    var g = c.createRadialGradient(300, 200, 50, 540, 600, 1100); g.addColorStop(0, '#231c09'); g.addColorStop(1, '#0b0b0d'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.fillStyle = G; c.fillRect(0, 0, W, 10);
    if (LOGO_IMG && LOGO_IMG.complete && LOGO_IMG.naturalWidth) { var lh = 80, lw = lh * LOGO_IMG.naturalWidth / LOGO_IMG.naturalHeight; c.drawImage(LOGO_IMG, 52, 14, lw, lh); } else txt('POKER ACADEMY', 60, 74, F(DISP, 30), G);
    [['♣', '#999'], ['♦', RD], ['♥', RD], ['♠', '#999']].forEach(function (q, i) { txt(q[0], W - 60 - i * 40, 74, F(TXT, 32, 700), q[1], 'right'); });
    var T = lg.TYPES[tn.type] || { name: tn.type };
    txt(String(T.name).toUpperCase(), 60, 170, F(DISP, 84), '#fff'); txt('DU ' + dfr(tn.date), 60, 252, F(DISP, 84), G);
    rr(60, 286, W - 120, 74, 16, 'rgba(255,255,255,.06)');
    var lab = tn.n + ' joueurs' + (tn.re ? ' · ' + tn.re + ' re-entry' : '') + (tn.add ? ' · ' + tn.add + ' add-on' : '') + (tn.type === 'deep' ? ' · points ×1,5' : '') + (tnLength(tn) ? ' · ' + tnLength(tn) : '');
    txt(fitTxt(lab, W - 170, F(TXT, 28, 400)), 84, 334, F(TXT, 28, 400), '#ccc');
    // podium du tournoi
    var pw = 290, gap = 30, x0 = (W - 3 * pw - 2 * gap) / 2, base = 770, HS = [165, 120, 90], MC = [G, '#c3c6cc', '#c8814a'];
    [1, 0, 2].forEach(function (k, j) {
      var o = rows[k]; if (!o) return; var x = x0 + j * (pw + gap), h = HS[k];
      var gg = c.createLinearGradient(0, base - h, 0, base); gg.addColorStop(0, k === 0 ? '#2a2210' : '#202024'); gg.addColorStop(1, '#141416'); c.fillStyle = gg; c.fillRect(x, base - h, pw, h);
      c.fillStyle = MC[k]; c.fillRect(x, base - h, pw, 8);
      txt(String(k + 1), x + pw / 2, base - h / 2 + 30, F(DISP, k === 0 ? 92 : 72), MC[k], 'center');
      var cy = base - h - 62; circ(x + pw / 2, cy, 44, MC[k]); circ(x + pw / 2, cy, 36, '#111'); circ(x + pw / 2, cy, 31, MC[k]);
      txt(['1er', '2e', '3e'][k], x + pw / 2, cy + 12, F(DISP, 34), '#111', 'center');
      txt(fitTxt(o.name, pw - 10, F(DISP, 52)), x + pw / 2, cy - 98, F(DISP, 52), '#fff', 'center');
      txt('+' + f1(o.total) + ' pts' + (o.prize ? ' · ' + o.prize + ' €' : ''), x + pw / 2, cy - 56, F(TXT, 28, 700), MC[k], 'center');
    });
    // les autres places
    var y = 800;
    txt('PLACE', 70, y - 6, F(TXT, 18, 700), '#888'); txt('ÉLIMINÉ PAR', 560, y - 6, F(TXT, 18, 700), '#888'); txt('POINTS', 1020, y - 6, F(TXT, 18, 700), '#888', 'right');
    y += 8;
    rest.forEach(function (o, i) {
      var yy = y + i * rh, yc = yy + rh / 2;
      if (i % 2 === 0) rr(50, yy + 3, W - 100, rh - 6, 12, 'rgba(255,255,255,.04)');
      circ(92, yc, 21, '#26262c'); txt(String(o.place), 92, yc + 9, F(DISP, 26), '#ddd', 'center');
      txt(fitTxt(o.name + (o.entries > 1 ? ' (' + o.entries + ' entrées)' : ''), 400, F(TXT, 28, 700)), 130, yc + 10, F(TXT, 28, 700), '#fff');
      txt(fitTxt(o.koBy || '', 300, F(TXT, 24, 400)), 560, yc + 9, F(TXT, 24, 400), '#bbb');
      if (o.bonus) txt('prime +' + f1(o.bonus), 890, yc + 9, F(TXT, 22, 700), RD, 'right');
      txt(f1(o.total), 1020, yc + 12, F(DISP, 38), G, 'right');
    });
    var fy = Hh - 60;
    c.fillStyle = '#2e2e35'; c.fillRect(60, fy - 22, W - 120, 2);
    txt(fitTxt(tn.holder ? 'Tête mise à prix : ' + tn.holder : 'Championnat du club ' + tn.date.slice(0, 4), W - 300, F(TXT, 20, 400)), 60, fy + 20, F(TXT, 20, 400), '#999');
    c.font = F(TXT, 20, 700); txt('♥', W - 60, fy + 20, F(TXT, 20, 700), RD, 'right'); var hw = c.measureText('♥').width; txt('Merci à tous', W - 66 - hw, fy + 20, F(TXT, 20, 400), '#999', 'right');
    return cv;
  }
  function canvasPng(cv) { var d = cv.toDataURL('image/png'), bin = atob(d.split(',')[1]), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; }
  function withFonts(go) {
    var done = false, once = function () { if (done) return; done = true; go(); };
    try { if (document.fonts && document.fonts.load) { Promise.all([document.fonts.load('800 60px "Big Shoulders Display"'), document.fonts.load('700 30px "IBM Plex Sans"'), document.fonts.load('400 30px "IBM Plex Sans"')]).then(once, once); setTimeout(once, 1500); return; } } catch (e) {}
    once();
  }
  function rankImage(year, done) {
    var go = function () {
      var cv = rankCanvas(year), d = cv.toDataURL('image/png'), bin = atob(d.split(',')[1]), u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      deliver(u8, 'Classement-' + year + '-' + L().week(L().today()).slice(5) + '.png', done);
    };
    withFonts(go);
  }

  /* ---------- Envoi du fichier ---------- */
  function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
  var MIME = { png: 'image/png', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pdf: 'application/pdf' };
  function deliver(bytes, name, done) {
    var ext = name.split('.').pop(), mime = MIME[ext];
    if (window.PAAndroid && window.PAAndroid.shareFile) { window.PAAndroid.shareFile(b64(bytes), name, mime); done('Fichier prêt : choisis l’appli pour l’ouvrir ou l’envoyer.'); return; }
    if (window.PA_SYNC && window.PA_SYNC.isPC) {
      fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name, b64: b64(bytes), open: true }) })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { done('Fichier enregistré et ouvert : ' + j.path); }).catch(function () { done('Enregistrement impossible.'); });
      return;
    }
    try { var f = new File([bytes], name, { type: mime }); if (window.PA_SYNC && (window.PA_SYNC.isIOS || ext === 'png') && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: name }).catch(function () {}); done('Fichier prêt.'); return; } } catch (e) {}
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
    done('Fichier créé : ' + name);
  }
  /* ---------- Fin de tournoi : tout envoyer au groupe (Messenger, WhatsApp…) ---------- */
  function groupFiles(id, done) {
    var tn = L().load().list.filter(function (x) { return x.id === id; })[0]; if (!tn) { done(null); return; }
    var y = tn.date.slice(0, 4);
    withFonts(function () {
      try {
        done({ tn: tn, year: y,
          imgs: [{ name: 'Resultat-' + slug(L().TYPES[tn.type].short + '-' + tn.date) + '.png', bytes: canvasPng(tnCanvas(tn)), mime: 'image/png' },
                 { name: 'Classement-' + y + '-' + L().week(tn.date).slice(5) + '.png', bytes: canvasPng(rankCanvas(y)), mime: 'image/png' }].concat(window.PA_XLCLUB && window.PA_XLCLUB.data(y).blocks.length ? [xlImgFile(y)] : []),
          pdf: { name: 'Championnat-club-' + y + '.pdf', bytes: yearPdf(y), mime: 'application/pdf' } });
      } catch (e) { done(null, e); }
    });
  }
  function shareMany(files, text, done) {
    if (window.PAAndroid && window.PAAndroid.shareFiles) {
      window.PAAndroid.shareFiles(JSON.stringify(files.map(function (f) { return { name: f.name, mime: f.mime, b64: b64(f.bytes) }; })), text || '');
      done('Choisis Messenger, puis le groupe.'); return;
    }
    try {
      var fl = files.map(function (f) { return new File([f.bytes], f.name, { type: f.mime }); });
      if (navigator.canShare && navigator.canShare({ files: fl })) { navigator.share({ files: fl }).then(function () { done('Envoyé.'); }, function () { done(''); }); return; }
    } catch (e) {}
    var k = 0; (function next() { if (k >= files.length) { done(files.length > 1 ? 'Fichiers créés : ' + files.map(function (f) { return f.name; }).join(', ') : 'Fichier créé : ' + files[0].name); return; } var f = files[k++]; deliver(f.bytes, f.name, function () { setTimeout(next, 400); }); })();
  }
  function sendImgs(id, done) { groupFiles(id, function (G, e) { if (!G) { done('Images impossibles' + (e ? ' : ' + e.message : '.')); return; } shareMany(G.imgs, '', done); }); }
  function sendPdf(id, done) { groupFiles(id, function (G, e) { if (!G) { done('PDF impossible' + (e ? ' : ' + e.message : '.')); return; } if (window.PAAndroid && window.PAAndroid.shareFile) { deliver(G.pdf.bytes, G.pdf.name, function () { done('Choisis Messenger, puis le groupe.'); }); return; } shareMany([G.pdf], '', done); }); }
  // sur le PC : les 3 fichiers rangés ensemble, le dossier s'ouvre, le résumé est copié, Messenger s'ouvre
  function sendAllPC(id, text, done) {
    groupFiles(id, function (G, e) {
      if (!G) { done('Préparation impossible' + (e ? ' : ' + e.message : '.')); return; }
      var all = G.imgs.concat([G.pdf]); try { if (window.PA_XLCLUB) all.push(clubXl(G.year)); } catch (e3) {} var sub = 'A envoyer ' + G.tn.date.split('-').reverse().join('-'), k = 0, path = '';
      (function next() {
        if (k >= all.length) {
          try { if (text && navigator.clipboard) navigator.clipboard.writeText(text); } catch (e2) {}
          fetch('/api/open?u=' + encodeURIComponent('https://www.messenger.com/'));
          done('Prêt : le dossier « ' + sub + ' » est ouvert avec les images, le PDF et le tableau Excel, le résumé est copié. Dans Messenger, ouvre le groupe, colle le résumé (Ctrl+V) puis glisse les ' + all.length + ' fichiers.'); return;
        }
        var f = all[k++];
        fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.name, b64: b64(f.bytes), dir: 'Classement', sub: sub, reveal: k === all.length }) })
          .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { path = j.path; next(); }).catch(function () { done('Enregistrement impossible.'); });
      })();
    });
  }
  function hhmm(d) { return ('0' + d.getHours()).slice(-2) + ' h ' + ('0' + d.getMinutes()).slice(-2); }
  /* Après chaque tournoi enregistré ou corrigé : le PDF complet du championnat (classement général, semaine après semaine,
     chaque tournoi), nommé et horodaté. Sur le PC il est gardé dans Mon Drive › Poker Academy › Classement (une version par
     changement, rien n'est écrasé) ; sur téléphone, le menu de partage s'ouvre tout de suite (WhatsApp, mail…). */
  // sur le PC : les deux images (résultat du tournoi, classement général) rangées à côté du PDF, dans Mon Drive › Poker Academy › Classement
  function saveImgs(tn, y, lab) {
    withFonts(function () {
      try {
        var base = lab.replace(/[\\/:*?"<>|]/g, '-'), files = [['Resultat-' + base + '.png', canvasPng(tnCanvas(tn))], ['Classement-general-' + y + ' - apres ' + base + '.png', canvasPng(rankCanvas(y))]]; try { if (window.PA_XLCLUB) files.push(['Tableau-Excel-' + y + ' - apres ' + base + '.png', canvasPng(xlCanvas(y))]); } catch (e2) {}
        files.forEach(function (f) { fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f[0], b64: b64(f[1]), open: false, dir: 'Classement' }) }).catch(function () {}); });
      } catch (e) {}
    });
  }
  function saveXl(y) { try { if (!window.PA_XLCLUB) return; var f = clubXl(y); fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.name, b64: b64(f.bytes), open: false, dir: 'Classement' }) }).catch(function () {}); } catch (e) {} }
  function afterChange(tn, what, done) {
    done = done || function () {};
    try {
      var y = tn.date.slice(0, 4), now = new Date(), T = L().TYPES[tn.type] || { short: tn.type, name: tn.type };
      var p2 = function (v) { return ('0' + v).slice(-2); }, dd = tn.date.slice(8, 10) + '-' + tn.date.slice(5, 7);
      var lab = String(T.short || tn.type).toLowerCase() + ' du ' + dd + (what === 'fix' ? ' corrigé' : '');
      var name = 'Championnat-club-' + y + ' - ' + lab.replace(/[\\/:*?"<>|]/g, '-') + ' - ' + p2(now.getDate()) + '-' + p2(now.getMonth() + 1) + '-' + now.getFullYear() + ' ' + p2(now.getHours()) + 'h' + p2(now.getMinutes()) + '.pdf';
      var stamp = 'Édité le ' + now.toLocaleDateString('fr-FR') + ' à ' + hhmm(now) + ', ' + (what === 'fix' ? 'après la correction du ' : 'après le ') + (T.name || tn.type).toLowerCase() + ' du ' + tn.date.slice(8, 10) + '/' + tn.date.slice(5, 7);
      var bytes = yearPdf(y, stamp), CSY = window.PA_CLUBSYNC, viaSrv = !!(CSY && CSY.queuePdf && CSY.server && CSY.server());
      // le serveur du club range le PDF dans le Drive (Poker Academy › Classement), quel que soit l'appareil
      if (viaSrv) CSY.queuePdf(name, b64(bytes));
      if (window.PA_SYNC && window.PA_SYNC.isPC) { saveImgs(tn, y, lab); saveXl(y); }
      if (window.PA_SYNC && window.PA_SYNC.isPC) {
        if (viaSrv) { done('PDF du classement envoyé dans le Drive : ' + name); return; }
        fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name, b64: b64(bytes), open: false, dir: 'Classement' }) })
          .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { done('PDF du classement enregistré : ' + (j.path || name)); }).catch(function () { done('Le PDF du classement n’a pas pu être enregistré.'); });
        return;
      }
      deliver(bytes, name, function (m) { done(m); });
    } catch (e) { done('PDF du classement impossible : ' + e.message); }
  }
  function slug(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function awards(y, done) { deliver(awardsPdf(y), 'Remise-des-prix-' + y + '.pdf', done); }
  function year(y, fmt, done) { deliver(fmt === 'pdf' ? yearPdf(y) : yearXlsx(y), 'Championnat-' + y + '.' + fmt, done); }
  function tournament(id, fmt, done) {
    var tn = L().load().list.filter(function (x) { return x.id === id; })[0]; if (!tn) { done('Tournoi introuvable.'); return; }
    if (fmt === 'png') { withFonts(function () { deliver(canvasPng(tnCanvas(tn)), 'Resultat-' + slug(L().TYPES[tn.type].short + '-' + tn.date) + '.png', done); }); return; }
    deliver(fmt === 'pdf' ? tnPdf(tn) : tnXlsx(tn), slug(L().TYPES[tn.type].short + '-' + tn.date) + '.' + fmt, done);
  }
  /* Sur le PC : le PDF du championnat se refait tout seul après chaque changement (tournoi enregistré, ajouté à la main,
     corrigé, supprimé, reçu d’un téléphone par la synchro) dans Mon Drive › Poker Academy › Classement. */
  var AUTO = { t: null, at: 0, path: '', err: '' };
  try { AUTO.at = +localStorage.getItem('pa2autopdfAt') || 0; AUTO.path = localStorage.getItem('pa2autopdfPath') || ''; } catch (e) {}
  function autoSig(y) { var d = L().load(), c = L().carryOf ? L().carryOf(y) : null; return JSON.stringify([(window.PA_UI && window.PA_UI.version) || '', d.list.filter(function (x) { return x.date.slice(0, 4) === y; }).map(function (x) { return x.id + ':' + (x.editAt || 0) + ':' + x.rows.length; }), c ? c.at || c.date : 0, (d.closed || {})[y] || 0]); }
  function autoRun() {
    AUTO.t = null;
    if (!(window.PA_SYNC && window.PA_SYNC.isPC) || window.PA_RANGEWIN || !L()) return;
    var ys = L().years ? L().years() : [String(new Date().getFullYear())], jobs = [];
    ys.forEach(function (y) { var sg = autoSig(y), old = ''; try { old = localStorage.getItem('pa2autopdf' + y) || ''; } catch (e) {} if (sg !== old) jobs.push([y, sg]); });
    jobs.forEach(function (j) {
      var bytes; try { bytes = yearPdf(j[0]); } catch (e) { AUTO.err = 'PDF impossible : ' + e.message; return; }
      saveXl(j[0]);
      fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Championnat-club-' + j[0] + '.pdf', b64: b64(bytes), open: false, dir: 'Classement' }) })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (res) { AUTO.at = Date.now(); AUTO.path = res.path || ''; AUTO.err = ''; try { localStorage.setItem('pa2autopdf' + j[0], j[1]); localStorage.setItem('pa2autopdfAt', String(AUTO.at)); localStorage.setItem('pa2autopdfPath', AUTO.path); } catch (e) {} })
        .catch(function () { AUTO.err = 'Le PDF automatique n’a pas pu être enregistré dans le Drive.'; });
    });
  }
  function autoSoon() { if (!(window.PA_SYNC && window.PA_SYNC.isPC) || window.PA_RANGEWIN) return; if (AUTO.t) clearTimeout(AUTO.t); AUTO.t = setTimeout(autoRun, 4000); }
  setTimeout(autoSoon, 6000);

  /* v4.2 : l’image du tableau Excel du club, comme à l’écran : le classement général à gauche (top 3 en vert, bleu, orange)
     et les 3 derniers tournois à droite, du 1er au dernier, avec les 3 premiers du général colorés à leur place. */
  function xlCanvas(year) {
    var D = window.PA_XLCLUB.data(year), B = D.blocks.slice(-3), N = D.list.length, rank = {};
    D.list.forEach(function (o) { rank[o.k] = o.rank; });
    var C3 = { 1: '#70AD47', 2: '#00B0F0', 3: '#FFC000' }, GOLDc = '#E8B84A', DK = '#1F1F23', LINE = '#BFBFBF';
    var LW = [44, 140, 64, 62, 74, 66, 76], BWp = [44, 132, 58, 54, 56], GAP = 18, RH = 22, PAD = 20;
    var lwSum = LW.reduce(function (a, b) { return a + b; }, 0), bwSum = BWp.reduce(function (a, b) { return a + b; }, 0);
    var W = PAD * 2 + lwSum + (GAP + bwSum) * Math.max(1, B.length), maxN = Math.max(N, B.reduce(function (a, b) { return Math.max(a, b.n); }, 0));
    var TOP = 60, HB = 4 * RH, HH = 34, H = PAD + TOP + HB + HH + maxN * RH + 46;
    var sc = 2, cv = document.createElement('canvas'); cv.width = W * sc; cv.height = H * sc; var g = cv.getContext('2d'); g.scale(sc, sc);
    var F = '"IBM Plex Sans", Arial, sans-serif';
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
    function cell(x, y, w, h, txt, o) {
      o = o || {}; if (o.fill) { g.fillStyle = o.fill; g.fillRect(x, y, w, h); }
      g.strokeStyle = LINE; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w, h);
      if (txt !== '' && txt !== undefined && txt !== null) { g.fillStyle = o.color || '#111'; g.font = (o.it ? 'italic ' : '') + (o.b ? '700 ' : '400 ') + (o.sz || 12) + 'px ' + F; g.textBaseline = 'middle';
        var t = String(txt); while (g.measureText(t).width > w - 8 && t.length > 2) t = t.slice(0, -2) + '…';
        if (o.al === 'left') { g.textAlign = 'left'; g.fillText(t, x + 5, y + h / 2 + 1); } else { g.textAlign = 'center'; g.fillText(t, x + w / 2, y + h / 2 + 1); } }
    }
    function thick(x, y, h) { g.fillStyle = '#000'; g.fillRect(x - 1, y, 2, h); }
    var f1x = function (v) { return v === '' || v === undefined ? '' : String(Math.round(v * 100) / 100).replace('.', ','); };
    var f1d = function (v) { return v === '' || v === undefined ? '' : (Math.round(v * 10) / 10).toFixed(1).replace('.', ','); };
    g.fillStyle = '#DDEBF7'; g.fillRect(PAD, PAD, lwSum, 30); g.fillStyle = '#111'; g.font = '700 18px ' + F; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('Classement des tournois de l’ASVIP · saison ' + year, PAD + 8, PAD + 16);
    g.font = 'italic 400 11px ' + F; g.fillStyle = '#555'; g.fillText('À égalité de points, la meilleure place moyenne passe devant' + (D.rep ? ' · reprise au ' + D.rep.split('-').reverse().join('/') : ''), PAD + 8, PAD + 44);
    // légende
    var lx = PAD, ly = PAD + TOP + 34; [1, 2, 3].forEach(function (k, i) { g.fillStyle = C3[k]; g.fillRect(lx + i * 74, ly, 70, 16); g.fillStyle = '#111'; g.font = '700 10px ' + F; g.textAlign = 'center'; g.fillText(['1er', '2e', '3e'][i] + ' général', lx + i * 74 + 35, ly + 9); });
    var y0 = PAD + TOP + HB, x = PAD;
    ['Rang', 'Pseudonyme', 'Points', 'Écart', 'Tournois', 'Moyenne', 'Place moy.'].forEach(function (h, i) { cell(x, y0, LW[i], HH, h, { fill: DK, color: '#fff', b: 1, sz: 11 }); x += LW[i]; });
    var mx = N ? D.list[0].tot : 0;
    D.list.forEach(function (o, j) {
      var y = y0 + HH + j * RH, f = o.rank <= 3 ? C3[o.rank] : null, xx = PAD, vals = [o.rank, o.name, f1x(o.tot), f1x(o.tot - mx), o.n, o.n ? f1d(o.tot / o.n) : '', o.n ? f1d(o.avg) : ''];
      vals.forEach(function (v, i) { cell(xx, y, LW[i], RH, v, { fill: f, b: !!f || i === 1 || i === 2, al: i === 1 ? 'left' : 'center' }); xx += LW[i]; });
    });
    B.forEach(function (b, bi) {
      var bx = PAD + lwSum + GAP + bi * (GAP + bwSum), deep = b.type === 'Deep', hf = deep ? GOLDc : (bi % 2 ? '#EDEDED' : '#FFFFFF');
      var hdr = [b.date.split('-').reverse().join('/').replace(/^(\d\d\/\d\d\/)\d\d(\d\d)$/, '$1$2'), deep ? 'DEEP · points ×1,5' : b.type, b.holder ? 'Prime sur : ' + b.holder : '', b.n + ' joueurs'];
      hdr.forEach(function (t, i) { cell(bx, PAD + TOP + i * RH, bwSum, RH, t, { fill: hf, b: i < 2, it: i === 2, sz: 12 }); });
      var xx = bx; ['Place', 'Pseudo', 'Points', 'Bonus', 'Total'].forEach(function (h, i) { cell(xx, y0, BWp[i], HH, h, deep ? { fill: GOLDc, color: '#1A1405', b: 1, sz: 11 } : { fill: DK, color: '#fff', b: 1, sz: 11 }); xx += BWp[i]; });
      Object.keys(b.rows).sort(function (a, z) { return b.rows[a].place - b.rows[z].place; }).forEach(function (k, j) {
        var r = b.rows[k], y = y0 + HH + j * RH, gr = rank[k], f = gr && gr <= 3 ? C3[gr] : null, x2 = bx;
        [r.place, nice2(k), f1x(r.pts), f1x(r.pod + (b.mult > 0 ? r.prime * (L().BONUS || 2) : 0)), f1x(r.tot)].forEach(function (v, i) { cell(x2, y, BWp[i], RH, v, { fill: f, b: !!f, al: i === 1 ? 'left' : 'center' }); x2 += BWp[i]; });
      });
      thick(bx, PAD + TOP, HB + HH + b.n * RH); thick(bx + bwSum, PAD + TOP, HB + HH + b.n * RH);
    });
    g.fillStyle = '#777'; g.font = 'italic 400 10px ' + F; g.textAlign = 'left'; g.fillText('Poker Academy · tableau Excel du club · les 3 derniers tournois · ' + new Date().toLocaleDateString('fr-FR'), PAD, H - 16);
    return cv;
  }
  function nice2(k) { var D = window.PA_XLCLUB; return D && D.nice ? D.nice(k) : k; }
  function xlImgFile(y) { return { name: 'Tableau-Excel-' + y + '-3-derniers-tournois.png', bytes: canvasPng(xlCanvas(y)), mime: 'image/png' }; }
  function xlImage(y, done) { withFonts(function () { try { var f = xlImgFile(y); deliver(f.bytes, f.name, done); } catch (e) { done('Image impossible : ' + e.message); } }); }
  /* v4.1 : le tableau Excel du club (formules, Classement / Saisie / Barème), voir excelclub.js */
  function clubXl(y) { return { name: window.PA_XLCLUB.fileName(y), bytes: window.PA_XLCLUB.bytes(y), mime: MIME.xlsx }; }
  function clubXlsx(y, done) { try { var f = clubXl(y); deliver(f.bytes, f.name, done); } catch (e) { done('Tableau Excel impossible : ' + e.message); } }
  function sendXls(id, done) { var tn = L().load().list.filter(function (x) { return x.id === id; })[0]; if (!tn || !window.PA_XLCLUB) { done('Tableau Excel impossible.'); return; } try { var f = clubXl(tn.date.slice(0, 4)); if (window.PAAndroid && window.PAAndroid.shareFile) { deliver(f.bytes, f.name, function () { done('Choisis Messenger, puis le groupe.'); }); return; } shareMany([f], '', done); } catch (e) { done('Tableau Excel impossible : ' + e.message); } }
  window.PA_EXPORT = { _zip: zip, clubXlsx: clubXlsx, xlImage: xlImage, sendXls: sendXls, newDoc: function (t) { return Doc(t); }, deliver: deliver, PDF: { M: M, CW: CW, PH: PH, PW: PW, GOLD: GOLD, INK: INK, GREY: GREY, RED: RED, PALE: PALE, ZEB: ZEB, DARK: DARK }, _tnCanvas: tnCanvas, afterChange: afterChange, autoSoon: autoSoon, autoInfo: function () { return AUTO; }, awards: awards, _awardsPdf: awardsPdf, year: year, tournament: tournament, _yearXlsx: yearXlsx, _yearPdf: yearPdf, image: rankImage, _canvas: rankCanvas, _tnPdf: tnPdf, _tnXlsx: tnXlsx, sendImgs: sendImgs, sendPdf: sendPdf, sendAllPC: sendAllPC, _groupFiles: groupFiles };
})();
