/* Poker Academy — fiche mémo d’une page : tailles, seuils, défense minimale, outs, règles après le flop. */
(function () {
  'use strict';
  function tbl(head, rows) {
    return '<table class="memo-t"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i ? ' class="n"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  // les tailles du club après le flop (chapitres 20, 25 et 28) : servent ici et dans le rappel de Ma range
  var CLUB_SZ = {
    flop: [['C-bet sur board sec, pairé ou d’une couleur', '25 à 33 %'], ['Tirage, bluff ou semi-bluff (choix du club)', '25 à 35 %'], ['Main forte sur board à tirages', '66 à 75 %'], ['Très grosse main sur board sec', '25 à 33 %, puis plus gros'], ['Donk bet (board bas et connecté)', '50 %'], ['À 3 joueurs ou plus', '50 à 66 %'], ['Check-raise', '× 2,2 à 2,5 (sec) · × 3 à 4 (tirages)'], ['Tapis de 30 BB : aller à tapis', '3 mises de 60 % ou 2 de 115 %'], ['Tapis de 20 BB : aller à tapis', '3 mises de 50 % ou 2 de 85 %']],
    turn: [['Deuxième mise, la carte t’aide', '50 à 75 %'], ['Valeur sur board à tirages', '66 à 75 % (ou le pot à 40 BB)'], ['Tirage avec beaucoup d’outs', '50 à 66 %'], ['Mise retardée (flop checké)', '50 %'], ['Main moyenne, ou la carte complète un tirage', 'check'], ['Surmise (carte blanche, avantage des nuts)', '120 à 150 %']],
    river: [['Valeur forte', '66 à 75 %'], ['Valeur fine', '25 à 40 %'], ['Mise de blocage (main moyenne, hors position)', '20 à 33 %'], ['Très grosse main, board effrayant', 'jusqu’à la surmise'], ['Bluff', 'même taille que la valeur'], ['Bluff-catcher, ou rien', 'check']]
  };
  function clubSizes() { return CLUB_SZ; }
  function body() {
    var sizes = tbl(['Coup', 'Taille'], [
      ['Ouverture (club)', '2 BB · petite blinde 3 BB'],
      ['Isolement d’un limper', '3 BB du hijack, du cut-off ou du bouton (en position), 4 BB des blindes (hors position), +1 BB par limper'],
      ['3-bet', 'face à 2 BB : à 70 BB et plus, 7 BB en position et 10 BB hors position (blindes) ; de 40 à 70 BB, 6,5 BB et 8 BB ; sous 40 BB, tapis. Même taille en valeur et en bluff'],
      ['Squeeze', '4 × l’ouverture + 1 BB par payeur (+1 à 2 BB des blindes)'],
      ['4-bet (100 BB)', '2,2 × le 3-bet si tu parles après lui au flop, 2,5 × si tu parles avant (ex. : tu as ouvert au cut-off, le bouton 3-bet → 2,5 ×)'],
      ['5-bet (100 BB)', 'tapis'],
      ['Moins de 40 BB', '3-bet, squeeze et isolement à tapis ; en blinde, payer plus serré (la meilleure moitié de la défense) ; le cold call devient rare (règle du club)'],
      ['Moins de 20 BB, en blinde', 'tapis ou se coucher'],
      ['40 BB', 'le 4-bet est un tapis'],
      ['15 à 20 BB', 'ouvrir à 2 BB les mains qui supportent une relance, tapis direct avec les autres'],
      ['Moins de 15 BB', 'tapis ou rien (au bouton à 11 BB et moins : range de Lionel)'],
      ['Check-raise', '2,2 à 2,5 × la mise sur board sec, 3 à 4 × sur board à tirages']
    ]);
    var seuils = tbl(['Situation', 'Il faut'], [
      ['Grosse blinde face à 2 BB (ante BB)', '18 % d’équité'],
      ['Grosse blinde face à 2,5 BB / 3 BB', '23 % / 27 %'],
      ['Vol à 2 BB (ante BB)', 'tout le monde couché 44 %'],
      ['Vol de la petite blinde à 3 BB', 'grosse blinde couchée 50 %'],
      ['3-bet light du bouton à 6,5 BB (7 BB à 100 BB)', 'ouvreur couché 59 % (61 %)'],
      ['3-bet light de la petite blinde à 8 BB (10 BB à 100 BB)', 'ouvreur couché 62 % (68 %)'],
      ['Squeeze de la grosse blinde à 11 BB', 'tout le monde couché 61 %'],
      ['Face au 4-bet (100 BB, 7,5 → 18 BB)', '27 % d’équité'],
      ['Tapis après ton 3-bet à 8 BB (40 BB)', '39 % d’équité']
    ]);
    var mdf = tbl(['Mise', 'Garder au moins', 'Bluff rentable si couché'], [
      ['1/3 du pot', '75 %', '25 %'], ['1/2 du pot', '67 %', '33 %'], ['2/3 du pot', '60 %', '40 %'], ['3/4 du pot', '57 %', '43 %'], ['le pot', '50 %', '50 %'], ['2 × le pot', '33 %', '67 %']
    ]);
    var outs = tbl(['Tirage', 'Outs', 'Flop → river', 'Turn → river'], [
      ['Quinte ventrale', '4', '16 %', '8 %'], ['Quinte par les deux bouts', '8', '32 %', '16 %'], ['Couleur', '9', '35 %', '18 %'], ['Couleur + overcard', '12', '45 %', '24 %'], ['Couleur + quinte', '15', '54 %', '30 %']
    ]);
    var post = '<ul class="memo-l">' + [
      'Avantage de range (A72, K83 secs) : mise souvent et petit.',
      'Avantage de nuts (overpaire sur flop bas) : mise moins souvent, mais gros.',
      'Aucun avantage (874 à deux couleurs pour l’ouvreur) : checke beaucoup.',
      'C-bet retardé : flop checké, il checke la turn → mise (2 à 3 fois sur 4).',
      'Mise sonde (hors position, ex. grosse blinde contre le bouton) : l’ouvreur a checké le flop → mise la turn en premier.',
      'Float : en position (bouton, cut-off), contre un c-bet qui abandonne à la turn ; jamais contre une station.',
      'Slowplay : seulement sur tableau sec quand tu bloques tout.',
      'Check-raise : mains très fortes et tirages avec des outs, jamais sans rien.'
    ].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
    var pre = '<ul class="memo-l">' + [
      '3-bet mergé (linéaire) quand le coup se jouera après le flop : petite blinde, joueur qui paie, 100 BB face à un joueur qui paie en position (98s, KTs plutôt que A3o).',
      '3-bet polarisé quand tu peux payer le milieu ou que le coup s’arrête avant le flop (40 à 60 BB, joueur qui se couche) : valeur + bluffs à bloqueurs (A5s ; A3o vers 50 BB). Débloqueur : K5s plutôt que K8s.',
      'Contre un serré : des bluffs s’il vole en fin de table, aucun s’il ouvre en début de table.',
      'Petite blinde : 3-bet ou couche. Cold call surtout au bouton.',
      'Pas de 3-bet light contre UTG ni contre une calling station.',
      'Ordre de parole après le flop : SB, BB, UTG, UTG+1, MP, LJ, HJ, CO, BTN. Le dernier à parler est « en position ».'
    ].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
    return '<div class="memo-grid"><section><h2>Les tailles</h2>' + sizes + '<div class="small muted">Tailles du club, validées par Lionel.</div><h2>Avant le flop</h2>' + pre + '</section>' +
      '<section><h2>Les seuils</h2>' + seuils + '</section>' +
      '<section><h2>Défense minimale et bluff</h2>' + mdf + '<div class="small muted">Défense = pot ÷ (pot + mise) · bluff = mise ÷ (pot + mise)</div></section>' +
      '<section><h2>Les outs</h2>' + outs + '<div class="small muted">Règle du 4 au flop (avec deux cartes à venir), du 2 à la turn.</div></section>' +
      '<section class="wide"><h2>Après le flop : les tailles du club</h2><div class="memo-grid">' + ['flop', 'turn', 'river'].map(function (k) { return '<div><b>' + { flop: 'Flop', turn: 'Turn', river: 'River' }[k] + '</b>' + tbl(['Coup', '% du pot'], CLUB_SZ[k]) + '</div>'; }).join('') + '</div><div class="small muted">Repères validés par Lionel. Tirages petits : choix du club, contre des joueurs qui ne lisent pas les tailles (contre un joueur attentif, même taille que la valeur). Détails et exemples : chapitres 20, 25, 28 et 35.</div></section>' +
      '<section class="wide"><h2>Après le flop</h2>' + post + '</section></div>';
  }

  // les chiffres à connaître : repères regroupés (calculés, ou repris des chapitres)
  function chiffres() {
    var duels = tbl(['Avant le flop', 'Exemple', 'Le favori gagne'], [
      ['Paire contre deux cartes plus hautes', 'Q-Q contre A-K', 'environ 55 %'],
      ['Paire contre une carte plus haute et une plus basse', '8-8 contre A-7', 'environ 70 %'],
      ['Paire contre deux cartes plus basses', 'J-J contre 8-7 assortis', 'environ 80 %'],
      ['Grosse paire contre petite paire', 'K-K contre 7-7', 'environ 80 %'],
      ['Main dominée (même carte, kicker plus faible)', 'A-K contre A-Q', 'environ 74 %'],
      ['Deux cartes hautes contre deux basses', 'A-K contre 8-7 assortis', 'environ 58 %'],
      ['As contre rois', 'A-A contre K-K', 'environ 81 %']
    ]);
    var flop = tbl(['Au flop', 'Chances'], [
      ['Une paire servie touche le brelan ou mieux', '12 % (une fois sur 8)'],
      ['Deux cartes différentes touchent au moins une paire', '32 % (une fois sur 3)'],
      ['Deux cartes assorties : tirage couleur au flop', '11 %'],
      ['Deux cartes assorties : couleur faite au flop', 'moins de 1 %'],
      ['Ouvrir UTG à 9 : un joueur derrière a QQ+ ou AK', '19 % (au bouton : 5 %)']
    ]);
    var combos = tbl(['Combinaisons', 'Nombre'], [
      ['Une paire (A-A)', '6'], ['Une main assortie (A-K assortis)', '4'], ['Une main dépareillée (A-K dépareillé)', '12'],
      ['A-K en tout', '16 (12 s’il y a un roi au tableau)'], ['Toutes les mains', '1 326']
    ]);
    var stack = tbl(['Tapis et pots', 'Repère'], [
      ['M = tapis ÷ coût d’un tour (2,5 BB avec l’ante)', '30 BB = M de 12'],
      ['SPR en pot simple au club (ouverture 2 BB payée)', '100 BB : 18 · 40 BB : 7 · 30 BB : 5'],
      ['SPR en pot 3-bet à 100 BB', 'environ 5'],
      ['Payer un tapis : équité requise', 'ce que tu paies ÷ pot final'],
      ['À la bulle, tapis moyen (bubble factor 1,5 à 2)', '40 % en jetons → 50 à 55 %'],
      ['Vol à 2 BB (ante de grosse blinde)', 'rentable si tout le monde se couche 44 %'],
      ['3-bet light du bouton à 6,5 BB / squeeze de la grosse blinde à 11 BB', '59 % / 61 % d’abandons']
    ]);
    return '<div class="memo-grid"><section class="wide"><h2>Les duels avant le flop</h2>' + duels + '</section>' +
      '<section><h2>Au flop</h2>' + flop + '</section><section><h2>Les combinaisons</h2>' + combos + '</section>' +
      '<section class="wide"><h2>Tapis, pots et seuils</h2>' + stack + '<div class="small muted">Les duels sont calculés sur des millions de tirages ; les autres repères viennent des chapitres 16, 19, 31, 35, 38 et 6.</div></section></div>';
  }
  function view() {
    var ui = window.PA_UI;
    var out = '<div class="stack memo"><button class="back" data-act="nav" data-v="apprendre">‹ Apprendre</button><h1>Fiche mémo</h1>' +
      '<div class="small muted no-print">Toutes les tailles et tous les seuils sur une page, à garder dans le portefeuille pour le club.</div>' +
      '<button class="btn gold block no-print" data-act="print">Imprimer ou enregistrer en PDF</button>' + body() + '<h2 style="page-break-before:always">Les chiffres à connaître</h2>' + chiffres() +
      '<div class="small muted">Poker Academy · range du club · chiffres tirés des ranges de l’appli, du solveur et des repères du club.</div><a class="btn block no-print" href="#lexique">Le lexique : tous les termes du cours</a></div>';
    return ui.shell('apprendre', out);
  }
  window.PA_MEMO = { view: view, body: body, chiffres: chiffres, clubSizes: clubSizes };
})();
