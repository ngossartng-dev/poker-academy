/* Poker Academy — index par situation : « je suis dans telle situation → tels chapitres ».
   Utilisé dans Apprendre › Le cours (bloc dépliable) et en annexe du PDF du cours. */
(function () {
  'use strict';
  var G = [
    { t: 'Avant le flop : personne n’a ouvert', r: [
      ['40 BB et plus : j’ouvre selon ma place', [5, 2, 6]],
      ['Je suis en fin de table et je veux voler les blindes', [6]],
      ['Tout le monde s’est couché jusqu’à moi, en petite blinde', [51, 6]],
      ['J’ai 20 à 40 BB', [35]],
      ['J’ai 15 à 20 BB', [36]],
      ['J’ai moins de 15 BB : tapis ou rien', [37]],
      ['Bouton, 11 BB ou moins : la range de Lionel', [37, 5]] ] },
    { t: 'Avant le flop : quelqu’un a ouvert avant moi', r: [
      ['Je suis en grosse blinde', [7, 51]],
      ['Je suis en petite blinde', [7]],
      ['Je suis ailleurs : payer, 3-bet ou se coucher', [10, 11, 15]],
      ['Une ouverture et un payeur devant moi : le squeeze', [13, 14]],
      ['Un ou plusieurs limpers devant moi', [8, 9, 32]],
      ['J’ai moins de 40 BB : resteal à tapis', [35, 36, 12]],
      ['Quelqu’un a fait tapis : je paie ou pas ?', [37, 16]] ] },
    { t: 'Avant le flop : on me relance', r: [
      ['J’ai ouvert, on me 3-bet', [10, 15]],
      ['J’ai ouvert au bouton, la grosse blinde me 3-bet', [10]],
      ['J’ai 3-bet, on me 4-bet', [7, 15]],
      ['J’ai payé, quelqu’un squeeze derrière', [13, 14]] ] },
    { t: 'Après le flop', r: [
      ['Lire le flop : qui est favorisé ?', [17, 18]],
      ['Quelle taille de mise ?', [20]],
      ['J’ai relancé avant le flop : c-bet ou pas ?', [21, 24]],
      ['J’ai payé, on mise sur moi', [21, 16, 18]],
      ['J’ai une paire, un brelan ou as-roi', [23, 22]],
      ['Pot à trois joueurs ou plus', [32]],
      ['Pot 3-bet (sur-relancé avant le flop)', [31]],
      ['Tapis de 20 à 40 BB après le flop', [35, 31]],
      ['Pot complété ou relancé entre les blindes', [51]],
      ['La turn', [25, 26, 27]],
      ['La river : miser, payer ou se coucher', [28, 29, 30]],
      ['Deviner ce qu’il a', [19]] ] },
    { t: 'Les moments du tournoi', r: [
      ['Début de tournoi, re-entry, add-on', [33, 34]],
      ['Gros tapis ou petit tapis', [33, 39]],
      ['La bulle et les places payées', [38, 39]],
      ['Table finale, à trois, heads-up', [41, 42]],
      ['PKO, tête mise à prix, points du championnat', [43, 40]],
      ['Un joueur à tapis à court : le pot secondaire', [3]] ] },
    { t: 'L’adversaire et moi', r: [
      ['Quel genre de joueur est-ce ?', [44]],
      ['Il paie tout, ou il ne joue rien', [45]],
      ['Ses indices, mon image', [46]],
      ['Je m’énerve, je perds depuis longtemps', [47, 4]],
      ['Après la partie : revoir mes coups', [48, 49]],
      ['Par où commencer, comment progresser', [50, 1]] ] }
  ];
  function title(n) { var c = window.PA_LESSONS && window.PA_LESSONS.get(n); return c ? c.title : ''; }
  function view() {
    return '<details class="card stack sitx"><summary><h3 style="display:inline">🔎 Trouver le bon chapitre</h3><span class="small muted"> · selon ta situation à la table</span></summary>' +
      G.map(function (g) {
        return '<div class="sitx-g"><div class="sitx-t">' + g.t + '</div>' + g.r.map(function (r) {
          return '<div class="sitx-r"><span>' + r[0] + '</span><span class="sitx-c">' + r[1].map(function (n) { return '<a class="chip" href="#lecon-' + n + '" title="' + title(n).replace(/"/g, '&quot;') + '">' + n + '</a>'; }).join('') + '</span></div>';
        }).join('') + '</div>';
      }).join('') + '</details>';
  }
  function printHtml() {
    return G.map(function (g) {
      return '<div class="sx-g"><div class="sx-t">' + g.t + '</div><table class="sx">' + g.r.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td>' + r[1].map(function (n) { return '<a href="#ch' + n + '"><b>' + n + '</b> ' + title(n) + '</a>'; }).join('<br>') + '</td></tr>';
      }).join('') + '</table></div>';
    }).join('');
  }
  window.PA_SITINDEX = { G: G, view: view, printHtml: printHtml };
})();
