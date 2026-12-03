/* Poker Academy — le cours en leçons (50 chapitres, dans l’ordre de lecture conseillé) */
(function () {
  'use strict';
  var PARTS = [
    { id: 'I', title: 'Les bases' }, { id: 'II', title: 'Le préflop' }, { id: 'III', title: 'Le postflop' },
    { id: 'IV', title: 'Le tournoi' }, { id: 'V', title: 'L’adversaire' }, { id: 'VI', title: 'Progresser' }
  ];
  // chapitres pas encore réécrits : renvoi au PDF actuel (page du livre)
  // ordre de lecture conseillé : chaque chapitre de base, puis ses approfondissements (DEEP)
  var PLAN = [
    [1, 'I', 'Fondations', 8],
    [2, 'I', 'Positions et formats de table', 10],
    [3, 'I', 'Le club', 13],
    [4, 'I', 'Bankroll', 17],
    [5, 'II', 'Ouvrir : ranges par profil, position et profondeur', 23],
    [6, 'II', 'Le vol de blindes', 0],
    [7, 'II', 'Défendre les blindes', 32],
    [8, 'II', 'Face aux limpers', 55],
    [9, 'II', 'Le limp-trap et le limp-shove', 0],
    [10, 'II', 'Le 3-bet et face au 3-bet', 148],
    [11, 'II', '3-bet linéaire, polarisé et 3-bet light', 0],
    [12, 'II', 'Open shove, resteal, cold 4-bet et autres coups avant le flop', 0],
    [13, 'II', 'Squeeze, 4-bet et click back', 145],
    [14, 'II', 'Le squeeze en détail', 0],
    [15, 'II', 'Cold call, 4-bet et 5-bet', 0],
    [16, 'III', 'Outils de calcul', 67],
    [17, 'III', 'Lire un board', 75],
    [18, 'III', 'Avantage de range, avantage de nuts et défense', 0],
    [19, 'III', 'Lecture de main', 0],
    [20, 'III', 'Le sizing', 77],
    [21, 'III', 'Le flop : c-bet et défense', 91],
    [22, 'III', 'Le slowplay et le check-raise', 0],
    [23, 'III', 'Jouer les paires et les as forts après le flop', 0],
    [24, 'III', 'Cas concrets après le flop', 0],
    [25, 'III', 'La turn', 0],
    [26, 'III', 'Float, mise sonde, c-bet retardé et donk bet', 0],
    [27, 'III', 'Check derrière, range bet, barrels, contrôle du pot et protection', 0],
    [28, 'III', 'La river', 102],
    [29, 'III', 'La river avec le solveur', 0],
    [30, 'III', 'Valeur fine, block bet, hero call et autres coups à la river', 0],
    [31, 'III', 'SPR et pots 3-bet', 100],
    [32, 'III', 'Pots multiway', 0],
    [33, 'IV', 'Les phases d’un tournoi et le gros tapis', 0],
    [34, 'IV', 'Re-entry, recave et add-on', 0],
    [35, 'IV', 'Tapis de 25 à 40 BB', 113],
    [36, 'IV', 'Tapis de 15 à 25 BB', 117],
    [37, 'IV', 'Tables de push/fold', 123],
    [38, 'IV', 'L’ICM complet', 134],
    [39, 'IV', 'Jouer la bulle et les places payées', 0],
    [40, 'IV', 'Les tournois du club', 0],
    [41, 'IV', 'Table finale et heads-up', 136],
    [42, 'IV', 'Le heads-up', 0],
    [43, 'IV', 'PKO et Space KO', 137],
    [44, 'V', 'Profils adverses', 161],
    [45, 'V', 'Exploiter les récréatifs et les joueurs larges', 0],
    [46, 'V', 'Image de table et lecture au club', 162],
    [47, 'VI', 'Mental et tilt', 172],
    [48, 'VI', 'Revue de sessions', 175],
    [49, 'VI', 'Mains commentées', 176],
    [50, 'VI', 'Plan de progression', 189],
    [51, 'II', 'La bataille des blindes', 33]
  ];
  var DEEP = { 51: 7, 6: 5, 9: 8, 11: 10, 12: 10, 14: 13, 15: 13, 18: 17, 22: 21, 23: 21, 24: 21, 26: 25, 27: 25, 29: 28, 30: 28, 39: 38, 42: 41, 45: 44, 49: 48, 40: 3 };

  // Leçons rédigées au nouveau format. sections : {ask: question du joueur (podcast), h: titre, p: [paragraphes]}
  var L = {};

  L[1] = {
    v2: true, plan: true, minutes: 13,
    key: ['Au poker, tu gagnes grâce aux <b>erreurs des autres</b>, pas grâce à tes cartes : sur une soirée, tout le monde reçoit à peu près les mêmes.', 'Ta base : le jeu <b>serré-agressif</b>. Peu de mains, mais jouées en relançant. Et tu juges chaque décision sur sa <b>moyenne</b>, jamais sur le résultat du coup.'],
    sections: [
      { ask: 'Quel style adopter pour commencer ?', h: 'Serré, large, passif, agressif : quel joueur es-tu ?',
        lead: 'Deux questions suffisent pour décrire un joueur : combien de mains il joue, et comment il les joue.',
        p: ['<b>Serré</b> ou <b>large</b>, c’est le nombre de mains que tu joues. <b>Passif</b> ou <b>agressif</b>, c’est ta façon de les jouer : payer et checker, ou miser et relancer. En croisant les deux, on obtient quatre grands profils.'],
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Serré + agressif', t: 'Le TAG', tag: 'notre base', p: 'Peu de mains, toujours en relançant. Difficile à jouer contre lui : quand il entre dans un coup, il a souvent une bonne main et il met la pression.' },
          { c: 'bleu', k: 'Serré + passif', t: 'Le roc', tag: 'trop prévisible', p: 'Peu de mains, et il se contente de payer. Il ne gagne que quand il touche, et les blindes le grignotent.' },
          { c: 'orange', k: 'Large + agressif', t: 'Le LAG', tag: 'pour plus tard', p: 'Beaucoup de mains, beaucoup de relances. Redoutable s’il joue très bien après le flop, ruineux sinon.' },
          { c: 'rouge', k: 'Large + passif', t: 'La station', tag: 'la cible', p: 'Beaucoup de mains, et il paie tout. C’est le joueur qui perd le plus : on le fait payer avec nos bonnes mains.' }] }],
        retain: 'On démarre serré-agressif. On élargira plus tard, place par place, quand le jeu après le flop sera solide.' },
      { ask: 'Pourquoi relancer plutôt que payer ?', h: 'Pourquoi relancer plutôt que payer ?',
        lead: 'Quand tu mises, tu as deux façons de gagner. Quand tu paies, une seule.',
        fig: [{ t: 'cards', items: [
          { c: 'gris', k: 'Payer', t: '1 façon de gagner', p: 'Avoir la meilleure main à l’abattage. Si tu n’as rien, tu perds le pot.' },
          { c: 'vert', k: 'Miser ou relancer', t: '2 façons de gagner', p: 'Avoir la meilleure main, <b>ou</b> faire coucher l’adversaire. Même avec la moins bonne main, tu gagnes s’il lâche.' }] }],
        p: ['Exemple : au flop, tu as raté et ton adversaire aussi. S’il checke et que tu checkes, vous allez à l’abattage avec deux mains faibles : pile ou face. Si tu mises, il se couche souvent, et tu ramasses le pot sans montrer tes cartes.'],
        retain: 'La relance est l’action de base de ce cours. On paie quand on a une bonne raison, pas par défaut.' },
      { ask: 'D’où vient le profit au poker ?', h: 'D’où vient l’argent ? Le théorème fondamental',
        lead: 'Chaque fois qu’un adversaire joue autrement qu’il ne le ferait en voyant tes cartes, tu gagnes.',
        p: ['C’est David Sklansky, un auteur américain, qui l’a formulé. Imagine que tes cartes soient retournées sur la table : ton adversaire jouerait parfaitement. Tout ce qu’il fait de différent sans les voir, c’est de l’argent pour toi. Et l’inverse est vrai : chaque fois que tu joues autrement qu’en voyant ses cartes, tu perds.'],
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Il paie', t: 'avec une main moins bonne', p: 'Tu as K-K, il paie trois mises avec Q-J. Cartes visibles, il se serait couché dès le flop.' },
          { c: 'vert', k: 'Il se couche', t: 'alors qu’il était devant', p: 'Tu mises avec un tirage, il lâche une petite paire qui gagnait. Cartes visibles, il aurait payé.' },
          { c: 'vert', k: 'Il bluffe', t: 'dans ta grosse main', p: 'Il mise à la river avec rien alors que tu as un brelan. Cartes visibles, il aurait checké.' }] }],
        retain: 'Tu ne gagnes pas avec tes cartes : tu gagnes avec les erreurs des autres. Ton travail, c’est d’en faire moins qu’eux.' },
      { ask: 'Où est la limite du jeu serré ?', h: 'Jusqu’où rester serré ?',
        lead: 'Un joueur trop serré gagne lentement au début, puis les blindes le mangent quand elles montent.',
        p: ['En tournoi, les blindes augmentent toutes les 20 minutes au club. Ton tapis, lui, ne bouge pas si tu ne gagnes pas de coups. Regarde ce que vaut un tapis de 20 000 jetons au fil de la soirée, compté en grosses blindes (BB) :'],
        fig: [{ t: 'bars', title: 'Un tapis de 20 000 jetons, compté en grosses blindes', unit: ' BB', max: 200, rows: [{ l: '50/100', s: 'début de soirée', v: 200, c: 'vert' }, { l: '100/200', v: 100, c: 'vert' }, { l: '200/400', v: 50, c: 'or' }, { l: '500/1 000', v: 20, c: 'orange' }, { l: '1 000/2 000', s: 'fin de soirée', v: 10, c: 'rouge' }], cap: 'Exemple de structure. Sans rien gagner, tu passes de 200 BB à 10 BB : il faut prendre des pots, pas seulement attendre les As.' }],
        after: ['Autre problème : les adversaires remarquent vite qu’un joueur trop serré ne relance qu’avec des monstres. Ils se couchent dès qu’il relance. Ses grosses mains ne rapportent plus rien.', 'Les trois leviers pour dépasser ce plafond, qu’on travaille dans tout le cours :'] },
      { ask: 'Quels sont les leviers pour progresser ?', h: 'Les trois leviers pour progresser',
        lead: 'Position, agression, adaptation : c’est l’ordre dans lequel on élargit son jeu.',
        fig: [{ t: 'steps', items: ['<b>La position</b> : ouvrir plus large au cut-off et au bouton', '<b>L’agression</b> : voler les blindes et les défendre', '<b>L’adaptation</b> : jouer selon chaque adversaire'] }],
        p: ['Chaque levier a sa partie du cours : la position dans les chapitres 2 et 5, l’agression dans les chapitres 6 et 7, l’adaptation dans la partie V.'] },
      { ask: 'Comment on mesure si on joue bien, si ce n’est pas le résultat ?', h: 'Juger une décision : l’espérance',
        lead: 'Une décision vaut ce qu’elle rapporte en moyenne, si tu la répétais des milliers de fois.',
        p: ['C’est ce qu’on appelle l’<b>espérance</b>. Une bonne décision a une espérance positive, même quand elle perd ce coup-ci. Exemple : tu paies un tapis avec A-A contre K-K.'],
        fig: [{ t: 'bars', title: 'A-A contre K-K, tapis avant le flop', rows: [{ l: 'A-A gagne', v: 82, c: 'vert' }, { l: 'K-K gagne', v: 18, c: 'rouge' }], cap: 'Si K-K gagne ce soir, ta décision reste excellente : sur 100 fois, tu gagnes 82 fois.' }],
        after: ['<b>Le calcul, pas à pas.</b> Il y a 3 000 dans le pot, et tu dois payer 1 000 pour voir la river. Tu penses gagner 30 % du temps.', 'Sur 10 coups identiques : tu gagnes 3 fois le pot (3 × 3 000 = 9 000) et tu perds 7 fois ta mise (7 × 1 000 = 7 000). Bilan : + 2 000 sur 10 coups, soit <b>+ 200 par coup</b>. Payer est rentable, même si tu perds 7 fois sur 10.', 'À l’inverse, payer un tapis avec 7-2 et gagner reste une mauvaise décision : sur 100 fois, elle perd la plupart du temps.'],
        warn: 'Juger son jeu sur le résultat de la soirée. Le résultat dépend beaucoup de la chance ; la qualité de tes décisions, de toi seul.',
        retain: 'On juge la décision, pas le résultat. C’est pour cela que tout le cours parle de ranges et de calculs, presque jamais de résultats.' },
      { ask: 'Comment l’appli m’aide à progresser ?', h: 'Comment utiliser ce cours',
        lead: 'Lis, écoute, vérifie, entraîne-toi : quatre étapes pour chaque chapitre.',
        fig: [{ t: 'steps', items: ['Lis le chapitre', 'Écoute le podcast', 'Valide le quiz (80 %)', 'Entraîne-toi dans S’entraîner'] }],
        p: ['Le cours suit un ordre de lecture en six parties : les bases, l’avant-flop, l’après-flop, le tournoi, l’adversaire, progresser. Les chapitres marqués « Pour aller plus loin » approfondissent celui juste au-dessus : garde-les pour après.', 'Ta range de référence est celle du club, travaillée avec Lionel : c’est elle que le cours, les exercices et Yo utilisent. Le plan de la semaine te propose chaque jour les leçons et les exercices qui correspondent à tes points faibles, et la séance du jour te ressert les mains ratées jusqu’à ce qu’elles deviennent automatiques.'] }
    ],
    mistake: 'Confondre serré et passif : jouer peu de mains, mais en payant au lieu de relancer. Ou juger son jeu sur le résultat d’une soirée.',
    retain: ['Tu gagnes grâce aux erreurs des autres : quand ils jouent autrement qu’en voyant tes cartes.', 'Serré-agressif : peu de mains, jouées en relançant. Miser donne deux façons de gagner, payer une seule.', 'Les blindes montent : un joueur trop serré se fait grignoter.', 'Trois leviers : position, agression, adaptation.', 'On juge une décision sur son espérance (sa moyenne), jamais sur le résultat du coup.'],
    quiz: [
      { q: 'Combien de façons de gagner offre une mise ?', o: ['Une', 'Deux', 'Trois', 'Aucune'], a: 1, why: 'La meilleure main à l’abattage, ou faire coucher l’adversaire.' },
      { q: 'Selon le théorème fondamental, tu gagnes quand l’adversaire…', o: ['a de mauvaises cartes', 'joue autrement qu’il le ferait en voyant tes cartes', 'bluffe souvent', 'joue beaucoup de mains'], a: 1, why: 'Chaque écart par rapport au jeu « cartes visibles » est un gain pour toi.' },
      { q: 'Le principal défaut d’un joueur trop serré en tournoi ?', o: ['Il perd trop de gros pots', 'Les blindes le grignotent quand elles montent', 'Il bluffe trop', 'Il joue trop vite'], a: 1, why: 'Sans gagner de pots, 100 BB deviennent 10 BB en une soirée.' },
      { q: 'Lequel n’est pas un des trois leviers de progression ?', o: ['La position', 'L’agression', 'L’adaptation', 'La chance'], a: 3, why: 'La chance ne se travaille pas.' },
      { q: 'Un joueur qui joue beaucoup de mains et paie tout, c’est…', o: ['un TAG', 'un roc', 'une station', 'un LAG'], a: 2, why: 'Large et passif : la station. C’est le joueur qu’on fait payer avec nos bonnes mains.' },
      { q: 'Serré, cela veut dire…', o: ['relancer souvent', 'jouer peu de mains, en moyenne plus fortes', 'payer souvent', 'bluffer peu'], a: 1, why: 'Serré décrit le nombre de mains jouées ; agressif, la façon de les jouer.' },
      { q: 'Pot de 3 000, tu paies 1 000, tu gagnes 30 % du temps. En moyenne, ce call…', o: ['perd 200 par coup', 'ne gagne ni ne perd', 'gagne 200 par coup', 'gagne 900 par coup'], a: 2, why: 'Sur 10 coups : 3 × 3 000 gagnés moins 7 × 1 000 perdus = + 2 000, soit + 200 par coup.' },
      { q: 'Tapis de 20 000 jetons : combien de grosses blindes au niveau 200/400 ?', o: ['10 BB', '25 BB', '50 BB', '100 BB'], a: 2, why: '20 000 ÷ 400 = 50 BB.' },
      { q: 'Tu paies un tapis avec A-A contre K-K et tu perds. Ta décision était…', o: ['mauvaise : tu as perdu', 'bonne : elle gagne environ 82 % du temps', 'neutre', 'impossible à juger'], a: 1, why: 'On juge la décision sur sa moyenne, pas sur le résultat.' },
      { q: 'Que finissent par faire les adversaires d’un joueur trop serré ?', o: ['Ils le paient toujours', 'Ils se couchent dès qu’il relance', 'Ils le relancent sans arrêt', 'Rien de spécial'], a: 1, why: 'Ses grosses mains ne rapportent plus rien.' }
    ]
  };

  L[2] = {
    v2: true, plan: true, minutes: 16,
    key: ['Ta place décide de la largeur de ta range : plus il reste de joueurs à parler derrière toi, plus tu dois être serré.', 'Avant le flop, UTG parle en premier et la grosse blinde en dernier. <b>Après le flop, la petite blinde parle en premier et le bouton en dernier</b> : c’est la meilleure place de la table.'],
    sections: [
      { ask: 'Comment s’appellent les places ?', h: 'Les places autour de la table',
        lead: 'Chaque place a un nom. Le bouton (le jeton D) tourne d’une place à chaque main, et tous les noms tournent avec lui.',
        p: ['Avant le flop, on parle dans cet ordre, à partir de la gauche de la grosse blinde :'],
        fig: [{ t: 'steps', items: ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'Bouton', 'SB', 'BB'] },
          { t: 'cards', items: [
            { c: 'rouge', k: 'Début de table', t: 'UTG, UTG+1, MP', p: 'Les premiers à parler. Beaucoup de joueurs derrière : on ouvre serré.' },
            { c: 'or', k: 'Milieu', t: 'LJ, HJ', p: 'Lojack et hijack. On commence à élargir.' },
            { c: 'vert', k: 'Fin de table', t: 'CO, bouton', p: 'Cut-off et bouton. Peu de joueurs derrière, et la position après le flop : on ouvre large.' },
            { c: 'bleu', k: 'Les blindes', t: 'SB, BB', p: 'Elles ont déjà misé. Dernières à parler avant le flop, premières après.' }] }],
        after: ['UTG veut dire <i>under the gun</i>, « sous le canon » : c’est le premier à parler, sans rien savoir des autres.'] },
      { ask: 'Pourquoi la position compte autant ?', h: 'Pourquoi parler en dernier vaut des jetons',
        lead: 'Parler après ton adversaire, c’est voir ce qu’il fait avant de décider.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Avantage 1', t: 'L’information', p: 'Quand vient ton tour, tu sais déjà s’il a checké ou misé, et combien. Tu décides avec une information de plus.' },
          { c: 'vert', k: 'Avantage 2', t: 'Le contrôle du pot', p: 'S’il checke, c’est toi qui choisis : faire grossir le pot avec une bonne main, ou checker pour voir la carte suivante gratuitement.' },
          { c: 'vert', k: 'Avantage 3', t: 'Le bluff', p: 'S’il montre de la faiblesse en checkant, tu peux miser pour prendre le pot, même sans rien.' }] }],
        retain: 'Plus tu parles tard après le flop, plus tu peux jouer de mains. C’est pour cela qu’on ouvre large au cut-off et au bouton.' },
      { ask: 'Tu as un exemple qui montre la force de la position ?', h: 'Une même main, deux places',
        lead: 'Mêmes cartes, même flop : en position, le coup est facile ; hors de position, il devient un casse-tête.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'En position', t: 'K♥ J♥ au cut-off', p: 'Tu ouvres à 2 BB, la grosse blinde paie. Flop Q♠ 7♦ 3♣, elle checke : elle n’a probablement pas de dame. Tu peux miser petit pour prendre le pot, ou checker et voir la turn gratuitement. Tu choisis.' },
          { c: 'rouge', k: 'Hors de position', t: 'K♥ J♥ en grosse blinde', p: 'Le cut-off ouvre, tu paies. Même flop. Tu dois parler en premier, sans rien savoir. Tu checkes, il mise : bluff ou dame ? Tu dois deviner, et tu paieras souvent avec la moins bonne main.' }] }],
        p: ['C’est toute la raison pour laquelle on ouvre beaucoup plus large au bouton qu’en début de table : la position vaut des jetons à chaque coup, au flop, à la turn et à la river.'] },
      { ask: 'Et quand la table est plus petite ?', h: 'À 6, à 8, à 9 joueurs',
        lead: 'Ce n’est pas le nom de la place qui compte, c’est le nombre de joueurs qui parlent après toi.',
        fig: [{ t: 'bars', title: 'Joueurs qui parlent après toi avant le flop (blindes comprises)', unit: '', max: 8, rows: [{ l: 'UTG à 9', v: 8, c: 'rouge' }, { l: 'MP à 9', v: 6, c: 'orange' }, { l: '1er à 6 (MP)', v: 5, c: 'or' }, { l: 'HJ', v: 4, c: 'or' }, { l: 'CO', v: 3, c: 'vert' }, { l: 'Bouton', v: 2, c: 'vert' }] }],
        p: ['À 6 joueurs, il ne reste que six places : la première à parler (on l’appelle MP, ou « UTG » à 6), puis HJ, CO, bouton, SB et BB. À 8, on retire l’UTG+1.', 'La range du club est une range de table à 6 : sur une table à 9 ou 10, UTG, UTG+1 et MP jouent tous la range du premier à parler à 6. On ne la resserre pas davantage.'],
        retain: 'Compte les joueurs derrière toi : c’est ce nombre qui fixe ta range.' },
      { ask: 'Et les blindes, c’est une bonne place ?', h: 'Les blindes : perdre le moins possible',
        lead: 'Presque tous les joueurs perdent de l’argent en blinde. Le but n’est pas d’y gagner, mais d’y perdre le moins possible.',
        p: ['Avant le flop, les blindes parlent en dernier et ont déjà mis des jetons : elles ont une bonne cote pour payer. Mais après le flop, elles parlent en premier pendant tout le coup.', 'La <b>petite blinde</b> est la pire place de la table : elle a mis une demi-blinde, elle parle en premier après le flop, et la grosse blinde parle encore après elle avant le flop. C’est pour cela qu’on y joue presque toujours « relancer ou se coucher ». La <b>grosse blinde</b>, elle, défend large grâce à sa cote (chapitre 7).'],
        warn: 'Payer en petite blinde « parce que c’est pas cher ». Tu joueras le coup hors de position contre deux joueurs : c’est la façon la plus sûre de perdre des jetons.' },
      { ask: 'Après le flop, comment savoir qui parle en premier ?', h: 'Qui parle en premier après le flop : la méthode',
        lead: 'Après le flop, on part de la gauche du bouton et on tourne dans le sens des aiguilles d’une montre.',
        fig: [{ t: 'steps', items: ['Pars de la gauche du bouton : SB, BB, UTG…', 'Saute ceux qui se sont couchés', 'Le premier de la liste parle en premier', 'Le dernier a la position'] }],
        p: ['Cet ordre ne change plus jusqu’à la fin du coup : le même au flop, à la turn et à la river. Si un joueur se couche en route, on le saute.', 'Avant le flop, c’est différent : UTG parle en premier et la grosse blinde en dernier, parce que les blindes ont déjà misé. Dès le flop, les blindes passent devant tout le monde.', 'En tête-à-tête (heads-up), le bouton est aussi la petite blinde : il parle en premier avant le flop, puis en dernier à chaque tour après le flop.'] },
      { ask: 'Tu peux me montrer avec des exemples ?', h: 'Six exemples à la table',
        lead: 'Le chiffre sur chaque place, c’est l’ordre de parole au flop. Le dernier a la position.',
        p: ['UTG ouvre, le CO paie, tous les autres se couchent. Au flop, UTG parle en premier, le CO en dernier : le CO a la position pendant tout le coup.', 'Le MP ouvre, le bouton et la BB paient. Au flop : la BB d’abord, puis le MP, puis le bouton. L’ouvreur est coincé au milieu : il parle après la BB, mais avant le bouton.', 'Le HJ ouvre, le CO paie, le bouton se couche. Le bouton n’est plus dans le coup : c’est le CO qui parle en dernier, il a la position sur le HJ.', 'UTG ouvre, la SB et la BB paient. Au flop : SB, BB, puis UTG. L’ouvreur parle en dernier : les deux blindes jouent hors de position.', 'Tout le monde se couche jusqu’à la SB, qui relance ; la BB paie. Après le flop, la SB parle toujours en premier : en blinde contre blinde, c’est la BB qui a la position.', 'Le CO ouvre, le bouton et la BB paient. Au flop, la BB checke, le CO mise, le bouton se couche. À la turn, il ne reste que la BB, qui parle en premier, et le CO, qui parle en dernier.'],
        figs: [{ seats: ['UTG', 'CO'] }, { seats: ['MP', 'BTN', 'BB'] }, { seats: ['HJ', 'CO'] }, { seats: ['UTG', 'SB', 'BB'] }, { seats: ['SB', 'BB'] }, { seats: ['CO', 'BTN', 'BB'], out: ['BTN'], when: 'À la turn' }] }
    ],
    mistake: 'Jouer la même range à toutes les places, ou payer en petite blinde parce que « ce n’est pas cher » : tu joueras tout le coup hors de position.',
    retain: ['Avant le flop : UTG en premier, BB en dernier. Après : SB en premier, bouton en dernier.', 'La position, c’est voir avant de décider : information, contrôle du pot, bluff.', 'Compte les joueurs derrière toi pour choisir ta range.', 'En blinde, le but est de perdre le moins possible ; la petite blinde est la pire place.', 'Après le flop : parmi les joueurs encore en jeu, le premier à gauche du bouton parle en premier ; le plus proche du bouton parle en dernier.'],
    quiz: [
      { q: 'Le HJ ouvre, seule la BB paie. Qui parle en premier au flop ?', o: ['Le HJ', 'La BB', 'Ça dépend du flop', 'Le bouton'], a: 1, why: 'Après le flop, les blindes parlent en premier.' },
      { q: 'UTG ouvre, le CO et la BB paient. Dans quel ordre parle-t-on au flop ?', o: ['UTG, CO, BB', 'BB, UTG, CO', 'CO, BB, UTG', 'BB, CO, UTG'], a: 1, why: 'On part de la gauche du bouton : BB, puis UTG, puis CO.' },
      { q: 'Le CO ouvre, le bouton se couche, la SB paie, la BB se couche. Qui a la position ?', o: ['La SB', 'Le CO', 'Personne', 'La BB'], a: 1, why: 'Le CO parle après la SB à chaque tour.' },
      { q: 'Le bouton ouvre, la SB et la BB paient. Au flop, la SB se couche. À la turn, qui parle en premier ?', o: ['Le bouton', 'La BB', 'La SB', 'Au choix'], a: 1, why: 'La SB n’est plus là : la BB est la première à gauche du bouton.' },
      { q: 'La SB relance, la BB paie. Qui parle en dernier après le flop ?', o: ['La SB', 'La BB', 'Ça dépend', 'Le bouton'], a: 1, why: 'En blinde contre blinde, la BB a la position après le flop.' },
      { q: 'En heads-up, qui parle en premier après le flop ?', o: ['Le bouton', 'La grosse blinde', 'Celui qui a relancé', 'Au hasard'], a: 1, why: 'En tête-à-tête, le bouton est la SB : il parle en premier avant le flop et en dernier après.' },
      { q: 'Au flop, tu es en position et ton adversaire checke. Lequel de ces avantages as-tu ?', o: ['Voir la turn gratuitement si tu checkes', 'Recevoir de meilleures cartes', 'Payer moins cher les blindes', 'Aucun'], a: 0, why: 'En position, c’est toi qui choisis : miser, ou checker et voir la carte suivante gratuitement.' },
      { q: 'Ce qui fixe vraiment ta range d’ouverture, c’est…', o: ['le nom de la place', 'le nombre de joueurs qui parlent après toi', 'ton tapis', 'l’heure'], a: 1, why: 'Plus il en reste, plus tu resserres.' },
      { q: 'Sur une table à 10, quelle range joue UTG avec la range du club ?', o: ['Plus serrée que le premier à parler à 6', 'La même que le premier à parler à 6', 'Celle du bouton', 'Aucune main'], a: 1, why: 'C’est une range de table à 6 : UTG, UTG+1 et MP jouent tous la ligne du premier à parler.' },
      { q: 'Sur le long terme, en petite et grosse blinde, la plupart des joueurs…', o: ['gagnent beaucoup', 'perdent : le but est de perdre le moins possible', 'sont à l’équilibre', 'gagnent un peu'], a: 1, why: 'On défend bien la grosse blinde, et on joue relancer-ou-se-coucher en petite blinde.' },
      { q: 'Quelle est la pire place de la table ?', o: ['UTG', 'La petite blinde', 'Le bouton', 'Le CO'], a: 1, why: 'Elle a déjà misé, et elle parle en premier après le flop.' },
      { q: 'À huit joueurs, quelle place retire-t-on par rapport à neuf ?', o: ['UTG', 'UTG+1', 'HJ', 'CO'], a: 1, why: 'On retire l’UTG+1.' }
    ]
  };

  L[3] = {
    v2: true, plan: true, minutes: 14,
    key: ['Au club, on voit <b>8 à 10 mains par niveau</b> de 20 minutes : les blindes montent vite, il faut voler et défendre plus tôt qu’en ligne.', 'Des tables qui paient beaucoup, peu de bluffs, pas de limp : on mise gros pour la valeur, on bluffe moins, et on respecte les grosses mises.'],
    sections: [
      { ask: 'Qu’est-ce qui change au club ?', h: 'Pourquoi le rythme du club change tout',
        lead: 'Moins de mains par heure, mais des blindes qui montent aussi vite qu’en ligne.',
        fig: [{ t: 'bars', title: 'Mains jouées par heure', unit: '', max: 80, rows: [{ l: 'En ligne', v: 70, c: 'bleu' }, { l: 'Au club', v: 28, c: 'or' }] },
          { t: 'cards', items: [{ c: 'or', k: 'Niveau de 20 minutes', t: '8 à 10 mains', p: 'Au club, c’est tout ce que tu verras avant que les blindes montent. En ligne, le même niveau dure 20 à 25 mains.' }, { c: 'rouge', k: 'Conséquence', t: 'Attendre coûte cher', p: 'Si tu attends une grosse main, ton tapis fond avant qu’elle arrive. Il faut voler et défendre dès le début.' }] }],
        retain: 'Au club, chaque main compte plus qu’en ligne : vole et défends plus tôt.' },
      { ask: 'Comment jouent les tables de club ?', h: 'Comment jouent les tables du club',
        lead: 'Plus de joueurs qui paient, des relances petites, peu de bluffs : une grosse mise, c’est souvent une vraie main.',
        fig: [{ t: 'cards', items: [
          { c: 'bleu', k: 'Ce que tu observes', t: 'Beaucoup de payes', p: 'On paie volontiers pour « voir ». Les relances sont souvent petites (2 BB), les sur-relances en bluff rares.' },
          { c: 'vert', k: 'Ajustement 1', t: 'Mise gros pour la valeur', p: 'Avec une bonne main, mise plus gros que d’habitude : on te paiera quand même.' },
          { c: 'orange', k: 'Ajustement 2', t: 'Bluffe moins', p: 'Un bluff ne marche que si l’adversaire se couche. À une table qui paie, il marche rarement.' },
          { c: 'rouge', k: 'Ajustement 3', t: 'Respecte les grosses mises', p: 'Quand un joueur du club qui paie d’habitude se met à relancer gros, il a presque toujours une vraie main.' }] }] },
      { ask: 'On peut limper au club ?', h: 'La règle du club : pas de limp',
        lead: 'Au club, on ouvre en relançant ou on se couche. Une seule exception : la bataille des blindes.',
        p: ['« Limper », c’est entrer dans le coup en payant juste la grosse blinde, sans relancer. Au club, c’est interdit à table pleine.', 'L’exception : quand tout le monde s’est couché jusqu’à la petite blinde, elle peut <b>compléter</b> (payer la demi-blinde qui manque) face à la grosse blinde. Même chose en tête-à-tête. Le chapitre consacré à la bataille des blindes explique quand le faire.', 'Le chapitre 8, sur les limpers, te servira en ligne et dans les autres clubs.'],
        retain: 'À table pleine : relancer ou se coucher. En petite blinde contre la grosse blinde seule : compléter est permis.' },
      { ask: 'Et les règles à respecter ?', h: 'L’étiquette et la procédure',
        lead: 'Annonce « relance » avant de bouger tes jetons, ou pose tout le montant d’un seul geste.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'À faire', t: 'Annoncer clairement', p: 'Dis « relance » ou « tapis » avant de toucher tes jetons. Ou pose le montant en une seule fois.' },
          { c: 'rouge', k: 'Le piège', t: 'La mise en plusieurs fois', p: 'Si tu poses une partie de tes jetons, puis retournes en chercher sans avoir annoncé, la mise peut être comptée comme un simple call.' },
          { c: 'or', k: 'Toujours', t: 'Parler à ton tour', p: 'Ne commente pas un coup en cours, ne montre pas tes cartes à un voisin, garde tes cartes visibles sur la table.' }] }] },
      { ask: 'Peut-on lire les joueurs ?', h: 'Lire les joueurs du club',
        lead: 'Les indices les plus fiables sont le temps de réflexion et les habitudes de mise, bien plus que les gestes.',
        fig: [{ t: 'cards', items: [
          { c: 'bleu', k: 'Il paie très vite', t: 'Main moyenne', p: 'Il n’a pas eu à réfléchir : il n’envisage ni de relancer ni de se coucher. Souvent une paire moyenne ou un tirage.' },
          { c: 'rouge', k: 'Longue réflexion, puis grosse mise', t: 'Souvent une vraie main', p: 'Chez un joueur récréatif, ce n’est presque jamais un bluff.' },
          { c: 'or', k: 'Toi', t: 'Toujours le même rythme', p: 'Prends le même temps pour toutes tes décisions : ne donne rien.' }] }],
        p: ['Après chaque soirée, note trois choses sur les habitués : s’il joue beaucoup de mains ou peu, s’il relance ou s’il paie, et une habitude marquante (« relance toujours au bouton », « ne bluffe jamais la river »). Le chapitre 46 va plus loin.'] },
      { ask: 'Concrètement, une soirée au club, ça se passe comment pour mes jetons ?', h: 'Ton tapis au fil d’une soirée',
        lead: 'Tu commences profond, tu finis presque toujours en « tapis ou rien » : chaque partie du cours a son moment de la soirée.',
        fig: [{ t: 'bars', title: '20 000 jetons au départ, sans gagner ni perdre', unit: ' BB', max: 200, rows: [{ l: 'Début', s: '50/100', v: 200, c: 'vert' }, { l: 'Après 1 heure', s: 'environ ×2', v: 100, c: 'vert' }, { l: 'Milieu de soirée', v: 35, c: 'or' }, { l: 'Fin de soirée', v: 15, c: 'rouge' }] },
          { t: 'cards', items: [{ c: 'vert', k: '40 BB et plus', t: 'Début de tournoi', p: 'Le jeu « profond » : ouvrir, voler, jouer après le flop (chapitres 5 à 32).' }, { c: 'or', k: '20 à 40 BB', t: 'Milieu de soirée', p: 'Beaucoup de joueurs sont là : le 3-bet devient un tapis (chapitre 35).' }, { c: 'rouge', k: 'Sous 25 BB', t: 'Fin de soirée', p: 'On joue surtout tapis ou rien (chapitres 36 et 37). Ces chapitres sont décisifs au club.' }] }],
        p: ['Les blindes montent d’environ un tiers à chaque niveau. Si ton tapis ne bouge pas, il vaut deux fois moins de grosses blindes au bout de trois niveaux, soit une heure.'],
        after: ['À chaque pause, regarde le tapis moyen sur l’écran de l’horloge et compare-le au tien. Plus petit : il faut accélérer (voler plus). Plus gros : tu peux rester patient et mettre la pression.'],
        warn: 'Jouer au club comme en ligne, en attendant les grosses mains : au rythme du club, les blindes te rattrapent avant.' }
    ],
    mistake: 'Attendre les grosses mains comme en ligne : au club, les blindes te rattrapent avant. Ou bluffer une table qui paie tout.',
    retain: ['8 à 10 mains par niveau de 20 minutes : vole et défends plus tôt.', 'Table du club : mise gros pour la valeur, bluffe moins, respecte les grosses mises.', 'Pas de limp à table pleine ; la petite blinde peut compléter quand il ne reste que la grosse blinde.', 'Annonce « relance » ou pose le montant en une fois.', 'Compare ton tapis au tapis moyen à chaque pause.'],
    quiz: [
      { q: 'Combien de mains par heure environ à une table de club ?', o: ['10 à 15', '25 à 30', '60 à 80', '100'], a: 1, why: 'En ligne, c’est plutôt 60 à 80.' },
      { q: 'Niveaux de 20 minutes au club : combien de mains par niveau environ ?', o: ['3 à 4', '8 à 10', '20 à 25', '40'], a: 1, why: 'Les blindes montent très vite par rapport au nombre de mains.' },
      { q: 'Contre une table de club qui paie beaucoup, ton arme principale ?', o: ['Le bluff', 'La valeur', 'Le slowplay', 'Le limp'], a: 1, why: 'Mise gros avec tes bonnes mains : on te paiera.' },
      { q: 'Tu veux relancer : comment éviter qu’on compte un call ?', o: ['Poser les jetons en plusieurs fois', 'Annoncer « relance » ou poser le montant en une fois', 'Attendre que le croupier parle', 'Lever la main'], a: 1, why: 'Une mise posée en plusieurs fois sans annonce peut être comptée comme un call.' },
      { q: 'Au club, tu veux jouer 9-9 en début de table. Tu peux limper ?', o: ['Oui', 'Non : on ouvre en relançant ou on se couche', 'Seulement au bouton', 'Seulement avec une paire'], a: 1, why: 'Pas de limp à table pleine.' },
      { q: 'Tout le monde s’est couché jusqu’à toi, en petite blinde. Peux-tu compléter ?', o: ['Non, jamais', 'Oui, c’est la seule exception', 'Seulement avec une paire', 'Seulement en fin de soirée'], a: 1, why: 'En petite blinde contre la grosse blinde seule, compléter est permis.' },
      { q: 'Un récréatif qui paie d’habitude fait une grosse relance. Le plus souvent, c’est…', o: ['un bluff', 'une vraie main', 'une erreur', 'un tirage'], a: 1, why: 'Respecte les grosses mises au club.' },
      { q: 'Indice physique le plus fiable ?', o: ['Les mains qui tremblent', 'Le temps de réflexion et les habitudes de mise', 'Le regard', 'La posture'], a: 1, why: 'Les gestes trompent souvent ; le rythme et les mises beaucoup moins.' },
      { q: 'Un joueur paie très vite. Il a le plus souvent…', o: ['un monstre', 'une main moyenne', 'rien', 'les nuts'], a: 1, why: 'Sans hésitation entre relancer et se coucher : une main moyenne.' },
      { q: '20 000 jetons à 50/100 : combien de grosses blindes au départ ?', o: ['100', '200', '400', '50'], a: 1, why: '20 000 ÷ 100 = 200 BB.' },
      { q: 'À la pause, ton tapis est la moitié du tapis moyen. Tu…', o: ['restes patient', 'voles plus souvent', 'ne joues que les As', 'paies plus'], a: 1, why: 'Plus petit que la moyenne : il faut accélérer.' }
    ]
  };

  L[4] = {
    v2: true, plan: true, minutes: 11,
    key: ['La bankroll, c’est l’argent réservé au poker. Elle doit encaisser les <b>longues séries sans gain</b>, qui sont normales en tournoi.', 'En tournoi multi-tables, on vise <b>100 à 200 buy-ins</b>, et on change de niveau selon des règles fixées à froid.'],
    sections: [
      { ask: 'Combien faut-il ?', h: 'Combien de buy-ins pour jouer serein ?',
        lead: 'Un buy-in, c’est le prix d’inscription. La bankroll se compte en nombre de buy-ins, pas en euros.',
        fig: [{ t: 'bars', title: 'Bankroll conseillée, en buy-ins', unit: '', max: 200, rows: [{ l: 'Tournoi multi-tables', s: 'MTT', v: 200, c: 'or' }, { l: 'Tournoi multi-tables', s: 'minimum', v: 100, c: 'orange' }, { l: 'Sit & Go', s: 'confort', v: 100, c: 'bleu' }, { l: 'Sit & Go', s: 'minimum', v: 50, c: 'bleu' }] },
          { t: 'cards', items: [{ c: 'or', k: 'Exemple', t: 'Tournois à 10 €', p: 'Bankroll de 1 000 à 2 000 €. À 5 €, de 500 à 1 000 €.' }, { c: 'gris', k: 'Pourquoi autant ?', t: 'Le risque de ruine', p: 'Ces repères rendent très faible la probabilité de tout perdre, même en étant un joueur gagnant.' }] }] },
      { ask: 'Les mauvaises séries sont-elles normales ?', h: 'La variance : pourquoi on peut perdre longtemps en jouant bien',
        lead: 'En tournoi, la majorité des gains vient de quelques gros résultats rares. Entre deux, il peut se passer très longtemps.',
        p: ['Dans un tournoi de 100 joueurs, environ 15 sont payés, et l’essentiel des gains va aux trois premiers. Même un bon joueur peut enchaîner 30, 50 tournois, voire plus, sans grosse place.'],
        fig: [{ t: 'cards', items: [{ c: 'rouge', k: 'La plupart des soirées', t: 'Pas de place payée', p: 'C’est normal : tu paies ton inscription et tu repars sans rien, même en jouant bien.' }, { c: 'vert', k: 'De temps en temps', t: 'Un gros résultat', p: 'Une place dans les trois premiers rembourse des dizaines d’inscriptions. C’est lui qui fait ton bilan.' }] }],
        retain: 'Une série sans gain ne prouve pas que tu joues mal. C’est la revue de tes décisions (chapitre 48) qui le dit, pas le résultat.' },
      { ask: 'Quand monter ou descendre de niveau ?', h: 'Monter ou descendre de niveau',
        lead: 'Fixe tes règles à froid, avant de jouer, et ne les change jamais pendant une série.',
        fig: [{ t: 'cards', items: [{ c: 'vert', k: 'Monter', t: '150 buy-ins du niveau supérieur', p: 'Exemple : pour passer aux tournois à 20 €, attends d’avoir 3 000 €.' }, { c: 'rouge', k: 'Redescendre', t: 'Sous 80 buy-ins', p: 'Exemple : tu joues à 20 € et ta bankroll tombe sous 1 600 € : tu reviens aux tournois à 10 €, sans honte.' }] }],
        p: ['Les réinscriptions (re-entries) comptent comme de nouveaux buy-ins : une soirée à trois entrées coûte trois buy-ins.'] },
      { ask: 'Quels signaux d’alerte ?', h: 'Les signes d’alerte',
        lead: 'Quand l’un de ces signes apparaît, on arrête la session. Tout de suite.',
        fig: [{ t: 'cards', items: [{ c: 'rouge', t: 'Jouer pour « se refaire »' }, { c: 'rouge', t: 'Monter de niveau après une perte' }, { c: 'rouge', t: 'Piocher hors de la bankroll' }, { c: 'rouge', t: 'Jouer fatigué ou énervé' }] }],
        p: ['Ce sont les premiers signes du tilt, la perte de contrôle émotionnelle (chapitre 47).'],
        warn: 'Monter de niveau pour se refaire après une mauvaise série : c’est le chemin le plus court vers la ruine.' },
      { ask: 'Et au club, avec des petits buy-ins ?', h: 'La bankroll au club',
        lead: 'Au club, le plaisir compte autant que le gain. Mais le principe reste le même : un budget décidé à l’avance.',
        fig: [{ t: 'bars', title: 'Ce que coûte une soirée à 10 €', unit: ' €', max: 30, rows: [{ l: '1 entrée', v: 10, c: 'vert' }, { l: '+ 1 re-entry', v: 20, c: 'or' }, { l: '+ 2 re-entries', v: 30, c: 'rouge' }] }],
        p: ['Décide le budget du mois (inscriptions, re-entries, add-ons) et ne le dépasse pas. Les re-entries sont le premier piège : fixe ta règle avant de t’asseoir, par exemple « une entrée, plus une re-entry au maximum » (chapitre 34).', 'Si tu joues aussi en ligne, sépare les deux budgets : une mauvaise série en ligne ne doit pas t’empêcher de venir au club, et inversement.'],
        retain: 'Le budget du mois et la règle de re-entry se décident chez toi, pas à la table.' }
    ],
    mistake: 'Monter de niveau pour se refaire après une mauvaise série, ou enchaîner les re-entries sans les avoir prévues.',
    retain: ['MTT : 100 à 200 buy-ins ; Sit & Go : 50 à 100.', 'Les longues séries sans gain sont normales en tournoi : on juge ses décisions, pas ses résultats.', 'Règles de montée (150 buy-ins) et de descente (80 buy-ins) fixées à froid.', 'Les re-entries comptent comme des buy-ins : décide ta règle avant de t’asseoir.', 'Jouer pour se refaire, c’est le signal d’arrêter.'],
    quiz: [
      { q: 'Tournois à 10 € : bankroll conseillée ?', o: ['100 €', '300 €', '1 000 à 2 000 €', '10 000 €'], a: 2, why: '100 à 200 buy-ins de 10 €.' },
      { q: '40 tournois sans place payée prouvent que…', o: ['tu joues mal', 'rien à eux seuls : la variance est forte', 'il faut monter de niveau', 'il faut arrêter'], a: 1, why: 'C’est la revue des décisions qui juge ton jeu.' },
      { q: 'Une soirée avec deux re-entries à 10 € coûte…', o: ['10 €', '20 €', '30 €', '40 €'], a: 2, why: 'Trois entrées, trois buy-ins.' },
      { q: 'Après une grosse perte, tu…', o: ['montes de niveau pour te refaire', 'appliques tes règles fixées à froid', 'joues plus de tournois', 'empruntes'], a: 1, why: 'Les règles se décident à froid.' },
      { q: 'Sit & Go : combien de buy-ins conseillés ?', o: ['10 à 20', '50 à 100', '200 à 300', '500'], a: 1, why: 'Moins de variance qu’en tournoi multi-tables.' },
      { q: 'Tu joues des tournois à 20 €. Quand redescendre à 10 € avec la règle des 80 buy-ins ?', o: ['Sous 800 €', 'Sous 1 600 €', 'Sous 2 000 €', 'Jamais'], a: 1, why: '80 × 20 € = 1 600 €.' },
      { q: 'Lequel est un signe d’alerte de tilt ?', o: ['Jouer pour se refaire', 'Faire une pause', 'Noter ses mains', 'Respecter son budget'], a: 0, why: 'On arrête la session.' },
      { q: 'D’où vient la majorité des gains en tournoi multi-tables ?', o: ['Des petites places payées', 'De quelques gros résultats rares', 'Des primes', 'Des re-entries'], a: 1, why: 'D’où les longues séries sans gain.' },
      { q: 'Au club, le premier piège pour la bankroll ?', o: ['L’add-on', 'Les re-entries non prévues', 'Le prix du café', 'Les primes'], a: 1, why: 'Fixe ta règle avant de t’asseoir.' }
    ]
  };

  L[16] = {
    "minutes": 18,
    "key": [
      "Toute décision de paye se résume à comparer ton équité à l’équité requise par la cote.",
      "Compter ses outs donne l’équité : environ 2 % par out pour une carte, 4 % pour deux cartes."
    ],
    "sections": [
      {
        "ask": "C’est quoi un out ?",
        "h": "Compter ses outs",
        "p": [
          "Un out est une carte qui te donne probablement la meilleure main. Tirage couleur : 9 outs. Tirage quinte par les deux bouts : 8. Tirage ventral : 4. Deux overcards : environ 6.",
          "Attention aux outs « sales » : une carte qui complète ton tirage mais donne une meilleure main à l’adversaire ne compte pas."
        ]
      },
      {
        "ask": "Comment passer des outs aux pourcentages ?",
        "h": "La règle du 2 et du 4",
        "p": [
          "Avec une carte à venir : outs × 2 % environ (exactement outs ÷ 46 à la turn). Avec deux cartes à venir et un tapis engagé : outs × 4 % environ.",
          "Exemple : tirage couleur au flop, 9 outs : environ 36 % pour la toucher d’ici la river, 18 % à la turn seulement."
        ]
      },
      {
        "ask": "Et la cote du pot ?",
        "h": "L’équité requise",
        "p": [
          "Équité requise = mise à payer ÷ pot final (pot + mise adverse + ta paye). Face à une mise de la moitié du pot : 25 %. Face au pot : 33 %.",
          "Exemple : pot 1 000, il mise 500. Tu paies 500 pour un pot final de 2 000 : il te faut 25 %. Avec un tirage couleur à la turn (environ 19,6 %), la paye directe n’est pas rentable."
        ]
      },
      {
        "ask": "Et les gains futurs ?",
        "h": "Cotes implicites et équité réalisée",
        "p": [
          "Les cotes implicites, ce sont les jetons que tu gagneras plus tard quand tu toucheras : si l’adversaire paiera une grosse mise à la river, une paye un peu chère devient rentable.",
          "L’équité réalisée, c’est la part de ton équité que tu encaisses vraiment : en position, tu la réalises mieux ; hors position, une partie se perd parce que tu dois parfois te coucher."
        ]
      },
      {
        "ask": "Tu as un tableau des outs ?",
        "h": "Le tableau des outs à connaître",
        "p": [
          "La règle du 2 et du 4 suffit à la table, mais voici les vrais chiffres pour les tirages les plus courants (calculés sur les 47 cartes inconnues au flop, 46 à la turn).",
          "4 outs (tirage ventral) : 8,5 % à la turn, 16,5 % d’ici la river.",
          "8 outs (quinte par les deux bouts) : 17 % à la turn, 31,5 % d’ici la river.",
          "9 outs (tirage couleur) : 19 % à la turn, 35 % d’ici la river.",
          "12 outs (couleur + deux cartes hautes, ou couleur + ventral) : 25,5 % à la turn, 45 % d’ici la river.",
          "15 outs (couleur + quinte par les deux bouts) : 32 % à la turn, 54 % d’ici la river. Avec 15 outs, tu es favori contre une simple paire : c’est la main idéale pour faire tapis au flop.",
          "Attention : « d’ici la river » ne vaut que si tu vois les deux cartes. Si l’adversaire peut encore miser à la turn, compte seulement la prochaine carte."
        ]
      },
      {
        "ask": "Et quand c’est moi qui mise : combien il doit défendre ?",
        "h": "La fréquence de défense minimale",
        "p": [
          "L’équité requise te dit quand payer avec un tirage. La fréquence de défense minimale (MDF en anglais) répond à une autre question : quand l’adversaire mise, quelle part de tes mains dois-tu garder pour que ses bluffs ne soient pas rentables à coup sûr ?",
          "La formule : pot ÷ (pot + mise). Face à une mise du tiers du pot, tu dois garder environ 75 % de tes mains. Face à la moitié du pot : 67 %. Face aux deux tiers : 60 %. Face au pot : 50 %.",
          "Pourquoi ? S’il mise la moitié du pot, son bluff risque 1 pour gagner 2 : il lui suffit que tu te couches plus d’une fois sur trois pour gagner de l’argent avec n’importe quoi. Si tu te couches plus de 33 % du temps, il peut bluffer avec toutes ses mains.",
          "Exemple : au flop, le bouton mise un tiers du pot contre ta grosse blinde. Si tu ne gardes que tes paires et tes tirages (disons 50 % de tes mains), tu te couches trop : un bon joueur te volera chaque pot. Il faut garder aussi les cartes hautes avec des tirages arrière, les petites paires, etc.",
          "Les limites : ce chiffre est un repère contre un adversaire qui bluffe « juste ». Contre un joueur du club qui ne bluffe presque jamais (beaucoup de récréatifs), tu peux te coucher bien plus souvent sans perdre d’argent. L’exercice « Face à une mise » travaille exactement cela."
        ]
      },
      {
        "ask": "Et pour mes bluffs à moi ?",
        "h": "Combien de fois ton bluff doit marcher",
        "p": [
          "C’est la même formule à l’envers : un bluff doit faire coucher l’adversaire au moins mise ÷ (pot + mise) du temps.",
          "Bluff d’un tiers du pot : il doit marcher 25 % du temps. Moitié du pot : 33 %. Deux tiers : 40 %. Pot : 50 %.",
          "Conséquence pratique : contre un joueur qui paie beaucoup, les petits bluffs ne marchent pas assez souvent, et les gros encore moins. Contre un joueur prudent qui se couche facilement, un petit bluff (un tiers du pot) est très rentable : il suffit qu’il se couche une fois sur quatre."
        ]
      },
      {
        "ask": "Les cotes implicites, concrètement ?",
        "h": "Les cotes implicites en chiffres",
        "p": [
          "Exemple : à la turn, tu as un tirage couleur (9 outs, environ 19,6 % pour la river). Le pot fait 100 jetons, l’adversaire mise 50. Tu dois payer 50 pour un pot de 200 : il te faut 25 %. Tu n’as que 19,6 % : la paye directe perd.",
          "Mais si tu touches, l’adversaire paiera peut-être une mise à la river. Combien doit-il payer en plus pour que ta paye devienne juste ? Il faut que 19,6 % × (200 + X) atteigne 50, soit X ≈ 55 jetons. S’il paiera au moins une mise de 55 à la river quand tu touches, ta paye est rentable.",
          "Trois conditions pour compter sur les cotes implicites : il reste assez de jetons derrière (rarement le cas sous 30 BB), ton tirage est caché (une couleur sur un board de trois cœurs se voit, une quinte ventrale beaucoup moins), et l’adversaire est du genre à payer.",
          "L’inverse existe : les cotes implicites inversées. Avec un petit tirage couleur (7 et 4 de cœur), tu peux toucher et perdre contre une couleur plus haute : tu gagnes peu quand tu as raison, tu perds beaucoup quand tu as tort."
        ]
      },
      {
        "ask": "Le semi-bluff, ça se calcule ?",
        "h": "La fold equity : pourquoi miser son tirage",
        "p": [
          "Un tirage qui mise a deux façons de gagner : l’adversaire se couche tout de suite (c’est la « fold equity »), ou il paie et tu touches.",
          "Exemple : à la turn, pot de 10 BB. Tu as un tirage couleur avec deux cartes plus hautes que le board : environ 15 outs, soit 32 % pour la river. Tu fais tapis pour 20 BB. L’adversaire, avec une paire moyenne, se couche 40 % du temps.",
          "Quand il se couche (40 %) : tu gagnes 10 BB, soit +4 BB en moyenne. Quand il paie (60 %) : le pot fait 50 BB, tu en gagnes 32 %, soit 16 BB pour 20 misés : −4 BB, multiplié par 0,6 = −2,4 BB. Total : +1,6 BB.",
          "Sans la fold equity, le même tapis perdrait 4 BB. C’est toute la différence entre payer un tirage et le jouer en attaquant. C’est aussi pourquoi un semi-bluff marche mal contre quelqu’un qui ne se couche jamais."
        ]
      }
    ],
    "mistake": "Compter des outs qui donnent la main à l’adversaire, comme la couleur qui complète aussi une couleur plus haute.",
    "retain": [
      "Outs × 2 % pour une carte, × 4 % pour deux cartes (si le tapis est engagé).",
      "Équité requise = paye ÷ pot final.",
      "Cotes implicites et position améliorent une paye limite.",
      "Défense minimale : pot ÷ (pot + mise). Un tiers : 75 % ; moitié : 67 % ; pot : 50 %.",
      "Un bluff doit marcher mise ÷ (pot + mise) du temps.",
      "Semi-bluff = fold equity + équité du tirage."
    ],
    "quiz": [
      {
        "q": "Combien d’outs pour un tirage couleur ?",
        "o": [
          "4",
          "8",
          "9",
          "15"
        ],
        "a": 2,
        "why": "13 cartes de la couleur moins les 4 visibles."
      },
      {
        "q": "Tirage quinte par les deux bouts, une carte à venir. Équité environ ?",
        "o": [
          "8 %",
          "16 %",
          "32 %",
          "50 %"
        ],
        "a": 1,
        "why": "8 outs × 2 %."
      },
      {
        "q": "Pot 1 000, il mise 500. Équité requise ?",
        "o": [
          "20 %",
          "25 %",
          "33 %",
          "50 %"
        ],
        "a": 1,
        "why": "500 ÷ 2 000."
      },
      {
        "q": "Les cotes implicites, ce sont…",
        "o": [
          "les jetons déjà dans le pot",
          "les gains futurs si tu touches",
          "les blindes",
          "la prime PKO"
        ],
        "a": 1,
        "why": "Ce que tu gagneras ensuite."
      },
      {
        "q": "Où réalises-tu le mieux ton équité ?",
        "o": [
          "Hors position",
          "En position",
          "Pareil",
          "Jamais"
        ],
        "a": 1,
        "why": "Tu vois avant de décider."
      },
      {
        "q": "Tirage ventral : combien d’outs ?",
        "o": [
          "2",
          "4",
          "8",
          "9"
        ],
        "a": 1,
        "why": "Une seule hauteur de carte complète la quinte : 4 outs."
      },
      {
        "q": "Tirage couleur au flop : chance de la toucher d’ici la river, environ ?",
        "o": [
          "18 %",
          "36 %",
          "50 %",
          "9 %"
        ],
        "a": 1,
        "why": "9 outs × 4 % ≈ 36 %."
      },
      {
        "q": "Un out « sale », c’est…",
        "o": [
          "une carte qui complète ton tirage mais donne une meilleure main à l’adversaire",
          "une carte de la mauvaise couleur",
          "un as",
          "une carte déjà vue"
        ],
        "a": 0,
        "why": "Il ne compte pas dans tes outs."
      },
      {
        "q": "Face à une mise de la moitié du pot, quelle part de tes mains dois-tu garder (fréquence de défense minimale) ?",
        "o": [
          "33 %",
          "50 %",
          "Environ 67 %",
          "90 %"
        ],
        "a": 2,
        "why": "Pot ÷ (pot + mise) = 1 ÷ 1,5 ≈ 67 %."
      },
      {
        "q": "Ton bluff fait un tiers du pot. Il doit marcher au moins…",
        "o": [
          "10 %",
          "25 %",
          "50 %",
          "75 %"
        ],
        "a": 1,
        "why": "Mise ÷ (pot + mise) = 1/3 ÷ 4/3 = 25 %."
      },
      {
        "q": "Couleur + quinte par les deux bouts au flop (15 outs) : chances d’ici la river ?",
        "o": [
          "Environ 30 %",
          "Environ 54 %",
          "Environ 75 %",
          "15 %"
        ],
        "a": 1,
        "why": "15 outs : environ 54 %, tu es favori contre une simple paire."
      },
      {
        "q": "Cotes implicites : quelle condition n’en fait pas partie ?",
        "o": [
          "Assez de jetons derrière",
          "Un tirage caché",
          "Un adversaire qui paie",
          "Être en petite blinde"
        ],
        "a": 3,
        "why": "La place n’est pas une condition ; les trois autres le sont."
      },
      {
        "q": "Contre un joueur qui ne se couche jamais, le semi-bluff…",
        "o": [
          "marche mieux",
          "perd sa fold equity",
          "est obligatoire",
          "ne change rien"
        ],
        "a": 1,
        "why": "Sans fold equity, il ne reste que l’équité du tirage."
      }
    ]
  };

  L[17] = {
    "minutes": 14,
    "key": [
      "Lire un board, c’est se demander qui a le plus de mains fortes sur ces trois cartes : toi ou ton adversaire.",
      "La texture (sèche, connectée, monotone, pairée) décide de la fréquence et de la taille des mises."
    ],
    "sections": [
      {
        "ask": "Quelles sont les textures ?",
        "h": "Les quatre textures",
        "p": [
          "Sèche : cartes éloignées, couleurs différentes (K♠ 7♦ 2♣). Peu de tirages, les mains changent peu.",
          "Connectée : cartes proches (9♥ 8♣ 7♦), beaucoup de quintes possibles. Monotone : trois cartes de la même couleur. Pairée : une paire au tableau (8♠ 8♦ 3♣)."
        ]
      },
      {
        "ask": "Qui est avantagé ?",
        "h": "L’avantage de range",
        "p": [
          "Le relanceur a plus de paires hautes et d’as-figures : les boards avec as ou roi l’avantagent. Le défenseur en grosse blinde a plus de petites cartes connectées : les boards bas et connectés l’avantagent.",
          "L’avantage des nuts, c’est avoir plus de mains très fortes. Sur un board haut, le relanceur l’a presque toujours, ce qui l’autorise à miser souvent."
        ]
      },
      {
        "ask": "Et concrètement ?",
        "h": "Ce que ça change",
        "p": [
          "Board sec avec carte haute : mise souvent et petit. Board connecté bas : checke plus, mise plus gros quand tu mises. Board monotone : ralentis sans la couleur. Board pairé : peu de mains ont touché, petites mises fréquentes."
        ]
      },
      {
        "ask": "Tu as une méthode pour lire un flop ?",
        "h": "La méthode en quatre questions",
        "p": [
          "À chaque flop, pose-toi les mêmes quatre questions, dans cet ordre. Avec l’habitude, ça prend trois secondes.",
          "1. Quelle est la carte la plus haute ? Un as ou un roi favorise celui qui a relancé avant le flop : il a toutes les paires hautes et les A-R, A-D. Un flop sans carte au-dessus du 9 favorise plutôt celui qui a payé.",
          "2. Les cartes se suivent-elles ? Trois cartes à moins de cinq rangs d’écart (9-8-6, 7-6-5) permettent des quintes et des tirages : les mains vont changer à la turn.",
          "3. Combien de couleurs ? Trois couleurs différentes (« rainbow ») : pas de tirage couleur. Deux cartes de la même couleur : tirages couleur possibles. Trois de la même couleur : la couleur est peut-être déjà faite.",
          "4. Y a-t-il une paire au tableau ? Un board pairé (8-8-3) touche peu de mains : brelans et fulls sont rares, et la plupart des joueurs n’ont rien.",
          "Avec ces réponses, tu sais qui est favorisé et si le board est sec (les mains changent peu) ou mouillé (beaucoup de tirages). C’est ce qui décide ta taille de mise (chapitre 20)."
        ]
      },
      {
        "ask": "Des exemples ?",
        "h": "Trois flops lus ensemble",
        "p": [
          "A♠ 8♦ 3♣ (sec, carte haute) : tu as ouvert, la grosse blinde a payé. L’as te favorise nettement : elle aurait souvent sur-relancé avec A-R ou A-D. Peu de tirages : une petite mise (25 à 33 % du pot) avec presque toute ta range suffit.",
          "9♥ 8♥ 6♣ (connecté, deux cœurs) : la grosse blinde a beaucoup de 7-x, de 10-7, de petites paires assorties. Ce flop la favorise. Tu mises moins souvent, mais plus gros quand tu as une main forte (66 à 75 %), pour faire payer les tirages.",
          "K♦ K♣ 4♠ (pairé, haut) : personne n’a rien la plupart du temps. Le relanceur a plus de rois. Petite mise fréquente ; ne paie pas une grosse relance avec une petite paire."
        ]
      },
      {
        "ask": "Et à la turn, quelles cartes changent tout ?",
        "h": "Les cartes qui changent tout à la turn",
        "p": [
          "Une carte de turn change la situation de trois façons : elle complète un tirage (troisième cœur, carte qui ferme la quinte), elle apporte une carte haute (un as qui tombe quand tu as ouvert), ou elle paire le board.",
          "Une carte qui complète les tirages favorise souvent celui qui a payé au flop : ses mains « à tirage » viennent de toucher. Ralentis avec une main moyenne.",
          "Une carte haute (as, roi) favorise celui qui a relancé avant le flop : c’est une bonne carte pour continuer à miser, même sans l’avoir touchée, car l’adversaire la craint.",
          "Une carte « blanche » (un 2 sur K-9-5 de couleurs différentes) ne change rien : celui qui menait continue."
        ]
      }
    ],
    "mistake": "Miser de la même façon sur tous les boards, sans se demander qui a le plus de mains fortes.",
    "retain": [
      "Quatre textures : sèche, connectée, monotone, pairée.",
      "Boards hauts pour le relanceur, boards bas et connectés pour la grosse blinde.",
      "Avantage des nuts : celui qui a le plus de mains très fortes peut miser gros.",
      "Quatre questions : carte la plus haute, cartes qui se suivent, couleurs, paire au tableau.",
      "Turn : tirage complété → ralentis ; carte haute → bonne carte pour le relanceur ; carte blanche → on continue."
    ],
    "quiz": [
      {
        "q": "Quel board est sec ?",
        "o": [
          "9♥ 8♣ 7♦",
          "K♠ 7♦ 2♣",
          "6♥ 5♥ 4♥",
          "J♠ T♠ 9♦"
        ],
        "a": 1,
        "why": "Cartes éloignées, couleurs différentes."
      },
      {
        "q": "Quel board favorise la grosse blinde ?",
        "o": [
          "A♠ K♦ 3♣",
          "7♥ 6♣ 5♦",
          "K♠ Q♦ 2♣",
          "A♥ A♣ 8♦"
        ],
        "a": 1,
        "why": "Bas et connecté : plus de mains de la BB."
      },
      {
        "q": "Sur un board monotone sans la couleur, tu…",
        "o": [
          "mises gros",
          "ralentis",
          "fais tapis",
          "surmises"
        ],
        "a": 1,
        "why": "Beaucoup de mains te battent ou ont un gros tirage."
      },
      {
        "q": "L’avantage des nuts, c’est…",
        "o": [
          "avoir la meilleure main",
          "avoir plus de mains très fortes dans sa range",
          "avoir la position",
          "avoir le plus de jetons"
        ],
        "a": 1,
        "why": "C’est une notion de range."
      },
      {
        "q": "8♠ 8♦ 3♣ est un board…",
        "o": [
          "monotone",
          "pairé",
          "connecté",
          "sec et haut"
        ],
        "a": 1,
        "why": "Une paire au tableau."
      },
      {
        "q": "Board sec avec une carte haute : en relanceur, tu mises…",
        "o": [
          "rarement et gros",
          "souvent et petit",
          "jamais",
          "toujours tapis"
        ],
        "a": 1,
        "why": "Tu as l’avantage de range ; l’adversaire a peu touché."
      },
      {
        "q": "Qui a l’avantage sur A♥ K♣ 4♦ ?",
        "o": [
          "La grosse blinde qui a payé",
          "Le relanceur",
          "Personne",
          "Celui qui a le plus de jetons"
        ],
        "a": 1,
        "why": "Le relanceur a plus d’as-figures et de paires hautes."
      },
      {
        "q": "Board pairé : en général…",
        "o": [
          "peu de mains ont touché, petites mises fréquentes",
          "il faut toujours checker",
          "on mise toujours gros",
          "on fait tapis"
        ],
        "a": 0,
        "why": "Peu de combinaisons ont amélioré."
      },
      {
        "q": "Première question de la méthode de lecture d’un flop ?",
        "o": [
          "Combien de couleurs ?",
          "Quelle est la carte la plus haute ?",
          "Combien de joueurs ?",
          "Quel est mon tapis ?"
        ],
        "a": 1,
        "why": "La carte haute dit d’abord qui est favorisé."
      },
      {
        "q": "Flop 9♥ 8♥ 6♣ : qui est favorisé, en général ?",
        "o": [
          "Le relanceur",
          "Celui qui a payé, souvent la grosse blinde",
          "Personne",
          "Celui qui a le plus de jetons"
        ],
        "a": 1,
        "why": "Il a plus de petites cartes connectées."
      },
      {
        "q": "Turn : le troisième cœur tombe. Avec une main moyenne, tu…",
        "o": [
          "accélères",
          "ralentis",
          "fais tapis",
          "ne changes rien"
        ],
        "a": 1,
        "why": "La couleur vient peut-être de rentrer chez celui qui a payé."
      },
      {
        "q": "Un as tombe à la turn, tu as relancé avant le flop. Cette carte…",
        "o": [
          "te favorise",
          "favorise celui qui a payé",
          "ne change rien",
          "interdit de miser"
        ],
        "a": 0,
        "why": "Tu as plus d’as forts dans ta range, et l’adversaire la craint."
      }
    ]
  };

  L[20] = {
    minutes: 10,
    key: ['La taille d’une mise fixe le prix que paie l’adversaire et la part de bluffs que tu peux te permettre.', 'Elle dépend du board, de la position, de la profondeur et de l’adversaire ; au club, on l’adapte aussi au type de main, avec des repères simples.'],
    sections: [
      { ask: 'Quels sont les chiffres à connaître ?', h: 'Les maths du sizing', p: ['Pour une mise B (en fraction du pot) : équité requise pour payer = B ÷ (1 + 2B) ; défense minimale = 1 ÷ (1 + B) ; part de bluffs équilibrée = B ÷ (1 + 2B).', 'Repères : un tiers du pot, 20 % et 75 % ; la moitié, 25 % et 67 % ; le pot, 33 % et 50 % ; deux fois le pot, 40 % et 33 %.'] },
      { ask: 'Quelle taille au flop ?', h: 'Selon la texture', p: ['Board sec et haut : un quart à un tiers du pot. Board connecté ou à tirages : deux tiers du pot. Board pairé : un quart à un tiers.', 'À plusieurs adversaires : plutôt la moitié à deux tiers.'] },
      { ask: 'Quelles tailles au flop, concrètement ?', h: 'Les tailles du club au flop', p: ['Dans les exemples, le pot fait 6 BB au flop (une ouverture à 2 BB payée par la grosse blinde, avec les antes).', '• Donk bet ou reprise de lead (repère du club) : <b>50 % du pot</b>. Tu as payé avant le flop et tu mises en premier vers le relanceur, ou tu reprends l’initiative quand il a checké. À réserver aux boards bas et connectés qui t’aident plus que lui (6-5-4, 9-8-4) ; jamais sur un board qui l’aide, comme K-7-2. Exemple : tu as payé en grosse blinde, flop 9♠ 8♦ 4♣, tu as 9-8 : tu mises 3 BB.', '• Tirage, bluff ou semi-bluff (repère du club) : <b>25 à 35 % du pot</b>. Exemple : tu as relancé au bouton avec Q♥ J♥, flop T♥ 7♥ 2♣ (tirage couleur) : tu mises 1,5 à 2 BB. Ça coûte peu, et si on te paie tu gardes tes outs. La théorie mise les tirages aussi gros que les mains fortes sur un board à tirages (66 à 80 %) pour ne pas être lisible : c’est un choix du club, efficace contre les joueurs qui ne lisent pas les tailles.', '• C-bet sur un board sec avec une carte haute (K♠ 7♦ 2♣, A♥ 8♣ 3♦), sur un board pairé (8♠ 8♦ 3♣) ou de trois cartes de la même couleur : <b>25 à 33 %</b>, avec presque toute ta range. Exemple : 2 BB.', '• Main forte sur un board connecté ou à tirages (top paire bon kicker, overpaire, deux paires sur J♥ T♥ 8♣ ou 9♠ 8♠ 6♦) : <b>66 à 75 %</b>, pour faire payer cher les tirages. Exemple : 4 à 4,5 BB.', '• Très grosse main sur un board sec (brelan, quinte faite) : <b>25 à 33 %</b> au flop pour le garder dans le coup, puis tu grossis à la turn et à la river. Exemple : 7♣ 7♦ sur K♠ 7♥ 2♣, 2 BB.', '• À trois adversaires ou plus (repère du club) : <b>50 à 66 %</b>, plus gros qu’à deux pour faire payer les tirages, surtout pour la valeur ; presque pas de bluffs, sauf les gros tirages. Exemple : 3 à 4 BB.', '• Check-raise : <b>2,2 à 2,5 fois la mise</b> sur un board sec, pour garder les mains plus faibles dans le coup ; <b>3 à 4 fois</b> sur un board à tirages, pour les faire payer cher. Exemple : il mise 2 BB ; sur K-7-2, tu relances à 5 BB ; sur 9-8-6 avec deux cœurs, à 6 à 8 BB.', '• Surmise (plus que le pot) : <b>100 à 125 %</b>, rare au flop (quelques coups sur cent), quand tu as les meilleures mains possibles et l’adversaire peu de mains fortes. Le solveur de l’appli le fait avec une overpaire sur 8♥ 7♥ 4♦. Exemple : 6 à 7,5 BB. Les sources ne s’accordent pas sur cette taille : garde-la pour plus tard.', 'Pour t’entraîner : S’entraîner › Après le flop › « Quelle taille au flop ? ». Une position, un flop, ta main : tu choisis la taille, et le bilan te dit si tu es trop passif ou trop agressif selon le board.'] },
      { ask: 'Mais une taille selon ma main, ça ne se lit pas ?', h: 'Quand adapter la taille à ta main', p: ['Au club, la plupart des joueurs ne lisent pas les tailles : les repères ci-dessus rapportent plus qu’une taille unique. Contre un joueur attentif qui remarque que tes tirages misent petit, garde une même taille sur un board donné pour tes mains fortes et tes tirages.'] },
      { ask: 'Comment arriver au tapis ?', h: 'Le sizing géométrique', p: ['Avec une main très forte, choisis une taille constante qui t’amène au tapis en trois mises. Exemple : pot de 10 BB, 90 BB derrière : environ 83 % du pot à chaque rue donne 8,3 BB au flop, 22 BB à la turn, puis les 59 BB restants à la river.', 'Plus le SPR est bas, plus les tailles peuvent être grandes : à SPR 2, une surmise met simplement tapis.'] },
      { ask: 'Pourquoi ne pas adapter la taille à ma main ?', h: 'Une taille qui ne trahit pas ta main', p: ['Si tu mises petit avec tes bluffs et gros avec ta valeur, un adversaire attentif te lit. Choisis la taille selon le board, et mets dans cette taille à la fois des mains fortes et des bluffs.', 'Exception : contre les récréatifs qui ne lisent pas les tailles, grossis tes mises de valeur (chapitre 45).'] }
    ],
    mistake: 'Miser petit avec les bluffs et gros avec les mains fortes : les tailles deviennent un panneau indicateur.',
    retain: ['Équité requise = B ÷ (1 + 2B) ; défense minimale = 1 ÷ (1 + B).', 'Repères du club : donk bet ou reprise de lead 50 % du pot ; tirage, bluff ou semi-bluff 25 à 35 % ; board sec 25 à 33 % ; main forte sur board à tirages 66 à 75 %.', 'À plusieurs : 50 à 66 % pour la valeur ; check-raise 2,2 à 2,5 fois la mise sur board sec, 3 à 4 fois sur board à tirages.'],
    quiz: [
      { q: 'Mise de la moitié du pot : équité requise pour payer ?', o: ['20 %', '25 %', '33 %', '50 %'], a: 1, why: '0,5 ÷ 2 = 25 %.' },
      { q: 'Mise d’un tiers du pot : défense minimale ?', o: ['50 %', '67 %', '75 %', '90 %'], a: 2, why: '1 ÷ (1 + 1/3) = 75 %.' },
      { q: 'Taille de c-bet sur J♥ T♥ 8♣ ?', o: ['Un quart', 'Deux tiers du pot', 'Rien', 'Deux fois le pot'], a: 1, why: 'Board à tirages : on fait payer cher.' },
      { q: 'Pourquoi garder une même taille pour valeur et bluffs contre un joueur attentif ?', o: ['Pour aller plus vite', 'Pour ne pas être lisible', 'C’est la règle', 'Pour gagner moins'], a: 1, why: 'Sinon la taille révèle ta main.' },
      { q: 'Au club, une donk bet ou une reprise de lead se fait à…', o: ['un quart du pot', '50 % du pot', 'le pot', 'deux fois le pot'], a: 1, why: 'Repère du club : la moitié du pot.' },
      { q: 'Pot de 6 BB, tu as Q♥J♥ sur T♥7♥2♣ (tirage couleur). Taille du club ?', o: ['1,5 à 2 BB', '4,5 BB', '6 BB', 'Tapis'], a: 0, why: 'Tirage, bluff ou semi-bluff : 25 à 35 % du pot.' },
      { q: 'Pot de 6 BB, top paire bon kicker sur J♥T♥8♣. Taille ?', o: ['1,5 BB', '2 BB', '4 à 4,5 BB', '12 BB'], a: 2, why: 'Main forte sur un board à tirages : 66 à 75 %, pour faire payer les tirages.' },
      { q: 'Au club, tu as payé en grosse blinde, flop K♠ 7♦ 2♣. Donk bet ?', o: ['Oui, 50 % du pot', 'Non : ce board aide le relanceur', 'Oui, tapis', 'Oui, 25 %'], a: 1, why: 'La donk bet se réserve aux boards bas et connectés qui t’aident plus que lui.' }
    ]
  };

  L[28] = {
    "minutes": 15,
    "key": [
      "À la river, chaque main est de valeur, bluff-catcher ou bluff : la décision dépend de ce classement.",
      "On mise pour la valeur si l’on bat la moitié des mains qui paient ; on bluffe avec les mains sans valeur qui bloquent ses payes."
    ],
    "sections": [
      {
        "ask": "Comment classer sa main à la river ?",
        "h": "Valeur, bluff-catcher, bluff",
        "p": [
          "Valeur : ta main bat la plupart des mains qui paieront. Bluff-catcher : elle bat les bluffs mais perd contre la valeur, donc tu checkes et tu décides si tu paies. Bluff : elle ne gagne presque jamais au showdown."
        ]
      },
      {
        "ask": "Quand miser pour la valeur ?",
        "h": "La valeur, fine ou forte",
        "p": [
          "Mise si tu bats plus de la moitié des mains qui paient. Valeur fine : contre un joueur qui paie large, une petite mise (25 à 40 % du pot) avec top paire moyenne rapporte ce que le check laisse passer.",
          "Valeur forte : avec une très grosse main sur un board effrayant, mise deux tiers du pot à une surmise."
        ]
      },
      {
        "ask": "Quelles tailles à la river ?",
        "h": "Les tailles du club à la river",
        "p": [
          "Repères du club, à faire valider par Lionel.",
          "• Valeur forte (ta main bat presque tout ce qui paie) : <b>66 à 75 % du pot</b>.",
          "• Valeur fine (top paire moyenne contre un joueur qui paie large) : <b>25 à 40 %</b>.",
          "• Mise de blocage (block bet), hors de position avec une main moyenne : <b>20 à 33 %</b>. Tu fixes le prix au lieu de subir une grosse mise.",
          "• Bluff : <b>la même taille que ta valeur forte</b> (66 à 75 %), sinon ta taille trahit ta main. Avec un tirage manqué qui bloque ses payes.",
          "• Bluff-catcher (tu bats les bluffs, pas la valeur) : <b>check</b>, puis tu décides si tu paies.",
          "• Rien, sans bloqueur : <b>check</b>, et tu abandonnes le pot.",
          "Pour t’entraîner : S’entraîner › Après le flop › « Turn et river »."
        ]
      },
      {
        "ask": "Avec quoi bluffer ?",
        "h": "Choisir ses bluffs",
        "p": [
          "Les meilleurs bluffs sont des tirages manqués qui bloquent ses payes : l’as de pique sur un board à trois piques retire ses couleurs à l’as.",
          "Part de bluffs pour une mise : B ÷ (1 + 2B). Au pot : un tiers de bluffs, soit 2 mains de valeur pour 1 bluff."
        ]
      },
      {
        "ask": "Payer ou se coucher ?",
        "h": "Le bluff-catcher",
        "p": [
          "Calcule l’équité requise (au pot, 33 %), puis demande-toi combien de bluffs sa ligne contient. Un nit qui mise gros à la river après avoir payé deux rues en contient très peu : couche-toi. Un large-agressif en contient beaucoup : paie plus large."
        ]
      },
      {
        "ask": "Tu as une méthode pour la river ?",
        "h": "Décider à la river en trois questions",
        "p": [
          "À la river, il n’y a plus de carte à venir : ta main ne s’améliorera plus. Toute la décision tient en trois questions.",
          "1. Que bat ma main ? Liste les mains qu’il peut avoir (chapitre 19), puis sépare celles que tu bats et celles qui te battent.",
          "2. S’il paie, avec quoi paie-t-il ? Si la plupart des mains qui paieraient sont moins bonnes que la tienne, mise pour la valeur. Si seules des mains meilleures paieraient, ne mise pas.",
          "3. Si je checke, que va-t-il faire ? S’il mise souvent ses bluffs quand tu checkes, checker puis payer peut rapporter plus que miser toi-même.",
          "Ces trois questions te disent si ta main est une main de valeur, un bluff-catcher ou un bluff, et donc la taille (repères du club ci-dessus)."
        ]
      },
      {
        "ask": "Un exemple de valeur fine ?",
        "h": "Exemple : la valeur fine contre un joueur qui paie",
        "p": [
          "Tu as A♦ 10♦ sur un board 10♠ 7♣ 4♥ 2♦ 9♠. Tu as misé le flop et la turn, un récréatif du club a payé deux fois.",
          "Que paie-t-il à la river ? Des paires de 10 avec un kicker plus faible, des paires de 7, des 9 qui viennent de toucher, peut-être 8-8. Tu bats tout cela. Qu’est-ce qui te bat ? Deux paires, un brelan, une quinte (8-6 ou J-8) : c’est rare pour lui, il aurait souvent relancé.",
          "Tu mises donc pour la valeur, mais petit (25 à 40 % du pot) : une grosse mise ne serait payée que par les mains qui te battent. La petite mise se fait payer par toutes ses paires.",
          "Le réflexe à perdre : checker « pour ne pas perdre plus ». Contre un joueur qui paie, chaque river checkée avec une main de valeur est un gain que tu laisses sur la table."
        ]
      },
      {
        "ask": "Et pour décider si je paie ?",
        "h": "Exemple : payer ou se coucher face à une grosse mise",
        "p": [
          "Le pot fait 20 BB à la river, l’adversaire mise 15 BB. Tu dois payer 15 BB pour un pot final de 50 BB : il te faut 30 % de chances que ce soit un bluff.",
          "Compte ses mains : s’il a 10 combinaisons de valeur et 5 de bluff, il bluffe 5 fois sur 15, soit 33 % : tu paies (de justesse). S’il n’a que 2 bluffs pour 10 valeurs (17 %), tu te couches.",
          "Au club, la plupart des grosses mises à la river sont de la valeur. Pour payer, il faut une raison précise de croire au bluff : un tirage manqué qui colle à sa ligne, un joueur connu pour bluffer, une taille de mise qui ne ressemble pas à ses mises de valeur."
        ]
      }
    ],
    "mistake": "Bluffer à la river avec une paire moyenne qui gagnait souvent au check : tu transformes une main qui gagne en main qui perd.",
    "retain": [
      "River : valeur, bluff-catcher ou bluff.",
      "Valeur fine contre ceux qui paient large ; bluffs avec bloqueurs.",
      "Bluff-catcher : compare l’équité requise aux bluffs réels du profil.",
      "Trois questions à la river : que bat ma main, avec quoi paie-t-il, que fait-il si je checke ?",
      "Payer : part de bluffs nécessaire = mise ÷ pot final."
    ],
    "quiz": [
      {
        "q": "Une paire moyenne à la river qui bat les bluffs mais pas la valeur est…",
        "o": [
          "une main de valeur",
          "un bluff-catcher",
          "un bluff",
          "une main nulle"
        ],
        "a": 1,
        "why": "Elle attrape les bluffs."
      },
      {
        "q": "Meilleur bluff à la river sur un board à trois piques ?",
        "o": [
          "Une paire",
          "Un tirage manqué avec l’as de pique",
          "Une couleur",
          "Une quinte"
        ],
        "a": 1,
        "why": "L’as de pique bloque les meilleures couleurs."
      },
      {
        "q": "Mise au pot à la river : part de bluffs équilibrée ?",
        "o": [
          "10 %",
          "25 %",
          "33 %",
          "50 %"
        ],
        "a": 2,
        "why": "1 ÷ 3."
      },
      {
        "q": "Un nit mise gros à la river. Avec un bluff-catcher, tu…",
        "o": [
          "paies",
          "te couches le plus souvent",
          "relances",
          "fais tapis"
        ],
        "a": 1,
        "why": "Peu de bluffs dans sa range."
      },
      {
        "q": "Repère du club : valeur forte à la river, quelle taille ?",
        "o": [
          "20 à 33 %",
          "25 à 40 %",
          "66 à 75 %",
          "Check"
        ],
        "a": 2,
        "why": "Ta main bat presque tout ce qui paie."
      },
      {
        "q": "Repère du club : valeur fine (top paire moyenne contre un joueur qui paie large) ?",
        "o": [
          "25 à 40 %",
          "66 à 75 %",
          "La taille du pot",
          "Check"
        ],
        "a": 0,
        "why": "Une grosse mise ne se ferait payer que par mieux."
      },
      {
        "q": "Repère du club : tu bluffes à la river. Quelle taille ?",
        "o": [
          "Plus petite que ta valeur",
          "La même que ta valeur forte, 66 à 75 %",
          "Tapis toujours",
          "Le minimum"
        ],
        "a": 1,
        "why": "Sinon ta taille trahit ta main."
      },
      {
        "q": "Hors de position avec une main moyenne, le club conseille…",
        "o": [
          "une mise de blocage de 20 à 33 %",
          "un tapis",
          "un check-raise",
          "un fold"
        ],
        "a": 0,
        "why": "Tu fixes un petit prix au lieu de subir une grosse mise."
      },
      {
        "q": "À la river, s’il paie seulement avec des mains meilleures que la tienne, tu…",
        "o": [
          "mises gros",
          "ne mises pas",
          "mises petit",
          "fais tapis"
        ],
        "a": 1,
        "why": "Une mise ne rapporte que si des mains moins bonnes paient."
      },
      {
        "q": "Pot 20 BB, il mise 15 BB. Part de bluffs nécessaire pour payer ?",
        "o": [
          "15 %",
          "30 %",
          "50 %",
          "75 %"
        ],
        "a": 1,
        "why": "15 ÷ 50 = 30 %."
      },
      {
        "q": "Top paire bon kicker contre un récréatif qui a payé deux rues, river blanche. Tu…",
        "o": [
          "checkes pour ne pas perdre plus",
          "mises petit pour la valeur",
          "fais tapis",
          "te couches"
        ],
        "a": 1,
        "why": "Il paie avec beaucoup de mains moins bonnes : valeur fine, 25 à 40 %."
      }
    ]
  };

  L[35] = {
    "minutes": 16,
    "range": {
      "type": "open",
      "pos": "CO",
      "bb": 30
    },
    "key": [
      "Entre 25 et 40 BB, les limps disparaissent et la sur-relance devient le plus souvent un tapis.",
      "On ouvre un peu plus serré en début de table et plus petit, pour garder de la place derrière."
    ],
    "sections": [
      {
        "ask": "Qu’est-ce qui change sous 40 BB ?",
        "h": "La transition",
        "p": [
          "À 30 BB, une ouverture à 2 BB puis une paye de 3-bet engagent déjà le tiers du tapis. Les coups à plusieurs rues avec une main moyenne deviennent dangereux : on choisit entre un vrai engagement et le fold.",
          "Range du club à 20-40 BB : un cran plus serré qu’à 40 BB et plus. Premières places 17,6 % des mains, hijack 22,5 %, cut-off 28,2 %, bouton et petite blinde 35,1 %."
        ]
      },
      {
        "ask": "Et face à une ouverture ?",
        "h": "Le 3-bet devient un tapis",
        "p": [
          "Un 3-bet à 7 BB avec 30 BB de tapis te laisse sans bonne option face à un tapis adverse. On préfère le tapis direct (re-shove) avec la valeur et quelques mains à bloqueurs, comme A5s ou KJs.",
          "C’est le resteal : contre un voleur au CO ou au bouton, le tapis de 25 BB gagne souvent le pot sans abattage."
        ]
      },
      {
        "ask": "Comment mesurer la pression des blindes ?",
        "h": "Les zones de M",
        "p": [
          "Le M de Harrington : ton tapis divisé par le coût d’un tour de table (petite blinde + grosse blinde + antes). Avec la BB ante, un tour coûte 2,5 BB : un tapis de 30 BB donne M = 12.",
          "Zone verte (M ≥ 20) : jeu normal. Jaune (10 à 20) : on vole davantage. Orange (6 à 10) : tapis ou fold. Rouge (5 et moins) : tapis avec une large range dès que personne n’a ouvert."
        ]
      },
      {
        "ask": "Pourquoi 40 BB est-elle une vraie frontière ?",
        "h": "Pourquoi 40 BB change tout : le rapport tapis-pot",
        "p": [
          "Prenons un coup normal au club. Tu ouvres à 2 BB, la grosse blinde paie. Avec la petite blinde (0,5 BB) et l’ante de la grosse blinde (1 BB), le pot au flop vaut environ 5,5 BB.",
          "Avec 100 BB de tapis, il te reste 98 BB derrière : presque dix-huit fois le pot. Tu peux miser au flop, à la turn, à la river, te coucher sur une grosse relance : tu as de la marge. C’est le monde des chapitres 20 à 28.",
          "Avec 30 BB, il te reste 28 BB pour un pot de 5,5 BB : à peine cinq fois le pot. Une mise de la moitié du pot au flop, une autre à la turn, et tout ton tapis est au milieu. On appelle ce rapport le SPR (chapitre 31). Plus il est petit, plus une simple paire forte suffit pour s’engager, et moins on peut « voir venir ».",
          "Et si quelqu’un sur-relance (3-bet) à 6 ou 7 BB avant le flop ? Avec 30 BB, payer met déjà un quart de ton tapis au milieu, pour un pot d’environ 16 BB et 23 BB derrière : tu es engagé dès le flop. C’est pour cela qu’entre 20 et 40 BB, la vraie question avant le flop devient : « suis-je prêt à mettre tout mon tapis avec cette main ? »"
        ]
      },
      {
        "ask": "Quelles mains j’enlève de mon ouverture ?",
        "h": "Ouvrir à 20-40 BB : quelles mains disparaissent, et pourquoi",
        "p": [
          "La range du club à 20-40 BB est un cran plus serrée à chaque place (17,6 % aux premières places, 22,5 % au hijack, 28,2 % au cut-off, 35,1 % au bouton et en petite blinde). Mais ce ne sont pas n’importe quelles mains qui sortent.",
          "Sortent d’abord les mains qui gagnent surtout grâce aux gros pots joués après le flop : les petites connectées assorties (7-6, 6-5 assortis) et les mains comme Q-8 ou J-8 assorties. Elles comptaient sur les cotes implicites, c’est-à-dire sur les jetons qu’on gagne plus tard quand on touche une quinte ou une couleur. À 30 BB, l’adversaire n’a plus assez de jetons derrière pour te payer ces gros coups.",
          "Restent les mains qui aiment le tapis avant le flop : les paires, les as avec un bon kicker, les grosses figures (K-Q, K-J, Q-J). Si on te relance à tapis, elles peuvent payer ; si tu gagnes le pot, c’est souvent avec la meilleure main au départ.",
          "Exemple : 7♥6♥ au hijack. Le hijack l’ouvre avec la range du club à 40 BB et plus, mais plus à 30 BB. En revanche A♠9♦ au hijack reste une ouverture à 30 BB : si le bouton fait tapis, ce n’est pas un call automatique, mais la main a de la valeur à tapis.",
          "La taille reste 2 BB. Une ouverture plus grosse ne sert à rien : elle te ferait perdre plus quand tu dois te coucher face à un tapis, et les blindes ne paient pas plus mal."
        ]
      },
      {
        "ask": "On me relance à tapis après mon ouverture. Je paie ?",
        "h": "On te relance à tapis : le calcul qui décide",
        "p": [
          "C’est la situation la plus fréquente à ce tapis : tu ouvres, un joueur derrière toi fait tapis. Il ne faut pas décider « au feeling », mais avec deux chiffres : la cote que t’offre le pot, et ton équité contre sa range de tapis.",
          "Exemple : 30 BB, tu ouvres à 2 BB au cut-off avec A♣10♦. Le bouton fait tapis pour 25 BB. Dans le pot : ses 25 BB, tes 2 BB, la petite blinde 0,5 BB, la grosse blinde 1 BB et son ante 1 BB, soit 29,5 BB. Tu dois payer 23 BB pour un pot final de 52,5 BB : il te faut 23 ÷ 52,5 = 44 % de chances de gagner.",
          "Sa range de resteal au bouton, contre un cut-off, c’est environ 12 % des mains : 44+, A9s+, KTs+, QJs, ATo+, KQo. Contre cette range, A-10 dépareillé gagne environ 40 % du temps. 40 % < 44 % : tu te couches, même si ça fait mal. Avec A-V dépareillé, tu as environ 46 % : tu paies.",
          "Retiens la méthode plutôt que les chiffres : 1) combien dois-je payer, et pour quel pot total ? 2) quelle est sa range de tapis, vu sa place et son profil ? 3) mon équité contre cette range est-elle au-dessus de la cote ? L’outil « Calculs » de l’appli fait la partie équité pour toi.",
          "Se coucher après avoir ouvert n’est pas un aveu d’erreur : tu perds 2 BB, ce qui est le prix normal de toutes les fois où ton ouverture gagne les blindes sans combat."
        ]
      },
      {
        "ask": "Le resteal, ça rapporte vraiment ?",
        "h": "Le resteal en chiffres : pourquoi le tapis rapporte même quand on est payé",
        "p": [
          "Le resteal, c’est ton tapis direct face à une ouverture tardive (cut-off, bouton, petite blinde). On le fait avec 20 à 30 BB, depuis le bouton ou les blindes. Sa force vient de deux sources : l’adversaire se couche souvent, et quand il paie, tu as rarement moins de 30 % de chances.",
          "Exemple : tu as 25 BB au bouton avec A♦5♦. Le cut-off ouvre à 2 BB avec la range du club (28 % des mains). Tu fais tapis. Il ne paie qu’avec environ un quart de sa range (77+, AJs+, KQs, AQo+) : les trois quarts du temps, il se couche et tu gagnes 4,5 BB (son ouverture, les blindes et l’ante).",
          "Le quart du temps où il paie, A-5 assorti gagne environ 33 %. Le calcul : 0,75 × 4,5 BB = +3,4 BB quand il se couche ; 0,25 × (0,33 × 52,5 − 25) = −1,9 BB quand il paie. Total : environ +1,5 BB à chaque fois. Se coucher rapporte 0. Le tapis est donc nettement meilleur, alors que tu es derrière quand il paie.",
          "Pourquoi A-5 et pas 7-7 ? Les deux font l’affaire, mais l’as de A-5 retire des combinaisons d’as forts à sa range de call (on dit que l’as est un « bloqueur »). Les mains à bloqueurs (A-x assortis, K-Q, K-J assortis) sont les meilleures candidates au resteal.",
          "Le resteal marche moins bien contre un joueur qui ouvre très peu (sa range est forte et il paie plus) et contre les joueurs qui « ne se couchent jamais ». Contre eux, ne fais tapis qu’avec ta valeur.",
          "Rappel du club : en grosse blinde sous 40 BB, on ne paie pas une relance et on ne fait pas de petit 3-bet. Le resteal à tapis reste permis : c’est exactement l’option qui reste."
        ]
      },
      {
        "ask": "Et après le flop, avec 30 BB ?",
        "h": "Après le flop avec 25-40 BB : s’engager ou lâcher",
        "p": [
          "Avec un petit SPR, les mains moyennes changent de statut. Au deep, une top paire avec un kicker moyen se joue prudemment ; à 30 BB, dans un pot à 5,5 BB, c’est souvent assez pour aller à tapis contre un seul adversaire.",
          "Règle pratique : si ta main est assez bonne pour miser au flop pour la valeur, demande-toi tout de suite si elle est prête à aller au bout. Si oui, mise une taille qui prépare le tapis (la moitié du pot au flop, puis tapis à la turn). Si non, préfère checker et garder le pot petit.",
          "Les tirages deviennent des armes : un tirage couleur (environ 35 % de toucher d’ici la river) plus des cartes hautes peut faire tapis au flop sur une mise, car l’adversaire se couchera parfois et tu as beaucoup d’équité quand il paie.",
          "Ce que tu ne veux plus : payer une mise au flop, puis une à la turn, puis te coucher à la river. À ce tapis, cette ligne te coûte la moitié de tes jetons sans jamais gagner le pot."
        ]
      }
    ],
    "mistake": "Faire un petit 3-bet à 30 BB puis se coucher face au tapis : tu as perdu 20 % de ton tapis sans voir de flop.",
    "retain": [
      "À 25-40 BB, les ouvertures se resserrent un peu en début de table.",
      "Le 3-bet devient un tapis (resteal) contre les voleurs.",
      "M = tapis ÷ coût d’un tour ; zones verte, jaune, orange, rouge.",
      "Payer un tapis : (montant à payer) ÷ (pot final) = l’équité nécessaire ; compare à ton équité contre sa range.",
      "Resteal avec A-x assortis et figures : l’adversaire se couche souvent, et il te reste environ un tiers quand il paie."
    ],
    "quiz": [
      {
        "q": "Avec la BB ante, un tapis de 25 BB donne un M de…",
        "o": [
          "5",
          "10",
          "25",
          "62"
        ],
        "a": 1,
        "why": "25 ÷ 2,5 = 10."
      },
      {
        "q": "Zone orange (M de 6 à 10) : tu joues…",
        "o": [
          "normalement",
          "tapis ou fold",
          "en limpant",
          "en payant"
        ],
        "a": 1,
        "why": "Le tapis devient la seule arme efficace."
      },
      {
        "q": "À 30 BB face à une ouverture du bouton, avec A5s, une bonne option est…",
        "o": [
          "le petit 3-bet",
          "le tapis (resteal)",
          "le limp",
          "la paye systématique"
        ],
        "a": 1,
        "why": "A5s bloque les as et garde de l’équité."
      },
      {
        "q": "Pourquoi éviter le petit 3-bet à 30 BB ?",
        "o": [
          "Il est trop cher",
          "Il te laisse sans bonne option face au tapis adverse",
          "Il est interdit",
          "Il fait peur"
        ],
        "a": 1,
        "why": "Tu engages une grosse part de ton tapis puis tu dois te coucher."
      },
      {
        "q": "Avec la BB ante, combien coûte un tour de table ?",
        "o": [
          "1,5 BB",
          "2,5 BB",
          "5 BB",
          "10 BB"
        ],
        "a": 1,
        "why": "Petite blinde + grosse blinde + ante de grosse blinde."
      },
      {
        "q": "Tapis de 30 BB : M ?",
        "o": [
          "6",
          "12",
          "20",
          "30"
        ],
        "a": 1,
        "why": "30 ÷ 2,5 = 12."
      },
      {
        "q": "Zone jaune (M de 10 à 20) : tu…",
        "o": [
          "joues normalement",
          "voles davantage",
          "joues tapis ou fold",
          "attends"
        ],
        "a": 1,
        "why": "Zone verte : normal ; jaune : on vole ; orange : tapis ou fold."
      },
      {
        "q": "Range du club à 30 BB, au bouton : environ…",
        "o": [
          "17,6 %",
          "28,2 %",
          "35,1 %",
          "43 %"
        ],
        "a": 2,
        "why": "Un cran plus serré qu’à 40 BB et plus (43 %)."
      },
      {
        "q": "30 BB, tu ouvres à 2 BB au cut-off, le bouton fait tapis 25 BB. Quelle équité te faut-il pour payer ?",
        "o": [
          "25 %",
          "33 %",
          "Environ 44 %",
          "60 %"
        ],
        "a": 2,
        "why": "Tu paies 23 BB pour un pot final de 52,5 BB : 23 ÷ 52,5 ≈ 44 %."
      },
      {
        "q": "Contre un resteal du bouton (44+, A9s+, KTs+, QJs, ATo+, KQo), A-10 dépareillé a environ 40 %. Tu…",
        "o": [
          "paies",
          "te couches",
          "relances",
          "ça dépend du flop"
        ],
        "a": 1,
        "why": "40 % est sous les 44 % nécessaires : fold, sans regret."
      },
      {
        "q": "Pourquoi 7-6 assorti sort-il de l’ouverture du hijack à 30 BB ?",
        "o": [
          "Il est trop fort",
          "Il comptait sur les cotes implicites, qui disparaissent avec peu de jetons derrière",
          "Le club l’interdit",
          "Il bloque les as"
        ],
        "a": 1,
        "why": "Ces mains gagnent surtout des gros pots après le flop ; à 30 BB, il n’y a plus assez de jetons derrière."
      },
      {
        "q": "Resteal avec A5s : pourquoi l’as est-il utile ?",
        "o": [
          "Il fait une paire plus souvent",
          "Il retire des as forts à la range qui paie (bloqueur)",
          "Il assure la couleur",
          "Il n’est pas utile"
        ],
        "a": 1,
        "why": "Moins de combinaisons d’as forts chez l’adversaire : il paie moins souvent."
      },
      {
        "q": "Au flop, à 30 BB, ta main est assez bonne pour miser pour la valeur. Que te demandes-tu tout de suite ?",
        "o": [
          "Si je peux bluffer la river",
          "Si elle est prête à aller jusqu’au tapis",
          "Si je dois checker",
          "Rien"
        ],
        "a": 1,
        "why": "Avec un petit SPR, miser pour la valeur, c’est souvent préparer le tapis."
      }
    ]
  };

  L[36] = {
    "minutes": 16,
    "key": [
      "Entre 15 et 25 BB, chaque ouverture est presque un engagement : on choisit entre ouvrir puis tapis ou fold, le tapis direct, et le fold.",
      "Face à une ouverture, on relance tapis avec une range étroite contre le début de table, plus large contre les voleurs."
    ],
    "sections": [
      {
        "ask": "Quelles options quand personne n’a ouvert ?",
        "h": "Les trois options",
        "p": [
          "Tapis direct : vers 15 BB et moins en fin de table (tables du chapitre 37). Ouverture à 2 BB puis tapis ou fold : de 18 à 25 BB. Fold : les mains marginales en début de table.",
          "Se coucher après avoir ouvert face à un tapis, c’est le prix normal de la fold equity, pas une erreur."
        ]
      },
      {
        "ask": "Et face à une ouverture ?",
        "h": "Le re-shove",
        "p": [
          "À 15 BB, face à une ouverture de début de table, on relance tapis avec 3 à 4 % des mains seulement (99+, AQs+, AKo). Face à une ouverture tardive (CO, bouton, SB), 12 à 21 % (par exemple 44+, A9s+, KTs+, QJs, ATo+, KQo).",
          "L’ouvreur, lui, paie souvent : à 15 BB, il paie 47 à 66 % de sa range d’ouverture face à un re-shove."
        ]
      },
      {
        "ask": "Et les coups spéciaux ?",
        "h": "Stop-and-go et limp-shove",
        "p": [
          "Stop-and-go : tu paies un 3-bet hors position avec l’intention de faire tapis au flop quoi qu’il arrive. Utile avec 10-15 BB quand la paye préflop est presque forcée.",
          "Limp-shove : en début de table avec une très grosse main, tu limpes pour faire tapis sur une relance. Rare, et lisible si tu ne limpes jamais autrement. Au club, le limp est interdit (sauf en tête-à-tête) : ce coup n’y existe pas."
        ]
      },
      {
        "ask": "Comment choisir entre ouvrir et pousser ?",
        "h": "Ouvrir à 2 BB ou faire tapis directement ?",
        "p": [
          "Entre 15 et 25 BB, deux façons d’attaquer quand personne n’a ouvert : la petite ouverture (2 BB) et le tapis direct (open shove). Le choix dépend surtout de ton tapis et de ta main.",
          "Vers 20-25 BB, l’ouverture à 2 BB est la norme : elle risque peu, gagne les blindes souvent, et te laisse choisir face à un tapis. Mais elle te met dans une situation inconfortable avec les mains moyennes qu’on ne peut ni payer à tapis, ni jouer après le flop.",
          "Vers 15-18 BB, le tapis direct devient meilleur pour beaucoup de mains en fin de table : il te garantit d’aller au bout, et l’adversaire doit avoir une vraie main pour payer. Exemple : 16 BB au cut-off avec A-8 dépareillé. Ouvrir à 2 BB puis te coucher face à un tapis te coûterait 2 BB ; payer serait perdant. Le tapis direct évite ce dilemme.",
          "La règle simple : avec une main qui ne veut pas se coucher face à un tapis (les paires moyennes, A-x fort), ouvre normalement à 2 BB, tu seras content d’être payé. Avec une main qui ne veut pas payer un tapis mais qui est assez forte pour en faire un (A-8, K-10, 6-6 vers 15 BB), pousse directement."
        ]
      },
      {
        "ask": "Contre qui je fais un re-shove ?",
        "h": "Le re-shove : contre qui, et avec quoi",
        "p": [
          "Le re-shove, c’est le tapis par-dessus une ouverture. À 15-25 BB, c’est ta meilleure arme contre les voleurs. Tout dépend de la place de celui qui ouvre.",
          "Contre une ouverture du début de table (UTG à MP), sa range est forte : 99+, AQs+, AKo, soit 3 à 4 % des mains seulement. Ici, tu ne voles pas : tu mets ta valeur.",
          "Contre une ouverture tardive (cut-off, bouton, petite blinde), sa range est large : on re-shove 12 à 21 % des mains, par exemple 44+, A9s+, KTs+, QJs, ATo+, KQo. Une partie de ces mains sont « en semi-bluff » : contentes que l’adversaire se couche, mais avec assez d’équité quand il paie.",
          "Regarde aussi le tapis de l’ouvreur. S’il est très court (moins de 12 BB), il paiera presque toujours : ne re-shove qu’avec de la valeur. S’il a 40 BB, il risque gros en payant : il se couchera plus souvent, et ton re-shove peut être plus large.",
          "Au club, depuis la grosse blinde, sous 40 BB, il n’y a pas d’autre option que tapis ou fold face à une ouverture : pas de call, pas de petit 3-bet. Cette règle rend le re-shove encore plus important à maîtriser."
        ]
      },
      {
        "ask": "On me re-shove dessus. Je paie avec quoi ?",
        "h": "Payer un re-shove après ton ouverture",
        "p": [
          "À 15-20 BB, quand tu ouvres à 2 BB et qu’on te relance à tapis, tu as déjà mis 2 BB, et le pot contient les blindes et l’ante : la cote est meilleure qu’on ne croit. Il te faut souvent 40 à 42 % d’équité seulement.",
          "Exemple : 18 BB, tu ouvres au bouton à 2 BB, la grosse blinde re-shove 18 BB. Pot : 18 + 2 + 0,5 + 1 (ante) = 21,5 BB. Tu paies 16 BB pour un pot final de 37,5 BB : il te faut 43 %. Contre une range de re-shove large de la grosse blinde (toutes les paires, A-x assortis, A7o+, K9s+, KTo+, QTs+, QJo, JTs), A-9 dépareillé gagne environ 46 % : tu paies. K-V dépareillé, environ 42 % : juste en dessous, tu te couches, sauf si ce joueur pousse encore plus large.",
          "Méthode : décide avant d’ouvrir quelles mains paieront un re-shove. Si tu ouvres A-9 au bouton à 18 BB, tu dois savoir que tu paieras. Ouvrir puis réfléchir trois minutes, c’est le signe que la main aurait dû être poussée directement, ou jetée."
        ]
      },
      {
        "ask": "Des exemples concrets ?",
        "h": "Trois coups expliqués",
        "p": [
          "Coup 1 : 22 BB en UTG avec 7♠7♦. Tu ouvres à 2 BB (la paire est dans la range du club à cette profondeur). Le cut-off fait tapis 30 BB. Sa range contre une ouverture UTG est serrée : 7-7 est souvent devant les mains comme A-K (environ 55 %) mais très derrière les paires plus hautes. Contre 99+, AQs+, AKo, 7-7 gagne environ 32 % : tu te couches.",
          "Coup 2 : 15 BB en grosse blinde, le bouton ouvre à 2 BB, tu as K♥10♥. Au club, pas de call : c’est tapis ou fold. Contre une ouverture du bouton (35 % des mains), K-10 assorti est un bon re-shove : le bouton se couche souvent, et quand il paie avec A-x ou une paire moyenne, tu as encore 30 à 40 %.",
          "Coup 3 : 19 BB au cut-off avec A♣8♦, tout le monde s’est couché. Ouvrir à 2 BB puis te coucher sur un re-shove de la grosse blinde serait dommage (A-8 a environ 43 % contre sa range de re-shove). Tapis direct : les blindes paient avec moins de mains, et tu ne te poses pas de question."
        ]
      }
    ],
    "mistake": "Ouvrir à 2 BB avec 16 BB puis payer un tapis avec une main moyenne : il fallait soit pousser directement, soit se coucher.",
    "retain": [
      "15-25 BB : tapis direct, ouverture puis tapis ou fold, ou fold.",
      "Re-shove étroit contre le début de table, large contre le bouton et la SB.",
      "Stop-and-go et limp-shove : rares, situations précises.",
      "Main qui veut être payée : ouvre à 2 BB. Main qui ne veut pas payer un tapis mais en fait un bon : pousse directement.",
      "Décide avant d’ouvrir si tu paieras un re-shove."
    ],
    "quiz": [
      {
        "q": "À 15 BB, re-shove face à une ouverture UTG avec…",
        "o": [
          "A9s",
          "99+, AQs+, AKo",
          "toutes les paires",
          "K9o"
        ],
        "a": 1,
        "why": "Contre une range forte, seule la crème se pousse."
      },
      {
        "q": "Après avoir ouvert, se coucher face à un tapis avec une main moyenne est…",
        "o": [
          "une erreur",
          "le prix normal de la fold equity",
          "interdit",
          "toujours mauvais"
        ],
        "a": 1,
        "why": "Ta range d’ouverture n’est pas faite pour payer entièrement."
      },
      {
        "q": "Le stop-and-go consiste à…",
        "o": [
          "limper puis se coucher",
          "payer le 3-bet puis pousser au flop",
          "pousser préflop",
          "checker deux rues"
        ],
        "a": 1,
        "why": "Tu reprends l’initiative au flop."
      },
      {
        "q": "À 22 BB au CO avec une main correcte, l’option la plus courante est…",
        "o": [
          "limp",
          "ouverture à 2 BB puis tapis ou fold",
          "tapis direct",
          "fold toujours"
        ],
        "a": 1,
        "why": "De 18 à 25 BB, on garde l’ouverture minimale."
      },
      {
        "q": "À 15 BB, face à une ouverture tardive (CO, bouton, SB), on re-shove environ…",
        "o": [
          "3 à 4 % des mains",
          "12 à 21 % des mains",
          "50 %",
          "tout"
        ],
        "a": 1,
        "why": "Par exemple 44+, A9s+, KTs+, QJs, ATo+, KQo."
      },
      {
        "q": "À 15 BB, l’ouvreur paie un re-shove avec…",
        "o": [
          "presque rien",
          "47 à 66 % de sa range d’ouverture",
          "toute sa range",
          "seulement AA"
        ],
        "a": 1,
        "why": "Il paie souvent : ton re-shove doit avoir de la valeur."
      },
      {
        "q": "Vers combien de BB passe-t-on au tapis direct en fin de table ?",
        "o": [
          "40 BB",
          "25 BB",
          "15 BB et moins",
          "2 BB"
        ],
        "a": 2,
        "why": "Ouverture puis tapis ou fold de 18 à 25 BB ; tapis direct vers 15 BB et moins."
      },
      {
        "q": "Au club, 20 BB en grosse blinde, le bouton ouvre. Avec AJo, tu…",
        "o": [
          "paies",
          "fais tapis (resteal) ou te couches",
          "fais un petit 3-bet",
          "limpes"
        ],
        "a": 1,
        "why": "Sous 40 BB, pas de paye depuis les blindes ; le resteal à tapis reste permis."
      },
      {
        "q": "16 BB au cut-off avec A-8 dépareillé, personne n’a ouvert. La meilleure option est souvent…",
        "o": [
          "Limper",
          "Ouvrir à 2 BB puis voir",
          "Tapis direct",
          "Se coucher"
        ],
        "a": 2,
        "why": "A-8 ne veut pas payer un tapis mais en fait un bon : tapis direct."
      },
      {
        "q": "Contre une ouverture UTG, ton re-shove à 15 BB est plutôt…",
        "o": [
          "un vol",
          "de la valeur (3 à 4 % des mains)",
          "n’importe quelle paire",
          "toutes les A-x"
        ],
        "a": 1,
        "why": "La range UTG est forte : on ne relance qu’avec 99+, AQs+, AKo."
      },
      {
        "q": "18 BB au bouton, tu ouvres à 2 BB, la grosse blinde re-shove 18 BB. Équité nécessaire ?",
        "o": [
          "Environ 25 %",
          "Environ 43 %",
          "Environ 55 %",
          "70 %"
        ],
        "a": 1,
        "why": "16 BB à payer pour un pot final de 37,5 BB : environ 43 %."
      },
      {
        "q": "Au club, 15 BB en grosse blinde face à une ouverture du bouton, avec K-10 assorti. Tes options ?",
        "o": [
          "Payer ou 3-bet",
          "Tapis ou fold",
          "Payer seulement",
          "Fold seulement"
        ],
        "a": 1,
        "why": "Sous 40 BB, en blinde : tapis ou fold, pas de call ni de petit 3-bet."
      },
      {
        "q": "L’ouvreur n’a que 10 BB. Ton re-shove doit être…",
        "o": [
          "plus large",
          "surtout de la valeur",
          "un bluff",
          "interdit"
        ],
        "a": 1,
        "why": "Très court, il paiera presque toujours : ne relance qu’avec de la valeur."
      }
    ]
  };

  L[37] = {
    "minutes": 15,
    "range": {
      "type": "open",
      "pos": "BTN",
      "bb": 10
    },
    "key": [
      "Sous 15 BB, chaque décision se résume à pousser ou se coucher : des tables d’équilibre donnent la bonne range par position.",
      "Plus on est tard et plus le tapis est court, plus on pousse large."
    ],
    "sections": [
      {
        "ask": "D’où viennent ces tables ?",
        "h": "Les tables d’équilibre",
        "p": [
          "Elles ont été calculées pour le cours : équités des 169 mains, puis équilibre où personne ne peut gagner en changeant seul sa stratégie. Hypothèses : neuf joueurs, tapis égaux, ante de 0,125 BB par joueur, calcul en jetons (sans ICM).",
          "Dans l’appli, elles sont dans « Ma range » : choisis « Moins de 20 BB », puis la profondeur, de 15 à 3 BB."
        ]
      },
      {
        "ask": "Quelques repères à retenir ?",
        "h": "Des repères",
        "p": [
          "À 15 BB : UTG pousse 9 % des mains, le bouton 38 %, la SB 65 %. À 8 BB : UTG 19 %, CO 36 %, bouton 48 %, SB 78 %.",
          "Pour payer à 8 BB : la BB paie un tapis de la SB avec 64 % des mains, un tapis du bouton avec 45 %, un tapis UTG avec 26 %."
        ]
      },
      {
        "ask": "Faut-il les appliquer telles quelles ?",
        "h": "Les limites",
        "p": [
          "Ce sont des ranges d’équilibre : contre un joueur qui paie trop peu, pousse plus large ; contre un joueur qui paie tout, resserre.",
          "Près d’une bulle ou en table finale, l’ICM resserre surtout tes payes (chapitre 38) ; tes tapis en premier restent proches des tables."
        ]
      },
      {
        "ask": "Comment lire ces tables ?",
        "h": "Lire une table de push/fold, pas à pas",
        "p": [
          "Une table de push/fold répond à une seule question : « avec ce tapis, à cette place, personne n’ayant ouvert, quelles mains font tapis ? ». Tout le reste se couche. Il n’y a pas d’ouverture à 2 BB dans ces tables.",
          "À 15 BB, par exemple : en UTG, 55+, ATs+, KQs, AJo+ (environ 9 % des mains). Au hijack : toutes les paires, A4s+, K9s+, Q9s+, J9s+, T9s, 98s, A9o+, KJo+ (environ 19 %). Au bouton : environ 38 %, avec toutes les paires, tous les as assortis et beaucoup de cartes assorties. En petite blinde : environ 65 % des mains.",
          "À 10 BB, tout s’élargit : UTG 15 % (toutes les paires, A7s+, KTs+, QJs, A9o+, KQo), cut-off 34 %, bouton 45 %, petite blinde 75 %. Plus ton tapis est court, plus il faut agir : attendre une main forte, c’est laisser les blindes te manger.",
          "Pourquoi la petite blinde pousse-t-elle autant ? Elle ne joue que contre la grosse blinde, qui doit avoir une vraie main pour payer, et elle a déjà mis une demi-blinde. Même une main comme Q-7 dépareillée gagne de l’argent à tapis à 10 BB."
        ]
      },
      {
        "ask": "Et pour payer un tapis ?",
        "h": "Payer un tapis : les ranges de call",
        "p": [
          "L’autre moitié des tables : quand quelqu’un fait tapis, avec quoi paies-tu ? On paie toujours plus serré qu’on ne pousse : celui qui pousse gagne aussi quand tout le monde se couche, celui qui paie ne gagne qu’à l’abattage.",
          "À 10 BB, en grosse blinde, contre un tapis du bouton : environ 35 % des mains (toutes les paires, tous les as, K3s+, K7o+, Q8s+, Q9o+, J9s+, JTo, T9s). Contre un tapis de la petite blinde : environ 56 % des mains, car elle pousse très large.",
          "À 15 BB contre un tapis du cut-off : environ 18 % seulement (toutes les paires, A4s+, A7o+, KTs+, KJo+, QJs). Le cut-off pousse plus serré qu’à 10 BB, et payer te coûte plus cher.",
          "Dans l’appli : Ma range › « Payer un tapis » donne ces ranges place par place et tapis par tapis."
        ]
      },
      {
        "ask": "Comment je m’en sers sans tout apprendre par cœur ?",
        "h": "S’en servir au club sans tout retenir",
        "p": [
          "Personne ne retient 169 mains × 9 places × 13 tapis. Retiens trois repères et la logique.",
          "Repère 1 : à 10 BB au bouton, presque la moitié des mains poussent (toutes les paires, tous les as, presque toutes les figures). Repère 2 : à 10 BB en petite blinde, trois mains sur quatre. Repère 3 : à 15 BB en UTG, seulement les très bonnes mains (paires moyennes et plus, A-10 assorti et plus, A-V).",
          "La logique : plus il reste de joueurs derrière toi, plus il y a de chances que l’un d’eux ait une main pour payer, donc plus tu dois être serré. Plus ton tapis est court, plus tu dois être large, car chaque tour de blindes te coûte une part plus grande.",
          "Entraîne-toi dans S’entraîner › Préflop avec les situations de tapis court : en quelques séances, les grandes lignes deviennent automatiques."
        ]
      },
      {
        "ask": "Que faire contre un adversaire qui ne joue pas « juste » ?",
        "h": "Adapter les tables aux adversaires du club",
        "p": [
          "Ces tables supposent des adversaires qui paient « juste ». Au club, ce n’est pas le cas, et c’est là que tu gagnes.",
          "Contre le joueur qui paie trop peu (il attend les as) : pousse plus large que la table, surtout depuis le bouton et la petite blinde. Il se couche avec des mains qui devraient payer.",
          "Contre le joueur qui paie tout (« je ne me couche pas, j’ai payé la blinde ») : pousse plus serré, mais avec plus de valeur. Les mains comme 9-6 assortis sortent ; les A-x et les paires restent, car il les paiera avec pire.",
          "Contre un très gros tapis derrière toi qui ne risque rien à payer : resserre un peu. Contre un tapis moyen qui a peur d’être éliminé avant les places payées : élargis (chapitre 39)."
        ]
      }
    ],
    "mistake": "Attendre une « vraie main » avec 8 BB en fin de table : chaque tour de blindes coûte plus de 30 % de ton tapis.",
    "retain": [
      "Sous 15 BB : tapis ou fold.",
      "8 BB : bouton 48 %, SB 78 % ; la BB paie la SB avec 64 %.",
      "Ajuste à l’adversaire et à l’ICM : payes plus serrées près des paliers.",
      "Trois repères : bouton à 10 BB ≈ la moitié des mains ; petite blinde à 10 BB ≈ trois sur quatre ; UTG à 15 BB ≈ les très bonnes mains.",
      "Plus de joueurs derrière = plus serré ; tapis plus court = plus large."
    ],
    "quiz": [
      {
        "q": "À 8 BB, part des mains poussées au bouton (équilibre) ?",
        "o": [
          "19 %",
          "36 %",
          "48 %",
          "78 %"
        ],
        "a": 2,
        "why": "Selon les tables du cours."
      },
      {
        "q": "À 8 BB, la BB paie un tapis de la SB avec…",
        "o": [
          "26 %",
          "45 %",
          "64 %",
          "90 %"
        ],
        "a": 2,
        "why": "La SB pousse très large en face-à-face."
      },
      {
        "q": "Contre un joueur qui paie trop peu, tu pousses…",
        "o": [
          "plus serré",
          "plus large",
          "pareil",
          "jamais"
        ],
        "a": 1,
        "why": "Ta fold equity augmente."
      },
      {
        "q": "Ces tables tiennent-elles compte de l’ICM ?",
        "o": [
          "Oui",
          "Non, elles sont en jetons"
        ],
        "a": 1,
        "why": "Il faut les ajuster près des paliers."
      },
      {
        "q": "À 15 BB, part de mains poussées en UTG (équilibre) ?",
        "o": [
          "9 %",
          "19 %",
          "38 %",
          "65 %"
        ],
        "a": 0,
        "why": "UTG 9 %, bouton 38 %, SB 65 %."
      },
      {
        "q": "À 8 BB, la BB paie un tapis UTG avec…",
        "o": [
          "26 % des mains",
          "45 %",
          "64 %",
          "90 %"
        ],
        "a": 0,
        "why": "La range UTG est forte."
      },
      {
        "q": "Contre un joueur qui paie tout, tu pousses…",
        "o": [
          "plus large",
          "plus serré",
          "pareil",
          "jamais"
        ],
        "a": 1,
        "why": "Ce sont des ranges d’équilibre : on s’adapte."
      },
      {
        "q": "Où trouver les tables dans l’appli ?",
        "o": [
          "Ma range › Moins de 20 BB",
          "Réglages",
          "Le chrono",
          "Analyser"
        ],
        "a": 0,
        "why": "Puis la profondeur, de 15 à 3 BB."
      },
      {
        "q": "Que contient une table de push/fold ?",
        "o": [
          "Les ouvertures à 2 BB",
          "Les mains qui font tapis quand personne n’a ouvert",
          "Les mains à limper",
          "Les tailles de mise"
        ],
        "a": 1,
        "why": "Tapis ou fold : rien d’autre."
      },
      {
        "q": "Pourquoi paie-t-on plus serré qu’on ne pousse ?",
        "o": [
          "Pour être poli",
          "Celui qui pousse gagne aussi quand tout le monde se couche",
          "Les tables sont fausses",
          "Parce qu’on a moins de jetons"
        ],
        "a": 1,
        "why": "La fold equity n’existe que pour celui qui pousse."
      },
      {
        "q": "Contre un joueur qui paie tout, tu pousses…",
        "o": [
          "plus large",
          "plus serré, avec plus de valeur",
          "pareil",
          "jamais"
        ],
        "a": 1,
        "why": "Il paiera avec pire : garde ta valeur, retire les mains spéculatives."
      },
      {
        "q": "À 10 BB, la grosse blinde paie un tapis de la petite blinde avec environ…",
        "o": [
          "15 %",
          "35 %",
          "56 %",
          "90 %"
        ],
        "a": 2,
        "why": "La petite blinde pousse très large : on paie plus d’une main sur deux."
      }
    ]
  };

  L[43] = {
    "minutes": 11,
    "key": [
      "En PKO, éliminer un joueur rapporte de l’argent tout de suite : sa prime se convertit en jetons et améliore ta cote.",
      "La prime ne compte que si tu couvres l’adversaire."
    ],
    "sections": [
      {
        "ask": "Comment fonctionne un PKO ?",
        "h": "Le principe",
        "p": [
          "Une partie du buy-in forme la prime de chaque joueur. Quand tu élimines quelqu’un, tu encaisses la moitié de sa prime ; l’autre moitié s’ajoute à ta propre prime.",
          "Exemple : buy-in 10 €, 5 € de prix et 5 € de prime. Éliminer un joueur à 5 € de prime te rapporte 2,50 € tout de suite."
        ]
      },
      {
        "ask": "Comment convertir une prime en jetons ?",
        "h": "La conversion",
        "p": [
          "Jetons par euro = tapis de départ ÷ part du buy-in qui va aux prix. Avec 20 000 jetons pour 5 € de prix : 4 000 jetons par euro. Une prime encaissée de 2,50 € vaut donc environ 10 000 jetons.",
          "Équité requise = paye ÷ (pot final + prime en jetons). La prime fait baisser l’équité nécessaire."
        ]
      },
      {
        "ask": "Un exemple chiffré ?",
        "h": "Exemple",
        "p": [
          "Blindes 300/600, ante 600. Le CO pousse 6 000 jetons, il a 5 € de prime, tu le couvres en grosse blinde. Sans prime, il te faudrait environ 42 % ; avec les 10 000 jetons de prime, environ 24 %. Contre sa range de tapis, beaucoup de mains moyennes deviennent des payes rentables.",
          "Plus tard dans le tournoi, quand les blindes sont plus grosses, la même prime pèse moins lourd en jetons : son effet diminue."
        ]
      },
      {
        "ask": "Et le Space KO ?",
        "h": "Space KO et ICM",
        "p": [
          "En Space KO, la prime est tirée au sort au moment de l’élimination : on raisonne avec la valeur moyenne.",
          "Près de la bulle, la prime pousse à payer et l’ICM à se coucher : les deux effets se compensent en partie. Avec un tapis moyen à la bulle, reste prudent sauf si la prime est grosse."
        ]
      },
      {
        "ask": "Et la tête mise à prix du club, c’est un PKO ?",
        "h": "La tête mise à prix du club : un petit PKO",
        "p": [
          "Au club, la tête mise à prix rapporte 2 points à celui qui l’élimine (chapitre 40). Le raisonnement est le même qu’en PKO : la prime fait baisser l’équité qu’il te faut pour payer son tapis.",
          "Mais 2 points ne valent que deux places : c’est une petite prime. Paie son tapis d’un cran plus large qu’en temps normal, pas avec n’importe quoi.",
          "Si c’est toi, la tête mise à prix : on te paiera plus large. Pousse un peu plus serré, et mise plus gros pour la valeur quand tu as une vraie main."
        ]
      }
    ],
    "mistake": "Payer large pour une prime alors que tu ne couvres pas l’adversaire : si tu perds, tu es éliminé, et il n’y a pas de prime à gagner.",
    "retain": [
      "Prime encaissée en PKO = moitié de la prime.",
      "Jetons par euro = tapis de départ ÷ part prix du buy-in ; équité requise = paye ÷ (pot final + prime en jetons).",
      "La prime ne compte que si tu couvres l’adversaire."
    ],
    "quiz": [
      {
        "q": "Buy-in 10 € (5 € de prix), 20 000 jetons au départ. Combien de jetons par euro ?",
        "o": [
          "2 000",
          "4 000",
          "10 000",
          "20 000"
        ],
        "a": 1,
        "why": "20 000 ÷ 5."
      },
      {
        "q": "En PKO, éliminer un joueur à 8 € de prime rapporte tout de suite…",
        "o": [
          "8 €",
          "4 €",
          "2 €",
          "0 €"
        ],
        "a": 1,
        "why": "La moitié est encaissée."
      },
      {
        "q": "La prime compte dans ta cote si…",
        "o": [
          "tu es couvert",
          "tu couvres l’adversaire",
          "toujours",
          "jamais"
        ],
        "a": 1,
        "why": "Sinon, tu ne peux pas l’éliminer."
      },
      {
        "q": "Plus les blindes montent, l’effet de la prime en jetons…",
        "o": [
          "augmente",
          "diminue",
          "reste le même",
          "disparaît d’un coup"
        ],
        "a": 1,
        "why": "Les pots grossissent, la prime pèse moins."
      },
      {
        "q": "Tu élimines un joueur : que deviennent sa prime ?",
        "o": [
          "Tout pour toi en argent",
          "La moitié pour toi tout de suite, l’autre moitié s’ajoute à ta prime",
          "Elle disparaît",
          "Elle va au vainqueur"
        ],
        "a": 1,
        "why": "C’est le principe du PKO."
      },
      {
        "q": "Avec la prime, l’équité requise pour payer…",
        "o": [
          "augmente",
          "baisse",
          "ne change pas",
          "double"
        ],
        "a": 1,
        "why": "Équité = paye ÷ (pot final + prime en jetons)."
      },
      {
        "q": "En Space KO, on raisonne avec…",
        "o": [
          "la plus grosse prime possible",
          "la valeur moyenne de la prime",
          "rien",
          "la plus petite"
        ],
        "a": 1,
        "why": "La prime est tirée au sort."
      },
      {
        "q": "Près de la bulle d’un PKO, la prime et l’ICM…",
        "o": [
          "poussent tous deux à payer",
          "se compensent en partie",
          "n’ont aucun effet",
          "poussent tous deux à se coucher"
        ],
        "a": 1,
        "why": "La prime pousse à payer, l’ICM à se coucher."
      },
      {
        "q": "La tête mise à prix du club fait tapis sur toi. Tu paies…",
        "o": [
          "avec tout",
          "d’un cran plus large qu’en temps normal",
          "plus serré",
          "jamais"
        ],
        "a": 1,
        "why": "La prime de 2 points baisse un peu l’équité nécessaire, sans plus."
      }
    ]
  };

  L[44] = {
    "minutes": 13,
    "key": [
      "Chaque adversaire s’écarte de l’équilibre dans un sens précis : le repérer, c’est savoir comment l’exploiter.",
      "Huit profils suffisent pour classer presque tous les joueurs."
    ],
    "sections": [
      {
        "ask": "Quelles statistiques regarder ?",
        "h": "Les statistiques de base",
        "p": [
          "VPIP : part des mains où il met volontairement des jetons (largeur de jeu). PFR : part des mains où il relance avant le flop (agressivité). L’écart entre les deux mesure la passivité.",
          "Ensuite : fréquence de 3-bet, abandon face au c-bet, agressivité après le flop, fréquence d’abattage."
        ]
      },
      {
        "ask": "Quels sont les huit profils ?",
        "h": "Les huit profils de l’appli",
        "p": [
          "Nit (environ 10/8) : vole-le, couche-toi face à sa force. Régulier (18/15) : joue standard. Large-agressif (28/22) : paie plus large, piège. Large-passif (35/10) : isole et mise. Calling station (40/6) : valeur, jamais de bluff. Maniac (45+/35+) : laisse-le bluffer. Récréatif fantasque (variable) : reste simple, lis ses tailles. Survivant (12/10) : vole-le à la bulle.",
          "Les chiffres sont VPIP/PFR. Les mêmes profils jouent dans « Jouer une partie » et serviront au tracker."
        ]
      },
      {
        "ask": "Combien de mains pour juger ?",
        "h": "La taille de l’échantillon",
        "p": [
          "30 à 50 mains donnent une première idée du VPIP, jamais une certitude. Le PFR et surtout les statistiques après le flop demandent beaucoup plus de mains.",
          "Au club, les cartes montrées au showdown sont la meilleure information : note avec quoi un joueur a relancé ou payé, et depuis quelle position."
        ]
      },
      {
        "ask": "Comment je reconnais un profil au club, sans statistiques ?",
        "h": "Reconnaître un profil en une soirée",
        "p": [
          "Au club, pas de tracker : il faut repérer les profils à l’œil. Trois questions suffisent pour chaque joueur.",
          "1. Combien de coups joue-t-il ? Compte les mains où il met des jetons avant le flop sur un tour de table (9 mains). Deux ou moins : serré. Quatre ou plus : large.",
          "2. Relance-t-il ou paie-t-il ? Celui qui paie souvent et relance rarement est passif ; celui qui relance souvent est agressif.",
          "3. Que montre-t-il à l’abattage ? Une main montrée vaut dix observations : note avec quoi il a relancé, payé ou bluffé, et depuis quelle place.",
          "Avec ces trois réponses, tu le ranges dans un profil de l’appli, et tu appliques l’ajustement correspondant."
        ]
      },
      {
        "ask": "Et je joue comment contre chacun ?",
        "h": "L’ajustement principal pour chaque profil",
        "p": [
          "Contre le nit (très serré) : vole ses blindes sans arrêt ; quand il relance ou mise gros, crois-le et couche tes mains moyennes.",
          "Contre le large-passif (il paie beaucoup, relance peu) : mise tes mains de valeur sur les trois rues, gros ; ne le bluffe presque jamais ; isole-le quand il entre dans un coup.",
          "Contre la calling station (il paie tout) : uniquement de la valeur, et des mises plus grosses que d’habitude. Zéro bluff.",
          "Contre le large-agressif : laisse-le miser quand tu as une main forte (check-call), paie un peu plus large à la river, évite les bluffs contre lui.",
          "Contre le maniaque : resserre-toi, attends une main correcte et laisse-le mettre les jetons. Il te donnera ton tapis tôt ou tard."
        ]
      }
    ],
    "mistake": "Classer un joueur après dix mains et ne plus jamais réviser son jugement.",
    "retain": [
      "VPIP = largeur, PFR = agressivité, l’écart = passivité.",
      "Huit profils, un ajustement principal chacun.",
      "30 à 50 mains pour une première idée ; les showdowns valent de l’or."
    ],
    "quiz": [
      {
        "q": "Un joueur à 40/6 est plutôt…",
        "o": [
          "un nit",
          "une calling station",
          "un maniac",
          "un régulier"
        ],
        "a": 1,
        "why": "Il joue beaucoup et relance peu."
      },
      {
        "q": "Un grand écart entre VPIP et PFR signifie…",
        "o": [
          "agressivité",
          "passivité",
          "jeu serré",
          "bluffs"
        ],
        "a": 1,
        "why": "Il paie beaucoup plus qu’il ne relance."
      },
      {
        "q": "Contre un nit, ton ajustement principal ?",
        "o": [
          "Le bluffer souvent et respecter ses grosses mises",
          "Le payer toujours",
          "Ne jamais jouer",
          "Le 4-bet bluff"
        ],
        "a": 0,
        "why": "Il se couche trop et ne mise gros qu’avec la valeur."
      },
      {
        "q": "Combien de mains pour une première idée du VPIP ?",
        "o": [
          "5",
          "30 à 50",
          "1 000",
          "10 000"
        ],
        "a": 1,
        "why": "Une première idée, pas une certitude."
      },
      {
        "q": "Le VPIP mesure…",
        "o": [
          "la part des mains où il met volontairement des jetons",
          "sa part de relances",
          "ses gains",
          "ses abattages"
        ],
        "a": 0,
        "why": "C’est sa largeur de jeu."
      },
      {
        "q": "Un joueur à 35/10 est plutôt…",
        "o": [
          "un nit",
          "un large-passif",
          "un régulier",
          "un maniac"
        ],
        "a": 1,
        "why": "Il entre dans beaucoup de pots sans relancer : isole et mise."
      },
      {
        "q": "Au club, la meilleure information sur un joueur, c’est…",
        "o": [
          "ses gestes",
          "les cartes qu’il montre à l’abattage",
          "sa tenue",
          "son nombre de jetons"
        ],
        "a": 1,
        "why": "Note avec quoi il a relancé ou payé, et depuis quelle position."
      },
      {
        "q": "Contre une calling station, tu…",
        "o": [
          "bluffes souvent",
          "mises pour la valeur, jamais de bluff",
          "checkes tout",
          "limpes"
        ],
        "a": 1,
        "why": "Elle ne se couche pas."
      },
      {
        "q": "Sur un tour de table (9 mains), un joueur met des jetons 5 fois. Il est…",
        "o": [
          "serré",
          "large",
          "impossible à dire",
          "passif"
        ],
        "a": 1,
        "why": "Quatre ou plus sur un tour : large."
      },
      {
        "q": "Contre une calling station, tu…",
        "o": [
          "bluffes souvent",
          "mises gros pour la valeur, sans bluff",
          "checkes tout",
          "joues tapis"
        ],
        "a": 1,
        "why": "Il paie tout : la valeur rapporte, le bluff ne marche pas."
      }
    ]
  };

  L[46] = {
    "minutes": 16,
    "key": [
      "Ton image de table, c’est ce que les autres croient de toi : elle se dépense en bluffant et se reconstruit en jouant solide.",
      "Au club, les indices les plus fiables sont le temps de réflexion et les habitudes de mise."
    ],
    "sections": [
      {
        "ask": "Comment se forme mon image ?",
        "h": "L’image",
        "p": [
          "Les mains montrées pèsent le plus : un bluff montré fait de toi un bluffeur pour plusieurs tours. La fréquence de jeu compte aussi : si tu joues une main sur dix, on te croit serré.",
          "Avec une image serrée, vole plus et mise ta valeur plus petit. Avec une image agressive, mise ta valeur plein pot et bluffe moins."
        ]
      },
      {
        "ask": "Et la lecture physique ?",
        "h": "Les indices au club",
        "p": [
          "Fiables : le temps de décision (une paye immédiate, souvent une main moyenne ou un tirage), les tailles de mise habituelles, les changements de rythme.",
          "Peu fiables seuls : les gestes et l’attitude, que beaucoup de joueurs simulent. Un indice ne remplace jamais la lecture de range ; il la confirme."
        ]
      },
      {
        "ask": "Et moi, comment rester neutre ?",
        "h": "Tes propres signaux",
        "p": [
          "Prends le même temps pour tes décisions faciles et difficiles, mise toujours de la même manière, et ne commente pas tes mains. Le plus simple : une routine identique à chaque décision."
        ]
      },
      {
        "ask": "Quelles règles de table protègent ma main ?",
        "h": "Les règles de table qui protègent ta main",
        "p": [
          "En live, une erreur de procédure peut coûter un pot entier. Voici les règles qui reviennent le plus souvent au club ; en cas de doute, c’est le directeur du tournoi qui tranche.",
          "Parole = action. Si tu dis « je paie » ou « relance », c’est engagé. Annonce ton action à voix haute avant de toucher tes jetons, surtout pour une relance.",
          "La mise en une seule fois. Si tu poses des jetons en plusieurs gestes sans rien dire, seul le premier geste compte souvent : ta relance peut devenir un simple call. Pose le montant d’un coup, ou annonce le montant.",
          "Le jeton unique. Un seul gros jeton posé sans parole compte comme un call, même s’il dépasse la mise. Pour relancer avec un gros jeton, dis « relance ».",
          "Parler à son tour. Agir avant ton tour (te coucher, annoncer) donne une information aux autres et peut être pénalisé. Attends que ce soit vraiment à toi.",
          "Protéger ses cartes. Garde un jeton ou une carte de garde sur tes cartes : une carte touchée par une autre main, ou ramassée par le croupier, peut rendre ta main morte.",
          "À l’abattage, les cartes parlent : pose tes deux cartes face visible, même si tu crois avoir perdu. Le croupier lit la main ; ne jette jamais tes cartes avant que le pot soit attribué."
        ]
      },
      {
        "ask": "Quels indices sont vraiment fiables ?",
        "h": "Les indices de temps et de mise, en détail",
        "p": [
          "Le temps de décision est l’indice le plus fiable au club, parce que peu de joueurs le contrôlent.",
          "Le call immédiat : le joueur avait décidé de payer avant ta mise. Le plus souvent une main moyenne ou un tirage : avec un monstre, il aurait pensé à relancer ; avec rien, il se serait couché. Après un call immédiat au flop, une grosse mise à la turn sur une carte blanche est souvent rentable.",
          "La longue réflexion puis la mise : chez un récréatif, c’est très souvent une vraie main. Il réfléchit à la taille pour être payé, pas à s’il doit bluffer.",
          "Le tapis immédiat à la river chez un joueur prudent : souvent la main max. Le tapis immédiat d’un joueur nerveux après un tirage manqué : parfois un bluff « pour en finir ». Ne le paie que si tu connais ce joueur.",
          "Les tailles de mise : beaucoup de joueurs du club misent selon leur main. Note-le : « petite mise = tirage », « grosse mise = valeur ». Un changement brusque de taille par rapport à ses habitudes est une information précieuse.",
          "La parole : celui qui commente sa main pendant le coup (« je ne sais pas trop quoi faire… ») essaie souvent de paraître faible avec une main forte. Mais ce n’est pas une règle : ne t’en sers que pour confirmer ce que la lecture de range te dit déjà."
        ]
      },
      {
        "ask": "Et mes propres signaux ?",
        "h": "Ne rien donner : ta routine de table",
        "p": [
          "Le plus simple pour ne rien montrer : faire toujours la même chose. Regarde tes cartes au même moment (quand c’est presque ton tour), compte jusqu’à trois avant chaque décision, même évidente, et mise toujours avec le même geste.",
          "Ne regarde pas tes jetons au flop quand tu as touché : beaucoup de joueurs le font sans s’en rendre compte, et les habitués le voient.",
          "Ne montre pas tes cartes « pour rigoler » après un coup : chaque main montrée apprend à la table comment tu joues. Si tu dois montrer (à l’abattage), montre, sans commentaire."
        ]
      },
      {
        "ask": "Comment je garde une trace des joueurs ?",
        "h": "Prendre des notes sur les joueurs du club",
        "p": [
          "Tu rejoues contre les mêmes personnes chaque semaine : c’est un énorme avantage, à condition de s’en souvenir. Après chaque tournoi, note deux ou trois choses dans Analyser › Adversaires.",
          "Ce qu’il faut noter : sa largeur de jeu (joue-t-il beaucoup de mains ?), son agressivité (relance-t-il ou paie-t-il ?), une habitude précise (« ouvre toujours petit avec ses grosses paires », « paie toujours la river »), et les mains montrées avec leur position.",
          "Ce qu’il ne faut pas noter : les impressions vagues (« bon joueur », « chanceux »). Une note utile se lit en une seconde à la table et change une décision."
        ]
      }
    ],
    "mistake": "Bluffer juste après avoir été pris en bluff au showdown : toute la table te paie.",
    "retain": [
      "L’image se dépense en bluffant, se reconstruit en jouant solide.",
      "Indices fiables : temps de décision et habitudes de mise.",
      "Une routine identique à chaque décision te rend illisible.",
      "Annonce ta relance avant de toucher tes jetons ; un jeton unique sans parole = call.",
      "Indice le plus fiable : le temps de décision. Ta défense : une routine identique."
    ],
    "quiz": [
      {
        "q": "Tu viens de montrer un bluff. Tes prochaines mises de valeur…",
        "o": [
          "seront moins payées",
          "seront plus payées",
          "ne changent rien",
          "sont interdites"
        ],
        "a": 1,
        "why": "On te croit bluffeur : on te paie."
      },
      {
        "q": "Indice le plus fiable au club ?",
        "o": [
          "Les mains qui tremblent",
          "Le temps de décision et les habitudes de mise",
          "Le regard",
          "La tenue"
        ],
        "a": 1,
        "why": "Plus difficile à simuler."
      },
      {
        "q": "Avec une image très serrée, tu…",
        "o": [
          "voles plus",
          "voles moins",
          "paies tout",
          "limpes"
        ],
        "a": 0,
        "why": "On se couche face à tes relances."
      },
      {
        "q": "Avec une image agressive (on te croit bluffeur), ta valeur se mise…",
        "o": [
          "petit",
          "plein pot",
          "jamais",
          "à tapis toujours"
        ],
        "a": 1,
        "why": "On te paiera plus : mise ta valeur fort et bluffe moins."
      },
      {
        "q": "Qu’est-ce qui pèse le plus dans ton image ?",
        "o": [
          "Tes vêtements",
          "Les mains que tu montres",
          "Ton nombre de jetons",
          "Ta place à table"
        ],
        "a": 1,
        "why": "Un bluff montré fait de toi un bluffeur pour plusieurs tours."
      },
      {
        "q": "Un indice physique seul…",
        "o": [
          "remplace la lecture de range",
          "confirme la lecture de range, sans la remplacer",
          "ne sert à rien",
          "est toujours fiable"
        ],
        "a": 1,
        "why": "Il confirme, il ne décide pas."
      },
      {
        "q": "Pour ne rien trahir toi-même, tu…",
        "o": [
          "changes de rythme",
          "gardes une routine identique à chaque décision",
          "commentes tes mains",
          "joues vite les mains faciles"
        ],
        "a": 1,
        "why": "Même temps, même façon de miser."
      },
      {
        "q": "Un changement de rythme d’un adversaire est un indice…",
        "o": [
          "fiable",
          "sans aucune valeur",
          "interdit",
          "toujours un bluff"
        ],
        "a": 0,
        "why": "Avec le temps de décision et les tailles habituelles."
      },
      {
        "q": "Tu poses un seul gros jeton sans rien dire, plus gros que la mise à payer. Ça compte comme…",
        "o": [
          "une relance",
          "un call",
          "un tapis",
          "rien"
        ],
        "a": 1,
        "why": "Sans parole, un jeton unique vaut un call. Annonce « relance »."
      },
      {
        "q": "Un joueur paie instantanément ta mise au flop. Le plus souvent, il a…",
        "o": [
          "un monstre",
          "une main moyenne ou un tirage",
          "rien",
          "la main max"
        ],
        "a": 1,
        "why": "Il avait décidé avant ta mise : ni assez fort pour relancer, ni assez faible pour jeter."
      },
      {
        "q": "Ta meilleure protection contre tes propres tells ?",
        "o": [
          "Porter des lunettes",
          "Une routine identique à chaque décision",
          "Parler beaucoup",
          "Jouer vite"
        ],
        "a": 1,
        "why": "Toujours le même rythme et le même geste : rien à lire."
      },
      {
        "q": "Une note utile sur un adversaire, c’est…",
        "o": [
          "« bon joueur »",
          "« ouvre petit avec ses grosses paires »",
          "« chanceux »",
          "« sympa »"
        ],
        "a": 1,
        "why": "Une habitude précise qui change une décision."
      }
    ]
  };

  L[47] = {
    "minutes": 12,
    "key": [
      "Le tilt est une perte de jugement causée par une émotion : on le reconnaît à ses signes avant qu’il coûte cher.",
      "Des outils simples, préparés à froid, l’arrêtent : pause, limite de perte, routine."
    ],
    "sections": [
      {
        "ask": "Quels sont les types de tilt ?",
        "h": "Les familles de tilt",
        "p": [
          "Le tilt d’injustice (après une mauvaise carte), le tilt de perte (vouloir se refaire), le tilt de revanche (contre un joueur précis), le tilt de fatigue, et même le tilt de victoire (se croire invincible après un gros gain)."
        ]
      },
      {
        "ask": "Comment le repérer ?",
        "h": "Les signes",
        "p": [
          "Tu joues plus vite, tu paies des mains que tu jetterais d’habitude, tu cherches à punir un joueur, tu sors de ta range. Note tes trois signes personnels : ce sont tes alarmes."
        ]
      },
      {
        "ask": "Que faire ?",
        "h": "Les outils",
        "p": [
          "Avant la session : une limite de perte (par exemple trois buy-ins) et une durée maximale. Pendant : une pause de cinq minutes dès qu’un signe apparaît, trois respirations lentes avant chaque grosse décision.",
          "Après : écris la main qui t’a énervé et analyse la décision, pas le résultat (chapitre 48). Ta range du livre est ton garde-fou : si tu t’en écartes sans raison, tu es en tilt."
        ]
      },
      {
        "ask": "Que faire juste après un coup perdu à 80 % ?",
        "h": "Juste après un « bad beat »",
        "p": [
          "Tu as payé un tapis avec A-A contre 7-7, le 7 tombe à la river. C’est le moment le plus dangereux du tournoi : pas le coup lui-même, mais les dix mains qui suivent.",
          "Première chose : dis-toi la phrase « j’ai pris la bonne décision ». Payer avec 80 % de chances, c’est gagner de l’argent sur la durée, même si cette fois tu as perdu.",
          "Deuxième chose : joue les trois tours suivants strictement à la range, sans exception. Pas de « coup de revanche », pas de call « pour voir ». Si tu as beaucoup perdu, ton tapis a changé : relis le chapitre de ton nouveau tapis (20, 21 ou 22).",
          "Troisième chose : si tu sens que tu as envie de « te refaire », lève-toi pendant une main ou deux. Au club, personne ne te le reprochera."
        ]
      },
      {
        "ask": "Tu as une routine pour un soir de tournoi ?",
        "h": "La routine d’un soir de tournoi au club",
        "p": [
          "Avant : regarde ta séance du jour (10 minutes) l’après-midi, pas juste avant. Arrive à l’heure, mange avant : la faim et la fatigue sont les deux premières causes de mauvaises décisions en fin de tournoi.",
          "Pendant : à chaque pause, fais le point en une phrase : « mon tapis est de … BB, je suis dans la zone … ». Bois de l’eau. Si tu as perdu un gros coup, dis-le-toi, puis passe à autre chose.",
          "Après : note dans l’appli un ou deux coups où tu as hésité (Analyser › Coups clés, ou Club › Mains du club). Ne refais pas le tournoi dans ta tête au lit : la revue se fait le lendemain, à froid."
        ]
      },
      {
        "ask": "Comment juger mon tournoi sans regarder le résultat ?",
        "h": "Juger la décision, pas le résultat",
        "p": [
          "Un tournoi se gagne avec beaucoup de chance, et se perd parfois en ayant bien joué. Si tu juges ta soirée à ta place, tu vas changer ce qui marche et garder ce qui ne marche pas.",
          "Juge plutôt trois choses : as-tu suivi ta range (le bilan par tournoi de l’appli te donne le pourcentage) ? As-tu fait tes tapis aux bons moments ? As-tu évité les calls « pour voir » ?",
          "Si tu réponds oui aux trois, c’était un bon tournoi, quelle que soit ta place."
        ]
      }
    ],
    "mistake": "Continuer à jouer « pour se refaire » après une mauvaise carte : c’est exactement le moment où les décisions sont les pires.",
    "retain": [
      "Injustice, perte, revanche, fatigue, victoire : cinq familles de tilt.",
      "Connais tes trois signes personnels.",
      "Limite de perte, pauses et routine, décidées à froid.",
      "Après un bad beat : « j’ai pris la bonne décision », puis trois tours strictement à la range.",
      "Juge ta soirée à tes décisions (range suivie, tapis au bon moment), pas à ta place."
    ],
    "quiz": [
      {
        "q": "Vouloir se refaire après une perte, c’est…",
        "o": [
          "de la stratégie",
          "un tilt de perte",
          "normal et sans risque",
          "une bonne idée"
        ],
        "a": 1,
        "why": "C’est l’un des tilts les plus coûteux."
      },
      {
        "q": "Premier réflexe quand un signe de tilt apparaît ?",
        "o": [
          "Jouer plus vite",
          "Faire une pause",
          "Monter de niveau",
          "Payer plus"
        ],
        "a": 1,
        "why": "La pause casse l’enchaînement émotionnel."
      },
      {
        "q": "Quand fixer sa limite de perte ?",
        "o": [
          "Après avoir perdu",
          "Avant la session, à froid",
          "Jamais",
          "Au milieu de la session"
        ],
        "a": 1,
        "why": "À froid, le jugement est intact."
      },
      {
        "q": "Se croire invincible après un gros gain, c’est…",
        "o": [
          "de la confiance",
          "un tilt de victoire",
          "normal",
          "un bon signe"
        ],
        "a": 1,
        "why": "Le tilt de victoire existe aussi."
      },
      {
        "q": "Lequel est un signe de tilt ?",
        "o": [
          "Jouer plus vite et sortir de ta range",
          "Faire des pauses",
          "Suivre ton plan",
          "Revoir tes mains"
        ],
        "a": 0,
        "why": "Note tes trois signes personnels : ce sont tes alarmes."
      },
      {
        "q": "Avant chaque grosse décision, l’outil conseillé…",
        "o": [
          "trois respirations lentes",
          "un café",
          "décider vite",
          "regarder ton téléphone"
        ],
        "a": 0,
        "why": "Un outil simple préparé à froid."
      },
      {
        "q": "Après la session, la main qui t’a énervé…",
        "o": [
          "s’oublie",
          "s’écrit et s’analyse sur la décision, pas le résultat",
          "se rejoue tout de suite",
          "se raconte à la table"
        ],
        "a": 1,
        "why": "C’est la revue du chapitre 48."
      },
      {
        "q": "Ton garde-fou contre le tilt pendant la partie ?",
        "o": [
          "Ta range",
          "La chance",
          "Tes adversaires",
          "Ton nombre de jetons"
        ],
        "a": 0,
        "why": "Si tu t’en écartes sans raison, tu es en tilt."
      },
      {
        "q": "Juste après un bad beat, la règle est…",
        "o": [
          "jouer plus de mains pour se refaire",
          "jouer les tours suivants strictement à la range",
          "partir",
          "bluffer le joueur qui t’a battu"
        ],
        "a": 1,
        "why": "Les mains qui suivent un bad beat sont les plus dangereuses."
      },
      {
        "q": "Comment juger ton tournoi ?",
        "o": [
          "À ta place",
          "À ta chance",
          "Au suivi de ta range et à la qualité de tes décisions",
          "Aux points"
        ],
        "a": 2,
        "why": "Le résultat d’un tournoi dépend beaucoup de la chance."
      }
    ]
  };

  L[49] = {
    minutes: 10, links: [{ href: '#mainsclub', label: 'Club › Mains du club' }],
    key: ['Une main se relit en quatre temps : préflop, flop, turn, river, en se demandant à chaque fois quelle est la range de chacun.', 'Voici cinq mains typiques de tournoi, du préflop à la river.'],
    sections: [
      { ask: 'Et les mains de notre club ?', h: 'Les mains du club, commentées par Lionel', p: ['Les mains de ce chapitre sont des exemples. Les vraies mains du club sont dans Club › Mains du club : un coup joué un mercredi ou au deep, la question à se poser, et le commentaire de Lionel.', 'Tu réponds d’abord, puis tu lis le commentaire. Ajoute toi aussi les coups qui t’ont fait hésiter : elles sont partagées avec la synchronisation du championnat.'] },
      { ask: 'Première main ?', h: 'Main 1 : AQo en UTG', p: ['100 BB, tu es UTG avec A♠ Q♦. Tu ouvres à 2 BB (la main est dans toutes les ranges). Le bouton paie. Flop Q♣ 8♥ 3♦ : top paire bon kicker sur board sec, c-bet d’un tiers du pot, il paie.', 'Turn 2♠ : carte blanche, tu mises encore deux tiers pour la valeur. River 9♣ : un récréatif paie souvent avec une dame plus faible ou un 8 : mise la moitié du pot. Leçon : la main qu’on a peur d’ouvrir est une machine à valeur.'] },
      { ask: 'Deuxième main ?', h: 'Main 2 : défense de grosse blinde', p: ['Le bouton ouvre à 2 BB, tu as K♥ 9♦ en grosse blinde. Il te faut 22 % d’équité : tu paies. Flop 9♠ 6♥ 2♣ : top paire, tu checkes, il mise un tiers, tu paies.', 'Turn A♦ : mauvaise carte pour toi, elle améliore sa range. Il mise deux tiers : contre un régulier, tu te couches souvent ; contre un maniac, tu paies. Leçon : la turn change la hiérarchie.'] },
      { ask: 'Troisième main ?', h: 'Main 3 : 12 BB au CO', p: ['Blindes 500/1 000, ante 1 000, tu as 12 BB au CO avec K♠ T♠. Les tables donnent un tapis : tu pousses. Le bouton paie avec A♥ J♣ : tu as environ 41 %, tu perds parfois, mais la décision est rentable car tout le monde se couche souvent.', 'Leçon : à 12 BB, on juge la décision sur l’ensemble des réponses adverses, pas sur cette main.'] },
      { ask: 'Quatrième main ?', h: 'Main 4 : la bulle', p: ['Quatre joueurs, trois payés (50/30/20 €), tapis de 40, 14, 9 et 21 BB. Tu as 21 BB en grosse blinde, la SB pousse 9 BB. Tu as J♦ 7♣, environ 45 % contre sa range de tapis, pour 42 % requis : en jetons, la paye est rentable. Avec l’ICM, se coucher vaut 25,51 € et payer 25,10 € : fold.', 'Leçon : à la bulle avec un tapis moyen, on paie moins (chapitre 38).'] },
      { ask: 'Cinquième main ?', h: 'Main 5 : value bet contre une station', p: ['Club, tu ouvres à 2 BB au bouton avec J♥ J♣, une calling station paie en grosse blinde. Flop T♦ 7♠ 3♣ : mise deux tiers. Turn 4♥ : mise deux tiers. River 2♦ : mise encore deux tiers.', 'Elle paie trois rues avec 9-8 ou une paire de 7 : tu prends le maximum. Leçon : contre une station, la valeur se prend en grosses mises sur trois rues.'] }
    ],
    mistake: 'Juger une main sur son résultat (« j’ai perdu, donc c’était mauvais ») au lieu de la décision prise avec l’information disponible.',
    retain: ['Relis en quatre temps : préflop, flop, turn, river.', 'À chaque rue : quelle range pour lui, quelle range pour moi ?', 'On juge la décision, pas le résultat.'],
    quiz: [
      { q: 'Main 1 : pourquoi miser la river 9♣ avec AQ sur Q-8-3-2 ?', o: ['Pour bluffer', 'Pour la valeur contre les dames plus faibles et les 8', 'Pour protéger', 'Par réflexe'], a: 1, why: 'Il paie souvent avec moins bien.' },
      { q: 'Main 3 : tu perds le tapis avec KTs contre AJo (41 %). La décision était…', o: ['mauvaise', 'rentable malgré le résultat', 'interdite', 'indifférente'], a: 1, why: 'On juge l’ensemble des réponses adverses.' },
      { q: 'Main 4 : en jetons tu paierais, en ICM tu te couches. Pourquoi ?', o: ['La main est mauvaise', 'Perdre te coûte plus que gagner ne rapporte à la bulle', 'Les blindes sont trop petites', 'Par prudence sans raison'], a: 1, why: 'C’est l’effet de bulle.' },
      { q: 'Main 2 : K9 en grosse blinde, la turn amène un as. Pourquoi c’est mauvais ?', o: ['L’as améliore la range du bouton', 'L’as t’aide', 'Rien ne change', 'Le pot grossit'], a: 0, why: 'La turn change la hiérarchie.' },
      { q: 'Main 3 : à 12 BB, on juge la décision…', o: ['sur cette main seulement', 'sur l’ensemble des réponses adverses', 'sur le résultat', 'au hasard'], a: 1, why: 'Le tapis est rentable car tout le monde se couche souvent.' },
      { q: 'Main 5 : contre une calling station, la valeur se prend…', o: ['en petites mises', 'en grosses mises sur trois rues', 'en checkant', 'en bluffant'], a: 1, why: 'Elle paie avec 9-8 ou une paire de 7.' },
      { q: 'Une main se relit en combien de temps ?', o: ['Un seul : le résultat', 'Quatre : préflop, flop, turn, river', 'Deux', 'Aucun'], a: 1, why: 'À chaque fois : quelle est la range de chacun ?' },
      { q: 'Où trouver les vraies mains du club commentées par Lionel ?', o: ['Club › Mains du club', 'Réglages', 'Le chrono', 'Nulle part'], a: 0, why: 'Elles sont partagées avec la synchronisation du championnat.' }
    ]
  };

  L[50] = {
    "minutes": 12,
    "key": [
      "On progresse par répétition courte et régulière, pas par de longues séances rares.",
      "Ordre de priorité : le préflop d’abord, puis le tapis ou fold, puis le jeu après le flop, puis l’ICM."
    ],
    "sections": [
      {
        "ask": "Quelle routine ?",
        "h": "La routine de la semaine",
        "p": [
          "Chaque jour : la Séance du jour, 10 minutes. Deux fois par semaine : une leçon et son quiz, ou un podcast. Après chaque tournoi ou soirée au club : la revue de deux ou trois mains (chapitre 48).",
          "Une fois par semaine : un Sit & Go ou un tournoi « Moments clés » dans l’appli, sans coach, pour mesurer tes progrès."
        ]
      },
      {
        "ask": "Par où commencer ?",
        "h": "L’ordre de priorité",
        "p": [
          "1. Les ranges d’ouverture et de défense (chapitres 5 et 7) : ce sont les décisions les plus fréquentes. 2. Le tapis ou fold (chapitres 36 et 37) : décisif en tournoi. 3. Le flop et la turn (chapitres 21 et 25). 4. L’ICM et la bulle (chapitre 38).",
          "Le test de profil, refait chaque mois, montre où tu en es."
        ]
      },
      {
        "ask": "Pourquoi la répétition marche ?",
        "h": "Pourquoi ça marche",
        "p": [
          "Une décision répétée cent fois devient automatique : à la table, tu n’y penses plus et tu gardes ton attention pour les coups difficiles. Les mains ratées reviennent après 1, 3, 7 et 21 jours : c’est la répétition espacée.",
          "Le meilleur indicateur : le nombre de consultations de « Ma range » pendant tes parties. Quand il tombe à zéro, la range est acquise."
        ]
      },
      {
        "ask": "Dans quel ordre je lis le cours ?",
        "h": "L’ordre de lecture conseillé",
        "p": [
          "Le cours suit un ordre précis : la liste des leçons le montre étape par étape, de 1 à 50. Les chapitres marqués « Pour aller plus loin » approfondissent le chapitre de base juste au-dessus : lis-les après l’avoir acquis, pas avant.",
          "Premier mois (les fondations) : les chapitres 1 à 7, puis le chapitre 40 pour les tournois du club. Objectif : ouvrir et défendre sans regarder Ma range.",
          "Deuxième mois (le tapis court) : chapitres 33 à 37 et 50. Ce sont les décisions qui comptent le plus dans les tournois du club, où l’on passe vite sous 30 BB.",
          "Troisième mois (après le flop) : chapitres 16 à 21, puis 15 et 16. Ajoute les exercices « Quelle taille au flop ? » et « Face à une mise ».",
          "Ensuite : la bulle et l’ICM (23, 48), puis les approfondissements dans l’ordre de la liste, et l’adversaire (26 à 28)."
        ]
      },
      {
        "ask": "Comment je sais qu’un chapitre est acquis ?",
        "h": "Quand passer au chapitre suivant",
        "p": [
          "Un chapitre est acquis quand trois choses sont vraies : le quiz est réussi à 80 % ou plus, l’exercice qui l’entraîne est réussi sans consulter Ma range, et tu sais expliquer l’idée clé à quelqu’un d’autre en une phrase.",
          "S’il manque l’une des trois, reste sur le chapitre une semaine de plus : la séance du jour te ressert les mains ratées."
        ]
      }
    ],
    "mistake": "Faire trois heures de théorie un dimanche puis plus rien de la semaine : la mémoire retient mieux dix minutes par jour.",
    "retain": [
      "Dix minutes par jour valent mieux qu’une longue séance rare.",
      "Priorités : préflop, tapis ou fold, flop et turn, ICM.",
      "Quand tu ne consultes plus ta range, elle est acquise."
    ],
    "quiz": [
      {
        "q": "Quelle fréquence pour la Séance du jour ?",
        "o": [
          "Une fois par mois",
          "Chaque jour, 10 minutes",
          "Une fois par an",
          "Avant les gros tournois seulement"
        ],
        "a": 1,
        "why": "La répétition courte et régulière."
      },
      {
        "q": "Première priorité de travail ?",
        "o": [
          "L’ICM",
          "Les ranges d’ouverture et de défense",
          "Les bluffs à la river",
          "Le heads-up"
        ],
        "a": 1,
        "why": "Ce sont les décisions les plus fréquentes."
      },
      {
        "q": "Une main ratée revient après…",
        "o": [
          "1, 3, 7 et 21 jours",
          "jamais",
          "un an",
          "chaque minute"
        ],
        "a": 0,
        "why": "C’est la répétition espacée."
      },
      {
        "q": "Deuxième priorité de travail ?",
        "o": [
          "Le tapis ou fold",
          "L’ICM",
          "La river",
          "Le mental"
        ],
        "a": 0,
        "why": "Décisif en tournoi, juste après les ranges."
      },
      {
        "q": "Tous les combien refaire le test de profil ?",
        "o": [
          "Chaque jour",
          "Chaque mois",
          "Jamais",
          "Chaque année"
        ],
        "a": 1,
        "why": "Il montre où tu en es."
      },
      {
        "q": "Meilleur indicateur qu’une range est acquise ?",
        "o": [
          "Tes gains",
          "Tu ne consultes plus « Ma range » pendant tes parties",
          "Le nombre de quiz",
          "La chance"
        ],
        "a": 1,
        "why": "Quand il tombe à zéro, la range est acquise."
      },
      {
        "q": "On progresse par…",
        "o": [
          "de longues séances rares",
          "une répétition courte et régulière",
          "le seul jeu en tournoi",
          "la lecture d’un livre une fois"
        ],
        "a": 1,
        "why": "Une décision répétée cent fois devient automatique."
      },
      {
        "q": "Une fois par semaine, l’appli conseille…",
        "o": [
          "un Sit & Go ou un tournoi « Moments clés », sans coach",
          "rien",
          "10 heures de jeu",
          "de tout recommencer"
        ],
        "a": 0,
        "why": "Pour mesurer tes progrès."
      },
      {
        "q": "Un chapitre « Pour aller plus loin » se lit…",
        "o": [
          "avant le chapitre de base",
          "après avoir acquis le chapitre de base",
          "jamais",
          "au hasard"
        ],
        "a": 1,
        "why": "Il approfondit le chapitre de base : d’abord la base."
      },
      {
        "q": "Pourquoi travailler le tapis court tôt dans le parcours ?",
        "o": [
          "C’est plus facile",
          "Dans les tournois du club, on passe vite sous 30 BB",
          "C’est obligatoire",
          "Pour le solveur"
        ],
        "a": 1,
        "why": "Ce sont les décisions qui comptent le plus au club."
      }
    ]
  };

  L[5] = {
    v2: true, plan: true, minutes: 14, range: { type: 'open', pos: 'BTN', bb: 100 },
    key: ['Avant d’ouvrir, deux choses décident : <b>ta place</b> à la table et <b>la taille de ton tapis</b>.', 'Une seule grille suffit : la couleur de la case dit quoi faire si on te relance, la ligne de ta place dit jusqu’où ouvrir.'],
    sections: [
      { ask: 'Pourquoi ouvrir moins de mains au MP qu’au bouton ?', h: 'Pourquoi ouvrir moins de mains au MP qu’au bouton ?',
        lead: 'Plus il reste de joueurs à parler derrière toi, plus l’un d’eux risque d’avoir une grosse main.',
        p: ['À une table de 6, le MP (le premier à parler) a cinq joueurs derrière lui. Au bouton, il n’en reste que deux : les blindes. Et après le flop, le bouton parle en dernier à chaque tour : il voit ce que font les autres avant de décider.'],
        fig: [{ t: 'bars', title: 'Au moins un joueur derrière toi a QQ, KK, AA ou AK', max: 15, rows: [{ l: 'MP', s: '5 joueurs derrière', v: 12 }, { l: 'HJ', s: '4 joueurs derrière', v: 10 }, { l: 'CO', s: '3 joueurs derrière', v: 7.5 }, { l: 'Bouton', s: '2 joueurs derrière', v: 5 }], cap: 'Une main très forte sort environ une fois sur 40 par joueur : plus il y a de joueurs derrière toi, plus le risque grimpe.' }],
        retain: 'Une range d’ouverture, c’est l’ensemble des mains que tu ouvres à une place donnée. Plus tu es loin du bouton, plus elle se resserre.' },
      { ask: 'À quoi ressemble la range du club ?', h: 'La range du club en un coup d’œil',
        lead: 'C’est la range de Lionel, celle de ton profil. Une seule grille pour toutes les places, à 40 BB et plus.',
        p: [],
        fig: [{ t: 'img', src: 'img/fig-ouvertures-club.svg', alt: 'Grille de la range du club avec une ligne par place : MP, HJ, CO, bouton' },
          { t: 'chips', light: 1, items: [{ c: '#111111', line: 1, t: 'MP, le 1er à parler (« UTG » à 6)', v: '22,5 %' }, { c: '#ff6d00', line: 1, t: 'Hijack (HJ)', v: '28,2 %' }, { c: '#d500f9', line: 1, t: 'Cut-off (CO)', v: '35,1 %' }, { c: '#00897b', line: 1, t: 'Bouton et petite blinde', v: '43,3 %' }] }],
        after: ['<b>Comment lire la grille.</b> Repère la ligne de ta place : tu ouvres toutes les mains situées du côté des paires. À chaque place qui se rapproche du bouton, la ligne s’écarte d’un cran : un kicker plus petit sur chaque ligne, quelques connecteurs en plus.', 'Toutes les paires, de AA à 22, s’ouvrent dès le MP. Les <b>assorties</b> (s) sont au-dessus de la diagonale des paires, les <b>dépareillées</b> (o) en dessous.', 'C’est une range de table à 6. Sur une table à 9 ou 10, UTG, UTG+1 et MP jouent tous la ligne noire.'],
        retain: 'Ta place te donne ta ligne. Tout ce qui est du côté des paires, tu l’ouvres.' },
      { ask: 'Et si on me relance après mon ouverture ?', h: 'On te relance : rouge, vert ou bleu ?',
        lead: 'Tu décides avant d’ouvrir ce que tu feras si quelqu’un te sur-relance (3-bet). La couleur de la case te le dit.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: '4-bet ou tapis', t: 'Rouge', tag: '3,8 % des mains', p: 'AA, KK, QQ, JJ, 1010, AKs, AQs, AKo. Tu sur-relances encore, ou tu fais tapis si ton tapis est court.' },
          { c: 'vert', k: 'Payer', t: 'Vert', tag: '3,8 % des mains', p: '99, AJs, A10s, KQs, KJs, K10s, QJs, Q10s, J10s, AQo. Tu paies et tu joues le flop.' },
          { c: 'bleu', k: 'Se coucher', t: 'Bleu', tag: 'tout le reste', p: 'Toutes les autres mains ouvertes. Tu les as ouvertes pour prendre les blindes, pas pour jouer un gros pot.' }] }],
        warn: 'Payer une sur-relance avec une main bleue « parce qu’on a déjà mis 2 BB ». Ces 2 BB sont perdus : la seule question est de savoir si ta main gagne assez souvent contre sa range de 3-bet. Avec une main bleue, non.' },
      { ask: 'Quelles mains s’ouvrent partout ?', h: 'Les mains qu’on ne jette jamais',
        lead: 'Certaines mains s’ouvrent à toutes les places, même au MP.',
        fig: [{ t: 'cards', items: [{ c: 'or', k: 'Paires', t: 'De AA à 22', p: 'Toutes les paires, dès le MP.' }, { c: 'or', k: 'As assortis', t: 'De AKs à A2s', p: 'Tous les As assortis, dès le MP.' }, { c: 'or', k: 'Dépareillées', t: 'AK à A9, KQ à K10, QJ', p: 'Le haut des dépareillées.' }] }],
        p: ['As-Dame dépareillé en UTG ? Tu l’ouvres, dans tous les profils. Se coucher par peur d’une relance, c’est jeter une main qui bat largement les joueurs qui paient derrière.'] },
      { ask: 'Combien je relance ?', h: 'Combien ouvrir ?',
        lead: 'Au club, on ouvre à 2 BB : deux fois la grosse blinde.',
        fig: [{ t: 'cards', items: [{ c: 'or', k: 'Au club', t: '2 BB', p: 'Blindes 100/200 : tu ouvres à 400. Ça coûte peu, et c’est aussi le standard en ligne avec antes.' }, { c: 'orange', k: 'Petite blinde', t: '3 BB', p: 'Tu joueras hors de position contre la grosse blinde : un peu plus gros.' }, { c: 'gris', k: 'Dans les livres', t: '2,2 à 2,5 BB', p: 'Tu peux choisir ta taille dans les réglages de l’appli.' }] }],
        after: ['Conséquence : face à des ouvertures à 2 BB, la grosse blinde paie moins cher et défend plus large (chapitre 7).'] },
      { ask: 'Et quand mon tapis baisse ?', h: 'Ton tapis change tout',
        lead: 'Compte tes blindes avant chaque main : la profondeur change ce que tu fais.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: '40 BB et plus', t: 'Tapis profond', tag: 'Ouvrir 2 BB', p: 'La grille du club, telle quelle.' },
          { c: 'or', k: '20 à 40 BB', t: 'Tapis moyen', tag: 'Ouvrir 2 BB', p: 'Chaque place joue la ligne de la place d’avant : le CO joue la ligne du HJ, le bouton celle du CO. Le MP descend à 17,6 %.' },
          { c: 'orange', k: '12 à 20 BB', t: 'Tapis court', tag: 'Ouvrir ou tapis', p: 'Ouvrir petit avec les mains qui supportent une relance, tapis directement avec les autres (chapitre 36).' },
          { c: 'cyan', k: '11 BB et moins', t: 'Tapis ou rien', tag: 'Tapis', p: 'On ne relance plus à 2 BB : on fait tapis, ou on se couche.' }] },
          { t: 'grid', title: 'Tapis au bouton à 10 BB · range de Lionel', hands: '22+,A2s+,K2s+,Q4s+,J7s+,T7s+,97s+,87s,76s,65s,A2o+,K8o+,Q9o+,J9o+,T9o', c: 'cyan', cap: 'Personne n’a ouvert avant toi. En théorie, on passe en tapis ou rien dès 11 BB : cette range s’applique donc à 11 BB et moins. Toutes les paires, tous les As, tous les Rois assortis.' }],
        warn: 'À 10 BB, ouvrir à 2 BB puis se coucher sur une relance : tu perds 20 % de ton tapis sans voir le flop. À cette profondeur, le tapis fait coucher les adversaires et te donne toute ton équité si tu es payé.' },
      { ask: 'Comment je décide à la table ?', h: 'Avant d’ouvrir : les quatre réflexes',
        lead: 'Quatre questions, toujours dans le même ordre.',
        fig: [{ t: 'steps', items: ['Où suis-je ?', 'Combien de blindes ?', 'Ma main est-elle dans ma ligne ?', 'Ouvrir, tapis ou se coucher ?'] },
          { t: 'ex', rows: [
            { sit: 'MP · 40 BB · personne n’a ouvert', hand: 'A5s', steps: ['MP : 5 joueurs derrière, ligne noire', '40 BB : tapis profond', 'Tous les As assortis sont dans la ligne noire', 'Case bleue : si on te relance, tu te couches'], ans: 'Ouvrir 2 BB', c: 'vert' },
            { sit: 'MP · 40 BB · personne n’a ouvert', hand: 'K7s', steps: ['MP : ligne noire', '40 BB : tapis profond', 'La ligne noire s’arrête à K8s'], ans: 'Se coucher', c: 'gris' },
            { sit: 'CO · 30 BB · personne n’a ouvert', hand: '76s', steps: ['CO : 3 joueurs derrière', '30 BB : tapis moyen, tu joues la ligne d’avant (HJ, orange)', '76s est dans la ligne orange'], ans: 'Ouvrir 2 BB', c: 'vert' },
            { sit: 'Bouton · 10 BB · personne n’a ouvert', hand: 'K8o', steps: ['Bouton : 2 joueurs derrière', '10 BB : tapis ou rien', 'K8o est dans la range de tapis de Lionel'], ans: 'Tapis', c: 'cyan' }] }] },
      { ask: 'Et les autres profils de l’appli ?', h: 'Pour aller plus loin : les autres profils',
        lead: 'Ta range de travail est celle du club. Les autres profils servent de comparaison.',
        fig: [{ t: 'bars', title: 'Mains ouvertes au bouton, selon le profil', max: 60, rows: [{ l: 'Très serré', s: 'MP 8,7 %', v: 29.7, c: 'gris' }, { l: 'Club (Lionel)', s: 'MP 22,5 %', v: 43.3, c: 'or' }, { l: 'TAG', s: 'MP 12,7 %', v: 46.6, c: 'bleu' }, { l: 'Équilibré', s: 'MP 15 %', v: 55, c: 'bleu' }, { l: 'Large-agressif', s: 'MP 17 %', v: 56, c: 'orange' }] }],
        after: ['Les écarts sont faibles en début de table et grands au bouton : c’est là que se joue le style. Pour défendre ta grosse blinde, sur-relancer ou squeezer, le profil du club reprend pour l’instant les repères TAG : c’est pour cela que plusieurs chapitres les citent.'] }
    ],
    mistake: 'Ouvrir la même range au MP et au bouton, payer une sur-relance avec une main bleue, ou ouvrir à 2 BB avec 10 BB au lieu de faire tapis.',
    retain: ['Ta place te donne ta ligne : MP 22,5 %, HJ 28,2 %, CO 35,1 %, bouton et petite blinde 43,3 %.', 'Toutes les paires et tous les As assortis s’ouvrent dès le MP.', 'Si on te relance : rouge 4-bet ou tapis, vert payer, bleu se coucher.', 'Taille : 2 BB au club, 3 BB depuis la petite blinde.', 'De 20 à 40 BB, la ligne de la place d’avant ; à 11 BB et moins, tapis ou rien.'],
    quiz: [
      { q: 'Range du club, 40 BB et plus : part de mains ouvertes au bouton ?', o: ['15 %', '30 %', '43 %', '70 %'], a: 2, why: 'Environ 43 % : MP 22,5 %, hijack 28,2 %, cut-off 35,1 %, bouton et petite blinde 43,3 %.' },
      { q: 'Au MP, à 40 BB, tu as 33. Que fais-tu ?', o: ['Je me couche', 'J’ouvre à 2 BB', 'Je limpe', 'Je fais tapis'], a: 1, why: 'Toutes les paires s’ouvrent dès le MP : elles sont toutes du bon côté des quatre lignes.' },
      { q: 'Tu as AQo en UTG : tu parles en premier. Que fait le profil le plus serré ?', o: ['Il se couche', 'Il limpe', 'Il ouvre (première relance)', 'Il fait tapis'], a: 2, why: 'AQo s’ouvre en UTG dans tous les profils, même le plus serré.' },
      { q: 'Blindes 200/400, ouverture habituelle au club ?', o: ['400', '800', '1 000', '1 200'], a: 1, why: 'Au club, on ouvre à 2 BB : 800.' },
      { q: 'Taille d’ouverture depuis la petite blinde ?', o: ['2 BB', '2,2 BB', '2,5 BB', '3 BB'], a: 3, why: 'Hors de position, on relance un peu plus gros.' },
      { q: 'Tu ouvres 99 et on te relance (3-bet). Couleur de la case ?', o: ['Rouge : 4-bet ou tapis', 'Vert : tu paies', 'Bleu : tu te couches', 'Gris : tu ne l’ouvres pas'], a: 1, why: '99 est en vert : tu paies la sur-relance.' },
      { q: 'Tu ouvres A5s au MP et on te relance. Que fais-tu ?', o: ['4-bet', 'Je paie', 'Je me couche', 'Tapis'], a: 2, why: 'A5s est bleu : tu l’as ouvert pour prendre les blindes. Face à une relance, tu te couches.' },
      { q: 'Tapis de 30 BB : quelle ligne joue le cut-off ?', o: ['Celle du MP', 'Celle du HJ', 'La sienne', 'Celle du bouton'], a: 1, why: 'Entre 20 et 40 BB, chaque place joue la ligne de la place d’avant : le CO joue la ligne du HJ (28,2 %).' },
      { q: 'Bouton, 10 BB, personne n’a ouvert, tu as K8o. La range de Lionel dit…', o: ['Ouvrir à 2 BB', 'Tapis', 'Se coucher', 'Limper'], a: 1, why: 'À 11 BB et moins, c’est tapis ou rien. K8o est dans la range de tapis au bouton (39,7 % des mains).' },
      { q: 'À partir de combien de blindes passe-t-on en tapis ou rien au bouton ?', o: ['20 BB', '15 BB', '11 BB', '5 BB'], a: 2, why: 'En théorie dès 11 BB : la range de Lionel à 10 BB s’applique à 11 BB et moins.' }
    ]
  };

  L[7] = {
    v2: true, plan: true, minutes: 13, range: { type: 'def', pos: 'BB', opener: 'BTN', bb: 100 },
    key: ['En grosse blinde, tu as <b>déjà payé 1 BB</b> : la cote te permet de défendre large, surtout contre les ouvertures de fin de table.', 'On défend surtout en <b>payant</b>, et on sur-relance avec la valeur et quelques bluffs qui bloquent les as. Au club, pour l’instant, on ne défend qu’à <b>40 BB et plus</b>.'],
    sections: [
      { ask: 'Pourquoi défendre la grosse blinde aussi large ?', h: 'Pourquoi la grosse blinde défend si large ?',
        lead: 'Tu as déjà mis 1 BB : il ne te reste qu’un petit prix à payer pour voir le flop.',
        fig: [{ t: 'bars', title: 'Le pot après ton call, ouverture à 2 BB, sans ante', unit: ' BB', max: 5, rows: [{ l: 'Ouvreur', v: 2, c: 'or' }, { l: 'Petite blinde', v: 0.5, c: 'gris' }, { l: 'Ta blinde', v: 1, c: 'gris' }, { l: 'Ton call', v: 1, c: 'vert' }, { l: 'Pot total', v: 4.5, c: 'or' }] }],
        p: ['<b>Le calcul.</b> Tu paies 1 BB pour un pot final de 4,5 BB : il te faut 1 ÷ 4,5 = <b>22 %</b> d’équité (de chances de gagner en moyenne) pour que le call soit rentable.', 'La formule générale, si l’ouverture vaut X BB : (X – 1) ÷ (2X + 0,5).'] },
      { ask: 'Et quand l’ouverture est plus grosse ?', h: 'Petite ouverture, grosse défense',
        lead: 'Plus l’ouverture est petite, moins il te faut d’équité, et plus tu défends de mains.',
        fig: [{ t: 'bars', title: 'Équité nécessaire pour payer en grosse blinde', max: 35, rows: [{ l: '2 BB', s: 'avec ante', v: 18, c: 'vert' }, { l: '2 BB', s: 'sans ante', v: 22, c: 'vert' }, { l: '2,5 BB', s: 'sans ante', v: 27, c: 'or' }, { l: '3 BB', s: 'sans ante', v: 31, c: 'orange' }] }],
        p: ['Avec l’ante de grosse blinde, il y a 1 BB de plus au milieu : face à 2 BB, tu paies 1 pour un pot de 5,5. Il ne te faut plus que <b>18 %</b>.', 'Concrètement, contre une petite ouverture du bouton, presque toute main assortie et toute main avec un as ou deux figures se défend. Les vraies poubelles : les petites dépareillées sans lien (7-2, 8-3, 9-4, 6-2).'],
        retain: 'Contre les ouvertures à 2 BB du club, défends un peu plus large que les repères calculés pour 2,5 BB.' },
      { ask: 'Contre quelle position défendre le plus ?', h: 'Contre qui défendre le plus ?',
        lead: 'Ta défense suit la range de l’ouvreur : plus il ouvre large, plus tu défends large.',
        fig: [{ t: 'bars', title: 'Mains défendues en grosse blinde (repères TAG)', max: 60, rows: [{ l: 'Contre le MP', s: 'ou UTG à 9', v: 21, c: 'rouge' }, { l: 'Contre le HJ', v: 23, c: 'orange' }, { l: 'Contre le CO', v: 29, c: 'or' }, { l: 'Contre la SB', v: 33, c: 'or' }, { l: 'Contre le bouton', v: 51, c: 'vert' }] }],
        p: ['Au club, la défense se pense comme l’ouverture, pour une table à 6 : UTG, UTG+1 et MP ouvrent la même range, donc tu défends contre eux de la même façon. Le bouton ouvre près de la moitié de ses mains : sa range est faible, ta défense s’élargit.', 'Contre le premier à parler, reste serré malgré la cote : sa range est forte et tu joueras hors de position, souvent dominé.'] },
      { ask: 'Avec quoi sur-relancer ?', h: 'Sur-relancer depuis la grosse blinde',
        lead: 'Deux familles : la valeur, et quelques bluffs qui bloquent les as.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Valeur', t: 'Grosses paires, AK, AQ', p: 'Et AJs contre le bouton. Tu veux être payé par moins bien.' },
          { c: 'orange', k: 'Bluff', t: 'A5s à A2s', p: 'L’as bloque ses AA, AK, AQ. Payé, tu as encore des couleurs et des quintes.' },
          { c: 'or', k: 'Taille', t: '4 fois l’ouverture', p: 'Hors de position, on relance plus gros : contre 2,5 BB, 10 à 11 BB ; contre 2 BB, 8 à 9 BB.' }] }] },
      { ask: 'Est-ce que je défends pareil contre tout le monde ?', h: 'Adapter la défense à l’ouvreur',
        lead: 'La position de l’ouvreur donne une première idée de sa range ; son profil la corrige.',
        fig: [{ t: 'cards', items: [
          { c: 'bleu', k: 'Contre un joueur serré', t: 'Défends moins', p: 'Ses mains sont fortes : jette tes mains dominées (petits as et rois dépareillés, figures faibles), arrête les 3-bets de bluff. Paie même JJ ou AK contre son ouverture de début de table.' },
          { c: 'vert', k: 'Contre un joueur large', t: 'Défends plus', p: 'Environ un cinquième de mains en plus, et 3-bet plus souvent pour la valeur : il paie avec moins bien.' },
          { c: 'rouge', k: 'Contre un maniaque', t: '3-bet la valeur, jamais de bluff', p: 'Sur-relance toutes tes bonnes mains (AT, KJ, paires moyennes). Ne bluffe pas : il ne se couche pas.' }] }],
        p: ['Dans l’appli : Ma range › « Défendre ma BB ». Tu choisis qui ouvre, son profil et la taille de sa relance ; ta range s’adapte et l’appli compte les mains ajoutées ou jetées.'] },
      { ask: 'Et quand mon tapis est court ?', h: 'Sous 40 BB : la règle du club',
        lead: 'Pour l’instant, au club, les blindes ne se défendent qu’à 40 BB et plus.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: '40 BB et plus', t: 'Défense normale', p: 'Payer ou sur-relancer, comme dans ce chapitre.' },
          { c: 'rouge', k: 'Sous 40 BB', t: 'Tapis ou rien', p: 'On ne paie pas une relance depuis les blindes, on ne fait pas de petit 3-bet : tapis avec les grosses mains (et le resteal contre un voleur, chapitres 12 et 36), on jette le reste.' }] }],
        p: ['Payer le tapis d’un adversaire reste possible : c’est l’onglet « Payer un tapis » de Ma range. Ma range et les exercices ne montrent la défense des blindes qu’à 40 BB et plus.'] },
      { ask: 'Et la petite blinde ?', h: 'Et la petite blinde ?',
        lead: 'Face à une ouverture, la petite blinde préfère sur-relancer ou se coucher : elle jouera hors de position contre deux joueurs.',
        p: ['Tu as moins payé qu’en grosse blinde, et la grosse blinde peut encore relancer derrière toi. On paie peu (les petites paires, pour toucher un brelan), on sur-relance la valeur, on jette le reste.', 'Quand tout le monde s’est couché jusqu’à toi en petite blinde, c’est un autre jeu : la <b>bataille des blindes</b>, avec son chapitre (compléter, relancer ou se coucher).'],
        warn: 'Payer en petite blinde avec une main moyenne « parce que c’est pas cher » : tu joueras hors de position, et la grosse blinde peut encore te relancer.' },
      { ask: 'Tu me montres avec des exemples ?', h: 'Quatre défenses expliquées',
        lead: 'Toujours la même question : quelle est sa range, et quel prix je paie ?',
        fig: [{ t: 'ex', rows: [
          { sit: 'Le bouton ouvre à 2 BB · 60 BB', hand: 'K9o', steps: ['Le bouton ouvre près de la moitié de ses mains', 'Il te faut 18 à 22 % d’équité', 'K9o a bien plus contre sa range'], ans: 'Payer', c: 'vert' },
          { sit: 'Le MP ouvre à 2 BB · 60 BB', hand: 'A7o', steps: ['Sa range est forte (22,5 %)', 'A7o est souvent dominé par ses as', 'Tu joueras hors de position'], ans: 'Se coucher', c: 'gris' },
          { sit: 'Le bouton ouvre à 2 BB · 60 BB', hand: 'A4s', steps: ['Bon bluff : l’as bloque ses grosses mains', 'Payé, tu as des couleurs et des quintes', 'Taille : 4 fois l’ouverture'], ans: '3-bet à 8 BB', c: 'rouge' },
          { sit: 'Le CO ouvre · tu as 30 BB', hand: 'QJs', steps: ['Sous 40 BB : pas de défense au club', 'QJs n’est pas assez forte pour un tapis'], ans: 'Se coucher', c: 'gris' }] }] }
    ],
    mistake: 'Se coucher en grosse blinde face à une ouverture minimum du bouton avec des mains comme K9o ou J8s : la cote est trop bonne.',
    retain: ['Équité requise en grosse blinde : (X – 1) ÷ (2X + 0,5) ; avec l’ante face à 2 BB, 18 % seulement.', 'Défends plus contre les places tardives : environ la moitié des mains contre le bouton.', '3-bet à environ 4 fois l’ouverture, avec la valeur et A5s-A2s en bluff.', 'Adapte-toi : moins contre un serré, plus contre un large, que de la valeur contre un maniaque.', 'Au club, les blindes ne se défendent qu’à 40 BB et plus, pour l’instant.'],
    quiz: [
      { q: 'Ouverture à 2,5 BB, tu es en grosse blinde sans ante. Équité requise ?', o: ['18 %', '22 %', '27 %', '35 %'], a: 2, why: '(2,5 – 1) ÷ (5 + 0,5) = 27 %.' },
      { q: 'Ouverture à 2 BB, avec l’ante de grosse blinde. Équité requise ?', o: ['18 %', '22 %', '27 %', '31 %'], a: 0, why: 'Tu paies 1 pour un pot de 5,5 : 18 %.' },
      { q: 'Face à une ouverture minimum (2 BB), tu défends…', o: ['plus serré', 'plus large', 'pareil', 'jamais'], a: 1, why: 'Le prix est plus bas.' },
      { q: 'Profil TAG en grosse blinde face au bouton : part de mains défendues ?', o: ['21 %', '33 %', '51 %', '80 %'], a: 2, why: 'Le bouton ouvre large : on défend environ la moitié des mains.' },
      { q: 'Meilleur bluff de 3-bet depuis la grosse blinde ?', o: ['72o', 'A4s', 'Q8o', 'J3s'], a: 1, why: 'L’as bloque ses grosses mains, et la main a de l’équité si elle est payée.' },
      { q: 'Un joueur très serré ouvre UTG, tu as A7o en grosse blinde. Tu…', o: ['paies', '3-bet', 'jettes', 'fais tapis'], a: 2, why: 'Souvent dominé, et hors de position.' },
      { q: 'Un maniaque ouvre au bouton, tu as ATo en grosse blinde (50 BB). Tu…', o: ['te couches', 'paies', '3-bet pour la valeur', 'limpes'], a: 2, why: 'Il paie avec moins bien : on sur-relance la valeur.' },
      { q: 'Taille de 3-bet depuis la grosse blinde face à 2,5 BB ?', o: ['5 BB', '7 BB', '10 à 11 BB', '20 BB'], a: 2, why: 'Environ 4 fois l’ouverture, hors de position.' },
      { q: 'Au club, 30 BB en grosse blinde, le cut-off ouvre. Avec QJs, tu…', o: ['paies', 'te couches (ou tapis avec une grosse main seulement)', '3-bet à 8 BB', 'limpes'], a: 1, why: 'Sous 40 BB, pas de défense au club pour l’instant.' }
    ]
  };

  L[10] = {
    v2: true, plan: true, minutes: 14, range: { type: 'vs3bet', scen: 'ip', bb: 100 },
    key: ['Le 3-bet, c’est la <b>sur-relance</b> d’une ouverture. Il mélange des mains de valeur et quelques bluffs qui bloquent les as : sans bluffs, il devient lisible.', 'Face à un 3-bet, la couleur de ta case décide : <b>rouge</b> 4-bet ou tapis, <b>vert</b> payer, <b>bleu</b> se coucher.'],
    sections: [
      { ask: 'C’est quoi, un 3-bet ?', h: 'Ouverture, 3-bet, 4-bet : on compte les relances',
        lead: 'On compte les mises : la grosse blinde est la 1re, l’ouverture la 2e, la sur-relance le 3-bet.',
        fig: [{ t: 'steps', items: ['Grosse blinde : 1 BB (la 1re mise)', 'Ouverture : 2 BB (2-bet)', 'Sur-relance : 6 BB (3-bet)', 'Re-sur-relance : 15 BB (4-bet)'] }] },
      { ask: 'C’est quoi une range de 3-bet équilibrée ?', h: 'Valeur et bluffs',
        lead: 'Une ouverture prend les meilleures mains dans l’ordre. Un 3-bet mélange la valeur et des bluffs choisis.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Valeur', t: 'Tu veux être payé', p: 'Profil TAG au bouton face au CO : 88+, ATs+, KJs+, AJo+, KQo.' },
          { c: 'orange', k: 'Bluffs', t: 'Tu veux qu’il se couche', p: 'Petits as assortis (A5s, A4s), K9s, Q9s, JTs, T9s : un as bloque ses grosses mains, et payés, ils font des couleurs et des quintes.' },
          { c: 'vert', k: 'Le milieu', t: 'On paie plutôt', p: 'Les petites paires, les mains moyennes jouables : elles jouent mieux en payant qu’en relançant.' }] }],
        warn: 'Ne sur-relancer qu’avec AA et KK : tout le monde le sait au bout de deux soirées, et on se couche à chaque fois.' },
      { ask: 'Quelle taille ?', h: 'Combien sur-relancer ?',
        lead: '3 fois l’ouverture en position, 4 fois hors de position.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'En position', t: '× 3', p: 'Au club (ouverture à 2 BB) : 6 BB. Face à 2,5 BB : 7,5 BB.' },
          { c: 'orange', k: 'Hors de position', t: '× 4', p: 'Depuis les blindes : 8 BB face à 2 BB, 10 BB face à 2,5 BB.' },
          { c: 'or', k: 'Avec un payeur', t: '+ 1 BB par payeur', p: 'Si un joueur a déjà payé l’ouverture, c’est un squeeze (chapitres 13 et 14).' }] }],
        p: ['Sous 40 BB, au club, la grosse blinde ne fait pas de petit 3-bet : c’est tapis ou se coucher. En position, à 25-35 BB, un 3-bet à 6 BB t’engage déjà fortement : on préfère souvent le tapis direct (chapitre 35).'] },
      { ask: 'Et le 3-bet light ?', h: 'Le 3-bet léger contre les voleurs',
        lead: 'Contre un joueur qui ouvre large au CO ou au bouton, sur-relancer une main moyenne à bloqueur lui reprend le pot.',
        p: ['A8s, KTs : trop faibles pour payer souvent, mais l’as ou le roi bloque ses meilleures mains. C’est encore plus fort à 20-35 BB, où le 3-bet devient un tapis (chapitres 35 et 36). Le chapitre 11 détaille le calcul et le choix des mains.'] },
      { ask: 'Que faire quand on me 3-bet ?', h: 'On te 3-bet : la couleur décide',
        lead: 'Ta réponse est écrite dans la case de ta main, de la première place au bouton.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: '4-bet ou tapis', t: 'Rouge', p: 'AA, KK, QQ, JJ, 1010, AKs, AQs, AKo.' },
          { c: 'vert', k: 'Payer', t: 'Vert', p: '99, AJs, A10s, KQs, KJs, K10s, QJs, Q10s, J10s, AQo.' },
          { c: 'bleu', k: 'Se coucher', t: 'Bleu', p: 'Toutes les autres mains ouvertes : petites paires, as assortis faibles, 98s…' }] },
          { t: 'ex', rows: [
            { sit: 'Tu ouvres au bouton, la grosse blinde te 3-bet', hand: '98s', steps: ['Case bleue', 'Tu as ouvert pour voler, pas pour un gros pot'], ans: 'Se coucher', c: 'gris' },
            { sit: 'Tu ouvres au CO, le bouton te 3-bet', hand: 'KJs', steps: ['Case verte', 'Assortie, joue bien après le flop'], ans: 'Payer', c: 'vert' },
            { sit: 'Tu ouvres au MP, le CO te 3-bet', hand: 'QQ', steps: ['Case rouge', 'Domine sa range de valeur et ses bluffs'], ans: '4-bet ou tapis', c: 'rouge' }] }],
        after: ['Variantes du club : certains jouent 1010 en vert ou 99 en rouge. Tu peux changer ces cases dans ton profil Perso. En petite blinde contre la grosse blinde, voir le chapitre 6.'],
        warn: 'Payer un 3-bet hors de position avec AJo ou KQo : dominées par sa range de valeur, elles perdent de gros pots.' },
      { ask: 'Pourquoi payer plus en position ?', h: 'La position te rend de l’équité',
        lead: 'En position, ta main gagne plus souvent qu’hors de position, à cartes égales.',
        p: ['En position, tu vois ce que fait l’adversaire avant de décider à chaque tour : tu réalises une plus grande part de ton équité (tes chances théoriques). Hors de position, tu dois deviner, tu te couches plus souvent sur ses mises, et la même main gagne moins. C’est pour cela qu’on paie plus de 3-bets en position qu’hors de position.'] },
      { ask: 'Ce chapitre suffit-il pour le 3-bet ?', h: 'Pour aller plus loin',
        lead: 'Ce chapitre donne les bases. Trois chapitres les approfondissent.',
        fig: [{ t: 'cards', items: [{ c: 'or', k: 'Chapitre 11', t: 'Linéaire, polarisé, light', p: 'Comment construire ta range de 3-bet, et le calcul du bluff.' }, { c: 'or', k: 'Chapitre 12', t: 'Tapis direct, resteal, cold 4-bet', p: 'Les coups avant le flop avec un tapis moyen.' }, { c: 'or', k: 'Chapitre 15', t: 'Cold call, 4-bet, 5-bet', p: 'Payer à froid, et la guerre des sur-relances.' }] }] }
    ],
    mistake: 'Payer un 3-bet hors de position avec AJo ou KQo : dominées par sa range de valeur, elles perdent de gros pots.',
    retain: ['3-bet = valeur + bluffs à bloqueurs ; les mains moyennes jouables se paient.', 'Taille : 3 fois en position, 4 fois hors de position (6 BB et 8 BB au club).', 'Face au 3-bet : rouge 4-bet ou tapis (1010+, AK, AQs), vert payer (99, AJs, A10s, KQs à K10s, QJs, Q10s, J10s, AQo), bleu se coucher.', 'En position, on paie plus : on réalise mieux son équité.'],
    quiz: [
      { q: 'Taille de 3-bet en position face à une ouverture à 2,5 BB ?', o: ['5 BB', '7,5 BB', '10 BB', '12 BB'], a: 1, why: '3 fois l’ouverture.' },
      { q: 'Range du club : tu as ouvert au bouton, la grosse blinde te 3-bet. Avec 98s, tu…', o: ['paies', 'te couches', '4-bet', 'fais tapis'], a: 1, why: 'Case bleue.' },
      { q: 'Range du club : tu as ouvert avec KJs, on te 3-bet. Tu…', o: ['te couches', 'paies', '4-bet', 'fais tapis'], a: 1, why: 'Case verte.' },
      { q: 'Tu as ouvert en UTG, le CO te 3-bet. Avec AJo, tu…', o: ['paies', 'te couches', '4-bet', 'fais tapis'], a: 1, why: 'Hors de position et dominée : case bleue.' },
      { q: 'Pourquoi A5s est un bon bluff de 3-bet ?', o: ['Elle est forte', 'Elle bloque les as adverses et garde de l’équité', 'Elle fait souvent des brelans', 'Au hasard'], a: 1, why: 'Moins de AA, AK, AQ en face ; payée, elle fait des couleurs et des quintes.' },
      { q: 'Une range de 3-bet sans aucun bluff est…', o: ['parfaite', 'facile à lire', 'trop large', 'impossible'], a: 1, why: 'On se couche dès que tu relances.' },
      { q: 'Taille du 3-bet hors de position (depuis les blindes) ?', o: ['2 fois', '3 fois', '4 fois', '6 fois'], a: 2, why: 'On relance plus gros hors de position.' },
      { q: 'Range du club : tu as ouvert avec AQo et on te 3-bet. Tu…', o: ['te couches', 'paies', '4-bet', 'fais tapis'], a: 1, why: 'AQo est en vert.' },
      { q: 'Au club, ouverture à 2 BB : ton 3-bet en position fait environ…', o: ['4 BB', '6 BB', '10 BB', 'Tapis'], a: 1, why: '3 fois 2 BB.' },
      { q: 'On compte les mises : l’ouverture est le…', o: ['1-bet', '2-bet', '3-bet', '4-bet'], a: 1, why: 'La grosse blinde est la 1re mise, l’ouverture la 2e, la sur-relance le 3-bet.' }
    ]
  };

  L[13] = {
    v2: true, plan: true, minutes: 13,
    key: ['Le <b>squeeze</b>, c’est une sur-relance après une ouverture <b>et</b> au moins un call : l’argent déjà au milieu la rend très rentable.', 'Le 4-bet et le click back se jouent avec une range très forte et une taille calculée.'],
    sections: [
      { ask: 'C’est quoi un squeeze ?', h: 'Le squeeze : presser deux joueurs à la fois',
        lead: 'Un joueur ouvre, un autre paie, et tu sur-relances. L’ouvreur est coincé entre toi et le payeur.',
        fig: [{ t: 'steps', items: ['Le CO ouvre à 2 BB', 'Le bouton paie', 'Tu sur-relances en grosse blinde : squeeze'] }],
        p: ['Pourquoi ça marche : le payeur a rarement une très grosse main (il aurait sur-relancé), et l’ouvreur doit craindre deux joueurs. Résultat : beaucoup d’abandons, et un pot déjà gros à ramasser.'] },
      { ask: 'Quelle taille pour squeezer ?', h: 'La taille du squeeze',
        lead: '4 fois l’ouverture, plus 1 BB par payeur. Depuis les blindes, 1 à 2 BB de plus.',
        fig: [{ t: 'ex', rows: [{ sit: 'Ouverture à 2 BB · un payeur · tu es au bouton', hand: 'QQ', steps: ['4 × 2 BB = 8 BB', '+ 1 BB pour le payeur = 9 BB'], ans: 'Squeeze à 9 BB', c: 'rouge' }, { sit: 'Même coup · tu es en grosse blinde', hand: 'A4s', steps: ['9 BB, plus 1 à 2 BB hors de position', 'A4s : bluff qui bloque les as'], ans: 'Squeeze à 10-11 BB', c: 'rouge' }] }] },
      { ask: 'Avec quelles mains ?', h: 'Avec quelles mains squeezer ?',
        lead: 'Une range polarisée : la valeur, et des bluffs qui bloquent les as.',
        fig: [{ t: 'cards', items: [{ c: 'rouge', k: 'Valeur', t: 'TT+, AQs+, AKo', p: 'Depuis la grosse blinde, face à une ouverture et un call.' }, { c: 'orange', k: 'Bluff', t: 'A5s à A2s, K9s', p: 'L’as ou le roi bloque leurs grosses mains ; payées, elles ont encore des couleurs.' }] }],
        warn: 'Squeezer avec des mains moyennes comme KJo : payé par deux joueurs, tu joues un gros pot dominé et hors de position.' },
      { ask: 'Et le 4-bet ?', h: 'Le 4-bet',
        lead: 'Face à un 3-bet, la re-sur-relance se fait à 2,2 fois le 3-bet en position, 2,5 fois hors de position.',
        fig: [{ t: 'cards', items: [{ c: 'or', k: 'Exemple', t: '3-bet à 8 BB → 4-bet à 18-20 BB', p: '2,2 × 8 = 17,6 en position ; 2,5 × 8 = 20 hors de position.' }, { c: 'rouge', k: 'Range', t: 'QQ+, AK, et A5s-A4s en bluff', p: 'À 40 BB et moins, le 4-bet devient un tapis.' }] }] },
      { ask: 'Et le click back ?', h: 'Le click back : la relance minimum en retour',
        lead: 'Face à une mise de 1 000, tu relances à 2 000 : le minimum. Ça coûte peu, mais ça offre une cote énorme à l’adversaire.',
        fig: [{ t: 'cards', items: [{ c: 'vert', k: 'À utiliser', t: 'Main très forte, adversaire agressif', p: 'Il va relancer encore : tu le laisses faire. Ou pour garder un tapis moyen sous contrôle.' }, { c: 'rouge', k: 'À éviter', t: 'En bluff', p: 'Avec une si bonne cote, l’adversaire paie presque toujours.' }] }] },
      { ask: 'Et quand on me squeeze ?', h: 'Quand c’est toi qu’on squeeze',
        lead: 'Tu as ouvert, on te squeeze : tu es hors de position avec un joueur derrière. Continue plus serré que face à un simple 3-bet.',
        p: ['Garde QQ+, AK et quelques mains fortes. Les mains vertes face à un 3-bet simple (99, AJs, KQs…) deviennent souvent des abandons : le payeur peut encore se réveiller derrière toi.'] },
      { ask: 'Et avec un tapis court ?', h: 'Au club, sous 40 BB : le squeeze à tapis',
        lead: 'Avec 20 à 30 BB, le squeeze devient un tapis. C’est l’un des coups les plus rentables du tapis court.',
        fig: [{ t: 'ex', rows: [{ sit: 'Ouverture à 2 BB, un payeur · tu as 25 BB', hand: 'A10s', steps: ['Au milieu : 2 + 2 + 1,5 de blindes + 1 d’ante = 6,5 BB', 'Les deux joueurs doivent avoir une vraie main pour payer ton tapis', 'Tu gagnes 6,5 BB très souvent sans combat'], ans: 'Tapis', c: 'cyan' }] }],
        p: ['Le chapitre 14 détaille le squeeze (ranges par place, tailles, réaction face au squeeze), et le chapitre 15 le 4-bet et le 5-bet.'] }
    ],
    mistake: 'Squeezer avec des mains moyennes comme KJo : payé par deux joueurs, tu joues un gros pot dominé et hors de position.',
    retain: ['Squeeze : 4 fois l’ouverture + 1 BB par payeur, polarisé (valeur et A5s-A2s).', '4-bet : 2,2 fois le 3-bet en position, 2,5 fois hors de position ; tapis à 40 BB et moins.', 'Click back : relance minimum en retour, pour les mains très fortes, jamais pour bluffer.', 'Squeezé : continue plus serré que face à un 3-bet simple.', 'Au club, sous 40 BB, le squeeze est un tapis.'],
    quiz: [
      { q: 'Ouverture à 2 BB, un call, tu es au bouton. Taille de squeeze ?', o: ['6 BB', '9 BB', '12 BB', 'Tapis'], a: 1, why: '4 × 2 + 1 = 9 BB.' },
      { q: '3-bet à 8 BB, tu 4-bet en position. Taille ?', o: ['12 BB', '18 BB', '24 BB', '30 BB'], a: 1, why: 'Environ 2,2 fois le 3-bet.' },
      { q: 'Le click back, c’est…', o: ['un tapis', 'une relance minimum en retour', 'un call', 'un limp'], a: 1, why: 'Face à 1 000, tu relances à 2 000.' },
      { q: 'Pourquoi éviter le click back en bluff ?', o: ['C’est interdit', 'L’adversaire paie presque toujours avec une si bonne cote', 'C’est trop cher', 'Ça n’existe pas'], a: 1, why: 'Il ne paie presque rien de plus pour voir.' },
      { q: 'À 35 BB, ton 4-bet devient le plus souvent…', o: ['un min-raise', 'un tapis', 'un call', 'un limp'], a: 1, why: 'À 40 BB et moins, le 4-bet est un tapis.' },
      { q: 'Pourquoi le squeeze est-il si rentable ?', o: ['Les cartes sont meilleures', 'L’argent mort, et un ouvreur coincé entre toi et le payeur', 'C’est une règle du club', 'Il ne l’est pas'], a: 1, why: 'Beaucoup d’abandons, et un pot déjà gros.' },
      { q: 'Depuis la grosse blinde, face à une ouverture et un call, quelle main est un bluff de squeeze ?', o: ['KJo', 'A4s', '72o', 'QTo'], a: 1, why: 'Bloqueur d’as, jouable si payée.' },
      { q: 'Tu as ouvert, on te squeeze. Tu continues…', o: ['plus large', 'plus serré : QQ+, AK et quelques mains fortes', 'toujours', 'jamais'], a: 1, why: 'Hors de position, avec un joueur derrière.' },
      { q: 'Au club, 25 BB, une ouverture et un call devant toi. Le squeeze devient…', o: ['un min-raise', 'un tapis', 'un call', 'interdit'], a: 1, why: 'Sous 40 BB, le squeeze est un tapis.' }
    ]
  };

  L[8] = {
    v2: true, plan: true, minutes: 14, range: { type: 'iso', pos: 'BTN', opener: 'UTG+1', bb: 100 }, links: [{ href: '#ranges', label: 'Ma range › Face à un limper (selon ta position)' }, { href: '#situations', label: 'Exercices : Isoler un limper' }],
    key: ['Face à un ou plusieurs limpers : on <b>relance pour isoler</b> avec les mains fortes, on <b>suit</b> avec les mains spéculatives, et on <b>se couche</b> avec le reste.', 'La taille d’isolement monte d’<b>une grosse blinde par limper</b>. Au club, le limp est interdit à table pleine : ce chapitre sert en ligne et dans les autres clubs.'],
    sections: [
      { ask: 'Pourquoi les limpers sont-ils une bonne nouvelle ?', h: 'Pourquoi un limper est une bonne nouvelle',
        lead: 'Un joueur qui paie juste la grosse blinde annonce presque toujours une main moyenne.',
        p: ['« Limper », c’est entrer dans le coup en payant seulement la grosse blinde. Avec une grosse main, la plupart des joueurs relancent : le limper a donc souvent une petite paire, un as faible, deux cartes moyennes. Là où le limp est permis, ce sont surtout des joueurs récréatifs, larges et passifs.', 'Relancer pour l’<b>isoler</b>, c’est jouer le pot seul contre lui, souvent en position, avec l’initiative et une meilleure main.'],
        retain: 'Au club, on ne limpe pas à table pleine. Seule la petite blinde peut compléter face à la grosse blinde seule.' },
      { ask: 'Quelle taille pour isoler ?', h: 'La taille : 3 ou 4 BB, plus 1 BB par limper',
        lead: 'Assez gros pour que les autres ne suivent pas, et pour faire payer cher le limper.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'En position', t: '3 BB + 1 par limper', p: 'Au CO ou au bouton : tu joueras après le limper à chaque tour.' },
          { c: 'orange', k: 'Depuis les blindes', t: '4 BB + 1 par limper', p: 'Hors de position, on relance plus gros pour jouer moins de flops difficiles.' }] },
          { t: 'ex', rows: [{ sit: 'Blindes 100/200 · deux limpers · tu es au bouton', hand: 'AQo', steps: ['En position : 3 BB', 'Deux limpers : + 2 BB', 'Total : 5 BB, soit 1 000 jetons'], ans: 'Relancer à 1 000', c: 'vert' }] }],
        warn: 'Relancer trop petit (2 BB) face à deux limpers : tout le monde paie, et tu joues à quatre avec une main moyenne, sans contrôle.' },
      { ask: 'Avec quelles mains ?', h: 'Isoler, suivre ou se coucher ?',
        lead: 'Trois familles de mains, trois réponses.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Isoler', t: 'Les mains qui dominent', p: 'Celles qui jouent bien seules contre une main moyenne. Au CO : 55+, A9s+, KTs+, QJs, ATo+, KQo. Au bouton, beaucoup plus large.' },
          { c: 'vert', k: 'Suivre (sur-limper)', t: 'Les mains qui touchent gros', p: 'Petites paires et connecteurs assortis : ils cherchent un brelan ou une couleur à plusieurs, pas cher.' },
          { c: 'gris', k: 'Se coucher', t: 'Les dépareillées moyennes', p: 'K8o, Q9o, J9o : elles font des paires dominées et perdent de l’argent dans les pots à plusieurs.' }] }] },
      { ask: 'Et si je ne suis ni au cut-off ni au bouton ?', h: 'Isoler selon ta place',
        lead: 'Plus il reste de joueurs derrière toi et moins tu as la position, plus tu serres.',
        fig: [{ t: 'bars', title: 'Mains d’isolement face à un seul limper (TAG, 100 BB)', max: 25, rows: [{ l: 'Début de table', s: '88+, AJs+, KQs, AQo+', v: 6, c: 'rouge' }, { l: 'Hijack', s: '77+, ATs+, KJs+, QJs, AJo+, KQo', v: 9, c: 'orange' }, { l: 'Cut-off', s: '55+, A9s+, KTs+, QJs, ATo+, KQo', v: 12, c: 'or' }, { l: 'Bouton', s: 'paires, as assortis, K8s+…', v: 22, c: 'vert' }] }],
        p: ['Un limper de début de table cache aussi plus souvent un piège (le limp-trap, chapitre 9).', '<b>Depuis les blindes</b> : isolement à 4 BB + 1, et plus serré. En petite blinde, à peu près les mains du cut-off ; tu complètes avec les petites paires, les as assortis faibles et les connecteurs assortis. En grosse blinde, 88+, ATs+, KJs+, AJo+, KQo pour la valeur, et tu checkes gratuitement tout le reste.', 'Tout est dans Ma range › Face à un limper, avec ta place et celle du limper.'] },
      { ask: 'Et après le flop ?', h: 'Après le flop',
        lead: 'Le limper rate le flop deux fois sur trois : ta mise de continuation gagne très souvent.',
        p: ['Contre un seul limper qui paie ton isolement, mise souvent au flop : un tiers à la moitié du pot suffit.', 'S’il paie encore à la turn, ralentis avec tes mains moyennes : un limper passif qui paie deux rues a souvent une paire.'] },
      { ask: 'Et contre une calling station qui limpe ?', h: 'Isoler une calling station',
        lead: 'Elle paie tout : isole uniquement pour la valeur, un peu plus gros, et ne bluffe plus.',
        fig: [{ t: 'cards', items: [{ c: 'vert', k: 'Avant le flop', t: 'Valeur seulement, 1 BB de plus', p: 'Paires moyennes et hautes, as forts, figures assorties. Elle paiera quand même la taille plus grosse.' }, { c: 'vert', k: 'Après le flop', t: 'Mise gros quand tu touches', p: 'Elle paie avec des paires faibles et des tirages. Et arrête de bluffer : elle ne se couche pas.' }] }] },
      { ask: 'Et avec un tapis court ?', h: 'Entre 12 et 20 BB : isoler à tapis',
        lead: 'Avec un tapis court, une relance d’isolement engage déjà un quart de ton tapis : autant faire tapis.',
        p: ['<b>Le calcul.</b> Il y a déjà 3,5 BB au milieu (le limp, les blindes et l’ante). Le limper paie rarement un tapis avec sa main moyenne : tu gagnes souvent ces 3,5 BB sans combat, et tu as de l’équité quand il paie.'],
        fig: [{ t: 'cards', items: [{ c: 'cyan', k: '12 à 20 BB', t: 'Iso-tapis', tag: 'Tapis', p: '66+, A9+, ATs+, KQ. Plus large au bouton contre un limper qui se couche beaucoup. Plus serré contre un joueur qui limpe ses grosses mains (limp-trap).' }] }] },
      { ask: 'Et si on isole devant moi quand je suis en grosse blinde ?', h: 'En grosse blinde, face à un isolement',
        lead: 'Un limper, puis un isolement : c’est une belle occasion de squeeze.',
        p: ['Le bouton isole à 4 BB : sa range est large (il veut punir le limper), et le limper reste au milieu avec une main moyenne.'],
        fig: [{ t: 'cards', items: [{ c: 'rouge', k: 'Squeeze', t: 'TT+, AQ+ et A5s-A2s', p: 'Sur-relance à environ 14 BB. Le limper se couche presque toujours, l’isoleur souvent.' }, { c: 'vert', k: 'Payer', t: 'Petites paires, connecteurs assortis', p: 'Si la cote est bonne : elles jouent bien à plusieurs.' }, { c: 'gris', k: 'Se coucher', t: 'Les dépareillées moyennes', p: 'Elles perdent à plusieurs et hors de position.' }] }] }
    ],
    mistake: 'Relancer trop petit (2 BB) face à deux limpers : tout le monde paie, tu joues hors de contrôle à quatre joueurs avec une main moyenne.',
    retain: ['Isoler = 3 BB en position (4 BB des blindes) + 1 BB par limper ; contre une station, valeur seulement et 1 BB de plus.', 'Plus tu es loin du bouton, plus tu serres : début de table 88+, AJs+, AQo+ ; bouton, une main sur cinq.', 'Isole les mains fortes, suis avec les petites paires et les connecteurs assortis, couche les dépareillées moyennes.', 'Entre 12 et 20 BB, isole à tapis : 66+, A9+, ATs+, KQ.', 'Contre un limper seul, la mise au flop gagne très souvent.'],
    quiz: [
      { q: 'Blindes 100/200, un limper, tu es au bouton avec AJo. Quelle relance ?', o: ['400', '600', '800', '1 200'], a: 2, why: '3 BB + 1 BB pour le limper = 4 BB, soit 800.' },
      { q: 'Deux limpers, tu es en grosse blinde avec AQo. Taille d’isolement ?', o: ['3 BB', '4 BB', '6 BB', '8 BB'], a: 2, why: '4 BB hors de position + 2 limpers = 6 BB.' },
      { q: 'Un limper, tu es au CO avec 55. Que fais-tu le plus souvent ?', o: ['Tu te couches', 'Tu suis (sur-limp) ou tu isoles', 'Tu fais tapis à 100 BB', 'Tu limpes puis tu te couches'], a: 1, why: '55 est à la limite : suivre pour le brelan, ou isoler au CO.' },
      { q: 'Un limper, tu es au HJ avec K8o. Que fais-tu ?', o: ['Isoler', 'Suivre', 'Se coucher', 'Tapis'], a: 2, why: 'Dépareillée moyenne : souvent dominée.' },
      { q: 'Un joueur UTG limpe, tu es en UTG+1 avec ATo. Que fais-tu ?', o: ['Tu isoles', 'Tu suis', 'Tu te couches', 'Tapis'], a: 2, why: 'En début de table, on isole 88+, AJs+, AQo+.' },
      { q: 'Un limper, tu es en grosse blinde avec J7s. Que fais-tu ?', o: ['Tu isoles', 'Tu checkes', 'Tu te couches', 'Tapis'], a: 1, why: 'Le flop est gratuit.' },
      { q: '15 BB, un limper devant toi au cut-off, tu as A9o. Que fais-tu ?', o: ['Relance à 4 BB', 'Tapis', 'Suivre', 'Se coucher'], a: 1, why: 'Entre 12 et 20 BB, on isole à tapis : A9 fait partie de la range.' },
      { q: 'Pourquoi isoler plutôt que suivre avec AQo ?', o: ['Pour voir le flop moins cher', 'Pour jouer seul contre une range plus faible, avec l’initiative', 'Pour bluffer plus tard', 'Ça ne change rien'], a: 1, why: 'Seul, en position, avec la meilleure main.' },
      { q: 'Au club, ce chapitre sur les limpers sert surtout…', o: ['à chaque tournoi du club', 'en ligne et dans d’autres clubs, car le limp est interdit chez nous à table pleine', 'jamais', 'seulement en fin de soirée'], a: 1, why: 'Au club, seule la petite blinde peut compléter face à la grosse blinde.' }
    ]
  };

  L[19] = {
    "minutes": 16,
    "key": [
      "Lire une main, c’est réduire la range adverse action après action, du préflop à la river.",
      "On ne cherche pas une main précise : on retire ce qu’il n’aurait pas joué ainsi."
    ],
    "sections": [
      {
        "ask": "Par où commence-t-on ?",
        "h": "Étape 1 : la range de départ",
        "p": [
          "Tout commence avant le flop : sa position et son action. Un joueur serré qui ouvre UTG a environ 10 % des mains : paires moyennes et hautes, As forts, figures assorties. Un récréatif qui limpe au bouton peut avoir presque tout, sauf les très grosses mains, qu’il aurait relancées.",
          "Note sa range de départ en une phrase : « UTG serré : 77+, AJ+, KQ ».",
          "Pour t’entraîner : S’entraîner › Après le flop › « Lire la range adverse » : tu colories les mains qu’il peut avoir, l’appli corrige."
        ]
      },
      {
        "ask": "Et quand il mise au flop ?",
        "h": "Étape 2 : chaque action retire des mains",
        "p": [
          "Sur K♠ 7♦ 2♣, il mise la moitié du pot : il garde ses rois, ses paires hautes, quelques bluffs (AQ, AJ). Il retire les mains qui auraient checké, comme 88 ou 99 chez un joueur prudent.",
          "S’il checke puis paie, il a souvent une main moyenne : une paire de 7, une petite paire en dessous du roi, ou un tirage s’il y en a un."
        ]
      },
      {
        "ask": "Comment compter concrètement ?",
        "h": "Étape 3 : compter les combinaisons",
        "p": [
          "Une paire servie compte 6 combinaisons, une main assortie 4, une main dépareillée 12. Les cartes du tableau en retirent : sur un roi au flop, il reste 3 rois, donc AK ne vaut plus que 12 combinaisons (3 × 4) au lieu de 16.",
          "Exemple à la river : tu comptes 6 combinaisons de valeur et 8 bluffs probables (tirages manqués). S’il mise le pot, il te faut 33 % : avec 8 bluffs sur 14 combinaisons, tu gagnes 57 % du temps. Tu paies."
        ]
      },
      {
        "ask": "Et le profil du joueur ?",
        "h": "Étape 4 : ajuster au profil",
        "p": [
          "La même ligne ne veut pas dire la même chose chez tout le monde. Une grosse mise à la river d’un nit, c’est presque toujours la valeur ; chez un maniac, il faut payer plus large.",
          "Un récréatif fantasque mise souvent selon sa main, pas selon une stratégie : grosse mise, grosse main ; petite mise, main moyenne."
        ]
      },
      {
        "ask": "Les bloqueurs, c’est quoi exactement ?",
        "h": "Tes cartes changent sa range : les bloqueurs",
        "p": [
          "Les cartes que tu tiens ne peuvent pas être dans sa main. C’est simple, mais ça change beaucoup les comptes.",
          "Exemple : board K♣ 8♦ 4♠, tu as K♥ J♥. Combien de combinaisons de A-R l’adversaire peut-il avoir ? Normalement 16 (4 as × 4 rois). Mais un roi est au tableau et tu en as un autre : il ne reste que 2 rois. A-R ne fait plus que 4 × 2 = 8 combinaisons.",
          "Pareil pour K-D : 4 dames × 2 rois = 8 combinaisons. Et les brelans : 88 et 44 font chacun 3 combinaisons (une carte au tableau).",
          "À la river, ces calculs servent à décider si tu paies : moins il a de combinaisons de valeur, plus sa mise contient de bluffs en proportion."
        ]
      },
      {
        "ask": "Tu me montres une main lue du début à la fin ?",
        "h": "Une main lue du début à la fin",
        "p": [
          "Le joueur : un habitué assez serré du club, au cut-off, 60 BB. Il ouvre à 2 BB. Tu paies au bouton avec 9♠9♣.",
          "Avant le flop : avec la range du club au cut-off (28 % des mains), il a toutes les paires, les as assortis, les figures, quelques connectées. Tu notes : « large, avec beaucoup de cartes hautes ».",
          "Flop Q♦ 7♠ 3♣ : il mise un tiers du pot. Cette petite mise, il la fait avec presque toute sa range sur un flop sec : elle ne t’apprend presque rien. Tu paies avec ta paire de 9.",
          "Turn 2♥ (carte blanche) : il mise les deux tiers du pot. Là, sa range se resserre : il continue avec les dames (A-D, R-D, D-V), les paires plus hautes que la dame, quelques tirages arrière et quelques bluffs (A-R, A-V sans paire). Il a abandonné une partie des mains sans rien.",
          "River 5♦ : il mise le pot. Ses mains de valeur battent toutes ta paire de 9. Compte-les : A-D, 4 as × 3 dames = 12 combinaisons ; R-D, 12 aussi ; D-V et D-10, encore une vingtaine ; R-R et A-A, 12 ; les brelans (D-D, 7-7, 3-3), 9. Ses bluffs possibles : A-R, A-V, A-10 qui ont raté. Il y en a beaucoup au départ, mais un habitué serré en abandonne la plupart en checkant à la river : seule une petite partie arrive jusqu’à une mise au pot.",
          "Conclusion : il te faut 33 % de bluffs (mise au pot), et chez ce joueur, sa mise au pot contient bien plus de valeur que de bluffs. Tu te couches. Contre un joueur très agressif qui bluffe chaque river, la même ligne se paie."
        ]
      },
      {
        "ask": "Comment progresser en lecture ?",
        "h": "S’entraîner à lire les mains",
        "p": [
          "Après chaque tournoi, reprends un coup où tu as hésité. Écris sa range avant le flop, puis ce qu’il retire à chaque rue. À l’abattage, compare avec ce qu’il avait vraiment.",
          "L’exercice « Lire la range adverse » de l’appli entraîne la première étape (la range avant le flop). Le bilan par tournoi, dans Analyser, te montre les coups clés à reprendre.",
          "Note les habitudes des joueurs du club dans le carnet des adversaires : « mise toujours petit avec ses tirages », « ne bluffe jamais la river ». La lecture de main devient alors très précise."
        ]
      }
    ],
    "mistake": "Mettre l’adversaire sur une seule main (« il a AK ») et jouer contre elle, au lieu de garder une range et de compter.",
    "retain": [
      "Pars de la range préflop selon sa position et son profil.",
      "Chaque action retire des mains : demande-toi ce qu’il aurait fait autrement.",
      "Compte les combinaisons (6 pour une paire, 4 assortie, 12 dépareillée) et pense aux cartes bloquées.",
      "Tes cartes retirent des combinaisons à l’adversaire (bloqueurs).",
      "Lire une main : range de départ, ce que chaque mise retire, compter valeur et bluffs, ajuster au joueur."
    ],
    "quiz": [
      {
        "q": "Combien de combinaisons pour une paire servie (par exemple 88) ?",
        "o": [
          "4",
          "6",
          "12",
          "16"
        ],
        "a": 1,
        "why": "C(4,2) = 6 combinaisons."
      },
      {
        "q": "Combien de combinaisons pour AKo (dépareillée) ?",
        "o": [
          "4",
          "6",
          "12",
          "16"
        ],
        "a": 2,
        "why": "4 × 4 = 16 en tout, dont 4 assorties : 12 dépareillées."
      },
      {
        "q": "Flop K♠ 7♦ 2♣. Combien de combinaisons d’AK restent possibles ?",
        "o": [
          "16",
          "12",
          "9",
          "6"
        ],
        "a": 1,
        "why": "Il reste 3 rois : 4 as × 3 rois = 12."
      },
      {
        "q": "Un nit mise gros à la river après avoir payé deux rues. Que contient surtout sa range ?",
        "o": [
          "Des bluffs",
          "De la valeur",
          "Des tirages",
          "N’importe quoi"
        ],
        "a": 1,
        "why": "Un nit bluffe très rarement : une grosse mise tardive, c’est presque toujours la valeur."
      },
      {
        "q": "Il mise le pot à la river. Quelle part de bluffs te faut-il dans sa range pour payer ?",
        "o": [
          "25 %",
          "33 %",
          "50 %",
          "66 %"
        ],
        "a": 1,
        "why": "Mise du pot : tu paies 1 pour gagner 2, il te faut 33 %."
      },
      {
        "q": "Première étape de la lecture de main ?",
        "o": [
          "Regarder ses cartes au showdown",
          "Estimer sa range préflop selon position et profil",
          "Deviner sa main exacte",
          "Regarder son tapis"
        ],
        "a": 1,
        "why": "Tout part de la range de départ."
      },
      {
        "q": "Il checke puis paie au flop. Le plus souvent, il a…",
        "o": [
          "un monstre",
          "une main moyenne ou un tirage",
          "rien du tout",
          "AA"
        ],
        "a": 1,
        "why": "Avec une grosse main il aurait souvent misé ou relancé."
      },
      {
        "q": "Lire une main, c’est surtout…",
        "o": [
          "deviner sa main exacte",
          "retirer, action après action, ce qu’il n’aurait pas joué ainsi",
          "regarder ses gestes",
          "compter ses jetons"
        ],
        "a": 1,
        "why": "On réduit une range, on ne cherche pas une main précise."
      },
      {
        "q": "Board K♣ 8♦ 4♠, tu as K♥ J♥. Combien de combinaisons de A-R restent possibles chez lui ?",
        "o": [
          "16",
          "12",
          "8",
          "4"
        ],
        "a": 2,
        "why": "Il ne reste que 2 rois : 4 as × 2 rois = 8."
      },
      {
        "q": "Une petite mise du relanceur sur un flop sec t’apprend…",
        "o": [
          "qu’il a une grosse main",
          "presque rien : il la fait avec presque toute sa range",
          "qu’il bluffe",
          "qu’il a un tirage"
        ],
        "a": 1,
        "why": "C’est sa mise « par défaut » sur ce type de flop."
      },
      {
        "q": "Un habitué serré mise le pot à la river après deux mises. Avec un bluff-catcher, le plus souvent…",
        "o": [
          "tu paies",
          "tu te couches",
          "tu relances",
          "tu fais tapis"
        ],
        "a": 1,
        "why": "Ses bluffs pèsent moins que les 33 % nécessaires."
      }
    ]
  };

  L[21] = {
    minutes: 15, range: null,
    key: ['Au flop, l’agresseur préflop mise souvent petit sur les boards qui l’avantagent et checke davantage sur ceux qui avantagent le défenseur.', 'En défense, on paie selon la cote et on relance avec les mains fortes et les gros tirages.'],
    sections: [
      { ask: 'Quand faire un c-bet ?', h: 'Le c-bet selon le board', p: ['Sur un board sec avec une carte haute (K♠ 7♦ 2♣, A♥ 8♣ 3♦), le relanceur a plus de mains fortes : c-bet fréquent, petit, environ un tiers du pot.', 'Sur un board bas et connecté (8♥ 7♥ 5♣), la range du défenseur en BB touche davantage : check plus souvent, et mise plus gros (deux tiers du pot) avec tes vraies mains et tes gros tirages.'] },
      { ask: 'Et quand on est plusieurs ?', h: 'Le nombre d’adversaires', p: ['Contre un adversaire, tu peux miser souvent. Contre deux, réduis nettement tes bluffs. Contre trois ou plus, mise surtout pour la valeur : la probabilité qu’un des joueurs ait touché devient grande.'] },
      { ask: 'Comment défendre face à un c-bet ?', h: 'Défendre : la cote et la défense minimale', p: ['Face à une mise d’un tiers du pot, il te faut 20 % d’équité pour payer, et tu dois défendre environ 75 % de ta range pour ne pas te faire exploiter. Face à une mise du pot, 33 % et 50 %.', 'Exemple : pot 1 200, il mise 400. Tu paies 400 pour un pot final de 2 000 : 20 %. Un tirage ventre (4 outs, environ 17 % sur deux cartes) ne suffit pas seul ; une paire moyenne ou un tirage couleur, si.', 'Pour t’entraîner : S’entraîner › Après le flop › « Face à une mise » : se coucher, payer ou relancer selon la taille de la mise, ta main et le board.'] },
      { ask: 'Quand relancer le c-bet ?', h: 'Le check-raise', p: ['Check-relance avec tes meilleures mains (double paire, brelan) et tes gros tirages (couleur + quinte), surtout sur les boards bas qui te sont favorables.', 'Taille : 2,2 à 2,5 fois la mise sur un board sec, 3 à 4 fois sur un board à tirages (chapitre 20). Garde des mains fortes dans ta range de call pour ne pas être lisible.'] },
      { ask: 'Et face à une surmise ?', h: 'Face à une surmise au flop', p: ['Une mise plus grosse que le pot au flop est rare et souvent très polarisée : grosse main ou bluff. Il te faut 40 % d’équité face à deux fois le pot. Paie avec les mains fortes et les gros tirages, couche les paires moyennes, sauf contre un maniac.'] },
      { ask: 'Que fait le solveur sur un flop sec ?', h: 'En chiffres : K♦ 8♠ 3♣', p: ['Bouton contre grosse blinde, 40 BB, la grosse blinde checke. Le bouton mise 60 % du temps, le plus souvent un tiers du pot (35 %).', 'Top paire : mise 79 %. Sans rien : il mise 73 %, ce sont ses bluffs. Avec seulement la hauteur as, il checke 64 % : la main gagne souvent au check, et un bluff ne ferait coucher que des mains plus faibles.', 'Retiens : sur un flop sec avec une carte haute, petite mise fréquente, et ce sont les mains sans aucune valeur qui bluffent, pas les as hauteur.'] },
      { ask: 'Et sur un flop bas et connecté ?', h: 'En chiffres : 8♥ 7♥ 4♦', p: ['Même coup, flop 8♥ 7♥ 4♦. Le bouton checke 49 % du temps. Quand il mise, c’est surtout gros : 1,25 fois le pot (18 %) ou trois quarts du pot (14 %).', 'Overpaires : surmise 64 %. Tirages couleur : mise trois quarts ou plus 61 %. Paires moyennes et petites paires : check 60 à 80 %.', 'Retiens : sur ces flops, la grosse blinde touche beaucoup. Le relanceur checke la moitié de ses mains et mise gros avec ses meilleures mains et ses tirages forts.'] },
      { ask: 'Comment la grosse blinde se défend, en chiffres ?', h: 'La défense selon la taille de mise', p: ['Sur K♦ 8♠ 3♣ face à un tiers du pot, la grosse blinde se couche 39 %, paie 41 %, relance 20 %. Petites paires : paie 97 %. Sans rien : couche 82 %, mais relance 14 % en bluff.', 'Face à trois quarts du pot, elle se couche 52 % et ne relance presque plus (4 %) : top paire et paire moyenne paient, hauteur as se couche 63 %.', 'Sur 8♥ 7♥ 4♦ face à un tiers du pot, elle ne se couche que 27 % : le flop l’aide. Avec un tirage couleur, elle relance 82 % du temps, dont 27 % directement à tapis. Plus la mise est petite et le flop bas, plus tu défends et plus tu relances.'] },
      { ask: 'Et au club ?', h: 'Au club', p: ['Beaucoup de joueurs misent au flop presque à chaque fois après avoir relancé, quel que soit le flop. Sur les flops bas et connectés, défends plus large et relance tes tirages couleur : ils ont souvent manqué.', 'À l’inverse, un check-raise de joueur récréatif est rarement un bluff : c’est le plus souvent deux paires ou mieux. Couche tes paires moyennes.'] }
    ],
    mistake: 'C-better systématiquement à plusieurs adversaires sur un board connecté : tu brûles des jetons contre des mains qui ont touché.',
    retain: ['Board sec et haut : c-bet petit et fréquent. Board bas et connecté : check plus, mise plus gros.', 'Plus il y a d’adversaires, moins tu bluffes.', 'Équité requise = mise ÷ (pot + 2 × mise) : 20 % face à un tiers du pot, 33 % face au pot.', 'Flop sec et haut : petite mise fréquente, les mains sans valeur bluffent, les as hauteur checkent.', 'Flop bas et connecté : le relanceur checke la moitié du temps et mise gros avec ses meilleures mains et ses tirages.', 'Face à une petite mise, défends large et relance tes tirages couleur ; face à une grosse mise, couche plus.'],
    quiz: [
      { q: 'Tu as relancé au CO, la BB paie. Flop K♠ 7♦ 2♣. Taille de c-bet la plus courante ?', o: ['Un tiers du pot', 'Le pot', 'Deux fois le pot', 'Pas de mise'], a: 0, why: 'Board sec avec carte haute : avantage au relanceur, petite mise fréquente.' },
      { q: 'Flop 8♥ 7♥ 5♣ après une relance au bouton payée par la BB. Que fais-tu le plus souvent avec AK sans cœur ?', o: ['C-bet un tiers', 'Check', 'Tapis', 'C-bet le pot'], a: 1, why: 'Board bas et connecté qui favorise la BB : AK sans tirage checke souvent.' },
      { q: 'Il mise un tiers du pot. Équité requise pour payer ?', o: ['17 %', '20 %', '25 %', '33 %'], a: 1, why: '1/3 ÷ (1 + 2/3) = 20 %.' },
      { q: 'Face à une mise d’un tiers du pot, quelle part de ta range dois-tu défendre ?', o: ['50 %', '60 %', '75 %', '90 %'], a: 2, why: 'Défense minimale = 1 ÷ (1 + 1/3) = 75 %.' },
      { q: 'Contre trois adversaires, ton c-bet bluff doit être…', o: ['plus fréquent', 'aussi fréquent', 'beaucoup plus rare', 'toujours au tapis'], a: 2, why: 'La probabilité qu’au moins un joueur ait touché grimpe vite.' },
      { q: 'Face à une surmise de deux fois le pot au flop, il te faut…', o: ['25 %', '33 %', '40 %', '50 %'], a: 2, why: '2 ÷ (1 + 4) = 40 %.' },
      { q: 'K♦ 8♠ 3♣, tu es au bouton avec A♣5♣ (hauteur as). Le solveur le plus souvent…', o: ['mise un tiers', 'checke', 'mise le pot', 'fait tapis'], a: 1, why: 'Il checke 64 % : la main gagne souvent au check, un bluff ne ferait coucher que pire.' },
      { q: '8♥ 7♥ 4♦, tu as relancé au bouton avec Q♠Q♣. Le solveur mise le plus souvent…', o: ['un tiers du pot', 'la moitié', '1,25 fois le pot', 'il checke'], a: 2, why: 'Surmise 64 % : sur ce flop, il mise gros avec ses meilleures mains.' },
      { q: '8♥ 7♥ 4♦, en grosse blinde avec un tirage couleur, face à une mise d’un tiers du pot :', o: ['tu te couches', 'tu paies toujours', 'tu relances le plus souvent', 'tu fais tapis à chaque fois'], a: 2, why: 'Relance 82 % du temps, dont 27 % à tapis : le tirage a beaucoup d’équité et le flop t’aide.' }
    ]
  };

  L[25] = {
    minutes: 15,
    key: ['La turn est la rue où le pot devient gros : chaque mise y engage une grande part du tapis.', 'On continue à miser quand la carte améliore notre range ou fait peur à l’adversaire, et on ralentit quand elle l’aide.'],
    sections: [
      { ask: 'Qu’est-ce qui change à la turn ?', h: 'Pourquoi la turn compte autant', p: ['Après une mise au flop payée, le pot a souvent doublé. Une mise de deux tiers du pot à la turn prépare un tapis à la river. C’est le moment de décider si ta main vaut trois rues de valeur.'] },
      { ask: 'Quand continuer à bluffer ?', h: 'Le double barrel', p: ['Bon candidat : une carte haute qui tombe sur un board bas (un as ou un roi sur 8♠ 6♦ 2♣) : elle améliore ta range de relanceur plus que celle du défenseur.', 'Bons bluffs : les tirages (couleur, quinte) qui ont encore des outs, et les mains qui bloquent ses meilleures payes. Mauvais bluffs : les mains sans équité quand la carte aide le défenseur (un 7 sur 8-6-2).'] },
      { ask: 'Quelles tailles à la turn ?', h: 'Les tailles du club à la turn', p: ['Repères du club, à faire valider par Lionel. Exemple : après un tiers du pot payé au flop, le pot fait environ 10 BB à la turn.', '• Deuxième mise (double barrel) quand la carte t’aide, par exemple un as ou un roi sur un board bas : <b>50 à 75 % du pot</b> (5 à 7,5 BB).', '• Main de valeur sur un board à tirages : <b>66 à 75 %</b>, ou la taille du pot à 40 BB pour préparer le tapis à la river.', '• Tirage qui garde beaucoup d’outs (semi-bluff) : <b>50 à 66 %</b>. Sans outs, tu ne continues pas à bluffer.', '• Mise retardée (delayed c-bet) après un flop checké des deux côtés : <b>50 %</b>.', '• Main moyenne, ou paire haute quand la turn complète une couleur ou une quinte : <b>check</b>, tu contrôles le pot.', '• Surmise à la turn : 120 à 150 %, rare, seulement sur une carte blanche quand tu as plus de très grosses mains que lui.', 'Pour t’entraîner : S’entraîner › Après le flop › « Turn et river ».'] },
      { ask: 'Et les cartes qui changent tout ?', h: 'Les cartes qui changent l’avantage', p: ['La troisième carte d’une couleur, la carte qui complète une quinte, ou la carte qui double le board changent la hiérarchie. Avec une paire haute sans la couleur, ralentis sur la troisième carte de couleur : check et contrôle du pot.', 'À l’inverse, si la carte complète ce que tu représentes (tu as relancé préflop et un as tombe), mise : ton adversaire peut difficilement continuer.'] },
      { ask: 'Faut-il parfois surmiser à la turn ?', h: 'La surmise à la turn', p: ['C’est le cas le plus fréquent de surmise : une carte blanche (2♥ sur K♠ 9♦ 4♣) alors que tu as l’avantage des nuts (tu as plus de rois et de brelans que lui). Mise 1,2 à 1,5 fois le pot avec tes meilleures mains et quelques tirages.', 'Face à une surmise à la turn, il te faut environ 38 % d’équité contre 1,5 fois le pot : paie avec les mains fortes, couche les paires moyennes, sauf contre un joueur qui bluffe beaucoup.'] },
      { ask: 'Et quand on n’a pas misé au flop ?', h: 'Après un check au flop', p: ['Si tu as checké le flop en position, la turn est un bon moment pour miser (delayed c-bet) : l’adversaire a montré de la faiblesse en checkant à son tour.', 'Si le défenseur mise dans le relanceur à la turn après un check au flop, c’est souvent une main moyenne qui veut de la valeur ou une protection.'] },
      { ask: 'Que fait le solveur à la turn ?', h: 'En chiffres : K♦ 8♠ 3♣, turn 2♦', p: ['Bouton contre grosse blinde, 40 BB. Le bouton a misé un tiers du pot au flop, la grosse blinde a payé. Pot 9 BB, il reste environ 36 BB. Turn 2♦, la grosse blinde checke.', 'Le bouton checke 60 %. Top paire : mise toujours, la taille du pot ou tapis 88 %. Paire moyenne : check 84 %. As hauteur : check 93 %. Le tirage couleur qui vient d’apparaître part à tapis 89 %.', 'À 40 BB, une mise du pot à la turn prépare le tapis à la river : c’est le moment de décider si ta main vaut trois rues.'] },
      { ask: 'Et quand un as tombe ?', h: 'Quand ta main change de rang : turn A♥', p: ['Même coup, mais la turn est l’A♥. Le bouton mise 48 % du temps. Sa top paire, maintenant une paire d’as, mise toujours.', 'Mais sa paire de rois est devenue une paire moyenne : elle checke 92 %. Une carte haute qui arrive peut transformer ta top paire du flop en main moyenne. Regarde ta main par rapport au nouveau tableau, pas à l’ancien.'] },
      { ask: 'Comment défendre à la turn ?', h: 'Face à une mise du pot à la turn', p: ['Sur la turn 2♦, face à une mise du pot, la grosse blinde se couche 49 %. Top paire : paie 87 %. Paire moyenne : paie 58 %, se couche 32 %. Petite paire : se couche 67 %. Sans rien : se couche 70 %, mais part à tapis 14 % en bluff.', 'Retiens : face à une grosse mise à la turn, la paire moyenne devient une décision serrée et la petite paire se couche.'] },
      { ask: 'Et si personne n’a misé au flop ?', h: 'Après un flop checké', p: ['Flop K♦ 8♠ 3♣ checké des deux côtés, turn 2♦. La grosse blinde mise 48 % du temps : avec ses paires moyennes, 80 %. Le check du bouton au flop a montré qu’il n’avait souvent pas de roi.', 'Si la grosse blinde checke encore, le bouton mise 69 % : c’est le moment de prendre le pot.'] },
      { ask: 'Et une carte qui complète des quintes ?', h: 'En chiffres : T♥ 9♠ 2♦, turn 8♦', p: ['Turn 8♦ après un tiers du pot payé au flop : le bouton mise 48 %. Overpaires et doubles paires misent le pot le plus souvent (83 à 93 %) ; les tirages quinte, qui ont maintenant beaucoup d’outs, misent 57 %. Les petites paires checkent 95 %.', 'Avec une turn blanche, 3♥, le bouton part plus souvent directement à tapis (28 %) : sa top paire y va 54 %.'] }
    ],
    mistake: 'Continuer à bluffer à la turn sur une carte qui aide clairement l’adversaire, juste parce qu’on a misé au flop.',
    retain: ['À la turn, le pot est gros : décide si ta main vaut trois rues.', 'Double barrel sur les cartes qui t’aident, avec des tirages ou des bloqueurs.', 'Surmise à la turn sur carte blanche quand tu as l’avantage des nuts ; face à elle, il faut environ 38 %.', 'Turn blanche : top paire mise gros, paire moyenne et as hauteur checkent.', 'Une carte haute peut faire de ta top paire une paire moyenne : relis ta main sur le nouveau tableau.', 'Face à une mise du pot à la turn : la top paire paie, la paire moyenne est serrée, la petite paire se couche.', 'Après un flop checké : la grosse blinde peut miser la turn avec ses paires moyennes.'],
    quiz: [
      { q: 'Tu as relancé préflop et misé au flop 8♠ 6♦ 2♣. Turn : A♥. Bon moment pour un deuxième barrel ?', o: ['Oui', 'Non'], a: 0, why: 'L’as améliore surtout la range du relanceur.' },
      { q: 'Flop K♠ 9♦ 4♣, turn 2♥, tu as un brelan de 9. Quelle taille est intéressante ?', o: ['Un quart du pot', 'Une surmise (1,2 à 1,5 pot)', 'Check', 'Tapis préflop'], a: 1, why: 'Carte blanche et avantage des nuts : la surmise maximise la valeur.' },
      { q: 'Face à une surmise de 1,5 fois le pot, il te faut environ…', o: ['25 %', '33 %', '38 %', '50 %'], a: 2, why: '1,5 ÷ (1 + 3) = 37,5 %.' },
      { q: 'Tu as AA sur Q♥ 8♥ 3♣, turn 5♥ (troisième cœur), sans cœur. Que fais-tu le plus souvent ?', o: ['Tapis', 'Grosse mise', 'Check et contrôle du pot', 'Surmise'], a: 2, why: 'La troisième carte de couleur change la hiérarchie : on ralentit.' },
      { q: 'Tu as checké le flop au bouton. Il checke la turn. Que fais-tu souvent ?', o: ['Check encore', 'Mise (delayed c-bet)', 'Tapis', 'Te coucher'], a: 1, why: 'Il a montré de la faiblesse deux fois : la mise retardée gagne souvent.' },
      { q: 'K♦ 8♠ 3♣, turn 2♦, tu as misé au flop avec K♣Q♣ (top paire). Le solveur à la turn…', o: ['checke', 'mise la taille du pot le plus souvent', 'mise un quart', 'se couche'], a: 1, why: 'Il mise toujours, la taille du pot ou tapis 88 % : il prépare le tapis à la river.' },
      { q: 'Même coup, mais la turn est l’A♥. Ta paire de rois…', o: ['mise encore plus gros', 'checke : elle est devenue une paire moyenne', 'fait tapis', 'se couche'], a: 1, why: 'Le solveur checke 92 % : face à l’as, la paire de rois est une main moyenne.' },
      { q: 'Turn 2♦, mise du pot en face, tu as une petite paire en grosse blinde :', o: ['tu paies toujours', 'tu te couches le plus souvent', 'tu relances', 'tu fais tapis'], a: 1, why: 'Elle se couche 67 % face à une mise du pot à la turn.' }
    ]
  };

  L[31] = {
    "minutes": 12,
    "key": [
      "Le SPR (tapis ÷ pot au flop) dit à l’avance quelles mains peuvent partir à tapis.",
      "Plus il est bas, plus une simple paire forte devient une main d’engagement."
    ],
    "sections": [
      {
        "ask": "Comment calcule-t-on le SPR ?",
        "h": "Le calcul",
        "p": [
          "SPR = tapis effectif restant ÷ pot au flop. Exemple : tu relances à 2,5 BB, le bouton sur-relance à 8 BB, tu paies. Pot au flop : 8 + 8 + 1,5 = 17,5 BB. Il te reste 92 BB : SPR ≈ 5.",
          "Dans un pot simple à 100 BB (relance + call), le SPR tourne autour de 17 ; en pot 3-bet, autour de 5 ; en pot 4-bet, autour de 2."
        ]
      },
      {
        "ask": "Que faire selon le SPR ?",
        "h": "Les repères d’engagement",
        "p": [
          "SPR inférieur à 3 : top paire bon kicker et mieux partent à tapis sans hésiter.",
          "SPR de 3 à 6 : overpaire et top paire forte s’engagent ; choisis ta taille pour arriver au tapis en deux mises.",
          "SPR de 6 à 13 : il faut double paire ou mieux pour mettre tout ton tapis.",
          "SPR au-dessus de 13 : les mains moyennes contrôlent le pot ; seuls les brelans, quintes et couleurs veulent tout jouer."
        ]
      },
      {
        "ask": "Et dans un pot 3-bet ?",
        "h": "Pots 3-bet : avec et sans initiative",
        "p": [
          "Avec l’initiative (tu as 3-bet), ta range est plus forte : c-bet fréquent et petit (25 à 33 % du pot) sur les boards avec as ou roi. Avec une valeur, prépare le tapis dès le flop.",
          "Sans l’initiative (tu as payé le 3-bet), ta range est plafonnée : tu aurais 4-bet AA et KK. Face à une grosse mise sur un board effrayant, ne paie pas tout."
        ]
      },
      {
        "ask": "Et la surmise dans tout ça ?",
        "h": "La surmise selon le SPR",
        "p": [
          "Avec un SPR bas (2 à 3), une surmise au flop met simplement tapis : c’est souvent la meilleure taille avec une main forte, car elle évite de laisser une carte gratuite.",
          "Avec un SPR haut, la surmise se garde pour la turn ou la river, quand tu as l’avantage des nuts."
        ]
      },
      {
        "ask": "Et avec l’ouverture du club à 2 BB ?",
        "h": "Le SPR avec les tailles du club",
        "p": [
          "Au club, on ouvre à 2 BB et la grosse blinde paie une ante. Pot au flop après une ouverture et un call de la grosse blinde : 2 + 2 + 0,5 + 1 = 5,5 BB.",
          "À 100 BB, il reste 98 BB : SPR d’environ 18. À 60 BB : environ 10. À 40 BB : environ 7. À 30 BB : environ 5.",
          "Lis ces chiffres avec les repères d’engagement ci-dessus : à 30 BB, une top paire forte suffit pour mettre tout ton tapis contre un seul adversaire ; à 100 BB, il faut beaucoup plus.",
          "Pour préparer le tapis en deux mises à 30 BB : mise la moitié du pot au flop (environ 3 BB), puis le pot à la turn (environ 11 BB) : il te reste à peine 12 BB, le tapis à la river ou dès la turn est naturel."
        ]
      }
    ],
    "mistake": "Jouer une top paire comme une main de check-call en pot 3-bet (SPR de 4) : tu perds la valeur et tu offres des cartes gratuites.",
    "retain": [
      "SPR = tapis restant ÷ pot au flop.",
      "Pot simple ≈ 17, pot 3-bet ≈ 5, pot 4-bet ≈ 2.",
      "SPR bas : les paires fortes s’engagent ; SPR haut : il faut double paire ou mieux."
    ],
    "quiz": [
      {
        "q": "Pot au flop 20 BB, il te reste 90 BB. SPR ?",
        "o": [
          "2,2",
          "4,5",
          "9",
          "20"
        ],
        "a": 1,
        "why": "90 ÷ 20 = 4,5."
      },
      {
        "q": "SPR de 2 en pot 4-bet avec top paire bon kicker. Tu…",
        "o": [
          "checkes et te couches",
          "engages ton tapis",
          "mises un quart du pot",
          "te couches à la première mise"
        ],
        "a": 1,
        "why": "SPR bas : top paire bon kicker est une main d’engagement."
      },
      {
        "q": "SPR de 15 avec top paire kicker moyen. Plan ?",
        "o": [
          "Tapis au flop",
          "Contrôler le pot",
          "Surmise",
          "Fold immédiat"
        ],
        "a": 1,
        "why": "SPR haut : les mains moyennes ne supportent pas trois grosses mises."
      },
      {
        "q": "SPR typique d’un pot 3-bet à 100 BB ?",
        "o": [
          "Environ 2",
          "Environ 5",
          "Environ 17",
          "Environ 30"
        ],
        "a": 1,
        "why": "Pot 3-bet : environ 17,5 BB au flop pour 92 BB restants."
      },
      {
        "q": "Tu as payé un 3-bet. Ta range est…",
        "o": [
          "plus forte que la sienne",
          "plafonnée",
          "polarisée vers les nuts",
          "identique"
        ],
        "a": 1,
        "why": "Tu aurais 4-bet tes meilleures mains."
      },
      {
        "q": "SPR typique d’un pot simple (relance et call) à 100 BB ?",
        "o": [
          "Environ 2",
          "Environ 5",
          "Environ 17",
          "Environ 50"
        ],
        "a": 2,
        "why": "Pot simple ≈ 17, pot 3-bet ≈ 5, pot 4-bet ≈ 2."
      },
      {
        "q": "SPR entre 6 et 13 : pour mettre tout ton tapis, il faut…",
        "o": [
          "une paire",
          "double paire ou mieux",
          "n’importe quelle top paire",
          "un tirage"
        ],
        "a": 1,
        "why": "Repère d’engagement du chapitre."
      },
      {
        "q": "SPR de 2 avec une main forte : la surmise au flop…",
        "o": [
          "est absurde",
          "met simplement tapis, et c’est souvent la meilleure taille",
          "est interdite",
          "se garde pour la river"
        ],
        "a": 1,
        "why": "Elle évite de laisser une carte gratuite."
      },
      {
        "q": "Au club, ouverture à 2 BB payée par la grosse blinde (avec son ante) : pot au flop ?",
        "o": [
          "3 BB",
          "4,5 BB",
          "5,5 BB",
          "8 BB"
        ],
        "a": 2,
        "why": "2 + 2 + 0,5 (petite blinde) + 1 (ante) = 5,5 BB."
      },
      {
        "q": "Même coup avec 30 BB de tapis : SPR environ ?",
        "o": [
          "2",
          "5",
          "10",
          "18"
        ],
        "a": 1,
        "why": "28 ÷ 5,5 ≈ 5."
      }
    ]
  };

  L[32] = {
    minutes: 13,
    links: [{ href: '#apresflop', label: 'S’entraîner : après le flop' }, { href: '#solveur', label: 'Le solveur : pots avec limpers' }],
    key: ['À plusieurs, quelqu’un a souvent touché : il faut une meilleure main pour miser et pour payer.', 'Les bluffs deviennent rares, la valeur se joue plus franchement, et les tirages max prennent de la valeur.'],
    sections: [
      { ask: 'Pourquoi le multiway change tout ?', h: 'Ce qui change à trois joueurs et plus', p: ['Au flop, un adversaire a au moins une paire une fois sur deux. Contre deux adversaires, sept fois sur dix. Contre trois, plus de huit fois sur dix (calcul sur des mains au hasard).', 'Conséquence : on bluffe beaucoup moins, et on mise pour la valeur avec des mains plus fortes. Une main qui gagne à deux peut perdre à quatre.'] },
      { ask: 'Combien vaut ma main à plusieurs ?', h: 'Ta part équitable', p: ['À quatre joueurs, chacun a droit à un quart du pot. Une main est bonne si elle gagne plus que sa part.', 'Avant le flop, contre des mains au hasard : AK gagne 66 % contre un adversaire mais 39 % contre trois. Dame-dame passe de 80 % à 54 %. Deux-deux tombe de 50 % à 22 %, et 8-7 assortis de 48 % à 26 %.', 'Les grosses paires restent largement au-dessus de leur part : relance-les pour réduire le nombre de joueurs. Les petites paires et les connecteurs assortis sont autour de leur part, mais gagnent des gros pots quand ils touchent : ils aiment entrer pas cher, à plusieurs.'] },
      { ask: 'Avec quelles mains entrer à plusieurs ?', h: 'Les mains qui aiment le multiway', p: ['Les petites paires (pour le brelan), les connecteurs assortis et les As assortis (pour la couleur max) gagnent des gros pots à plusieurs.', 'Les mains comme KJo, QTo ou A9o ont une équité correcte sur le papier (KJ : 34 % contre trois), mais elles perdent de l’argent : quand elles touchent une paire, elles sont souvent dominées, et elles font rarement une couleur ou une quinte.'] },
      { ask: 'Comment miser au flop à plusieurs ?', h: 'Le c-bet à plusieurs', p: ['Exemple, flop K♥ 7♣ 2♦ sans tirage. Top paire K-Q : 87 % contre un adversaire, encore 68 % contre trois. Tu mises pour la valeur.', 'Paire de 9 sous le roi : 73 % contre un adversaire, mais 40 % contre trois. À deux tu mises, à quatre tu checkes.', 'Dame-dame sur 9-5-2 : 81 % contre un, 55 % contre trois. Toujours une mise, mais prépare-toi à ralentir si on te relance.', 'Taille : la moitié aux deux tiers du pot, pour faire payer cher les tirages. Un petit c-bet à plusieurs fait payer tout le monde.'] },
      { ask: 'Et mes tirages ?', h: 'Les tirages à plusieurs', p: ['Un tirage couleur max (A♥5♥ sur K♥ 8♥ 3♣) garde 46 % contre trois adversaires : avec plusieurs joueurs dans le pot, la cote est excellente. Paie, et relance parfois pour grossir le pot quand tu as les outs max.', 'En revanche, le semi-bluff perd de sa force : avec trois joueurs, il est rare que tout le monde se couche. Mise ou relance tes tirages pour la valeur du pot, pas pour faire coucher.', 'Méfie-toi des petits tirages couleur : contre trois joueurs, une couleur à l’as ou au roi est souvent déjà là quand la tienne rentre.'] },
      { ask: 'Plusieurs joueurs limpent (en ligne ou dans un autre club). Je fais quoi ?', h: 'Isoler ou limper derrière', p: ['Avec une main forte (paires de 9 et plus, AK, AQ, AJ assortis, KQ assortis), relance pour isoler : 3 BB plus 1 BB par limper. Tu joueras contre un seul joueur, souvent le plus faible.', 'Avec une petite paire ou un connecteur assorti, limpe derrière : tu entres pas cher dans un pot à plusieurs, exactement ce que ces mains aiment. Plus il y a de limpers, plus c’est vrai.', 'Avec KJo, QTo ou A9o face à trois limpers : couche-toi ou relance, mais ne limpe pas. Ce sont les mains qui perdent le plus dans les pots à plusieurs.'] },
      { ask: 'Et quand quelqu’un mise devant moi ?', h: 'Face à une mise avec des joueurs derrière', p: ['Paie plus serré : un joueur derrière toi peut encore relancer. Avec un tirage, préfère les tirages max pour ne pas perdre un gros pot contre une meilleure couleur.', 'Au club, une mise dans un pot à quatre joueurs, c’est souvent une vraie main : les récréatifs bluffent rarement dans ces coups-là. Et une relance au flop à plusieurs, c’est presque toujours deux paires ou mieux.'] }
    ],
    mistake: 'C-better en bluff avec AK sans rien sur 9-8-6 à quatre joueurs : quelqu’un a presque toujours touché.',
    retain: ['À plusieurs, moins de bluffs, plus de valeur : contre trois joueurs, quelqu’un a une paire plus de huit fois sur dix.', 'Petites paires, connecteurs assortis et As assortis aiment le multiway ; les offsuit moyennes non.', 'Top paire bon kicker se mise encore à quatre ; une paire moyenne checke.', 'Tirage max : paie et grossis le pot ; semi-bluff moins efficace.', 'Face aux limpers : isole avec les mains fortes (3 BB + 1 par limper), limpe derrière avec les petites paires et les connecteurs assortis.'],
    quiz: [
      { q: 'Flop 9♠ 8♦ 6♣ à quatre joueurs, tu as A♥K♣ et tu as relancé. Que fais-tu le plus souvent ?', o: ['C-bet', 'Check', 'Tapis', 'Surmise'], a: 1, why: 'À quatre sur un board connecté, AK sans rien checke.' },
      { q: 'Quelle main préfère un pot à plusieurs joueurs ?', o: ['KJo', '6♥5♥', 'A9o', 'QTo'], a: 1, why: 'Les connecteurs assortis cherchent quinte et couleur, qui gagnent les gros pots.' },
      { q: 'À plusieurs, ta taille de c-bet de valeur est plutôt…', o: ['un quart du pot', 'la moitié à deux tiers du pot', 'deux fois le pot', 'un min-bet'], a: 1, why: 'Il faut faire payer cher les tirages.' },
      { q: 'Contre trois adversaires, à quelle fréquence au moins l’un d’eux a une paire ou mieux au flop ?', o: ['Une fois sur cinq', 'Une fois sur deux', 'Plus de huit fois sur dix', 'Toujours'], a: 2, why: 'Environ 82 % avec des mains au hasard en comptant les tableaux pairés, 75 % avec une paire faite avec ses propres cartes.' },
      { q: 'K♥ 7♣ 2♦, quatre joueurs. Tu as 9♠9♦. Que fais-tu ?', o: ['Mise de valeur', 'Check', 'Tapis', 'Surmise'], a: 1, why: 'Contre trois adversaires, ta paire ne gagne plus que 40 % : check.' },
      { q: 'Trois limpers devant toi au bouton, tu as 5♣5♦. Le plus souvent :', o: ['Relancer à 3 BB', 'Limper derrière', 'Tapis', 'Se coucher'], a: 1, why: 'Une petite paire aime entrer pas cher dans un pot à plusieurs.' },
      { q: 'Tirage couleur au 10, mise devant toi, deux joueurs derrière. Prudence parce que…', o: ['le pot est petit', 'une meilleure couleur est possible et on peut te relancer', 'les tirages ne touchent jamais', 'c’est interdit'], a: 1, why: 'À plusieurs, les tirages non max et la relance derrière coûtent cher.' },
      { q: 'À plusieurs adversaires, les bluffs…', o: ['augmentent', 'deviennent rares', 'sont obligatoires', 'ne changent pas'], a: 1, why: 'Quelqu’un a souvent touché.' }
    ]
  };

  L[33] = {
    "minutes": 13,
    "key": [
      "Un tournoi se joue en phases : on ne joue pas le début comme la bulle ou les places payées.",
      "Le gros tapis est une arme : il met la pression sur ceux qui ont le plus à perdre."
    ],
    "sections": [
      {
        "ask": "Comment jouer le début de tournoi ?",
        "h": "Le début : tapis profonds",
        "p": [
          "Avec 100 BB et plus (20 000 jetons à 100/200), on joue serré-agressif, on cherche les gros pots avec les grosses mains et on évite les gros bluffs.",
          "C’est la phase où les récréatifs donnent le plus de jetons : value bet franc, peu de bluffs contre eux."
        ]
      },
      {
        "ask": "Et quand les antes arrivent ?",
        "h": "Le milieu : les antes changent tout",
        "p": [
          "Avec la BB ante, le pot préflop passe de 1,5 BB à 2,5 BB : voler rapporte beaucoup plus. On élargit les ouvertures en fin de table et on défend plus large en BB.",
          "Ton tapis baisse souvent vers 25-40 BB : c’est la zone des chapitres 35 et 36, où le 3-bet devient un tapis."
        ]
      },
      {
        "ask": "Et l’approche de la bulle ?",
        "h": "L’approche de la bulle et la bulle",
        "p": [
          "Avant les places payées, les tapis moyens se crispent : c’est le moment de les voler. Les petits tapis doivent pousser avant d’être trop courts ; les gros tapis attaquent.",
          "Payer un tapis devient plus cher (chapitre 38) : resserre tes calls, sauf si tu es gros tapis face à un petit."
        ]
      },
      {
        "ask": "Comment jouer quand on a beaucoup de jetons ?",
        "h": "Le gros tapis",
        "p": [
          "Ouvre plus large, surtout quand les tapis moyens sont à ta gauche : ils ne peuvent pas te sur-relancer sans risquer leur tournoi.",
          "Évite les confrontations inutiles avec l’autre gros tapis : vous avez tous les deux beaucoup à perdre.",
          "Mets la pression sur la bulle par petites relances répétées : 2 à 2,2 BB suffisent."
        ]
      },
      {
        "ask": "Et une fois dans l’argent ?",
        "h": "Les places payées",
        "p": [
          "Juste après la bulle, beaucoup de joueurs se relâchent et poussent large : paie un peu plus large, car ils n’ont plus peur. Chaque palier de gains réactive ensuite la prudence ICM."
        ]
      },
      {
        "ask": "Comment je sais dans quelle phase je suis ?",
        "h": "Se situer : ton tapis compte plus que l’heure",
        "p": [
          "Les phases d’un tournoi ne se lisent pas à la pendule mais à ton tapis en grosses blindes. Au même moment, un joueur à 60 BB joue encore « au deep » pendant qu’un autre à 15 BB est déjà en push/fold.",
          "Regarde ton tapis divisé par la grosse blinde à chaque niveau. 40 BB et plus : jeu normal, chapitres 5 à 28. Entre 20 et 40 BB : chapitre 35. Entre 15 et 25 : chapitre 36. Sous 15 : chapitre 37. L’horloge du club affiche le tapis moyen : compare-toi à lui.",
          "Au club, avec des niveaux de 20 minutes et des blindes qui montent d’environ un tiers à chaque niveau, un tapis qui ne gagne aucun pot perd la moitié de sa valeur en grosses blindes en trois niveaux, soit une heure. C’est pour cela qu’il faut voler et défendre (au-dessus de 40 BB) avant d’être court."
        ]
      },
      {
        "ask": "Et quand je suis petit tapis ?",
        "h": "Jouer petit tapis sans paniquer",
        "p": [
          "Être court n’est pas une catastrophe : c’est une autre façon de jouer, plus simple. Tes décisions se résument à ouvrir-tapis ou fold, et les tables te disent quoi faire.",
          "Le piège, c’est d’attendre. Avec 12 BB, chaque tour de table coûte environ 2,5 BB : en trois tours sans jouer, tu es à 5 BB, et plus personne ne se couche devant ton tapis. Pousse quand tu as encore assez pour faire peur.",
          "Choisis ta cible : pousse de préférence quand les joueurs qui restent à parler sont des tapis moyens prudents, pas quand le gros tapis agressif est en grosse blinde."
        ]
      },
      {
        "ask": "Le gros tapis, il peut faire n’importe quoi ?",
        "h": "Le gros tapis : pression oui, cadeaux non",
        "p": [
          "Avoir beaucoup de jetons ne veut pas dire jouer toutes ses mains. Le gros tapis gagne en ouvrant souvent contre ceux qui ne peuvent pas se défendre (les tapis moyens, à la bulle surtout), pas en payant les tapis des petits avec n’importe quoi.",
          "Payer un petit tapis reste une décision de cote : contre un tapis de 8 BB, tu peux payer large, car perdre te coûte peu ; mais payer avec 7-2 « parce que j’ai des jetons » reste une erreur.",
          "Évite l’autre gros tapis : une confrontation entre vous deux ferait le bonheur de tout le reste de la table."
        ]
      }
    ],
    "mistake": "Jouer la bulle comme le début : payer un tapis à la limite avec un tapis moyen, alors que perdre te coûte bien plus que gagner ne te rapporte.",
    "retain": [
      "Début : serré-agressif, valeur contre les récréatifs.",
      "Antes : vole et défends plus large.",
      "Bulle : les tapis moyens se crispent, le gros tapis attaque, les calls se resserrent."
    ],
    "quiz": [
      {
        "q": "Avec la BB ante, le pot préflop vaut…",
        "o": [
          "1,5 BB",
          "2 BB",
          "2,5 BB",
          "3 BB"
        ],
        "a": 2,
        "why": "SB 0,5 + BB 1 + ante 1 = 2,5 BB."
      },
      {
        "q": "Tu es gros tapis à la bulle, les tapis moyens sont à ta gauche. Tu…",
        "o": [
          "ouvres plus large",
          "ne joues que AA",
          "limpes tout",
          "fais tapis à chaque main"
        ],
        "a": 0,
        "why": "Les tapis moyens ne peuvent pas te contrer sans risquer leur tournoi."
      },
      {
        "q": "Face à l’autre gros tapis, à la bulle, tu…",
        "o": [
          "cherches la confrontation",
          "évites les coups marginaux",
          "paies tout",
          "bluffes plus"
        ],
        "a": 1,
        "why": "Vous avez tous les deux beaucoup à perdre."
      },
      {
        "q": "Juste après la bulle, les adversaires poussent souvent plus large. Tu…",
        "o": [
          "paies un peu plus large",
          "paies plus serré",
          "ne changes rien",
          "te couches toujours"
        ],
        "a": 0,
        "why": "Ils n’ont plus peur, leurs ranges s’élargissent."
      },
      {
        "q": "En début de tournoi contre un récréatif, ton arme principale est…",
        "o": [
          "le bluff",
          "le value bet",
          "le limp",
          "le tapis préflop"
        ],
        "a": 1,
        "why": "Il paie trop : on mise pour la valeur."
      },
      {
        "q": "À 100 BB et plus, en début de tournoi, tu cherches…",
        "o": [
          "les gros bluffs",
          "les gros pots avec les grosses mains",
          "à pousser souvent",
          "à limper"
        ],
        "a": 1,
        "why": "Serré-agressif, value bet franc, peu de bluffs."
      },
      {
        "q": "Gros tapis à la bulle : quelle taille de relance pour mettre la pression ?",
        "o": [
          "2 à 2,2 BB, répétées",
          "Tapis à chaque fois",
          "5 BB",
          "Le limp"
        ],
        "a": 0,
        "why": "Des petites relances répétées suffisent."
      },
      {
        "q": "Petits tapis à l’approche de la bulle : ils doivent…",
        "o": [
          "attendre les places payées",
          "pousser avant d’être trop courts",
          "limper",
          "payer tout"
        ],
        "a": 1,
        "why": "Attendre les fait mourir aux blindes."
      },
      {
        "q": "Ce qui fixe ta phase de tournoi, c’est…",
        "o": [
          "l’heure",
          "ton tapis en grosses blindes",
          "le nombre de joueurs inscrits",
          "ta place au classement"
        ],
        "a": 1,
        "why": "Un joueur à 60 BB et un autre à 15 BB ne jouent pas la même phase au même moment."
      },
      {
        "q": "12 BB et tu attends une grosse main. Le risque ?",
        "o": [
          "Aucun",
          "Fondre sous les blindes et ne plus faire peur à personne",
          "Être disqualifié",
          "Gagner trop"
        ],
        "a": 1,
        "why": "Un tour coûte environ 2,5 BB : pousse quand ton tapis fait encore peur."
      }
    ]
  };

  L[38] = {
    "minutes": 14,
    "key": [
      "En tournoi, un jeton perdu vaut plus qu’un jeton gagné : la valeur en euros d’un tapis n’est pas proportionnelle aux jetons.",
      "L’ICM resserre surtout les calls ; les tapis en premier restent souvent rentables."
    ],
    "sections": [
      {
        "ask": "C’est quoi l’ICM ?",
        "h": "Le principe",
        "p": [
          "L’ICM (modèle de Malmuth-Harville) traduit des tapis en euros : chaque joueur a une chance de finir premier proportionnelle à son tapis, puis on répète pour les places suivantes.",
          "Exemple : trois joueurs à 1 000 jetons chacun, prix de 50, 30 et 20 € : chacun vaut 33,33 €. Doubler ton tapis ne double pas ta valeur."
        ]
      },
      {
        "ask": "Un exemple chiffré ?",
        "h": "Exemple à la bulle d’un Sit & Go",
        "p": [
          "Quatre joueurs, trois payés (50/30/20 €). Les tapis : 40, 14, 9 et 21 BB. Tu as 21 BB en grosse blinde, la SB pousse ses 9 BB avec environ 74 % des mains. Payer coûte 8 BB pour un pot final de 19 BB : en jetons, il te faut 42 % d’équité.",
          "Avec 8♣ 2♠ (33 %), fold évident. Avec J♦ 7♣ (45 %), payer gagnerait des jetons ; mais en euros, se coucher vaut 25,51 € et payer 25,10 € : la bulle transforme ce call rentable en fold. Avec A♠ 7♦ (57 %), payer vaut 27,11 € : tu paies."
        ]
      },
      {
        "ask": "Qui doit se méfier le plus ?",
        "h": "Qui subit la pression",
        "p": [
          "Les tapis moyens subissent le plus l’ICM : ils peuvent perdre gros et gagnent peu. Les gros tapis peuvent attaquer ; les très petits tapis, qui sont presque éliminés, peuvent prendre des risques.",
          "Le bubble factor mesure cette pression : 1 pour un gros tapis, 1,5 à 2 pour un tapis moyen. Un bubble factor de 2 signifie qu’il faut deux fois plus d’avantage pour payer."
        ]
      },
      {
        "ask": "Et quand on pousse en premier ?",
        "h": "Pousser reste rentable",
        "p": [
          "L’ICM resserre tes calls mais beaucoup moins tes tapis en premier : à la bulle, les autres joueurs se couchent davantage, ta fold equity augmente.",
          "Les tables du chapitre 37 sont calculées en jetons : près d’un palier, resserre tes calls de quelques points, garde tes tapis."
        ]
      },
      {
        "ask": "Et au club, où on gagne des points ?",
        "h": "L’ICM au club : points ou prix ?",
        "p": [
          "L’ICM sert quand chaque place rapporte une somme très différente : en tournoi à prix, la 3e place peut valoir trois fois la 8e. Il pousse alors à survivre.",
          "Au championnat du club, chaque place vaut un point de plus que la suivante (chapitre 40). Monter d’une place ne rapporte qu’un point, alors que la victoire en rapporte beaucoup plus que la 8e place. La pression ICM est donc faible : on peut jouer presque comme en jetons, et chercher la victoire.",
          "Si un tournoi du club distribue en plus des lots ou des prix aux premiers, l’ICM revient pour les places qui les reçoivent : à l’approche de ces places, resserre tes calls comme expliqué ci-dessus."
        ]
      }
    ],
    "mistake": "Payer un tapis « parce que la cote est bonne » à la bulle avec un tapis moyen : en euros, c’est souvent une erreur.",
    "retain": [
      "ICM : la valeur en euros n’est pas proportionnelle aux jetons.",
      "Les tapis moyens subissent le plus la bulle.",
      "L’ICM resserre surtout les calls ; les tapis en premier gagnent en fold equity."
    ],
    "quiz": [
      {
        "q": "Trois joueurs à tapis égaux, prix 50/30/20 €. Valeur de chacun ?",
        "o": [
          "50 €",
          "33,33 €",
          "30 €",
          "20 €"
        ],
        "a": 1,
        "why": "Symétrie : 100 € ÷ 3."
      },
      {
        "q": "Qui subit le plus la pression de la bulle ?",
        "o": [
          "Le gros tapis",
          "Le tapis moyen",
          "Le tout petit tapis",
          "Personne"
        ],
        "a": 1,
        "why": "Il peut perdre beaucoup et gagne peu."
      },
      {
        "q": "À la bulle, l’ICM resserre surtout…",
        "o": [
          "tes tapis en premier",
          "tes calls de tapis",
          "tes c-bets",
          "tes limps"
        ],
        "a": 1,
        "why": "Payer un tapis te met à risque d’élimination."
      },
      {
        "q": "Un bubble factor de 2 signifie que…",
        "o": [
          "tu dois payer deux fois plus",
          "il te faut beaucoup plus d’avantage pour payer",
          "tu as deux fois plus de jetons",
          "rien de spécial"
        ],
        "a": 1,
        "why": "Perdre coûte deux fois plus que gagner ne rapporte."
      },
      {
        "q": "Un call rentable en jetons peut-il être un fold en euros ?",
        "o": [
          "Oui",
          "Non"
        ],
        "a": 0,
        "why": "C’est l’effet de bulle."
      },
      {
        "q": "Quel tapis peut prendre le plus de risques à la bulle ?",
        "o": [
          "Le tapis moyen",
          "Le gros tapis (et le tout petit, presque éliminé)",
          "Personne",
          "Celui qui a le moins de cartes"
        ],
        "a": 1,
        "why": "Les tapis moyens subissent le plus l’ICM."
      },
      {
        "q": "À la bulle, ta fold equity quand tu pousses…",
        "o": [
          "baisse",
          "augmente",
          "disparaît",
          "ne change pas"
        ],
        "a": 1,
        "why": "Les autres joueurs se couchent davantage."
      },
      {
        "q": "Bubble factor d’un gros tapis ?",
        "o": [
          "Environ 1",
          "Environ 2",
          "Environ 5",
          "0"
        ],
        "a": 0,
        "why": "1 pour un gros tapis, 1,5 à 2 pour un tapis moyen."
      },
      {
        "q": "Au championnat du club (1 point par place), la pression ICM est…",
        "o": [
          "très forte",
          "faible : on joue presque comme en jetons",
          "nulle sauf en heads-up",
          "la même qu’en tournoi à prix"
        ],
        "a": 1,
        "why": "Chaque place ne vaut qu’un point : survivre rapporte peu."
      }
    ]
  };

  L[41] = {
    minutes: 15,
    key: ['En table finale, chaque place vaut de l’argent : on pense ICM avant chaque gros call.', 'En heads-up, les ranges s’élargissent énormément et la position décide de tout.'],
    sections: [
      { ask: 'Comment aborder la table finale ?', h: 'Les paliers de gains', p: ['Chaque élimination fait monter les gains des autres : la pression de la bulle revient à chaque palier. Repère qui est le plus petit tapis : tant qu’il est là, les tapis moyens doivent éviter les gros coups entre eux.'] },
      { ask: 'Que faire selon son tapis ?', h: 'Jouer selon son tapis', p: ['Petit tapis : cherche le bon spot pour pousser avant d’être trop court ; sous 10 BB, ta fold equity fond.', 'Tapis moyen : vole les blindes des gros tapis qui jouent serré, évite de payer les tapis des autres moyens.', 'Gros tapis : presse les moyens par des relances fréquentes et petites, évite le duel avec l’autre gros tapis.'] },
      { ask: 'Et le deal ?', h: 'Le deal ICM', p: ['Les joueurs peuvent s’accorder pour partager les gains selon les tapis (deal ICM ou chip chop). C’est ton choix : un deal réduit la variance, mais si tu es meilleur que tes adversaires, continuer peut rapporter plus.'] },
      { ask: 'Comment jouer le heads-up ?', h: 'Le heads-up', p: ['Le bouton est aussi la petite blinde : il parle en premier préflop et en dernier après le flop. Joue 75 à 85 % des mains au bouton à 25 BB et plus, et défends la grosse blinde très large (plus de 60 % face à une relance minimum).', 'Sous 15 BB, le heads-up se joue en tapis ou fold : les tables du chapitre 37 pour la SB et la BB sont exactes en heads-up.', 'Tout le détail du heads-up (préflop selon le tapis, grosse blinde, jeu après le flop, adaptation à l’adversaire, deal) est au chapitre 42.'] },
      { ask: 'Et les surmises qu’on voit en heads-up ?', h: 'La surmise en heads-up', p: ['En heads-up, les ranges sont si larges que les surmises sont beaucoup plus fréquentes : relance préflop au tapis à 15-20 BB, surmise au flop sur un board qui te favorise, surmise à la river avec les nuts ou un bluff à bloqueurs.', 'Pour te défendre, compte : face à une surmise de 1,5 pot, il te faut 37,5 %. Contre une range très large, une paire moyenne suffit souvent. Ne te couche pas par réflexe : en heads-up, la main moyenne est souvent la meilleure.'] },
      { ask: 'Comment jouer à trois joueurs ?', h: 'À trois joueurs', p: ['À trois, le bouton n’a que les deux blindes derrière lui : c’est exactement la situation du bouton à neuf quand tout le monde s’est couché. Il ouvre donc sa range de bouton : environ 43 % des mains à 40 BB et plus (range du club), 35 % entre 20 et 40 BB.', 'La petite blinde ouvre environ un tiers de ses mains face à la grosse blinde seule. Et les blindes reviennent tous les trois coups : attendre coûte trois fois plus cher qu’à neuf, alors élargis un peu.', 'En tapis ou fold, prends les tables du bouton et de la petite blinde : à 10 BB, le bouton pousse 44 % et la petite blinde 74 %.'] },
      { ask: 'Quels chiffres retenir en heads-up ?', h: 'Le heads-up en chiffres', p: ['En heads-up à moins de 15 BB, la petite blinde pousse : 65 % des mains à 15 BB, 74 % à 10 BB, 83 % à 5 BB. Roi-sept et dame-cinq dépareillés partent à tapis à 10 BB.', 'La grosse blinde paie le tapis : 41 % des mains à 15 BB, 56 % à 10 BB, 86 % à 5 BB. À 10 BB, roi-deux dépareillé paie ; valet-six se couche.', 'Ce sont les mêmes tables que « petite blinde contre grosse blinde » du chapitre 37 : en heads-up, elles s’appliquent telles quelles.'] },
      { ask: 'Et l’ICM à trois ?', h: 'L’ICM à trois joueurs', p: ['À trois, l’écart de prix entre la 3e et la 2e place pèse lourd. Le tapis moyen doit éviter de payer le tapis du gros quand le petit tapis risque de sauter : c’est là qu’il perd le plus.', 'Le gros tapis, lui, pousse très large sur le moyen. Utilise l’outil ICM de l’appli pour vérifier tes coups après la partie.'] }
    ],
    mistake: 'Jouer le heads-up comme une table pleine : se coucher trop souvent et laisser l’adversaire voler les blindes à chaque main.',
    retain: ['Chaque palier réactive l’ICM : les tapis moyens évitent les coups entre eux.', 'Heads-up : joue 75 à 85 % au bouton, défends la BB très large.', 'Face à une surmise en heads-up, compte l’équité requise et paie plus large qu’en table pleine.', 'À trois : le bouton ouvre sa range de bouton, la petite blinde un tiers de ses mains ; élargis un peu, les blindes reviennent vite.', 'Heads-up à 10 BB : la petite blinde pousse 74 %, la grosse blinde paie 56 %.'],
    quiz: [
      { q: 'En heads-up, qui est la petite blinde ?', o: ['Le joueur hors position', 'Le bouton', 'Personne', 'La grosse blinde'], a: 1, why: 'En heads-up, le bouton poste la petite blinde.' },
      { q: 'Part de mains à ouvrir au bouton en heads-up à 30 BB ?', o: ['20 %', '40 %', '75 à 85 %', '100 %'], a: 2, why: 'Il ne reste qu’un adversaire, la position et les blindes poussent à ouvrir très large.' },
      { q: 'En table finale, le petit tapis est encore là. Deux tapis moyens doivent…', o: ['s’affronter', 'éviter les gros coups entre eux', 'pousser à chaque main', 'faire un deal'], a: 1, why: 'L’élimination du petit tapis rapporterait à tous les deux.' },
      { q: 'Face à une surmise de 1,5 fois le pot en heads-up, équité requise ?', o: ['25 %', '33 %', '37,5 %', '50 %'], a: 2, why: '1,5 ÷ (1 + 3) = 37,5 %.' },
      { q: 'Un deal ICM…', o: ['est obligatoire', 'partage les gains selon les tapis, c’est ton choix', 'donne tout au chip leader', 'est interdit en ligne'], a: 1, why: 'C’est un accord entre joueurs.' },
      { q: 'À trois joueurs, le bouton ouvre environ comme…', o: ['l’UTG à neuf', 'le bouton à neuf', 'la grosse blinde', 'personne'], a: 1, why: 'Il n’a que les deux blindes derrière lui, comme le bouton à neuf quand tout le monde s’est couché.' },
      { q: 'Heads-up à 10 BB, la petite blinde pousse environ…', o: ['un tiers des mains', 'la moitié', 'trois mains sur quatre', 'toutes'], a: 2, why: '74 % des mains selon les tables d’équilibre.' },
      { q: 'Heads-up à 10 BB, en grosse blinde avec roi-deux dépareillé face au tapis :', o: ['tu te couches', 'tu paies', 'ça dépend de la couleur', 'tu relances'], a: 1, why: 'La grosse blinde paie 56 % des mains à 10 BB, roi-deux est dedans.' }
    ]
  };

  L[45] = {
    minutes: 14,
    key: ['Contre les récréatifs, le profit vient de la valeur, pas du bluff : ils paient trop.', 'On ajuste chaque profil : on mise gros contre ceux qui paient, on vole ceux qui se couchent.'],
    sections: [
      { ask: 'Comment gagner contre un récréatif qui paie tout ?', h: 'La calling station : de la valeur, encore de la valeur', p: ['Elle paie avec n’importe quelle paire jusqu’à la river. Mise pour la valeur sur trois rues avec top paire et mieux, et grossis tes mises : deux tiers du pot à la place d’un tiers.', 'Ne la bluffe jamais : elle paiera. Et quand elle relance, crois-la : une station qui relance a une grosse main.'] },
      { ask: 'Et contre le récréatif fantasque ?', h: 'Le fantasque : rester simple', p: ['Il limpe, relance au minimum, mise des tailles bizarres. Ses tailles parlent souvent : grosse mise, grosse main ; petite mise, main moyenne ou tirage.', 'Joue des ranges un peu plus serrées et simples, isole ses limps, mise pour la valeur, évite les bluffs élaborés en plusieurs rues qu’il ne comprendra pas.'] },
      { ask: 'Contre un large-passif ?', h: 'Le large-passif : isoler et miser', p: ['Il entre dans beaucoup de pots sans relancer. Isole ses limps (chapitre 8) et mise ensuite : il se couche quand il manque le flop, paie quand il touche.', 'Ses rares relances sont fortes : respecte-les.'] },
      { ask: 'Et contre les joueurs larges et agressifs ?', h: 'Le large-agressif et le maniac', p: ['Ils relancent et misent souvent. Paie plus large, laisse-les bluffer, piège avec tes mains fortes (check-call puis relance à la river).', 'Sur-relance (3-bet) plus pour la valeur avec une range plus large : 99+, AJ+, KQ. Ne bluffe pas un maniac : il paie par principe.'] },
      { ask: 'Comment lire une surmise au club ?', h: 'La surmise au club', p: ['Au club, une mise plus grosse que le pot est lue comme de la force : les nits et les joueurs prudents se couchent presque toujours. C’est un bon bluff contre eux, rarement contre une station.', 'Quand un récréatif surmise, c’est le plus souvent une très grosse main : couche les mains moyennes.'] },
      { ask: 'Que dit le solveur contre une calling station ?', h: 'En chiffres : contre une calling station', p: ['Dans le solveur de l’appli, coup « Bouton contre une calling station » : la grosse blinde est figée sur un jeu de station (elle paie beaucoup trop), et le solveur cherche la meilleure façon de l’exploiter. Flop K♥ Q♦ 6♠, 40 BB.', 'Contre un joueur normal, le bouton bluffe 38 % de ses mains sans rien. Contre la station : 0 %. Sa top paire part directement à tapis au flop, 100 % du temps. Ses paires moyennes aussi, une fois sur deux.', 'Face à une mise de trois quarts du pot, une grosse blinde normale paie 52 % ; la station paie 83 %. Elle paie trop : on ne bluffe jamais, et on mise le plus gros possible pour la valeur.'] },
      { ask: 'Et contre un nit ?', h: 'En chiffres : contre un nit', p: ['Coup « Bouton contre un nit » : la grosse blinde est figée sur un jeu trop serré. Même flop K♥ Q♦ 6♠.', 'Le bouton mise 92 % de ses mains, presque toujours 1,25 fois le pot, y compris toutes ses mains sans rien. Face à trois quarts du pot, le nit ne paie que 32 %, contre 52 % pour un joueur normal.', 'Contre un nit, on bluffe beaucoup, gros, et on respecte ses relances : quand il paie ou relance, il a une vraie main.'] },
      { ask: 'Comment je m’entraîne contre eux ?', h: 'S’entraîner contre les joueurs du club', p: ['Note chaque habitué dans Analyser › Adversaires du club, avec son profil. Ensuite, S’entraîner › Jouer une partie, adversaires « Mes adversaires du club » : ils prennent place à la table avec le profil que tu leur as donné.', 'Et dans le solveur, le groupe « Contre un récréatif » montre ces exploitations main par main.'] }
    ],
    mistake: 'Bluffer une calling station à la river parce que « le board fait peur » : elle paie avec sa paire de 4.',
    retain: ['Station : value bet gros sur trois rues, zéro bluff.', 'Fantasque et large-passif : isole, reste simple, lis ses tailles.', 'Large-agressif et maniac : paie plus large, piège, 3-bet de valeur plus large.', 'Contre une station : zéro bluff, la top paire va au tapis, mise le plus gros possible pour la valeur.', 'Contre un nit : bluffe souvent et gros, respecte ses relances.'],
    quiz: [
      { q: 'Contre une calling station, avec top paire, tu mises…', o: ['petit pour la garder', 'gros sur trois rues', 'jamais', 'seulement à la river'], a: 1, why: 'Elle paie trop : la valeur se prend en grosses mises.' },
      { q: 'Une station relance ta mise à la turn. Elle a le plus souvent…', o: ['un bluff', 'une grosse main', 'un tirage', 'rien'], a: 1, why: 'Les stations relancent rarement sans main forte.' },
      { q: 'Contre un maniac, ta range de 3-bet de valeur…', o: ['se resserre', 'reste la même', 's’élargit', 'disparaît'], a: 2, why: 'Il ouvre très large : tes mains moyennes-fortes sont en avance.' },
      { q: 'Un récréatif fait une surmise à la river. Avec une paire moyenne, tu…', o: ['paies toujours', 'te couches le plus souvent', 'relances', 'fais tapis'], a: 1, why: 'Au club, la surmise d’un récréatif est presque toujours une grosse main.' },
      { q: 'Contre un nit, une surmise en bluff est…', o: ['inutile', 'souvent efficace', 'interdite', 'toujours payée'], a: 1, why: 'Les nits se couchent face à la force.' },
      { q: 'Contre une calling station, sur K♥ Q♦ 6♠, le solveur bluffe avec ses mains sans rien…', o: ['38 % du temps', 'jamais', 'toujours', 'une fois sur deux'], a: 1, why: 'Elle paie trop : un bluff ne rapporte rien.' },
      { q: 'Contre une station, avec une top paire au flop, le solveur…', o: ['checke', 'mise un tiers', 'part à tapis', 'se couche'], a: 2, why: 'Top paire à tapis 100 % : elle paiera avec pire.' },
      { q: 'Contre un nit, sur K♥ Q♦ 6♠, le bouton mise…', o: ['presque jamais', 'environ la moitié du temps', 'plus de 9 fois sur 10, gros', 'seulement avec un brelan'], a: 2, why: 'Le nit se couche trop : 92 % de mises, presque toutes à 1,25 fois le pot.' }
    ]
  };

  L[48] = {
    "minutes": 12,
    "key": [
      "Chaque session se transforme en deux ou trois points de travail précis.",
      "On revoit les mains où l’on a hésité, pas seulement celles qu’on a perdues."
    ],
    "sections": [
      {
        "ask": "Quelles mains revoir ?",
        "h": "Choisir les mains",
        "p": [
          "D’abord les mains où tu as hésité : c’est le signe le plus sûr d’une zone floue. Ensuite les tapis et les gros pots, gagnés ou perdus. Enfin les mains où tu t’es écarté de ta range.",
          "Dans l’appli, le tracker les classe pour toi : tapis, gros pots, mains hors range."
        ]
      },
      {
        "ask": "Comment analyser une main ?",
        "h": "La grille de quatre questions",
        "p": [
          "1. Quelle était ma range dans ce spot, et ma main en faisait-elle partie ? 2. Que représente l’adversaire avec sa ligne, vu son profil ? 3. Si j’avais vu ses cartes, aurais-je joué autrement, et quel indice aurait dû m’alerter ? 4. Puis-je dire en une phrase pourquoi j’ai joué ainsi ?",
          "Si tu ne peux pas répondre à la quatrième, c’était un réflexe, pas une décision."
        ]
      },
      {
        "ask": "Un exemple complet ?",
        "h": "Une revue pas à pas",
        "p": [
          "Main : tu as A♠Q♦ en UTG et tu te couches. 1. Ta range UTG (club) ouvre AQo : la main en faisait partie. 2. Personne n’avait encore agi. 3. Pas d’information contraire. 4. Raison : « peur d’être relancé ». Ce n’est pas une raison de poker.",
          "Point de travail : « ouvrir toute ma range UTG, y compris AQo ». La séance du jour le reprendra."
        ]
      },
      {
        "ask": "Et le solveur ?",
        "h": "Quand utiliser le solveur",
        "p": [
          "Le solveur répond à « est-ce que je m’écarte de l’équilibre ici ? », pas à « quelles sont les bases ? ». Utilise-le en dernier, sur une décision précise, une fois que tes ranges sont automatiques."
        ]
      },
      {
        "ask": "Comment l’appli m’aide pour la revue ?",
        "h": "La revue avec le bilan par tournoi",
        "p": [
          "Après un tournoi en ligne, importe tes mains (Analyser). Dans l’onglet Tournois, touche le tournoi : tu as son bilan.",
          "Commence par le pourcentage « suivi de ta range » : au-dessus de 85 %, ta préparation tient ; entre 70 et 85 %, quelques écarts à revoir ; en dessous, c’est la priorité de la semaine.",
          "Ensuite, la courbe de ton tapis : repère le moment où il a fondu. Était-ce un coup perdu à l’abattage (souvent de la variance) ou une suite de petits pots abandonnés (souvent un problème de jeu) ?",
          "Enfin, les coups clés : choisis-en deux, passe-les dans la grille de quatre questions, et écris ta conclusion dans le commentaire de la main. Si tu as un doute, envoie-les à Lionel."
        ]
      },
      {
        "ask": "Et pour un tournoi du club ?",
        "h": "La revue d’un tournoi du club",
        "p": [
          "Au club, pas d’historique automatique : note les coups pendant la soirée (une ligne suffit : « 9-9 au CO, tapis du bouton, j’ai payé ») ou juste après dans Club › Mains du club.",
          "Le lendemain, reprends chaque coup avec la grille. Les coups où tu as hésité sont les plus utiles : c’est là que ta range ou ta lecture n’est pas encore claire.",
          "Une fois par mois, relis tes notes : si le même type de coup revient trois fois, c’est ton point de travail du mois. Va chercher le chapitre correspondant et l’exercice qui l’entraîne."
        ]
      }
    ],
    "mistake": "Ne revoir que les gros pots perdus : on juge sur le résultat (une mauvaise carte) au lieu de la décision.",
    "retain": [
      "Revois d’abord les mains où tu as hésité, puis les gros pots.",
      "Quatre questions : ma range, sa ligne, ce que j’aurais fait en voyant ses cartes, ma raison en une phrase.",
      "Termine chaque revue par deux ou trois points de travail."
    ],
    "quiz": [
      {
        "q": "Quelles mains revoir en priorité ?",
        "o": [
          "Les gros pots perdus seulement",
          "Celles où tu as hésité",
          "Les mains gagnées",
          "Aucune"
        ],
        "a": 1,
        "why": "L’hésitation signale une zone à travailler."
      },
      {
        "q": "Tu ne peux pas dire pourquoi tu as payé. C’était…",
        "o": [
          "une bonne décision",
          "un réflexe",
          "un bluff",
          "une lecture"
        ],
        "a": 1,
        "why": "Sans raison formulable, c’est un réflexe."
      },
      {
        "q": "Le solveur sert surtout à…",
        "o": [
          "apprendre les bases",
          "vérifier une décision précise une fois les bases acquises",
          "remplacer la revue",
          "choisir ses tournois"
        ],
        "a": 1,
        "why": "Il mesure l’écart à l’équilibre."
      },
      {
        "q": "Une revue se termine par…",
        "o": [
          "un score",
          "deux ou trois points de travail",
          "rien",
          "une nouvelle range"
        ],
        "a": 1,
        "why": "L’objectif est de transformer la session en travail ciblé."
      },
      {
        "q": "Après les mains où tu as hésité, que revoir ?",
        "o": [
          "Rien d’autre",
          "Les tapis et les gros pots, puis les mains hors range",
          "Seulement les mains gagnées",
          "Les mains des autres"
        ],
        "a": 1,
        "why": "C’est l’ordre de priorité de la revue."
      },
      {
        "q": "Revue : tu as couché AQo en UTG « par peur d’être relancé ». Le point de travail ?",
        "o": [
          "Jeter AQo",
          "Ouvrir toute ma range UTG, y compris AQo",
          "Limper AQo",
          "Ne plus jouer UTG"
        ],
        "a": 1,
        "why": "AQo fait partie de la range du club dès la première place."
      },
      {
        "q": "Première question de la grille de revue ?",
        "o": [
          "Combien j’ai perdu ?",
          "Quelle était ma range, et ma main en faisait-elle partie ?",
          "Qui a gagné ?",
          "Quelle heure était-il ?"
        ],
        "a": 1,
        "why": "La grille commence par ta range."
      },
      {
        "q": "Qui classe les mains à revoir dans l’appli ?",
        "o": [
          "Le tracker (tapis, gros pots, mains hors range)",
          "Personne",
          "Le chrono",
          "Le championnat"
        ],
        "a": 0,
        "why": "Analyser classe les mains pour toi."
      },
      {
        "q": "Dans le bilan d’un tournoi, ton « suivi de ta range » est de 65 %. C’est…",
        "o": [
          "excellent",
          "correct",
          "la priorité de travail de la semaine",
          "sans importance"
        ],
        "a": 2,
        "why": "Sous 70 %, trop d’écarts : c’est là qu’il faut travailler."
      },
      {
        "q": "Le même type de coup revient trois fois dans tes notes du mois. Tu…",
        "o": [
          "l’ignores",
          "en fais ton point de travail du mois",
          "arrêtes de jouer ce coup",
          "changes de range"
        ],
        "a": 1,
        "why": "Un coup qui revient, c’est une fuite à corriger en priorité."
      }
    ]
  };

























  // assemblage
  /* Podcasts réécrits pour l’oral (v2.0.0-p) */
  L[1].podcast = [
    ['J', 'Salut Yo !'],
    ['Y', 'Salut ! Premier épisode : on pose les bases. Et je commence par une question toute simple. D’où vient l’argent, au poker ?'],
    ['J', 'Des bonnes cartes ?'],
    ['Y', 'C’est ce que tout le monde pense. Mais sur une soirée, tout le monde reçoit à peu près les mêmes cartes. Les as, tu les auras autant que ton voisin.'],
    ['J', 'Alors ça vient d’où ?'],
    ['Y', 'Des erreurs des autres. Un auteur américain, David Sklansky, l’a dit comme ça. Imagine que tes cartes soient retournées sur la table. Ton adversaire jouerait parfaitement. Tout ce qu’il fait de différent sans les voir, c’est de l’argent pour toi.'],
    ['J', 'Donne-moi un exemple.'],
    ['Y', 'Tu as une paire de rois. Ton voisin a dame-valet. Il paie ta mise au flop, à la turn, à la river. S’il voyait tes rois, il se serait couché tout de suite. Chaque mise qu’il paie, c’est son erreur, et ton gain.'],
    ['J', 'Et l’inverse ?'],
    ['Y', 'Même chose. Il se couche alors qu’il était devant : gain pour toi. Il bluffe alors que tu as un brelan : gain pour toi. Et quand c’est toi qui fais ces erreurs, c’est lui qui gagne. Ton travail, c’est d’en faire moins que les autres.'],
    ['J', 'D’accord. Et quel style il faut avoir pour ça ?'],
    ['Y', 'Deux questions décrivent un joueur. Combien de mains il joue : serré ou large. Et comment il les joue : passif s’il paie, agressif s’il mise et relance.'],
    ['J', 'Ça fait quatre joueurs.'],
    ['Y', 'Quatre profils, oui. Serré et passif : le roc. Il attend, il paie, il ne gagne que quand il touche. Large et passif : la station. Il paie tout, c’est lui qui perd le plus. Large et agressif : le LAG, redoutable s’il joue très bien après le flop. Et serré-agressif : le TAG. C’est notre base.'],
    ['J', 'Pourquoi agressif ? Payer, c’est moins risqué, non ?'],
    ['Y', 'C’est l’inverse. Quand tu paies, tu n’as qu’une façon de gagner : avoir la meilleure main à la fin. Quand tu mises, tu en as deux. La meilleure main, ou faire coucher l’adversaire.'],
    ['J', 'Même avec rien ?'],
    ['Y', 'Même avec rien. Tu as raté le flop, lui aussi. Si vous checkez tous les deux, c’est pile ou face à l’abattage. Si tu mises, il se couche souvent. Tu ramasses le pot sans montrer tes cartes.'],
    ['J', 'Et je joue serré pour toujours ?'],
    ['Y', 'Non. Un joueur trop serré gagne au début, puis les blindes le mangent. Au club, tu pars avec vingt mille jetons, blindes cinquante, cent. Ça fait deux cents grosses blindes.'],
    ['J', 'C’est énorme.'],
    ['Y', 'Au début, oui. Mais sans gagner de coup, à deux cents, quatre cents, il ne t’en reste que cinquante. Et à mille, deux mille, en fin de soirée, plus que dix. Attendre les as, ça ne suffit pas.'],
    ['J', 'Alors on fait quoi ?'],
    ['Y', 'Trois leviers, qu’on travaille dans tout le cours. La position : ouvrir plus large au cut-off et au bouton. L’agression : voler les blindes et défendre la sienne. Et l’adaptation : jouer différemment contre chaque adversaire.'],
    ['J', 'Dernière question. Comment je sais si j’ai bien joué, si je perds quand même ?'],
    ['Y', 'Très bonne question. On ne juge jamais une décision sur le résultat. On la juge sur sa moyenne, ce qu’on appelle l’espérance. Tu paies un tapis avec as-as contre roi-roi : tu gagnes quatre-vingt-deux fois sur cent. Si tu perds ce soir, ta décision reste excellente.'],
    ['J', 'Et pour un call ordinaire ?'],
    ['Y', 'On compte. Il y a trois mille dans le pot, tu dois payer mille, et tu penses gagner trente pour cent du temps. Sur dix coups pareils, tu gagnes trois fois trois mille : neuf mille. Tu perds sept fois mille : sept mille.'],
    ['J', 'Donc je gagne deux mille sur dix coups.'],
    ['Y', 'Deux cents par coup en moyenne. Ce call est bon, même si tu perds sept fois sur dix. C’est ça, penser en espérance.'],
    ['J', 'Et l’erreur la plus fréquente ?'],
    ['Y', 'Confondre serré et passif. Jouer peu de mains, mais en payant au lieu de relancer. Tu cumules les défauts : peu de coups, et une seule façon de gagner.'],
    ['J', 'On fait le quiz ?'],
    ['Y', 'Première question. Quand tu mises, combien as-tu de façons de gagner ?'],
    ['P', 5],
    ['J', 'Deux. La meilleure main, ou il se couche.'],
    ['Y', 'Parfait. Deuxième question. Un joueur qui joue beaucoup de mains et paie tout, c’est quel profil ?'],
    ['P', 5],
    ['J', 'La station.'],
    ['Y', 'Bravo. Troisième question. Tu paies un tapis avec as-as, tu perds contre roi-roi. Ta décision était bonne ou mauvaise ?'],
    ['P', 5],
    ['J', 'Bonne. Elle gagne quatre-vingt-deux fois sur cent.'],
    ['Y', 'Exactement. On résume. Tu gagnes grâce aux erreurs des autres. Ta base, c’est serré-agressif : peu de mains, en relançant. Les blindes montent, alors on travaille la position, l’agression et l’adaptation. Et on juge la décision, jamais le résultat. À bientôt !']
  ];

  L[2].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, les positions.'],
    ['Y', 'Salut ! Oui. Et je vais te convaincre d’une chose : ta place à la table compte presque autant que tes cartes.'],
    ['J', 'Carrément ?'],
    ['Y', 'Carrément. Mais d’abord, on fait le tour de la table à neuf. Dans l’ordre où on parle avant le flop. Tu me les donnes ?'],
    ['J', 'Je crois que le premier, c’est UTG.'],
    ['Y', 'Oui. Juste à gauche de la grosse blinde. Ensuite ?'],
    ['J', 'UTG plus un… puis MP ?'],
    ['Y', 'C’est ça. Puis le lojack, le hijack, le cut-off, le bouton. Et enfin les deux blindes. La petite, puis la grosse, qui parle en dernier avant le flop.'],
    ['J', 'Et après le flop, c’est pareil ?'],
    ['Y', 'Non, l’ordre change. La petite blinde parle en premier. Et le bouton parle toujours en dernier.'],
    ['J', 'C’est pour ça qu’on dit que le bouton est la meilleure place.'],
    ['Y', 'Voilà. À chaque tour, il voit ce que tout le monde a fait avant de décider.'],
    ['J', 'C’est si important que ça ?'],
    ['Y', 'Imagine. Tu as une paire moyenne au flop. Tu parles en premier. Tu dois deviner : je mise, je checke ?'],
    ['J', 'Et si je parle en dernier ?'],
    ['Y', 'Ton adversaire t’a déjà donné une information. Il checke ? C’est peut-être de la faiblesse, tu peux miser. Il mise gros ? Tu te couches sans avoir rien mis de plus.'],
    ['J', 'Je contrôle le coup, en fait.'],
    ['Y', 'Exactement. Tu contrôles la taille du pot. Tu prends des cartes gratuites quand tu tires. Tu bluffes au bon moment.'],
    ['J', 'Donc j’ouvre plus de mains au bouton.'],
    ['Y', 'Beaucoup plus. Prends as-neuf dépareillé. En UTG, il reste huit joueurs derrière toi. Il y a de bonnes chances que l’un d’eux ait mieux : as-dix, as-valet, une paire.'],
    ['J', 'Et au bouton ?'],
    ['Y', 'Il ne reste que les deux blindes. Tu ouvres sans hésiter. Et tu joueras après elles à chaque tour.'],
    ['J', 'Au club, en fin de tournoi, on est rarement neuf à table.'],
    ['Y', 'Très bonne remarque. Et c’est le point le plus important de l’épisode. Quand la table se vide, les noms des places restent. Mais la réalité change.'],
    ['J', 'C’est-à-dire ?'],
    ['Y', 'À six joueurs, celui qui parle en premier n’a que cinq joueurs derrière lui. Il joue à peu près comme un lojack à neuf. Pas comme un UTG.'],
    ['J', 'Donc je ne joue pas UTG à six comme UTG à neuf.'],
    ['Y', 'Surtout pas. La règle simple : ne regarde pas le nom de ta place. Compte les joueurs qui parlent après toi.'],
    ['J', 'Huit derrière, je suis très serré. Deux derrière, j’ouvre large.'],
    ['Y', 'Parfait. D’ailleurs, l’appli lit tes historiques de mains en ligne comme ça.'],
    ['J', 'Et les blindes ? Elles ont un avantage ?'],
    ['Y', 'Avant le flop, oui. Elles parlent en dernier, et elles ont déjà mis des jetons. Donc elles ont une bonne cote pour payer.'],
    ['J', 'Et après ?'],
    ['Y', 'Après le flop, elles parlent en premier pendant tout le coup. C’est pour ça qu’on perd des jetons dans les blindes, sur le long terme. Le but, ce n’est pas d’y gagner. C’est d’y perdre le moins possible.'],
    ['J', 'Tu me racontes une main ?'],
    ['Y', 'Tu es au cut-off avec roi-valet de cœur. Tout le monde s’est couché. Tu ouvres à deux grosses blindes, comme au club. La grosse blinde paie.'],
    ['J', 'Et le flop ?'],
    ['Y', 'Dame, sept, trois. Pas de cœur. Elle checke. Qu’est-ce que tu sais, toi ?'],
    ['J', 'Qu’elle n’a pas misé. Je peux miser petit pour prendre le pot. Ou checker et voir la turn gratuitement.'],
    ['Y', 'Voilà. Maintenant, inverse les places. C’est toi la grosse blinde, avec roi-valet. Tu dois parler en premier.'],
    ['J', 'Et là, c’est moi qui devine.'],
    ['Y', 'Même main, même flop. Mais un coup beaucoup plus dur.'],
    ['J', 'Mais dans un coup à trois ou quatre, je m’y perds. Comment je sais qui parle en premier après le flop ?'],
    ['Y', 'Une méthode, toujours la même. Tu pars de la gauche du bouton, et tu tournes dans le sens des aiguilles d’une montre. Petite blinde, grosse blinde, UTG, et ainsi de suite jusqu’au bouton.'],
    ['J', 'Et ceux qui se sont couchés ?'],
    ['Y', 'Tu les oublies. Tu ne gardes que les joueurs encore dans le coup. Le premier de ta liste parle en premier. Le dernier parle en dernier : c’est lui qui a la position.'],
    ['J', 'Donne-moi un exemple.'],
    ['Y', 'Le MP ouvre. Le bouton paie, la grosse blinde paie. Au flop, qui commence ?'],
    ['J', 'La grosse blinde. Puis le MP. Puis le bouton.'],
    ['Y', 'Exact. Et remarque : le MP, qui a ouvert, est coincé au milieu. Il parle après la grosse blinde, mais avant le bouton.'],
    ['J', 'Et si le bouton se couche avant le flop ?'],
    ['Y', 'Alors c’est le joueur le plus proche du bouton qui devient le dernier. Le hijack ouvre, le cut-off paie, le bouton se couche : c’est le cut-off qui a la position.'],
    ['J', 'Et entre les deux blindes ?'],
    ['Y', 'La petite blinde parle toujours en premier après le flop. Donc en blinde contre blinde, c’est la grosse blinde qui a la position.'],
    ['J', 'Et l’ordre change à la turn ?'],
    ['Y', 'Jamais. Il reste le même jusqu’à la river. Si quelqu’un se couche en route, tu le sautes, c’est tout. Seule exception à connaître : en tête-à-tête, le bouton est aussi la petite blinde. Il parle en premier avant le flop, et en dernier après.'],
    ['J', 'Compris.'],
    ['Y', 'Allez, le quiz ?'],
    ['J', 'Go.'],
    ['Y', 'Première question. Qui parle en dernier après le flop ?'],
    ['P', 5],
    ['J', 'Le bouton.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. À six joueurs, le premier à parler ressemble à quelle place à neuf ?'],
    ['P', 5],
    ['J', 'Au lojack.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Le hijack ouvre, seule la grosse blinde paie. Qui parle en premier au flop ?'],
    ['P', 5],
    ['J', 'La grosse blinde. Le hijack a la position.'],
    ['Y', 'Exactement.'],
    ['Y', 'Quatrième question. Pour choisir ta range, tu regardes quoi ?'],
    ['P', 5],
    ['J', 'Le nombre de joueurs qui parlent après moi.'],
    ['Y', 'Parfait. On résume. Avant le flop, UTG parle en premier. Après, le bouton parle en dernier. Parler en dernier, c’est voir avant de décider. On ouvre de plus en plus large en approchant du bouton. Et à table courte, on compte les joueurs derrière soi. À bientôt !']
  ];

  L[3].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, le club. Ça, je connais !'],
    ['Y', 'Salut ! Tu connais l’ambiance. Mais le jeu au club n’est pas le même qu’en ligne. On commence par le rythme. Combien de mains on joue en une heure, au club ?'],
    ['J', 'Je dirais… quarante ?'],
    ['Y', 'Plutôt vingt-cinq à trente. Il faut mélanger, distribuer, compter les jetons, attendre ceux qui réfléchissent.'],
    ['J', 'Et en ligne ?'],
    ['Y', 'Soixante à quatre-vingts. Et maintenant, le point clé. Avec des niveaux de vingt minutes, tu vois combien de mains par niveau ?'],
    ['J', 'Vingt-cinq par heure… donc huit ou neuf ?'],
    ['Y', 'Huit à dix. C’est très peu. Ça veut dire que les blindes montent vite par rapport aux mains que tu reçois.'],
    ['J', 'Donc si j’attends les as…'],
    ['Y', 'Tu peux traverser trois niveaux sans les voir. Et pendant ce temps, ton tapis fond.'],
    ['J', 'Donc il faut jouer plus de mains.'],
    ['Y', 'Pas n’importe lesquelles. Il faut voler et défendre plus tôt. Prendre les pots faciles. Quand tout le monde se couche jusqu’à toi au cut-off ou au bouton, tu ouvres ta range de vol.'],
    ['J', 'Et en grosse blinde ?'],
    ['Y', 'Face à une petite relance à deux grosses blindes, tu défends plus large. Tu as une très bonne cote. On le verra au chapitre sept.'],
    ['J', 'Et les joueurs, ils sont différents d’en ligne ?'],
    ['Y', 'Oui. En moyenne, une table de club paie plus. Et elle sur-relance rarement en bluff.'],
    ['J', 'Et chez nous, on n’a pas le droit de limper.'],
    ['Y', 'Exact. Au club, le limp est interdit à table pleine. Une seule exception : quand tout le monde s’est couché jusqu’à la petite blinde, elle peut compléter face à la grosse blinde. Pareil en tête-à-tête. Sinon, on ouvre en relançant, ou on se couche. Le chapitre huit, sur les limpers, te servira en ligne ou dans d’autres clubs.'],
    ['Y', 'Et autre chose : quand un joueur récréatif fait une grosse relance, ou une grosse mise à la river, c’est presque toujours une vraie main.'],
    ['J', 'Alors je m’adapte comment ?'],
    ['Y', 'Trois réglages. Un : tu mises gros pour la valeur, parce qu’ils paient. Deux : tu bluffes moins, pour la même raison. Trois : tu respectes les grosses mises des joueurs prudents.'],
    ['J', 'Je te raconte une main de l’autre soir ?'],
    ['Y', 'Vas-y.'],
    ['J', 'J’avais as-roi au cut-off. Le hijack avait ouvert. J’ai juste payé. Je ne voulais pas me faire relancer.'],
    ['Y', 'Et ensuite ?'],
    ['J', 'Le bouton et la grosse blinde ont payé aussi. On était quatre au flop. J’ai raté. J’ai lâché.'],
    ['Y', 'Voilà le prix du call. Avec as-roi face à une ouverture, tu sur-relances. À peu près trois fois sa relance.'],
    ['J', 'Et ça change quoi ?'],
    ['Y', 'Souvent, tu prends le pot tout de suite. Sinon, tu joues contre un seul adversaire, avec la meilleure main et l’initiative. À quatre au flop, as-roi hauteur as ne vaut plus grand-chose.'],
    ['J', 'Compris. Et l’autre jour, on m’a compté un call alors que je voulais relancer.'],
    ['Y', 'C’est la règle de la mise en une seule fois. Si tu poses tes jetons en plusieurs fois sans rien dire, on peut compter seulement le premier geste.'],
    ['J', 'Donc je fais comment ?'],
    ['Y', 'Soit tu annonces « relance » avant de toucher tes jetons. Soit tu poses le montant complet d’un seul geste. Et tu parles à ton tour, jamais avant.'],
    ['J', 'Et les tells ? Les mains qui tremblent ?'],
    ['Y', 'Les gestes, c’est souvent du cinéma. Ce qui est fiable, c’est le temps de réflexion. Et les habitudes de mise.'],
    ['J', 'Par exemple ?'],
    ['Y', 'Un joueur qui paie très vite a souvent une main moyenne. Avec un monstre, il aurait réfléchi à relancer. Avec rien, il se serait couché.'],
    ['J', 'Malin.'],
    ['Y', 'Et après chaque soirée, note trois choses sur les habitués. S’il joue beaucoup de mains. S’il est agressif. Et une habitude marquante. L’appli a un carnet des adversaires pour ça.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Combien de mains par niveau de vingt minutes, au club ?'],
    ['P', 5],
    ['J', 'Huit à dix.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Contre une table qui paie beaucoup, ton arme principale ?'],
    ['P', 5],
    ['J', 'La valeur.'],
    ['Y', 'Exactement. Et moins de bluffs.'],
    ['Y', 'Troisième question. Comment éviter qu’on te compte un call quand tu veux relancer ?'],
    ['P', 5],
    ['J', 'J’annonce « relance », ou je pose tout d’un coup.'],
    ['Y', 'Parfait. On résume. Au club, huit à dix mains par niveau : on vole et on défend plus tôt. Pas de limp, et des tables qui paient : on mise pour la valeur, on bluffe moins. On respecte les grosses mises. Et on annonce sa relance. À bientôt !']
  ];

  L[4].podcast = [
    ['J', 'Salut Yo ! La bankroll. Pas le sujet le plus fun…'],
    ['Y', 'Salut ! Pas le plus fun, mais celui qui te permet de continuer à jouer. La bankroll, c’est l’argent que tu réserves au poker. À part du reste.'],
    ['J', 'Et combien il en faut ?'],
    ['Y', 'Ça dépend d’une question. Combien de mauvaises séries tu peux encaisser sans t’arrêter.'],
    ['J', 'Des mauvaises séries, il y en a tant que ça ?'],
    ['Y', 'Beaucoup plus que tu ne crois. En tournoi, l’essentiel de tes gains viendra de quelques bons résultats. Une table finale. Une victoire.'],
    ['J', 'Et entre les deux ?'],
    ['Y', 'Entre les deux, même un bon joueur peut enchaîner trente, cinquante tournois sans grosse place payée. C’est normal.'],
    ['J', 'Ça fait peur.'],
    ['Y', 'C’est pour ça qu’on compte en buy-ins. Un buy-in, c’est le prix d’entrée. En tournoi multi-tables, on conseille cent à deux cents buy-ins.'],
    ['J', 'Et en Sit and Go ?'],
    ['Y', 'Cinquante à cent. Les places payées y sont plus fréquentes.'],
    ['J', 'Concrètement, je joue des tournois à dix euros…'],
    ['Y', 'Alors il te faut entre mille et deux mille euros réservés au poker.'],
    ['J', 'C’est beaucoup pour des tournois à dix euros.'],
    ['Y', 'Ça paraît beaucoup. Mais c’est ce qui te protège de la ruine. Avec trente buy-ins, une mauvaise série normale peut te vider. Avec cent cinquante, elle te fait juste baisser un peu.'],
    ['J', 'Et si je n’ai pas cette somme ?'],
    ['Y', 'Alors la solution, ce n’est pas de jouer sans bankroll. C’est de jouer moins cher. Ou des freerolls, comme au club.'],
    ['J', 'Et les re-entries ? En ligne, je me réinscris parfois.'],
    ['Y', 'Chaque entrée est un buy-in. Une soirée à dix euros avec deux re-entries, ça coûte combien ?'],
    ['J', 'Trente euros.'],
    ['Y', 'Voilà. C’est souvent là que la bankroll fond sans qu’on s’en rende compte. Décide avant le tournoi combien d’entrées tu t’autorises.'],
    ['J', 'Et pour monter de niveau ?'],
    ['Y', 'Tu fixes des règles à froid. Un jour où tu ne joues pas. Par exemple : je monte quand j’ai cent cinquante buy-ins du niveau supérieur. Je redescends si je passe sous quatre-vingts.'],
    ['J', 'Pourquoi à froid ?'],
    ['Y', 'Parce que ces règles servent surtout les soirs où tu n’es pas lucide.'],
    ['J', 'Les soirs où je viens de perdre.'],
    ['Y', 'Exactement. Je te raconte un cas classique. Un joueur perd trois tournois à dix euros. Il se dit : je joue un tournoi à cinquante pour me refaire.'],
    ['J', 'Et il perd.'],
    ['Y', 'Souvent. Et il vient de perdre en une heure ce qu’il aurait perdu en deux semaines. Monter de niveau pour se refaire, c’est le chemin le plus court vers la ruine.'],
    ['J', 'Mais alors, comment je sais si je joue bien ? Si les résultats ne veulent rien dire ?'],
    ['Y', 'Sur quelques dizaines de tournois, les résultats ne disent presque rien. Ce qui compte, c’est la qualité de tes décisions.'],
    ['J', 'Et je la mesure comment ?'],
    ['Y', 'En relisant tes mains. C’est le rôle de l’écran Analyser. Tu juges tes choix, pas tes résultats. Et dans Moi, la page Bankroll a un simulateur de variance. Il te montre les séries sans gain normales pour un joueur gagnant.'],
    ['J', 'Et les signes qu’il faut s’arrêter ?'],
    ['Y', 'Quatre signaux. Tu joues pour te refaire. Tu montes de niveau après une perte. Tu prends de l’argent hors de ta bankroll. Ou tu joues fatigué, énervé. Dès que tu en vois un, la session est finie.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Tournois à dix euros : quelle bankroll ?'],
    ['P', 5],
    ['J', 'Mille à deux mille euros.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Quarante tournois sans place payée, ça prouve quoi ?'],
    ['P', 5],
    ['J', 'Rien, à eux seuls.'],
    ['Y', 'Exactement. Il faut regarder les décisions.'],
    ['Y', 'Troisième question. Quand fixer ses règles de montée et de descente ?'],
    ['P', 5],
    ['J', 'À froid. Avant de jouer.'],
    ['Y', 'Parfait. On résume. Cent à deux cents buy-ins en tournoi, cinquante à cent en Sit and Go. Les longues séries sans gain sont normales. Les règles se fixent à froid. Et on ne monte jamais pour se refaire. À bientôt !']
  ];
  L[5].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, les ouvertures. Mon gros sujet.'],
    ['Y', 'Salut ! On part de la range de Lionel. C’est ta range de travail, celle de l’appli. Et elle tient sur une seule grille.'],
    ['J', 'Une seule grille pour toutes les places ?'],
    ['Y', 'Oui. Deux choses sur la grille. La couleur de chaque case, qui dit quoi faire si on te relance. Et quatre lignes, une par place, qui disent jusqu’où ouvrir.'],
    ['J', 'On commence par les places. Pourquoi j’ouvre moins au début de la table ?'],
    ['Y', 'Parce qu’il reste plus de joueurs derrière toi. À six, le premier à parler, qu’on appelle MP, a cinq joueurs derrière lui. Une fois sur huit environ, l’un d’eux a dame-dame ou mieux, ou as-roi. Au bouton, il ne reste que les deux blindes : une fois sur vingt.'],
    ['J', 'Et après le flop, au bouton, je parle en dernier.'],
    ['Y', 'Exactement. Double avantage. Alors la range grandit à chaque place. Ligne noire au MP : vingt-deux et demi pour cent des mains. Ligne orange au hijack : vingt-huit. Ligne magenta au cut-off : trente-cinq. Et ligne verte au bouton : quarante-trois. La petite blinde ouvre comme le bouton.'],
    ['J', 'Comment je lis une ligne ?'],
    ['Y', 'Tu prends la ligne de ta place. Tout ce qui est du côté des paires, tu l’ouvres. À chaque place, la ligne s’écarte d’un cran : un kicker plus petit sur chaque ligne de la grille, et quelques connecteurs en plus.'],
    ['J', 'Et les paires ?'],
    ['Y', 'Toutes les paires s’ouvrent dès le MP, de deux-deux à as-as. Tous les as assortis aussi. Et en dépareillé : as-neuf et mieux, roi-dix et mieux, dame-valet.'],
    ['J', 'Sur une table à dix, on resserre au début ?'],
    ['Y', 'Non. C’est une range de table à six. UTG, UTG plus un et MP jouent tous la ligne noire.'],
    ['J', 'Maintenant les couleurs.'],
    ['Y', 'Rouge : tu ouvres, et si on te sur-relance, tu relances encore ou tu fais tapis. As-as à dix-dix, as-roi, as-dame assorti.'],
    ['J', 'Vert ?'],
    ['Y', 'Vert : tu ouvres et tu paies la sur-relance. Neuf-neuf, as-valet et as-dix assortis, roi-dame, roi-valet, roi-dix assortis, dame-valet, dame-dix, valet-dix assortis, et as-dame dépareillé.'],
    ['J', 'Et le bleu, c’est tout le reste.'],
    ['Y', 'Tout le reste. Tu ouvres, et tu te couches si on te relance. Les petites paires, les petits as, les connecteurs. Tu les as ouvertes pour prendre les blindes, pas pour jouer un gros pot.'],
    ['J', 'Même si j’ai déjà mis deux blindes ?'],
    ['Y', 'Surtout. Ces deux blindes sont perdues, quoi que tu fasses. La seule question, c’est : ta main gagne-t-elle assez souvent contre sa range de sur-relance ? Avec une main bleue, non. C’est l’erreur classique du club.'],
    ['J', 'Et la taille ?'],
    ['Y', 'Deux grosses blindes au club. Blindes cent, deux cents : tu ouvres à quatre cents. Depuis la petite blinde, trois grosses blindes, parce que tu joueras hors de position.'],
    ['J', 'Et quand mon tapis baisse ?'],
    ['Y', 'Quatre zones. Quarante grosses blindes et plus : la grille telle quelle. Entre vingt et quarante, chaque place joue la ligne de la place d’avant : le cut-off joue la ligne du hijack, le bouton celle du cut-off.'],
    ['J', 'Et plus court ?'],
    ['Y', 'Entre douze et vingt : on ouvre petit avec les mains qui supportent une relance, et tapis directement avec les autres. C’est le chapitre trente-six. Et à onze grosses blindes et moins, c’est tapis ou rien.'],
    ['J', 'Tapis avec quoi, au bouton ?'],
    ['Y', 'Lionel nous a donné sa range à dix grosses blindes. Quarante pour cent des mains. Toutes les paires, tous les as, tous les rois assortis. Dame-quatre assorti et mieux, valet-sept, dix-sept, neuf-sept assortis et mieux, huit-sept, sept-six, six-cinq assortis. Et en dépareillé : roi-huit et mieux, dame-neuf, valet-neuf, dix-neuf.'],
    ['J', 'Et on la joue dès onze ?'],
    ['Y', 'Dès onze. En théorie, c’est là qu’on passe en tapis ou rien. Ouvrir à deux avec dix grosses blindes, puis se coucher sur une relance, c’est jeter vingt pour cent de ton tapis sans voir le flop.'],
    ['J', 'Tu me donnes la méthode à la table ?'],
    ['Y', 'Quatre questions, toujours dans le même ordre. Où suis-je ? Combien de blindes ? Ma main est-elle dans ma ligne ? Et enfin : ouvrir, tapis, ou me coucher ?'],
    ['J', 'Exemple.'],
    ['Y', 'Cut-off, trente grosses blindes, personne n’a ouvert. Tu as sept-six assorti. Tapis moyen : tu joues la ligne d’avant, celle du hijack. Sept-six assorti y est. Tu ouvres à deux.'],
    ['J', 'Et au MP avec roi-sept assorti ?'],
    ['Y', 'La ligne noire s’arrête à roi-huit. Tu te couches.'],
    ['J', 'On fait le quiz ?'],
    ['Y', 'Première question. MP, quarante grosses blindes. Tu as trois-trois.'],
    ['P', 5],
    ['J', 'J’ouvre. Toutes les paires s’ouvrent dès le MP.'],
    ['Y', 'Oui. Et si on te sur-relance ?'],
    ['J', 'Case bleue : je me couche.'],
    ['Y', 'Bravo. Deuxième question. Tu as ouvert neuf-neuf, on te sur-relance.'],
    ['P', 5],
    ['J', 'Vert : je paie.'],
    ['Y', 'Exactement. Troisième question. Bouton, dix grosses blindes, personne n’a ouvert. Roi-huit dépareillé.'],
    ['P', 5],
    ['J', 'Tapis. Il est dans la range de Lionel.'],
    ['Y', 'Parfait. On résume. Ta place te donne ta ligne : vingt-deux et demi pour cent au MP, quarante-trois au bouton. Rouge, tu relances encore. Vert, tu paies. Bleu, tu te couches. Deux grosses blindes au club. Entre vingt et quarante, la ligne d’avant. Et à onze et moins, tapis ou rien. À bientôt !']
  ];

  L[7].podcast = [
    ['J', 'Salut Yo ! La défense des blindes. Je me couche souvent en grosse blinde. C’est mal ?'],
    ['Y', 'Salut ! Souvent, oui. On va voir pourquoi, avec un calcul tout simple.'],
    ['J', 'Aïe, des maths.'],
    ['Y', 'Rien de méchant. Tu es en grosse blinde. Tu as déjà mis une grosse blinde. Le bouton ouvre à deux, comme au club. La petite blinde se couche. Combien il y a dans le pot ?'],
    ['J', 'Deux, plus une, plus une demie… trois et demie.'],
    ['Y', 'Exact. Et pour jouer, combien tu dois ajouter ?'],
    ['J', 'Une seule grosse blinde.'],
    ['Y', 'Voilà. Tu mets une, pour un pot final de quatre et demie. Il te faut seulement vingt-deux pour cent de chances de gagner.'],
    ['J', 'À peu près une chance sur cinq.'],
    ['Y', 'Oui. Et presque n’importe quelle main correcte a ça, contre la range d’ouverture d’un bouton.'],
    ['J', 'Et si l’ouverture est plus grosse ?'],
    ['Y', 'Il te faut plus. Contre deux et demie, vingt-sept pour cent. Contre trois, trente et un. Et avec des antes dans le pot, un peu moins. Plus l’ouverture est petite, plus tu défends large.'],
    ['J', 'Mais je joue hors de position, après.'],
    ['Y', 'C’est vrai. Tu gagneras un peu moins souvent que tes chances. C’est pour ça qu’on ne défend pas tout. Mais la cote compense largement.'],
    ['J', 'Je défends combien de mains, alors ?'],
    ['Y', 'Au club, on pense table à six. Contre les premières places, UTG à LJ, environ vingt et un pour cent. Vingt-neuf contre le cut-off. Et à peu près la moitié contre le bouton.'],
    ['J', 'La moitié !'],
    ['Y', 'Le bouton ouvre presque une main sur deux. Sa range est faible. Ta défense s’élargit.'],
    ['J', 'Donc roi-neuf dépareillé contre le bouton…'],
    ['Y', 'Tu défends. Valet-huit assorti aussi. Te coucher avec ça face à une ouverture minimum du bouton, c’est l’erreur que je vois le plus au club.'],
    ['J', 'Et la sur-relance, depuis la grosse blinde ?'],
    ['Y', 'Deux familles de mains. La valeur : les grosses paires, as-roi, as-dame. Et contre le bouton, as-valet assorti.'],
    ['J', 'Et l’autre famille ?'],
    ['Y', 'Quelques bluffs bien choisis. As-cinq, as-quatre, as-trois, as-deux assortis.'],
    ['J', 'Pourquoi ceux-là ?'],
    ['Y', 'Parce que tu as un as. Il y a donc moins de chances que ton adversaire ait as-roi ou une paire d’as. Et quand il paie, tu peux encore faire une quinte ou une couleur.'],
    ['J', 'Et la taille ?'],
    ['Y', 'Environ quatre fois l’ouverture, parce que tu seras hors de position. Contre une ouverture à deux grosses blindes : huit.'],
    ['J', 'Et la petite blinde ? C’est pareil ?'],
    ['Y', 'Non. C’est la place la plus difficile. Tu as mis moins, donc ta cote est moins bonne. La grosse blinde peut encore relancer derrière toi. Et tu joueras hors de position contre tout le monde.'],
    ['J', 'Alors je fais quoi ?'],
    ['Y', 'Face à une ouverture : tu sur-relances, ou tu te couches. Peu de calls. Surtout des petites paires.'],
    ['J', 'Et quand tout le monde se couche jusqu’à moi, en petite blinde ?'],
    ['Y', 'C’est la bataille des blindes. Tu n’as plus que la grosse blinde contre toi. Au club, c’est la seule place où tu peux compléter. Deux méthodes : la range de Lionel, relancer à trois grosses blindes la range du bouton et te coucher avec le reste. Ou la stratégie du solveur, qui complète beaucoup de mains. On en parle dans un épisode entier.'],
    ['J', 'Une main ?'],
    ['Y', 'Tu es en grosse blinde avec dame-neuf de pique. Le cut-off ouvre à deux. Tout le monde se couche. Il te faut vingt-deux pour cent. Tu as bien plus. Tu paies.'],
    ['J', 'Et le flop ?'],
    ['Y', 'Neuf de cœur, six de pique, deux de pique.'],
    ['J', 'Paire de neuf, et tirage couleur !'],
    ['Y', 'Voilà le genre de flop qui récompense une défense correcte. Si tu t’étais couché, tu ne l’aurais jamais vu.'],
    ['J', 'Et après le flop ? Une fois que j’ai défendu, je suis perdu.'],
    ['Y', 'C’est normal : tu parles en premier. La règle de base : tu checkes le plus souvent, et tu laisses l’ouvreur miser.'],
    ['J', 'Et quand j’ai touché fort ?'],
    ['Y', 'Avec un brelan, tu fais check, puis relance. Le solveur de l’appli relance son brelan à chaque fois quand le bouton mise, petit ou gros. Ses tops paires paient la relance.'],
    ['J', 'Et avec une paire moyenne ?'],
    ['Y', 'Ça dépend de la taille de sa mise. Face à un tiers du pot, tu paies presque toujours. Face aux trois quarts du pot, tu te couches souvent. Plus la mise est grosse, plus tu dois avoir une vraie main.'],
    ['J', 'Et sans rien du tout ?'],
    ['Y', 'Tu te couches sans regret. Mais garde les tirages : tirage couleur, tirage quinte par les deux bouts. Ils paient une petite mise, et parfois ils relancent.'],
    ['J', 'Revenons à la grosse blinde. Défendre la moitié des mains contre le bouton, ça fait quoi, concrètement ?'],
    ['Y', 'Avec ton profil : tu sur-relances environ onze pour cent, et tu paies quarante. Roi-cinq dépareillé, valet-sept assorti, dame-huit dépareillé, neuf-six assorti : tout ça se défend face à une ouverture minimum du bouton.'],
    ['J', 'Roi-cinq dépareillé ? Vraiment ?'],
    ['Y', 'Vraiment. Avec la cote, il te faut moins d’un quart du pot. Et contre une range de bouton large, roi-cinq a bien plus.'],
    ['J', 'Et contre la petite blinde qui ouvre à trois ?'],
    ['Y', 'La bataille des blindes, côté grosse blinde. Tu défends environ un tiers de tes mains : neuf pour cent en sur-relance, vingt-quatre en paye. Et cette fois, c’est toi qui joues en position après le flop. Un vrai avantage.'],
    ['J', 'Et si deux joueurs ont payé avant moi ?'],
    ['Y', 'Alors la cote est encore meilleure, mais tu joueras contre deux adversaires, hors de position. Tu paies avec les mains qui font des grosses combinaisons : petites paires, connecteurs assortis, as assortis. Et tu jettes les mains dépareillées moyennes.'],
    ['J', 'Et au club, les gens ouvrent souvent plus gros, non ?'],
    ['Y', 'Certains ouvrent à trois, voire à quatre. Plus c’est gros, plus tu resserres ta défense. Contre une ouverture à quatre blindes, garde surtout les mains qui jouent bien : paires, as forts, figures assorties.'],
    ['J', 'Et l’erreur qui coûte le plus ?'],
    ['Y', 'Se coucher en grosse blinde face à une ouverture minimum du bouton avec une main correcte. Un pli à la fois, ça ne se voit pas. Mais sur un tournoi entier, ce sont des dizaines de grosses blindes abandonnées.'],
    ['J', 'Et en tournoi, avec l’ante de grosse blinde ?'],
    ['Y', 'Encore mieux. L’ante est déjà au milieu. Face à une ouverture à deux, tu paies une grosse blinde pour un pot final de cinq et demie. Il te faut seulement dix-huit pour cent.'],
    ['J', 'Moins d’une chance sur cinq !'],
    ['Y', 'Oui. Contre une petite relance du bouton, presque toute main assortie, toute main avec un as ou deux figures se défend. Les vraies poubelles, ce sont les petites dépareillées sans lien : sept-deux, huit-trois, neuf-quatre.'],
    ['J', 'Même contre UTG ?'],
    ['Y', 'Non. Contre UTG, reste plus serré malgré la cote. Sa range est forte, et tu joueras hors de position, souvent dominé.'],
    ['J', 'Où je m’entraîne ?'],
    ['Y', 'S’entraîner, Préflop, position grosse blinde. Et l’exercice Après le flop te pose des coups où tu défends, au flop, à la turn et à la river.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Ouverture à deux et demie, pas d’ante. Quelle équité te faut-il en grosse blinde ?'],
    ['P', 5],
    ['J', 'Vingt-sept pour cent.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Face à une ouverture minimum, tu défends plus large ou plus serré ?'],
    ['P', 5],
    ['J', 'Plus large.'],
    ['Y', 'Exactement. Il ne te faut plus que vingt-deux pour cent.'],
    ['Y', 'Troisième question. Meilleur bluff de sur-relance : as-quatre assorti, ou roi-valet dépareillé ?'],
    ['P', 5],
    ['J', 'As-quatre assorti.'],
    ['Y', 'Parfait. On résume. En grosse blinde, la cote est excellente, surtout contre les ouvertures à deux du club. Défends plus large contre les positions tardives : environ la moitié des mains contre le bouton. Sur-relance à quatre fois, avec la valeur et les petits as assortis. Et en petite blinde face à une ouverture : sur-relance ou couche-toi. Au club, sous quarante grosses blindes, pas de défense des blindes : tapis ou rien. À bientôt !']
  ];

  L[8].podcast = [
    ['J', 'Salut Yo ! Les limpers. Chez nous, au club, c’est interdit, mais en ligne et dans d’autres clubs, il y en a partout.'],
    ['Y', 'Salut ! Et c’est une mine de jetons, si on sait quoi faire. D’abord : qu’est-ce qu’un limper nous dit ?'],
    ['J', 'Qu’il paie juste la grosse blinde, sans relancer.'],
    ['Y', 'Oui. Et avec une grosse main, que ferait la plupart des joueurs ?'],
    ['J', 'Ils relanceraient.'],
    ['Y', 'Donc un limper a souvent une main moyenne. Une petite paire. Deux cartes assorties. Un as faible.'],
    ['J', 'Toujours ?'],
    ['Y', 'Pas toujours. Certains limpent avec les as, pour piéger. Mais c’est rare. Les limpers sont surtout des joueurs récréatifs, et des larges-passifs.'],
    ['J', 'Et contre eux, je fais quoi ?'],
    ['Y', 'Trois options. Isoler, suivre, ou se coucher.'],
    ['J', 'Isoler, c’est relancer ?'],
    ['Y', 'Relancer assez gros pour jouer seul contre le limper. Si possible, en position. Tu prends l’initiative. Tu as souvent la meilleure main. Et tu évites un pot à cinq où plus personne ne contrôle rien.'],
    ['J', 'Et la taille ?'],
    ['Y', 'Trois grosses blindes en position. Plus une grosse blinde par limper. Depuis les blindes, quatre, plus une par limper.'],
    ['J', 'Un exemple ?'],
    ['Y', 'Blindes cent, deux cents. Deux joueurs limpent. Tu es au bouton avec as-valet. Calcule.'],
    ['J', 'Trois, plus deux… cinq grosses blindes. Mille jetons.'],
    ['Y', 'Parfait. Et si tu relances seulement à quatre cents ?'],
    ['J', 'Tout le monde paie ?'],
    ['Y', 'Voilà. Les deux limpers, la grosse blinde. Tu te retrouves à quatre au flop, avec une main moyenne. C’est l’erreur classique : relancer trop petit.'],
    ['J', 'Et j’isole avec quelles mains ?'],
    ['Y', 'Celles qui jouent bien seules, et qui dominent la range du limper. Au cut-off, à peu près : les paires de cinq et plus. As-neuf assorti et mieux. Roi-dix assorti et mieux. Dame-valet assorti. As-dix et mieux, roi-dame.'],
    ['J', 'Et au bouton ?'],
    ['Y', 'Beaucoup plus large. Il ne reste que les blindes derrière toi.'],
    ['J', 'Et si je ne suis ni au cut-off ni au bouton ?'],
    ['Y', 'Alors tu serres. En début de table, il reste beaucoup de joueurs qui parlent après toi, et un limper de début de table cache plus souvent un piège. Tu n’isoles qu’avec huit-huit et plus, as-valet assorti et mieux, roi-dame assorti, et as-dame.'],
    ['J', 'Et au hijack ?'],
    ['Y', 'Entre les deux. Sept-sept et plus, as-dix assorti, roi-valet assorti, dame-valet assorti, as-valet et roi-dame. Au bouton, c’est environ une main sur cinq : toutes les paires, tous les as assortis, et beaucoup de figures.'],
    ['J', 'Et depuis les blindes ?'],
    ['Y', 'Tu joueras hors de position. Alors tu relances plus gros, quatre blindes plus une, et plus serré : à peu près les mains du cut-off en petite blinde, un peu moins en grosse blinde. En petite blinde, tu peux compléter avec les mains qui aiment les pots à plusieurs. En grosse blinde, tu checkes gratuitement tout le reste.'],
    ['J', 'Où je retrouve tout ça ?'],
    ['Y', 'Dans Ma range, onglet Face à un limper : tu choisis ta place et celle du limper. Et pour t’entraîner, l’exercice Isoler un limper.'],
    ['J', 'Et suivre ? Limper derrière ?'],
    ['Y', 'C’est pour les mains qui aiment les pots à plusieurs, pas chers. Les petites paires, qui cherchent un brelan. Les connecteurs assortis, qui cherchent une quinte ou une couleur.'],
    ['J', 'Elles ne gagnent pas souvent, ces mains.'],
    ['Y', 'Non. Mais quand elles touchent, elles gagnent gros. Et à plusieurs, il y a toujours quelqu’un pour payer.'],
    ['J', 'Et je me couche avec quoi ?'],
    ['Y', 'Avec les mains dépareillées moyennes. Roi-huit. Dame-neuf. Valet-neuf. Elles touchent une paire moyenne, souvent dominée. Et elles ne font presque jamais de couleur.'],
    ['J', 'Et après le flop, quand le limper paie mon isolement ?'],
    ['Y', 'Contre lui seul, mise souvent au flop. Il a raté environ deux fois sur trois, comme tout le monde. Un tiers ou la moitié du pot suffit.'],
    ['J', 'Et s’il paie encore ?'],
    ['Y', 'À la turn, ralentis avec tes mains moyennes. Un joueur passif qui paie deux fois a souvent une paire.'],
    ['J', 'Et contre une calling station qui limpe ?'],
    ['Y', 'Elle paie ton isolement presque à chaque fois. Alors seulement des mains de valeur, plus de bluff. Et relance une grosse blinde de plus : elle paiera quand même. Après le flop, mise gros quand tu as touché, et arrête de bluffer.'],
    ['J', 'Et avec un tapis court ?'],
    ['Y', 'Entre douze et vingt blindes, isole directement à tapis. Il y a déjà trois blindes et demie au milieu, et le limper paie rarement un tapis avec sa main moyenne.'],
    ['J', 'Avec quelles mains ?'],
    ['Y', 'Six-six et plus, as-neuf et mieux, as-dix assorti, roi-dame. Plus large au bouton. Mais attention au joueur qui limpe ses grosses mains pour piéger : contre lui, resserre-toi.'],
    ['J', 'Et si je suis en grosse blinde, et que le bouton isole un limper devant moi ?'],
    ['Y', 'Belle occasion. Le bouton isole large, il cherche à punir le limper. Toi, tu peux sur-relancer à environ quatorze blindes, avec ta valeur et quelques as assortis. Le limper se couche presque toujours, l’isoleur souvent.'],
    ['J', 'Une main vécue ?'],
    ['Y', 'En ligne. Un récréatif limpe. Un autre limpe derrière. Tu es au hijack avec as-roi.'],
    ['J', 'J’isole. Cinq grosses blindes.'],
    ['Y', 'Bravo. Le premier se couche. Le second paie. Flop : roi, huit, quatre. Il checke.'],
    ['J', 'Je mise.'],
    ['Y', 'La moitié du pot. Il paie. Turn : un deux. Il checke encore.'],
    ['J', 'J’ai top paire, meilleur kicker. Je continue ?'],
    ['Y', 'Oui. Il paie avec roi-dix, huit-sept, des tirages. Contre ce profil, on mise pour la valeur. Encore et encore.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Blindes cent, deux cents. Un limper. Tu es au bouton avec as-valet. Combien tu relances ?'],
    ['P', 5],
    ['J', 'Huit cents.'],
    ['Y', 'Oui. Trois plus une.'],
    ['Y', 'Deuxième question. Deux limpers. Tu es en grosse blinde avec as-dame. Quelle taille ?'],
    ['P', 5],
    ['J', 'Six grosses blindes.'],
    ['Y', 'Exactement. Quatre hors position, plus deux.'],
    ['Y', 'Troisième question. Un limper. Tu es au hijack avec roi-huit dépareillé ?'],
    ['P', 5],
    ['J', 'Je me couche.'],
    ['Y', 'Parfait. On résume. Le limper est souvent faible : on l’isole avec les mains fortes. Trois en position, quatre des blindes, plus une par limper. On suit avec les petites paires et les connecteurs assortis. On couche les dépareillées moyennes. Et contre un seul limper, on mise souvent au flop. À bientôt !']
  ];

  L[10].podcast = [
    ['J', 'Salut Yo ! La sur-relance. Moi, je sur-relance avec les as et les rois. Point.'],
    ['Y', 'Salut ! Merci pour la franchise. Alors réfléchis. Si tu ne sur-relances qu’avec les as et les rois… que se passe-t-il quand tu sur-relances ?'],
    ['J', 'Tout le monde se couche ?'],
    ['Y', 'Tout le monde se couche, sauf ceux qui ont presque aussi bien. Tu gagnes deux grosses blindes avec tes as. Et tu te fais payer seulement par des mains qui ont des chances.'],
    ['J', 'C’est trop lisible.'],
    ['Y', 'Voilà. Les bons joueurs mélangent deux familles. La valeur. Et quelques bluffs bien choisis.'],
    ['J', 'Quels bluffs ?'],
    ['Y', 'Des mains avec deux qualités. Un : elles bloquent les grosses mains adverses. As-cinq assorti contient un as. Il y a donc moins de chances qu’il ait as-roi ou une paire d’as.'],
    ['J', 'Et deux ?'],
    ['Y', 'Elles gardent des chances quand on te paie. Une quinte, une couleur. As-cinq et as-quatre assortis sont parfaits.'],
    ['J', 'Et une paire de six ?'],
    ['Y', 'Celle-là, on la paie plutôt. Surtout en position. Une petite paire n’aime pas sur-relancer. Si on te relance encore, tu dois la jeter. En payant, tu vois le flop pas cher, et tu cherches le brelan.'],
    ['J', 'Donc les mains moyennes, on les paie.'],
    ['Y', 'Exactement. Une ouverture, ce sont les meilleures mains dans l’ordre. Une sur-relance, c’est très fort, ou bluff choisi. Le milieu se paie.'],
    ['J', 'Et la taille ?'],
    ['Y', 'En position, environ trois fois l’ouverture. Contre une ouverture à deux : six. Hors de position, depuis les blindes : quatre fois.'],
    ['J', 'Et quand c’est moi qui me fais sur-relancer ?'],
    ['Y', 'La question clé : est-ce que tu joueras en position ?'],
    ['J', 'Par exemple, j’ouvre au bouton, et une blinde me sur-relance.'],
    ['Y', 'Avec la range du club, c’est simple : regarde la couleur de ta main dans Ma range, onglet Ouvrir. Elle vaut pour toutes les places, de la première au bouton.'],
    ['J', 'Je relance encore avec quoi ?'],
    ['Y', 'Les cases rouges. As-as à dix-dix, as-roi, as-dame assorti. Relance encore, ou tapis si ton tapis est court.'],
    ['J', 'Et je paie avec quoi ?'],
    ['Y', 'Les cases vertes. Neuf-neuf, as-valet et as-dix assortis, roi-dame, roi-valet, roi-dix assortis, dame-valet, dame-dix, valet-dix assortis, et as-dame dépareillé. Tout le reste est bleu : tu te couches.'],
    ['J', 'Même as-valet ?'],
    ['Y', 'Surtout as-valet dépareillé. C’est l’erreur qui coûte le plus cher. Face à une sur-relance, il a souvent as-dame, as-roi. Tu touches ton as, il a un meilleur kicker. Et tu perds un gros pot.'],
    ['J', 'Pourquoi la position compte autant ?'],
    ['Y', 'En position, tu vois ce qu’il fait avant de décider. Tu prends des cartes gratuites. Tu contrôles le pot. La même main gagne plus souvent. Hors de position, elle gagne moins. Donc tu en paies moins.'],
    ['J', 'Une main ?'],
    ['Y', 'Tu ouvres au bouton avec valet-dix de cœur. La grosse blinde sur-relance à huit. Vous avez cent grosses blindes. Tu fais quoi ?'],
    ['J', 'Valet-dix assorti… c’est vert. Je paie.'],
    ['Y', 'Oui. Flop : neuf, huit, deux. Avec deux cœurs.'],
    ['J', 'Tirage quinte par les deux bouts, et tirage couleur !'],
    ['Y', 'Quinze cartes pour toi. Voilà pourquoi ces mains sont vertes : quand elles touchent, elles gagnent de très gros pots contre des paires d’as ou de rois. Avec neuf-huit, en bleu, tu te serais couché avant le flop.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Sur-relance en position, face à une ouverture à deux et demie. Quelle taille ?'],
    ['P', 5],
    ['J', 'Sept et demie.'],
    ['Y', 'Oui. Trois fois.'],
    ['Y', 'Deuxième question. Tu as ouvert en UTG. Le cut-off te sur-relance. Tu as as-valet dépareillé.'],
    ['P', 5],
    ['J', 'Je me couche.'],
    ['Y', 'Exactement. Hors de position, et dominé.'],
    ['Y', 'Troisième question. Pourquoi as-cinq assorti est un bon bluff ?'],
    ['P', 5],
    ['J', 'Il bloque les as, et il peut encore gagner.'],
    ['Y', 'Parfait. On résume. Une sur-relance mélange la valeur et des bluffs qui bloquent. Trois fois en position, quatre hors de position. Et quand on te sur-relance, suis les couleurs du club : rouge tu relances encore, vert tu paies, bleu tu te couches. As-valet dépareillé est bleu : tu le lâches. À bientôt !']
  ];
  L[13].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui : squeeze, quatre-bet, click back. Beaucoup d’anglais.'],
    ['Y', 'Salut ! Trois armes de sur-relance. Chacune a son moment. On commence par la plus rentable : le squeeze.'],
    ['J', 'C’est quoi, exactement ?'],
    ['Y', 'Un joueur ouvre. Un autre paie. Et toi, derrière, tu sur-relances.'],
    ['J', 'Et pourquoi c’est rentable ?'],
    ['Y', 'Deux raisons. D’abord, le joueur qui a payé a rarement une très grosse main. Sinon, il aurait sur-relancé lui-même.'],
    ['J', 'Et l’autre raison ?'],
    ['Y', 'L’ouvreur est coincé. Il doit parler entre toi et le payeur. Même avec une main correcte, il se couche souvent. Et il y a déjà plein de jetons au milieu : l’ouverture, le call, les blindes.'],
    ['J', 'Et tous ces jetons, je les ramasse.'],
    ['Y', 'Quand tout le monde se couche, oui. Pour la taille : quatre fois l’ouverture, plus une grosse blinde par payeur.'],
    ['J', 'Ouverture à deux, un call… quatre fois deux, huit, plus un. Neuf.'],
    ['Y', 'Parfait. Et depuis les blindes, ajoute une ou deux grosses blindes. Tu seras hors de position.'],
    ['J', 'Et avec quelles mains ?'],
    ['Y', 'Comme toute sur-relance. La valeur : dix-dix et mieux, as-dame assorti et mieux, as-roi. Et en bluff : les petits as assortis, roi-neuf assorti.'],
    ['J', 'Pas roi-valet ?'],
    ['Y', 'Surtout pas. Si deux joueurs te paient avec roi-valet, tu joues un gros pot, hors de position, souvent dominé.'],
    ['J', 'Et le quatre-bet ?'],
    ['Y', 'C’est la sur-relance d’une sur-relance. Tu ouvres. On te sur-relance. Tu relances encore.'],
    ['J', 'Combien ?'],
    ['Y', 'Environ deux fois et quart en position. Deux fois et demie hors de position. On te sur-relance à huit ? Tu relances à dix-huit, vingt.'],
    ['J', 'Et si je n’ai que trente-cinq grosses blindes ?'],
    ['Y', 'Alors vingt grosses blindes, c’est déjà plus de la moitié de ton tapis. Tu ne pourras plus te coucher. Sous quarante grosses blindes, le quatre-bet devient un tapis. Directement.'],
    ['J', 'C’est plus simple, en fait.'],
    ['Y', 'Et ça enlève à l’adversaire le jeu après le flop.'],
    ['J', 'Et le click back ?'],
    ['Y', 'Une relance minimum en retour. Il mise mille. Tu relances à deux mille.'],
    ['J', 'Ça coûte peu.'],
    ['Y', 'À toi, oui. Mais regarde ce que ça lui offre. Il doit payer mille de plus, dans un pot déjà gros. Sa cote est énorme. Il paie presque toujours.'],
    ['J', 'Donc pas pour bluffer.'],
    ['Y', 'Jamais pour bluffer. Seulement avec une main très forte, contre un joueur agressif qui va relancer encore.'],
    ['J', 'Et quand c’est moi qui me fais squeezer ?'],
    ['Y', 'Tu es hors de position contre le squeezer. Et il reste un joueur derrière toi. Tu continues seulement avec dame-dame et mieux, as-roi, et quelques mains très fortes.'],
    ['J', 'Une main ?'],
    ['Y', 'Au club. Blindes deux cents, quatre cents. Le cut-off ouvre à huit cents. Le bouton paie. Tu es en grosse blinde avec as-quatre de pique.'],
    ['J', 'Je squeeze ?'],
    ['Y', 'Oui. Environ dix grosses blindes. Quatre mille. Le cut-off se couche. Le bouton réfléchit… et se couche.'],
    ['J', 'Et je ramasse tout.'],
    ['Y', 'Deux mille six cents jetons, avec l’ante. Sans voir de flop. Et si le bouton avait payé, tu aurais un as, et un tirage possible.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Ouverture à deux, un call. Taille de squeeze au bouton ?'],
    ['P', 5],
    ['J', 'Neuf grosses blindes.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Sous quarante grosses blindes, le quatre-bet devient quoi ?'],
    ['P', 5],
    ['J', 'Un tapis.'],
    ['Y', 'Exactement.'],
    ['Y', 'Troisième question. Pourquoi éviter le click back en bluff ?'],
    ['P', 5],
    ['J', 'Parce qu’il paie presque toujours. Sa cote est trop bonne.'],
    ['Y', 'Parfait. On résume. Le squeeze profite des jetons déjà au milieu : quatre fois l’ouverture, plus une par payeur. Valeur et petits as assortis. Le quatre-bet : deux fois et quart en position, et tapis sous quarante grosses blindes. Le click back : pour la valeur, seulement. À bientôt !']
  ];

  L[16].podcast = [
   [
    "J",
    "Salut Yo ! Aujourd’hui, les calculs. Je t’avoue que ce n’est pas mon truc."
   ],
   [
    "Y",
    "Salut ! Pas de panique. Il n’y a que quatre outils, et tous se font de tête. On commence par les outs. C’est quoi, un out ?"
   ],
   [
    "J",
    "Une carte qui me donne la meilleure main."
   ],
   [
    "Y",
    "Voilà. Un tirage couleur : neuf outs. Un tirage quinte par les deux bouts : huit. Un tirage ventral : quatre. Deux cartes plus hautes que le board : environ six."
   ],
   [
    "J",
    "Et comment je passe des outs aux pourcentages ?"
   ],
   [
    "Y",
    "La règle du deux et du quatre. Avec une carte à venir, outs fois deux. Avec deux cartes à venir, et seulement si tu es sûr de voir les deux, outs fois quatre."
   ],
   [
    "J",
    "Un tirage couleur au flop : neuf fois quatre, trente-six pour cent."
   ],
   [
    "Y",
    "Le vrai chiffre est trente-cinq. Et pour la turn seule : dix-neuf. Retiens aussi le gros tirage : couleur plus quinte par les deux bouts, quinze outs. Cinquante-quatre pour cent d’ici la river. Tu es favori contre une simple paire."
   ],
   [
    "J",
    "C’est la main pour faire tapis au flop."
   ],
   [
    "Y",
    "Exactement. Deuxième outil : l’équité requise. Combien de chances il te faut pour payer. La formule : ce que tu paies, divisé par le pot final."
   ],
   [
    "J",
    "Le pot final, c’est quoi exactement ?"
   ],
   [
    "Y",
    "Le pot avant sa mise, plus sa mise, plus ta paye. Exemple : pot de mille, il mise cinq cents. Tu paies cinq cents pour un pot final de deux mille. Il te faut vingt-cinq pour cent."
   ],
   [
    "J",
    "Et si j’ai un tirage couleur à la turn ?"
   ],
   [
    "Y",
    "Environ dix-neuf et demi pour cent. Moins que vingt-cinq : la paye directe perd. Sauf si tu comptes sur les cotes implicites."
   ],
   [
    "J",
    "Les jetons que je gagne après, quand je touche."
   ],
   [
    "Y",
    "Oui. Faisons le calcul. Pot de cent, il mise cinquante. Tu paies cinquante, avec dix-neuf virgule six pour cent. Pour que ce soit rentable, il faut qu’il te paie environ cinquante-cinq de plus à la river quand tu touches."
   ],
   [
    "J",
    "Et c’est réaliste ?"
   ],
   [
    "Y",
    "Trois conditions. Il reste assez de jetons derrière, ce qui est rarement le cas sous trente grosses blindes. Ton tirage est caché : une couleur sur trois cœurs se voit, une quinte ventrale beaucoup moins. Et l’adversaire est du genre à payer."
   ],
   [
    "J",
    "Et le contraire ?"
   ],
   [
    "Y",
    "Les cotes implicites inversées. Avec sept-quatre de cœur, tu touches ta couleur et tu perds contre une couleur plus haute. Tu gagnes peu quand tu as raison, tu perds beaucoup quand tu as tort."
   ],
   [
    "J",
    "Troisième outil ?"
   ],
   [
    "Y",
    "La fréquence de défense minimale. Quand l’adversaire mise, quelle part de tes mains dois-tu garder pour qu’il ne puisse pas bluffer avec tout ?"
   ],
   [
    "J",
    "Ça se calcule ?"
   ],
   [
    "Y",
    "Pot divisé par pot plus mise. Face à une mise d’un tiers du pot, tu gardes environ soixante-quinze pour cent de tes mains. La moitié du pot : soixante-sept. Le pot : cinquante."
   ],
   [
    "J",
    "Soixante-quinze pour cent face à un tiers ? C’est beaucoup."
   ],
   [
    "Y",
    "Oui. Parce que s’il mise un tiers, son bluff risque un pour gagner trois. Il lui suffit que tu te couches plus d’une fois sur quatre pour gagner avec n’importe quoi."
   ],
   [
    "J",
    "Mais au club, les joueurs bluffent peu."
   ],
   [
    "Y",
    "Tu as raison, et c’est la limite. Ce chiffre vaut contre quelqu’un qui bluffe juste. Contre un récréatif qui ne bluffe presque jamais, tu peux te coucher bien plus souvent. L’exercice « Face à une mise » travaille exactement ça."
   ],
   [
    "J",
    "Et pour mes propres bluffs ?"
   ],
   [
    "Y",
    "La même formule à l’envers. Ta mise divisée par le pot plus ta mise. Un bluff d’un tiers du pot doit marcher une fois sur quatre. La moitié du pot : une fois sur trois. Le pot : une fois sur deux."
   ],
   [
    "J",
    "Donc contre un joueur prudent, un petit bluff suffit."
   ],
   [
    "Y",
    "Exactement. Et contre celui qui paie tout, même les petits bluffs ne marchent pas assez. Dernier outil : la fold equity."
   ],
   [
    "J",
    "La chance qu’il se couche."
   ],
   [
    "Y",
    "Oui. Exemple. À la turn, pot de dix grosses blindes. Tu as un tirage couleur avec deux cartes hautes, environ trente-deux pour cent. Tu fais tapis vingt. Il se couche quarante pour cent du temps."
   ],
   [
    "J",
    "Et ça donne quoi ?"
   ],
   [
    "Y",
    "Quand il se couche, tu gagnes dix : en moyenne, plus quatre. Quand il paie, le pot fait cinquante, tu en gagnes trente-deux pour cent, soit seize, pour vingt misés. Ça fait moins deux virgule quatre en moyenne. Total : plus un virgule six."
   ],
   [
    "J",
    "Et sans la fold equity ?"
   ],
   [
    "Y",
    "Le même tapis perdrait quatre grosses blindes. C’est toute la différence entre payer un tirage et l’attaquer. Et c’est pour ça que le semi-bluff marche mal contre quelqu’un qui ne se couche jamais."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Pot de mille, il mise cinq cents. Équité requise ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Vingt-cinq pour cent."
   ],
   [
    "Y",
    "Oui. Deuxième question. Face à une mise de la moitié du pot, quelle part de tes mains gardes-tu ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Environ deux tiers."
   ],
   [
    "Y",
    "Parfait. Troisième question. Ton bluff fait un tiers du pot. Il doit marcher combien de fois ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Une fois sur quatre."
   ],
   [
    "Y",
    "Exact. On résume. Les outs, et la règle du deux et du quatre. L’équité requise : ce que tu paies divisé par le pot final. Les cotes implicites, avec leurs trois conditions. La défense minimale : pot divisé par pot plus mise. Et la fold equity, qui fait gagner les semi-bluffs. À bientôt !"
   ]
  ];

  L[17].podcast = [
    ['J', 'Salut Yo ! Lire un board. Moi, je regarde surtout si j’ai touché.'],
    ['Y', 'Salut ! C’est le réflexe de tout le monde. Mais la vraie question, au flop, c’est autre chose. Qui a le plus de mains fortes sur ces trois cartes ? Toi, ou lui ?'],
    ['J', 'Mais je ne vois pas ses cartes.'],
    ['Y', 'Non. Mais tu sais ce qu’il a pu jouer. On part toujours d’avant le flop. Tu as ouvert au cut-off. Qu’est-ce que tu as souvent ?'],
    ['J', 'Des paires hautes, as-roi, as-dame, roi-dame…'],
    ['Y', 'Voilà. Et la grosse blinde a payé. Elle aurait sur-relancé ses meilleures mains. Donc elle a quoi ?'],
    ['J', 'Des mains moyennes. Des petites paires, des cartes assorties…'],
    ['Y', 'Exactement. Maintenant, flop : roi, sept, deux. Couleurs différentes. Qui a le plus de mains fortes ?'],
    ['J', 'Moi. J’ai les rois, les grosses paires.'],
    ['Y', 'C’est ton board. Et sur sept, six, cinq ?'],
    ['J', 'Euh… elle. Avec ses petites cartes.'],
    ['Y', 'Bravo. Huit-quatre, six-cinq, les petites paires. C’est son board.'],
    ['J', 'Et les textures, dans la leçon ?'],
    ['Y', 'Il y en a quatre. Sec : des cartes éloignées, de couleurs différentes. Roi, sept, deux. Peu de tirages.'],
    ['J', 'Connecté ?'],
    ['Y', 'Des cartes proches. Neuf, huit, sept. Plein de quintes possibles. Ensuite, monotone : trois cartes de la même couleur. Et pairé : une paire au tableau. Huit, huit, trois.'],
    ['J', 'Et ça change quoi pour mes mises ?'],
    ['Y', 'Sur un board sec avec une carte haute, mise souvent, et petit. Un tiers du pot. Tu as l’avantage, elle ne peut presque rien relancer.'],
    ['J', 'Et sur un board connecté ?'],
    ['Y', 'Checke plus souvent. Et quand tu mises, mise plus gros. Pour protéger tes paires, et faire payer les tirages.'],
    ['J', 'Monotone ?'],
    ['Y', 'Sans la couleur, ralentis. Beaucoup de mains te battent, ou ont un gros tirage.'],
    ['J', 'Et pairé ?'],
    ['Y', 'Peu de mains ont touché. Les petites mises fréquentes marchent bien.'],
    ['J', 'Et l’avantage des nuts ?'],
    ['Y', 'C’est avoir plus de mains très fortes que l’autre. Sur as, roi, quatre, qui a as-as, roi-roi, as-roi ?'],
    ['J', 'Le relanceur. Elle les aurait sur-relancés.'],
    ['Y', 'Voilà. Quand tu as l’avantage des nuts, tu peux te permettre de grosses mises. Même des surmises.'],
    ['J', 'Une main ?'],
    ['Y', 'Tu ouvres au bouton avec as-dame de trèfle. La grosse blinde paie. Premier flop : roi, huit, trois. Tu n’as rien.'],
    ['J', 'Mais c’est mon board. Je mise petit.'],
    ['Y', 'Exactement. Un tiers. Elle se couchera souvent. Et tu as encore des cartes pour une paire d’as ou de dames. Deuxième flop : huit de cœur, sept de cœur, six de pique.'],
    ['J', 'Son board. Je n’ai rien, pas de tirage…'],
    ['Y', 'Tu checkes. Et tu prends ta carte gratuitement.'],
    ['J', 'Même main, deux décisions opposées.'],
    ['Y', 'C’est tout le sujet. Le quiz ?'],
    ['Y', 'Première question. Roi, sept, deux en trois couleurs, ou neuf, huit, sept : lequel est sec ?'],
    ['P', 5],
    ['J', 'Roi, sept, deux.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Quel board favorise la grosse blinde : as, roi, quatre, ou sept, six, cinq ?'],
    ['P', 5],
    ['J', 'Sept, six, cinq.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Board monotone, tu n’as pas la couleur. Tu accélères ou tu ralentis ?'],
    ['P', 5],
    ['J', 'Je ralentis.'],
    ['Y', 'Parfait. On résume. Au flop, demande-toi qui a le plus de mains fortes. Les boards hauts sont pour le relanceur. Les boards bas et connectés, pour la grosse blinde. Sec : on mise souvent et petit. Connecté : on checke plus, et on mise plus gros. À bientôt !']
  ];

  L[19].podcast = [
    ['J', 'Salut Yo ! La lecture de main. Le moment où je dis : il a as-roi.'],
    ['Y', 'Salut ! Et c’est justement le piège. Mettre quelqu’un sur une seule main, c’est presque toujours faux.'],
    ['J', 'Alors on fait comment ?'],
    ['Y', 'On garde une range. Une liste de mains possibles. Et à chaque action, on enlève les mains qu’il n’aurait pas jouées comme ça.'],
    ['J', 'On part d’où ?'],
    ['Y', 'De sa position, et de ce qu’il fait avant le flop. Un joueur serré qui ouvre en UTG a environ dix pour cent des mains. Lesquelles, à ton avis ?'],
    ['J', 'Les grosses paires, les as forts…'],
    ['Y', 'Oui. Des paires de sept et plus, as-valet et mieux, roi-dame. Résume-le en une phrase dans ta tête. Et un récréatif qui limpe au bouton ?'],
    ['J', 'Il peut avoir presque tout.'],
    ['Y', 'Presque tout. Sauf les très grosses mains, qu’il aurait relancées.'],
    ['J', 'Et après le flop ?'],
    ['Y', 'Chaque action retire des mains. Flop : roi, sept, deux. Il mise la moitié du pot. Il garde quoi ?'],
    ['J', 'Ses rois. Ses grosses paires.'],
    ['Y', 'Et quelques bluffs, comme as-dame. Et s’il avait checké, puis payé ta mise ?'],
    ['J', 'Une main moyenne ?'],
    ['Y', 'Exactement. Une paire de sept. Une petite paire. Un tirage, s’il y en a un.'],
    ['J', 'Et compter les combinaisons ? Je n’ai jamais compris.'],
    ['Y', 'C’est plus simple qu’on croit. Une paire, comme huit-huit, existe de six façons. Une main assortie, comme as-roi de pique, de quatre façons : une par couleur. Une main dépareillée, de douze façons.'],
    ['J', 'Et le tableau change ça ?'],
    ['Y', 'Oui. Sur un flop avec un roi, il ne reste que trois rois dans le paquet. As-roi ne fait plus que quatre fois trois.'],
    ['J', 'Douze.'],
    ['Y', 'Voilà. Au lieu de seize.'],
    ['J', 'Et à quoi ça sert, concrètement ?'],
    ['Y', 'À décider à la river. Imagine. Tu comptes six combinaisons de valeur dans sa range. Et huit bluffs probables, des tirages ratés. Il mise le pot. Il te faut combien ?'],
    ['J', 'Trente-trois pour cent.'],
    ['Y', 'Et huit bluffs sur quatorze combinaisons, ça fait plus de la moitié. Tu paies sans hésiter.'],
    ['J', 'Et si j’avais compté douze valeurs et trois bluffs ?'],
    ['Y', 'Tu te couchais. C’est tout l’intérêt.'],
    ['J', 'Et le profil du joueur ?'],
    ['Y', 'C’est la dernière étape. Et au club, souvent la plus importante. Une grosse mise à la river d’un nit ?'],
    ['J', 'C’est la valeur. Il ne bluffe pas.'],
    ['Y', 'Et chez un maniac, tu paies plus large. Et un récréatif mise souvent selon sa main. Grosse mise, grosse main. Petite mise, main moyenne.'],
    ['J', 'Une main complète ?'],
    ['Y', 'Au club. Un joueur serré ouvre en UTG. Tu paies au bouton avec neuf-neuf. Sa range ?'],
    ['J', 'Sept-sept et mieux, as-valet et mieux, roi-dame.'],
    ['Y', 'Flop : dame, six, deux. Il mise un tiers. Tu paies. Turn : un quatre. Il checke. Toi aussi. River : un trois. Il mise gros.'],
    ['J', 'Il checke la turn, puis mise gros…'],
    ['Y', 'Chez un joueur serré, c’est souvent une dame qui contrôlait le pot. Ou un piège. Peu de bluffs.'],
    ['J', 'Je me couche.'],
    ['Y', 'Oui. Contre un joueur agressif, tu paierais. Le quiz ?'],
    ['Y', 'Première question. Combien de combinaisons pour une paire servie ?'],
    ['P', 5],
    ['J', 'Six.'],
    ['Y', 'Deuxième question. Flop roi, sept, deux. Combien de combinaisons d’as-roi ?'],
    ['P', 5],
    ['J', 'Douze.'],
    ['Y', 'Troisième question. Un nit mise gros à la river après avoir payé deux fois. Il a surtout quoi ?'],
    ['P', 5],
    ['J', 'De la valeur.'],
    ['Y', 'Parfait. On résume. Pars de la range d’avant le flop. Chaque action retire des mains. Compte les combinaisons : six pour une paire, quatre assortie, douze dépareillée. Et ajuste au profil. À bientôt !']
  ];
  L[20].podcast = [
    ['J', 'Salut Yo ! La taille des mises. Moi, je mise gros quand j’ai une grosse main, et petit quand je bluffe.'],
    ['Y', 'Salut ! Merci pour l’honnêteté. Parce que c’est exactement ce qu’on va changer. Si tu fais ça, un adversaire attentif n’a plus besoin de lire tes cartes.'],
    ['J', 'Il lit mes jetons.'],
    ['Y', 'Voilà. Ta taille de mise devient un panneau. « Attention, grosse main. »'],
    ['J', 'Alors je choisis la taille selon quoi ?'],
    ['Y', 'Selon le tableau, la position, la profondeur, l’adversaire. Jamais selon la force de ta main.'],
    ['J', 'D’accord. Mais qu’est-ce qu’elle fait, exactement, la taille ?'],
    ['Y', 'Elle fixe le prix pour l’adversaire. Plus tu mises gros, plus il lui faut de chances pour payer.'],
    ['J', 'Des chiffres ?'],
    ['Y', 'Trois repères. Mise d’un tiers du pot : il lui faut vingt pour cent. La moitié du pot : vingt-cinq. Le pot entier : trente-trois.'],
    ['J', 'Et dans l’autre sens ?'],
    ['Y', 'C’est la part de ses mains qu’il doit défendre pour que tu ne gagnes pas en bluffant avec n’importe quoi. Contre un tiers du pot, il doit défendre trois quarts de ses mains.'],
    ['J', 'Trois quarts ! Contre une petite mise ?'],
    ['Y', 'Oui. Une petite mise l’oblige à payer avec presque tout. Une grosse mise lui permet de se coucher plus souvent. Mais elle te coûte plus cher quand il paie.'],
    ['J', 'Et selon le tableau ?'],
    ['Y', 'Tableau sec et haut, comme roi, sept, deux : petit. Un quart à un tiers du pot.'],
    ['J', 'Pourquoi petit ?'],
    ['Y', 'Tu as l’avantage. Il a peu de tirages. Inutile de payer cher pour qu’il se couche.'],
    ['J', 'Et un tableau avec des tirages ?'],
    ['Y', 'Valet, dix, huit avec deux cœurs ? Deux tiers du pot. Tu fais payer cher les tirages. Et tu protèges tes paires.'],
    ['J', 'Et à plusieurs ?'],
    ['Y', 'La moitié, deux tiers. On en reparle au chapitre trente-deux.'],
    ['J', 'Et quand j’ai une très grosse main ?'],
    ['Y', 'Là, on pense au tapis. Tu veux tout mettre au milieu en trois mises. Tu choisis une taille constante. La même fraction du pot à chaque rue.'],
    ['J', 'Un exemple ?'],
    ['Y', 'Pot de dix grosses blindes au flop. Il vous reste quatre-vingt-dix derrière. Si tu mises environ quatre-vingts pour cent du pot à chaque rue : un peu plus de huit au flop, vingt-deux à la turn, et le reste à la river.'],
    ['J', 'Et chaque mise paraît normale.'],
    ['Y', 'Voilà. Et pourtant, tout l’argent finit au milieu.'],
    ['J', 'Mais au club, les joueurs ne regardent pas mes tailles.'],
    ['Y', 'Très juste. C’est l’exception. Contre les récréatifs qui paient selon leur main, grossis tes mises de valeur. Ils paieront deux tiers aussi facilement qu’un tiers. Contre les bons joueurs en ligne, garde des tailles qui ne disent rien.'],
    ['J', 'Une main ?'],
    ['Y', 'Tu ouvres au cut-off. La grosse blinde paie. Flop : roi, sept, deux. Tu as as-roi. Tu mises combien ?'],
    ['J', 'Un tiers du pot.'],
    ['Y', 'Oui. Et avec dame-valet en bluff, sur ce même tableau ?'],
    ['J', 'Un tiers aussi.'],
    ['Y', 'Exactement. Il ne peut pas faire la différence. Maintenant : valet de cœur, dix de cœur, huit de trèfle. Tu as dame-dame.'],
    ['J', 'Deux tiers. Il y a plein de tirages.'],
    ['Y', 'Parfait. Maintenant, les repères du club. Lionel les donne selon le tableau et le type de main. Prends un pot de six grosses blindes.'],
    ['J', 'Vas-y.'],
    ['Y', 'La donk bet, ou la reprise de lead : la moitié du pot. Tu as payé en grosse blinde, tu parles en premier, et tu mises vers le relanceur. Trois grosses blindes. Mais seulement sur un tableau bas et connecté, qui t’aide plus que lui.'],
    ['J', 'Et avec un tirage ?'],
    ['Y', 'Tirage, bluff ou semi-bluff : entre vingt-cinq et trente-cinq pour cent. Dame-valet de cœur sur dix, sept, deux avec deux cœurs : une et demie à deux grosses blindes. Ça coûte peu, et si on te paie, tu gardes tes outs.'],
    ['J', 'Et un tableau sec ?'],
    ['Y', 'Vingt-cinq à trente-trois pour cent. Pareil sur un tableau pairé, ou trois cartes de la même couleur. Deux grosses blindes.'],
    ['J', 'Et quand j’ai une main forte sur un tableau à tirages ?'],
    ['Y', 'Soixante-six à soixante-quinze pour cent. Quatre à quatre et demie. Tu fais payer cher les tirages.'],
    ['J', 'Et à plusieurs ?'],
    ['Y', 'La moitié à deux tiers, pour la valeur. Et le check-raise : deux fois et demie sa mise sur un tableau sec, trois à quatre fois sur un tableau à tirages. Il mise deux, tu relances à cinq, ou à six ou huit.'],
    ['J', 'Je les retrouve où ?'],
    ['Y', 'Dans le cours, chapitre vingt, avec un exemple pour chaque taille. Le quiz ?'],
    ['Y', 'Première question. Mise de la moitié du pot. Quelle équité faut-il pour payer ?'],
    ['P', 5],
    ['J', 'Vingt-cinq pour cent.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Mise d’un tiers. Quelle part de ses mains doit-il défendre ?'],
    ['P', 5],
    ['J', 'Trois quarts.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Au club, une donk bet se fait à quelle taille ?'],
    ['P', 5],
    ['J', 'La moitié du pot.'],
    ['Y', 'Bravo. Quatrième question. Tirage couleur, en semi-bluff. Quelle taille ?'],
    ['P', 5],
    ['J', 'Vingt-cinq à trente-cinq pour cent du pot.'],
    ['Y', 'Parfait. On résume. La taille fixe le prix pour l’adversaire. Les repères du club : donk bet ou reprise de lead, la moitié du pot. Tirage, bluff ou semi-bluff, vingt-cinq à trente-cinq pour cent. Tableau sec, un quart à un tiers. Main forte sur un tableau à tirages, deux tiers à trois quarts. Avec une très grosse main, une taille constante pour arriver au tapis. À bientôt !']
  ];

  L[21].podcast = [
    ['J', 'Salut Yo ! Le flop. Moi, je mise à chaque fois que j’ai relancé avant.'],
    ['Y', 'Salut ! C’est ce qu’on appelle la mise de continuation. Contre un seul joueur faible, elle gagne souvent. Mais sur certains tableaux, et contre plusieurs joueurs, elle coûte cher.'],
    ['J', 'Alors quand miser ?'],
    ['Y', 'Ça dépend du tableau. Tu te souviens du chapitre dix-sept ? Qui a le plus de mains fortes ?'],
    ['J', 'Sur un tableau haut, c’est moi, le relanceur.'],
    ['Y', 'Voilà. Roi, sept, deux. Ou as, huit, trois. Là, tu mises souvent. Et petit : un tiers du pot. Avec tes bonnes mains comme avec tes mains ratées.'],
    ['J', 'Et sur un tableau bas ?'],
    ['Y', 'Huit, sept, cinq, avec deux cœurs. Qui a le plus de mains fortes ?'],
    ['J', 'La grosse blinde. Ses six-quatre, ses petites paires…'],
    ['Y', 'Donc tu checkes plus souvent. Et quand tu mises, tu mises plus gros. Deux tiers. Avec tes vraies mains et tes gros tirages.'],
    ['J', 'Et as-roi sans cœur, sur ce tableau ?'],
    ['Y', 'Tu checkes, le plus souvent.'],
    ['J', 'Et le nombre de joueurs ?'],
    ['Y', 'C’est le deuxième grand facteur. Contre un seul joueur, tu peux miser souvent. Il a raté deux fois sur trois. Contre deux, tu bluffes nettement moins. Contre trois ou plus, tu mises surtout pour la valeur.'],
    ['J', 'Parce que quelqu’un a souvent touché.'],
    ['Y', 'Exactement. Au club, c’est l’erreur classique : miser à quatre sur un tableau connecté. On brûle des jetons.'],
    ['J', 'Et quand c’est moi qui défends ?'],
    ['Y', 'On reprend nos deux outils. Le prix, et la part de mains à défendre. Face à un tiers du pot, il te faut vingt pour cent. Et tu dois défendre environ trois quarts de tes mains.'],
    ['J', 'Trois quarts, encore.'],
    ['Y', 'Sinon, ton adversaire gagne de l’argent en misant petit avec n’importe quoi.'],
    ['J', 'Un exemple chiffré ?'],
    ['Y', 'Pot de mille deux cents. Il mise quatre cents. Tu paies quatre cents, pour un pot final de deux mille. Ça fait combien ?'],
    ['J', 'Vingt pour cent.'],
    ['Y', 'Une paire moyenne a ça. Un tirage couleur aussi. Un simple tirage ventral, non : environ dix-sept pour cent. Seul, ce n’est pas assez.'],
    ['J', 'Et le check-raise ?'],
    ['Y', 'C’est ton arme de défenseur. Tu checkes. Il mise. Tu relances.'],
    ['J', 'Avec quoi ?'],
    ['Y', 'Tes meilleures mains : double paire, brelan. Et tes gros tirages, couleur plus quinte. Surtout sur les tableaux bas, qui te favorisent. Environ trois fois sa mise.'],
    ['J', 'Et face à une surmise au flop ?'],
    ['Y', 'C’est rare. Et souvent, c’est très fort ou c’est un bluff. Face à deux fois le pot, il te faut quarante pour cent. Paie avec tes mains fortes et tes gros tirages. Couche tes paires moyennes. Sauf contre un maniac.'],
    ['J', 'Une main ?'],
    ['Y', 'Tu es en grosse blinde avec six-cinq de pique. Le bouton ouvre, tu paies. Flop : sept de pique, quatre de cœur, deux de pique.'],
    ['J', 'Tirage quinte par les deux bouts, et tirage couleur !'],
    ['Y', 'Quinze cartes. Tu checkes. Il mise un tiers.'],
    ['J', 'Check-raise ?'],
    ['Y', 'Parfait. Trois fois sa mise. Il peut se coucher tout de suite. Et s’il paie, tu es souvent favori. Tableau bas, gros tirage, défenseur : tout est réuni.'],
    ['J', 'Avant le quiz, on peut regarder ce que dit le solveur ?'],
    ['Y', 'Oui, avec des vrais chiffres. Bouton contre grosse blinde, quarante blindes. Flop roi, huit, trois, sans tirage. La grosse blinde checke.'],
    ['J', 'Le bouton mise souvent ?'],
    ['Y', 'Six fois sur dix, le plus souvent un tiers du pot. Avec une top paire, près de quatre fois sur cinq. Et sans rien du tout, sept fois sur dix : ce sont ses bluffs.'],
    ['J', 'Et avec as hauteur, comme as-cinq ?'],
    ['Y', 'Il checke, six fois sur dix. Parce que as hauteur gagne souvent si personne ne mise. Et un bluff ne ferait coucher que des mains plus faibles.'],
    ['J', 'Donc on bluffe avec les mains qui ne valent rien.'],
    ['Y', 'Exactement. Maintenant, flop huit, sept, quatre, avec deux cœurs. Là, le bouton checke une fois sur deux.'],
    ['J', 'Pourquoi ?'],
    ['Y', 'Parce que ce flop aide la grosse blinde : elle a plein de petites cartes. Alors le bouton checke ses paires moyennes. Et quand il mise, il mise gros : plus que le pot avec ses overpaires, trois quarts du pot ou plus avec ses tirages couleur.'],
    ['J', 'Et côté grosse blinde, je défends comment ?'],
    ['Y', 'Sur roi, huit, trois, face à un tiers du pot, tu te couches quatre fois sur dix. Tes petites paires paient presque toujours. Face à trois quarts du pot, tu te couches plus d’une fois sur deux.'],
    ['J', 'Et sur huit, sept, quatre ?'],
    ['Y', 'Face à un tiers du pot, tu ne te couches qu’un peu plus d’une fois sur quatre. Et avec un tirage couleur, tu relances plus de huit fois sur dix. Le flop est pour toi.'],
    ['J', 'Et au club ?'],
    ['Y', 'Beaucoup misent au flop à chaque fois. Sur les flops bas, défends plus large et relance tes tirages. Mais quand un joueur du club fait check-relance, crois-le : c’est presque toujours deux paires ou mieux.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Tu as relancé au cut-off. Flop roi, sept, deux. Quelle taille ?'],
    ['P', 5],
    ['J', 'Un tiers du pot.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Huit, sept, cinq avec deux cœurs. Tu as as-roi sans cœur. Que fais-tu le plus souvent ?'],
    ['P', 5],
    ['J', 'Je checke.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Il mise un tiers du pot. Quelle part de tes mains dois-tu défendre ?'],
    ['P', 5],
    ['J', 'Environ trois quarts.'],
    ['Y', 'Parfait. On résume. Tableau sec et haut : mise petite et fréquente. Tableau bas et connecté : check plus souvent, et mises plus grosses. Plus il y a d’adversaires, moins on bluffe. Vingt pour cent face à un tiers du pot. Et le check-raise avec les meilleures mains et les gros tirages. À bientôt !']
  ];

  L[25].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, la turn. Franchement, c’est juste la quatrième carte, non ?'],
    ['Y', 'Salut ! Justement. C’est la carte que la plupart des joueurs jouent en pilote automatique. Au flop, on a des repères. À la river, on réfléchit, parce que c’est la fin. Et la turn, on la traverse sans plan.'],
    ['J', 'Et c’est grave ?'],
    ['Y', 'C’est souvent là que le pot devient gros. Regarde. Tu ouvres, la grosse blinde paie. Il y a environ cinq grosses blindes au flop. Tu mises la moitié, elle paie. À la turn, il y en a déjà presque onze.'],
    ['J', 'Et si je mise encore ?'],
    ['Y', 'Deux tiers du pot, c’est plus de sept grosses blindes d’un coup. Et à la river, une mise de plus t’envoie presque à tapis.'],
    ['J', 'Donc la turn, c’est le moment de décider.'],
    ['Y', 'Voilà. Est-ce que ta main vaut trois mises ? Après, il est souvent trop tard.'],
    ['J', 'Alors je continue à miser quand ?'],
    ['Y', 'On le voit sur une main. Tu es au bouton avec valet-dix de pique. Tu relances, la grosse blinde paie. Flop : huit de pique, sept de carreau, deux de trèfle. Tu mises un tiers, elle paie.'],
    ['J', 'Je n’ai rien. Hauteur valet.'],
    ['Y', 'Pas de paire, d’accord. Mais un neuf te donne la quinte. C’est un tirage ventral. Et la turn… l’as de pique.'],
    ['J', 'Un as. Je n’en ai pas…'],
    ['Y', 'Regarde mieux. Tu as deux piques en main. Il y en a deux au tableau.'],
    ['J', 'Ah ! Tirage couleur !'],
    ['Y', 'Neuf piques, plus les trois neufs qui ne sont pas des piques. Douze cartes. Environ vingt-quatre pour cent de toucher. Et surtout, l’as fait peur à la grosse blinde.'],
    ['J', 'Pourquoi ? Elle peut avoir un as.'],
    ['Y', 'Réfléchis à sa range. As-roi, as-dame : beaucoup de joueurs les auraient sur-relancés. Et un petit as, elle l’aurait souvent lâché au flop. Toi, au bouton, tu as plein d’as.'],
    ['J', 'Donc l’as m’aide, moi.'],
    ['Y', 'Il aide ta range bien plus que la sienne. C’est une bonne carte pour miser une deuxième fois.'],
    ['J', 'Combien ?'],
    ['Y', 'Deux tiers du pot. Sept grosses blindes pour en gagner onze. Il faut qu’elle se couche un peu moins de quatre fois sur dix pour que ce soit rentable.'],
    ['J', 'Et si elle paie ?'],
    ['Y', 'Tu as encore vingt-quatre pour cent de toucher. C’est un semi-bluff. Deux façons de gagner.'],
    ['J', 'Et si la turn avait été un sept ?'],
    ['Y', 'C’est l’inverse. Le sept double le tableau. Et c’est elle qui a payé avec des sept, des petites paires. La carte l’aide, elle. Avec valet-dix sans tirage couleur, tu checkes.'],
    ['J', 'Donc la question à chaque turn…'],
    ['Y', 'Cette carte aide qui ? Ma range, ou la sienne ? Si c’est la tienne, et que tu as des chances en plus, continue. Si c’est la sienne, ralentis.'],
    ['J', 'Et avec une vraie main ? Une paire d’as ?'],
    ['Y', 'Même logique. Paire d’as, sans cœur. La turn amène le troisième cœur. Tu mises gros ?'],
    ['J', 'Euh… non ?'],
    ['Y', 'Non. Les mains qui paient une grosse mise te battent souvent. Tu ralentis. Tu mises petit, ou tu checkes.'],
    ['J', 'Et la surmise ? Miser plus que le pot ?'],
    ['Y', 'À la turn, ça marche sur une carte blanche, quand tu as plus de mains très fortes que lui. Tu as le brelan, la double paire. Lui a surtout des paires moyennes. Une surmise lui pose un problème énorme.'],
    ['J', 'Et si c’est moi qui prends une surmise ?'],
    ['Y', 'Tu comptes. Face à une fois et demie le pot, il te faut environ trente-huit pour cent. Contre un nit, tu te couches. Contre un joueur qui bluffe beaucoup, tu paies.'],
    ['J', 'Et si personne n’a misé au flop ?'],
    ['Y', 'Si tu as checké en position, et qu’il checke encore la turn, il a montré deux fois de la faiblesse. C’est le moment de miser, même avec une main moyenne.'],
    ['J', 'Avant le quiz, des exemples du solveur ?'],
    ['Y', 'Allez. Bouton contre grosse blinde, quarante blindes. Flop roi, huit, trois. Le bouton a misé un tiers du pot, la grosse blinde a payé. Pot de neuf blindes, il en reste trente-six.'],
    ['J', 'Et la turn ?'],
    ['Y', 'Un deux de carreau. Une carte qui ne change presque rien. La grosse blinde checke.'],
    ['J', 'Le bouton mise ?'],
    ['Y', 'Avec sa top paire, neuf fois sur dix, et le plus souvent la taille du pot. Avec une paire moyenne ou as hauteur, il checke presque toujours.'],
    ['J', 'Pourquoi aussi gros avec la top paire ?'],
    ['Y', 'Parce qu’à quarante blindes, une mise du pot à la turn prépare le tapis à la river. Trois rues de valeur.'],
    ['J', 'Et si la turn est un as ?'],
    ['Y', 'Là, regarde bien. Ta paire de rois du flop devient une paire moyenne. Le solveur la checke à chaque fois.'],
    ['J', 'Ah oui, je n’y aurais pas pensé.'],
    ['Y', 'C’est l’erreur classique : jouer sa main du flop au lieu de regarder le nouveau tableau.'],
    ['J', 'Et en défense, face à une mise du pot à la turn ?'],
    ['Y', 'La grosse blinde se couche à peu près une fois sur deux. Top paire : elle paie presque toujours. Paire moyenne : c’est serré, elle paie un peu plus d’une fois sur deux. Petite paire : elle se couche sept fois sur dix.'],
    ['J', 'Et si personne n’a misé au flop ?'],
    ['Y', 'Alors la grosse blinde peut miser la turn. Avec ses paires moyennes, huit fois sur dix. Le bouton a checké le flop : il a rarement un roi.'],
    ['J', 'Et si elle checke encore ?'],
    ['Y', 'Le bouton mise deux fois sur trois. Le pot est là, personne n’en veut vraiment : il le prend.'],
    ['J', 'On fait le quiz ?'],
    ['Y', 'Première question. Tu as relancé et misé au flop huit, six, deux. La turn est un roi. Bonne carte pour miser encore ?'],
    ['P', 5],
    ['J', 'Oui. Le roi aide ma range.'],
    ['Y', 'Exactement.'],
    ['Y', 'Deuxième question. Face à une mise du pot, quelle équité te faut-il ?'],
    ['P', 5],
    ['J', 'Trente-trois pour cent.'],
    ['Y', 'Oui.'],
    ['Y', 'Troisième question. Paire d’as sans cœur. La turn amène le troisième cœur. Tu accélères ou tu ralentis ?'],
    ['P', 5],
    ['J', 'Je ralentis.'],
    ['Y', 'Parfait. On résume. À la turn, le pot devient gros : décide si ta main vaut trois mises. Continue sur les cartes qui aident ta range, surtout avec des tirages. Ralentis sur celles qui aident la sienne, même avec une belle paire. Et l’exercice « Outs et cote » t’attend dans S’entraîner. À bientôt !']
  ];

  L[28].podcast = [
    ['J', 'Salut Yo ! La river. Le moment où je me pose le plus de questions.'],
    ['Y', 'Salut ! C’est normal. C’est la dernière décision, et souvent la plus chère. Mais la river a un avantage énorme.'],
    ['J', 'Lequel ?'],
    ['Y', 'Plus aucune carte à venir. Ta main ne changera plus. Donc on peut la ranger dans une de trois cases.'],
    ['J', 'Trois cases ?'],
    ['Y', 'Valeur : ta main bat la plupart des mains qui vont payer. Attrape-bluff : elle bat ses bluffs, mais perd contre ses vraies mains. Et bluff : elle ne gagne presque jamais si on montre.'],
    ['J', 'Et chaque case a son action ?'],
    ['Y', 'Oui. La valeur mise. L’attrape-bluff checke, et décide s’il paie. Le bluff mise, ou abandonne.'],
    ['J', 'Comment je sais si ma main est de la valeur ?'],
    ['Y', 'Une question. Si je mise et qu’il paie, est-ce que je gagne plus d’une fois sur deux ? Pas contre toutes ses mains. Contre celles qui paient.'],
    ['J', 'Et si oui ?'],
    ['Y', 'Tu mises. C’est là que les joueurs serrés perdent beaucoup. Ils checkent des mains qui auraient été payées par pire.'],
    ['J', 'Même avec une paire moyenne ?'],
    ['Y', 'Ça dépend de l’adversaire. Contre un joueur qui paie large, une petite mise avec une top paire moyenne rapporte. Il paie avec sa deuxième paire, sa petite paire.'],
    ['J', 'Et contre un nit ?'],
    ['Y', 'Il ne paie qu’avec mieux. Tu checkes.'],
    ['J', 'Et les bluffs ?'],
    ['Y', 'Les meilleurs bluffs sont des tirages ratés. Des mains qui ne gagnent jamais en checkant. Et encore mieux : qui bloquent ses meilleures mains.'],
    ['J', 'Bloquent ?'],
    ['Y', 'Le tableau a trois piques. Tu as l’as de pique, sans la couleur. Il ne peut pas avoir la couleur à l’as. Tu enlèves sa meilleure main.'],
    ['J', 'Malin. Et je bluffe souvent ?'],
    ['Y', 'Pour une mise du pot, à peu près une mise sur trois peut être un bluff. Deux de valeur pour un bluff. Mais au club, contre des joueurs qui paient beaucoup, on bluffe moins que ça.'],
    ['J', 'Et l’erreur à éviter ?'],
    ['Y', 'Bluffer avec une paire moyenne qui gagnait souvent en checkant. Tu as une paire de huit. En checkant, tu gagnes souvent. Si tu mises, les mains pires se couchent, les meilleures paient.'],
    ['J', 'J’ai transformé une main gagnante en main perdante.'],
    ['Y', 'Exactement. Les paires moyennes, à la river, sont des attrape-bluffs. Pas des bluffs.'],
    ['J', 'Et quand c’est lui qui mise, et que j’ai un attrape-bluff ?'],
    ['Y', 'Deux étapes. Un : le prix. Face à une mise du pot, trente-trois pour cent. Deux : combien de bluffs il a vraiment.'],
    ['J', 'Et ça dépend du joueur.'],
    ['Y', 'Voilà. Un nit qui a payé deux fois et mise gros : presque jamais de bluff. Couche-toi. Un joueur agressif : beaucoup. Paie plus large. Et un récréatif qui mise petit : souvent une main moyenne. Tu paies.'],
    ['J', 'Une main ?'],
    ['Y', 'Tu ouvres au bouton avec dame-valet de cœur. La grosse blinde paie. Flop : dix de pique, neuf de pique, deux de carreau. Tu as un tirage quinte. Tu mises, elle paie.'],
    ['J', 'Et la turn ?'],
    ['Y', 'Quatre de trèfle. Tu checkes. River : as de pique. Tu as raté. Hauteur dame. Elle checke.'],
    ['J', 'Je ne gagne jamais en checkant.'],
    ['Y', 'Exactement. Et l’as fait peur. Elle avait souvent une paire de neuf ou de dix. Tu peux miser les deux tiers. Et si ton valet avait été le valet de pique ?'],
    ['J', 'Je bloquerais une partie de ses couleurs. Encore mieux.'],
    ['Y', 'Parfait. Le quiz ?'],
    ['Y', 'Première question. Une paire moyenne qui bat les bluffs, mais pas la valeur ?'],
    ['P', 5],
    ['J', 'Un attrape-bluff.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Trois piques au tableau. Meilleur bluff : un tirage raté avec l’as de pique, ou une paire de deux ?'],
    ['P', 5],
    ['J', 'L’as de pique.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Un nit mise gros à la river. Tu as un attrape-bluff.'],
    ['P', 5],
    ['J', 'Je me couche.'],
    ['Y', 'Parfait. On résume. À la river, range ta main : valeur, attrape-bluff, ou bluff. Mise pour la valeur si tu bats plus de la moitié des mains qui paient. Bluffe avec des tirages ratés qui bloquent. Jamais avec une paire qui gagnait en checkant. Et avec un attrape-bluff, compare le prix aux vrais bluffs du joueur. À bientôt !']
  ];
  L[31].podcast = [
    ['J', 'Salut Yo ! Le SPR. Encore un sigle.'],
    ['Y', 'Salut ! Celui-là est précieux. Il te dit, avant même le flop, quelles mains pourront aller à tapis.'],
    ['J', 'Ça se calcule comment ?'],
    ['Y', 'Tu prends le tapis qui reste. Le plus petit des deux. Et tu le divises par le pot au flop.'],
    ['J', 'Un exemple ?'],
    ['Y', 'Tu ouvres à deux et demie. Le bouton sur-relance à huit. Tu paies. Les blindes se sont couchées. Le pot au flop fait environ dix-sept grosses blindes et demie.'],
    ['J', 'Et il nous reste ?'],
    ['Y', 'Vous aviez cent. Il vous reste quatre-vingt-douze. Quatre-vingt-douze divisé par dix-sept et demie : environ cinq.'],
    ['J', 'Et ça me dit quoi, cinq ?'],
    ['Y', 'Combien de mises il faut pour mettre tout l’argent au milieu. Avec cinq, deux mises suffisent. Avec dix-sept, il en faut trois grosses.'],
    ['J', 'Et donc ?'],
    ['Y', 'Donc voilà les repères. Sous trois : top paire bon kicker, et mieux, part à tapis sans hésiter. De trois à six : une overpaire, une top paire forte s’engagent. De six à treize : il faut une double paire ou mieux. Au-dessus de treize : les mains moyennes contrôlent le pot.'],
    ['J', 'Et les valeurs habituelles ?'],
    ['Y', 'À cent grosses blindes, une ouverture payée : environ dix-sept. Un pot sur-relancé : environ cinq. Un pot quatre-bet : environ deux.'],
    ['J', 'Et en tournoi ?'],
    ['Y', 'Les tapis sont plus courts. Donc les SPR sont plus bas. À trente grosses blindes, même une simple ouverture payée tourne autour de six.'],
    ['J', 'Donc en pot sur-relancé, ma top paire vaut plus cher.'],
    ['Y', 'Exactement. L’erreur classique, c’est de jouer une top paire en checkant et en payant, dans un pot sur-relancé, avec un SPR de quatre.'],
    ['J', 'Et pourquoi c’est une erreur ?'],
    ['Y', 'Tu laisses passer de la valeur. Tu offres des cartes gratuites. Et à la fin, tu paies quand même ton tapis à la river, contre une range plus forte. Avec un SPR de quatre, une top paire bon kicker prépare le tapis dès le flop.'],
    ['J', 'Et la différence entre celui qui sur-relance et celui qui paie ?'],
    ['Y', 'Celui qui sur-relance a une range plus forte. Sur un tableau avec un as ou un roi, il mise souvent et petit. Celui qui paie a une range plafonnée.'],
    ['J', 'Plafonnée ?'],
    ['Y', 'Il aurait relancé encore avec les as et les rois. Donc il ne les a presque jamais. Face à une grosse mise sur un tableau effrayant, il ne doit pas tout payer.'],
    ['J', 'Et la surmise ?'],
    ['Y', 'Avec un SPR de deux ou trois, une surmise au flop, c’est un tapis. Et c’est souvent la meilleure taille avec une main forte : tu ne laisses aucune carte gratuite.'],
    ['J', 'Une main ?'],
    ['Y', 'Tournoi en ligne. Tu as trente-cinq grosses blindes au cut-off. Tu ouvres à deux. Le bouton paie. Les blindes se couchent. Avec les antes, il y a environ six grosses blindes et demie au milieu. Il te reste trente-trois.'],
    ['J', 'SPR d’à peu près cinq.'],
    ['Y', 'Bravo. Tu as as-roi. Flop : roi, neuf, quatre.'],
    ['J', 'Top paire, meilleur kicker, SPR cinq… c’est une main d’engagement.'],
    ['Y', 'Exactement. Tu mises la moitié du pot. Il paie. Turn : une petite carte. Tu mises encore. Et à la river, ton tapis part facilement.'],
    ['J', 'Et avec cent grosses blindes ?'],
    ['Y', 'SPR de quinze. La même main devrait contrôler le pot. Tu vois, c’est la profondeur qui décide. Le quiz ?'],
    ['Y', 'Première question. Pot de vingt grosses blindes au flop. Il te reste quatre-vingt-dix. SPR ?'],
    ['P', 5],
    ['J', 'Quatre et demi.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. SPR de deux, en pot quatre-bet, avec top paire bon kicker.'],
    ['P', 5],
    ['J', 'J’engage mon tapis.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Tu as payé une sur-relance. Ta range est forte, ou plafonnée ?'],
    ['P', 5],
    ['J', 'Plafonnée.'],
    ['Y', 'Parfait. On résume. Le SPR, c’est le tapis divisé par le pot au flop. Environ dix-sept, cinq, et deux, selon le pot. SPR bas : les paires fortes s’engagent. SPR haut : il faut une double paire. Et en tournoi, les tapis courts font des SPR bas : tes top paires valent plus cher. À bientôt !']
  ];

  L[32].podcast = [
    ['J', 'Salut Yo ! Les pots à plusieurs. Au club, c’est presque tous les coups.'],
    ['Y', 'Salut ! Exactement. Et c’est là que beaucoup de joueurs serrés perdent leur avantage. Parce qu’ils jouent un pot à quatre comme un pot à deux.'],
    ['J', 'Qu’est-ce qui change, concrètement ?'],
    ['Y', 'Un chiffre pour commencer. Au flop, contre un seul adversaire, il a au moins une paire une fois sur deux. Contre trois adversaires, plus de huit fois sur dix.'],
    ['J', 'Huit fois sur dix ? Donc quelqu’un a presque toujours touché.'],
    ['Y', 'Voilà. Conséquence numéro un : on bluffe beaucoup moins. Conséquence numéro deux : il faut une meilleure main pour miser et pour payer.'],
    ['J', 'Et avant le flop ? Mes grosses mains valent moins ?'],
    ['Y', 'Elles gagnent moins souvent, mais elles restent très fortes. À quatre joueurs, chacun a droit à un quart du pot. As-roi gagne trente-neuf pour cent contre trois mains au hasard. Dame-dame, cinquante-quatre.'],
    ['J', 'Bien au-dessus du quart.'],
    ['Y', 'Oui. Alors avec les grosses mains, on relance, pour réduire le nombre de joueurs. Moins il y a d’adversaires, plus elles gagnent souvent.'],
    ['J', 'Et les petites paires ?'],
    ['Y', 'Deux-deux tombe à vingt-deux pour cent contre trois. Huit-sept assortis, vingt-six. Ils sont autour de leur part. Mais quand ils touchent un brelan ou une couleur, ils gagnent un énorme pot.'],
    ['J', 'Donc ces mains aiment entrer pas cher, à plusieurs.'],
    ['Y', 'Exactement. Petites paires, connecteurs assortis, as assortis. Et à l’inverse, les mains comme roi-valet dépareillé, dame-dix, as-neuf…'],
    ['J', 'Elles sont mauvaises ?'],
    ['Y', 'Sur le papier, roi-valet a même plus d’équité que huit-sept assortis. Mais quand il touche une paire, il est souvent dominé. Et il fait rarement une couleur ou une quinte. Ce sont les mains qui perdent le plus d’argent dans les pots à plusieurs.'],
    ['J', 'Passons au flop. Je relance avec roi-dame, trois joueurs paient. Flop roi, sept, deux.'],
    ['Y', 'Top paire, bon kicker. Contre un adversaire, tu gagnes quatre-vingt-sept pour cent. Contre trois, encore soixante-huit. Tu mises pour la valeur.'],
    ['J', 'Et si j’ai neuf-neuf sur ce flop ?'],
    ['Y', 'Là, c’est différent. Contre un adversaire, soixante-treize pour cent : tu mises. Contre trois, quarante pour cent : tu checkes. C’est exactement le genre de main qui coûte cher quand on oublie qu’on est à quatre.'],
    ['J', 'Et quelle taille quand je mise ?'],
    ['Y', 'La moitié aux deux tiers du pot. Il y a plus de tirages en face, il faut les faire payer cher. Une petite mise à quatre fait payer tout le monde.'],
    ['J', 'Et mes tirages, justement ?'],
    ['Y', 'Ils prennent de la valeur. As-cinq de cœur sur roi, huit de cœur, trois. Tirage couleur max. Contre trois adversaires, tu gardes quarante-six pour cent. Avec autant d’argent dans le pot, tu paies sans hésiter, et tu peux même relancer pour grossir le pot.'],
    ['J', 'Mais le semi-bluff ?'],
    ['Y', 'Il marche moins bien. Avec trois joueurs, il est rare que tout le monde se couche. Tu mises ton tirage pour grossir le pot, pas pour faire coucher.'],
    ['J', 'Et un petit tirage couleur, au sept ?'],
    ['Y', 'Prudence. Contre trois joueurs, une couleur plus haute est souvent déjà là quand la tienne rentre. Tu perds un gros pot avec une belle main. C’est pour ça qu’on préfère les as assortis.'],
    ['J', 'En ligne, il y a souvent trois limpers avant moi. Je fais quoi ?'],
    ['Y', 'Ça dépend de ta main. Avec une main forte, paires de neuf et plus, as-roi, as-dame, tu relances pour isoler. Trois blindes, plus une par limper. Avec trois limpers, six blindes.'],
    ['J', 'Et avec cinq-cinq ?'],
    ['Y', 'Tu limpes derrière. Tu entres pas cher dans un pot à plusieurs, exactement ce que ta main aime. Si tu touches ton brelan, tu gagnes un gros pot.'],
    ['J', 'Et roi-valet dépareillé ?'],
    ['Y', 'Ne limpe pas. Relance si tu es en position et que les limpers sont faibles, sinon couche-toi. C’est la main piège des pots à plusieurs.'],
    ['J', 'Dernière chose : quelqu’un mise devant moi, et il reste deux joueurs derrière.'],
    ['Y', 'Paie plus serré. Un joueur derrière peut encore relancer, et tu te retrouves coincé. Et au club, une mise dans un pot à quatre, c’est souvent une vraie main. Une relance au flop à plusieurs, c’est presque toujours deux paires ou mieux.'],
    ['J', 'Donc je me couche plus.'],
    ['Y', 'Avec tes mains moyennes, oui. Avec tes tirages max et tes grosses mains, tu continues.'],
    ['J', 'On fait le quiz ?'],
    ['Y', 'Première question. Contre trois adversaires, à quelle fréquence au moins l’un d’eux a une paire au flop ?'],
    ['P', 5],
    ['J', 'Plus de huit fois sur dix.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Roi, sept, deux, quatre joueurs. Tu as neuf-neuf.'],
    ['P', 5],
    ['J', 'Je checke : contre trois, ma paire ne gagne que quarante pour cent.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Trois limpers, tu es au bouton avec cinq-cinq.'],
    ['P', 5],
    ['J', 'Je limpe derrière.'],
    ['Y', 'Parfait. On résume. À plusieurs, quelqu’un a presque toujours touché : moins de bluffs, plus de valeur. Les grosses mains relancent pour réduire le nombre de joueurs. Les petites paires et les connecteurs assortis entrent pas cher. Top paire bon kicker se mise encore, une paire moyenne checke. Les tirages max paient et grossissent le pot. Et face aux limpers, isole avec les mains fortes, limpe derrière avec les mains spéculatives. À bientôt !']
  ];

  L[33].podcast = [
    ['J', 'Salut Yo ! Les phases d’un tournoi. Je crois que je joue pareil du début à la fin.'],
    ['Y', 'Salut ! C’est très fréquent. Et ça coûte cher. Un tournoi, c’est une suite de phases. Chacune a ses règles.'],
    ['J', 'On commence par le début.'],
    ['Y', 'Tapis profonds. Cent grosses blindes et plus. Là, tu joues serré-agressif. Tu cherches les gros pots avec les grosses mains. Et tu évites les gros bluffs.'],
    ['J', 'Pourquoi pas de bluffs ?'],
    ['Y', 'Parce que c’est la phase où les récréatifs donnent le plus de jetons. Ils paient trop. Ton arme, c’est la mise de valeur.'],
    ['J', 'Et le milieu ?'],
    ['Y', 'Les antes arrivent. Et ça change tout. Avec l’ante de la grosse blinde, le pot de départ passe d’une grosse blinde et demie à deux et demie.'],
    ['J', 'Donc voler rapporte plus.'],
    ['Y', 'Beaucoup plus, pour le même risque. Tu élargis tes ouvertures en fin de table. Et tu défends plus en grosse blinde.'],
    ['J', 'Et la bulle ?'],
    ['Y', 'Juste avant les places payées, les tapis moyens se crispent. Ils ne veulent pas sauter juste avant l’argent. Résultat ?'],
    ['J', 'Ils se couchent trop.'],
    ['Y', 'Voilà. C’est le moment de les voler. Les petits tapis, eux, doivent pousser avant d’être trop courts. Et les gros tapis attaquent.'],
    ['J', 'Et si c’est moi, le tapis moyen ?'],
    ['Y', 'Alors c’est toi qui dois faire attention… à payer. Payer un tapis devient très cher. Perdre te coûte bien plus que gagner ne te rapporte. On le verra avec l’ICM.'],
    ['J', 'Mais je peux encore pousser ?'],
    ['Y', 'Oui. Ce sont les autres qui doivent payer. C’est l’erreur classique : payer un tapis à la limite, à la bulle, comme en début de tournoi.'],
    ['J', 'Et quand je suis gros tapis ?'],
    ['Y', 'Là, tu as une arme. Tu ouvres plus large, surtout quand les tapis moyens sont à ta gauche. Ils ne peuvent pas te contrer sans risquer leur tournoi.'],
    ['J', 'Et l’autre gros tapis ?'],
    ['Y', 'Tu l’évites. Vous avez tous les deux beaucoup à perdre. Un coup moyen contre lui, et tu redeviens tapis moyen.'],
    ['J', 'Et après la bulle ?'],
    ['Y', 'Beaucoup de joueurs se relâchent. Ils sont dans l’argent, ils poussent plus large. Tu paies un peu plus large contre eux. Puis, à chaque palier de gains, la prudence revient.'],
    ['J', 'Une main ?'],
    ['Y', 'Freeroll du club. Cinquante et un joueurs, quinze payés. Il en reste seize. Tu as soixante grosses blindes, le plus gros tapis de ta table.'],
    ['J', 'Et à ma gauche ?'],
    ['Y', 'Deux joueurs avec vingt grosses blindes, très serrés depuis dix minutes. Tout le monde se couche jusqu’à toi, au cut-off. Tu as dix-sept assorti.'],
    ['J', 'En temps normal, je me couche.'],
    ['Y', 'Ici, tu ouvres à deux. Ils vont se coucher presque à chaque fois. Et si l’un d’eux pousse son tapis ?'],
    ['J', 'Je me couche. Je n’ai risqué que deux grosses blindes.'],
    ['Y', 'Exactement. Le quiz ?'],
    ['Y', 'Première question. Avec l’ante de la grosse blinde, combien vaut le pot de départ ?'],
    ['P', 5],
    ['J', 'Deux grosses blindes et demie.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Gros tapis à la bulle, tapis moyens à ta gauche. Tu ouvres plus large ou plus serré ?'],
    ['P', 5],
    ['J', 'Plus large.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Juste après la bulle, les autres poussent plus large. Tu paies plus large ?'],
    ['P', 5],
    ['J', 'Un peu plus large, oui.'],
    ['Y', 'Parfait. On résume. Au début : serré-agressif, et la valeur contre les récréatifs. Avec les antes : on vole et on défend plus. À la bulle : les tapis moyens se crispent, le gros tapis attaque, et on paie moins. Après la bulle : on paie un peu plus. À bientôt !']
  ];

  L[35].podcast = [
   [
    "J",
    "Salut Yo ! Aujourd’hui, le tapis moyen : entre vingt-cinq et quarante grosses blindes. Au club, j’y suis très souvent."
   ],
   [
    "Y",
    "Salut ! Tout le monde y est souvent. Avec nos niveaux de vingt minutes, on y arrive vite. Et c’est là qu’on fait le plus d’erreurs. On commence par une question : pourquoi quarante grosses blindes, c’est une frontière ?"
   ],
   [
    "J",
    "Parce que la règle du club change à quarante ?"
   ],
   [
    "Y",
    "Aussi. Mais surtout à cause d’un calcul. Tu ouvres à deux grosses blindes, la grosse blinde paie. Avec la petite blinde et l’ante, il y a combien au milieu ?"
   ],
   [
    "J",
    "Deux, plus deux, plus un demi, plus un… cinq et demi."
   ],
   [
    "Y",
    "Voilà. Avec cent grosses blindes, il te reste quatre-vingt-dix-huit derrière : presque dix-huit fois le pot. Tu as de la marge pour jouer trois rues, te coucher sur une grosse relance."
   ],
   [
    "J",
    "Et avec trente ?"
   ],
   [
    "Y",
    "Il te reste vingt-huit. Cinq fois le pot. Une mise de la moitié au flop, une à la turn, et tout ton tapis est au milieu. On appelle ce rapport le SPR. Plus il est petit, plus une simple paire forte suffit pour s’engager."
   ],
   [
    "J",
    "Donc à trente, je réfléchis autrement."
   ],
   [
    "Y",
    "Avant même le flop, la vraie question devient : suis-je prêt à mettre tout mon tapis avec cette main ?"
   ],
   [
    "J",
    "Et mes ouvertures, elles changent ?"
   ],
   [
    "Y",
    "D’un cran à chaque place. Dix-sept et demi pour cent aux premières places, vingt-deux et demi au hijack, vingt-huit au cut-off, trente-cinq au bouton et en petite blinde. Mais ce ne sont pas n’importe quelles mains qui sortent."
   ],
   [
    "J",
    "Lesquelles ?"
   ],
   [
    "Y",
    "Celles qui gagnent grâce aux gros pots après le flop. Sept-six assortis, six-cinq assortis. Elles comptaient sur les cotes implicites : les jetons qu’on gagne plus tard quand on touche la quinte. À trente grosses blindes, l’adversaire n’a plus assez derrière pour te les payer."
   ],
   [
    "J",
    "Et celles qui restent ?"
   ],
   [
    "Y",
    "Les mains qui aiment le tapis : les paires, les as avec un bon kicker, roi-dame, roi-valet. Exemple : sept-six de cœur au hijack. Ouvert à quarante grosses blindes et plus, plus à trente. As-neuf au hijack, lui, reste une ouverture à trente."
   ],
   [
    "J",
    "Et la taille ?"
   ],
   [
    "Y",
    "Toujours deux grosses blindes. Plus gros ne sert à rien : tu perdrais plus quand tu dois te coucher sur un tapis."
   ],
   [
    "J",
    "Justement, le tapis derrière moi. C’est là que je bloque. J’ouvre, on me relance à tapis, et je ne sais jamais si je paie."
   ],
   [
    "Y",
    "Alors on calcule ensemble, une fois, et tu garderas la méthode. Trente grosses blindes. Tu ouvres à deux au cut-off avec as-dix dépareillé. Le bouton fait tapis pour vingt-cinq. Qu’est-ce qu’il y a dans le pot ?"
   ],
   [
    "J",
    "Ses vingt-cinq, mes deux, la petite blinde, la grosse blinde, l’ante… vingt-neuf et demi."
   ],
   [
    "Y",
    "Parfait. Et tu dois payer combien ?"
   ],
   [
    "J",
    "Vingt-trois."
   ],
   [
    "Y",
    "Pour un pot final de cinquante-deux et demi. Vingt-trois divisé par cinquante-deux et demi : il te faut quarante-quatre pour cent de chances."
   ],
   [
    "J",
    "Et as-dix, il a combien ?"
   ],
   [
    "Y",
    "Ça dépend de sa range. Un bouton qui fait tapis sur un cut-off, c’est environ douze pour cent des mains : les paires à partir de quatre-quatre, les as assortis à partir de as-neuf, roi-dix assortis et mieux, dame-valet assortis, as-dix et mieux, roi-dame. Contre ça, as-dix gagne environ quarante pour cent."
   ],
   [
    "J",
    "Quarante, c’est moins que quarante-quatre."
   ],
   [
    "Y",
    "Donc tu te couches, même si ça fait mal. Avec as-valet, tu as environ quarante-six pour cent : tu paies."
   ],
   [
    "J",
    "Et me coucher après avoir ouvert, ce n’est pas une erreur ?"
   ],
   [
    "Y",
    "Non. Tu perds deux grosses blindes. C’est le prix normal de toutes les fois où ton ouverture prend les blindes sans combat."
   ],
   [
    "J",
    "Et le resteal ? Tu en parles souvent."
   ],
   [
    "Y",
    "C’est l’autre côté du même coup. Tu as vingt-cinq grosses blindes au bouton avec as-cinq de carreau. Le cut-off ouvre. Tu fais tapis."
   ],
   [
    "J",
    "Avec as-cinq ? C’est léger."
   ],
   [
    "Y",
    "Regarde les chiffres. Le cut-off ouvre vingt-huit pour cent des mains. Il ne paie ton tapis qu’avec environ un quart : sept-sept et mieux, as-valet assortis et mieux, roi-dame assortis, as-dame et mieux. Trois fois sur quatre, il se couche et tu gagnes quatre grosses blindes et demie."
   ],
   [
    "J",
    "Et la fois où il paie ?"
   ],
   [
    "Y",
    "As-cinq assorti gagne encore environ trente-trois pour cent. Si tu fais le calcul, tu gagnes en moyenne une grosse blinde et demie à chaque fois. Alors que te coucher rapporte zéro."
   ],
   [
    "J",
    "Même en étant derrière quand il paie."
   ],
   [
    "Y",
    "Voilà toute la force du tapis. Et pourquoi as-cinq plutôt que sept-sept ? Les deux marchent, mais ton as retire des as forts à sa range de call. On dit que c’est un bloqueur. Les as assortis et les grosses figures sont les meilleurs resteals."
   ],
   [
    "J",
    "Et en grosse blinde, avec la règle du club ?"
   ],
   [
    "Y",
    "Sous quarante grosses blindes, pas de call et pas de petit trois-bet. Le resteal à tapis, lui, reste permis. C’est même la seule option qui reste."
   ],
   [
    "J",
    "Et après le flop, à trente ?"
   ],
   [
    "Y",
    "Une règle. Si ta main est assez bonne pour miser pour la valeur, demande-toi tout de suite si elle est prête à aller au bout. Si oui, mise la moitié du pot au flop et prépare le tapis à la turn. Si non, checke et garde le pot petit. Ce que tu ne veux plus : payer au flop, payer à la turn, et te coucher à la river."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Tu ouvres à deux, on te fait tapis vingt-cinq, il y a vingt-neuf et demi dans le pot. Quelle équité te faut-il ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Quarante-quatre pour cent."
   ],
   [
    "Y",
    "Oui. Deuxième question. Pourquoi sept-six assortis sort de l’ouverture du hijack à trente grosses blindes ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Parce qu’il comptait sur les cotes implicites, et qu’il n’y a plus assez de jetons derrière."
   ],
   [
    "Y",
    "Parfait. Troisième question. Au club, trente grosses blindes en grosse blinde, le bouton ouvre. Tes options ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Tapis ou fold."
   ],
   [
    "Y",
    "Exact. On résume. Sous quarante grosses blindes, le rapport tapis-pot devient petit : chaque décision avant le flop pose la question du tapis. Les mains spéculatives sortent, les mains qui aiment le tapis restent. Face à un tapis, tu calcules la cote et ton équité contre sa range. Et le resteal à tapis rapporte même quand on te paie. À bientôt !"
   ]
  ];
  L[36].podcast = [
   [
    "J",
    "Salut Yo ! Aujourd’hui, le tapis de quinze à vingt-cinq grosses blindes."
   ],
   [
    "Y",
    "Salut ! La zone où chaque ouverture est presque un engagement. Commençons par une situation. Tu as seize grosses blindes au cut-off, as-huit dépareillé, tout le monde s’est couché. Tu fais quoi ?"
   ],
   [
    "J",
    "J’ouvre à deux grosses blindes, comme d’habitude."
   ],
   [
    "Y",
    "Et si la grosse blinde fait tapis ?"
   ],
   [
    "J",
    "Euh… je ne sais pas. Je me couche, sûrement."
   ],
   [
    "Y",
    "Tu viens de perdre deux grosses blindes sur seize. Et si tu paies, tu es souvent derrière. C’est le dilemme de la petite ouverture avec un petit tapis."
   ],
   [
    "J",
    "Alors je fais quoi ?"
   ],
   [
    "Y",
    "Tapis direct. As-huit ne veut pas payer un tapis, mais il en fait un très bon : les blindes doivent avoir une vraie main pour payer, et tu ne te poses plus de question."
   ],
   [
    "J",
    "Donc je pousse tout le temps à seize ?"
   ],
   [
    "Y",
    "Non. La règle simple : une main qui veut être payée, tu l’ouvres normalement à deux grosses blindes. Les paires moyennes, as-roi : tu seras content qu’on te fasse tapis dessus. Une main qui ne veut pas payer un tapis mais qui en fait un bon, tu pousses directement."
   ],
   [
    "J",
    "Et vers vingt-cinq ?"
   ],
   [
    "Y",
    "Là, l’ouverture à deux grosses blindes reprend le dessus pour presque tout. Le tapis direct devient trop gros pour ce qu’il rapporte."
   ],
   [
    "J",
    "Et quand quelqu’un a ouvert avant moi ?"
   ],
   [
    "Y",
    "C’est le re-shove : ton tapis par-dessus son ouverture. Tout dépend de sa place. Contre une ouverture du début de table, sa range est forte. Tu ne voles pas : tu mets ta valeur. Neuf-neuf et mieux, as-dame assortis et mieux, as-roi. Trois à quatre pour cent des mains."
   ],
   [
    "J",
    "Et contre le bouton ?"
   ],
   [
    "Y",
    "Contre une ouverture tardive, cut-off, bouton, petite blinde, sa range est large : tu re-shoves douze à vingt et un pour cent. Les paires à partir de quatre-quatre, as-neuf assortis et mieux, roi-dix assortis, dame-valet assortis, as-dix et mieux, roi-dame."
   ],
   [
    "J",
    "Et son tapis à lui, ça compte ?"
   ],
   [
    "Y",
    "Beaucoup. S’il est très court, moins de douze grosses blindes, il paiera presque toujours : ne re-shove qu’avec de la valeur. S’il a quarante grosses blindes, il risque gros en payant. Il se couche plus souvent, et tu peux élargir."
   ],
   [
    "J",
    "Et au club, en grosse blinde ?"
   ],
   [
    "Y",
    "Sous quarante, c’est tapis ou fold. Exemple : quinze grosses blindes en grosse blinde, le bouton ouvre, tu as roi-dix de cœur. C’est un bon re-shove. Le bouton se couche souvent, et quand il paie avec un as ou une paire moyenne, tu as encore trente à quarante pour cent."
   ],
   [
    "J",
    "Et quand c’est moi qu’on re-shove ?"
   ],
   [
    "Y",
    "Alors il faut savoir avant d’ouvrir ce que tu feras. Exemple : dix-huit grosses blindes, tu ouvres au bouton, la grosse blinde re-shove. Il y a vingt et un et demi dans le pot, tu dois payer seize, pour un pot final de trente-sept et demi."
   ],
   [
    "J",
    "Donc il me faut… quarante-trois pour cent."
   ],
   [
    "Y",
    "Bravo. Contre une grosse blinde qui re-shove large, as-neuf dépareillé gagne environ quarante-six pour cent : tu paies. Roi-valet dépareillé, environ quarante-deux : juste en dessous, tu te couches."
   ],
   [
    "J",
    "C’est serré !"
   ],
   [
    "Y",
    "Oui, c’est pour ça qu’on décide avant. Si tu ouvres et que tu réfléchis trois minutes face au tapis, c’est souvent que la main aurait dû être poussée directement, ou jetée."
   ],
   [
    "J",
    "Un dernier exemple ?"
   ],
   [
    "Y",
    "Vingt-deux grosses blindes en UTG avec sept-sept. Tu ouvres à deux. Le cut-off fait tapis pour trente."
   ],
   [
    "J",
    "Sept-sept, c’est une bonne paire…"
   ],
   [
    "Y",
    "Contre as-roi, oui, tu es légèrement devant. Mais un cut-off qui fait tapis sur une ouverture UTG a surtout des paires hautes et as-roi, as-dame assortis. Contre ça, sept-sept gagne environ trente-deux pour cent. Tu te couches."
   ],
   [
    "J",
    "Et les coups spéciaux, le stop-and-go ?"
   ],
   [
    "Y",
    "Rares. Le stop-and-go : tu paies un trois-bet hors de position en sachant que tu fais tapis au flop quoi qu’il arrive. Ça sert avec dix à quinze grosses blindes, quand la paye est presque forcée. Le limp-shove, lui, est interdit au club, puisqu’on ne limpe pas."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Seize grosses blindes au cut-off, as-huit, personne n’a ouvert. Ton option ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Tapis direct."
   ],
   [
    "Y",
    "Oui. Deuxième question. Contre une ouverture UTG, ton re-shove à quinze grosses blindes, c’est…"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "De la valeur : neuf-neuf et mieux, as-dame assortis, as-roi."
   ],
   [
    "Y",
    "Parfait. Troisième question. Quand décides-tu si tu paies un re-shove ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Avant d’ouvrir."
   ],
   [
    "Y",
    "Exact. On résume. Entre quinze et vingt-cinq grosses blindes : main qui veut être payée, ouverture à deux ; main qui fait un bon tapis sans vouloir en payer un, tapis direct. Le re-shove est serré contre le début de table, large contre les voleurs. En grosse blinde au club, tapis ou fold. Et tu décides avant d’ouvrir si tu paieras. À bientôt !"
   ]
  ];

  L[37].podcast = [
   [
    "J",
    "Salut Yo ! Aujourd’hui, les tables de push-fold. J’ai un peu peur, ça fait beaucoup de chiffres."
   ],
   [
    "Y",
    "Salut ! Rassure-toi : on ne va pas apprendre cent soixante-neuf mains par cœur. On va comprendre la logique et retenir trois repères. D’abord, une table de push-fold, ça répond à quoi ?"
   ],
   [
    "J",
    "À quelles mains je fais tapis ?"
   ],
   [
    "Y",
    "Exactement. Avec ce tapis, à cette place, quand personne n’a ouvert. Tout le reste se couche. Il n’y a pas d’ouverture à deux grosses blindes dans ces tables."
   ],
   [
    "J",
    "Et d’où elles viennent ?"
   ],
   [
    "Y",
    "Elles ont été calculées pour le cours. On calcule les chances de chaque main contre chaque autre, puis on cherche l’équilibre : le point où personne ne gagne à changer seul sa façon de jouer."
   ],
   [
    "J",
    "Donne-moi un exemple à quinze grosses blindes."
   ],
   [
    "Y",
    "En UTG, seulement les très bonnes mains : cinq-cinq et mieux, as-dix assortis et mieux, roi-dame assortis, as-valet et mieux. Environ neuf pour cent. Au hijack, déjà dix-neuf pour cent : toutes les paires, beaucoup d’as assortis. Au bouton, trente-huit pour cent. En petite blinde, soixante-cinq."
   ],
   [
    "J",
    "Soixante-cinq pour cent ? Presque tout !"
   ],
   [
    "Y",
    "Parce que la petite blinde ne joue que contre la grosse blinde. Celle-ci doit avoir une vraie main pour payer, et la petite blinde a déjà mis une demi-blinde. Même dame-sept dépareillé gagne de l’argent à tapis à dix grosses blindes."
   ],
   [
    "J",
    "Et à dix ?"
   ],
   [
    "Y",
    "Tout s’élargit. UTG quinze pour cent, cut-off trente-quatre, bouton quarante-cinq, petite blinde soixante-quinze. Plus ton tapis est court, plus il faut agir. Attendre une main forte, c’est laisser les blindes te manger."
   ],
   [
    "J",
    "Et pour payer un tapis ?"
   ],
   [
    "Y",
    "On paie toujours plus serré qu’on ne pousse. Tu sais pourquoi ?"
   ],
   [
    "J",
    "Parce que… celui qui pousse gagne aussi quand tout le monde se couche ?"
   ],
   [
    "Y",
    "Exactement. Celui qui paie ne gagne qu’à l’abattage. À dix grosses blindes, en grosse blinde contre un tapis du bouton, tu paies environ trente-cinq pour cent des mains. Contre la petite blinde, cinquante-six pour cent, parce qu’elle pousse très large. À quinze grosses blindes contre le cut-off, seulement dix-huit pour cent."
   ],
   [
    "J",
    "Où je trouve tout ça ?"
   ],
   [
    "Y",
    "Dans Ma range. Choisis « moins de vingt grosses blindes » pour les tapis, et l’onglet « Payer un tapis » pour les calls."
   ],
   [
    "J",
    "Et mes trois repères ?"
   ],
   [
    "Y",
    "Un : à dix grosses blindes au bouton, presque la moitié des mains poussent. Toutes les paires, tous les as, presque toutes les figures. Deux : à dix en petite blinde, trois mains sur quatre. Trois : à quinze en UTG, seulement les très bonnes mains."
   ],
   [
    "J",
    "Et la logique derrière ?"
   ],
   [
    "Y",
    "Plus il reste de joueurs derrière toi, plus il y a de chances que l’un d’eux ait une main pour payer : tu dois être serré. Plus ton tapis est court, plus chaque tour de blindes te coûte cher : tu dois être large."
   ],
   [
    "J",
    "Mais au club, les joueurs ne jouent pas à l’équilibre."
   ],
   [
    "Y",
    "Et c’est là que tu gagnes. Contre le joueur qui attend les as et paie trop peu, pousse plus large que la table. Il se couche avec des mains qui devraient payer."
   ],
   [
    "J",
    "Et contre celui qui dit « je ne me couche pas, j’ai payé ma blinde » ?"
   ],
   [
    "Y",
    "Pousse plus serré, mais avec plus de valeur. Les mains comme neuf-six assortis sortent. Les as et les paires restent, parce qu’il les paiera avec pire."
   ],
   [
    "J",
    "Et les tapis autour de moi ?"
   ],
   [
    "Y",
    "Un très gros tapis derrière, qui ne risque rien à payer : resserre un peu. Un tapis moyen qui a peur d’être éliminé avant les places payées : élargis. On le verra au chapitre trente-neuf."
   ],
   [
    "J",
    "Et l’ICM, ça change les tables ?"
   ],
   [
    "Y",
    "Elles sont calculées en jetons. Près d’un palier de prix, l’ICM resserre surtout tes calls. Tes tapis en premier restent proches des tables."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. À dix grosses blindes, part des mains poussées au bouton ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Environ quarante-cinq pour cent. Presque la moitié."
   ],
   [
    "Y",
    "Oui. Deuxième question. Pourquoi paie-t-on plus serré qu’on ne pousse ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Parce que celui qui pousse gagne aussi quand tout le monde se couche."
   ],
   [
    "Y",
    "Parfait. Troisième question. Contre un joueur qui paie tout, tu pousses…"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Plus serré, avec plus de valeur."
   ],
   [
    "Y",
    "Exact. On résume. Sous quinze grosses blindes, c’est tapis ou fold. Plus de joueurs derrière, plus serré ; tapis plus court, plus large. On paie plus serré qu’on ne pousse. Trois repères : le bouton à dix pousse la moitié, la petite blinde trois sur quatre, l’UTG à quinze seulement les très bonnes mains. Et on s’adapte aux joueurs du club. À bientôt !"
   ]
  ];

  L[38].podcast = [
    ['J', 'Salut Yo ! L’ICM. On m’en parle tout le temps, et je ne suis pas sûr de comprendre.'],
    ['Y', 'Salut ! L’idée tient en une phrase. En tournoi, un jeton perdu vaut plus qu’un jeton gagné.'],
    ['J', 'Pourquoi ?'],
    ['Y', 'Parce que ce que tu gagnes, ce n’est pas des jetons. C’est une place. Et la valeur de ton tapis n’est pas proportionnelle à tes jetons.'],
    ['J', 'Un exemple ?'],
    ['Y', 'Trois joueurs, mille jetons chacun. Prix : cinquante, trente et vingt euros. Combien vaut chacun ?'],
    ['J', 'Pareil pour tous. Cent euros divisés par trois… trente-trois euros.'],
    ['Y', 'Voilà. Maintenant, tu élimines un joueur. Tu as deux mille jetons. Tu as doublé. Tu vaux soixante-six euros ?'],
    ['J', 'Impossible. Le premier prix, c’est cinquante.'],
    ['Y', 'Exactement. Tu vaux un peu plus de quarante. Doubler tes jetons n’a pas doublé ta valeur.'],
    ['J', 'Et ça se calcule ?'],
    ['Y', 'Avec un modèle, celui de Malmuth et Harville. Chaque joueur a une chance de finir premier proportionnelle à son tapis. Puis on répète pour les places suivantes. L’appli le calcule pour toi, dans Outils.'],
    ['J', 'Et concrètement, ça change quoi ?'],
    ['Y', 'À la bulle, payer un tapis devient beaucoup plus cher. Un exemple de la leçon. Sit and Go, quatre joueurs, trois payés.'],
    ['J', 'Cinquante, trente, vingt ?'],
    ['Y', 'Oui. Tu as vingt et une grosses blindes, en grosse blinde. La petite blinde, avec neuf, pousse environ trois quarts de ses mains. Payer te coûte huit grosses blindes. En jetons, il te faut quarante-deux pour cent.'],
    ['J', 'Et avec quelle main ?'],
    ['Y', 'Trois cas. Avec huit-deux, tu as trente-trois pour cent. Tu te couches, évidemment.'],
    ['J', 'Et ensuite ?'],
    ['Y', 'Avec valet-sept, tu as quarante-cinq pour cent. En jetons, payer gagne. Mais en euros, te coucher vaut vingt-cinq euros cinquante. Et payer, vingt-cinq euros dix.'],
    ['J', 'Donc je me couche avec une main qui gagne des jetons ?'],
    ['Y', 'Exactement. La bulle transforme ce call rentable en fold. Avec as-sept, en revanche, tu as cinquante-sept pour cent. Là, tu paies.'],
    ['J', 'Et tout le monde subit ça pareil ?'],
    ['Y', 'Non. Les tapis moyens le subissent le plus. Ils peuvent perdre beaucoup, et gagnent peu en doublant. Les gros tapis attaquent. Et les tout petits, presque éliminés, n’ont plus grand-chose à perdre.'],
    ['J', 'Et pour pousser moi-même ?'],
    ['Y', 'C’est la bonne nouvelle. L’ICM resserre tes payes. Mais beaucoup moins tes tapis en premier. Parce que les autres subissent la même pression : ils se couchent plus souvent.'],
    ['J', 'Donc je peux continuer à pousser.'],
    ['Y', 'Presque comme dans les tables. Mais tu paies moins.'],
    ['J', 'L’erreur classique ?'],
    ['Y', 'Payer un tapis à la bulle, avec un tapis moyen, parce que la cote est bonne. En jetons, oui. En euros, souvent non. J’ai vu des joueurs du club sauter à la seizième place d’un freeroll à quinze payés, avec un call qui aurait été bon au premier niveau.'],
    ['J', 'Et en table finale, c’est encore pire ?'],
    ['Y', 'Ça dépend des écarts de prix. Quand chaque place rapporte beaucoup plus que la précédente, l’ICM pèse lourd. Chaque élimination fait monter tout le monde d’un cran, sans rien faire.'],
    ['J', 'Donc parfois, je dois juste attendre ?'],
    ['Y', 'Parfois, oui. Si deux tout petits tapis risquent de sauter avant toi, te coucher dans un gros coup peut te rapporter plus que de le gagner. Mais attention : attendre ne veut pas dire tout jeter. Tu continues à voler les blindes quand les autres ont peur.'],
    ['J', 'Et le gros tapis, il fait quoi ?'],
    ['Y', 'Il attaque. Surtout les tapis moyens. Ils savent qu’un call contre lui peut leur coûter le tournoi. Ils se couchent. Le gros tapis ramasse les blindes sans combat.'],
    ['J', 'Et si c’est moi, le tapis moyen ?'],
    ['Y', 'Tu évites le gros tapis, et tu joues contre les petits. Tu les attaques quand ils ont peu de jetons, parce qu’ils ne peuvent pas te faire très mal.'],
    ['J', 'Et l’ICM, ça joue aussi après le flop ?'],
    ['Y', 'Oui. On a ajouté dans le solveur de l’appli un coup « à la bulle » : bouton contre grosse blinde, quatre joueurs, trois payés. Sur un flop roi, huit, trois, le bouton mise plus souvent, mais plus petit, qu’en jetons purs. Il prend le pot sans trop engager de jetons.'],
    ['J', 'Et les primes PKO ? Elles vont dans l’autre sens, non ?'],
    ['Y', 'Exactement. La prime pousse à payer, l’ICM pousse à se coucher. Près de la bulle, les deux effets se compensent en partie. Loin de la bulle, la prime domine : tu paies plus large contre un joueur que tu couvres.'],
    ['J', 'Je retiens quoi, en un mot ?'],
    ['Y', 'Prudence avec ton tapis quand il est moyen, agression quand il est gros. Et l’outil ICM de l’appli pour vérifier tes coups après la partie.'],
    ['J', 'Un dernier exemple ?'],
    ['Y', 'Table finale, six joueurs, gros sauts de prix. Tu es deuxième en jetons. Le chip leader pousse depuis le bouton. Tu as as-dix en grosse blinde.'],
    ['J', 'En jetons, je paie ?'],
    ['Y', 'En jetons, souvent oui. Mais si tu perds, tu tombes au dernier rang, alors que deux petits tapis attendent de sauter. En euros, te coucher est souvent meilleur. C’est exactement le genre de coup à rejouer avec l’outil ICM.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Trois tapis égaux, prix cinquante, trente, vingt. Combien vaut chacun ?'],
    ['P', 5],
    ['J', 'Trente-trois euros.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Qui subit le plus la pression de la bulle ?'],
    ['P', 5],
    ['J', 'Le tapis moyen.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Un call rentable en jetons peut-il être un fold en euros ?'],
    ['P', 5],
    ['J', 'Oui. C’est l’effet de bulle.'],
    ['Y', 'Parfait. On résume. En tournoi, un tapis ne vaut pas ses jetons. À la bulle, les tapis moyens subissent le plus. L’ICM resserre surtout les payes ; tes tapis en premier gardent leur valeur. Et entraîne-toi avec l’exercice « Bulle et ICM ». À bientôt !']
  ];

  L[41].podcast = [
    ['J', 'Salut Yo ! La table finale. J’en ai fait quelques-unes au club, et je ne sais jamais trop comment jouer.'],
    ['Y', 'Salut ! La table finale, c’est la bulle qui revient à chaque élimination. Chaque joueur qui saute fait monter les gains des autres.'],
    ['J', 'Donc je pense ICM tout le temps.'],
    ['Y', 'Avant chaque gros call, oui. Et un réflexe : repère le plus petit tapis.'],
    ['J', 'Pourquoi ?'],
    ['Y', 'Tant qu’il est là, les tapis moyens doivent éviter les gros coups entre eux. Son élimination leur rapporterait à tous les deux.'],
    ['J', 'Et selon mon tapis ?'],
    ['Y', 'Petit tapis : cherche le bon moment pour pousser, avant d’être trop court. Sous dix grosses blindes, plus personne ne se couche.'],
    ['J', 'Tapis moyen ?'],
    ['Y', 'Vole les blindes des gros tapis qui jouent serré. Et évite de payer les tapis des autres moyens.'],
    ['J', 'Et gros tapis ?'],
    ['Y', 'Presse les moyens avec des petites relances fréquentes. Et évite le duel avec l’autre gros tapis.'],
    ['J', 'Et le deal ? Au club, on propose parfois de partager.'],
    ['Y', 'C’est ton choix. Un deal partage les gains selon les tapis. Il sécurise une somme. Mais si tu es meilleur que les autres, continuer rapporte plus, en moyenne.'],
    ['J', 'Donc j’accepte quand ?'],
    ['Y', 'Quand la somme te convient. Pas par fatigue.'],
    ['J', 'Et le face-à-face final ?'],
    ['Y', 'Le heads-up, c’est un autre jeu. D’abord, le bouton est aussi la petite blinde. Il parle en premier avant le flop, et en dernier après.'],
    ['J', 'D’accord.'],
    ['Y', 'Ensuite, les ranges explosent. Au bouton, avec vingt-cinq grosses blindes ou plus, tu joues soixante-quinze à quatre-vingt-cinq pour cent des mains.'],
    ['J', 'Même roi-quatre ?'],
    ['Y', 'Même roi-quatre. Même neuf-six. Il n’y a qu’un adversaire, tu as la position, et les blindes reviennent toutes les deux mains.'],
    ['J', 'Et en grosse blinde ?'],
    ['Y', 'Tu défends plus de soixante pour cent face à une relance minimum. Si tu te couches trop, il te vole à chaque main. C’est l’erreur classique : jouer le face-à-face comme une table pleine.'],
    ['J', 'Et quand on est court ?'],
    ['Y', 'Sous quinze grosses blindes, tapis ou fold. Et bonne nouvelle : les tables de la petite et de la grosse blinde sont exactes en face-à-face.'],
    ['J', 'Et les surmises ?'],
    ['Y', 'Elles sont bien plus fréquentes, parce que les ranges sont larges. Et pour te défendre, tu comptes. Face à une fois et demie le pot, il te faut trente-sept et demi pour cent.'],
    ['J', 'Donc une paire moyenne…'],
    ['Y', 'Suffit souvent, contre une range aussi large. Ne te couche pas par réflexe.'],
    ['J', 'Une main ?'],
    ['Y', 'Face-à-face final au club. Trente grosses blindes chacun. Tu es au bouton avec dame-cinq dépareillé.'],
    ['J', 'À table pleine, poubelle.'],
    ['Y', 'Ici, tu ouvres à deux. Il paie. Flop : dame, huit, trois. Il checke. Tu mises un tiers. Il paie. Turn : un deux. Vous checkez tous les deux. River : un roi. Il mise le pot.'],
    ['J', 'Il me faut trente-trois pour cent.'],
    ['Y', 'Et contre un joueur qui bluffe en face-à-face, ta paire de dames est souvent devant. Tu paies. Il montre valet-dix. Tirage raté.'],
    ['J', 'Avant le quiz : et à trois joueurs ? On finit souvent comme ça au club.'],
    ['Y', 'Bonne question. À trois, le bouton n’a que les deux blindes derrière lui. C’est exactement la situation du bouton à neuf quand tout le monde s’est couché.'],
    ['J', 'Donc il ouvre sa range de bouton.'],
    ['Y', 'Voilà. Environ la moitié des mains avec un tapis profond, un tiers entre vingt et quarante blindes. Et la petite blinde ouvre à peu près un tiers de ses mains.'],
    ['J', 'Et on élargit ?'],
    ['Y', 'Un peu. À trois, les blindes reviennent tous les trois coups. Attendre coûte trois fois plus cher.'],
    ['J', 'Et en heads-up, les chiffres ?'],
    ['Y', 'Sous quinze blindes, la petite blinde pousse. À dix blindes, trois mains sur quatre. Roi-sept, dame-cinq dépareillés : tapis.'],
    ['J', 'Et la grosse blinde paie avec quoi ?'],
    ['Y', 'À dix blindes, un peu plus de la moitié des mains. Roi-deux paie. Valet-six se couche. À cinq blindes, presque tout paie.'],
    ['J', 'Et l’ICM à trois ?'],
    ['Y', 'Si tu es le tapis moyen et que le petit tapis risque de sauter, évite de payer le tapis du gros. C’est là que tu perds le plus. Et vérifie tes coups avec l’outil ICM de l’appli.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. En face-à-face, qui est la petite blinde ?'],
    ['P', 5],
    ['J', 'Le bouton.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Quelle part des mains ouvrir au bouton en face-à-face, à trente grosses blindes ?'],
    ['P', 5],
    ['J', 'Soixante-dix à quatre-vingts pour cent.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Le petit tapis est encore là. Deux tapis moyens doivent faire quoi ?'],
    ['P', 5],
    ['J', 'Éviter les gros coups entre eux.'],
    ['Y', 'Parfait. On résume. Chaque palier réactive l’ICM : les tapis moyens évitent de s’affronter. Le deal, c’est ton choix. En face-à-face, on joue soixante-quinze à quatre-vingt-cinq pour cent au bouton, et on défend très large. Et face à une surmise, on compte. À bientôt !']
  ];
  L[43].podcast = [
    ['J', 'Salut Yo ! Les PKO, et les Space KO. En ligne, il y en a plein.'],
    ['Y', 'Salut ! Oui, et ils changent pas mal de décisions. Le principe : une partie du buy-in forme la prime de chaque joueur.'],
    ['J', 'Et quand j’élimine quelqu’un ?'],
    ['Y', 'Tu touches la moitié de sa prime tout de suite. L’autre moitié s’ajoute à ta propre prime. Elle grossit.'],
    ['J', 'Un exemple ?'],
    ['Y', 'Buy-in de dix euros. Cinq vont aux prix, cinq à ta prime. Tu élimines un joueur qui a cinq euros de prime. Tu touches combien ?'],
    ['J', 'Deux euros cinquante.'],
    ['Y', 'Et ta prime passe de cinq à sept euros cinquante.'],
    ['J', 'Et ça change quoi à la table ?'],
    ['Y', 'Ta cote, quand tu peux éliminer quelqu’un. La prime s’ajoute au pot, en quelque sorte. Pour la compter, on la transforme en jetons.'],
    ['J', 'Comment ?'],
    ['Y', 'Jetons par euro : le tapis de départ, divisé par la part du buy-in qui va aux prix. Vingt mille jetons de départ, cinq euros de prix ?'],
    ['J', 'Quatre mille jetons par euro.'],
    ['Y', 'Bravo. Donc une prime encaissée de deux euros cinquante vaut…'],
    ['J', 'Dix mille jetons.'],
    ['Y', 'Exactement. Et ensuite, le prix à payer se calcule avec le pot final plus la prime en jetons.'],
    ['J', 'Ça change beaucoup ?'],
    ['Y', 'Énormément. Blindes trois cents, six cents, ante six cents. Le cut-off pousse six mille jetons. Il a cinq euros de prime. Tu le couvres, en grosse blinde. Sans la prime, il te faudrait environ quarante-deux pour cent.'],
    ['J', 'Et avec ?'],
    ['Y', 'Environ vingt-quatre.'],
    ['J', 'Presque deux fois moins !'],
    ['Y', 'Voilà. Contre sa range de tapis, beaucoup de mains moyennes deviennent des payes rentables. Roi-huit, dame-neuf, des petites paires.'],
    ['J', 'Il y a un piège ?'],
    ['Y', 'Deux. D’abord, plus tard dans le tournoi, les blindes sont plus grosses. La même prime pèse moins lourd en jetons.'],
    ['J', 'Et le deuxième ?'],
    ['Y', 'Le plus important. La prime ne compte que si tu couvres l’adversaire.'],
    ['J', 'Pourquoi ?'],
    ['Y', 'Si tu as moins de jetons que lui et que tu perds, c’est toi qui sautes. Et si tu gagnes, il lui reste des jetons : pas d’élimination, pas de prime.'],
    ['J', 'Le risque, sans la récompense.'],
    ['Y', 'Exactement.'],
    ['J', 'Et le Space KO ?'],
    ['Y', 'C’est la version où la prime est tirée au sort, au moment de l’élimination. Parfois petite, parfois énorme. Pour décider, tu prends la valeur moyenne. Pas le jackpot.'],
    ['J', 'Et près de la bulle ?'],
    ['Y', 'Deux forces s’opposent. La prime te pousse à payer. L’ICM, à te coucher. Avec un tapis moyen, reste prudent. Sauf si la prime est vraiment grosse.'],
    ['J', 'Il y a un outil ?'],
    ['Y', 'Oui, dans Outils : le convertisseur de prime. Tu entres les chiffres, il te donne le prix avec et sans la prime.'],
    ['J', 'Une main ?'],
    ['Y', 'PKO à cinq euros en ligne. Début de tournoi. Tu as trente mille jetons, en grosse blinde. Un joueur avec sept mille, et deux euros cinquante de prime, pousse depuis le bouton. Tu as dame-neuf.'],
    ['J', 'Sans prime, c’est limite.'],
    ['Y', 'Avec la prime, ta cote baisse nettement. Et tu le couvres largement. Tu paies.'],
    ['J', 'Et si c’était moi qui avais sept mille ?'],
    ['Y', 'La prime ne compterait pas. Et dame-neuf se coucherait souvent. Le quiz ?'],
    ['Y', 'Première question. Buy-in de dix euros, dont cinq de prix, vingt mille jetons. Combien de jetons par euro ?'],
    ['P', 5],
    ['J', 'Quatre mille.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Tu élimines un joueur à huit euros de prime. Tu touches combien tout de suite ?'],
    ['P', 5],
    ['J', 'Quatre euros.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. La prime compte dans ta cote à quelle condition ?'],
    ['P', 5],
    ['J', 'Si je couvre l’adversaire.'],
    ['Y', 'Parfait. On résume. Tu encaisses la moitié de la prime. Tu la transformes en jetons pour calculer ton prix. Elle ne compte que si tu couvres. En Space KO, tu prends la prime moyenne. Et près de la bulle, l’ICM reprend le dessus. À bientôt !']
  ];

  L[44].podcast = [
    ['J', 'Salut Yo ! Les profils des adversaires. Au club, je les connais presque tous.'],
    ['Y', 'Salut ! Tu les connais de visage. Aujourd’hui, on les range dans des cases. Pour savoir tout de suite comment jouer contre chacun.'],
    ['J', 'Et on les classe comment ?'],
    ['Y', 'Avec deux chiffres. D’abord, la part des mains où il met des jetons de lui-même. On l’appelle le VPIP. C’est sa largeur de jeu.'],
    ['J', 'Et le deuxième ?'],
    ['Y', 'La part des mains où il relance avant le flop. Le PFR. C’est son agressivité. Et l’écart entre les deux mesure sa passivité.'],
    ['J', 'Par exemple ?'],
    ['Y', 'Un joueur qui entre dans quarante pour cent des coups, mais ne relance que six pour cent. Qu’est-ce qu’il fait, le reste du temps ?'],
    ['J', 'Il paie.'],
    ['Y', 'Il paie, il paie, il paie. C’est la calling station.'],
    ['J', 'Et les autres profils ?'],
    ['Y', 'Il y en a huit dans l’appli. Je te donne l’ajustement principal pour chacun. Le nit : il joue très peu, presque toujours en relançant. Vole-le. Et couche-toi face à sa grosse mise.'],
    ['J', 'Le régulier ?'],
    ['Y', 'Proche de l’équilibre. Joue standard, cherche ses petites fuites.'],
    ['J', 'Le large-agressif ?'],
    ['Y', 'Il relance beaucoup. Paie plus large. Et piège-le avec tes grosses mains.'],
    ['J', 'Le large-passif ?'],
    ['Y', 'Il entre souvent, sans relancer. Isole-le, et mise fort pour la valeur.'],
    ['J', 'Le maniac ?'],
    ['Y', 'Il relance et mise presque tout. Laisse-le bluffer, paie plus large.'],
    ['J', 'Et les deux derniers ?'],
    ['Y', 'Le récréatif fantasque : limps, mini-relances, tailles bizarres. Reste simple, et lis ses tailles. Et le survivant : il ne pense qu’à entrer dans l’argent. Vole-le à la bulle.'],
    ['J', 'Ça fait beaucoup de cases.'],
    ['Y', 'Retiens surtout l’ajustement de chacun. Et ces huit profils jouent contre toi dans « Jouer une partie ». C’est le meilleur endroit pour apprendre à les reconnaître.'],
    ['J', 'Et combien de mains pour classer quelqu’un ?'],
    ['Y', 'Trente à cinquante mains pour une première idée. Jamais une certitude. Au club, à vingt-cinq mains par heure, ça fait une soirée entière.'],
    ['J', 'Et sans statistiques, au club ?'],
    ['Y', 'Ta meilleure information, ce sont les cartes montrées. Chaque fois qu’un joueur montre, retiens avec quoi il a relancé ou payé. Et depuis quelle position.'],
    ['J', 'Par exemple ?'],
    ['Y', 'Il montre roi-neuf dépareillé, après avoir payé une relance d’UTG. C’est une calling station en puissance. Il ne montre que des grosses paires et des as forts ? C’est un nit.'],
    ['J', 'Et je le note où ?'],
    ['Y', 'Dans le carnet des adversaires, dans Analyser. Une fiche par habitué, avec son profil.'],
    ['J', 'L’erreur classique ?'],
    ['Y', 'Classer un joueur après dix mains, et ne plus jamais changer d’avis.'],
    ['J', 'Une main ?'],
    ['Y', 'Au club. Tu ouvres au cut-off avec as-dix. Le bouton est un habitué, large-passif. Il entre partout, il relance rarement. Il te sur-relance.'],
    ['J', 'Ses rares relances sont fortes. Je me couche.'],
    ['Y', 'Sans regret. Même coup, mais le bouton est un large-agressif qui sur-relance souvent ?'],
    ['J', 'Là, as-dix peut payer. Voire pousser.'],
    ['Y', 'Exactement. Même main, deux décisions. Le quiz ?'],
    ['Y', 'Première question. Un joueur à quarante de VPIP et six de PFR, c’est quoi ?'],
    ['P', 5],
    ['J', 'Une calling station.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Un grand écart entre les deux chiffres veut dire quoi ?'],
    ['P', 5],
    ['J', 'Qu’il est passif. Il paie plus qu’il ne relance.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Contre un nit, ton ajustement principal ?'],
    ['P', 5],
    ['J', 'Le voler, et respecter ses grosses mises.'],
    ['Y', 'Parfait. On résume. La largeur, l’agressivité, et l’écart entre les deux. Huit profils, un ajustement chacun. Trente à cinquante mains pour une première idée. Et au club, les cartes montrées valent de l’or. À bientôt !']
  ];

  L[45].podcast = [
    ['J', 'Salut Yo ! Exploiter les récréatifs. Dit comme ça, ça fait un peu méchant.'],
    ['Y', 'Salut ! Exploiter, au poker, ça veut juste dire jouer contre la vraie personne en face. Pas contre un joueur parfait imaginaire.'],
    ['J', 'Et contre les récréatifs, on fait comment ?'],
    ['Y', 'On gagne avec la valeur. Pas avec le bluff. Ils paient trop. Le plus gros cadeau qu’ils te font, c’est de payer tes bonnes mains.'],
    ['J', 'Commençons par la calling station.'],
    ['Y', 'Elle paie avec n’importe quelle paire, jusqu’à la river. Parfois avec hauteur as. Contre elle, tu mises pour la valeur sur trois rues. Avec top paire et mieux.'],
    ['J', 'Et la taille ?'],
    ['Y', 'Plus grosse. Deux tiers du pot au lieu d’un tiers. Elle paie l’un comme l’autre. Autant prendre deux tiers.'],
    ['J', 'Et je ne la bluffe jamais ?'],
    ['Y', 'Jamais. L’erreur classique, c’est de la bluffer à la river, parce que le tableau fait peur.'],
    ['J', 'Il fait peur à moi, pas à elle.'],
    ['Y', 'Exactement. Elle paie avec sa paire de quatre. Et à l’inverse, quand une station relance ?'],
    ['J', 'Je la crois.'],
    ['Y', 'Voilà. Une station qui relance a une grosse main.'],
    ['J', 'Et le fantasque ?'],
    ['Y', 'Il limpe, il relance au minimum, il mise des tailles bizarres. Bonne nouvelle : ses tailles parlent. Grosse mise, grosse main. Petite mise, main moyenne.'],
    ['J', 'Et contre lui ?'],
    ['Y', 'Reste simple. Isole ses limps. Mise pour la valeur. Et évite les bluffs compliqués en plusieurs rues. Il ne les comprendra pas. Il paiera par curiosité.'],
    ['J', 'Et le large-passif ?'],
    ['Y', 'Isole ses limps, et mise ensuite. Il se couche quand il rate. Il paie quand il touche. Et ses rares relances sont fortes.'],
    ['J', 'Et les agressifs ?'],
    ['Y', 'C’est l’inverse. Tu paies plus large. Tu les laisses bluffer. Et tu pièges avec tes grosses mains : tu paies au flop, tu paies à la turn, et tu relances à la river.'],
    ['J', 'Et la sur-relance ?'],
    ['Y', 'Plus large pour la valeur. Neuf-neuf et mieux, as-valet et mieux, roi-dame. Contre leurs ouvertures très larges, ces mains sont devant.'],
    ['J', 'Je bluffe un maniac ?'],
    ['Y', 'Non. Il paie par principe.'],
    ['J', 'Et la surmise, au club ?'],
    ['Y', 'Au club, une mise plus grosse que le pot, c’est lu comme de la force. Les nits et les prudents se couchent presque toujours. C’est un bon bluff contre eux. Rarement contre une station.'],
    ['J', 'Et quand c’est un récréatif qui surmise ?'],
    ['Y', 'Le plus souvent, une très grosse main. Couche tes mains moyennes.'],
    ['J', 'Une main ?'],
    ['Y', 'En ligne. Une calling station limpe. Tu isoles au bouton avec as-valet de trèfle. Elle paie. Flop : valet, sept, trois. Elle checke.'],
    ['J', 'Je mise. Deux tiers.'],
    ['Y', 'Elle paie. Turn : un deux. Elle checke.'],
    ['J', 'Encore deux tiers.'],
    ['Y', 'Elle paie. River : un roi. Elle checke. Beaucoup de joueurs checkeraient, par peur du roi.'],
    ['J', 'Mais elle, elle paie avec valet-neuf, sept-six…'],
    ['Y', 'Et même avec sa paire de trois. Tu mises encore, la moitié du pot. Trois rues de valeur. C’est comme ça qu’on gagne contre elle.'],
    ['J', 'Avant le quiz : le solveur peut vraiment calculer comment exploiter une station ?'],
    ['Y', 'Oui. Dans l’appli, il y a un coup où la grosse blinde joue comme une calling station : elle paie beaucoup trop. Et le solveur cherche la meilleure réponse.'],
    ['J', 'Et alors ?'],
    ['Y', 'Flop roi, dame, six. Contre un joueur normal, le bouton bluffe presque quatre fois sur dix avec ses mains sans rien. Contre la station : jamais.'],
    ['J', 'Jamais du tout ?'],
    ['Y', 'Zéro. Et avec une top paire, il part directement à tapis au flop. À chaque fois.'],
    ['J', 'Au flop ? Direct ?'],
    ['Y', 'Oui. Elle paiera avec pire. Face à une mise de trois quarts du pot, un joueur normal paie une fois sur deux. La station, plus de huit fois sur dix.'],
    ['J', 'Et contre un nit ?'],
    ['Y', 'C’est l’inverse. Le bouton mise plus de neuf fois sur dix, et gros : plus que le pot. Avec toutes ses mains sans rien.'],
    ['J', 'Parce que le nit se couche.'],
    ['Y', 'Voilà. Face à trois quarts du pot, il ne paie qu’une fois sur trois. Alors on bluffe. Mais quand il paie ou qu’il relance, on le croit.'],
    ['J', 'Et pour m’entraîner contre les gens du club ?'],
    ['Y', 'Note-les dans le carnet des adversaires, avec leur profil. Puis lance une partie avec « Mes adversaires du club » : ils s’assoient à ta table, et ils jouent comme tu les as décrits.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Contre une calling station, avec top paire, tu mises comment ?'],
    ['P', 5],
    ['J', 'Gros, sur trois rues.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Une station relance ta mise à la turn. Elle a quoi, le plus souvent ?'],
    ['P', 5],
    ['J', 'Une grosse main.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Un récréatif surmise à la river. Tu as une paire moyenne.'],
    ['P', 5],
    ['J', 'Je me couche.'],
    ['Y', 'Parfait. On résume. Contre la station : grosse valeur sur trois rues, zéro bluff. Contre le fantasque et le large-passif : isole, reste simple, lis ses tailles. Contre les agressifs : paie plus large, piège, et sur-relance la valeur plus large. Et la surmise d’un récréatif, c’est une grosse main. À bientôt !']
  ];

  L[46].podcast = [
   [
    "J",
    "Salut Yo ! Aujourd’hui, la lecture des joueurs au club. Les tells, l’image, tout ça."
   ],
   [
    "Y",
    "Salut ! Et les règles de table, parce qu’en live, une erreur de procédure peut te coûter un pot entier. On commence par là. Tu veux relancer : tu fais comment ?"
   ],
   [
    "J",
    "Je pose mes jetons."
   ],
   [
    "Y",
    "En combien de gestes ?"
   ],
   [
    "J",
    "Ben… souvent deux ou trois."
   ],
   [
    "Y",
    "Danger. Si tu poses tes jetons en plusieurs gestes sans rien dire, seul le premier compte souvent. Ta relance devient un simple call. Annonce « relance » avant de toucher tes jetons, ou pose tout d’un coup."
   ],
   [
    "J",
    "Et si je pose un seul gros jeton ?"
   ],
   [
    "Y",
    "Sans parole, un jeton unique compte comme un call, même s’il dépasse la mise. Pour relancer avec, dis « relance ». Et au club, parole égale action : ce que tu annonces est engagé."
   ],
   [
    "J",
    "D’autres règles ?"
   ],
   [
    "Y",
    "Parle à ton tour, jamais avant. Protège tes cartes avec un jeton : une carte touchée par une autre main peut rendre la tienne morte. Et à l’abattage, les cartes parlent : pose tes deux cartes face visible, même si tu crois avoir perdu. Ne les jette jamais avant que le pot soit attribué."
   ],
   [
    "J",
    "Maintenant, les tells !"
   ],
   [
    "Y",
    "Le plus fiable au club, c’est le temps. Peu de joueurs le contrôlent. Le call immédiat, par exemple. Tu mises au flop, il paie tout de suite. Il a quoi ?"
   ],
   [
    "J",
    "Une main forte ?"
   ],
   [
    "Y",
    "Le plus souvent, une main moyenne ou un tirage. Il avait décidé de payer avant ta mise. Avec un monstre, il aurait pensé à relancer. Avec rien, il se serait couché. Après un call immédiat, une grosse mise à la turn sur une carte blanche est souvent rentable."
   ],
   [
    "J",
    "Et la longue réflexion ?"
   ],
   [
    "Y",
    "Chez un récréatif, longue réflexion puis mise, c’est très souvent une vraie main. Il réfléchit à la taille pour être payé, pas à s’il doit bluffer."
   ],
   [
    "J",
    "Et le tapis immédiat à la river ?"
   ],
   [
    "Y",
    "Chez un joueur prudent, souvent la main max. Chez un joueur nerveux après un tirage manqué, parfois un bluff pour en finir. Ne le paie que si tu connais le joueur."
   ],
   [
    "J",
    "Et les tailles de mise ?"
   ],
   [
    "Y",
    "Beaucoup de joueurs du club misent selon leur main. Petite mise, tirage. Grosse mise, valeur. Note-le. Et un changement brusque par rapport à ses habitudes, c’est une information précieuse."
   ],
   [
    "J",
    "Et ceux qui parlent pendant le coup ?"
   ],
   [
    "Y",
    "Celui qui dit « je ne sais pas trop quoi faire » essaie souvent de paraître faible avec une main forte. Mais ce n’est pas une règle. Un indice ne remplace jamais la lecture de range : il la confirme."
   ],
   [
    "J",
    "Et moi, comment je ne donne rien ?"
   ],
   [
    "Y",
    "Une routine. Toujours la même. Regarde tes cartes au même moment, quand c’est presque ton tour. Compte jusqu’à trois avant chaque décision, même évidente. Mise toujours avec le même geste."
   ],
   [
    "J",
    "Même quand je touche mon brelan au flop ?"
   ],
   [
    "Y",
    "Surtout. Ne regarde pas tes jetons quand tu as touché : beaucoup de joueurs le font sans s’en rendre compte, et les habitués le voient. Et ne montre pas tes cartes pour rigoler après un coup. Chaque main montrée apprend à la table comment tu joues."
   ],
   [
    "J",
    "Et l’image de table ?"
   ],
   [
    "Y",
    "Ce que la table pense de toi. Les mains montrées pèsent le plus. Avec une image serrée, vole plus et mise ta valeur plus petit. Avec une image agressive, mise ta valeur plus gros et bluffe moins."
   ],
   [
    "J",
    "Et comment je me souviens de tout le monde ?"
   ],
   [
    "Y",
    "Tu rejoues contre les mêmes chaque semaine. C’est un énorme avantage, à condition de noter. Après chaque tournoi, deux ou trois choses dans Analyser, Adversaires. Sa largeur de jeu, son agressivité, une habitude précise, et les mains montrées avec la position."
   ],
   [
    "J",
    "Et « bon joueur », je le note ?"
   ],
   [
    "Y",
    "Non. Une note utile se lit en une seconde et change une décision. « Ouvre petit avec ses grosses paires », oui. « Bon joueur », non."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Tu poses un seul gros jeton sans rien dire. Ça compte comme ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Un call."
   ],
   [
    "Y",
    "Oui. Deuxième question. Il paie instantanément ta mise au flop. Le plus souvent, il a ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Une main moyenne ou un tirage."
   ],
   [
    "Y",
    "Parfait. Troisième question. Ta meilleure protection contre tes propres tells ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Une routine identique à chaque décision."
   ],
   [
    "Y",
    "Exact. On résume. Annonce ta relance, protège tes cartes, montre-les à l’abattage. L’indice le plus fiable est le temps de décision. Ta défense : une routine. Et note des habitudes précises sur les joueurs du club. À bientôt !"
   ]
  ];
  L[47].podcast = [
    ['J', 'Salut Yo ! Le tilt. Ça m’arrive, je l’avoue.'],
    ['Y', 'Salut ! Ça arrive à tout le monde. À moi aussi. Le tilt, c’est une perte de jugement causée par une émotion. Ce n’est pas un défaut de caractère.'],
    ['J', 'C’est quoi, alors ?'],
    ['Y', 'Un mécanisme. Et un mécanisme, ça se repère. Et ça s’arrête.'],
    ['J', 'Il y a plusieurs sortes de tilt ?'],
    ['Y', 'Cinq familles. Le tilt d’injustice : tu étais devant, et tu perds à la river.'],
    ['J', 'Celui-là, je le connais.'],
    ['Y', 'Le tilt de perte : tu veux te refaire. Le tilt de revanche : contre un joueur précis, qui t’a battu ou qui t’agace. Le tilt de fatigue, en fin de soirée.'],
    ['J', 'Et le cinquième ?'],
    ['Y', 'Le tilt de victoire. Après un gros gain, tu te crois invincible. Et tu joues n’importe quoi.'],
    ['J', 'Je n’y avais jamais pensé.'],
    ['Y', 'Il est sournois, parce qu’on se sent bien. Mais le résultat est le même : tu sors de ta range.'],
    ['J', 'Et comment je le reconnais ?'],
    ['Y', 'Par des signes, qu’il faut connaître à l’avance. Tu joues plus vite. Tu paies des mains que tu jetterais d’habitude. Tu cherches à punir un joueur. Tu sors de ta range sans raison.'],
    ['J', 'Et chez moi, ce sera lesquels ?'],
    ['Y', 'C’est à toi de les trouver. Note tes trois signes personnels. Ceux qui reviennent chez toi. Ce sont tes alarmes.'],
    ['J', 'Et quand l’alarme sonne ?'],
    ['Y', 'Tu as des outils. Et ils se préparent à froid. Avant la session : une limite de perte. Par exemple, trois buy-ins. Et une durée maximale.'],
    ['J', 'Et pendant ?'],
    ['Y', 'Une pause de cinq minutes, dès qu’un signe apparaît. Lève-toi. Bois un verre d’eau. Respire. Et avant chaque grosse décision, trois respirations lentes.'],
    ['J', 'Et après ?'],
    ['Y', 'Écris la main qui t’a énervé. Et analyse la décision. Pas le résultat. Souvent, tu verras que tu as bien joué, et que tu as juste perdu. Ça désamorce l’injustice.'],
    ['J', 'Et ma range, dans tout ça ?'],
    ['Y', 'C’est ton garde-fou. Si tu t’en écartes sans raison, tu es en tilt. Et la saisie des mains du club te le dit tout de suite.'],
    ['J', 'L’erreur classique ?'],
    ['Y', 'Continuer à jouer pour se refaire, après une mauvaise carte. C’est exactement le moment où tes décisions sont les pires.'],
    ['J', 'Une situation ?'],
    ['Y', 'Tournoi en ligne. Tu as as-as. Tu pousses. Un joueur paie avec roi-dame, et touche la quinte à la river. Tu perds la moitié de ton tapis.'],
    ['J', 'Je connais trop bien.'],
    ['Y', 'Deux mains plus tard, tu es au cut-off avec as-sept. Et le joueur qui vient de te battre ouvre en UTG. Ta tête te dit quoi ?'],
    ['J', 'Je vais le punir.'],
    ['Y', 'Et ta range ?'],
    ['J', 'As-sept contre une ouverture UTG… fold.'],
    ['Y', 'Voilà le moment exact du tilt de revanche. Tu te couches. Trois respirations. Et si l’envie ne passe pas, pause.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Vouloir se refaire après une perte, c’est quel tilt ?'],
    ['P', 5],
    ['J', 'Le tilt de perte.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Premier réflexe quand un signe apparaît ?'],
    ['P', 5],
    ['J', 'Une pause.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Quand fixer sa limite de perte ?'],
    ['P', 5],
    ['J', 'Avant la session. À froid.'],
    ['Y', 'Parfait. On résume. Cinq familles : injustice, perte, revanche, fatigue, victoire. Connais tes trois signes. Limite de perte, pauses, respirations, décidées à froid. Et après, juge la décision, pas le résultat. Écris tes trois signes ce soir. À bientôt !']
  ];

  L[48].podcast = [
    ['J', 'Salut Yo ! La revue de sessions. Après un tournoi, je repense surtout aux coups perdus.'],
    ['Y', 'Salut ! Comme tout le monde. Mais c’est un piège. Un gros pot perdu, c’est souvent une mauvaise carte. Pas une mauvaise décision.'],
    ['J', 'Alors je revois quoi ?'],
    ['Y', 'Dans cet ordre. D’abord, les mains où tu as hésité. L’hésitation, c’est le signe le plus sûr d’une zone floue.'],
    ['J', 'Ensuite ?'],
    ['Y', 'Les tapis et les gros pots. Gagnés, ou perdus. Et enfin, les mains où tu es sorti de ta range.'],
    ['J', 'L’appli les trouve pour moi ?'],
    ['Y', 'Oui. Dans Analyser : les coups clés, les écarts avec ta range, et tes mains du club.'],
    ['J', 'Et je les revois comment ?'],
    ['Y', 'Avec quatre questions. Un : quelle était ma range, et ma main en faisait-elle partie ? Deux : que représente l’adversaire, avec sa façon de jouer et son profil ?'],
    ['J', 'Trois ?'],
    ['Y', 'Si j’avais vu ses cartes, j’aurais joué autrement ? Et quel indice aurait dû m’alerter ?'],
    ['J', 'Et quatre ?'],
    ['Y', 'Est-ce que je peux dire, en une phrase, pourquoi j’ai joué comme ça ?'],
    ['J', 'La quatrième est la plus dure.'],
    ['Y', 'C’est la plus révélatrice. Si tu ne peux pas répondre, c’était un réflexe. Pas une décision. Et les réflexes, ça se corrige.'],
    ['J', 'Montre-moi.'],
    ['Y', 'Prenons une main que tu connais bien. As-dame en UTG. Tu te couches. Question un ?'],
    ['J', 'Ma range ouvre as-dame. La main en faisait partie.'],
    ['Y', 'Question deux ?'],
    ['J', 'Personne n’avait parlé. Pas d’adversaire à lire.'],
    ['Y', 'Question trois : aucune information contraire. Question quatre : ta raison ?'],
    ['J', 'La peur d’être relancé.'],
    ['Y', 'Ce n’est pas une raison de poker. Point de travail : ouvrir toute ma range UTG, as-dame compris. Et la séance du jour le reprendra.'],
    ['J', 'C’est rapide, en fait.'],
    ['Y', 'Deux minutes. Une autre, avec tes vraies mains jouées en ligne. Six-six au bouton, face à une ouverture MP. Soixante-quatorze grosses blindes. Tu te couches. Ta range paie.'],
    ['J', 'Et ma raison, c’était : je n’aime pas les petites paires.'],
    ['Y', 'Un réflexe. Point de travail : payer mes paires en position face aux ouvertures du milieu.'],
    ['J', 'Et le solveur, dans tout ça ?'],
    ['Y', 'Il répond à une question précise. Est-ce que je m’écarte de l’équilibre, ici ? Il ne t’apprend pas les bases. Utilise-le en dernier, sur une décision précise.'],
    ['J', 'Pourquoi en dernier ?'],
    ['Y', 'Sinon, tu te noies dans des détails minuscules. Alors que tes vraies fuites, ce sont des mains entières jetées par peur.'],
    ['J', 'Et je fais ça après chaque tournoi ?'],
    ['Y', 'Deux ou trois mains. Pas plus. Note-les le soir même. Le lendemain, à froid, tu fais les quatre questions. Et tu finis par deux ou trois points de travail. Pas dix.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Quelles mains revoir en priorité ?'],
    ['P', 5],
    ['J', 'Celles où j’ai hésité.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Tu ne sais pas dire pourquoi tu as payé. C’était quoi ?'],
    ['P', 5],
    ['J', 'Un réflexe.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Une revue se termine par quoi ?'],
    ['P', 5],
    ['J', 'Deux ou trois points de travail.'],
    ['Y', 'Parfait. On résume. D’abord les mains où tu as hésité, puis les gros pots, puis les écarts de range. Quatre questions : ma range, sa ligne, ce que j’aurais fait en voyant ses cartes, ma raison en une phrase. Le solveur en dernier. Et deux ou trois points de travail. À bientôt !']
  ];

  L[49].podcast = [
    ['J', 'Salut Yo ! Les mains commentées. Tu me racontes des coups ?'],
    ['Y', 'Salut ! Cinq coups de tournoi. Et à chaque rue, une seule question : quelle range pour lui, quelle range pour moi ?'],
    ['J', 'Première main.'],
    ['Y', 'Cent grosses blindes. Tu es UTG avec as de pique, dame de carreau.'],
    ['J', 'J’ouvre. Toujours.'],
    ['Y', 'Bravo. À deux grosses blindes. Le bouton paie. Flop : dame, huit, trois.'],
    ['J', 'Top paire, bon kicker. Tableau sec. Je mise un tiers.'],
    ['Y', 'Il paie. Turn : un deux. Carte blanche.'],
    ['J', 'Je mise encore. Deux tiers.'],
    ['Y', 'Il paie. River : un neuf. Un récréatif paie souvent avec une dame plus faible, ou un huit. Tu mises la moitié du pot.'],
    ['J', 'Et la leçon ?'],
    ['Y', 'La main qu’on a peur d’ouvrir est une machine à valeur. Jetée, elle ne rapportait rien.'],
    ['J', 'Deuxième main.'],
    ['Y', 'Défense de grosse blinde. Le bouton ouvre à deux. Tu as roi-neuf.'],
    ['J', 'Il me faut vingt-deux pour cent. Je paie.'],
    ['Y', 'Flop : neuf, six, deux. Top paire. Tu checkes, il mise un tiers, tu paies. Turn : l’as de carreau. Il mise deux tiers.'],
    ['J', 'L’as l’aide, lui. Il a plein d’as au bouton.'],
    ['Y', 'Exactement. Contre un régulier, tu te couches souvent. Contre un maniac, tu paies. La leçon : la turn change la hiérarchie.'],
    ['J', 'Troisième.'],
    ['Y', 'Blindes cinq cents, mille, ante mille. Tu as douze grosses blindes au cut-off, avec roi-dix de pique.'],
    ['J', 'Les tables disent tapis.'],
    ['Y', 'Tu pousses. Le bouton paie avec as-valet. Tu as environ quarante et un pour cent. Et tu perds.'],
    ['J', 'Donc c’était une erreur ?'],
    ['Y', 'Non. La plupart du temps, tout le monde se couche, et tu ramasses deux mille cinq cents jetons. À douze grosses blindes, on juge la décision sur toutes les réponses possibles. Pas sur ce coup-là.'],
    ['J', 'Quatrième.'],
    ['Y', 'La bulle. Quatre joueurs, trois payés. Tu as vingt et une grosses blindes en grosse blinde. La petite blinde pousse neuf. Tu as valet-sept.'],
    ['J', 'Je me souviens. En jetons, je paie. En euros…'],
    ['Y', 'En euros, se coucher vaut vingt-cinq euros cinquante. Payer, vingt-cinq euros dix.'],
    ['J', 'Je me couche.'],
    ['Y', 'Voilà. À la bulle, avec un tapis moyen, on paie moins.'],
    ['J', 'Et la dernière ?'],
    ['Y', 'Au club. Tu ouvres à deux grosses blindes au bouton, avec valet-valet. Une calling station paie en grosse blinde. Flop : dix, sept, trois.'],
    ['J', 'Deux tiers.'],
    ['Y', 'Turn : un quatre.'],
    ['J', 'Deux tiers.'],
    ['Y', 'River : un deux.'],
    ['J', 'Encore deux tiers !'],
    ['Y', 'Elle paie les trois rues avec neuf-huit, ou une paire de sept. Tu as pris le maximum. Avec un tiers à chaque fois, tu gagnais moitié moins.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Main un : pourquoi miser la river avec as-dame ?'],
    ['P', 5],
    ['J', 'Pour la valeur. Il paie avec des dames plus faibles, et des huit.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Main trois : tu perds ton tapis avec roi-dix contre as-valet. Bonne décision ?'],
    ['P', 5],
    ['J', 'Oui. Rentable, malgré le résultat.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Main quatre : pourquoi te coucher, alors qu’en jetons tu paierais ?'],
    ['P', 5],
    ['J', 'Parce qu’à la bulle, perdre coûte plus que gagner ne rapporte.'],
    ['Y', 'Parfait. On résume. Relis en quatre temps : avant le flop, flop, turn, river. À chaque rue, quelle range pour lui, et pour toi. On juge la décision, pas le résultat. Et tes vraies mains t’attendent dans Analyser. À bientôt !']
  ];

  L[50].podcast = [
    ['J', 'Salut Yo ! Dernier épisode. Le plan de progression.'],
    ['Y', 'Salut ! Le dernier, et peut-être le plus important. Comment transformer tout ce qu’on a vu en réflexes.'],
    ['J', 'Et la règle ?'],
    ['Y', 'On progresse par répétition courte et régulière. Pas par de longues séances rares. Trois heures un dimanche, puis plus rien de la semaine : ça ne marche pas.'],
    ['J', 'Et dix minutes par jour ?'],
    ['Y', 'Ça, oui. La mémoire retient mieux ce qu’on revoit souvent, à intervalles de plus en plus longs.'],
    ['J', 'C’est ce que fait l’appli avec les mains ratées ?'],
    ['Y', 'Exactement. Une main ratée revient après un jour. Puis trois. Puis sept. Puis vingt et un. Une décision répétée cent fois devient automatique.'],
    ['J', 'Et à la table ?'],
    ['Y', 'Tu n’y penses plus. Et tu gardes ton attention pour les coups difficiles.'],
    ['J', 'Concrètement, ma semaine ?'],
    ['Y', 'Chaque jour : la séance du jour. Dix minutes. Deux fois par semaine : une leçon et son quiz, ou un podcast comme celui-ci.'],
    ['J', 'Et après les tournois ?'],
    ['Y', 'Deux ou trois mains à revoir, avec les quatre questions. Et une fois par semaine, un Sit and Go dans l’appli, sans le coach. Pour mesurer tes progrès.'],
    ['J', 'Et je commence par quoi ?'],
    ['Y', 'Par ordre de priorité. Un : les ouvertures et la défense. Ce sont les décisions les plus fréquentes. Deux : le tapis ou fold. Trois : le flop et la turn. Quatre : l’ICM et la bulle.'],
    ['J', 'Et le solveur ?'],
    ['Y', 'Bien après. Tant que tu jettes as-dame en UTG par peur, aucun solveur ne t’apportera plus que ta propre range bien apprise.'],
    ['J', 'Et comment je sais que je progresse ?'],
    ['Y', 'Trois indicateurs. Le test de profil, refait chaque mois. Tes statistiques dans Analyser, sur tes vraies mains. Et le meilleur de tous…'],
    ['J', 'Lequel ?'],
    ['Y', 'Le nombre de fois où tu ouvres Ma range pendant tes parties. Quand il tombe à zéro, ta range est acquise.'],
    ['J', 'Et si j’ai une mauvaise série ?'],
    ['Y', 'Tu reviens à tes décisions. Pas à tes résultats. Tu relis tes mains. Tu appliques ta limite de perte. Et tu continues la routine. La variance peut durer des semaines. Les réflexes, eux, restent.'],
    ['J', 'Un dernier conseil ?'],
    ['Y', 'Joue avec plaisir. Le club, c’est d’abord des gens avec qui on passe de bonnes soirées. Ce qu’on apprend ici, c’est pour mieux profiter de ces soirées. Pas pour les rendre stressantes.'],
    ['J', 'Et quand je doute ?'],
    ['Y', 'Souviens-toi du premier épisode. Peu de mains. Jouées en relançant.'],
    ['J', 'Le quiz, une dernière fois ?'],
    ['Y', 'Première question. La séance du jour, c’est quand ?'],
    ['P', 5],
    ['J', 'Chaque jour. Dix minutes.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Première priorité de travail ?'],
    ['P', 5],
    ['J', 'Les ouvertures et la défense.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Une main ratée revient après combien de jours ?'],
    ['P', 5],
    ['J', 'Un, trois, sept, et vingt et un.'],
    ['Y', 'Parfait.'],
    ['J', 'Merci, Yo. Pour tout le cours.'],
    ['Y', 'Merci à toi. On résume une dernière fois. Dix minutes par jour valent mieux qu’une longue séance. Le préflop d’abord, puis le tapis ou fold, le flop et la turn, et l’ICM. Mesure tes progrès avec le test et tes statistiques. Et quand tu n’ouvres plus ta range, elle est acquise. On se retrouve au club. À bientôt !']
  ];

  L[23] = {
    minutes: 9, link: { href: '#apresflop?paires', label: 'S’entraîner : paires et as forts' },
    key: ['Une paire servie ne se joue pas pareil selon ce qu’elle devient au flop : brelan, overpaire ou paire sous le tableau.', 'Avec un brelan, on construit le pot sur trois rues : petit au flop, gros à la turn, tapis à la river.'],
    sections: [
      { ask: 'Combien miser avec un brelan ?', h: 'Le brelan (paire servie qui touche)', p: ['Bouton contre grosse blinde, 40 BB, flop sec K♦ 8♠ 3♣, tu as 8-8. La grosse blinde checke : le solveur mise environ trois fois sur quatre, surtout petit (1/3 ou 1/2 du pot), et checke environ une fois sur cinq.', 'Pourquoi petit : sur un tableau sec, l’adversaire a peu de mains qui paient une grosse mise. La petite mise garde ses rois faibles, ses paires de huit et ses petites paires dans le coup, et ton brelan ne craint presque rien.', 'Turn : après 1/3 payé, le pot fait environ 9 BB et il reste 36 BB. Le solveur fait le plus souvent tapis avec son brelan sur une carte neutre, sinon il mise 2/3 du pot ou le pot. River : tout ce qui reste. Le but : tout le tapis au milieu à la river.'] },
      { ask: 'Et quand c’est moi qui défends avec le brelan ?', h: 'Le brelan en grosse blinde : check-relance', p: ['Face à une mise du bouton, petite ou grosse, le solveur relance son brelan à 100 % sur K♦ 8♠ 3♣ et K♥ Q♦ 6♠. Le piège (payer pour relancer plus tard) ne lui sert presque pas : il fait perdre une rue de mise, alors que les tops paires adverses paient la relance.'] },
      { ask: 'Et avec une overpaire ou une top paire ?', h: 'Overpaire et top paire', p: ['Overpaire (A-A sur K♦ 8♠ 3♣) : le solveur mise toujours, et plus que le pot environ 4 fois sur 10. Ses rois paient une grosse mise et ne peuvent pas te battre : on les fait payer tout de suite.', 'Top paire : petite mise au flop le plus souvent (check 15 à 25 %), mise souvent le pot à la turn sur une carte neutre. Si une carte plus haute tombe (un as sur K♦ 8♠ 3♣), elle checke 9 fois sur 10 : elle est devenue un attrape-bluff.'] },
      { ask: 'Et avec As-Roi, As-Dame, As-Valet ?', h: 'As-Roi, As-Dame, As-Valet', p: ['Tu touches l’as (A♠ 7♦ 2♣) : top paire, bon kicker, c’est une main de valeur. Le solveur mise presque toujours au flop, surtout petit (1/3 du pot), puis mise le pot à la turn, parfois tapis avec AK. Sur A♠ K♦ 5♣ (double paire pour AK, top paire pour AQ et AJ), il surmise 125 % du pot environ 2 fois sur 3.', 'AK touche le roi (K♦ 8♠ 3♣) : petite mise, puis pot ou tapis à la turn. AQ et AJ ratent : check plus d’une fois sur deux (55 à 72 %), sinon petite mise ; si elle est payée et que la turn est neutre, abandon complet (check à 100 %). Si un as tombe à la turn : mise le pot.', 'Flop bas et sec (7♦ 6♠ 2♣) : AK, AQ et AJ misent souvent, plutôt gros (3/4 du pot), car deux cartes hautes peuvent toucher ; payés, ils abandonnent à la turn sauf si un as tombe. Flop bas et connecté (9♠ 7♦ 5♣) : check le plus souvent (AK 52 %, AQ et AJ 80 à 90 %), ce tableau touche la grosse blinde.', 'AJ est plus fragile qu’AK : il checke plus souvent quand il rate, et quand il touche, il est parfois dominé par AQ ou AK. En pot 3-bet depuis la grosse blinde : 1/3 du pot sur A-7-2, 1/2 pot sur K-8-3, check sur 7-6-2.'] },
      { ask: 'Et ma paire de sept sur un tableau dame-valet-dix ?', h: 'La paire sous le tableau', p: ['Quand tu as ouvert : tu checkes le plus souvent (60 à 85 % sur les tableaux secs, 100 % à 20 BB). Ta paire a une valeur d’abattage mais ne supporte pas une relance.', 'En grosse blinde face à une mise : face à 1/3 du pot, tu paies (presque toujours sur un tableau sec, environ une fois sur deux sur Q♦ J♠ 10♣). Face à 3/4 du pot, tu te couches souvent (40 à 55 % sur les tableaux secs, toujours sur Q♦ J♠ 10♣). À la turn, sans amélioration, couche-toi le plus souvent face à une deuxième mise : tu n’as que deux cartes pour le brelan.'] },
      { ask: 'Et au club ?', h: 'Contre les joueurs qui paient trop', p: ['Contre une calling station, mise plus gros dès le flop avec tes brelans et tes overpaires : elle paie de toute façon, et chaque rue de mise compte. Avec une paire sous le tableau, reste prudent : ses mises sont rarement des bluffs.', 'Ces chiffres viennent du solveur de l’appli (pot simple, tête à tête, 40 BB, ranges TAG). Pour les voir sur d’autres flops, ouvre Apprendre › Solveur.'] }
    ],
    mistake: 'Checker un brelan au flop puis à la turn pour piéger sur un tableau sec : l’adversaire n’a rien et checke derrière, tu ne gagnes presque rien.',
    retain: ['Brelan : petit au flop, gros à la turn, tapis à la river ; en grosse blinde, check-relance.', 'Overpaire : mise souvent et gros ; top paire : petit, et check si une carte plus haute tombe.', 'Paire sous le tableau : check, paie les petites mises, couche-toi face aux grosses et à la deuxième mise.', 'AK, AQ, AJ : top paire = valeur sur trois rues ; ratés = un seul tir sur flop sec, puis abandon à la turn ; flop connecté = check.'],
    quiz: [
      { q: 'Brelan au bouton, flop sec, la grosse blinde checke. Taille la plus fréquente ?', o: ['Check', '1/3 à 1/2 du pot', 'Le pot', 'Tapis'], a: 1, why: 'Peu de mains paient une grosse mise sur un flop sec : on garde ses mains faibles dans le coup.' },
      { q: 'Même coup, 40 BB, ta mise d’1/3 a été payée. Turn neutre. Le solveur…', o: ['checke', 'mise 1/3', 'fait souvent tapis', 'se couche'], a: 2, why: 'Il reste environ 4 pots : tout doit être au milieu à la river.' },
      { q: 'Brelan en grosse blinde, le bouton mise 1/3. Tu…', o: ['paies pour piéger', 'relances', 'te couches', 'checkes'], a: 1, why: 'Le solveur relance à 100 % : ses tops paires paient.' },
      { q: 'Top paire de rois au bouton, un as tombe à la turn après check-check. Le plus souvent…', o: ['tapis', 'mise le pot', 'check', 'mise 1/2'], a: 2, why: 'Elle est devenue un attrape-bluff : le solveur checke toujours après un flop checké, et 9 fois sur 10 quand il avait misé le flop.' },
      { q: '6-6 sur Q♦ J♠ 10♣, en grosse blinde, le bouton mise 3/4 du pot. Tu…', o: ['relances', 'paies', 'te couches', 'fais tapis'], a: 2, why: 'Le solveur se couche à 100 % : trop de mains te battent, trop de cartes te font perdre.' },
      { q: 'Overpaire A-A sur K♦ 8♠ 3♣ : le solveur…', o: ['checke souvent', 'mise toujours, souvent gros', 'mise toujours tout petit', 'fait tapis'], a: 1, why: 'Ses rois paient une grosse mise et ne te battent pas.' },
      { q: 'A♥ Q♣ sur K♦ 8♠ 3♣ : ta petite mise est payée, turn 7♣. Le solveur…', o: ['mise le pot', 'checke', 'fait tapis', 'mise 1/2'], a: 1, why: 'Main ratée, un seul tir : abandon complet sur une turn neutre.' },
      { q: 'AK sur 9♠ 7♦ 5♣, la grosse blinde checke. Le plus souvent…', o: ['check', 'mise 1/3', 'mise 3/4', 'tapis'], a: 0, why: 'Ce flop bas et connecté touche la range de la grosse blinde.' }
    ]
  };

  L[9] = {
    v2: true, plan: true, minutes: 9,
    key: ['Le limp-trap, c’est <b>limper une très grosse main pour sur-relancer</b> quand quelqu’un attaque ton limp. Il ne marche que s’il y a des joueurs agressifs derrière toi.', 'Sur une table passive, ouvre normalement tes As et tes Rois. Au club, le limp est interdit à table pleine : on ne le joue qu’en ligne, ailleurs, ou en petite blinde contre la grosse blinde.'],
    sections: [
      { ask: 'C’est quoi, le limp-trap ?', h: 'Le principe du piège',
        lead: 'Ta main paraît faible, quelqu’un relance pour t’isoler, et tu sur-relances dans un pot déjà gonflé.',
        fig: [{ t: 'steps', items: ['Tu as A-A : tu paies juste la grosse blinde', 'Un joueur agressif relance pour t’isoler', 'Tu sur-relances fort (ou tapis)', 'Il a déjà investi : il paie souvent'] }] },
      { ask: 'Quand est-ce que ça marche ?', h: 'Trois conditions, toutes nécessaires',
        lead: 'S’il en manque une, ouvre normalement.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Condition 1', t: 'Un agressif derrière toi', p: 'Un joueur large-agressif ou un maniaque à ta gauche, qui relance souvent les limpers. C’est la cible idéale.' },
          { c: 'vert', k: 'Condition 2', t: 'Peu de limpers derrière', p: 'Si trois joueurs limpent derrière toi, tu joues A-A à cinq.' },
          { c: 'vert', k: 'Condition 3', t: 'Une image qui ne trahit rien', p: 'Si tu ne limpes jamais, ton limp devient lisible : tout le monde comprend.' }] },
          { t: 'bars', title: 'Équité de A-A avant le flop', rows: [{ l: 'Contre 1 main', v: 85, c: 'vert' }, { l: 'Contre 2 mains', v: 73, c: 'or' }, { l: 'Contre 4 mains', v: 55, c: 'orange' }], cap: 'Sur une table passive, on limpe derrière toi et personne ne relance : A-A devient une main ordinaire.' }] },
      { ask: 'Et si quelqu’un relance ?', h: 'Jouer la suite',
        lead: 'Relancé : tu frappes fort. Pas relancé : tu restes prudent.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Quelqu’un relance', t: 'Tapis à 25 BB ou moins', p: 'Au-delà, sur-relance de 4 à 5 fois sa relance, pour ne pas laisser un bon prix aux autres.' },
          { c: 'bleu', k: 'Personne ne relance', t: 'Une seule paire, à plusieurs', p: 'Sur un tableau connecté (8-9-10) ou à trois cartes de la même couleur, ne mets pas tout ton tapis avec une paire.' }] }],
        warn: 'Limper A-A sur une table passive, se retrouver à cinq, et payer tout son tapis sur un flop 8-9-10 avec une seule paire.' },
      { ask: 'Et le limp-shove des tapis courts ?', h: 'Le limp-shove, de 8 à 15 BB',
        lead: 'La même idée avec un petit tapis : tu limpes, et tu fais tapis sur la relance.',
        p: ['Ça marche parce qu’à ces tapis, les joueurs relancent souvent pour voler les limps. C’est un coup rare, et lisible si tu ne limpes jamais autrement. En général, à ces profondeurs, le tapis direct reste plus simple (chapitres 36 et 37).'] },
      { ask: 'Et depuis la petite blinde ?', h: 'Le cas de la petite blinde',
        lead: 'En petite blinde contre la grosse blinde seule, compléter fait partie du jeu normal : y mélanger quelques grosses mains est sain.',
        p: ['Au club, c’est la seule place où l’on peut compléter. Si tu ne complètes que des mains faibles, la grosse blinde peut attaquer tous tes limps. Si quelques grosses mains (paires hautes, as forts) se cachent dans tes limps, chaque relance de sa part devient risquée.', 'Le chapitre sur la bataille des blindes donne les mains à compléter, à relancer et à jeter selon ton tapis.'],
        retain: 'En dehors de la petite blinde, garde le limp-trap comme une arme rare, contre un joueur précis.' }
    ],
    mistake: 'Limper A-A sur une table passive, se retrouver à cinq, et payer tout son tapis sur un flop 8-9-10 avec une seule paire.',
    retain: ['Limp-trap : seulement avec des joueurs agressifs derrière.', 'Table passive : ouvre normalement tes grosses paires.', 'Relancé : tapis sous 25 BB, sinon sur-relance de 4 à 5 fois ; pas relancé : prudence à plusieurs.', 'En petite blinde contre la grosse blinde, quelques grosses mains dans tes limps les protègent.', 'Garde-le rare, sinon tu deviens lisible.'],
    quiz: [
      { q: 'Table passive (en ligne), A-A en début de table. Tu…', o: ['limpes pour piéger', 'ouvres normalement', 'fais tapis', 'te couches'], a: 1, why: 'Personne ne relance : le piège ne se referme jamais.' },
      { q: 'Tu as limpé K-K avec 20 BB, un joueur relance. Tu…', o: ['paies', 'fais tapis', 'te couches', 'sur-relances petit'], a: 1, why: 'Sous 25 BB, tapis direct.' },
      { q: 'La meilleure cible pour un limp-trap ?', o: ['Une calling station', 'Un large-agressif à ta gauche', 'Un nit', 'Personne'], a: 1, why: 'Il relance les limpers.' },
      { q: 'Le principal danger du limp-trap ?', o: ['Gagner trop petit', 'Jouer à plusieurs avec une seule paire et devenir lisible', 'Le croupier', 'Aucun'], a: 1, why: 'Sur table passive, tu joues A-A à cinq.' },
      { q: 'A-A contre quatre adversaires : équité environ…', o: ['85 %', '73 %', '55 %', '30 %'], a: 2, why: 'Contre une main, 85 % ; contre quatre, 55 %.' },
      { q: 'Au club, peux-tu faire un limp-trap en début de table ?', o: ['Oui', 'Non : le limp est interdit à table pleine', 'Seulement avec A-A', 'Seulement en fin de soirée'], a: 1, why: 'Seule la petite blinde peut compléter face à la grosse blinde seule.' },
      { q: 'Tu as limpé A-A avec 60 BB, un joueur relance. Quelle sur-relance ?', o: ['Le minimum', '2 fois sa relance', '4 à 5 fois sa relance', 'Tapis toujours'], a: 2, why: 'Assez gros pour ne pas laisser de bon prix aux autres.' },
      { q: 'En petite blinde contre la grosse blinde seule, compléter quelques grosses mains…', o: ['est une erreur', 'protège tes limps faibles', 'est interdit', 'ne sert à rien'], a: 1, why: 'La grosse blinde ne peut plus attaquer tous tes limps sans risque.' }
    ]
  };

  L[23].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, une question que je me pose souvent : combien miser quand j’ai une paire servie ?'],
    ['Y', 'Salut ! Bonne question, parce que la réponse change complètement selon ce que la paire devient au flop. On va prendre quatre cas.'],
    ['J', 'Lesquels ?'],
    ['Y', 'Le brelan. L’overpaire. La paire sous le tableau. Et pour comparer, la top paire. Et on se place sur un tableau sec, sans tirage couleur.'],
    ['J', 'Commençons par le plus beau. J’ai une paire de huit, le flop vient roi, huit, trois. Brelan.'],
    ['Y', 'Tu es au bouton, la grosse blinde checke. Que fait le solveur ?'],
    ['J', 'Il mise gros, je suppose. Pour gagner beaucoup.'],
    ['Y', 'Non. Il mise petit. Un tiers ou la moitié du pot, deux fois sur trois environ. Il checke une fois sur cinq, et il ne surmise presque jamais.'],
    ['J', 'Pourquoi petit ?'],
    ['Y', 'Parce que sur un tableau sec, l’adversaire a très peu de mains qui peuvent payer une grosse mise. Une petite mise garde dans le coup ses rois faibles, ses paires de huit, ses petites paires. Et ton brelan ne craint presque rien.'],
    ['J', 'Donc je ne gagne pas grand-chose au flop.'],
    ['Y', 'Au flop, non. Le gros pot se construit à la turn et à la river. Et c’est là que ça devient intéressant.'],
    ['J', 'Raconte.'],
    ['Y', 'Avec quarante grosses blindes, après une mise d’un tiers payée au flop, le pot fait environ neuf blindes. Il te reste trente-six. À la turn, le solveur fait le plus souvent tapis avec son brelan. Sinon il mise deux tiers du pot ou le pot.'],
    ['J', 'Tapis à la turn ? C’est énorme.'],
    ['Y', 'C’est le calcul qui le veut. Ton but, avec un brelan, c’est que tout le tapis soit au milieu à la river. Petit au flop, gros à la turn, le reste à la river. Trois rues pour remplir le pot.'],
    ['J', 'Et si la grosse blinde ne fait que payer ?'],
    ['Y', 'À la river, tu mises tout ce qui reste. Un brelan sur un tableau sec bat presque toutes les mains qui paient.'],
    ['J', 'Et quand c’est moi qui suis en grosse blinde, avec le brelan ?'],
    ['Y', 'Là, c’est simple. Il mise, tu relances. Le solveur relance à cent pour cent, que la mise soit petite ou grosse.'],
    ['J', 'Pas de piège ? Payer, et relancer plus tard ?'],
    ['Y', 'Presque jamais. Le piège te fait perdre une rue de mise. Et la relance gagne beaucoup, parce que ses tops paires paient.'],
    ['J', 'D’accord. L’overpaire maintenant.'],
    ['Y', 'Paire d’as sur roi, huit, trois. Là, le solveur mise toujours. Et souvent très gros : plus que le pot, quatre fois sur dix.'],
    ['J', 'Plus gros qu’avec un brelan ? C’est bizarre.'],
    ['Y', 'Pas tant que ça. Ses rois ne peuvent pas te battre, et ils paient une grosse mise. Avec l’overpaire, tu veux faire payer les tops paires tout de suite, avant qu’une carte gênante arrive.'],
    ['J', 'Et la top paire ?'],
    ['Y', 'Petite mise au flop, le plus souvent. Elle checke de temps en temps. À la turn, sur une carte neutre, elle mise souvent le pot.'],
    ['J', 'Et si un as tombe à la turn ?'],
    ['Y', 'Elle checke neuf fois sur dix. Ta top paire de roi est devenue une main qui attrape les bluffs. Tu ne mises plus pour la valeur.'],
    ['J', 'Et le cas qui m’embête : une paire de sept sur un tableau dame, valet, dix.'],
    ['Y', 'C’est une paire sous le tableau. Elle a une valeur d’abattage, mais elle ne supporte pas la pression.'],
    ['J', 'Si c’est moi qui ai ouvert ?'],
    ['Y', 'Tu checkes la plupart du temps. Sur roi, huit, trois, le solveur checke les petites paires plus de huit fois sur dix.'],
    ['J', 'Et si je suis en grosse blinde, et qu’il mise ?'],
    ['Y', 'Ça dépend de la taille. Face à un tiers du pot, tu paies, presque toujours sur un tableau sec. Face à trois quarts du pot, tu te couches souvent. Et sur dame, valet, dix, tu te couches tout le temps face à une grosse mise.'],
    ['J', 'Et à la turn, s’il mise encore ?'],
    ['Y', 'Sans amélioration, tu te couches le plus souvent. Tu n’as que deux cartes pour toucher ton brelan. Et une deuxième mise, c’est rarement du vent.'],
    ['J', 'Un dernier conseil ?'],
    ['Y', 'Contre une calling station de club, on mise plus gros dès le flop avec les brelans. Elle paie de toute façon.'],
    ['J', 'Et avec as-roi, as-dame ou as-valet ? Ce ne sont pas des paires, mais je les joue souvent.'],
    ['Y', 'Même logique : tout dépend de ce que tu touches. Si l’as tombe, tu as top paire avec un bon kicker. C’est de la valeur. Petite mise au flop, le pot à la turn.'],
    ['J', 'Et si je rate ? Par exemple as-dame sur roi, huit, trois.'],
    ['Y', 'Tu checkes un peu plus d’une fois sur deux. Sinon, une petite mise. Mais si elle est payée et que la turn ne t’aide pas, tu abandonnes. Le solveur checke à cent pour cent.'],
    ['J', 'Une seule balle, donc.'],
    ['Y', 'Exactement. Sauf si un as tombe à la turn. Là, tu mises le pot.'],
    ['J', 'Et sur un flop bas ?'],
    ['Y', 'Sept, six, deux, tableau sec : tu peux miser, et même assez gros. Deux cartes hautes peuvent encore toucher. Neuf, sept, cinq, tableau connecté : tu checkes. Ce flop touche trop la grosse blinde.'],
    ['J', 'Et as-valet comme as-roi ?'],
    ['Y', 'Non. As-valet est plus fragile. Il checke plus souvent quand il rate. Et quand il touche l’as, il est parfois dominé par as-dame ou as-roi.'],
    ['J', 'Un petit quiz ?'],
    ['Y', 'Première question. Brelan au bouton, sur un flop sec. La taille la plus fréquente ?'],
    ['P', 5],
    ['J', 'Petite. Un tiers ou la moitié du pot.'],
    ['Y', 'Bravo.'],
    ['Y', 'Deuxième question. Brelan en grosse blinde, le bouton mise. Tu fais quoi ?'],
    ['P', 5],
    ['J', 'Je relance.'],
    ['Y', 'Oui, toujours.'],
    ['Y', 'Troisième question. Paire de six sur dame, valet, dix. Il mise trois quarts du pot.'],
    ['P', 5],
    ['J', 'Je me couche.'],
    ['Y', 'Parfait. On résume. Brelan : petit au flop, gros à la turn, tapis à la river. Relance-le toujours en grosse blinde. Overpaire : mise souvent et gros. Top paire : petite mise, et check si une carte plus haute tombe. As-roi, as-dame, as-valet ratés : un seul tir, puis abandon. Paire sous le tableau : check, paie les petites mises, couche-toi face aux grosses. À bientôt !']
  ];

  L[9].podcast = [
    ['J', 'Salut Yo ! On m’a parlé du limp-trap. Limper avec les as pour piéger. Ça marche ?'],
    ['Y', 'Salut ! Parfois. Mais beaucoup moins souvent que ce qu’on croit. On va voir quand c’est une bonne idée, et surtout quand ça ne l’est pas.'],
    ['J', 'Déjà, c’est quoi exactement ?'],
    ['Y', 'Tu as une très grosse main, souvent paire d’as ou de rois. Au lieu d’ouvrir, tu te contentes de payer la grosse blinde. Tu espères que quelqu’un relance derrière. Et là, tu sur-relances.'],
    ['J', 'Et quel est l’intérêt ?'],
    ['Y', 'Deux choses. Ta main paraît faible, donc les joueurs agressifs relancent pour isoler. Et ta sur-relance arrive dans un pot déjà gonflé.'],
    ['J', 'Ça a l’air génial.'],
    ['Y', 'Sur le papier. Mais il y a trois conditions.'],
    ['J', 'Lesquelles ?'],
    ['Y', 'Un : il faut des joueurs agressifs derrière toi, qui relancent souvent les limpers. Deux : il ne faut pas que trois joueurs limpent derrière toi. Trois : ta main doit pouvoir être jouée sans être lisible.'],
    ['J', 'Et au club ?'],
    ['Y', 'C’est justement le problème. Beaucoup de tables sont passives. On limpe derrière toi, personne ne relance. Et tu te retrouves avec ta paire d’as contre quatre joueurs. Et au club, de toute façon, le limp est interdit à table pleine. Seule la petite blinde peut compléter, quand il ne reste que la grosse blinde.'],
    ['J', 'Et c’est grave ?'],
    ['Y', 'Paire d’as gagne environ quatre-vingt-cinq pour cent contre une main. Contre quatre mains, elle tombe autour de cinquante-cinq pour cent. Et tu ne sais plus où tu en es après le flop.'],
    ['J', 'Donc sur une table passive…'],
    ['Y', 'Tu ouvres normalement. Deux blindes, ou un peu plus s’il y a déjà des limpers. Les joueurs passifs paient tes relances de toute façon.'],
    ['J', 'Et sur une table agressive ?'],
    ['Y', 'Là, le limp-trap peut se tenter. Un joueur à ta gauche qui relance chaque limp, c’est la cible idéale.'],
    ['J', 'Et si quelqu’un relance ?'],
    ['Y', 'Tu sur-relances. Avec vingt-cinq blindes ou moins, tu fais tapis directement. Avec plus, tu sur-relances fort : quatre à cinq fois sa relance.'],
    ['J', 'Et si personne ne relance ?'],
    ['Y', 'Alors tu joues un pot à plusieurs, avec une seule paire. Tu restes prudent. Sur un tableau connecté ou à trois cartes de même couleur, tu ne mets pas tout ton tapis avec une paire.'],
    ['J', 'Et le limp-shove dont parle le chapitre des tapis courts ?'],
    ['Y', 'C’est la même idée, entre huit et quinze blindes. Tu limpes en début de table, et tu fais tapis sur une relance. Ça marche parce qu’à ces tapis, les joueurs relancent souvent pour voler.'],
    ['J', 'Et le risque ?'],
    ['Y', 'Être lisible. Si tu ne limpes jamais, sauf avec les as, tout le monde finit par le comprendre. Le jour où tu limpes, personne ne relance.'],
    ['J', 'Donc il faut limper aussi avec d’autres mains ?'],
    ['Y', 'C’est la seule façon de le rendre crédible. Mais pour un joueur serré, c’est compliqué et ça coûte. Mon conseil : garde-le comme une arme rare. Une fois de temps en temps, contre un joueur précis.'],
    ['J', 'Et de la petite blinde ?'],
    ['Y', 'C’est un cas à part. En petite blinde contre la grosse blinde seule, limper fait partie du jeu normal. Et dans ce cas, mélanger quelques grosses mains dans ses limps, c’est sain. Ça protège tes limps faibles.'],
    ['J', 'Et l’erreur à éviter ?'],
    ['Y', 'Limper les as sur une table passive, se retrouver à cinq, et payer tout son tapis sur un flop huit, neuf, dix. Avec une seule paire.'],
    ['J', 'Un quiz ?'],
    ['Y', 'Première question. Table de club passive, tu as paire d’as en début de table. Tu fais quoi ?'],
    ['P', 5],
    ['J', 'J’ouvre normalement.'],
    ['Y', 'Bravo.'],
    ['Y', 'Deuxième question. Tu as limpé avec les rois, un joueur relance. Tu as vingt blindes.'],
    ['P', 5],
    ['J', 'Tapis.'],
    ['Y', 'Oui.'],
    ['Y', 'Troisième question. Le principal danger du limp-trap ?'],
    ['P', 5],
    ['J', 'Jouer à plusieurs avec une seule paire, et devenir lisible.'],
    ['Y', 'Parfait. On résume. Le limp-trap demande des joueurs agressifs derrière toi. Sur une table passive, ouvre normalement. Si on relance, sur-relance fort, ou tapis sous vingt-cinq blindes. Si personne ne relance, joue prudemment avec une seule paire. Et garde-le rare, sinon tu deviens lisible. À bientôt !']
  ];

  L[29] = {
    minutes: 9,
    links: [
      { href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: 'As7d2c', line: 'x-x', card: 'Kh', tend: 'x-x', rc: '3d', rpath: 'x' })), label: 'Exemple 1 dans le solveur' },
      { href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: 'As7d2c', line: 'x-b33-c', card: 'Kh', tend: 'x-b66-c', rc: '3d', rpath: 'x' })), label: 'Exemple 2 dans le solveur' },
      { href: '#apresflop', label: 'S’entraîner : après le flop' }
    ],
    key: ['À la river, on mise avec deux sortes de mains : celles qui battent les mains qui paient (valeur) et celles qui ne gagnent jamais au check (bluff). Les mains moyennes checkent.', 'Plus le coup a été chargé avant, plus la river se polarise : grosses mains et bluffs font tapis, la top paire checke et attrape les bluffs.'],
    sections: [
      { ask: 'Comment le solveur choisit-il ses mises à la river ?', h: 'Valeur, bluff, et le milieu qui checke', p: ['Il n’y a plus de carte à venir : une main ne s’améliore plus. Le solveur mise donc avec les mains qui se font payer par pire, et avec des mains qui n’ont aucune chance au check. Les mains du milieu, qui gagnent souvent au check mais se font rarement payer par pire, checkent.', 'Ces exemples viennent du solveur de l’appli : bouton contre grosse blinde, 40 BB, river calculée exactement dans l’appli. Ouvre-les avec les boutons au-dessus pour voir chaque famille de mains.'] },
      { ask: 'Montre-moi un exemple simple.', h: 'Exemple 1 : tout a été checké', p: ['A♠ 7♦ 2♣, turn K♥, river 3♦. Personne n’a misé au flop ni à la turn, le pot fait 5,5 BB. La grosse blinde checke, le bouton mise 44 % du temps (un tiers, deux tiers ou la taille du pot).', 'Avec une paire de rois faible (paire moyenne), il mise 64 % du temps : la grosse blinde a beaucoup de mains plus faibles qui paient. Avec une petite paire, il checke toujours : elle gagne souvent au check et ne se fait payer par rien de pire. Sans rien, il bluffe deux fois sur cinq.', 'En face, la grosse blinde se couche 82 % du temps face à une mise du pot : elle garde toutes ses paires moyennes (dont 8 % en relance à tapis) et jette ses petites paires (65 %) et ses mains sans rien (98 %).'] },
      { ask: 'Et quand il y a eu des mises avant ?', h: 'Exemple 2 : deux rues payées, la river se polarise', p: ['Même tableau, mais le bouton a misé 1/3 du pot au flop et 2/3 à la turn, payé deux fois. Pot 21,1 BB, il reste 30,2 BB. La grosse blinde checke toujours la river.', 'Le bouton fait tapis 40 % du temps, une surmise de 1,4 fois le pot : double paire 100 %, brelan 42 %, et deux mains sans rien sur cinq en bluff (42 %). Sa top paire checke 77 % du temps : elle bat les bluffs mais se fait rarement payer par pire.', 'Face à une mise du pot, la grosse blinde paie avec sa top paire (82 %, et relance 6 %) et jette toutes ses paires moyennes. Elle se couche à peu près une fois sur deux : c’est la défense minimale face à une mise du pot.'] },
      { ask: 'Combien faut-il payer pour ne pas être exploité ?', h: 'La défense minimale', p: ['Face à une mise du pot, il faut garder environ la moitié de sa range pour que les bluffs adverses ne rapportent pas automatiquement. Face à une demi-mise, environ deux tiers. Ce sont tes meilleures mains qui paient : top paire avant paire moyenne, paire moyenne avant petite paire.', 'Au club, les joueurs récréatifs bluffent trop peu à la river : contre eux, on peut se coucher plus souvent avec les attrape-bluffs, et miser plus fin pour la valeur.'] }
    ],
    mistake: 'Miser une top paire à la river après deux rues payées « pour protéger » : les mains pires se couchent, les meilleures paient. Check, et paie si on mise.',
    retain: ['River : mise la valeur et les bluffs, checke le milieu.', 'Après deux rues payées : tapis avec les grosses mains et les bluffs, top paire en check pour attraper les bluffs.', 'Face à une mise du pot, défends environ la moitié de ta range, avec tes meilleures mains.', 'Contre les récréatifs : moins de bluffs payés, plus de valeur fine.'],
    quiz: [
      { q: 'À la river, quelles mains checkent le plus ?', o: ['Les très grosses mains', 'Les mains moyennes', 'Les bluffs', 'Aucune'], a: 1, why: 'Elles gagnent souvent au check mais se font rarement payer par pire.' },
      { q: 'Exemple 1 (tout checké), le bouton avec une petite paire…', o: ['mise le pot', 'checke presque toujours', 'fait tapis', 'mise 1/2'], a: 1, why: 'Aucune main pire ne paie, et elle gagne souvent à l’abattage.' },
      { q: 'Exemple 2 (deux rues payées), le bouton avec une top paire…', o: ['fait tapis', 'checke le plus souvent', 'mise 1/2', 'se couche'], a: 1, why: 'Check 77 % : elle attrape les bluffs.' },
      { q: 'Face à une mise du pot, quelle part de ta range dois-tu défendre environ ?', o: ['Un quart', 'La moitié', 'Les trois quarts', 'Tout'], a: 1, why: 'Sinon tous les bluffs adverses rapportent.' },
      { q: 'Contre un récréatif qui bluffe peu à la river, avec un attrape-bluff…', o: ['tu paies toujours', 'tu te couches plus souvent', 'tu relances', 'tu fais tapis'], a: 1, why: 'Ses mises sont surtout de la valeur.' },
      { q: 'À la river, avec quelles mains mise-t-on ?', o: ['Les mains moyennes', 'La valeur et les bluffs', 'Toutes', 'Aucune'], a: 1, why: 'Les mains moyennes checkent.' },
      { q: 'Plus le coup a été chargé avant la river, plus la river…', o: ['se polarise : grosses mains et bluffs', 'se joue petit', 'se checke toujours', 'se joue en block bet'], a: 0, why: 'La top paire checke et attrape les bluffs.' },
      { q: 'Face à une mise du pot à la river, équité requise ?', o: ['20 %', '25 %', '33 %', '50 %'], a: 2, why: 'Mise ÷ (pot + 2 mises) = 1 ÷ 3.' }
    ]
  };

  L[29].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, la river. Mais avec le solveur.'],
    ['Y', 'Salut ! Oui. On a enfin une river calculée exactement dans l’appli. Alors on va regarder ce qu’elle nous apprend.'],
    ['J', 'Je t’écoute.'],
    ['Y', 'À la river, plus aucune carte ne viendra. Le solveur mise donc avec deux sortes de mains. Celles qui se font payer par pire. Et celles qui ne gagnent jamais si on checke.'],
    ['J', 'La valeur et les bluffs.'],
    ['Y', 'Exactement. Et le milieu checke. Les mains qui gagnent souvent, mais que personne de pire ne paie.'],
    ['J', 'Un exemple ?'],
    ['Y', 'Tu es au bouton, la grosse blinde a payé. Flop as, sept, deux. Turn roi. River trois. Tout a été checké.'],
    ['J', 'Le pot est tout petit.'],
    ['Y', 'Cinq blindes et demie. La grosse blinde checke encore. Le bouton mise un peu plus de quatre fois sur dix.'],
    ['J', 'Avec quoi ?'],
    ['Y', 'Avec une paire de rois faible, il mise souvent : deux fois sur trois. La grosse blinde a plein de mains plus faibles qui vont payer.'],
    ['J', 'Et avec une petite paire ?'],
    ['Y', 'Il checke. Presque toujours. Elle gagne souvent si on montre, mais aucune main pire ne la paiera.'],
    ['J', 'Et sans rien ?'],
    ['Y', 'Il bluffe deux fois sur cinq. Et en face, la grosse blinde se couche quatre fois sur cinq face à une mise du pot.'],
    ['J', 'Et si on avait misé avant ?'],
    ['Y', 'Là, ça change tout. Même tableau, mais le bouton a misé au flop et à la turn, et la grosse blinde a payé deux fois. Le pot fait vingt et une blindes, il en reste trente.'],
    ['J', 'Et alors ?'],
    ['Y', 'Le bouton fait tapis quatre fois sur dix. Une surmise : près d’une fois et demie le pot. Avec ses doubles paires, toujours. Avec ses brelans, quatre fois sur dix. Et avec quatre sur dix de ses mains sans rien.'],
    ['J', 'Et sa top paire ?'],
    ['Y', 'Elle checke. Plus de trois fois sur quatre.'],
    ['J', 'Pourquoi ? C’est une bonne main.'],
    ['Y', 'Après deux rues payées, la grosse blinde n’a plus beaucoup de mains pires qui paieraient un tapis. Si tu mises, les pires se couchent, les meilleures paient. En checkant, ta top paire attrape les bluffs.'],
    ['J', 'Et côté grosse blinde, quand le bouton mise ?'],
    ['Y', 'Face à une mise du pot, elle paie avec sa top paire, le plus souvent. Et elle jette ses paires moyennes. Au total, elle se couche à peu près une fois sur deux.'],
    ['J', 'Une fois sur deux, c’est une règle ?'],
    ['Y', 'C’est la défense minimale. Face à une mise du pot, tu gardes environ la moitié de ta range. Face à une demi-mise, à peu près deux tiers. Sinon, tous ses bluffs rapportent.'],
    ['J', 'Et au club ?'],
    ['Y', 'Les joueurs récréatifs bluffent peu à la river. Contre eux, couche-toi plus souvent avec tes attrape-bluffs. Et mise plus fin pour la valeur : ils paient avec des mains moyennes.'],
    ['J', 'Un petit quiz ?'],
    ['Y', 'Première question. À la river, quelles mains checkent le plus ?'],
    ['P', 5],
    ['J', 'Les mains moyennes.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Deux rues payées, tu as top paire au bouton. La grosse blinde checke.'],
    ['P', 5],
    ['J', 'Je checke, pour attraper les bluffs.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Face à une mise du pot, quelle part de ta range tu défends ?'],
    ['P', 5],
    ['J', 'Environ la moitié.'],
    ['Y', 'Parfait. On résume. À la river, mise la valeur et les bluffs, checke le milieu. Après deux rues payées, tapis avec les grosses mains et les bluffs, check avec la top paire. Défends environ la moitié face au pot. Et contre les récréatifs, moins de bluffs payés, plus de valeur fine. Ouvre les exemples dans le solveur pour voir chaque famille de mains. À bientôt !']
  ];

  L[42] = {
    minutes: 18,
    links: [{ href: '#partie', label: 'Jouer un heads-up' }, { href: '#situations', label: 'S’entraîner : tapis ou fold en heads-up' }],
    key: ['À deux, presque toutes les mains ont de la valeur : le bouton joue 75 à 85 % de ses mains, la grosse blinde en défend 60 à 70 %.', 'Une top paire, même faible, est une grosse main ; celui qui mise souvent ramasse les pots que l’autre rate deux fois sur trois.', 'Sous 15 BB : tapis ou fold avec les tables petite blinde contre grosse blinde.'],
    sections: [
      { ask: 'Qu’est-ce qui change quand on n’est plus que deux ?', h: 'Ce qui change à deux', p: ['Il n’y a plus de pression ICM : il ne reste qu’un écart de prix, entre la 1re et la 2e place, et chaque jeton gagné te rapproche de la victoire. Les décisions se prennent en jetons, comme en début de tournoi.', 'Les blindes tombent à chaque coup : tu es petite blinde un coup sur deux, grosse blinde l’autre. Attendre une grosse main coûte très cher.', 'Le bouton est aussi la petite blinde. Il parle en premier avant le flop, et en dernier après le flop : c’est un gros avantage, qu’on exploite en jouant beaucoup de mains au bouton.'] },
      { ask: 'Pourquoi jouer autant de mains ?', h: 'Presque toutes les mains ont de la valeur', p: ['Contre une main au hasard, la pire main du jeu, 3-2 dépareillé, gagne encore 32 %. 7-2 dépareillé : 35 %. Dame-5 dépareillé : 50 %. Roi-7 dépareillé : 55 %. As-2 dépareillé : 55 %.', 'À deux, il n’y a pas de « mauvaise main » au sens où on l’entend à neuf : il y a des mains un peu meilleures que la moyenne, et des mains un peu moins bonnes. Les as et les rois avec n’importe quelle carte sont déjà au-dessus de la moyenne.', 'Au flop, une main au hasard touche au moins une paire avec ses cartes environ une fois sur trois (36 %). Deux fois sur trois, l’adversaire n’a rien : celui qui mise souvent ramasse beaucoup de pots.'] },
      { ask: 'Que faire au bouton selon mon tapis ?', h: 'Le bouton (petite blinde) selon le tapis', p: ['Au-dessus de 25 BB : joue 75 à 85 % de tes mains. Relance au minimum (2 BB) avec la plupart. Certains joueurs limpent aussi des mains faibles mais jouables (petites mains assorties, mains dépareillées moyennes) pour voir des flops pas chers ; c’est une option, pas une obligation.', 'Pourquoi une relance minimum ? Tu risques 1,5 BB de plus pour gagner les blindes. Si l’adversaire se couche plus d’une fois sur trois environ, la relance gagne déjà, même sans compter ce que tu gagnes quand il paie.', 'De 15 à 25 BB : relance moins de mains, et décide avant de relancer ce que tu feras s’il fait tapis. Une main qui ne paierait pas son tapis peut parfois pousser directement à la place.', 'Sous 15 BB : tapis ou fold, avec les tables. Le bouton pousse 65 % des mains à 15 BB, 74 % à 10 BB, 83 % à 5 BB. Roi-7 et dame-5 dépareillés poussent à 10 BB.'] },
      { ask: 'Et en grosse blinde ?', h: 'La grosse blinde', p: ['Face à une relance minimum, il te faut environ 25 % d’équité pour payer, et presque toutes les mains l’ont contre une range de bouton large. Défends 60 à 70 % de tes mains : paie la plupart, et sur-relance (3-bet) tes meilleures mains et quelques mains bloquantes (as faibles, rois assortis).', 'Si le bouton limpe, relance souvent : il a montré une main moyenne. Relance à 3 ou 4 BB avec tes bonnes mains et une partie de tes mains moyennes ; checke le reste et regarde le flop gratuitement.', 'Face au tapis du bouton sous 15 BB, paie avec 41 % des mains à 15 BB, 56 % à 10 BB, 86 % à 5 BB. À 10 BB, roi-2 dépareillé paie ; valet-6 dépareillé se couche.'] },
      { ask: 'Comment jouer après le flop à deux ?', h: 'Après le flop : l’agressivité paie', p: ['Une top paire, même avec un petit kicker, est une grosse main à deux : K-3 sur K♥ 7♠ 2♦ gagne 83 % contre une main au hasard. Mise pour la valeur sur deux ou trois rues.', 'Une paire moyenne garde de la valeur : 7-7 sur K♥ 9♠ 2♦ gagne encore 62 % contre une main au hasard. As hauteur sur ce flop : 47 %. Ces mains aiment checker et payer, pas se coucher à la première mise.', 'Sans rien, mise souvent au flop quand tu as relancé avant : l’adversaire rate deux fois sur trois. Mais choisis tes deuxièmes mises (turn) : avec des tirages, des cartes hautes qui t’aident, ou contre un joueur qui se couche beaucoup.', 'En défense, ne te couche pas par réflexe : les ranges sont larges, une paire faible ou un as hauteur gagnent souvent. Relance parfois au flop (check-raise) avec tes paires et tes tirages : à deux, c’est l’arme qui punit les mises trop fréquentes.'] },
      { ask: 'Et contre un adversaire précis ?', h: 'S’adapter à l’adversaire', p: ['Le passif qui attend sa main : vole sans arrêt avant le flop, mise souvent au flop, et quand il paie ou relance, crois-le. Mise gros pour la valeur, il paie avec ses paires.', 'L’agressif qui relance tout : paie plus large, laisse-le bluffer, piège avec tes paires (check, puis paie ou relance tard). Sur-relance plus souvent avant le flop pour la valeur.', 'Le joueur qui se couche trop face au tapis : pousse plus large que les tables. Celui qui paie tout : pousse plus serré, mais avec des mains qui dominent les siennes (as, rois).', 'Regarde ce qu’il montre à l’abattage : à deux, chaque main montrée en dit beaucoup sur sa range.'] },
      { ask: 'Faut-il faire un deal ?', h: 'Le deal et le mental', p: ['À deux, on peut se partager les gains selon les tapis (deal). Un deal réduit la variance. Si tu penses être meilleur que ton adversaire en heads-up, continuer rapporte plus en moyenne ; si tu es fatigué ou plus faible, le deal protège ton résultat.', 'Le heads-up est rapide et intense : chaque coup compte, les écarts de tapis bougent vite. Garde la même discipline qu’en début de tournoi : un mauvais coup ne doit pas décider des cinq suivants.', 'Pour t’entraîner : S’entraîner › Jouer une partie, format Heads-up (25, 40 ou 100 BB), et l’exercice « Tapis ou fold en heads-up ».'] }
    ],
    mistake: 'Jouer le heads-up comme une table à neuf : attendre une grosse main pendant que les blindes, à chaque coup, mangent le tapis.',
    retain: ['Bouton : 75 à 85 % des mains au-dessus de 25 BB, relance minimum.', 'Grosse blinde : défends 60 à 70 %, relance les limps.', 'Sous 15 BB, tables : bouton 74 % et grosse blinde 56 % à 10 BB.', 'Top paire = grosse main ; paire moyenne et as hauteur : checker et payer.', 'Adapte-toi : vole le passif, laisse bluffer l’agressif.'],
    quiz: [
      { q: 'En heads-up, le bouton est aussi…', o: ['la grosse blinde', 'la petite blinde', 'le premier à parler après le flop', 'hors du coup'], a: 1, why: 'Il paie la petite blinde, parle en premier avant le flop et en dernier après.' },
      { q: 'Contre une main au hasard, 7-2 dépareillé gagne environ…', o: ['5 %', '15 %', '35 %', '50 %'], a: 2, why: 'Environ 35 % : même la pire main garde de l’équité à deux.' },
      { q: 'Au bouton avec 40 BB, quelle part de tes mains joues-tu environ ?', o: ['20 %', '40 %', '75 à 85 %', '100 %'], a: 2, why: 'À deux, presque toutes les mains ont assez d’équité et la position aide.' },
      { q: 'Ta relance minimum au bouton est rentable dès que l’adversaire se couche environ…', o: ['une fois sur dix', 'un peu plus d’une fois sur trois', 'deux fois sur trois', 'jamais'], a: 1, why: 'Tu risques 1,5 BB pour gagner 2,5 BB (les blindes et l’ante) : environ 37 % d’abandons suffisent, sans compter tes gains quand il paie.' },
      { q: 'Heads-up à 10 BB, en grosse blinde avec roi-2 dépareillé face au tapis :', o: ['tu te couches', 'tu paies', 'tu relances', 'ça dépend du flop'], a: 1, why: 'La grosse blinde paie 56 % des mains à 10 BB, roi-2 est dedans.' },
      { q: 'K♥ 7♠ 2♦ à deux, tu as K♣3♦. Ta main est…', o: ['faible, check-fold', 'moyenne', 'forte : mise pour la valeur', 'à jouer seulement en bluff'], a: 2, why: 'Elle gagne 83 % contre une main au hasard.' },
      { q: 'Ton adversaire relance presque tous ses boutons. Tu…', o: ['te couches plus', 'paies et sur-relances plus large', 'limpes', 'ne changes rien'], a: 1, why: 'Contre une range très large, tes mains moyennes deviennent fortes.' },
      { q: 'Sous 15 BB en heads-up, on joue…', o: ['des petites relances', 'tapis ou fold avec les tables', 'uniquement les paires', 'en limpant'], a: 1, why: 'Les tables petite blinde contre grosse blinde s’appliquent telles quelles en heads-up.' }
    ]
  };

  L[42].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, le heads-up. Il ne reste que nous deux à la table finale.'],
    ['Y', 'Salut ! Le moment le plus important du tournoi. C’est là que se joue le plus gros écart de gains. Et c’est là que les joueurs serrés laissent le plus d’argent.'],
    ['J', 'Pourquoi ?'],
    ['Y', 'Parce qu’ils jouent comme à neuf. Ils attendent une grosse main. Mais à deux, tu paies une blinde à chaque coup. Attendre coûte très cher.'],
    ['J', 'Qu’est-ce qui change d’autre ?'],
    ['Y', 'Le bouton est aussi la petite blinde. Il parle en premier avant le flop, et en dernier après le flop. Et il n’y a plus de pression ICM : chaque jeton gagné te rapproche de la victoire.'],
    ['J', 'Alors, combien de mains je joue au bouton ?'],
    ['Y', 'Avec plus de vingt-cinq blindes, entre trois quarts et presque toutes. Soixante-quinze à quatre-vingt-cinq pour cent.'],
    ['J', 'Même sept-deux ?'],
    ['Y', 'Sept-deux, c’est la limite. Mais regarde : contre une main au hasard, sept-deux gagne trente-cinq pour cent. La pire main du jeu, trois-deux, trente-deux pour cent. Dame-cinq, cinquante. Roi-sept, cinquante-cinq.'],
    ['J', 'Donc à deux, il n’y a presque pas de mauvaise main.'],
    ['Y', 'Voilà. Il y a des mains un peu meilleures que la moyenne, et des mains un peu moins bonnes. Les as et les rois avec n’importe quoi sont déjà au-dessus.'],
    ['J', 'Et je relance combien ?'],
    ['Y', 'Le minimum, deux blindes. Tu risques une blinde et demie pour gagner les blindes. Si l’adversaire se couche un peu plus d’une fois sur trois, c’est déjà rentable, sans même compter les coups que tu gagnes quand il paie.'],
    ['J', 'Et en grosse blinde ?'],
    ['Y', 'Face à une relance minimum, il te faut environ un quart d’équité pour payer. Presque toutes tes mains l’ont. Défends soixante à soixante-dix pour cent : paie la plupart, et sur-relance tes meilleures mains.'],
    ['J', 'Et s’il limpe ?'],
    ['Y', 'Relance souvent. Un limp, c’est une main moyenne. Relance à trois ou quatre blindes avec tes bonnes mains et une partie des moyennes, et checke le reste.'],
    ['J', 'Et quand les tapis sont courts ?'],
    ['Y', 'Sous quinze blindes, tapis ou fold. Le bouton pousse soixante-cinq pour cent des mains à quinze blindes, trois mains sur quatre à dix blindes, et presque tout à cinq. Roi-sept, dame-cinq dépareillés : tapis à dix blindes.'],
    ['J', 'Et la grosse blinde paie avec quoi ?'],
    ['Y', 'À dix blindes, un peu plus de la moitié des mains. Roi-deux paie. Valet-six se couche. À cinq blindes, presque tout paie.'],
    ['J', 'Passons au flop.'],
    ['Y', 'Au flop, une main au hasard touche au moins une paire une fois sur trois. Deux fois sur trois, ton adversaire n’a rien. Alors celui qui mise souvent ramasse beaucoup de pots.'],
    ['J', 'Et une top paire avec un petit kicker ?'],
    ['Y', 'C’est une grosse main à deux. Roi-trois sur roi, sept, deux : quatre-vingt-trois pour cent contre une main au hasard. Mise pour la valeur, deux ou trois fois.'],
    ['J', 'Et une paire moyenne ?'],
    ['Y', 'Sept-sept sur roi, neuf, deux : encore soixante-deux pour cent. As hauteur sur ce flop : quarante-sept. Ces mains-là aiment checker et payer. Ne les jette pas à la première mise.'],
    ['J', 'Et quand je n’ai rien ?'],
    ['Y', 'Mise souvent au flop si tu as relancé avant. Mais choisis bien ta deuxième mise : avec un tirage, avec une carte haute qui t’aide, ou contre quelqu’un qui se couche trop.'],
    ['J', 'Et en défense ?'],
    ['Y', 'Ne te couche pas par réflexe. Et relance parfois au flop avec tes paires et tes tirages. À deux, le check-raise punit ceux qui misent tout le temps.'],
    ['J', 'Et selon l’adversaire ?'],
    ['Y', 'Contre le passif qui attend sa main : vole sans arrêt, et crois-le quand il relance. Contre l’agressif : paie plus large, laisse-le bluffer, et piège avec tes paires.'],
    ['J', 'Et le deal ?'],
    ['Y', 'Si tu penses être meilleur que lui en heads-up, continue. Si tu es fatigué ou moins fort, le deal protège ton résultat. C’est ton choix, il n’y a pas de honte.'],
    ['J', 'Et pour m’entraîner ?'],
    ['Y', 'Dans l’appli, Jouer une partie, format heads-up, avec vingt-cinq, quarante ou cent blindes. Et l’exercice tapis ou fold en heads-up.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Contre une main au hasard, sept-deux gagne environ combien ?'],
    ['P', 5],
    ['J', 'Trente-cinq pour cent.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Roi, sept, deux. Tu as roi-trois. Ta main est forte ou faible ?'],
    ['P', 5],
    ['J', 'Forte : je mise pour la valeur.'],
    ['Y', 'Bravo.'],
    ['Y', 'Troisième question. Dix blindes, grosse blinde, roi-deux dépareillé face au tapis.'],
    ['P', 5],
    ['J', 'Je paie.'],
    ['Y', 'Parfait. On résume. À deux, presque toutes les mains ont de la valeur : joue trois quarts de tes mains au bouton, défends deux tiers en grosse blinde. Relance au minimum. Sous quinze blindes, tapis ou fold avec les tables. Une top paire, même faible, est une grosse main. Mise souvent : ton adversaire rate deux fois sur trois. Et adapte-toi à lui. Bon heads-up !']
  ];

  L[6] = {
    v2: true, plan: true, minutes: 16, links: [{ href: '#ranges', label: 'Ma range › Vue globale' }, { href: '#ranges', label: 'Ma range › Ouvrir › SB' }, { href: '#solveur', label: 'Le solveur : petite blinde contre grosse blinde' }],
    key: ['Voler les blindes, c’est ouvrir pour <b>ramasser les blindes et l’ante sans combat</b>. Plus tu es près du bouton, moins il reste de joueurs pour te réveiller : c’est là qu’on vole.', 'Avec une ouverture à 2 BB et l’ante de grosse blinde, le vol est rentable dès que <b>tout le monde se couche 44 % du temps</b>, sans même compter les coups gagnés après le flop.'],
    sections: [
      { ask: 'Qu’est-ce que voler les blindes ?', h: 'Voler, c’est quoi exactement ?',
        lead: 'Tu ouvres une range plus large que tes seules bonnes mains, parce que tu veux surtout ramasser ce qui est déjà au milieu.',
        p: ['Quand tout le monde s’est couché jusqu’à toi en fin de table (hijack, cut-off, bouton, petite blinde), ton but est souvent de prendre les blindes et l’ante, pas de jouer un gros pot.'],
        fig: [{ t: 'bars', title: 'Ce qu’il y a au milieu avant que tu ouvres', unit: ' BB', max: 3, rows: [{ l: 'Petite blinde', v: 0.5, c: 'gris' }, { l: 'Grosse blinde', v: 1, c: 'gris' }, { l: 'Ante de grosse blinde', v: 1, c: 'gris' }, { l: 'Total à prendre', v: 2.5, c: 'or' }], cap: 'Tu risques 2 BB (ton ouverture) pour gagner ces 2,5 BB.' }] },
      { ask: 'Quand est-ce rentable ?', h: 'Le calcul du vol',
        lead: 'Tu mises 2 pour gagner 2,5 : il suffit que tout le monde se couche un peu moins d’une fois sur deux.',
        p: ['<b>Le calcul, pas à pas.</b> Le vol rapporte 2,5 BB quand tout le monde se couche, et te coûte 2 BB dans le pire des cas. Il est rentable dès que tout le monde se couche plus de 2 ÷ (2 + 2,5) = <b>44 %</b> du temps.', 'Et c’est un minimum : quand on te paie, tu gagnes encore une partie de ces coups après le flop, surtout en position.'],
        fig: [{ t: 'bars', title: 'Tout le monde se couche derrière ton ouverture (blindes qui défendent comme un TAG)', max: 80, rows: [{ l: 'Hijack', v: 47, c: 'or' }, { l: 'Cut-off', v: 51, c: 'vert' }, { l: 'Bouton', v: 44, c: 'vert', s: 'les blindes défendent beaucoup' }, { l: 'Petite blinde', v: 67, c: 'vert' }, { l: 'Seuil de rentabilité', v: 44, c: 'rouge' }], cap: 'Contre des joueurs serrés, c’est 56 à 72 % : le vol rapporte encore plus.' }],
        retain: 'Le vol est rentable à toutes les places de fin de table, même avant de jouer le flop.' },
      { ask: 'Combien de mains j’ouvre pour voler ?', h: 'Combien de mains pour voler ?',
        lead: 'Ta range de vol, c’est ta range d’ouverture du club : les lignes du HJ, du CO et du bouton.',
        fig: [{ t: 'img', src: 'img/fig-ouvertures-club.svg', alt: 'Range du club avec une ligne par place' },
          { t: 'bars', title: 'Mains ouvertes, 40 BB et plus', max: 60, rows: [{ l: 'Hijack', s: 'club', v: 28.2, c: 'or' }, { l: 'Cut-off', s: 'club', v: 35.1, c: 'or' }, { l: 'Bouton et SB', s: 'club', v: 43.3, c: 'or' }, { l: 'Bouton', s: 'TAG', v: 46.6, c: 'bleu' }, { l: 'Bouton', s: 'serré', v: 29.7, c: 'gris' }, { l: 'Bouton', s: 'large-agressif', v: 56, c: 'orange' }] }],
        p: ['Entre 20 et 40 BB, chaque place joue la ligne de la place d’avant : un 3-bet adverse met vite ton tapis en jeu. À 11 BB et moins, le vol se fait à tapis (chapitre 5, range de Lionel au bouton).', 'Dans Ma range › Vue globale, touche une main pour voir à partir de quelle place on l’ouvre, et quoi faire si on te relance.'] },
      { ask: 'Et le hijack, c’est encore du vol ?', h: 'Hijack, cut-off, bouton : trois vols différents',
        lead: 'Plus il reste de joueurs derrière toi, plus ta range de vol doit rester solide.',
        fig: [{ t: 'cards', items: [
          { c: 'or', k: 'Hijack · 4 joueurs derrière', t: 'Le vol prudent', p: '28 % des mains. Un joueur de plus peut te réveiller : surtout des mains qui jouent bien si on te paie (as assortis, connecteurs assortis, figures).' },
          { c: 'vert', k: 'Cut-off · 3 joueurs derrière', t: 'Le vrai vol', p: '35 % des mains. Seul le bouton joue en position contre toi.' },
          { c: 'vert', k: 'Bouton · 2 joueurs derrière', t: 'Le vol roi', p: '43 % des mains. Seules les blindes restent, et tu auras la position à chaque tour.' }] }],
        warn: 'Voler du hijack avec une main faible : chaque fois qu’on te sur-relance, c’est 2 BB perdues sans combat.' },
      { ask: 'Et depuis la petite blinde ?', h: 'Voler depuis la petite blinde',
        lead: 'Il ne reste que la grosse blinde, mais tu joueras tout le coup hors de position.',
        p: ['Tu as déjà mis 0,5 BB. En ouvrant à 3 BB, tu risques 2,5 BB de plus pour gagner 2,5 BB : il faut que la grosse blinde se couche une fois sur deux. Un joueur TAG en grosse blinde ne défend qu’un tiers de ses mains face à toi : le vol est rentable.', 'Le défaut : après le flop, tu parles en premier. Le solveur checke donc plus d’une fois sur deux au flop, même sur un flop roi sec, et ne mise souvent qu’un tiers du pot.', 'Au club, tu peux aussi <b>compléter</b> (payer la demi-blinde) au lieu de relancer : c’est tout le sujet du chapitre sur la bataille des blindes.'],
        retain: 'En petite blinde : relance à 3 BB avec la range du bouton, ou complète selon le chapitre « bataille des blindes ». Contre une grosse blinde qui défend tout, vole avec des mains qui jouent bien après le flop.' },
      { ask: 'Et si on me relance ?', h: 'Face au 3-bet de vol (re-steal)',
        lead: 'Les bons joueurs en blinde savent que tu voles : prépare ta réponse avant d’ouvrir.',
        p: ['Contre le cut-off et le bouton, les blindes sur-relancent plus large. Ta réponse est déjà écrite dans la couleur de la case : rouge, tu relances encore ou tu fais tapis ; vert, tu paies ; bleu, tu te couches.', 'À 40 BB, un 4-bet met tout ton tapis : tu continues avec tes mains fortes et quelques mains bloquantes, tu te couches avec le reste sans regret. Ton vol a déjà rapporté toutes les fois où tout le monde s’est couché.'],
        retain: 'Se coucher sur un re-steal avec une main bleue n’est pas un échec : c’est le prix normal du vol.' },
      { ask: 'Et si la grosse blinde me 3-bet quand j’ouvre de la petite blinde ?', h: 'Petite blinde contre grosse blinde : face à son 3-bet',
        lead: 'Sa range de 3-bet est large, mais tu joues hors de position : paie les mains qui jouent bien après le flop, 4-bet celles qui n’aiment pas le flop.',
        p: ['Quand tu ouvres de la petite blinde, la grosse blinde sait que ta range est large : elle sur-relance bien plus souvent qu’elle ne le ferait contre un joueur de début de table, souvent à 3 fois ton ouverture (environ 9 BB). Et elle a la position pour tout le reste du coup.'],
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: '4-bet', t: 'QQ+, AK, A5s, A4s', p: 'La valeur, plus deux bluffs : l’as bloque ses grosses mains. Si elle fait tapis sur ton A5s, tu te couches sans regret.' },
          { c: 'vert', k: 'Payer', t: 'Paires de JJ à 66, as et rois assortis, connecteurs assortis', p: 'AQs à ATs, KQs, KJs, QJs, JTs, T9s, 98s, AQo, AJo, KQo : des mains qui font des couleurs, des quintes ou des paires fortes.' },
          { c: 'bleu', k: 'Se coucher', t: 'Le reste de ton ouverture', p: 'K9o, Q8s, les petites cartes dépareillées : dominées et hors de position, elles perdent beaucoup.' }] },
          { t: 'ex', rows: [
            { sit: 'Tu ouvres en SB, la BB 3-bet à 9 BB', hand: 'A9s', steps: ['Sa range est large', 'A9s fait des couleurs max et des paires d’as', 'Tu peux jouer le flop hors de position'], ans: 'Payer', c: 'vert' },
            { sit: 'Même situation', hand: 'K9o', steps: ['Dépareillée', 'Souvent dominée par ses rois et ses as', 'Hors de position, elle perd beaucoup'], ans: 'Se coucher', c: 'gris' },
            { sit: 'Même situation', hand: 'A5s', steps: ['L’as bloque AA, AK, AQ', 'Mauvaise main à payer, bonne main à relancer', 'Tapis adverse : tu lâches'], ans: '4-bet à 20 BB', c: 'rouge' }] }],
        after: ['Repères du profil TAG à 100 BB. Profil serré : 4-bet QQ+ et AK, paie JJ-99, AQs, AJs, KQs et AQo. Profil large-agressif : 4-bet aussi JJ, AQs et quelques assorties en bluff ; paie de TT à 44 et beaucoup d’assorties.'] },
      { ask: 'Quand voler plus, quand voler moins ?', h: 'Adapter le vol aux joueurs',
        lead: 'Le vol marche contre ceux qui se couchent. Contre ceux qui paient tout, on ouvre pour la valeur.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Vole plus', t: 'Blindes serrées, bulle, blindes courtes', p: 'Contre les nits et les « survivants », à la bulle contre les tapis moyens qui ont peur, contre des blindes courtes qui ne jouent que tapis ou rien avec des mains fortes.' },
          { c: 'rouge', k: 'Vole moins', t: 'Stations, 3-betteurs, image de voleur', p: 'Une calling station en grosse blinde paie tout : ouvre pour la valeur et mise gros après le flop. Contre un joueur qui 3-bet très souvent, ou après plusieurs ouvertures de suite, resserre.' }] }],
        warn: 'Continuer à voler une calling station qui paie toutes ses grosses blindes : tu joues des pots hors de tes mains, contre un joueur qui ne se couche jamais.' }
    ],
    mistake: 'Voler avec n’importe quelles deux cartes depuis le hijack, ou continuer à voler une calling station qui paie toutes ses grosses blindes.',
    retain: ['Vol rentable dès que tout le monde se couche plus de 44 % du temps (ouverture 2 BB, ante de grosse blinde).', 'Range de vol = range du club : HJ 28 %, CO 35 %, bouton et SB 43 %.', 'Petite blinde : 3 BB, ou compléter (chapitre « bataille des blindes ») ; souvent check au flop hors de position.', 'Face au re-steal : la couleur de la case décide (rouge, vert, bleu).', 'SB face au 3-bet de la BB : 4-bet QQ+, AK, A5s-A4s ; paie les paires et les assorties ; couche les dépareillées faibles.', 'Vole plus contre les serrés et à la bulle, moins contre les stations et les 3-betteurs.'],
    quiz: [
      { q: 'Avec une ouverture à 2 BB et une ante de grosse blinde, le vol est rentable dès que tout le monde se couche environ…', o: ['25 % du temps', '44 % du temps', '60 % du temps', '80 % du temps'], a: 1, why: '2 ÷ (2 + 2,5) = 44 %.' },
      { q: 'Combien y a-t-il au milieu avant ton ouverture, avec l’ante de grosse blinde ?', o: ['1,5 BB', '2 BB', '2,5 BB', '3 BB'], a: 2, why: '0,5 + 1 + 1 d’ante = 2,5 BB.' },
      { q: 'Range du club à 40 BB : quelle part de mains ouvres-tu au cut-off ?', o: ['22 %', '28 %', '35 %', '43 %'], a: 2, why: 'La ligne magenta : 35,1 %.' },
      { q: 'Depuis la petite blinde, ouverture à 3 BB : ton vol est rentable si la grosse blinde se couche…', o: ['une fois sur quatre', 'une fois sur deux', 'deux fois sur trois', 'toujours'], a: 1, why: 'Tu risques 2,5 BB de plus pour gagner 2,5 BB.' },
      { q: 'Contre une calling station en grosse blinde, tu…', o: ['voles encore plus', 'voles moins et mises gros pour la valeur', 'limpes', 'ouvres tapis'], a: 1, why: 'Elle ne se couche pas : le vol ne marche pas, la valeur oui.' },
      { q: 'Tu ouvres en petite blinde, la grosse blinde te 3-bet à 9 BB. Tu as KJs (100 BB, TAG). Que fais-tu ?', o: ['Je me couche', 'Je paie', 'Je fais tapis', 'Je 4-bet'], a: 1, why: 'Assortie, qui joue bien après le flop : on paie.' },
      { q: 'Même situation avec K9o. Que fais-tu ?', o: ['Je paie', 'Je me couche', 'Je 4-bet', 'Je fais tapis'], a: 1, why: 'Dépareillée et dominée, hors de position.' },
      { q: 'Pourquoi 4-bet A5s plutôt que la payer, face au 3-bet de la grosse blinde ?', o: ['Parce qu’elle est trop forte pour payer', 'Parce que l’as bloque ses grosses mains et qu’on se couche sans regret si elle fait tapis', 'Pour montrer de la force', 'Au hasard'], a: 1, why: 'Bluff à bloqueur : moins de grosses mains en face, et une main qui joue mal hors de position.' },
      { q: 'Pourquoi voler moins large au hijack qu’au bouton ?', o: ['Les cartes sont moins bonnes', 'Parce qu’il reste plus de joueurs pour te relancer', 'Les blindes sont plus petites', 'Ce n’est pas permis'], a: 1, why: 'Quatre joueurs derrière toi au lieu de deux.' },
      { q: 'Au bouton, tu as ouvert 76s (case bleue) et la grosse blinde te sur-relance. Tu…', o: ['paies', 'te couches', '4-bet', 'fais tapis'], a: 1, why: 'Case bleue : tu as ouvert pour prendre les blindes, pas pour jouer un gros pot.' }
    ]
  };

  L[6].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, voler les blindes. On en parle souvent au club, mais je ne sais pas si je le fais bien.'],
    ['Y', 'Salut ! Le vol, c’est simple : tout le monde se couche jusqu’à toi, en fin de table, et tu ouvres pour ramasser les blindes et l’ante. Pas pour jouer un gros coup.'],
    ['J', 'Et c’est rentable ?'],
    ['Y', 'Fais le compte. Avec l’ante de grosse blinde, il y a déjà deux blindes et demie au milieu. Tu ouvres à deux. Tu risques deux pour en gagner deux et demie.'],
    ['J', 'Donc il faut qu’ils se couchent souvent.'],
    ['Y', 'Plus de quarante-quatre pour cent du temps. Et c’est un minimum, parce que quand on te paie, tu gagnes encore une partie des coups après le flop.'],
    ['J', 'Et en vrai, ils se couchent combien ?'],
    ['Y', 'Contre des joueurs réguliers, environ une fois sur deux derrière le cut-off. Deux fois sur trois derrière la petite blinde. Et contre des joueurs serrés, jusqu’à sept fois sur dix.'],
    ['J', 'Combien de mains j’ouvre ?'],
    ['Y', 'Avec la range du club, à quarante blindes : hijack vingt-huit pour cent, cut-off trente-cinq, bouton et petite blinde quarante-trois.'],
    ['J', 'Et depuis la petite blinde, c’est spécial ?'],
    ['Y', 'Oui. Il ne reste que la grosse blinde. Tu ouvres à trois blindes : il faut qu’elle se couche une fois sur deux. Mais tu joueras hors de position. Alors après le flop, le solveur checke plus d’une fois sur deux, même sur un flop roi sec.'],
    ['J', 'Et le hijack ?'],
    ['Y', 'Encore du vol, mais plus prudent. Il reste quatre joueurs. On vole avec des mains qui jouent bien si on te paie : as assortis, connecteurs assortis, figures.'],
    ['J', 'Et si la grosse blinde me relance ?'],
    ['Y', 'Prépare ta réponse avant d’ouvrir. Le plan de jeu de Ma range te le dit main par main. À quarante blindes, un quatre-bet, c’est ton tapis : tu continues avec tes mains fortes, tu jettes le reste sans regret.'],
    ['J', 'Et si j’ouvre de la petite blinde, et que la grosse blinde me sur-relance ?'],
    ['Y', 'C’est un cas à part. Elle sait que tu ouvres large de la petite blinde, alors elle sur-relance souvent, autour de neuf blindes. Et elle aura la position sur toi pour tout le coup.'],
    ['J', 'Je me couche, alors ?'],
    ['Y', 'Pas si vite. Sa range est large : tu continues avec plus de mains qu’au cut-off face au bouton. Mais tu joues hors de position, alors tu paies les mains qui jouent bien après le flop : les paires moyennes, les as et les rois assortis, les connecteurs assortis.'],
    ['J', 'Et le quatre-bet ?'],
    ['Y', 'Avec dame-dame et plus, et as-roi. En bluff, as-cinq et as-quatre assortis : l’as bloque ses grosses mains. Roi-neuf dépareillé, par contre, tu le jettes : souvent dominé, il joue mal hors de position.'],
    ['J', 'Où je retrouve ça ?'],
    ['Y', 'Dans Ma range, Face à un trois-bet, puis J’ouvre en petite blinde, trois-bet de la grosse blinde.'],
    ['J', 'Et quand je vole plus, ou moins ?'],
    ['Y', 'Plus contre les joueurs serrés, et à la bulle contre ceux qui ont peur. Moins contre une calling station en grosse blinde : elle paie tout. Contre elle, ouvre pour la valeur et mise gros après le flop.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. À partir de quelle fréquence d’abandons le vol est rentable ?'],
    ['P', 5],
    ['J', 'Quarante-quatre pour cent.'],
    ['Y', 'Oui.'],
    ['Y', 'Deuxième question. Depuis la petite blinde, la grosse blinde doit se coucher combien de fois ?'],
    ['P', 5],
    ['J', 'Une fois sur deux.'],
    ['Y', 'Bravo. On résume. Vole en fin de table : quarante-quatre pour cent d’abandons suffisent. Cut-off et bouton sont les vraies places de vol, le hijack plus prudemment, la petite blinde avec une ouverture à trois et beaucoup de checks après le flop. Prépare ta réponse au trois-bet, y compris en petite blinde face à la grosse blinde : paie les mains qui jouent bien hors de position, quatre-bet la valeur et as-cinq, as-quatre. Et adapte-toi : plus contre les serrés, moins contre les stations. À bientôt !']
  ];

  L[24] = {
    minutes: 20,
    links: [{ href: '#cas', label: 'S’entraîner : cas concrets' }, { href: '#apf', label: 'Après le flop : que faire ?' }],
    key: ['Chaque cas vient du solveur de l’appli, à 40 BB : ce qu’il fait avec une main précise, pourquoi, avec quelle mise, et la suite.', 'Une règle revient partout : on mise quand le flop favorise sa range, on checke ou on abandonne quand il favorise celle de l’adversaire.'],
    sections: [
      { ask: 'J’ai 3-bet avec A4 assorti en grosse blinde, le bouton a payé, je rate le flop. Je fais quoi ?', h: 'Cas 1 : A4 assorti, 3-bet en grosse blinde, flop raté', p: ['Le bouton ouvre, tu 3-bet à 8 BB en grosse blinde avec A♥4♥, il paie. Pot 17,5 BB, il te reste 32 BB, tu parles en premier.', 'K♦ 8♠ 3♣ : tu mises presque toujours, surtout la moitié du pot (73 %). Ta range de 3-bet a beaucoup de AK, KK, AA ; la sienne peu de rois forts. Tu représentes la force, et ton as bloque ses as. S’il paie, tu as encore l’as. S’il fait tapis, tu te couches.', 'Q♥ T♠ 7♠ ou J♦ T♠ 3♣ : mitigé. Tu checkes un tiers du temps, et tu mises la moitié du pot environ une fois sur trois.', '9♠ 7♦ 5♣ : tu checkes 91 %, et tu te couches s’il mise (99 %). Ce flop touche sa range de paye, pas la tienne : on abandonne.'] },
      { ask: 'Et si c’est moi qui 3-bet au bouton, en position ?', h: 'Cas 2 : A4 assorti, 3-bet au bouton, flop raté', p: ['Le cut-off ouvre, tu 3-bet au bouton avec A4 assorti, il paie et checke le flop. Pot 15,5 BB.', 'K♦ 8♠ 3♣ : tu mises 88 %, surtout la moitié du pot. Q♥ T♠ 7♠ et 9♠ 7♦ 5♣ : tu checkes environ 80 %. En position, tu prends la carte gratuite : ton as peut encore gagner, et tu verras sa réaction à la turn.', 'La règle des deux cas : on bluffe quand le flop favorise celui qui a 3-bet (cartes hautes, flop sec), on renonce quand il favorise celui qui a payé (flop bas et connecté). La taille : la moitié du pot suffit, le tapis est déjà proche.'] },
      { ask: 'J’ai relancé avec AK au bouton et je rate. Je mise toujours ?', h: 'Cas 3 : AK raté en pot simple', p: ['Tu ouvres AK dépareillé au bouton, la grosse blinde paie. 40 BB, pot 5,5 BB.', 'J♣ 5♦ 2♥ (sec, une seule carte haute) : tu mises 94 %, surtout un tiers du pot. La grosse blinde rate très souvent ce genre de flop, et AK a six outs pour une top paire.', 'K♦ 8♠ 3♣, où tu as touché la top paire : tu mises aussi, 75 %, plutôt petit.', '9♠ 7♦ 5♣ (bas et connecté) : tu checkes 52 %. Quand tu mises, toutes les tailles servent. La grosse blinde a beaucoup de paires et de tirages ici : un petit bluff ne fait pas coucher grand monde.'] },
      { ask: 'J’ai touché la top paire en grosse blinde, il mise. Je relance ou je paie ?', h: 'Cas 4 : top paire en grosse blinde', p: ['Tu défends ta grosse blinde avec K♠T♦ contre le bouton. Flop K♦ 8♠ 3♣, tu checkes, il mise.', 'Face à un tiers du pot : tu relances 62 %, tu paies 38 %. Une petite mise laisse trop de mains continuer : tu fais payer ses paires et ses as tout de suite. Avec K9 assorti, c’est presque pareil (relance 56 %).', 'Face à trois quarts du pot : tu paies 91 %. Sa grosse mise représente plus de mains fortes, et ta top paire au kicker moyen préfère contrôler la taille du pot.'] },
      { ask: 'J’ai une paire moyenne et il mise deux fois. Je tiens jusqu’où ?', h: 'Cas 5 : paire moyenne face à deux mises', p: ['Flop K♦ 8♠ 3♣ : tu paies un tiers du pot en grosse blinde avec une paire de 8 ou une paire sous le roi. Turn 2♦, il mise maintenant la taille du pot.', 'Le solveur paie 58 % avec les paires moyennes, se couche 32 %. Avec les petites paires, il se couche 67 %. Face à une grosse mise à la turn, la paire moyenne devient une décision serrée, et la petite paire se couche.', 'Au club, les deuxièmes grosses mises sont rarement des bluffs : penche du côté de l’abandon avec les petites paires.'] },
      { ask: 'J’ai un tirage couleur en pot 3-bet. Je mise ?', h: 'Cas 6 : tirage couleur en pot 3-bet', p: ['Tu as 3-bet au bouton, le cut-off a payé et checke. Flop K♥ 7♠ 2♥ avec un tirage couleur à cœur.', 'Le solveur mise 86 % de ses tirages couleur, surtout la moitié du pot. En pot 3-bet, le tapis est proche : une mise maintenant prépare le tapis à la turn, et tu as deux façons de gagner, il se couche ou ta couleur rentre.', 'En grosse blinde, après avoir 3-bet le bouton, même flop : tu mises aussi presque toujours, et part parfois directement à tapis.'] },
      { ask: 'Quand faire un check-raise en grosse blinde ?', h: 'Cas 7 : le check-raise en grosse blinde', p: ['Tu défends ta grosse blinde contre le bouton. Flop 8♥ 7♥ 4♦, tu checkes, il mise un tiers du pot.', 'Avec un tirage couleur, le solveur relance 82 % du temps, dont 27 % directement à tapis. Avec un brelan, il relance toujours. Ses paires moyennes et petites paient presque toujours, ses mains sans rien se couchent 59 %.', 'Sur un flop bas et connecté, la grosse blinde a plus de grosses mains que le bouton : c’est le meilleur moment pour relancer, avec la valeur et les gros tirages.'] },
      { ask: 'J’ai une overpaire sur un flop bas. Je mise combien ?', h: 'Cas 8 : overpaire sur un flop bas', p: ['Tu as ouvert Q♠Q♣ au bouton, la grosse blinde paie. Flop 8♥ 7♥ 4♦, elle checke.', 'Le solveur mise gros 82 % du temps : 1,25 fois le pot (57 %) ou trois quarts du pot (25 %). Ce flop donne beaucoup de tirages et de paires à la grosse blinde : une grosse mise les fait payer cher, et prépare le tapis en deux rues.', 'Sur un flop sec avec une carte haute, la même overpaire mise plutôt petit : il y a peu de tirages à faire payer.'] },
      { ask: 'J’ai volé depuis la petite blinde et la grosse blinde paie. Je mise au flop ?', h: 'Cas 9 : après un vol de la petite blinde', p: ['Tu ouvres à 3 BB en petite blinde, la grosse blinde paie. Flop K♦ 8♠ 3♣, tu parles en premier.', 'Le solveur checke 54 %, même sur ce flop sec. Quand il mise, c’est surtout un tiers du pot. Sa top paire checke presque une fois sur deux : hors de position, il garde des mains fortes dans ses checks pour ne pas être lisible.', 'Si tu mises un tiers du pot, la grosse blinde se couche 28 %, paie 54 % et relance 18 %. Hors de position, n’espère pas gagner tous les pots au flop : choisis tes mises.'] }
    ],
    mistake: 'Jouer sa main sans regarder à qui le flop profite : bluffer un flop bas et connecté contre la grosse blinde, ou checker un flop roi sec qu’on devait prendre.',
    retain: ['3-bet raté : mise sur les flops hauts et secs, abandonne sur les flops bas et connectés.', 'AK raté : mise petit sur flop sec, checke souvent sur flop bas.', 'Top paire en grosse blinde : relance une petite mise, paie une grosse.', 'Paire moyenne face à deux grosses mises : décision serrée ; petite paire : couche.', 'Overpaire sur flop bas : mise gros. Check-raise : tirages forts et brelans sur flops bas.'],
    quiz: [
      { q: 'Tu as 3-bet A4s en grosse blinde, le bouton a payé. Flop 9♠ 7♦ 5♣. Le plus souvent :', o: ['tu mises la moitié du pot', 'tu checkes et tu te couches s’il mise', 'tu fais tapis', 'tu mises le pot'], a: 1, why: 'Check 91 %, couche 99 % face à une mise : le flop favorise sa range.' },
      { q: 'Même 3-bet, flop K♦ 8♠ 3♣ :', o: ['tu checkes', 'tu mises, surtout la moitié du pot', 'tu fais tapis', 'tu te couches'], a: 1, why: 'Tu mises presque toujours : ta range a beaucoup plus de rois forts que la sienne.' },
      { q: 'AK au bouton, flop J♣ 5♦ 2♥ :', o: ['check', 'mise un tiers du pot', 'surmise', 'tapis'], a: 1, why: 'Mise 94 %, surtout un tiers du pot : flop sec que la grosse blinde rate souvent.' },
      { q: 'K♠T♦ en grosse blinde sur K♦ 8♠ 3♣, le bouton mise un tiers du pot :', o: ['tu te couches', 'tu relances le plus souvent', 'tu paies toujours', 'tu fais tapis à chaque fois'], a: 1, why: 'Relance 62 % : tu fais payer ses paires et ses as.' },
      { q: 'Même main, mais il mise trois quarts du pot :', o: ['tu relances', 'tu paies', 'tu te couches', 'tu fais tapis'], a: 1, why: 'Paye 91 % : face à une grosse mise, on contrôle la taille du pot.' },
      { q: 'Q♠Q♣ au bouton, flop 8♥ 7♥ 4♦, la grosse blinde checke :', o: ['check', 'un tiers du pot', '1,25 fois le pot', 'tapis'], a: 2, why: 'Mise gros 82 %, dont 57 % de surmise : beaucoup de tirages à faire payer.' },
      { q: 'Tu as volé de la petite blinde, la grosse blinde paie, flop K♦ 8♠ 3♣ :', o: ['tu mises toujours', 'tu checkes plus d’une fois sur deux', 'tu fais tapis', 'tu te couches'], a: 1, why: 'Hors de position, le solveur checke 54 % même sur ce flop.' },
      { q: 'La règle qui revient dans tous les cas concrets ?', o: ['Toujours miser', 'Miser quand le flop favorise ta range, checker ou abandonner quand il favorise la sienne', 'Toujours checker', 'Toujours payer'], a: 1, why: 'C’est le fil rouge du chapitre.' }
    ]
  };

  L[24].podcast = [
   [
    "J",
    "Salut Yo ! Aujourd’hui, des cas concrets après le flop. Avec de vraies mains."
   ],
   [
    "Y",
    "Salut ! Oui, tout vient du solveur de l’appli, à quarante blindes. Premier cas : tu es en grosse blinde, le bouton ouvre, tu trois-bet avec as-quatre assorti. Il paie."
   ],
   [
    "J",
    "Et je rate le flop."
   ],
   [
    "Y",
    "Ça dépend du flop. Roi, huit, trois : tu mises presque toujours, la moitié du pot. Tu représentes les as-roi, les rois, les as. Lui a peu de rois forts."
   ],
   [
    "J",
    "Et s’il fait tapis ?"
   ],
   [
    "Y",
    "Tu te couches. Mais il se couche très souvent avant. Maintenant, flop neuf, sept, cinq."
   ],
   [
    "J",
    "Là je continue ?"
   ],
   [
    "Y",
    "Non. Tu checkes neuf fois sur dix, et tu te couches s’il mise. Ce flop touche sa range à lui, pas la tienne. On abandonne, c’est normal."
   ],
   [
    "J",
    "Et si c’est moi qui trois-bet au bouton ?"
   ],
   [
    "Y",
    "En position, sur les flops qui ne t’aident pas, tu checkes souvent. Tu prends la carte gratuite. Sur roi, huit, trois, tu mises presque toujours."
   ],
   [
    "J",
    "Et as-roi qui rate en pot simple ?"
   ],
   [
    "Y",
    "Sur valet, cinq, deux, tu mises presque toujours, un tiers du pot. Sur neuf, sept, cinq, tu checkes plus d’une fois sur deux."
   ],
   [
    "J",
    "Et quand j’ai la top paire en grosse blinde ?"
   ],
   [
    "Y",
    "Roi-dix sur roi, huit, trois, le bouton mise un tiers du pot : tu relances près de deux fois sur trois. Tu fais payer ses paires tout de suite. S’il mise trois quarts du pot, tu paies, simplement."
   ],
   [
    "J",
    "Et une paire moyenne face à deux mises ?"
   ],
   [
    "Y",
    "À la turn, face à une mise du pot, c’est serré : le solveur paie un peu plus d’une fois sur deux. Une petite paire se couche sept fois sur dix."
   ],
   [
    "J",
    "Et l’overpaire sur un flop bas ?"
   ],
   [
    "Y",
    "Dame-dame sur huit, sept, quatre avec deux cœurs : grosse mise, quatre fois sur cinq, et plus gros que le pot plus d’une fois sur deux. Il y a plein de tirages à faire payer."
   ],
   [
    "J",
    "Et le check-raise ?"
   ],
   [
    "Y",
    "En grosse blinde, sur ce même flop bas, avec un tirage couleur : tu relances plus de huit fois sur dix. C’est le flop qui t’aide."
   ],
   [
    "J",
    "Donc toujours la même idée."
   ],
   [
    "Y",
    "Toujours. Regarde à qui le flop profite. S’il profite à ta range, mise. S’il profite à la sienne, checke ou abandonne."
   ],
   [
    "J",
    "Avant le quiz, Yo : qu’est-ce que je retiens de tous ces cas pour le club ?"
   ],
   [
    "Y",
    "Trois idées. Un : on bluffe quand le flop favorise celui qui a relancé avant, cartes hautes et flop sec. On renonce quand il favorise celui qui a payé, flop bas et connecté."
   ],
   [
    "J",
    "Deux ?"
   ],
   [
    "Y",
    "Avec une overpaire sur un flop bas et connecté, on mise gros. Au club, deux tiers à trois quarts du pot. Les tirages et les paires de l’adversaire paient cher pendant qu’ils sont derrière."
   ],
   [
    "J",
    "Et trois ?"
   ],
   [
    "Y",
    "Face à une deuxième grosse mise à la turn, la petite paire se couche. Le solveur la jette deux fois sur trois, et au club, les deuxièmes grosses mises sont rarement des bluffs."
   ],
   [
    "J",
    "Et le check-raise avec un tirage, au club ?"
   ],
   [
    "Y",
    "C’est un des meilleurs coups en grosse blinde sur un flop bas et connecté. Repère du club : trois à quatre fois la mise sur un tableau à tirages. Si on te paie, tu as encore beaucoup d’outs."
   ],
   [
    "J",
    "Et pour m’entraîner sur ces cas ?"
   ],
   [
    "Y",
    "L’exercice « Cas concrets » reprend ces situations, et « Quelle taille au flop » travaille les tailles avec d’autres flops, tirés au hasard."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Trois-bet avec as-quatre en grosse blinde, flop neuf, sept, cinq."
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Je checke, et je me couche s’il mise."
   ],
   [
    "Y",
    "Oui."
   ],
   [
    "Y",
    "Deuxième question. Dame-dame au bouton, flop huit, sept, quatre."
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Je mise gros, plus que le pot."
   ],
   [
    "Y",
    "Bravo. Et pour t’entraîner, l’exercice cas concrets te pose ces situations une par une. À bientôt !"
   ]
  ];

  L[11] = {
    v2: true, plan: true, minutes: 17, range: { type: 'def', pos: 'SB', opener: 'BTN', bb: 100 }, links: [{ href: '#choix3b', label: 'S’entraîner : 3-bet, squeeze ou pas ?' }, { href: '#apf', label: 'Après le flop : pots 3-bet' }],
    key: ['Un 3-bet <b>linéaire</b> prend tes meilleures mains dans l’ordre ; un 3-bet <b>polarisé</b> prend les très fortes et des bluffs choisis, et paie les mains du milieu.', 'Le <b>3-bet light</b> (léger) vise les ouvreurs larges qui se couchent trop : depuis le bouton ou les blindes, avec des mains à bloqueurs qui jouent bien si on te paie.'],
    sections: [
      { ask: 'Linéaire, polarisé : c’est quoi la différence ?', h: 'Deux façons de construire un 3-bet',
        lead: 'Linéaire : le haut de l’échelle. Polarisé : les deux bouts de l’échelle, le milieu reste en bas.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Linéaire', t: 'Les meilleures mains, dans l’ordre', p: 'Par exemple 88+, ATs+, KJs+, AJo+, KQo. Pas de bluff : tu relances parce que ta main est meilleure que celles qui vont payer.' },
          { c: 'orange', k: 'Polarisé', t: 'Les très fortes + des bluffs', p: 'D’un côté QQ+, AK (parfois JJ, AQs) ; de l’autre A5s à A2s, K9s, T9s. Le milieu (petites paires, QJs, ATo) paie ou se couche.' }] }] },
      { ask: 'Quand jouer linéaire ?', h: 'Linéaire : quand tu ne peux pas payer, ou qu’on te paie trop',
        lead: 'Deux situations : la petite blinde, et le joueur qui paie tous tes 3-bets.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Petite blinde face au bouton', t: '3-bet ou se coucher', p: 'Payer te laisse hors de position avec la grosse blinde derrière, qui peut squeezer. Le profil TAG sur-relance 11 % des mains et paie à peine 1 % (66 à 44). Range presque linéaire : AA à 77, AKs à ATs, KQs à K9s, QJs, AKo, AQo, puis les autres as assortis.' },
          { c: 'rouge', k: 'Contre un récréatif qui paie tout', t: 'Plus de valeur, plus de bluff', p: 'Inutile de bluffer, il ne se couche pas. Mais AJo, KQo, ATs, 99 gagnent de la valeur contre ses mains plus faibles.' }] }] },
      { ask: 'Et quand polariser ?', h: 'Polarisé : en position, ou depuis la grosse blinde',
        lead: 'Quand tu peux payer confortablement, tu gardes le milieu pour payer et tu ne relances que les deux bouts.',
        fig: [{ t: 'bars', title: 'Au bouton face au cut-off (TAG)', max: 15, rows: [{ l: '3-bet', s: '88+, ATs+, KJs+, AJo+, KQo + bluffs', v: 12, c: 'rouge' }, { l: 'Payer', s: '77 à 22, QJs, KTs, QTs, J9s, ATo, KJo', v: 7, c: 'vert' }] }],
        p: ['En grosse blinde face au bouton, tu as la meilleure cote du tableau : tu paies beaucoup (40 % des mains en TAG) et tu 3-bet 11 %, avec les bluffs A5s à A2s.', 'Contre un joueur serré (nit), polarise fort : il ne continue qu’avec ses meilleures mains. Ta valeur se resserre (QQ+, AK) et tes bluffs fonctionnent, car il lâche les trois quarts de ses ouvertures.'] },
      { ask: 'Le 3-bet light, c’est rentable ?', h: 'Le calcul du 3-bet light',
        lead: 'Ton bluff gagne si l’ouvreur se couche plus souvent que ce que ta relance risque, rapporté au pot.',
        p: ['<b>Le calcul, pas à pas.</b> Ouverture à 2 BB, plus la petite blinde (0,5), la grosse blinde (1) et l’ante (1) : il y a 4,5 BB au milieu. Au bouton, tu relances à 6,5 BB. Tu risques 6,5 pour gagner 4,5 : ton bluff est rentable si l’ouvreur se couche plus de 6,5 ÷ (6,5 + 4,5) = <b>59 %</b> du temps. Depuis la petite blinde à 8 BB (tu as déjà mis 0,5) : <b>62 %</b>.'],
        fig: [{ t: 'bars', title: 'Ouvertures abandonnées face au 3-bet', max: 100, rows: [{ l: 'Seuil du bouton', v: 59, c: 'rouge' }, { l: 'TAG au hijack', v: 63, c: 'vert' }, { l: 'TAG au cut-off', v: 72, c: 'vert' }, { l: 'TAG au bouton', v: 78, c: 'vert' }, { l: 'Récréatif du club', s: 'souvent', v: 45, c: 'gris' }], cap: 'Contre un TAG ou un nit, le 3-bet light rapporte avant même le flop. Contre un récréatif qui paie, ton bluff perd : reviens au linéaire.' }] },
      { ask: 'D’où et contre qui ?', h: 'Les bonnes places pour le 3-bet light',
        lead: 'Contre les ouvertures les plus larges, et jamais contre celui qui paie tout.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Bouton', t: 'contre cut-off ou hijack', p: 'Tu joues en position, il ne reste que les blindes.' },
          { c: 'vert', k: 'Petite blinde', t: 'contre bouton ou cut-off', p: 'L’ouvreur vole large, et tu ne peux pas payer de toute façon.' },
          { c: 'vert', k: 'Grosse blinde', t: 'contre bouton ou petite blinde', p: 'Les ouvertures les plus larges du tableau.' },
          { c: 'rouge', k: 'À éviter', t: 'contre le premier à parler', p: 'Sa range est forte, il continue près d’une fois sur deux. Contre UTG à MP, 3-bet réservé à QQ+ et AK.' }] }],
        p: ['Le bon client : celui qui ouvre souvent en fin de table et qui se couche quand on le relance. Note-le dans Analyser › Adversaires du club.'] },
      { ask: 'Avec quelles mains ?', h: 'Choisir ses mains de 3-bet light',
        lead: 'Des mains trop faibles pour payer, mais avec deux qualités : un bloqueur, et de la jouabilité.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Bloqueurs', t: 'A5s à A2s, A9s à A6s, K9s à K6s', p: 'Un as dans ta main retire des AA, AK et AQ de sa range ; un roi retire des KK et AK.' },
          { c: 'vert', k: 'Jouabilité', t: 'T9s, 98s, J9s', p: 'Assorties et connectées : payées, elles touchent des couleurs et des quintes.' },
          { c: 'rouge', k: 'À éviter', t: 'K7o, Q8o, J9o', p: 'Dépareillées sans bloqueur : payées, elles ne valent rien. Et garde tes petites paires pour payer en position.' }] }] },
      { ask: 'Quelle taille ?', h: 'La même taille pour la valeur et le bluff',
        lead: 'Si ta taille change avec ta main, elle trahit ta main.',
        p: ['En position, 3 fois l’ouverture (6 à 6,5 BB face à 2 BB). Hors de position, 4 fois (8 à 9 BB). Ajoute 1 BB par joueur qui a payé avant toi.', 'À 40 BB, un 3-bet à 6,5 BB engage déjà 16 % de ton tapis : avec une main light, tu te couches sans regret si on te fait tapis. Entre 20 et 30 BB, le 3-bet light devient un tapis direct (le resteal des chapitres 35 et 36).'],
        warn: 'Sur-relancer AA à 9 BB et A4s à 6 BB : au bout de quelques coups, tout le monde sait lire ta taille.' },
      { ask: 'Et si on me paie ?', h: 'Après le flop, avec un 3-bet light payé',
        lead: 'Tu as l’initiative et la range la plus forte sur les flops hauts : mise une fois, puis abandonne si ça ne passe pas.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Flop haut', t: 'A♠ 7♦ 2♣ ou K♦ 8♠ 3♣', p: 'Le solveur, en grosse blinde après un 3-bet payé par le bouton, mise presque toujours : un tiers du pot sur A-7-2 (78 %), la moitié sur K-8-3 (73 %).' },
          { c: 'orange', k: 'Flop bas et connecté', t: '8♥ 7♥ 4♦', p: 'C’est le bouton qui a touché : le solveur checke 82 % du temps.' }] }],
        warn: '3-bet light avec K7o « pour voir », puis payer son 4-bet parce que « j’ai déjà mis 8 BB ».' }
    ],
    mistake: '3-bet light contre un joueur qui ne se couche jamais, ou avec K7o « pour voir », puis payer son 4-bet parce que « j’ai déjà mis 8 BB ».',
    retain: ['Linéaire = le haut de tes mains dans l’ordre ; polarisé = les très fortes + des bluffs, le milieu paie.', 'Linéaire depuis la petite blinde et contre ceux qui paient trop ; polarisé en position et en grosse blinde.', 'Le 3-bet light du bouton gagne si l’ouvreur se couche plus de 59 % du temps.', 'Mains light : as assortis, rois assortis, connecteurs assortis ; jamais les dépareillées sans bloqueur.', 'Même taille pour la valeur et le bluff : 3 fois en position, 4 fois hors de position.'],
    quiz: [
      { q: 'Une range de 3-bet « linéaire », c’est…', o: ['des bluffs uniquement', 'tes meilleures mains dans l’ordre, sans bluff', 'les deux bouts de l’échelle', 'les petites paires'], a: 1, why: 'Le haut de l’échelle.' },
      { q: 'Depuis la petite blinde face au bouton, le profil TAG…', o: ['paie beaucoup', 'joue presque toujours 3-bet ou couche', 'limpe', 'fait tapis'], a: 1, why: 'Payer hors de position avec la grosse blinde derrière est mauvais.' },
      { q: 'Ouverture à 2 BB, tu 3-bet light à 6,5 BB du bouton. Il faut que l’ouvreur se couche plus de…', o: ['44 %', '59 %', '75 %', '90 %'], a: 1, why: '6,5 ÷ (6,5 + 4,5) = 59 %.' },
      { q: 'Quelle main est un bon 3-bet light au bouton contre un cut-off voleur ?', o: ['K7o', 'A4s', '22', 'Q8o'], a: 1, why: 'Bloqueur d’as et jouable si payée.' },
      { q: 'Contre un récréatif qui paie tous ses 3-bets, tu…', o: ['bluffes plus', 'retires les bluffs et élargis ta valeur', 'arrêtes de 3-bet', 'limpes'], a: 1, why: 'Il ne se couche pas, mais il paie avec moins bien.' },
      { q: 'Tu 3-bet AA à 9 BB et A4s à 6 BB. Le problème ?', o: ['Aucun', 'Ta taille trahit ta main', 'C’est trop gros', 'C’est trop petit'], a: 1, why: 'Même taille pour la valeur et le bluff.' },
      { q: 'Dans une range de 3-bet polarisée, que font les petites paires ?', o: ['Elles 3-bet', 'Elles paient ou se couchent', 'Elles font tapis', 'Elles limpent'], a: 1, why: 'Le milieu de l’échelle paie.' },
      { q: 'Contre une ouverture d’UTG, le 3-bet light est…', o: ['idéal', 'presque à éviter : sa range est forte', 'obligatoire', 'interdit'], a: 1, why: 'Il continue près d’une fois sur deux.' },
      { q: 'Flop 8♥ 7♥ 4♦ après ton 3-bet light payé par le bouton. Le solveur…', o: ['mise toujours', 'checke le plus souvent', 'fait tapis', 'se couche'], a: 1, why: 'Ce flop touche la range du bouton : le solveur checke 82 % du temps.' }
    ]
  };

  L[14] = {
    v2: true, plan: true, minutes: 17, range: { type: 'squeeze', pos: 'BB', opener: 'CO', caller: 'BTN', bb: 100 }, links: [{ href: '#ranges', label: 'Ma range › Squeeze (selon ta position)' }, { href: '#situations', label: 'Exercices : Squeezer' }, { href: '#choix3b', label: 'S’entraîner : 3-bet, squeeze ou pas ?' }],
    key: ['Le squeeze, c’est sur-relancer après une ouverture <b>et</b> au moins un call. L’argent mort et la range limitée du payeur le rendent très rentable.', 'On squeeze surtout depuis les blindes et le bouton, contre un ouvreur large et un payeur qui se couche. À 20-30 BB, le squeeze devient un tapis.'],
    sections: [
      { ask: 'Pourquoi le squeeze marche si bien ?', h: 'Trois raisons pour lesquelles le squeeze marche',
        lead: 'Plus d’argent au milieu, un payeur plafonné, un ouvreur coincé.',
        fig: [{ t: 'bars', title: 'L’argent au milieu avant ta sur-relance', unit: ' BB', max: 7, rows: [{ l: '3-bet simple', s: 'une ouverture', v: 4.5, c: 'gris' }, { l: 'Squeeze', s: 'ouverture + un call', v: 6.5, c: 'or' }] },
          { t: 'cards', items: [
            { c: 'or', k: 'Raison 1', t: 'L’argent mort', p: 'Ouverture à 2 BB et un call, plus les blindes et l’ante : 6,5 BB à prendre.' },
            { c: 'or', k: 'Raison 2', t: 'Le payeur est plafonné', p: 'Avec AA, KK ou AK, il aurait relancé. Il a 77 à 22, QJs, KTs, ATo, KJo : des mains qui détestent une sur-relance.' },
            { c: 'or', k: 'Raison 3', t: 'L’ouvreur est coincé', p: 'Il parle avant le payeur, sans savoir ce que celui-ci va faire. Il ne continue qu’avec le haut de sa range.' }] }] },
      { ask: 'Combien doivent se coucher ?', h: 'Le calcul du squeeze',
        lead: 'Ton bluff de la grosse blinde gagne si tout le monde se couche plus de 61 % du temps. Avec des joueurs TAG, ils se couchent deux fois sur trois.',
        p: ['<b>Le calcul, pas à pas.</b> Le cut-off ouvre à 2 BB, le bouton paie : 6,5 BB au milieu. Depuis la grosse blinde, tu squeezes à 11 BB, soit 10 BB de plus. Tu risques 10 pour gagner 6,5 : il faut que tout le monde se couche plus de 10 ÷ (10 + 6,5) = <b>61 %</b> du temps. Depuis la petite blinde à 10 BB : 59 %.', 'En face, l’ouvreur TAG ne continue qu’avec QQ+, AK et parfois JJ ou AQs, environ une ouverture sur huit. Le payeur garde peut-être un quart de ses calls. Ensemble, ils se couchent environ deux fois sur trois : le squeeze light rapporte.'] },
      { ask: 'D’où squeezer ?', h: 'Les meilleures places',
        lead: 'Le bouton pour la position, la grosse blinde parce qu’elle ferme l’action.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Bouton', t: 'En position contre tout le monde', p: 'Le hijack ouvre, le cut-off paie : tu squeezes à 9 BB.' },
          { c: 'vert', k: 'Grosse blinde', t: 'Personne ne parle après toi', p: 'Mais hors de position : squeeze un peu plus gros, 10 à 11 BB.' },
          { c: 'orange', k: 'Petite blinde', t: 'La grosse blinde parle encore', p: 'Squeeze plus serré, avec plus de valeur.' }] }] },
      { ask: 'Et depuis les autres places ?', h: 'Squeezer selon ta place',
        lead: 'Plus il reste de joueurs derrière toi, moins tu bluffes.',
        fig: [{ t: 'cards', cols: 1, items: [
          { c: 'rouge', k: 'Milieu de table (MP à HJ)', t: 'Squeeze QQ+ et AK, pas de bluff', p: 'Paie JJ à 77, AQs, AJs, KQs.' },
          { c: 'orange', k: 'Cut-off', t: 'JJ+, AK, AQs + A5s', p: 'Un seul bluff. Paie 1010 à 55 et les belles assorties.' },
          { c: 'vert', k: 'Bouton', t: '1010+, AQs+, AK, AQo + A5s, A4s, K9s', p: 'Paie les petites paires et les connecteurs assortis, en position.' },
          { c: 'orange', k: 'Petite blinde', t: 'JJ+, AQs+, AKo, A5s', p: 'Presque jamais de call : c’est squeeze ou se coucher.' },
          { c: 'vert', k: 'Grosse blinde', t: '1010+, AQs+, AKo + A5s à A2s, K9s', p: 'Tu paies beaucoup grâce à la cote : petites paires, assorties, AQo à A10o, KQo, KJo.' }] }],
        p: ['Repères du profil TAG à 100 BB, une ouverture et un payeur devant toi. Tout est dans Ma range › Squeeze, avec ta place, celle de l’ouvreur et celle du payeur ; entraîne-toi avec l’exercice « Squeezer ».'] },
      { ask: 'Contre qui ?', h: 'Le bon ouvreur et le bon payeur',
        lead: 'Un voleur qui lâche, un payeur qui lâche : le squeeze idéal.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Ouvreur idéal', t: 'Le voleur', p: 'Il ouvre large en fin de table et se couche souvent face à une relance.' },
          { c: 'vert', k: 'Payeur idéal', t: 'Le serré-passif', p: 'Il paie avec ses petites paires et ses mains moyennes, et lâche sous la pression.' },
          { c: 'rouge', k: 'Mauvais client', t: 'La calling station', p: 'Elle paie tout : squeeze seulement pour la valeur, et 2 BB plus gros. Elle paiera quand même.' }] }] },
      { ask: 'Avec quelles mains ?', h: 'Valeur et squeeze light',
        lead: 'La valeur d’un côté, des bluffs assortis à bloqueur de l’autre. Jamais le milieu dépareillé.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Valeur (grosse blinde, 100 BB)', t: '1010+, AQs+, AKo', p: 'Contre un ouvreur très large, ajoute JJ, AJs, KQs, AQo.' },
          { c: 'orange', k: 'Squeeze light', t: 'A5s à A2s, K9s', p: 'Contre deux joueurs larges, ajoute A9s à A6s. Assorties : elles gardent de l’équité quand on te paie.' },
          { c: 'gris', k: 'Jamais', t: 'KJo, QJo, A10o', p: 'Payées par deux joueurs, elles sont souvent dominées, et tu joues hors de position.' }] }],
        warn: 'Squeezer KJo depuis la grosse blinde contre un ouvreur serré et une calling station : tu es payé par la station, dominé et hors de position.' },
      { ask: 'Quelle taille selon mon tapis ?', h: 'La taille selon ton tapis',
        lead: 'À 100 et 40 BB, la même taille ; entre 20 et 30 BB, tapis direct.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: '100 BB', t: '4 × l’ouverture + 1 BB par payeur', p: '9 BB en position ; 1 à 2 BB de plus depuis les blindes.' },
          { c: 'or', k: '40 BB', t: 'Même taille : 9 à 11 BB', p: 'Un quart de ton tapis. Avec ta valeur, tu acceptes le tapis ; avec un squeeze light, tu te couches si on te fait tapis.' },
          { c: 'cyan', k: '20 à 30 BB', t: 'Tapis', p: '11 BB engageraient la moitié de ton tapis : autant tout mettre. Range resserrée : 99+, AJs+, AQo+, KQs, quelques as assortis contre un voleur qui se couche beaucoup.' }] }],
        p: ['À 25 BB, ton tapis-bluff doit faire coucher tout le monde 79 % du temps (25 ÷ 31,5) : réserve-le aux ouvreurs larges.'] },
      { ask: 'Et quand c’est moi qui ai payé ?', h: 'Le payeur pris dans le squeeze',
        lead: 'Tu as payé l’ouverture et on squeeze derrière toi : ta range est plafonnée, tu te couches presque toujours.',
        p: ['Continue avec QQ+ et AK, éventuellement JJ et AQs en position contre un squeezer agressif.', 'La leçon : si les blindes squeezent souvent, ne paie pas avec des mains fragiles. Sur-relance ou couche-toi. C’est le piège du cold call (chapitre 15).'] },
      { ask: 'Et si on me paie le squeeze ?', h: 'Après le flop',
        lead: 'Le pot est gros et les tapis courts : avec une top paire ou mieux, tu t’engages.',
        p: ['Le pot fait 22 à 24 BB. À 40 BB, il te reste environ une fois le pot (le SPR, chapitre 31) : avec une top paire ou mieux, tu mises et tu acceptes le tapis.', 'Contre deux joueurs, bluffe moins : l’un des deux a souvent touché. Avec un squeeze light raté, une seule mise sur un flop haut, puis abandon.'] }
    ],
    mistake: 'Squeezer KJo depuis la grosse blinde contre un ouvreur serré et une calling station : tu es payé par la station, dominé et hors de position.',
    retain: ['Squeeze = sur-relance après une ouverture et un call : 6,5 BB d’argent mort.', 'Le bluff de la grosse blinde à 11 BB gagne si tout le monde se couche plus de 61 % du temps.', 'Taille : 4 fois l’ouverture + 1 BB par payeur, + 1 à 2 BB depuis les blindes ; tapis entre 20 et 30 BB.', 'Valeur 1010+, AQs+, AK ; light A5s-A2s, K9s ; jamais KJo, QJo.', 'Si tu as payé et qu’on squeeze, couche-toi sauf QQ+ et AK.'],
    quiz: [
      { q: 'Le cut-off ouvre à 2 BB, le bouton paie. Combien d’argent mort au milieu (ante de grosse blinde) ?', o: ['4,5 BB', '5,5 BB', '6,5 BB', '8 BB'], a: 2, why: '2 + 2 + 0,5 + 1 + 1 = 6,5 BB.' },
      { q: 'Pourquoi le payeur se couche-t-il souvent face au squeeze ?', o: ['Il a peur', 'Sa range est plafonnée : avec AA ou AK, il aurait relancé', 'Il joue mal', 'Le pot est trop petit'], a: 1, why: 'Il a des mains moyennes.' },
      { q: 'Ouverture à 2 BB et un call, tu es au bouton à 100 BB. Taille de squeeze ?', o: ['6 BB', '9 BB', '14 BB', 'Tapis'], a: 1, why: '4 × 2 + 1.' },
      { q: 'À 25 BB, ton squeeze se fait…', o: ['à 9 BB', 'à tapis', 'en payant', 'au minimum'], a: 1, why: 'Entre 20 et 30 BB, tapis direct.' },
      { q: 'Quelle main squeezes-tu en bluff depuis la grosse blinde ?', o: ['KJo', 'A4s', 'QJo', '72o'], a: 1, why: 'Bloqueur d’as, assortie.' },
      { q: 'UTG ouvre, UTG+1 paie, tu es au hijack avec A5s. Que fais-tu ?', o: ['Squeeze', 'Payer', 'Se coucher', 'Tapis'], a: 2, why: 'En milieu de table, pas de bluff de squeeze.' },
      { q: 'Le cut-off ouvre, le bouton paie, tu es en petite blinde avec 77. Que fais-tu ?', o: ['Tu paies', 'Tu squeezes ou tu te couches, mais tu ne paies pas', 'Tapis', 'Limper'], a: 1, why: 'En petite blinde, presque jamais de call.' },
      { q: 'Tu as payé au bouton avec 66, la grosse blinde squeeze. Tu…', o: ['paies', 'te couches', 'fais tapis', '4-bet'], a: 1, why: 'Ta range est plafonnée.' },
      { q: 'Ton bluff de squeeze à 11 BB depuis la grosse blinde (6,5 BB au milieu) doit faire coucher tout le monde plus de…', o: ['44 %', '50 %', '61 %', '79 %'], a: 2, why: '10 ÷ (10 + 6,5) = 61 %.' }
    ]
  };

  L[15] = {
    v2: true, plan: true, minutes: 14, range: { type: 'vs3bet', scen: 'ip', bb: 100 }, links: [{ href: '#apf', label: 'Après le flop : pot 4-bet à 100 BB' }],
    key: ['Le <b>cold call</b> (payer une relance sans être en blinde) marche au bouton avec des mains jouables ; ailleurs, c’est souvent un piège.', 'Face au 4-bet et au 5-bet, <b>compte la cote</b> : à 100 BB, le 5-bet est un tapis ; à 40 BB, le 4-bet l’est déjà.'],
    sections: [
      { ask: 'C’est quoi un cold call ?', h: 'Payer « à froid »',
        lead: 'Payer une ouverture alors que tu n’as encore rien mis au pot.',
        p: ['Exemple : le cut-off ouvre, tu paies au bouton. Différence avec la défense de la grosse blinde : là, tu avais déjà 1 BB (et l’ante) dedans, donc une bien meilleure cote. À froid, tu paies le prix plein.'] },
      { ask: 'Quand c’est une bonne idée ?', h: 'Le cold call au bouton',
        lead: 'Au bouton, tu joueras en position contre l’ouvreur, et il ne reste que les blindes derrière.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Petites paires', t: '77 à 22', p: 'Tu cherches le brelan.' },
          { c: 'vert', k: 'Assorties hautes', t: 'QJs, KTs, QTs, J9s', p: 'Elles font des couleurs, des quintes et des paires hautes.' },
          { c: 'or', k: 'Contre un ouvreur large', t: 'ATo, KJo', p: 'Seulement s’il ouvre beaucoup de mains plus faibles.' }] },
          { t: 'bars', title: 'Profil TAG au bouton face au cut-off', max: 15, rows: [{ l: '3-bet', v: 12, c: 'rouge' }, { l: 'Cold call', v: 7, c: 'vert' }] }],
        p: ['<b>Le calcul du brelan.</b> Une petite paire touche un brelan au flop environ une fois sur huit. Les sept autres fois, tu lâches. Pour être rentable, il faut gagner gros la fois où tu touches : il doit rester au moins <b>15 fois la mise</b> dans les tapis (le tien et le sien).'] },
      { ask: 'Et quand c’est un piège ?', h: 'Les cold calls à éviter',
        lead: 'Hors de position, dominé, ou devant des blindes qui squeezent : on sur-relance ou on se couche.',
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Petite blinde', t: '3-bet ou se coucher', p: 'Hors de position, et la grosse blinde peut squeezer. Le TAG n’y paie que 1 % des mains.' },
          { c: 'rouge', k: 'Milieu de table face à UTG', t: 'AJo, KQo dominées', p: 'Plusieurs joueurs parlent encore après toi, et sa range est forte.' },
          { c: 'rouge', k: 'Blindes agressives', t: 'Ton call les invite', p: 'Si les blindes squeezent souvent, ton call devient leur cible (chapitre 14).' },
          { c: 'rouge', k: '20 à 30 BB', t: 'Tapis ou se coucher', p: 'Payer 2 BB, c’est 10 % de ton tapis pour une main qui ne pourra pas continuer.' }] }],
        warn: 'Payer l’ouverture d’UTG avec AJo depuis le hijack : dominé, hors de position face aux blindes qui peuvent squeezer.' },
      { ask: 'On me 4-bet à 100 BB : je fais quoi ?', h: 'Face au 4-bet, à 100 BB',
        lead: 'Tes 3-bets light se couchent, ta grosse valeur fait tapis, et le milieu paie seulement en position contre un joueur large.',
        p: ['<b>La cote.</b> Tu as relancé à 7,5 BB, il 4-bet à 18 BB. Payer coûte 10,5 BB pour un pot de 28 BB : il te faut environ 27 % d’équité. Mais tu joueras un gros pot, souvent hors de position.'],
        fig: [{ t: 'cards', items: [
          { c: 'rouge', k: 'Tapis (5-bet)', t: 'QQ+ et AK', p: 'Contre un nit dont le 4-bet veut dire KK+, coucher QQ et AK n’est pas une faute.' },
          { c: 'vert', k: 'Payer en position', t: 'JJ, 1010, AQs', p: 'Parfois AKs, contre un joueur qui 4-bet large.' },
          { c: 'bleu', k: 'Se coucher', t: 'Tous tes 3-bets light', p: 'Ils ont fait leur travail : la plupart du temps, l’ouvreur s’était couché.' }] }] },
      { ask: 'Le 5-bet, c’est quoi ?', h: 'Le 5-bet',
        lead: 'À 100 BB, le 5-bet se fait à tapis : une relance à 40 BB engagerait de toute façon la moitié de ton tapis.',
        p: ['Bluff de 5-bet : A5s ou A4s, qui bloquent les as, contre un joueur qui 4-bet léger. Au club, c’est rare : la plupart des 4-bets sont des mains fortes.'] },
      { ask: 'Et à 40 BB ?', h: 'À 40 BB : face à un tapis après ton 3-bet',
        lead: 'À 40 BB, le 4-bet est un tapis : il te faut environ 39 % d’équité pour payer.',
        p: ['<b>Le calcul.</b> Tu as relancé à 8 BB, il fait tapis : tu dois payer 32 BB pour un pot final de 82,5 BB (ses 40, tes 40, plus les blindes et l’ante). 32 ÷ 82,5 = <b>39 %</b>.'],
        fig: [{ t: 'bars', title: 'Ton équité contre un tapis serré (QQ+, AK)', max: 60, rows: [{ l: 'QQ', v: 42, c: 'vert' }, { l: 'AK', v: 38, c: 'or', s: 'limite' }, { l: 'JJ', v: 36, c: 'rouge' }, { l: '1010', v: 36, c: 'rouge' }, { l: 'Seuil', v: 39, c: 'gris' }] },
          { t: 'bars', title: 'Contre un tapis plus large (1010+, AQ+, A5s)', max: 60, rows: [{ l: 'JJ', v: 48, c: 'vert' }, { l: '1010', v: 42, c: 'vert' }, { l: 'AQs', v: 39, c: 'or' }, { l: 'Seuil', v: 39, c: 'gris' }] }],
        retain: 'Avant de sur-relancer, prépare ta réponse au tapis. C’est ce que montre le Plan de jeu dans Ma range.' }
    ],
    mistake: 'Payer l’ouverture d’UTG avec AJo depuis le hijack : dominé, hors de position face aux blindes qui peuvent squeezer.',
    retain: ['Cold call surtout au bouton : petites paires, assorties hautes, ATo-KJo contre un ouvreur large.', 'Une petite paire paie pour le brelan s’il reste au moins 15 fois la mise dans les tapis.', 'Petite blinde : 3-bet ou se coucher ; entre 20 et 30 BB, pas de cold call.', 'Face au 4-bet à 100 BB : tapis QQ+ et AK, paie JJ-1010-AQs en position contre un joueur large, couche les bluffs.', 'À 40 BB, face à un tapis après ton 3-bet, il faut environ 39 % d’équité.'],
    quiz: [
      { q: 'Un cold call, c’est…', o: ['payer en grosse blinde', 'payer une relance sans avoir rien mis au pot', 'un limp', 'un 3-bet'], a: 1, why: 'Tu entres « à froid ».' },
      { q: 'La meilleure place pour cold call ?', o: ['UTG', 'La petite blinde', 'Le bouton', 'Le hijack'], a: 2, why: 'En position, avec seulement les blindes derrière.' },
      { q: 'Depuis la petite blinde, face à une ouverture du bouton, avec 98s…', o: ['tu paies', 'tu 3-bet ou tu te couches', 'tu limpes', 'tu fais tapis à 100 BB'], a: 1, why: 'Pas de call en petite blinde.' },
      { q: 'À 100 BB, ton 5-bet se fait…', o: ['au minimum', 'à 2,2 fois', 'à tapis', 'en payant'], a: 2, why: 'Une relance engagerait déjà la moitié de ton tapis.' },
      { q: 'À 40 BB, tu 3-bet à 8 BB, il fait tapis avec QQ+ et AK. Avec JJ…', o: ['tu paies', 'tu te couches : environ 36 % pour 39 % nécessaires', 'tu 5-bet', 'au hasard'], a: 1, why: 'Il manque un peu d’équité.' },
      { q: 'Pour payer une ouverture avec une petite paire (le brelan), il faut au moins…', o: ['5 fois la mise dans les tapis', '15 fois la mise dans les tapis', '50 fois', 'Rien de spécial'], a: 1, why: 'Le brelan touche une fois sur huit.' },
      { q: 'Face à un 4-bet d’un nit qui veut dire KK+, coucher QQ est…', o: ['une grosse erreur', 'acceptable', 'interdit', 'obligatoire'], a: 1, why: 'QQ est derrière sa range.' },
      { q: 'Que fais-tu de tes 3-bets light face à un 4-bet ?', o: ['Tu paies', 'Tu les couches', 'Tu fais tapis', 'Tu 5-bet petit'], a: 1, why: 'Ils ont déjà fait leur travail.' },
      { q: 'Tu as relancé à 7,5 BB, il 4-bet à 18 BB. Quelle équité pour payer ?', o: ['Environ 15 %', 'Environ 27 %', 'Environ 45 %', 'Environ 60 %'], a: 1, why: '10,5 ÷ (28 + 10,5) ≈ 27 %.' }
    ]
  };

  L[18] = {
    minutes: 14,
    links: [{ href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: 'As7d2c', path: 'x' })), label: 'Le solveur sur A♠7♦2♣' }, { href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: '8h7h4d', path: 'x' })), label: 'Le solveur sur 8♥7♥4♦' }, { href: '#apf', label: 'Après le flop : que faire ?' }],
    key: ['L’avantage de range, c’est avoir plus de bonnes mains en moyenne ; l’avantage de nuts, c’est avoir plus de mains très fortes. Le premier fait miser souvent et petit, le second fait miser gros.', 'La fréquence minimale de défense te dit combien de mains garder face à une mise : pot ÷ (pot + mise). C’est un repère, surtout à la river.'],
    sections: [
      { ask: 'L’avantage de range, c’est quoi ?', h: 'Qui a les meilleures mains en moyenne ?', p: ['Sur un flop, chaque joueur arrive avec sa range. L’avantage de range va à celui dont les mains, en moyenne, ont le plus d’équité sur ce flop.', 'Exemple : le bouton ouvre, la grosse blinde paie, flop A♠7♦2♣. Le bouton a tous les as forts (AK, AQ, AJ) ; la grosse blinde en a moins, car elle aurait souvent 3-bet AK et AQ. Le solveur fait miser le bouton 77 % du temps, presque toujours petit (un tiers du pot dans près de la moitié des cas).'] },
      { ask: 'Et l’avantage de nuts ?', h: 'Qui a les mains très fortes ?', p: ['L’avantage de nuts va à celui qui a le plus de brelans, de doubles paires et de quintes : les mains qui gagnent les gros pots.', 'Flop 8♥7♥4♦, bouton contre grosse blinde : la grosse blinde défend 87s, 74s, 65s, 44, 77… Elle a plus de doubles paires et de quintes. Le bouton checke 49 % du temps. Mais quand il mise, il mise gros : AA mise 1,25 fois le pot près d’une fois sur deux (45 %), A♥5♥ (tirage couleur) 56 %.', 'Avec une overpaire sur un flop dangereux, tu mises gros pour faire payer les tirages ; avec tes mains moyennes, tu checkes.'] },
      { ask: 'Comment ça décide ma mise ?', h: 'La règle de la taille', p: ['Avantage de range sans avantage de nuts (A72, K83 secs) : mise souvent, et petit. Tes mains moyennes gagnent encore, l’adversaire a peu de mains qui peuvent relancer.', 'Avantage de nuts (overpaires sur un flop bas, brelans) : mise moins souvent, mais gros, jusqu’à la surmise. Ta range est polarisée : très fortes ou bluffs.', 'Pas d’avantage : checke beaucoup, et mise seulement tes meilleures mains et tes meilleurs tirages.'] },
      { ask: 'Et dans les pots 3-bet ?', h: 'Le relanceur a souvent les deux avantages', p: ['Grosse blinde qui a 3-bet, bouton qui a payé : sur A♠7♦2♣, le solveur mise 99 % du temps, presque toujours un tiers du pot. Sur K♦8♠3♣, il mise toujours, surtout la moitié du pot.', 'Mais sur 8♥7♥4♦, le bouton a touché bien plus souvent avec ses connecteurs assortis : la grosse blinde checke 82 % du temps.', 'Sur 5♥4♦2♣, sa range est polarisée : elle checke 40 % et, quand elle mise, c’est très gros ou à tapis (41 % du temps). Ses overpaires veulent tout mettre avant que le tableau ne change.'] },
      { ask: 'La fréquence minimale de défense, c’est quoi ?', h: 'Combien de mains garder face à une mise ?', p: ['Si tu te couches trop souvent face à une mise, l’adversaire gagne de l’argent en bluffant avec n’importe quoi. Pour l’en empêcher, il faut garder au moins pot ÷ (pot + mise) de ta range.', 'Mise d’un tiers du pot : 75 %. La moitié : 67 %. Trois quarts : 57 %. Le pot : 50 %. Deux fois le pot : 33 %.', 'Côté bluff, c’est l’inverse : ton bluff est rentable si l’adversaire se couche plus de mise ÷ (pot + mise). Un tiers du pot : 25 % ; la moitié : 33 % ; le pot : 50 %.'] },
      { ask: 'Je dois toujours défendre autant ?', h: 'Les limites de la fréquence de défense', p: ['Au flop, non. Sur K♦8♠3♣, face à une mise d’un tiers du pot, la grosse blinde du solveur se couche 39 % du temps, alors que la règle dirait 25 %. Pourquoi ? Les mises du bouton ne sont pas des bluffs purs : ses mains ont de l’équité, et tes mains sans rien n’en ont pas.', 'À la river, la règle sert vraiment : il n’y a plus de cartes à venir, les mains sont faites ou ratées. C’est là qu’elle te protège des bluffs (chapitre 28).', 'Au club, adapte-toi : contre un récréatif passif qui bluffe peu, couche-toi plus souvent que la règle ; contre un joueur agressif qui mise tout, défends au moins jusqu’à la règle.'] }
    ],
    mistake: 'Miser gros sur A72 sec avec toute ta range (tu fais coucher les mains qui paieraient une petite mise), ou miser petit sur 874 avec une overpaire (tu offres une cote aux tirages).',
    retain: ['Avantage de range → mise souvent et petit ; avantage de nuts → mise gros, range polarisée ; aucun → checke beaucoup.', 'Défense minimale = pot ÷ (pot + mise) : 75 % face à un tiers, 67 % face à la moitié, 50 % face au pot.', 'Un bluff est rentable si l’adversaire se couche plus de mise ÷ (pot + mise).', 'Au flop, on peut se coucher plus que la règle ; à la river, elle protège des bluffs.'],
    quiz: [
      { q: 'Bouton contre grosse blinde, flop A♠7♦2♣. Qui a l’avantage de range ?', o: ['La grosse blinde', 'Le bouton, qui a plus d’as forts', 'Personne', 'Celui qui a le plus de jetons'], a: 1, why: 'La grosse blinde aurait souvent 3-bet AK et AQ.' },
      { q: 'Avec l’avantage de range sur un flop sec, tu mises…', o: ['rarement et gros', 'souvent et petit', 'jamais', 'toujours à tapis'], a: 1, why: 'Le solveur mise 77 % sur A72, surtout un tiers du pot.' },
      { q: 'Face à une mise de la moitié du pot, la défense minimale est…', o: ['33 %', '50 %', '67 %', '90 %'], a: 2, why: 'Pot ÷ (pot + mise) = 1 ÷ 1,5 = 67 %.' },
      { q: 'Ton bluff de la taille du pot est rentable si l’adversaire se couche plus de…', o: ['25 %', '33 %', '50 %', '75 %'], a: 2, why: 'Mise ÷ (pot + mise) = 1 ÷ 2.' },
      { q: 'Flop 8♥7♥4♦, tu as AA au bouton. Le solveur…', o: ['checke toujours', 'mise un tiers du pot', 'mise gros, souvent 1,25 fois le pot', 'se couche'], a: 2, why: 'Overpaire sur flop dangereux : il fait payer les tirages.' },
      { q: 'Pas d’avantage de range ni de nuts : tu…', o: ['mises souvent petit', 'checkes beaucoup et mises seulement tes meilleures mains et tirages', 'fais toujours tapis', 'surmises'], a: 1, why: 'C’est la troisième règle de la taille.' },
      { q: 'Ton bluff d’un tiers du pot est rentable si l’adversaire se couche plus de…', o: ['10 %', '25 %', '50 %', '75 %'], a: 1, why: 'Mise ÷ (pot + mise) = 1 ÷ 4 = 25 %.' },
      { q: 'Où la fréquence minimale de défense sert-elle vraiment ?', o: ['Au flop', 'À la river', 'Avant le flop', 'Nulle part'], a: 1, why: 'Plus de cartes à venir : les mains sont faites ou ratées.' }
    ]
  };

  L[26] = {
    minutes: 14,
    links: [{ href: '#cas', label: 'S’entraîner : cas concrets (mise sonde, c-bet retardé, float)' }, { href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: 'Kd8s3c', line: 'x-x', card: '2d' })), label: 'Le solveur : la mise sonde sur K♦8♠3♣' }, { href: '#apf', label: 'Après le flop : que faire ?' }],
    key: ['Le float : payer en position avec une main faible pour reprendre le pot quand l’adversaire abandonne. La mise sonde : miser la turn hors de position quand l’ouvreur n’a pas misé le flop.', 'Le c-bet retardé : checker le flop, miser la turn. La donk bet : miser en premier vers celui qui avait l’initiative ; rare au flop, plus utile à la turn.'],
    sections: [
      { ask: 'C’est quoi un float ?', h: 'Le float : payer pour voler plus tard', p: ['Tu es en position, l’adversaire fait son c-bet au flop. Tu paies avec une main faible ou moyenne, non pas pour gagner à l’abattage, mais pour miser quand il checkera la turn.', 'Exemple du solveur : le hijack ouvre, le bouton paie. Flop K♦8♠3♣, le hijack mise un tiers du pot : le bouton ne se couche que 20 % du temps, il paie 61 %. Puis, quand le hijack checke la turn, le bouton mise 53 % du temps.', 'Bonnes mains pour floater : des cartes hautes, une porte arrière de couleur ou de quinte, un tirage ventral. Tu as un peu d’équité si on te paie.', 'Quand floater : en position, contre un joueur qui mise souvent au flop et abandonne à la turn. Jamais contre une calling station (elle ne se couche pas), et rarement à plusieurs.'] },
      { ask: 'Et la mise sonde ?', h: 'La mise sonde (probe)', p: ['Le flop a été checké par tout le monde : l’ouvreur n’a pas fait son c-bet. À la turn, tu parles en premier et tu mises.', 'Pourquoi ? Son check au flop montre souvent une main moyenne ou rien : il aurait misé ses bonnes mains sur beaucoup de flops. La grosse blinde du solveur mise ainsi la turn 48 % du temps sur K♦8♠3♣, 59 % sur 8♥7♥4♦, 42 % sur A♠7♦2♣.', 'Mains : tes paires (même petites), tes tirages, et les cartes qui t’ont aidé à la turn. Taille : la moitié du pot à la taille du pot.'] },
      { ask: 'Et le c-bet retardé ?', h: 'Le c-bet retardé (delayed c-bet)', p: ['Tu as ouvert, tu as checké le flop derrière en position (sans c-bet), et l’adversaire checke encore la turn. Tu mises.', 'Le solveur le fait beaucoup : au bouton, après check-check au flop et check à la turn, il mise 65 % sur K♦8♠3♣, 75 % sur A♠7♦2♣.', 'Pourquoi ça marche : son double check montre de la faiblesse, et tes mains moyennes, que tu as protégées au flop, sont souvent devant. Tes tirages et tes cartes hautes ont aussi pris de l’équité.'] },
      { ask: 'La donk bet, c’est quoi ?', h: 'La donk bet : miser en premier vers le relanceur', p: ['Tu as payé avant le flop, tu parles en premier, et au lieu de checker vers celui qui a relancé, tu mises.', 'Au flop, les bons joueurs le font rarement : le relanceur a souvent l’avantage de range. Le solveur de l’appli ne la propose d’ailleurs pas au flop.', 'À la turn, c’est différent : après avoir payé un c-bet, la grosse blinde du solveur mise en premier à la turn environ 38 % du temps sur K♦8♠3♣, le plus souvent petit (un tiers du pot), surtout quand la carte l’aide (une petite carte qui fait des doubles paires ou complète ses tirages).', 'Au club, la donk bet et la reprise de lead se font à 50 % du pot (repères des tailles : chapitre 20).'] },
      { ask: 'Et au club, quand on me donk bet ?', h: 'Lire une donk bet au club', p: ['Un récréatif qui mise petit en premier a souvent une main moyenne qui « teste » : une paire faible ou un tirage. Relance tes mains fortes pour la valeur, paie tes mains moyennes, couche ce qui n’a rien.', 'Un joueur passif qui mise soudain gros en premier à la turn : c’est souvent une main forte, comme une double paire ou un brelan. Ralentis.'] },
      { ask: 'Et quand on me fait ces coups ?', h: 'Se défendre', p: ['Contre un joueur qui floate beaucoup : fais moins de c-bets en bluff au flop, et mise plus souvent une deuxième fois à la turn avec tes mains qui ont de l’équité.', 'Contre la mise sonde d’un joueur prudent : prends-la au sérieux. Contre celle d’un agressif : paie plus large, il sonde avec beaucoup de mains.'] }
    ],
    mistake: 'Floater une calling station, ou floater hors de position : tu paies pour rien et tu ne peux jamais lui voler le pot.',
    retain: ['Float : payer en position pour miser quand il checke la turn ; avec des cartes hautes, des portes arrière ou un ventral.', 'Mise sonde : flop checké par l’ouvreur, tu mises la turn hors de position (42 à 59 % du temps selon le flop).', 'C-bet retardé : check au flop, mise à la turn quand il checke encore (65 à 75 %).', 'Donk bet : rare au flop, utile à la turn quand la carte t’aide.'],
    quiz: [
      { q: 'Le float, c’est…', o: ['relancer le c-bet', 'payer en position pour reprendre le pot plus tard', 'checker hors de position', 'faire tapis'], a: 1, why: 'Tu paies pour miser quand il abandonnera à la turn.' },
      { q: 'Contre qui ne faut-il jamais floater ?', o: ['Un joueur qui mise souvent au flop puis abandonne', 'Une calling station', 'Un nit', 'Le bouton'], a: 1, why: 'Elle ne se couche pas : ton vol ne marche jamais.' },
      { q: 'La mise sonde se fait quand…', o: ['l’ouvreur a misé le flop', 'l’ouvreur a checké le flop, et tu mises la turn en premier', 'tu as relancé avant le flop', 'à la river seulement'], a: 1, why: 'Son check au flop montre souvent une main moyenne.' },
      { q: 'Tu as checké le flop au bouton, la grosse blinde checke la turn. Le solveur…', o: ['checke toujours', 'mise le plus souvent (c-bet retardé)', 'se couche', 'fait tapis'], a: 1, why: 'Il mise 65 à 75 % du temps selon le flop.' },
      { q: 'Un récréatif mise petit en premier au flop. Le plus souvent, il a…', o: ['les nuts', 'une main moyenne qui teste', 'rien du tout', 'un brelan'], a: 1, why: 'Relance tes mains fortes, paie tes mains moyennes.' },
      { q: 'Bonne main pour floater ?', o: ['Rien du tout, sans tirage', 'Des cartes hautes avec une porte arrière ou un tirage ventral', 'AA', '72o'], a: 1, why: 'Tu gardes un peu d’équité si on te paie.' },
      { q: 'Taille d’une mise sonde à la turn ?', o: ['Un dixième du pot', 'La moitié du pot à la taille du pot', 'Toujours tapis', 'Le minimum'], a: 1, why: 'Repère du chapitre.' },
      { q: 'Un joueur passif mise soudain gros en premier à la turn. C’est souvent…', o: ['un bluff', 'une main forte (double paire, brelan)', 'un tirage raté', 'une erreur'], a: 1, why: 'Ralentis.' }
    ]
  };

  L[22] = {
    minutes: 12,
    links: [{ href: '#cas', label: 'S’entraîner : cas concrets (check-raise)' }, { href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: 'KsKd5c', path: 'x' })), label: 'Le solveur : 55 sur K♠K♦5♣' }, { href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: '8h7h4d', path: 'x-b33' })), label: 'Le solveur : le check-raise sur 8♥7♥4♦' }],
    key: ['Le slowplay (jouer lentement une très grosse main) se fait sur les tableaux secs où l’adversaire n’a rien à payer ; sur les tableaux humides, on mise.', 'Le check-raise se joue avec les mains très fortes et les tirages qui ont des outs ; jamais avec rien du tout.'],
    sections: [
      { ask: 'C’est quoi le slowplay ?', h: 'Jouer lentement une grosse main', p: ['Tu as une main très forte et tu checkes ou tu paies au lieu de miser, pour laisser l’adversaire bluffer ou toucher une deuxième meilleure main.', 'L’exemple parfait : tu as 5♥5♦ au bouton sur K♠K♦5♣ (full). Le solveur checke 90 % du temps. Le tableau est sec, tu as presque tout bloqué, l’adversaire n’a quasiment rien qui puisse payer une mise. Lui donner une carte ne coûte presque rien.'] },
      { ask: 'Quand ne pas slowplay ?', h: 'Les tableaux humides et les stations', p: ['Sur 8♥7♥4♦, ton brelan de huit mise à chaque fois au bouton : chaque carte de cœur ou de quinte peut te battre, et les tirages paient.', 'Sur K♦8♠3♣, les brelans misent aussi presque toujours (88 : 78 %, 33 : 97 %). La grosse blinde a des rois et des huit qui paieront.', 'Contre une calling station : jamais de slowplay. Elle paie de toute façon, mise et fais-la payer.', 'À plusieurs joueurs : mise, quelqu’un a souvent touché quelque chose qui paiera.'] },
      { ask: 'Le check-raise de valeur, c’est quand ?', h: 'Le check-raise de valeur', p: ['Hors de position, tu checkes, il mise, tu relances. Avec tes brelans, tes doubles paires, parfois une top paire forte sur un tableau humide : tu grossis le pot tout de suite et tu fais payer les tirages.', 'Le solveur, en grosse blinde face à une mise d’un tiers du pot du bouton, relance environ 20 % du temps selon le flop.'] },
      { ask: 'Et le check-raise bluff ?', h: 'Le check-raise avec un tirage (semi-bluff)', p: ['Sur 8♥7♥4♦, face à une mise d’un tiers du pot, le solveur relance T♥9♥ et 6♠5♠ à 100 % : ils ont des dizaines d’outs, et l’adversaire peut se coucher tout de suite.', 'Bonnes mains : tirages couleur, tirages quinte par les deux bouts, tirages combinés. Si on te paie, tu as encore une bonne chance de toucher.', 'Jamais avec rien : Q♥J♥ sur K♦8♠3♣ se couche 96 % du temps face à une petite mise. Un check-raise sans outs, c’est jeter des jetons.'] },
      { ask: 'Quelle taille pour le check-raise ?', h: 'La taille', p: ['Face à une petite mise (un tiers du pot) : 2,2 à 2,5 fois la mise sur un tableau sec, pour garder les mains plus faibles dans le coup ; 3 à 4 fois sur un tableau humide, pour faire payer cher les tirages.', 'À 40 BB, un check-raise au flop met souvent ton tapis en jeu à la turn : avec ton tirage, sois prêt à aller à tapis.'] },
      { ask: 'Et face à un check-raise au club ?', h: 'Lire le check-raise', p: ['Un joueur passif qui check-raise a presque toujours une main très forte : couche une paire simple sans regret.', 'Un joueur agressif qui check-raise souvent mélange valeur et tirages : avec une top paire et un bon kicker, paie, et observe la turn.'] }
    ],
    mistake: 'Slowplay un brelan sur un tableau à deux cœurs connectés, et perdre contre la couleur qui tombe à la turn.',
    retain: ['Slowplay : tableau sec, tu bloques tout, l’adversaire n’a rien à payer (55 sur KK5 : check 90 %).', 'Pas de slowplay sur tableau humide, contre une station ou à plusieurs.', 'Check-raise valeur : brelans, doubles paires ; semi-bluff : tirages avec beaucoup d’outs ; jamais sans outs.', 'Taille : 2,2 à 2,5 fois la mise sur tableau sec, 3 à 4 fois sur tableau humide ; check-raise d’un passif = main très forte.'],
    quiz: [
      { q: 'Tu as 55 au bouton sur K♠K♦5♣. Le solveur…', o: ['mise gros', 'checke presque toujours', 'fait tapis', 'se couche'], a: 1, why: 'Tableau sec, l’adversaire n’a rien à payer : 90 % de check.' },
      { q: 'Brelan de huit sur 8♥7♥4♦. Tu…', o: ['slowplay', 'mises à chaque fois', 'checkes et paies', 'te couches'], a: 1, why: 'Tableau humide : le solveur mise toujours, les tirages doivent payer.' },
      { q: 'Meilleur check-raise semi-bluff sur 8♥7♥4♦ ?', o: ['Q♠J♣', 'T♥9♥', 'A♣2♦', 'K♠Q♦'], a: 1, why: 'Tirage couleur + tirage quinte : énormément d’outs.' },
      { q: 'Face à une mise d’un tiers du pot, taille de check-raise ?', o: ['Une fois la mise', '2,2 à 4 fois la mise selon le tableau', '10 fois', 'Tapis toujours'], a: 1, why: '2,2 à 2,5 fois sur tableau sec, 3 à 4 fois sur tableau humide.' },
      { q: 'Un joueur passif du club te check-raise. Avec une paire simple…', o: ['tu relances', 'tu te couches le plus souvent', 'tu paies toujours', 'tu fais tapis'], a: 1, why: 'Chez un passif, le check-raise = main très forte.' },
      { q: 'Contre une calling station, avec une très grosse main, tu…', o: ['slowplay', 'mises : elle paie de toute façon', 'checkes jusqu’à la river', 'te couches'], a: 1, why: 'Jamais de slowplay contre une station.' },
      { q: 'Q♥J♥ sur K♦8♠3♣ face à une petite mise : check-raise ?', o: ['Oui, en bluff', 'Non : sans outs, tu te couches', 'Oui, tapis', 'Tu paies toujours'], a: 1, why: 'Un check-raise sans outs, c’est jeter des jetons.' },
      { q: 'À plusieurs joueurs, avec un brelan, tu…', o: ['slowplay', 'mises', 'te couches', 'checkes toujours'], a: 1, why: 'Quelqu’un a souvent touché quelque chose qui paiera.' }
    ]
  };

  L[11].podcast = [
   [
    "J",
    "Salut Yo ! On entend tout le temps parler de trois-bet light, de trois-bet polarisé. Je m’y perds un peu."
   ],
   [
    "Y",
    "Salut ! On va remettre de l’ordre. Il y a deux façons de construire un trois-bet. La première, linéaire : tu prends tes meilleures mains, dans l’ordre, jusqu’à une limite. Pas de bluff."
   ],
   [
    "J",
    "Et la deuxième ?"
   ],
   [
    "Y",
    "Polarisée. Tu prends les deux bouts de l’échelle : les très grosses mains, et des bluffs bien choisis, comme as-cinq assortis. Les mains du milieu, comme les petites paires, ne relancent pas : elles paient."
   ],
   [
    "J",
    "Et je choisis comment ?"
   ],
   [
    "Y",
    "Si tu ne peux pas payer, tu joues linéaire. C’est le cas de la petite blinde : payer te laisse hors de position avec la grosse blinde derrière. Ton profil, face au bouton, relance environ onze pour cent des mains et ne paie presque jamais."
   ],
   [
    "J",
    "Et contre un joueur qui paie tout ?"
   ],
   [
    "Y",
    "Linéaire aussi. Il ne se couche pas, donc tes bluffs perdent. Par contre, as-valet ou roi-dame gagnent de la valeur contre ses mains plus faibles."
   ],
   [
    "J",
    "Et polarisé, c’est quand ?"
   ],
   [
    "Y",
    "Quand tu peux payer : au bouton, en position, ou en grosse blinde avec ta bonne cote. Et contre un joueur serré : il ne continue qu’avec ses meilleures mains, alors tes bluffs le font coucher."
   ],
   [
    "J",
    "Et le trois-bet light, alors ?"
   ],
   [
    "Y",
    "C’est le bluff de trois-bet contre un voleur. Fais le compte : au bouton, tu relances à six blindes et demie, il y a quatre blindes et demie au milieu. Ton bluff gagne si l’ouvreur se couche plus de cinquante-neuf pour cent du temps."
   ],
   [
    "J",
    "Et il se couche autant ?"
   ],
   [
    "Y",
    "Un joueur régulier au cut-off lâche soixante-douze pour cent de ses ouvertures face au trois-bet. Un nit, encore plus. Mais un récréatif du club, souvent moins d’une fois sur deux. Lui, tu ne le bluffes pas."
   ],
   [
    "J",
    "Avec quelles mains je bluffe ?"
   ],
   [
    "Y",
    "Des mains trop faibles pour payer, mais avec des bloqueurs et de la jouabilité. As-cinq à as-deux assortis, roi-neuf assortis, dix-neuf assortis. Jamais roi-sept dépareillés : payé, il ne vaut rien."
   ],
   [
    "J",
    "Et la taille ?"
   ],
   [
    "Y",
    "La même pour la valeur et le bluff. Trois fois l’ouverture en position, quatre fois hors position. Sinon, ta taille trahit ta main."
   ],
   [
    "J",
    "Et si on me paie ?"
   ],
   [
    "Y",
    "Sur un flop as ou roi, tu as l’avantage : le solveur mise presque toujours. Sur huit, sept, quatre, c’est le payeur qui a touché : il checke huit fois sur dix."
   ],
   [
    "J",
    "Avant le quiz, Yo, j’aimerais un exemple concret de trois-bet light au club."
   ],
   [
    "Y",
    "D’accord. Tu as soixante grosses blindes au bouton. Le cut-off, un habitué qui vole beaucoup, ouvre à deux grosses blindes. Tu as as-quatre de pique."
   ],
   [
    "J",
    "Trop faible pour payer."
   ],
   [
    "Y",
    "Oui. Mais il a deux qualités. Ton as retire des as forts à sa range : moins d’as-roi, moins d’as-dame, moins de paires d’as. Et si on te paie, tu peux toucher une couleur ou une quinte basse."
   ],
   [
    "J",
    "Je relance à combien ?"
   ],
   [
    "Y",
    "Trois fois son ouverture, en position : six grosses blindes, six et demie. Exactement la même taille que tes trois-bets de valeur. Sinon, ta taille trahit ta main."
   ],
   [
    "J",
    "Et il doit se coucher souvent ?"
   ],
   [
    "Y",
    "Fais le calcul. Il y a quatre grosses blindes et demie au milieu avant toi. Tu risques six et demie. Ton bluff gagne s’il se couche plus d’environ six fois sur dix. Un voleur du cut-off lâche souvent sept fois sur dix face au trois-bet. Ton bluff rapporte avant même le flop."
   ],
   [
    "J",
    "Et contre un récréatif qui ne se couche jamais ?"
   ],
   [
    "Y",
    "Là, oublie le trois-bet light. Il paie, tu joues un gros pot avec as-quatre, et tu perds. Contre lui, trois-bet linéaire : tes mains fortes et moyennes fortes pour la valeur, as-valet, roi-dame, neuf-neuf. Pas de bluff."
   ],
   [
    "J",
    "Et si le cut-off me fait tapis sur mon trois-bet light ?"
   ],
   [
    "Y",
    "Tu te couches sans regret. Ton bluff a fait son travail : il n’a pas marché cette fois. À soixante grosses blindes, tu as perdu six et demie, pas plus."
   ],
   [
    "J",
    "Et s’il paie ?"
   ],
   [
    "Y",
    "Tu as l’initiative et la range la plus forte sur les flops hauts. Sur un flop avec un as ou un roi, mise une fois, petit. Si on te paie et que la turn ne t’apporte rien, abandonne. N’insiste pas avec un bluff raté."
   ],
   [
    "J",
    "Et depuis la grosse blinde, au club ?"
   ],
   [
    "Y",
    "Attention à la règle. Sous quarante grosses blindes, en grosse blinde, pas de petit trois-bet : tapis ou fold. Le trois-bet light depuis les blindes, c’est donc pour les tapis de quarante grosses blindes et plus."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Au bouton contre un cut-off voleur : roi-sept dépareillés ou as-quatre assortis pour le trois-bet light ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "As-quatre assortis."
   ],
   [
    "Y",
    "Oui. Bloqueur d’as, et jouable si on te paie."
   ],
   [
    "Y",
    "Deuxième question. Contre un récréatif qui paie tous ses trois-bets, tu bluffes plus ou moins ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Moins. Je relance pour la valeur."
   ],
   [
    "Y",
    "Parfait. Et pour t’entraîner, l’exercice « trois-bet, squeeze ou pas » te pose ces situations. À bientôt !"
   ]
  ];

  L[14].podcast = [
    ['J', 'Salut Yo ! Le squeeze, j’en ai parlé un peu, mais j’ai l’impression de ne jamais le faire au bon moment.'],
    ['Y', 'Salut ! Rappel : un joueur ouvre, un autre paie, et toi tu sur-relances. C’est le squeeze. Et c’est un des coups les plus rentables du préflop.'],
    ['J', 'Pourquoi ?'],
    ['Y', 'Trois raisons. D’abord l’argent mort : il y a déjà six blindes et demie au milieu. Ensuite, le payeur est plafonné : avec as-as ou as-roi, il aurait relancé. Enfin, l’ouvreur parle avant le payeur, il est coincé entre les deux.'],
    ['J', 'Et ils se couchent souvent ?'],
    ['Y', 'Depuis la grosse blinde, tu squeezes à onze blindes. Ton bluff gagne si tout le monde se couche plus de soixante et un pour cent du temps. Contre des joueurs réguliers, ils se couchent environ deux fois sur trois.'],
    ['J', 'D’où je le fais ?'],
    ['Y', 'Le bouton, c’est le mieux : tu joues en position contre tout le monde. La grosse blinde, c’est bien aussi, personne ne parle après toi. La petite blinde, sois plus serré : la grosse blinde parle encore.'],
    ['J', 'Et si je suis en milieu de table ?'],
    ['Y', 'Alors il reste beaucoup de joueurs derrière toi, qui peuvent se réveiller avec une grosse main. Pas de bluff : tu squeezes seulement dame-dame et plus, et as-roi. Tu peux payer valet-valet à sept-sept, as-dame et as-valet assortis, roi-dame assorti.'],
    ['J', 'Et au cut-off ?'],
    ['Y', 'Encore surtout la valeur : valet-valet et plus, as-roi, as-dame assorti. Et un seul bluff, as-cinq assorti. Le bouton et les blindes parlent encore après toi.'],
    ['J', 'Et en petite blinde, je peux payer ?'],
    ['Y', 'Presque jamais. Tu joueras hors de position, et la grosse blinde peut encore squeezer derrière toi. En petite blinde, c’est squeeze ou couche.'],
    ['J', 'Et en grosse blinde ?'],
    ['Y', 'C’est l’inverse : tu fermes l’action, et la cote est très bonne. Tu squeezes ta valeur et tes as assortis faibles, et tu paies beaucoup : les petites paires, les assorties, as-dame à as-dix, roi-dame, roi-valet.'],
    ['J', 'Où je m’entraîne ?'],
    ['Y', 'Dans Ma range, onglet Squeeze : tu choisis ta place, celle de l’ouvreur et celle du payeur. Et l’exercice Squeezer.'],
    ['J', 'Et contre qui ?'],
    ['Y', 'Le client idéal : un voleur qui ouvre large en fin de table, et un payeur serré qui suit avec ses petites paires. Le mauvais client : la calling station. Contre elle, tu squeezes pour la valeur seulement.'],
    ['J', 'Avec quelles mains ?'],
    ['Y', 'Valeur : dix-dix et plus, as-dame assortis et plus, as-roi. Bluffs : as-cinq à as-deux assortis, roi-neuf assortis. Pas de roi-valet dépareillé : payé par deux joueurs, il est souvent dominé.'],
    ['J', 'Et la taille ?'],
    ['Y', 'Quatre fois l’ouverture, plus une blinde par payeur. Neuf blindes au bouton. Une ou deux de plus depuis les blindes.'],
    ['J', 'Et avec vingt-cinq blindes ?'],
    ['Y', 'Là, tu squeezes à tapis. Onze blindes, ce serait la moitié de ton tapis. Mais attention : ton tapis-bluff doit faire coucher tout le monde près de quatre fois sur cinq. Alors tu resserres : neuf-neuf et plus, as-valet assortis et plus, as-dame, roi-dame assortis.'],
    ['J', 'Et quand c’est moi qui ai payé, et qu’on squeeze derrière ?'],
    ['Y', 'Tu te couches presque toujours. Tu continues avec dame-dame et plus, et as-roi. Et la vraie leçon : si les blindes squeezent souvent, ne paie pas avec des mains fragiles.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Le cut-off ouvre, le bouton paie, tu es en grosse blinde avec roi-valet dépareillés. Tu squeezes ?'],
    ['P', 5],
    ['J', 'Non, je me couche ou je paie.'],
    ['Y', 'Oui. Roi-valet est trop souvent dominé.'],
    ['Y', 'Deuxième question. Tu as vingt-cinq blindes au bouton, ouverture et un call. Avec as-dame, tu fais quoi ?'],
    ['P', 5],
    ['J', 'Tapis.'],
    ['Y', 'Bravo. À bientôt !']
  ];

  L[15].podcast = [
   [
    "J",
    "Salut Yo ! Aujourd’hui, le cold call. C’est quoi exactement ?"
   ],
   [
    "Y",
    "Salut ! C’est payer une relance alors que tu n’as encore rien mis au pot. Tu n’es pas en blinde. Par exemple, le cut-off ouvre, et tu paies au bouton."
   ],
   [
    "J",
    "C’est bien ou pas ?"
   ],
   [
    "Y",
    "Au bouton, oui. Tu joueras en position, et il ne reste que les blindes derrière. Avec tes petites paires, tes figures assorties, et contre un ouvreur large, as-dix ou roi-valet."
   ],
   [
    "J",
    "Pourquoi les petites paires ?"
   ],
   [
    "Y",
    "Tu cherches le brelan. Il arrive une fois sur huit. Alors il faut qu’il reste assez de jetons derrière pour gagner gros : au moins quinze fois ta mise."
   ],
   [
    "J",
    "Et où c’est un piège ?"
   ],
   [
    "Y",
    "Depuis la petite blinde : tu es hors de position et la grosse blinde peut squeezer. Là, c’est trois-bet ou couche. En milieu de table face à UTG, avec as-valet dépareillés : tu es dominé. Et entre vingt et trente blindes, payer deux blindes, c’est dix pour cent de ton tapis. Mieux vaut tapis ou couche."
   ],
   [
    "J",
    "Et face à un quatre-bet ?"
   ],
   [
    "Y",
    "À cent blindes : tu as relancé à sept et demie, il quatre-bet à dix-huit. Avec dame-dame et plus, ou as-roi, tu fais tapis. Contre un joueur large, en position, tu peux payer valet-valet ou as-dame assortis. Et tu couches tous tes bluffs."
   ],
   [
    "J",
    "Et contre un nit ?"
   ],
   [
    "Y",
    "Son quatre-bet, c’est souvent roi-roi ou as-as. Coucher dame-dame, ce n’est pas une faute."
   ],
   [
    "J",
    "Et à quarante blindes ?"
   ],
   [
    "Y",
    "Le quatre-bet est déjà un tapis. Tu as relancé à huit, il fait tapis : il te faut environ trente-neuf pour cent d’équité. Contre dame-dame et plus et as-roi, valet-valet n’a que trente-six pour cent. Tu te couches. Contre un joueur plus large, tu paies."
   ],
   [
    "J",
    "Avant le quiz, Yo, une situation que je vis souvent. Le hijack ouvre, j’ai six-six au bouton. Je paie ?"
   ],
   [
    "Y",
    "Avec combien de jetons ?"
   ],
   [
    "J",
    "Disons soixante grosses blindes."
   ],
   [
    "Y",
    "Alors oui, c’est un bon cold call. Tu joueras en position, il ne reste que les blindes derrière. Ta paire touche un brelan environ une fois sur huit, et avec soixante grosses blindes, il reste assez de jetons pour te payer quand tu touches."
   ],
   [
    "J",
    "Et avec vingt-cinq grosses blindes ?"
   ],
   [
    "Y",
    "Là, payer deux grosses blindes, c’est huit pour cent de ton tapis, pour une main qui touche une fois sur huit, et l’adversaire n’aura plus assez de jetons pour te payer gros. Préfère le tapis, ou couche-toi. Six-six est même un bon resteal contre un voleur."
   ],
   [
    "J",
    "Et depuis la petite blinde ?"
   ],
   [
    "Y",
    "Pas de cold call. Tu es hors de position, et la grosse blinde peut squeezer derrière toi. Trois-bet ou couche."
   ],
   [
    "J",
    "Et face à un quatre-bet, comment je décide ?"
   ],
   [
    "Y",
    "Prends un exemple à quarante grosses blindes. Tu as trois-bet à huit, il fait tapis. Tu dois payer trente-deux pour un pot d’environ cinquante. Il te faut à peu près trente-neuf pour cent."
   ],
   [
    "J",
    "Et avec dame-dame ?"
   ],
   [
    "Y",
    "Contre un tapis serré, dames et mieux plus as-roi, dame-dame a environ quarante-deux pour cent : tu paies. Valet-valet n’a que trente-six : tu te couches. Contre un joueur qui fait tapis plus large, valet-valet monte à quarante-huit : tu paies."
   ],
   [
    "J",
    "Donc tout dépend de qui fait tapis."
   ],
   [
    "Y",
    "Exactement. Au club, la plupart des quatre-bets sont des mains fortes. Contre un joueur prudent, coucher dame-dame face à un quatre-bet n’est pas une faute. Et la vraie règle : prépare ta réponse avant de trois-bet. Le Plan de jeu de Ma range te la montre."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Petite blinde, le bouton ouvre, tu as neuf-huit assortis. Tu paies ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Non. Trois-bet ou couche."
   ],
   [
    "Y",
    "Exact."
   ],
   [
    "Y",
    "Deuxième question. À cent blindes, ton cinq-bet se fait à combien ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "À tapis."
   ],
   [
    "Y",
    "Bravo. À bientôt !"
   ]
  ];

  L[18].podcast = [
   [
    "J",
    "Salut Yo ! Avantage de range, avantage de nuts : ça sonne compliqué."
   ],
   [
    "Y",
    "Salut ! C’est plus simple que ça en a l’air. L’avantage de range, c’est qui a les meilleures mains en moyenne sur ce flop. L’avantage de nuts, c’est qui a le plus de mains très fortes : brelans, doubles paires, quintes."
   ],
   [
    "J",
    "Un exemple ?"
   ],
   [
    "Y",
    "Le bouton ouvre, la grosse blinde paie. Flop as, sept, deux. Le bouton a tous les as forts. La grosse blinde en a moins : elle aurait souvent relancé as-roi et as-dame. Le solveur fait miser le bouton trois fois sur quatre, et petit."
   ],
   [
    "J",
    "Et l’avantage de nuts ?"
   ],
   [
    "Y",
    "Flop huit, sept, quatre avec deux cœurs. La grosse blinde a huit-sept, sept-quatre, six-cinq, des petites paires. Elle a plus de doubles paires et de quintes. Le bouton checke une fois sur deux. Mais quand il mise, il mise gros, avec ses overpaires et ses tirages."
   ],
   [
    "J",
    "Donc la règle ?"
   ],
   [
    "Y",
    "Avantage de range : mise souvent et petit. Avantage de nuts : mise moins souvent, mais gros. Aucun avantage : checke beaucoup."
   ],
   [
    "J",
    "Et la fréquence de défense ?"
   ],
   [
    "Y",
    "C’est combien de mains tu dois garder face à une mise, pour qu’il ne gagne pas en bluffant avec tout. La formule : le pot, divisé par le pot plus la mise. Face à un tiers du pot, soixante-quinze pour cent. Face à la moitié, soixante-sept. Face au pot, cinquante."
   ],
   [
    "J",
    "Je dois toujours défendre autant ?"
   ],
   [
    "Y",
    "Au flop, non. Sur roi, huit, trois, face à un tiers du pot, le solveur se couche quarante pour cent du temps. Les mises adverses ont de l’équité, et tes mains sans rien n’en ont pas. À la river, par contre, la règle te protège vraiment des bluffs."
   ],
   [
    "J",
    "Et au club ?"
   ],
   [
    "Y",
    "Contre un passif qui bluffe peu, couche-toi plus souvent. Contre un agressif qui mise tout, défends au moins jusqu’à la règle."
   ],
   [
    "J",
    "Yo, avant le quiz : comment je m’en sers concrètement à la table, de l’avantage de range ?"
   ],
   [
    "Y",
    "Avec deux questions, à chaque flop. Qui a le plus de bonnes mains en moyenne ? Et qui a le plus de mains très fortes ?"
   ],
   [
    "J",
    "Un exemple."
   ],
   [
    "Y",
    "Tu ouvres au bouton, la grosse blinde paie. Flop as, sept, deux de couleurs différentes. Toi, tu as tous les as forts : as-roi, as-dame, as-valet. Elle, beaucoup moins, parce qu’elle les aurait souvent sur-relancés. Tu as l’avantage de range."
   ],
   [
    "J",
    "Et l’avantage de nuts ?"
   ],
   [
    "Y",
    "Personne n’a beaucoup de brelans ou de doubles paires sur ce flop. Donc avantage de range sans avantage de nuts. La règle : mise souvent, et petit. Un tiers du pot, avec presque toute ta range."
   ],
   [
    "J",
    "Et sur huit, sept, quatre avec deux cœurs ?"
   ],
   [
    "Y",
    "Là, c’est elle qui a huit-sept assortis, sept-quatre, six-cinq, les petites paires. Plus de doubles paires et de quintes. Elle a l’avantage de nuts. Toi, tu checkes beaucoup, et quand tu mises, c’est gros, avec tes overpaires et tes gros tirages."
   ],
   [
    "J",
    "Et la défense minimale, ça marche au flop ?"
   ],
   [
    "Y",
    "Pas vraiment. Au flop, les mains ont encore de l’équité, et tes mains sans rien n’en ont pas. Le solveur se couche plus souvent que la formule. À la river, en revanche, la formule sert vraiment."
   ],
   [
    "J",
    "Et au club ?"
   ],
   [
    "Y",
    "Adapte-toi. Contre un récréatif passif qui bluffe peu, couche-toi plus souvent que la règle. Contre un agressif qui mise tout, défends au moins jusqu’à la règle."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Flop as, sept, deux, tu as ouvert au bouton. Tu mises souvent et petit, ou rarement et gros ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Souvent et petit."
   ],
   [
    "Y",
    "Oui."
   ],
   [
    "Y",
    "Deuxième question. Face à une mise de la taille du pot, quelle part de ta range dois-tu garder au minimum ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "La moitié."
   ],
   [
    "Y",
    "Bravo. À bientôt !"
   ]
  ];

  L[26].podcast = [
   [
    "J",
    "Salut Yo ! Float, mise sonde, donk bet… on dirait des noms de cocktails."
   ],
   [
    "Y",
    "Salut ! Ce sont quatre coups qu’on n’avait pas encore vus. On commence par le float : tu es en position, il fait son c-bet, et tu paies avec une main faible. Pas pour gagner à l’abattage, mais pour miser quand il checkera la turn."
   ],
   [
    "J",
    "Et ça marche ?"
   ],
   [
    "Y",
    "Le solveur le fait beaucoup. Le hijack ouvre, le bouton paie, flop roi, huit, trois. Le hijack mise un tiers du pot : le bouton ne se couche qu’une fois sur cinq. Et quand le hijack checke la turn, le bouton mise une fois sur deux."
   ],
   [
    "J",
    "Avec quelles mains ?"
   ],
   [
    "Y",
    "Des cartes hautes, une porte arrière de couleur, un tirage ventral. Un peu d’équité. Et jamais contre une calling station : elle ne se couche pas."
   ],
   [
    "J",
    "Et la mise sonde ?"
   ],
   [
    "Y",
    "Le flop a été checké, l’ouvreur n’a pas misé. À la turn, tu parles en premier, et tu mises. Son check montre souvent une main moyenne. La grosse blinde du solveur fait ça près d’une fois sur deux sur roi, huit, trois. Et plus d’une fois sur deux sur huit, sept, quatre."
   ],
   [
    "J",
    "Et le c-bet retardé ?"
   ],
   [
    "Y",
    "C’est toi l’ouvreur. Tu checkes le flop derrière, il checke encore la turn, et là tu mises. Le solveur le fait deux à trois fois sur quatre."
   ],
   [
    "J",
    "Et la donk bet ?"
   ],
   [
    "Y",
    "Tu as payé avant le flop, et tu mises en premier vers celui qui a relancé. Au flop, les bons joueurs le font rarement. À la turn, c’est plus utile, quand la carte t’aide : plus d’une fois sur trois pour le solveur, et le plus souvent petit, un tiers du pot."
   ],
   [
    "J",
    "Et au club, quand on me fait une donk bet ?"
   ],
   [
    "Y",
    "Un récréatif qui mise petit en premier teste souvent avec une main moyenne. Relance tes mains fortes, paie tes mains moyennes. Un passif qui mise gros d’un coup à la turn : méfie-toi, c’est souvent très fort."
   ],
   [
    "J",
    "Avant le quiz, Yo : le float, je le fais contre qui au club ?"
   ],
   [
    "Y",
    "Contre le joueur qui fait son c-bet à chaque flop et qui abandonne à la turn dès qu’on le paie. Tu le repères vite : il mise toujours au flop, puis il checke souvent la turn."
   ],
   [
    "J",
    "Et avec quelles mains ?"
   ],
   [
    "Y",
    "Des mains qui ont un peu d’équité : deux cartes hautes, un tirage ventral, une porte arrière de couleur. Exemple : tu es au bouton avec dame-valet de pique, flop roi, huit, trois avec un pique. Il mise un tiers. Tu paies. Il checke la turn : tu mises la moitié du pot, il lâche souvent."
   ],
   [
    "J",
    "Et contre une calling station ?"
   ],
   [
    "Y",
    "Jamais. Elle ne se couche pas. Le float ne marche que contre quelqu’un qui abandonne."
   ],
   [
    "J",
    "Et la mise sonde, concrètement ?"
   ],
   [
    "Y",
    "Tu es en grosse blinde, le bouton a ouvert, tu as payé. Il checke le flop derrière toi. À la turn, tu mises. Son check au flop montre souvent une main moyenne ou rien : il aurait misé ses bonnes mains. Avec tes paires, même petites, et tes tirages, tu mises entre la moitié et le pot."
   ],
   [
    "J",
    "Et la donk bet au club ?"
   ],
   [
    "Y",
    "Repère du club : cinquante pour cent du pot, et seulement sur un flop bas et connecté qui t’aide plus que le relanceur. Sur un flop avec un as ou un roi, jamais : il favorise celui qui a ouvert."
   ],
   [
    "J",
    "Et quand c’est un récréatif qui me donke ?"
   ],
   [
    "Y",
    "Une petite mise en premier, c’est souvent une main moyenne qui teste : relance tes mains fortes, paie tes mains moyennes. Une grosse mise soudaine d’un joueur passif à la turn, c’est souvent une double paire ou un brelan : ralentis."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Contre une calling station, tu floates ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Non, jamais."
   ],
   [
    "Y",
    "Exact."
   ],
   [
    "Y",
    "Deuxième question. Le bouton a checké le flop, tu es en grosse blinde avec une petite paire à la turn. Tu fais quoi ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Une mise sonde."
   ],
   [
    "Y",
    "Bravo. À bientôt !"
   ]
  ];

  L[22].podcast = [
   [
    "J",
    "Salut Yo ! Le slowplay, j’adore. Je checke mes brelans et j’attends."
   ],
   [
    "Y",
    "Salut ! Attention, le slowplay, c’est bien seulement dans des cas précis. Tu as cinq-cinq sur roi, roi, cinq : un full. Là, le solveur checke presque toujours."
   ],
   [
    "J",
    "Pourquoi là ?"
   ],
   [
    "Y",
    "Le tableau est sec, tu bloques presque tout, et l’adversaire n’a rien qui puisse payer. Lui donner une carte ne coûte presque rien."
   ],
   [
    "J",
    "Et mon brelan de huit sur huit, sept, quatre avec deux cœurs ?"
   ],
   [
    "Y",
    "Là, tu mises, et souvent gros. Chaque cœur, chaque carte de quinte peut te battre. Et les tirages veulent payer. Pas de slowplay sur un tableau humide, ni contre une calling station, ni à plusieurs."
   ],
   [
    "J",
    "Et le check-raise ?"
   ],
   [
    "Y",
    "Deux familles. La valeur : tes brelans, tes doubles paires. Et le semi-bluff : tes gros tirages. Sur huit, sept, quatre avec deux cœurs, le solveur relance toujours dix-neuf de cœur et six-cinq assortis."
   ],
   [
    "J",
    "Et avec rien du tout ?"
   ],
   [
    "Y",
    "Jamais. Dame-valet de cœur sur roi, huit, trois se couche presque toujours. Un check-raise sans outs, c’est jeter des jetons."
   ],
   [
    "J",
    "Quelle taille ?"
   ],
   [
    "Y",
    "Environ trois fois sa mise. Un peu plus sur un tableau humide."
   ],
   [
    "J",
    "Et face à un check-raise au club ?"
   ],
   [
    "Y",
    "Un joueur passif qui check-raise a presque toujours une très grosse main. Couche ta paire simple sans regret."
   ],
   [
    "J",
    "Avant le quiz : je slowplaye souvent mes brelans. C’est une erreur ?"
   ],
   [
    "Y",
    "Souvent, oui. Le slowplay n’est bon que sur un tableau sec, quand l’adversaire n’a presque rien qui puisse payer. Exemple : tu as cinq-cinq sur roi, roi, cinq. Tu as un full, tu as presque tout bloqué : là, tu checkes."
   ],
   [
    "J",
    "Et sur un tableau avec des tirages ?"
   ],
   [
    "Y",
    "Mise. Sur huit, sept, quatre avec deux cœurs, ton brelan de huit mise à chaque fois : chaque cœur et chaque carte de quinte peut te battre, et les tirages paient maintenant."
   ],
   [
    "J",
    "Et contre un joueur qui paie tout ?"
   ],
   [
    "Y",
    "Jamais de slowplay contre lui. Il paie de toute façon : fais-le payer."
   ],
   [
    "J",
    "Et le check-raise, la taille au club ?"
   ],
   [
    "Y",
    "Repère du club. Face à une petite mise, deux fois deux à deux fois et demie la mise sur un tableau sec, pour garder les mains plus faibles dans le coup. Trois à quatre fois sur un tableau à tirages, pour faire payer cher."
   ],
   [
    "J",
    "Exemple ?"
   ],
   [
    "Y",
    "Tu es en grosse blinde avec neuf-huit de cœur. Flop huit, sept, quatre avec deux cœurs. Le bouton mise un tiers du pot, disons deux grosses blindes. Tu as une paire, un tirage quinte et un tirage couleur. Check-raise à environ sept grosses blindes : il peut se coucher tout de suite, et s’il paie, tu as beaucoup d’outs."
   ],
   [
    "J",
    "Et un check-raise avec rien du tout ?"
   ],
   [
    "Y",
    "Jamais. Sans outs, c’est jeter des jetons. Et retiens l’autre sens : quand un joueur passif te check-raise, il a presque toujours une main très forte. Couche ta paire simple sans regret."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Brelan sur un tableau avec deux cœurs connectés : slowplay ou mise ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Mise."
   ],
   [
    "Y",
    "Oui."
   ],
   [
    "Y",
    "Deuxième question. Quelle main pour un check-raise bluff sur huit, sept, quatre avec deux cœurs : dame-valet dépareillés, ou dix-neuf de cœur ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Dix-neuf de cœur."
   ],
   [
    "Y",
    "Bravo. À bientôt !"
   ]
  ];

  L[12] = {
    v2: true, plan: true, minutes: 16, links: [{ href: '#ranges', label: 'Ma range › Moins de 20 BB : les tables de tapis' }, { href: '#choix3b', label: 'S’entraîner : 3-bet, squeeze ou pas ?' }, { href: '#situations', label: 'S’entraîner : tapis ou fold' }],
    key: ['Avec un petit tapis, on <b>ouvre à tapis</b> (open shove) et on <b>relance à tapis</b> sur les voleurs (resteal). Avec un tapis profond, le <b>cold 4-bet</b> se garde pour les très grosses mains.', 'Compléter en petite blinde, sur-limper, ouvrir au minimum ou payer un 3-bet : des coups simples, rentables seulement à la bonne place et avec les bonnes mains.'],
    sections: [
      { ask: 'C’est quoi un open shove ?', h: 'L’open shove : ouvrir directement à tapis',
        lead: 'Tout le monde s’est couché avant toi : au lieu d’ouvrir à 2 BB, tu fais tapis. C’est le coup normal à 11 BB et moins.',
        p: ['<b>Pourquoi pas une ouverture à 2 BB ?</b> Avec 10 BB, 2 BB font 20 % de ton tapis. Si on te relance à tapis, tu es obligé de payer avec presque tout : tu as perdu ta « fold equity », ta capacité à faire coucher. En faisant tapis toi-même, c’est l’adversaire qui doit décider, et il se couche le plus souvent.', '<b>Le calcul.</b> Il y a 2,5 BB au milieu (0,5 + 1 + 1 d’ante). Tu risques 10 BB pour les gagner. Même si tu perdais toujours quand on paie, il suffirait que tout le monde se couche 80 % du temps. Mais quand on paie, tu gagnes encore souvent 30 à 50 % du temps : il en faut bien moins.'],
        fig: [{ t: 'grid', title: 'Tapis au bouton à 10 BB · range de Lionel', hands: '22+,A2s+,K2s+,Q4s+,J7s+,T7s+,97s+,87s,76s,65s,A2o+,K8o+,Q9o+,J9o+,T9o', c: 'cyan', cap: 'On la joue dès 11 BB. Aux autres places, les tables du chapitre 37 : à 8 BB, UTG pousse 19 % des mains, le cut-off 36 %, la petite blinde 78 %.' }],
        warn: 'Ouvrir à 2 BB avec 9 BB au bouton : si on te relance à tapis, tu dois payer presque tout. Ton tapis direct, lui, fait coucher.' },
      { ask: 'Et le resteal ?', h: 'Le resteal : reprendre le vol',
        lead: 'Un joueur ouvre en fin de table pour voler les blindes. Tu es derrière lui et tu relances : tu lui « re-voles » le pot.',
        p: ['Avec 15 à 25 BB, le resteal se fait à tapis (le re-shove, chapitre 36).'],
        fig: [{ t: 'ex', rows: [{ sit: 'Le bouton ouvre à 2 BB · tu as 15 BB en grosse blinde', hand: 'A9s', steps: ['Au milieu : 2 + 0,5 + 1 + 1 d’ante = 4,5 BB', 'Tu risques 14 BB de plus pour les prendre', 'Sans compter ton équité, il faudrait qu’il se couche 76 % du temps ; avec ton équité quand il paie, bien moins', 'A9s est dans la range (12 à 21 % des mains contre une ouverture tardive)'], ans: 'Tapis', c: 'cyan' }] },
          { t: 'cards', items: [{ c: 'cyan', k: 'Contre une ouverture tardive · 15 BB', t: '12 à 21 % des mains', p: 'Par exemple 44+, A9s+, KTs+, QJs, ATo+, KQo.' }, { c: 'rouge', k: 'Contre une ouverture d’UTG · 15 BB', t: '3 à 4 % seulement', p: '99+, AQs+, AKo : sa range est forte.' }] }],
        after: ['À 40 BB et plus, le resteal est un 3-bet normal, souvent un 3-bet light (chapitre 11).', 'Au club : vise les joueurs qui ouvrent beaucoup au bouton et se couchent face à une relance. Contre celui qui paie tout, ne resteal qu’avec de la valeur.'] },
      { ask: 'Et le cold 4-bet ?', h: 'Le cold 4-bet',
        lead: 'Un joueur ouvre, un autre sur-relance, et toi, qui n’as encore rien mis, tu re-sur-relances « à froid ».',
        fig: [{ t: 'steps', items: ['Le cut-off ouvre à 2 BB', 'Le bouton 3-bet à 6,5 BB', 'Tu 4-bet en petite blinde à 16 BB'] },
          { t: 'cards', items: [{ c: 'rouge', k: 'Range', t: 'QQ+ et AK', p: 'Deux joueurs ont déjà montré de la force, et l’ouvreur parle encore après toi. Bluff (A5s) seulement contre un joueur qui sur-relance très souvent au bouton.' }, { c: 'or', k: 'Taille', t: '2,5 × le 3-bet hors de position', p: '2,2 fois en position. À 40 BB et moins, c’est un tapis.' }] }],
        retain: 'Au club, c’est rare : quand un joueur prudent fait un cold 4-bet, c’est presque toujours AA ou KK.' },
      { ask: 'Compléter en petite blinde, ça se fait ?', h: 'Compléter en petite blinde',
        lead: 'Tout le monde s’est couché jusqu’à toi : tu mets juste la demi-blinde qui manque, sans relancer. Au club, c’est permis.',
        p: ['<b>Le prix.</b> 0,5 BB pour un pot de 3 BB (avec l’ante) : environ 17 % d’équité suffisent. Mais la grosse blinde peut relancer, et tu joueras tout le coup hors de position.', 'Contre une grosse blinde passive, qui relance rarement, complète les mains trop faibles pour relancer mais jouables : petites assorties, petites paires, connecteurs. Contre une grosse blinde agressive, relance à 3 BB ou couche-toi. Et glisse quelques grosses mains dans tes limps (chapitre 9) : la grosse blinde ne pourra plus te relancer sans risque.', 'Le chapitre sur la bataille des blindes donne les mains à compléter, à relancer et à jeter, calculées au solveur selon ton tapis.'] },
      { ask: 'Et l’over-limp ?', h: 'L’over-limp : limper derrière un limper',
        lead: 'Un joueur a limpé, et tu paies simplement 1 BB à ton tour. Au club, ce coup est interdit : il sert en ligne et ailleurs.',
        fig: [{ t: 'cards', items: [{ c: 'vert', k: 'Over-limp', t: 'Petites paires, connecteurs assortis', p: '22 à 66 pour le brelan, 76s, 65s, as assortis faibles au bouton : elles gagnent gros quand elles touchent.' }, { c: 'rouge', k: 'Isoler', t: 'Les mains fortes', p: '3 BB + 1 par limper en position, 4 BB + 1 depuis les blindes (chapitre 8).' }, { c: 'gris', k: 'Se coucher', t: 'K8o, Q9o', p: 'À plusieurs, elles font des paires dominées.' }] }],
        p: ['L’over-limp est meilleur au bouton et au cut-off, où tu joueras en position.'] },
      { ask: 'Le min-raise, c’est notre ouverture du club ?', h: 'Le min-raise : l’ouverture du club',
        lead: 'Relancer du minimum, 2 BB : c’est exactement l’ouverture du club.',
        p: ['Ça marche parce que le vol est bon marché : à 2 BB, il suffit que tout le monde se couche 44 % du temps (chapitre 6). En échange, la grosse blinde reçoit une belle cote : 18 % d’équité lui suffisent, elle défend donc large.', 'Contre une grosse blinde qui défend tout, ouvre un peu plus gros (2,5 BB) avec tes mains fortes, et un peu moins large avec tes mains faibles. Le min-raise en retour, face à une mise, s’appelle le click back (chapitre 13).'] },
      { ask: 'Et payer un 3-bet au lieu de 4-bet ?', h: 'Payer un 3-bet (flat call)',
        lead: 'Tu as ouvert, on te 3-bet, et tu paies simplement : c’est la case verte.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'En position · au bouton', t: 'La case verte', p: '99, AJs, ATs, KQs, KJs, KTs, QJs, QTs, JTs, AQo. Le 4-bet (ou le tapis) reste pour la case rouge.' },
          { c: 'orange', k: 'Hors de position', t: 'Un peu moins', p: 'Au cut-off face au bouton : JJ à 77, ATs à AQs, KJs, KQs, QJs, JTs, AQo.' },
          { c: 'rouge', k: 'À éviter', t: 'Mains dominées, tapis courts', p: 'AJo et KQo contre un 3-bet serré d’UTG. Et payer souvent sous 40 BB : le 4-bet serait déjà un tapis, et payer te laisse un énorme pot hors de position.' }] }],
        p: ['Après le flat call, le SPR (rapport tapis sur pot) tourne autour de 5 (chapitre 31) : une top paire forte ou une overpaire s’engage, une paire moyenne contrôle le pot.'] }
    ],
    mistake: 'Ouvrir à 2 BB avec 9 BB au bouton : si on te relance à tapis, tu dois payer presque tout. À 11 BB et moins, le tapis direct garde la fold equity de ton côté.',
    retain: ['Open shove à 11 BB et moins : au bouton, la range de Lionel (39,7 %) ; ailleurs, les tables du chapitre 37.', 'Resteal : tapis à 15-25 BB contre les voleurs tardifs (44+, A9s+, ATo+, KQo…), 3-bet light au-delà.', 'Cold 4-bet : QQ+ et AK, environ 2,5 fois le 3-bet hors de position ; au club, c’est AA ou KK.', 'Compléter en petite blinde : permis au club, surtout contre une grosse blinde passive.', 'Payer un 3-bet : la case verte, en position ; pas sous 40 BB.'],
    quiz: [
      { q: 'Tu as 9 BB au bouton, tout le monde s’est couché, tu as K9o. Que fais-tu ?', o: ['Ouvrir à 2 BB', 'Tapis', 'Limper', 'Se coucher'], a: 1, why: 'K9o est dans la range de tapis de Lionel au bouton.' },
      { q: 'Le resteal, c’est…', o: ['ouvrir à tapis', 'relancer pour reprendre le pot d’un voleur', 'limper derrière un limper', 'payer un 3-bet'], a: 1, why: 'Tu « re-voles » le voleur.' },
      { q: 'Le cut-off ouvre, le bouton 3-bet, tu es en petite blinde. Quelle main pour un cold 4-bet ?', o: ['KJs', '77', 'QQ', 'A9o'], a: 2, why: 'Range très serrée : QQ+ et AK.' },
      { q: 'Quand compléter en petite blinde ?', o: ['Jamais au club', 'Contre une grosse blinde passive, avec une main jouable trop faible pour relancer', 'Avec AA uniquement', 'Toujours'], a: 1, why: 'Bon prix, mais hors de position.' },
      { q: 'Tu as 35 BB au cut-off, le bouton te 3-bet. Avec AJo, tu…', o: ['paies', 'ne paies pas : tapis ou couche selon le joueur', '4-bet petit', 'limpes'], a: 1, why: 'Sous 40 BB, payer te laisse un gros pot hors de position.' },
      { q: 'Ouvrir à 2 BB avec 10 BB, le problème ?', o: ['C’est trop gros', 'Si on te relance à tapis, tu es obligé de payer avec presque tout', 'Aucun', 'C’est interdit'], a: 1, why: 'Tu as perdu ta fold equity.' },
      { q: 'Taille d’un cold 4-bet hors de position ?', o: ['Le minimum', 'Environ 2,5 fois le 3-bet', '4 fois le 3-bet', 'Tapis toujours'], a: 1, why: '2,2 fois en position.' },
      { q: 'Au club, un joueur prudent fait un cold 4-bet. Il a presque toujours…', o: ['un bluff', 'AA ou KK', 'une petite paire', 'AJ'], a: 1, why: 'Respecte cette action.' },
      { q: 'Ouverture du bouton à 2 BB, tu as 15 BB en grosse blinde. Combien y a-t-il au milieu avant ton resteal ?', o: ['2,5 BB', '3,5 BB', '4,5 BB', '6 BB'], a: 2, why: '2 + 0,5 + 1 + 1 d’ante = 4,5 BB.' }
    ]
  };

  L[27] = {
    minutes: 15,
    links: [{ href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: 'Kd8s3c', path: 'x' })), label: 'Le solveur : checker derrière sur K♦8♠3♣' }, { href: '#solveur?d=' + encodeURIComponent(JSON.stringify({ spot: 'btn-bb', flop: 'As7d2c', path: 'x' })), label: 'Le solveur : presque un range bet sur A♠7♦2♣' }, { href: '#cas', label: 'S’entraîner : cas concrets' }, { href: '#apf', label: 'Après le flop : que faire ?' }],
    key: ['Au flop, l’ouvreur choisit entre miser toute sa range petit (range bet), miser une partie, ou checker derrière. En face, on paie, on se couche, ou on relance le c-bet pour la valeur et en semi-bluff.', 'À la turn et à la river, on enchaîne les mises (barrels) avec les mains qui en valent trois, on garde le pot petit avec les mains moyennes (contrôle du pot), et on mise pour protéger quand l’adversaire a beaucoup d’outs.'],
    sections: [
      { ask: 'Checker derrière, c’est faible ?', h: 'Checker derrière (check back)', p: ['Tu es le dernier à parler, l’adversaire a checké, et tu checkes aussi : la carte suivante arrive gratuitement. Ce n’est pas un aveu de faiblesse, c’est un choix.', 'Le solveur le fait beaucoup : bouton contre grosse blinde, sur K♦8♠3♣, le bouton checke 40 % du temps. Avec seulement la hauteur as, il checke 64 % : la main gagne souvent au check, et une mise ne ferait coucher que des mains plus faibles. Sur 8♥7♥4♦, il checke 49 %.', 'Trois raisons de checker derrière : ta main gagne souvent à l’abattage mais ne se fait pas payer par pire (contrôle du pot) ; tu veux garder des mains fortes dans tes checks, pour ne pas être lisible ; tu as une main sans équité sur un flop qui aide l’adversaire.', 'Après ton check, la turn devient le moment de miser si l’adversaire checke encore : c’est le c-bet retardé (chapitre 26).'] },
      { ask: 'Et le range bet ?', h: 'Le range bet : miser toute sa range', p: ['Miser avec toutes tes mains, petit, sans réfléchir main par main. Ça marche quand tu as un gros avantage de range (chapitre 18) : l’adversaire a peu de mains qui supportent la mise, et aucune qui peut relancer souvent.', 'Exemple du solveur : la grosse blinde a fait un 3-bet, le bouton a payé. Sur A♠7♦2♣, elle mise 99 % du temps, presque toujours un tiers du pot. C’est un range bet.', 'En pot simple, bouton contre grosse blinde sur A♠7♦2♣ : le bouton mise 77 %, presque toujours petit. On s’en approche, sans y être.', 'Jamais sur un flop bas et connecté : sur 8♥7♥4♦, le bouton checke environ la moitié de ses mains.', 'Face à un range bet, défends large : la mise est petite (75 % de ta range à garder face à un tiers du pot), et l’adversaire a beaucoup de mains faibles dans sa mise.'] },
      { ask: 'Je peux relancer un c-bet en position ?', h: 'Relancer le c-bet', p: ['Hors position, c’est le check-raise (chapitre 22). En position, au bouton ou au cut-off, tu peux aussi relancer le c-bet : le hijack ouvre, tu paies au bouton, il mise, tu relances.', 'Exemple du solveur : le hijack ouvre, le bouton paie, flop K♦8♠3♣, le hijack mise un tiers du pot. Le bouton se couche 20 %, paie 61 %, relance 19 %.', 'Avec quoi : la valeur (doubles paires, brelans, top paire forte sur tableau humide) et les semi-bluffs (tirage couleur, tirage quinte par les deux bouts, ventrale avec overcards). Les mains moyennes paient : relancer les ferait coucher par pire et payer par mieux.', 'Taille : environ 3 fois sa mise, un peu plus sur un tableau humide.', 'Au club : un c-bet qui se fait relancer est souvent abandonné par les récréatifs. Mais face à la relance d’un joueur passif, couche tes paires moyennes : c’est presque toujours deux paires ou mieux.'] },
      { ask: 'Double barrel, triple barrel ?', h: 'Double et triple barrel', p: ['Double barrel : miser au flop, puis encore à la turn. Triple barrel : flop, turn et river. Chaque barrel doit avoir une raison : la valeur, ou un bluff qui a encore de l’équité ou une bonne carte à représenter.', 'Bonnes turns pour continuer : une carte haute sur un tableau bas, qui aide ta range d’ouvreur ; une carte qui donne de l’équité à ton tirage. Mauvaises : une carte qui complète les tirages adverses quand tu n’en as pas, ou une petite carte qui donne des doubles paires à la grosse blinde (chapitre 25).', 'Sur K♦8♠3♣, turn 2♦, après un tiers du pot payé : le bouton mise 40 % du temps. Sa top paire mise toujours, la taille du pot ou tapis 88 % ; sa paire moyenne checke 84 %.', 'Le triple barrel est polarisé : grosses mains et bluffs. Sur A♠7♦2♣, turn K♥, river 3♦, après deux mises payées (un tiers du pot au flop, deux tiers à la turn), le bouton fait tapis 40 % : doubles paires 100 %, brelans 42 %, et 42 % de ses mains sans rien. Sa top paire checke 77 %.', 'Contre une calling station, oublie le triple barrel en bluff : elle paie. Garde tes trois mises pour la valeur.'] },
      { ask: 'Comment choisir la taille pour arriver à tapis ?', h: 'Le sizing géométrique', p: ['Avec une très grosse main, tu veux mettre tout ton tapis en trois mises, sans en faire une énorme à la fin. La solution : miser la même fraction du pot à chaque rue. C’est le sizing géométrique.', 'Exemple : pot de 5,5 BB au flop, il te reste 38 BB (bouton contre grosse blinde à 40 BB). Trois mises d’environ 73 % du pot font tapis à la river. En deux mises seulement (flop checké), il faudrait 142 % du pot à chaque fois : d’où les surmises.', 'En pot 3-bet à 100 BB (pot de 17,5 BB, 92 BB derrière) : trois mises d’environ deux tiers du pot, ou deux mises de 120 % du pot.', 'La règle simple : plus le SPR est bas, plus tes mises sont petites pour arriver au tapis. Si tu as checké une rue, il faut miser plus gros ensuite.'] },
      { ask: 'Et le contrôle du pot ?', h: 'Le contrôle du pot', p: ['Avec une main moyenne (paire moyenne, top paire petit kicker), tu ne veux pas jouer un gros pot : contre les mises fortes, tu es souvent battu, et les mains plus faibles ne paient pas trois rues.', 'Alors tu checkes une rue, souvent la turn, pour garder le pot petit et arriver à la river à bon prix. Le solveur le fait : paire moyenne à la turn sur K♦8♠3♣ 2♦, check 84 %.', 'Le contrôle du pot se joue mieux en position : tu choisis quand checker. Hors position, check-call est souvent le contrôle le plus simple.', 'Attention à l’excès : contrôler le pot avec une main forte, c’est laisser filer de la valeur. Le contrôle est pour les mains moyennes, pas pour les top paires bon kicker en pot simple.'] },
      { ask: 'Miser pour protéger ma main, ça existe ?', h: 'La protection', p: ['Miser pour faire coucher les mains qui ont des outs contre toi. Exemple : tu as 9♠9♦ sur 8♥7♥4♦. Une main comme A♣K♣ a 6 outs (trois as, trois rois) : environ 24 % jusqu’à la river, 12 % sur la turn seule. Une mise la fait payer ou coucher, un check lui donne une carte gratuite.', 'Sur ces flops dangereux, le solveur mise gros avec les overpaires : surmise 64 % du temps sur 8♥7♥4♦. Il fait payer les tirages pendant qu’ils sont derrière.', 'La protection compte surtout sur les tableaux humides et à plusieurs joueurs. Sur un tableau sec comme K♦8♠3♣, l’adversaire a peu d’outs : rien à protéger, tu peux checker.', 'Protéger n’est pas une raison de miser une main qui ne se fait payer que par mieux : si tous les payeurs te battent, checke.'] }
    ],
    mistake: 'Enchaîner trois mises en bluff contre une calling station, ou miser chaque rue avec une paire moyenne : la première ne se couche pas, la seconde se fait payer par mieux.',
    retain: ['Checker derrière : mains qui gagnent au check sans se faire payer, et quelques mains fortes pour rester illisible.', 'Range bet : toute la range petit, seulement avec un gros avantage de range (pot 3-bet sur A♠7♦2♣ : 99 %).', 'Relancer le c-bet en position : valeur et semi-bluffs, environ 3 fois la mise ; les mains moyennes paient.', 'Barrels : chaque mise a une raison ; le triple barrel est polarisé.', 'Sizing géométrique : même fraction du pot à chaque rue pour arriver au tapis (environ 73 % en pot simple à 40 BB).', 'Contrôle du pot avec les mains moyennes, protection avec les mains fortes sur tableau humide.'],
    quiz: [
      { q: 'Au bouton sur K♦8♠3♣, tu as A♥5♣ (hauteur as). Le solveur…', o: ['mise toujours', 'checke le plus souvent', 'fait tapis', 'se couche'], a: 1, why: 'Il checke 64 % : la main gagne souvent au check et une mise ne ferait coucher que pire.' },
      { q: 'Quand le range bet marche-t-il ?', o: ['Sur un flop bas et connecté', 'Avec un gros avantage de range, comme un pot 3-bet sur A♠7♦2♣', 'Toujours', 'À plusieurs'], a: 1, why: 'L’adversaire a peu de mains qui supportent la mise.' },
      { q: 'Le hijack fait son c-bet sur K♦8♠3♣, tu es au bouton avec une paire de 8. Tu…', o: ['relances', 'paies', 'te couches', 'fais tapis'], a: 1, why: 'Une main moyenne paie : relancer ferait coucher pire et payer mieux.' },
      { q: 'Pot de 5,5 BB, 38 BB derrière. Pour arriver à tapis en trois mises égales, tu mises environ…', o: ['un tiers du pot', '73 % du pot', 'deux fois le pot', 'tapis au flop'], a: 1, why: '(1 + 2 × 0,73)³ ≈ 15 : le pot passe de 5,5 à environ 81,5 BB, tout le tapis.' },
      { q: 'Tu as 9♠9♦ sur 8♥7♥4♦ face à une range avec beaucoup d’overcards et de tirages. Tu…', o: ['checkes pour piéger', 'mises pour protéger et pour la valeur', 'te couches', 'mises un dixième du pot'], a: 1, why: 'Tableau humide : chaque carte gratuite donne de l’équité à l’adversaire.' },
      { q: 'Face à un range bet d’un tiers du pot, tu…', o: ['défends large : tu gardes environ 75 % de ta range', 'te couches souvent', 'relances tout', 'fais tapis'], a: 0, why: 'La mise est petite et l’adversaire mise beaucoup de mains faibles.' },
      { q: 'Taille d’une relance de c-bet en position ?', o: ['Le minimum', 'Environ 3 fois sa mise', '10 fois sa mise', 'Tapis toujours'], a: 1, why: 'Un peu plus sur un tableau humide.' },
      { q: 'Le contrôle du pot, c’est surtout pour…', o: ['les très grosses mains', 'les mains moyennes', 'les bluffs', 'les tirages'], a: 1, why: 'Avec une main forte, contrôler le pot laisse filer de la valeur.' }
    ]
  };

  L[30] = {
    minutes: 15,
    links: [{ href: '#cas', label: 'S’entraîner : cas concrets à la river' }, { href: '#apf', label: 'Après le flop : que faire ?' }],
    key: ['À la river, la valeur fine fait payer des mains plus faibles avec une main moyenne ; la block bet fixe le prix hors position ; la mise puis couche te fait payer, mais pas trop.', 'Hero call et hero fold : on sort de la règle de défense quand on a une vraie lecture. Et au club, savoir lire un snap call, accepter un cooler et ne pas confondre bad beat et erreur.'],
    sections: [
      { ask: 'C’est quoi la valeur fine ?', h: 'La valeur fine (thin value)', p: ['Miser à la river avec une main moyenne, parce que l’adversaire paiera encore avec des mains plus faibles. La règle : mise si tu bats plus de la moitié des mains qui paient.', 'Exemple du solveur : A♠7♦2♣, turn K♥, river 3♦, tout a été checké. Le bouton, avec une paire de rois faible, mise 64 % du temps : la grosse blinde a beaucoup de paires plus faibles qui paient.', 'Taille : petite, 25 à 40 % du pot. Une grosse mise ne se fait payer que par mieux.', 'Contre un récréatif qui paie large, la valeur fine rapporte beaucoup : c’est là que se gagne l’argent du club. Contre un nit qui ne paie qu’avec mieux, checke.'] },
      { ask: 'Une range fusionnée, c’est quoi ?', h: 'La range fusionnée (merge)', p: ['Une range de mise qui mélange les mains fortes et les mains moyennes, sans vrais bluffs. Elle s’oppose à la range polarisée (très fortes et bluffs) et ressemble à la linéaire.', 'Quand : contre un joueur qui paie trop. Il ne se couche pas, donc tes bluffs perdent ; mais il paie avec pire, donc tes mains moyennes gagnent à miser.', 'Exemple : contre une calling station à la river, mise petite avec top paire, paire moyenne correcte et mieux ; checke tes mains sans valeur au lieu de bluffer.', 'Contre un joueur qui se couche beaucoup, c’est l’inverse : polarise.'] },
      { ask: 'Et la block bet ?', h: 'La block bet (mise bloquante)', p: ['Tu es hors position à la river avec une main moyenne. Si tu checkes, l’adversaire peut miser gros et te mettre dans une décision difficile. Alors tu mises petit, 20 à 30 % du pot : tu fixes le prix.', 'Beaucoup de joueurs du club paient ta petite mise avec pire, et relancent rarement en bluff. Tu gagnes un peu de valeur et tu évites la grosse mise.', 'Le risque : un joueur agressif qui la lit comme faible et relance. Contre lui, préfère le check-call.', 'Garde-la pour les mains moyennes. Avec une très grosse main, mise plus gros ; avec rien, checke ou bluffe vraiment.'] },
      { ask: 'Miser puis se coucher, c’est pas contradictoire ?', h: 'Mise puis couche (bet-fold)', p: ['Tu mises pour la valeur, et tu prévois de te coucher si l’adversaire relance. Pas de contradiction : tu bats les mains qui paient, mais pas celles qui relancent.', 'Exemple : top paire, kicker moyen, à la river. Un récréatif paie avec ses paires plus faibles. S’il relance, c’est presque toujours deux paires ou mieux : couche-toi sans regret.', 'C’est le complément naturel de la valeur fine : petite mise, et couche face à une relance d’un joueur passif.', 'Contre un joueur très agressif qui relance en bluff, ton plan change : mise et paie, ou checke et paie.'] },
      { ask: 'Et check-call, check-fold ?', h: 'Check-call et check-fold', p: ['Check-call : tu checkes, et tu paies sa mise. Avec un attrape-bluffs (bluff catcher) : une main qui bat ses bluffs, mais pas sa valeur.', 'Check-fold : tu checkes, et tu te couches s’il mise. Avec une main qui ne bat aucune de ses mises, ou contre un joueur qui ne bluffe jamais.', 'Pour choisir, compare l’équité requise (33 % face à une mise du pot) à la part de bluffs dans sa ligne (chapitre 28). Contre un récréatif passif qui mise gros à la river : check-fold. Contre un agressif : check-call plus large.'] },
      { ask: 'Hero call, hero fold ?', h: 'Hero call et hero fold', p: ['Hero call : payer avec une main faible parce que tu lis un bluff. Exemple : pot de 12 BB, il fait tapis pour 12 BB. Il te faut 33 % d’équité : si tu penses qu’il bluffe plus d’une fois sur trois, paie, même avec une paire faible.', 'Il faut une vraie raison : une ligne qui n’a pas de sens pour la valeur, un tirage manqué évident, un joueur qui bluffe trop.', 'Hero fold : te coucher avec une main forte parce que tu lis la valeur. Exemple : un nit qui n’a jamais relancé de la soirée te relance la river : ta top paire, même avec un bon kicker, se couche.', 'Attention : la plupart des « hero » coûtent cher. Contre un joueur inconnu, reviens à la défense minimale (chapitre 18).'] },
      { ask: 'Induire un bluff, comment ?', h: 'Induire', p: ['Faire jouer l’adversaire à ta place : tu checkes une main forte pour qu’il bluffe, ou tu mises petit pour qu’il relance.', 'Contre un joueur agressif qui mise dès qu’on checke : checke ta main forte à la river, puis paie ou relance. Il bluffera avec des mains qui n’auraient jamais payé ta mise.', 'Contre un passif, n’essaie pas : il checkera derrière, et tu auras perdu ta valeur. Mise toi-même.'] },
      { ask: 'Et le snap call, le cooler ?', h: 'Snap call, cooler et bad beat', p: ['Snap call : payer instantanément. Au club, c’est souvent une main moyenne déjà décidée à payer : avec une très grosse main, la plupart des joueurs prennent le temps de réfléchir à la relance. Un snap call au flop ou à la turn montre souvent un tirage ou une paire moyenne.', 'Cooler : deux très grosses mains l’une contre l’autre, où la perte est inévitable. KK contre AA avant le flop, brelan contre brelan supérieur. Tu as bien joué, tu as perdu : ce n’est pas une erreur.', 'Bad beat : tu étais largement devant quand l’argent est entré, et l’adversaire touche. AA contre KK à tapis avant le flop : les rois gagnent environ 18 % du temps. Ça arrivera.', 'Pour ton mental (chapitre 47) : un cooler ou un bad beat ne se corrige pas. Ne change pas ton jeu après eux. Seules tes erreurs se travaillent.'] }
    ],
    mistake: 'Faire un hero call contre un joueur passif qui mise gros à la river : il bluffe très peu. Le « héros » finit souvent par payer la valeur.',
    retain: ['Valeur fine : mise petit (25 à 40 %) si tu bats plus de la moitié des mains qui paient.', 'Range fusionnée contre les stations, polarisée contre ceux qui se couchent.', 'Block bet : 20 à 30 % hors position avec une main moyenne, pour fixer le prix.', 'Mise puis couche face à la relance d’un joueur passif.', 'Hero call seulement avec une vraie lecture ; hero fold face au nit qui relance la river.', 'Induire contre les agressifs ; cooler et bad beat ne sont pas des erreurs.'],
    quiz: [
      { q: 'Valeur fine : tu mises si…', o: ['tu as les nuts', 'tu bats plus de la moitié des mains qui paient', 'l’adversaire est un nit', 'tu as un tirage'], a: 1, why: 'Contre un nit qui ne paie qu’avec mieux, checke.' },
      { q: 'Contre une calling station à la river, ta range de mise est…', o: ['polarisée, avec beaucoup de bluffs', 'fusionnée : valeur et mains moyennes, sans bluffs', 'vide', 'composée de bluffs seulement'], a: 1, why: 'Elle paie avec pire et ne se couche pas.' },
      { q: 'Tu mises top paire à la river, un récréatif passif relance. Tu…', o: ['relances', 'te couches le plus souvent', 'paies toujours', 'fais tapis'], a: 1, why: 'C’est le plan mise puis couche : sa relance est presque toujours deux paires ou mieux.' },
      { q: 'Pot de 12 BB, il fait tapis pour 12 BB. Pour un hero call, il doit bluffer plus de…', o: ['10 %', '33 %', '50 %', '75 %'], a: 1, why: '12 ÷ (12 + 12 + 12) = 33 %.' },
      { q: 'KK perd contre AA à tapis avant le flop. C’est…', o: ['une erreur', 'un cooler', 'un bad beat', 'un hero call'], a: 1, why: 'Deux très grosses mains : la perte était inévitable. Le bad beat, c’est quand KK gagne.' },
      { q: 'La block bet se fait…', o: ['en position avec une grosse main', 'hors de position avec une main moyenne, 20 à 30 % du pot', 'avec rien', 'toujours à tapis'], a: 1, why: 'Tu fixes le prix au lieu de subir une grosse mise.' },
      { q: 'Contre un joueur passif, induire un bluff en checkant ta grosse main…', o: ['marche très bien', 'ne marche pas : il checkera derrière', 'est obligatoire', 'se fait à tapis'], a: 1, why: 'Contre un passif, mise toi-même.' },
      { q: 'Hero fold : un nit qui n’a jamais relancé te relance la river. Avec top paire bon kicker…', o: ['tu paies', 'tu te couches', 'tu relances', 'tu fais tapis'], a: 1, why: 'Tu lis la valeur.' }
    ]
  };

  L[12].podcast = [
   [
    "J",
    "Salut Yo ! On m’a parlé d’open shove, de resteal, de cold quatre-bet… Encore des coups qu’on n’a pas vus ?"
   ],
   [
    "Y",
    "Salut ! Oui, sept coups d’avant le flop qu’il te manquait. On commence par l’open shove : tout le monde s’est couché, et au lieu d’ouvrir à deux blindes, tu fais tapis directement."
   ],
   [
    "J",
    "Pourquoi pas une ouverture normale ?"
   ],
   [
    "Y",
    "Avec dix blindes, ouvrir à deux, c’est déjà un cinquième de ton tapis. Si on te relance à tapis, tu dois payer avec presque tout. En faisant tapis toi-même, c’est l’autre qui doit décider. Il y a deux blindes et demie au milieu : même sans aucune équité, il suffirait que tout le monde se couche quatre fois sur cinq."
   ],
   [
    "J",
    "Et avec quelles mains ?"
   ],
   [
    "Y",
    "Les tables du chapitre trente-sept. À huit blindes, le bouton pousse presque la moitié des mains, la petite blinde plus des trois quarts."
   ],
   [
    "J",
    "Et le resteal ?"
   ],
   [
    "Y",
    "Un joueur ouvre au bouton pour voler. Toi, en grosse blinde, tu lui reprends le pot. Avec quinze à vingt-cinq blindes, ça se fait à tapis : par exemple quatre-quatre et mieux, as-neuf assortis, as-dix, roi-dame. Plus profond, c’est un trois-bet light."
   ],
   [
    "J",
    "Et le cold quatre-bet ?"
   ],
   [
    "Y",
    "Le cut-off ouvre, le bouton fait trois-bet, et toi, qui n’avais rien mis, tu quatre-bet. Range très serrée : dames et mieux, as-roi. Et au club, quand un joueur prudent fait ça, c’est presque toujours les as ou les rois."
   ],
   [
    "J",
    "En petite blinde, je peux juste compléter ?"
   ],
   [
    "Y",
    "Oui, contre une grosse blinde passive. Une demi-blinde pour un pot de trois : environ dix-sept pour cent d’équité suffisent. Avec des mains jouables trop faibles pour relancer. Mais contre une grosse blinde agressive, relance ou couche."
   ],
   [
    "J",
    "Et limper derrière un limper ?"
   ],
   [
    "Y",
    "C’est l’over-limp. Avec les petites paires et les connecteurs assortis, de préférence au bouton ou au cut-off. Tes mains fortes, elles, isolent. Et les dépareillées moyennes se couchent."
   ],
   [
    "J",
    "Notre ouverture à deux blindes au club, c’est un min-raise ?"
   ],
   [
    "Y",
    "Exactement. Le vol est bon marché : il suffit que tout le monde se couche quarante-quatre pour cent du temps. En échange, la grosse blinde a une belle cote et défend large."
   ],
   [
    "J",
    "Et payer un trois-bet au lieu de quatre-bet ?"
   ],
   [
    "Y",
    "Le flat call. En position, avec des mains qui jouent bien : valets à cinq-cinq, as-dix à as-dame assortis, les connecteurs assortis au bouton. Pas avec des mains dominées, et rarement sous quarante blindes."
   ],
   [
    "J",
    "Avant le quiz, Yo, on refait le calcul de l’open shove, tranquillement ?"
   ],
   [
    "Y",
    "Oui. Tu as dix grosses blindes au bouton, tout le monde s’est couché. Il y a deux grosses blindes et demie au milieu : la petite blinde, la grosse blinde et son ante. Tu fais tapis."
   ],
   [
    "J",
    "Je risque dix pour en gagner deux et demie."
   ],
   [
    "Y",
    "Voilà. Même si tu perdais à chaque fois qu’on te paie, il suffirait que les blindes se couchent huit fois sur dix. Et quand on te paie, tu as souvent trente à quarante pour cent. C’est pour ça que le bouton pousse près de la moitié de ses mains à dix grosses blindes."
   ],
   [
    "J",
    "Et pourquoi pas ouvrir à deux ?"
   ],
   [
    "Y",
    "Parce qu’à dix grosses blindes, deux, c’est vingt pour cent de ton tapis. Si on te relance à tapis, tu dois payer avec presque tout. Tu as perdu ta fold equity. En faisant tapis toi-même, c’est l’adversaire qui doit décider."
   ],
   [
    "J",
    "Et le cold quatre-bet au club ?"
   ],
   [
    "Y",
    "Rare, et presque toujours une très grosse main. Un joueur prudent qui entre à froid avec un quatre-bet, après une ouverture et un trois-bet, a presque toujours as-as ou roi-roi. Couche tes dames sans regret."
   ],
   [
    "J",
    "Et compléter en petite blinde, au club on peut ?"
   ],
   [
    "Y",
    "À table pleine, le limp est interdit. Mais quand tout le monde s’est couché jusqu’à la petite blinde, elle peut compléter face à la grosse blinde. C’est même souvent bien, contre une grosse blinde passive, avec des mains jouables mais trop faibles pour relancer. Contre une grosse blinde agressive, relance ou couche-toi."
   ],
   [
    "J",
    "Et le flat call d’un trois-bet, à quarante grosses blindes ?"
   ],
   [
    "Y",
    "Méfie-toi. Sous quarante, le quatre-bet est déjà un tapis, et payer te laisse un gros pot hors de position. Préfère tapis ou couche avec la plupart des mains, et garde le call pour les paires moyennes en position, avec assez de jetons derrière."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Neuf blindes au bouton, roi-neuf dépareillés, tout le monde s’est couché. Tu fais quoi ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Tapis."
   ],
   [
    "Y",
    "Oui. Deuxième question. Le cut-off ouvre, le bouton trois-bet, tu es en petite blinde avec les dames. Tu fais quoi ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Un cold quatre-bet."
   ],
   [
    "Y",
    "Bravo. À bientôt !"
   ]
  ];

  L[27].podcast = [
   [
    "J",
    "Salut Yo ! Checker derrière, range bet, triple barrel… On parle du flop et de la turn aujourd’hui ?"
   ],
   [
    "Y",
    "Salut ! Oui, six coups qui manquaient. D’abord, checker derrière : l’adversaire checke, et toi, le dernier à parler, tu checkes aussi."
   ],
   [
    "J",
    "C’est pas un peu faible ?"
   ],
   [
    "Y",
    "Non, c’est un choix. Sur roi, huit, trois, le bouton du solveur checke quatre fois sur dix. Avec seulement la hauteur as, plus de six fois sur dix : sa main gagne souvent au check, et une mise ne ferait coucher que pire."
   ],
   [
    "J",
    "Et le range bet ?"
   ],
   [
    "Y",
    "Miser toute sa range, petit. Seulement avec un gros avantage de range. En pot trois-bet, la grosse blinde du solveur mise quatre-vingt-dix-neuf pour cent du temps sur as, sept, deux. Mais sur huit, sept, quatre, jamais : le bouton y checke environ la moitié de ses mains."
   ],
   [
    "J",
    "Je peux relancer un c-bet en position ?"
   ],
   [
    "Y",
    "Oui. Le hijack ouvre, tu paies au bouton, il mise un tiers du pot sur roi, huit, trois. Le solveur relance presque une fois sur cinq. Avec la valeur et les tirages. Les mains moyennes, elles, paient."
   ],
   [
    "J",
    "Et le double barrel, le triple barrel ?"
   ],
   [
    "Y",
    "Miser deux ou trois rues de suite. Chaque mise a besoin d’une raison : la valeur, ou un bluff qui a encore de l’équité. Le triple barrel est polarisé : grosses mains et bluffs. La top paire, elle, checke souvent la river."
   ],
   [
    "J",
    "Et contre une calling station ?"
   ],
   [
    "Y",
    "Pas de triple barrel en bluff : elle paie. Garde tes trois mises pour la valeur."
   ],
   [
    "J",
    "Comment je choisis mes tailles pour arriver à tapis ?"
   ],
   [
    "Y",
    "Le sizing géométrique : la même fraction du pot à chaque rue. Pot de cinq blindes et demie, trente-huit derrière : trois mises d’environ trois quarts du pot, et tu es à tapis à la river. Si tu as checké le flop, il faut presque une fois et demie le pot à chaque fois."
   ],
   [
    "J",
    "Et le contrôle du pot ?"
   ],
   [
    "Y",
    "Avec une main moyenne, tu checkes une rue pour garder le pot petit. Paire moyenne à la turn sur roi, huit, trois : le solveur checke plus de quatre fois sur cinq."
   ],
   [
    "J",
    "Et miser pour protéger ?"
   ],
   [
    "Y",
    "Oui, sur les tableaux humides. Neuf-neuf sur huit, sept, quatre contre as-roi : six outs, environ vingt-quatre pour cent jusqu’à la river. Ne lui donne pas la carte gratuite. Sur un tableau sec, il y a peu à protéger."
   ],
   [
    "J",
    "Avant le quiz, Yo : le contrôle du pot, je le fais trop, je crois."
   ],
   [
    "Y",
    "C’est fréquent. Le contrôle du pot, c’est pour les mains moyennes : une paire moyenne, une top paire avec un petit kicker. Tu checkes une rue, souvent la turn, pour arriver à la river à bon prix."
   ],
   [
    "J",
    "Et avec top paire bon kicker ?"
   ],
   [
    "Y",
    "Là, ce n’est plus du contrôle, c’est laisser filer de la valeur. En pot simple, top paire bon kicker mise. Surtout au club, où on te paie avec des mains plus faibles."
   ],
   [
    "J",
    "Et le double barrel, je le fais quand ?"
   ],
   [
    "Y",
    "Quand la turn te donne une raison. Une carte haute sur un tableau bas, qui aide ta range d’ouvreur. Ou une carte qui donne de l’équité à ton tirage. Pas quand la turn complète les tirages de l’adversaire et que tu n’en as pas."
   ],
   [
    "J",
    "Et le triple barrel en bluff ?"
   ],
   [
    "Y",
    "Contre une calling station, jamais : elle paie. Contre un joueur prudent qui a payé deux fois sur un tableau qui s’est complété, parfois. Mais il te faut une vraie carte à représenter."
   ],
   [
    "J",
    "Et le sizing géométrique, tu peux me le redire simplement ?"
   ],
   [
    "Y",
    "Avec une très grosse main, tu veux mettre tout ton tapis en trois mises. Tu mises la même fraction du pot à chaque rue. À quarante grosses blindes, après une ouverture payée, environ trois quarts du pot à chaque fois, et tu arrives au tapis à la river. Si tu as checké une rue, il faut miser plus gros ensuite."
   ],
   [
    "J",
    "Et la protection ?"
   ],
   [
    "Y",
    "Sur un tableau humide, avec une overpaire, mise gros pour faire payer les tirages pendant qu’ils sont derrière. Sur un tableau sec, l’adversaire a peu d’outs : rien à protéger, tu peux checker."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. En pot trois-bet, sur as, sept, deux, la grosse blinde mise quelle part de sa range ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Presque tout, petit."
   ],
   [
    "Y",
    "Exact. Deuxième question. Paire moyenne à la turn, tableau sec, en position. Tu mises ou tu checkes ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Je checke : contrôle du pot."
   ],
   [
    "Y",
    "Bravo. À bientôt !"
   ]
  ];

  L[30].podcast = [
   [
    "J",
    "Salut Yo ! Valeur fine, block bet, hero call… Aujourd’hui, c’est la river ?"
   ],
   [
    "Y",
    "Salut ! Oui, les coups de river qu’on n’avait pas encore vus. On commence par la valeur fine : tu mises une main moyenne, parce que l’adversaire paiera encore avec pire."
   ],
   [
    "J",
    "Comment je sais si c’est assez fort ?"
   ],
   [
    "Y",
    "Mise si tu bats plus de la moitié des mains qui paient. Le solveur, avec une petite paire de rois après un coup checké, mise près de deux fois sur trois. Et petit : un quart à deux cinquièmes du pot. Contre un récréatif qui paie tout, c’est là que se gagne l’argent du club."
   ],
   [
    "J",
    "Et une range fusionnée ?"
   ],
   [
    "Y",
    "Une range de mise sans vrais bluffs : les mains fortes et les moyennes ensemble. Contre une calling station : elle ne se couche pas, mais elle paie avec pire."
   ],
   [
    "J",
    "La block bet, c’est quoi ?"
   ],
   [
    "Y",
    "Hors position, avec une main moyenne, tu mises petit, un quart du pot, pour fixer le prix. Sinon, l’adversaire peut miser gros. Au club, beaucoup paient ta petite mise avec pire, et relancent rarement en bluff."
   ],
   [
    "J",
    "Et miser puis se coucher ?"
   ],
   [
    "Y",
    "Tu mises top paire pour la valeur. Un récréatif passif relance : c’est presque toujours deux paires ou mieux. Tu te couches sans regret. Tu bats ceux qui paient, pas ceux qui relancent."
   ],
   [
    "J",
    "Et le hero call ?"
   ],
   [
    "Y",
    "Payer avec une main faible parce que tu lis un bluff. Pot de douze blindes, il fait tapis pour douze : il te faut un tiers d’équité. S’il bluffe plus d’une fois sur trois, paie. Mais il faut une vraie raison, pas une intuition."
   ],
   [
    "J",
    "Et l’inverse ?"
   ],
   [
    "Y",
    "Le hero fold. Un nit qui n’a rien relancé de la soirée te relance la river : couche ta top paire."
   ],
   [
    "J",
    "Et induire ?"
   ],
   [
    "Y",
    "Contre un agressif, checke ta main forte à la river : il bluffera avec des mains qui n’auraient jamais payé. Contre un passif, n’essaie pas : mise toi-même."
   ],
   [
    "J",
    "Et quand quelqu’un paie tout de suite ?"
   ],
   [
    "Y",
    "Le snap call. Au club, c’est souvent une main moyenne déjà décidée. Avec un monstre, la plupart réfléchissent à relancer."
   ],
   [
    "J",
    "Et quand je perds rois contre as ?"
   ],
   [
    "Y",
    "C’est un cooler : perte inévitable, pas une erreur. Et le bad beat, c’est quand les rois gagnent : environ dix-huit pour cent du temps. Ni l’un ni l’autre ne se corrige. Ne change pas ton jeu après."
   ],
   [
    "J",
    "Avant le quiz, Yo : la valeur fine, c’est vraiment là que se gagne l’argent du club ?"
   ],
   [
    "Y",
    "Oui. Les joueurs du club paient beaucoup à la river avec des paires moyennes. Chaque fois que tu checkes une main qui bat la plupart de leurs payes, tu laisses des jetons."
   ],
   [
    "J",
    "Un exemple ?"
   ],
   [
    "Y",
    "Tu as as-dix sur dix, sept, quatre, deux, neuf. Tu as misé le flop et la turn, un récréatif a payé deux fois. À la river, il paie avec ses dix plus faibles, ses sept, ses neuf. Tu mises petit, un quart à deux cinquièmes du pot. Une grosse mise ne se ferait payer que par mieux."
   ],
   [
    "J",
    "Et s’il relance ma petite mise ?"
   ],
   [
    "Y",
    "Un récréatif passif qui relance la river a presque toujours deux paires ou mieux. Tu te couches sans regret. C’est le « mise puis couche »."
   ],
   [
    "J",
    "Et la block bet ?"
   ],
   [
    "Y",
    "Tu es hors de position avec une main moyenne. Si tu checkes, il peut miser gros. Alors tu mises petit, vingt à trente pour cent du pot : tu fixes le prix. Repère du club : vingt à trente-trois pour cent. Mais contre un agressif qui relance tout ce qui est petit, préfère le check-call."
   ],
   [
    "J",
    "Et le hero call ?"
   ],
   [
    "Y",
    "Il faut une vraie raison : une ligne qui n’a aucun sens pour la valeur, un tirage manqué évident, un joueur que tu as déjà vu bluffer. Sans raison, c’est un call cher. Au club, la plupart des grosses mises à la river sont de la valeur."
   ],
   [
    "J",
    "Et après un cooler, je fais quoi ?"
   ],
   [
    "Y",
    "Rien de spécial. Roi-roi contre as-as, ce n’est pas une erreur. Ne change pas ton jeu après. Seules tes erreurs se travaillent."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. Tu mises top paire à la river, un passif relance. Tu fais quoi ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Je me couche."
   ],
   [
    "Y",
    "Oui. Deuxième question. Rois contre as, tu perds. Erreur, cooler ou bad beat ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Cooler."
   ],
   [
    "Y",
    "Bravo. À bientôt !"
   ]
  ];

  L[39] = {
    minutes: 16, sit: 'bulle', range: { type: 'callshove', pos: 'BB', opener: 'SB', bb: 10, bubble: 'moyen' },
    links: [{ href: '#ranges', label: 'Ma range › 🫧 Bulle (tapis moyen, gros ou petit)' }, { href: '#situations', label: 'Exercices : Jouer la bulle' }, { href: '#lecon-38', label: 'Chapitre 38 : L’ICM complet' }],
    key: ['À la bulle, les jetons ne valent plus des euros : perdre ton tapis te coûte bien plus que doubler ne te rapporte. C’est ce qui oblige à resserrer.', 'Tout dépend de ton tapis : le tapis moyen resserre fort, le gros tapis attaque, le petit tapis joue tapis ou fold.', 'On resserre surtout ce qui fait risquer son tapis : payer un tapis, défendre, répondre à un 3-bet. On resserre peu ses ouvertures en fin de table.', 'Les premières mains jetées : petites paires, as faibles, assorties moyennes, dépareillées « jolies » (KJ, QJ, AT) ; et plus aucun 3-bet de bluff.'],
    sections: [
      { ask: 'Pourquoi la bulle change tout ?', h: 'Les jetons ne valent plus des euros', p: ['Tant que personne n’est payé, sortir te coûte tout ton prix possible, alors que doubler ne double pas ce que tu vas toucher. C’est l’ICM du chapitre 38 : un jeton perdu vaut plus qu’un jeton gagné.', 'On le mesure avec le « bubble factor » : il te faut 1,5 à 2 fois plus d’avantage qu’en temps normal pour risquer ton tapis quand tu es dans la moyenne. Une paye qui demandait 40 % d’équité en jetons en demande alors 50 à 55 %.', 'La bulle commence un peu avant le dernier joueur à sortir : dès qu’il ne reste que quelques éliminations avant les places payées, et à chaque palier important (table finale, gros saut de prix).'] },
      { ask: 'Quel est mon rôle selon mon tapis ?', h: 'Gros, moyen ou petit tapis', p: ['Gros tapis (nettement au-dessus de la moyenne) : tu peux perdre un coup sans danger, les autres non. Tu ouvres et sur-relances plus large en fin de table, surtout contre les tapis moyens qui ne peuvent pas te payer.', 'Tapis moyen : c’est toi qui as le plus à perdre. Tu ne peux pas te permettre de sauter avant les petits tapis. C’est toi qui resserres le plus, surtout tes payes.', 'Petit tapis (moins de 15 BB) : tu joues tapis ou fold avec les tables du chapitre 37. Tu continues de pousser — les autres se couchent davantage — et tu paies un peu moins large.'] },
      { ask: 'Concrètement, quelles mains je jette en tapis moyen ?', h: 'Tes ouvertures : début de table resserré, fin de table presque inchangée', p: ['Exemple avec la range du club à 30 BB. UTG : tu passes de 17,6 % à 7,4 % des mains ; tu jettes les paires 77 à 22, A9s à A3s, KJs, KTs, K9s, QJs, QTs, Q9s, JTs, J9s, T9s, AJo, ATo et KJo.', 'Hijack : de 22,5 % à 12,2 % ; tu jettes 55 à 22, A8s à A2s, K9s, K8s, QTs, Q9s, Q8s, JTs, J9s, J8s, T9s, T8s, 98s, 87s, A9o, KTo et QJo.', 'Cut-off : de 28,2 % à 18,4 % ; tu jettes 22, A4s à A2s, K8s, K7s, Q8s, Q7s, J8s, J7s, T8s, T7s, 98s, 97s, 87s, 86s, 76s, A8o, K9o, QJo, QTo et JTo.', 'Bouton et petite blinde : rien ne change (35,1 %). Les blindes aussi ont peur de sauter : le vol reste rentable.', 'La logique : on garde les mains qui gagnent souvent un gros pot et on jette celles qui gagnent de petits pots ou se font dominer — petites paires (qui ratent le brelan 88 % du temps), as faibles, assorties moyennes, dépareillées « jolies » comme KJ ou QJ.'] },
      { ask: 'Et face à une relance ?', h: 'Défendre à la bulle : la plus grosse coupe', p: ['Fini les 3-bets de bluff : tu ne sur-relances plus qu’avec 99 et plus, AK, AQ, AJs et KQs.', 'Fini les payes « pour voir » : les petites paires, les as faibles assortis, les assorties moyennes et les dépareillées faibles partent à la poubelle.', 'Dans les blindes, rien de neuf au club : sous 40 BB, on ne paie déjà plus une relance depuis les blindes, on pousse ou on se couche.', 'Au bouton face au cut-off, avec la range du club à 30 BB : de 15,4 % à 8,3 % des mains. Tu jettes 88, 77, 66, 44, 33, ATs à A2s, KJs, QJs, QTs, J9s et AJo.'] },
      { ask: 'Et payer un tapis ?', h: 'Payer un tapis : là où l’ICM frappe le plus', p: ['C’est la décision la plus touchée, parce que tu risques tout pour un gain limité. En tapis moyen, tu ne gardes qu’environ la moitié de tes payes habituelles, les plus fortes.', 'Exemple : 10 BB, la petite blinde pousse, tu es en grosse blinde. Hors bulle, tu paies 59 % des mains ; à la bulle, 33 %. Tu jettes les rois et dames faibles (K4s, Q7s, K8o, Q9o…), les as faibles dépareillés (A5o à A2o), les connecteurs (87s, T9o, JTo).', 'Face au tapis du bouton à 15 BB : de 28 % à 15 %. Tu jettes A7s à A2s, A9o à A4o, K9s, K8s, KTo, QJo, JTs et les petites paires 44 à 22.', 'Exception : en gros tapis face à un petit tapis, tu peux presque payer comme d’habitude (85 % de tes payes) : le perdre ne te met pas en danger.'] },
      { ask: 'Et si on me 3-bet ?', h: 'Face au 3-bet', p: ['En tapis moyen à la bulle, tu 4-bets seulement QQ, KK, AA et AK. Plus de 4-bet bluff avec A5s.', 'Tu paies JJ, TT, AQs, et c’est presque tout. Exemple au bouton face au 3-bet des blindes : de 15 % à 7 % des mains ; tu jettes ATs, A5s, A4s, KJs, QJs, JTs, T9s, 98s, 87s, 88, 77, 66 et 55.'] },
      { ask: 'Et quand je suis gros tapis ?', h: 'Le gros tapis met la pression', p: ['Tu ouvres plus large en fin de table, avec 60 BB : au bouton de 56 % à 63 % (Q3s, J5s, K6o, Q7o…), au cut-off de 37 % à 43 % (K4s, Q6s, K8o, A5o…).', 'Tes cibles : les tapis moyens, qui doivent se coucher. Évite au contraire les autres gros tapis : un coup contre eux peut te faire redescendre.', 'Tu paies à peine moins, mais tu évites les payes dépareillées faibles en fin de table.'] },
      { ask: 'Et en petit tapis ?', h: 'Le petit tapis', p: ['Sous 15 BB, tu joues tapis ou fold. Pousse comme d’habitude, voire un peu plus large : à la bulle, on te paie moins.', 'Paie un peu moins large qu’en temps normal (environ les trois quarts de tes payes) : d’autres petits tapis risquent de sauter avant toi.', 'Ne te laisse pas « mourir » aux blindes : pousser à 8 BB vaut mieux que d’attendre d’en avoir 3.'] },
      { ask: 'Et une fois dans l’argent ?', h: 'Après la bulle', p: ['Dès que la bulle éclate, la pression retombe : les petits tapis poussent, les tapis moyens rouvrent leurs ranges. Reprends ta range normale, puis resserre de nouveau à l’approche de chaque gros palier, surtout à la table finale (chapitre 41).', 'Au club, beaucoup de joueurs se crispent à l’approche des places payées sans savoir pourquoi : vole leurs blindes. À l’inverse, ceux qui paient tout restent des cibles pour la valeur, pas pour le bluff.'] }
    ],
    mistake: 'Payer un tapis à la bulle, en tapis moyen, avec une main qui serait un « call » en temps normal (A5o, K9s, 44) : tu risques ta place payée pour quelques jetons.',
    retain: ['Tapis moyen : il te faut 1,5 à 2 fois plus d’avantage pour risquer ton tapis.', 'On resserre d’abord les payes de tapis, les défenses et les réponses au 3-bet ; peu les ouvertures en fin de table.', 'Mains jetées en premier : petites paires, as faibles, assorties moyennes, dépareillées comme KJ, QJ, AT ; plus de 3-bet de bluff.', 'Gros tapis : ouvre plus large en fin de table contre les tapis moyens. Petit tapis : continue de pousser, paie un peu moins.', 'Dans Ma range, le bouton « 🫧 Bulle » montre la range resserrée et les mains qui changent.'],
    quiz: [
      { q: 'À la bulle, quel tapis doit resserrer le plus ?', o: ['Le plus gros tapis', 'Le tapis moyen', 'Le plus petit tapis', 'Personne'], a: 1, why: 'C’est lui qui a le plus à perdre : il peut sauter avant les petits tapis.' },
      { q: 'Tapis moyen, 10 BB en grosse blinde, la petite blinde pousse. Tu as A4o. Hors bulle tu paies. À la bulle ?', o: ['Je paie quand même', 'Je me couche', 'Je sur-relance', 'Ça dépend de la couleur'], a: 1, why: 'Les as faibles dépareillés font partie des payes qu’on jette en premier à la bulle.' },
      { q: 'Quelles mains disparaissent en premier de tes ouvertures en début de table ?', o: ['AA, KK', 'Les petites paires, les as faibles et les dépareillées comme KJ ou QJ', 'AK et AQ', 'Aucune'], a: 1, why: 'Elles gagnent de petits pots et perdent les gros : à la bulle, elles ne valent plus le risque.' },
      { q: 'Tu es le plus gros tapis, au bouton, deux tapis moyens en blinde. Tu…', o: ['ouvres plus large qu’à l’habitude', 'te couches avec tout sauf les paires', 'limpes', 'attends la fin de la bulle'], a: 0, why: 'Les tapis moyens ne peuvent pas te payer : c’est le moment de voler.' },
      { q: 'En tapis moyen à la bulle, ton 3-bet de bluff avec A5s…', o: ['reste une bonne idée', 'disparaît : tu ne sur-relances plus que pour la valeur', 'devient un tapis', 'devient une paye'], a: 1, why: 'Si on te 4-bet, tu dois te coucher et tu as perdu des jetons précieux ; la bulle supprime ces bluffs.' },
      { q: 'Ce que la bulle touche le moins, c’est…', o: ['payer un tapis', 'défendre sa grosse blinde', 'ouvrir au bouton', 'répondre à un 3-bet'], a: 2, why: 'Au bouton, les blindes ont peur elles aussi : le vol reste rentable.' },
      { q: 'Tapis moyen à la bulle, face au 3-bet : tu paies…', o: ['toutes tes paires', 'JJ, TT, AQs, et c’est presque tout', 'rien', 'tout ce qui est assorti'], a: 1, why: 'Et 4-bet seulement QQ+, AK.' },
      { q: 'Petit tapis à la bulle : attendre d’avoir 3 BB pour pousser…', o: ['est la bonne stratégie', 'est une erreur : pousse à 8 BB plutôt', 'est obligatoire', 'dépend de la couleur'], a: 1, why: 'À 3 BB, plus personne ne se couche.' }
    ]
  };

  L[39].podcast = [
    ['J', 'Salut Yo ! Ce soir, je veux parler de la bulle. Au club comme en ligne, quand on approche des places payées, je ne sais jamais quoi jeter. Je joue soit trop serré, soit comme d’habitude.'],
    ['Y', 'Salut ! Bonne question, parce que c’est là que beaucoup de joueurs perdent leur tournoi. On va voir pourquoi la bulle change tout, puis ce que tu fais selon ton tapis, et surtout quelles mains tu jettes.'],
    ['J', 'Alors, pourquoi ça change tout ?'],
    ['Y', 'Parce qu’à la bulle, tes jetons ne valent plus des euros. Si tu sautes juste avant les places payées, tu perds tout ce que tu pouvais toucher. Si tu doubles, tu ne doubles pas ce que tu vas gagner. Un jeton perdu vaut plus qu’un jeton gagné.'],
    ['J', 'C’est l’ICM du chapitre trente-huit ?'],
    ['Y', 'Exactement. Et on le résume avec un chiffre : le bubble factor. Pour un tapis moyen, il est de un et demi à deux. Ça veut dire qu’il te faut une fois et demie à deux fois plus d’avantage qu’en temps normal pour risquer ton tapis.'],
    ['J', 'Concrètement ?'],
    ['Y', 'Une paye qui demandait quarante pour cent de chances de gagner en temps normal en demande cinquante, voire cinquante-cinq, à la bulle. Beaucoup de payes deviennent des folds.'],
    ['J', 'Et ça commence quand, la bulle ?'],
    ['Y', 'Un peu avant le dernier joueur à sortir. Dès qu’il ne reste que quelques éliminations avant l’argent. Et ça revient à chaque gros palier : la table finale, un gros saut de prix.'],
    ['J', 'D’accord. Et tu disais que ça dépend du tapis ?'],
    ['Y', 'Oui, c’est le point le plus important. Il y a trois rôles. Le gros tapis, nettement au-dessus de la moyenne. Le tapis moyen. Et le petit tapis, sous quinze blindes.'],
    ['J', 'Qui doit se méfier le plus ?'],
    ['Y', 'Le tapis moyen. C’est contre-intuitif, mais c’est lui qui a le plus à perdre : il peut sauter avant les petits tapis, et il ne gagne presque rien à doubler. Le gros tapis, lui, peut perdre un coup sans danger. Et le petit tapis est déjà presque éliminé : il doit prendre des risques.'],
    ['J', 'Bon. Je suis tapis moyen, trente blindes. Qu’est-ce que je jette quand j’ouvre ?'],
    ['Y', 'En début de table, beaucoup de choses. Avec la range du club, en UTG, tu passes d’environ dix-huit à sept pour cent des mains. Tu jettes toutes les paires de sept-sept à deux-deux, les as assortis d’as-neuf à as-trois, les assorties comme roi-valet, dame-valet ou valet-dix, et as-valet, as-dix et roi-valet dépareillés.'],
    ['J', 'Même as-valet ?'],
    ['Y', 'Même as-valet dépareillé en début de table. C’est une main qui gagne de petits pots et qui perd les gros, souvent dominée par as-dame ou as-roi. À la bulle, tu ne veux pas de ce genre de problème.'],
    ['J', 'Et plus tard dans le tour ?'],
    ['Y', 'Au hijack, d’environ vingt-deux à douze pour cent : tu jettes les paires de cinq-cinq à deux-deux, les as assortis d’as-huit à as-deux, valet-dix et neuf-huit assortis, roi-dix et dame-valet dépareillés. Au cut-off, d’environ vingt-huit à dix-huit : deux-deux, les petits as assortis, les assorties moyennes comme huit-sept ou sept-six, dame-valet et valet-dix dépareillés.'],
    ['J', 'Et au bouton ?'],
    ['Y', 'Rien ne change. Au bouton et en petite blinde, tu continues de voler. Les blindes aussi ont peur de sauter : elles se couchent plus souvent. Le vol reste rentable.'],
    ['J', 'Il y a une logique derrière tout ça ?'],
    ['Y', 'Oui. Tu gardes les mains qui gagnent souvent un gros pot, et tu jettes celles qui gagnent de petits pots ou se font dominer. Les petites paires, qui ratent le brelan presque neuf fois sur dix. Les as faibles. Les assorties moyennes. Et les dépareillées qui ont l’air jolies : roi-valet, dame-valet, as-dix.'],
    ['J', 'Et quand quelqu’un a ouvert avant moi ?'],
    ['Y', 'Là, c’est la plus grosse coupe. Deux règles. Un : plus de trois-bet de bluff. Tu ne sur-relances qu’avec neuf-neuf et plus, as-roi, as-dame, as-valet assorti et roi-dame assorti. Deux : plus de payes pour voir.'],
    ['J', 'Un exemple ?'],
    ['Y', 'Tu es au bouton avec trente blindes, le cut-off ouvre. En temps normal, avec la range du club, tu joues environ quinze pour cent des mains. À la bulle, en tapis moyen, à peine huit. Tu jettes les paires de huit-huit à trois-trois, tous les as assortis d’as-dix à as-deux, roi-valet et dame-valet assortis, et as-valet dépareillé. Et en grosse blinde, rien de neuf au club : sous quarante blindes, tu ne paies déjà plus, tu pousses ou tu te couches.'],
    ['J', 'Ça fait beaucoup !'],
    ['Y', 'Oui, et c’est normal : en défense, tu joues souvent hors de position contre une main déjà forte. À la bulle, ces coups coûtent cher.'],
    ['J', 'Et payer un tapis ?'],
    ['Y', 'C’est là que l’ICM frappe le plus. Tu risques tout pour un gain limité. En tapis moyen, tu ne gardes qu’environ la moitié de tes payes habituelles, les plus fortes.'],
    ['J', 'Avec des chiffres ?'],
    ['Y', 'Tu as dix blindes en grosse blinde, la petite blinde fait tapis. En temps normal, tu paies presque six mains sur dix. À la bulle, en tapis moyen, une sur trois. As-quatre dépareillé, roi-huit, dame-neuf, valet-dix, huit-sept assorti : poubelle.'],
    ['J', 'Et face au bouton ?'],
    ['Y', 'Face au tapis du bouton à quinze blindes, tu passes de vingt-huit à quinze pour cent. Tu jettes les as de sept à deux, assortis ou non, roi-neuf, roi-huit, roi-dix dépareillé, dame-valet, valet-dix, et les petites paires.'],
    ['J', 'Il y a des exceptions ?'],
    ['Y', 'Une grosse : quand tu es gros tapis face à un petit tapis. Le perdre ne te met pas en danger. Là, tu paies presque comme d’habitude.'],
    ['J', 'Et si on me trois-bète ?'],
    ['Y', 'En tapis moyen, tu quatre-bètes seulement dame-dame, roi-roi, as-as et as-roi. Plus de quatre-bet bluff avec as-cinq assorti. Tu paies valet-valet, dix-dix et as-dame assorti. Le reste, tu te couches.'],
    ['J', 'Et maintenant, je suis le plus gros de la table.'],
    ['Y', 'Alors c’est toi qui mets la pression. En fin de table, tu ouvres plus large : avec soixante blindes, au bouton, de cinquante-six à soixante-trois pour cent des mains, au cut-off de trente-sept à quarante-trois. Tes cibles : les tapis moyens. Ils ne peuvent pas te payer.'],
    ['J', 'Et les autres gros tapis ?'],
    ['Y', 'Évite-les. Un gros coup contre eux peut te faire redescendre au rang de tapis moyen. Et tu continues d’éviter les payes dépareillées faibles en fin de table.'],
    ['J', 'Et le petit tapis ?'],
    ['Y', 'Sous quinze blindes, c’est tapis ou fold avec les tables du chapitre trente-sept. Tu continues de pousser, même un peu plus large : à la bulle, on te paie moins. Mais tu paies un peu moins large, environ les trois quarts de tes payes : d’autres petits tapis peuvent sauter avant toi.'],
    ['J', 'Je peux attendre que les autres sautent ?'],
    ['Y', 'Un peu, mais ne te laisse pas mourir aux blindes. Pousser à huit blindes vaut bien mieux qu’attendre d’en avoir trois : plus personne ne se couchera.'],
    ['J', 'Et une fois qu’on est dans l’argent ?'],
    ['Y', 'La pression retombe. Les petits tapis poussent, les tapis moyens rouvrent leurs ranges. Reprends ta range normale, puis resserre de nouveau à l’approche de chaque gros palier, surtout à la table finale.'],
    ['J', 'Et au club ?'],
    ['Y', 'Au club, beaucoup de joueurs se crispent à l’approche des places payées sans savoir pourquoi. Vole leurs blindes. Par contre, ceux qui paient tout restent des cibles pour la valeur, pas pour le bluff.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. À la bulle, quel tapis doit resserrer le plus ?'],
    ['P', 5],
    ['J', 'Le tapis moyen.'],
    ['Y', 'Bravo. Deuxième question. Tapis moyen, dix blindes en grosse blinde, la petite blinde fait tapis. Tu as as-quatre dépareillé.'],
    ['P', 5],
    ['J', 'Je me couche.'],
    ['Y', 'Parfait. Troisième question. Tu es le plus gros tapis, au bouton, avec deux tapis moyens en blinde. Tu fais quoi ?'],
    ['P', 5],
    ['J', 'J’ouvre plus large que d’habitude.'],
    ['Y', 'Exactement. On résume. Le tapis moyen serre le plus. On resserre d’abord les payes de tapis, les défenses et les réponses au trois-bet. On jette les petites paires, les as faibles, les assorties moyennes et les dépareillées jolies. Le gros tapis attaque, le petit tapis pousse. Et dans Ma range, le bouton Bulle te montre exactement les mains qui changent. À bientôt !']
  ];

  L[40] = {
    minutes: 12,
    links: [{ href: '#classement', label: 'Club › Championnat' }, { href: '#tournoi', label: 'Club › Tournoi du club (tête mise à prix)' }, { href: '#mainsclub', label: 'Club › Mains du club' }, { href: '#lecon-3', label: 'Chapitre 3 : Le club' }],
    key: ['Deux tournois comptent pour le championnat : le mercredi, chaque semaine, et le deep du vendredi, une fois par mois, avec des points multipliés par 1,5.', 'Barème : le 1er marque autant de points qu’il y a de joueurs, le 2e un de moins… le dernier 1 point, et les 3 premiers ont un bonus podium de 5, 3 et 1 points. Qui sort la tête mise à prix gagne 2 points de plus.', 'Les règles du club changent ta façon de jouer : pas de limp sauf en tête-à-tête, pas de défense de blinde sous 40 BB, et la range d’ouverture du club.'],
    sections: [
      { ask: 'Quels tournois comptent ?', h: 'Le mercredi et le deep du vendredi', p: ['Le tournoi du mercredi se joue chaque semaine. Le deep du vendredi se joue une fois par mois, avec des tapis plus profonds : on joue plus de coups après le flop, et la range d’ouverture du club (40 BB et plus) sert plus longtemps.', 'Les deux comptent pour le championnat. Au deep, les points de place sont multipliés par 1,5. Un tournoi « hors championnat » ne rapporte aucun point.', 'Les jetons du club : 25, 100, 500, 1 000 et 5 000. Il n’y a pas de jeton de 50 : les blindes sont arrondies au plus petit jeton encore en jeu. Le minuteur du club règle la structure niveau par niveau.'] },
      { ask: 'Comment se comptent les points ?', h: 'Le barème du championnat', p: ['Le 1er marque autant de points qu’il y a de joueurs, le 2e un de moins, et ainsi de suite jusqu’au dernier, qui marque 1 point. En plus, bonus podium : +5 au 1er, +3 au 2e, +1 au 3e. Exemple à 14 joueurs : le 1er marque 14 + 5 = 19 points, le 3e 12 + 1 = 13, le 14e 1.', 'Au deep, les points de place sont multipliés par 1,5, le bonus podium reste le même : à 14 joueurs, le 1er marque 21 + 5 = 26 points, le 3e 18 + 1 = 19.', 'Chaque place gagnée ne vaut qu’un point (1,5 au deep), mais le podium rapporte gros. Gagner rapporte beaucoup plus que grappiller des places : à 16 joueurs, le vainqueur marque 16 + 5 = 21 points, le 8e seulement 9. Joue pour gagner, pas pour survivre.', 'Les 3 premiers du classement de l’année sont récompensés. Si la saison a commencé avant l’appli, le classement se reprend à la main (Club › Championnat).'] },
      { ask: 'Et la tête mise à prix ?', h: 'La tête mise à prix', p: ['Celui qui élimine la tête mise à prix gagne 2 points de plus. La tête mise à prix, c’est le vainqueur du tournoi précédent du même type : celui du dernier mercredi pour le mercredi, celui du dernier deep pour le deep.', 'S’il est absent, c’est le 2e de ce tournoi, puis le 3e, et ainsi de suite. L’appli la choisit toute seule d’après les inscrits et l’affiche en haut du tournoi.', 'Quand la tête mise à prix fait tapis sur toi, les 2 points valent deux places (un peu plus d’une au deep) : tu peux payer d’un cran plus large qu’en temps normal, pas davantage. Une main qui se couche largement reste un fold.', 'Si c’est toi la tête mise à prix, attends-toi à être payé plus large : pousse un peu plus serré, et mise plus gros pour la valeur.'] },
      { ask: 'Quelles règles du club changent mon jeu ?', h: 'Les règles du club', p: ['Pas de limp, sauf en tête-à-tête ; la petite blinde peut compléter. On ouvre en relançant, ou on se couche.', 'Pas de défense de blinde sous 40 BB : sous 40 BB, en grosse blinde, tu fais tapis avec tes grosses mains ou tu te couches ; payer le tapis d’un adversaire reste possible.', 'L’ouverture suit la range du club (une range de table à 6) : la 1re place à parler joue la range de la photo, puis un cran plus large à chaque place jusqu’au bouton ; la petite blinde ouvre comme le bouton. Entre 20 et 40 BB, un cran plus serré.'] },
      { ask: 'Comment progresser entre deux tournois ?', h: 'Les mains du club et les adversaires', p: ['Après un tournoi, note un coup intéressant dans Club › Mains du club, avec la question à te poser. Lionel y ajoute son commentaire : la main sert ensuite d’exercice à tout le monde.', 'Note aussi trois choses sur les habitués dans le carnet des adversaires : s’ils jouent beaucoup de mains, s’ils sont agressifs, et une habitude marquante (chapitre 46).'] }
    ],
    mistake: 'Jouer pour « finir dans les points » : chaque place ne vaut qu’un point, alors que la victoire en vaut beaucoup plus (avec le bonus podium de 5 points). Survivre sans jetons ne rapporte presque rien.',
    retain: ['Points : 1er = nombre de joueurs, puis un de moins par place ; deep ×1,5 ; bonus podium +5 / +3 / +1.', 'Tête mise à prix : +2 points ; c’est le vainqueur du tournoi précédent du même type, sinon le 2e, le 3e…', 'Contre la tête mise à prix, paie un tapis d’un cran plus large, pas plus.', 'Pas de limp (sauf tête-à-tête), pas de défense de blinde sous 40 BB, range d’ouverture du club.'],
    quiz: [
      { q: 'Mercredi, 14 joueurs, tu finis 3e : combien de points ?', o: ['11', '12', '13', '15'], a: 2, why: '14 − 3 + 1 = 12 points de place, plus 1 de bonus podium : 13 points.' },
      { q: 'Même place au deep du vendredi (14 joueurs, 3e) ?', o: ['13', '18', '19', '19,5'], a: 2, why: '12 × 1,5 = 18 points de place ; le bonus podium ne se multiplie pas : 18 + 1 = 19 points.' },
      { q: 'Tu élimines la tête mise à prix : combien de points en plus ?', o: ['1', '2', '3', '5'], a: 1, why: 'La prime vaut 2 points.' },
      { q: 'Le vainqueur du dernier mercredi est absent. Qui est la tête mise à prix ?', o: ['Personne', 'Le 2e du dernier mercredi', 'Le 1er du championnat', 'Le vainqueur du dernier deep'], a: 1, why: 'Absent : le 2e de ce tournoi, puis le 3e, et ainsi de suite.' },
      { q: 'À 16 joueurs, combien de points sépare le vainqueur du 8e ?', o: ['5', '7', '12', '16'], a: 2, why: '16 + 5 de bonus podium = 21, contre 9 : 12 points. Jouer pour gagner rapporte plus que grappiller des places.' },
      { q: 'Au club, tu as 9-9 en UTG. Tu peux limper ?', o: ['Oui', 'Non, le limp est interdit sauf en tête-à-tête', 'Seulement au deep', 'Seulement avec une paire'], a: 1, why: 'On ouvre en relançant, ou on se couche.' },
      { q: '30 BB en grosse blinde, le bouton ouvre, tu as K-J dépareillé. Tu paies ?', o: ['Oui, c’est une bonne défense', 'Non : sous 40 BB, pas de défense de blinde', 'Oui, mais seulement au deep', 'Oui, si la tête mise à prix ouvre'], a: 1, why: 'Sous 40 BB : tapis avec les grosses mains, ou fold.' },
      { q: 'La tête mise à prix fait tapis sur toi. Comment tu paies ?', o: ['Avec n’importe quoi, pour les 2 points', 'D’un cran plus large qu’en temps normal', 'Plus serré', 'Jamais'], a: 1, why: 'Les 2 points valent deux places : un cran plus large, pas davantage.' },
      { q: 'Quel jeton n’existe pas au club ?', o: ['25', '50', '100', '500'], a: 1, why: 'Pas de jeton de 50 : les blindes sont arrondies au plus petit jeton en jeu.' }
    ]
  };

  L[40].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, je veux parler de nos tournois à nous. Le mercredi, le deep du vendredi, les points, la tête mise à prix. Je ne suis pas sûr de tout bien compter.'],
    ['Y', 'Salut ! On va faire simple. D’abord les deux tournois, puis le barème, puis la tête mise à prix, et enfin les règles du club qui changent ta façon de jouer.'],
    ['J', 'Alors, les deux tournois ?'],
    ['Y', 'Le mercredi, chaque semaine. Et le deep, un vendredi par mois, avec des tapis plus profonds. Au deep, on joue plus de coups après le flop, et la range d’ouverture du club sert plus longtemps.'],
    ['J', 'Et les deux comptent pour le championnat ?'],
    ['Y', 'Oui. Avec une différence : au deep, les points de place sont multipliés par un et demi.'],
    ['J', 'Comment on compte les points ?'],
    ['Y', 'Le premier marque autant de points qu’il y a de joueurs. Le deuxième, un de moins. Et ainsi de suite jusqu’au dernier, qui marque un point. Et les trois premiers ont un bonus podium : cinq points pour le premier, trois pour le deuxième, un pour le troisième.'],
    ['J', 'Donc à quatorze joueurs, si je finis troisième ?'],
    ['Y', 'Douze points, plus un de bonus podium : treize. Et au deep, douze fois un et demi, dix-huit, plus un : dix-neuf.'],
    ['J', 'Alors je devrais jouer pour survivre, pour gagner des places ?'],
    ['Y', 'Non, et c’est le piège. Chaque place ne vaut qu’un point. À seize joueurs, le vainqueur marque seize points plus cinq de podium, vingt et un, le huitième seulement neuf. Douze points d’écart. Survivre sans jetons ne rapporte presque rien. Joue pour gagner.'],
    ['J', 'Et la tête mise à prix ?'],
    ['Y', 'Celui qui l’élimine gagne deux points de plus. La tête mise à prix, c’est le vainqueur du tournoi précédent du même type. Le vainqueur du dernier mercredi pour le mercredi, celui du dernier deep pour le deep.'],
    ['J', 'Et s’il n’est pas là ?'],
    ['Y', 'Alors c’est le deuxième de ce tournoi. S’il est absent aussi, le troisième, et ainsi de suite. L’appli la choisit toute seule d’après les inscrits.'],
    ['J', 'Si la tête mise à prix fait tapis sur moi, je paie avec n’importe quoi pour les deux points ?'],
    ['Y', 'Non. Les deux points valent deux places. C’est bien, mais ce n’est pas un trésor. Tu paies d’un cran plus large qu’en temps normal, pas davantage. Une main qui se couche largement reste un fold.'],
    ['J', 'Et si c’est moi, la tête mise à prix ?'],
    ['Y', 'Attends-toi à être payé plus large. Alors tu pousses un peu plus serré, et tu mises plus gros pour la valeur : ils vont payer.'],
    ['J', 'Et les règles du club ?'],
    ['Y', 'Trois règles qui changent ton jeu. Un : pas de limp, sauf en tête-à-tête, et la petite blinde peut compléter. Deux : pas de défense de blinde sous quarante grosses blindes. Là, tu fais tapis avec tes grosses mains ou tu te couches. Trois : tu ouvres avec la range du club.'],
    ['J', 'Et entre deux tournois, je fais quoi ?'],
    ['Y', 'Tu notes un coup intéressant dans les mains du club, avec la question à te poser. Lionel y met son commentaire, et tout le monde peut s’entraîner dessus.'],
    ['J', 'Le quiz ?'],
    ['Y', 'Première question. Mercredi, quatorze joueurs, tu finis troisième. Combien de points ?'],
    ['P', 5],
    ['J', 'Douze, plus un de bonus podium : treize.'],
    ['Y', 'Oui. Deuxième question. Tu élimines la tête mise à prix. Combien de points en plus ?'],
    ['P', 5],
    ['J', 'Deux.'],
    ['Y', 'Exact. Troisième question. Trente grosses blindes en grosse blinde, le bouton ouvre, tu as roi-valet. Tu paies ?'],
    ['P', 5],
    ['J', 'Non. Sous quarante blindes, pas de défense : tapis ou fold.'],
    ['Y', 'Parfait. On résume. Le mercredi et le deep comptent, le deep vaut une fois et demie. Une place vaut un point, le podium rapporte cinq, trois et un points de bonus, la victoire en vaut beaucoup plus : joue pour gagner. La tête mise à prix vaut deux points : un cran plus large, pas plus. Et les règles du club : pas de limp, pas de défense sous quarante blindes, la range du club. À bientôt !']
  ];


  L[34] = {
    "minutes": 14,
    "key": [
      "Une re-entry est un nouveau tournoi qui commence avec un tapis de départ : on la décide à l’avance, avec un budget, jamais pour « se refaire ».",
      "L’add-on est presque toujours rentable quand il te donne beaucoup de jetons par rapport à ton tapis ; pendant la période de re-entry, les adversaires prennent plus de risques : mise pour la valeur."
    ],
    "sections": [
      {
        "ask": "Re-entry, recave, add-on : c’est quoi la différence ?",
        "h": "Trois mots, trois règles",
        "p": [
          "La re-entry (ou réentrée) : tu as été éliminé, tu repaies l’inscription et tu repars avec un nouveau tapis, souvent à une autre place. Elle n’est possible que pendant les premiers niveaux : l’horloge du club annonce « Fin des re-entry » au niveau prévu.",
          "La recave (rebuy) : tu rachètes des jetons alors que tu es encore en jeu, en général quand ton tapis est sous le tapis de départ. Elle est plus rare au club.",
          "L’add-on : à la fin de la période de re-entry (souvent à la première pause), chaque joueur encore en jeu peut acheter une fois un paquet de jetons supplémentaires. L’horloge annonce « C’est le moment de l’add-on ».",
          "Les montants (tapis de re-entry, jetons de l’add-on) sont fixés par le club pour chaque tournoi : regarde l’écran ou demande au directeur du tournoi."
        ]
      },
      {
        "ask": "Je reprends une re-entry ou pas ?",
        "h": "Décider d’une re-entry",
        "p": [
          "Une re-entry n’est pas une deuxième chance de récupérer ton argent : c’est un nouveau tournoi, avec le même prix et les mêmes chances. La seule question est : « est-ce que je paierais ce prix pour m’inscrire maintenant ? ».",
          "Regarde ton tapis de départ en grosses blindes à ce niveau. Au premier niveau, avec 20 000 jetons à 50/100, tu repars avec 200 BB : une excellente affaire, autant que l’inscription initiale. Deux niveaux avant la fin des re-entry, à 200/400 par exemple, tu repars avec 50 BB : encore correct. Au dernier niveau, si les blindes sont à 400/800, 25 BB : tu entres déjà en tapis court, la valeur de l’entrée a baissé.",
          "Ta règle se fixe avant le tournoi, à froid : par exemple « une re-entry au maximum, seulement si je repars avec 40 BB ou plus ». Jamais de re-entry décidée dans la colère d’un bad beat (chapitre 47) : c’est exactement le tilt de perte.",
          "Et le budget (chapitre 4) : trois entrées, c’est trois buy-ins. Si ta bankroll du mois ne le permet pas, pas de re-entry, même à 200 BB."
        ]
      },
      {
        "ask": "Je joue comment pendant la période de re-entry ?",
        "h": "Jouer pendant la période de re-entry",
        "p": [
          "Tant que les re-entries sont ouvertes, beaucoup de joueurs prennent plus de risques : « si je saute, je me réinscris ». Ils paient plus large, font tapis avec des tirages, bluffent plus.",
          "Ton ajustement : mise davantage pour la valeur, et gros. Une top paire avec un bon kicker gagne plus que d’habitude, car ils paient avec moins. Évite les gros bluffs : ils se couchent moins.",
          "Paie aussi un peu plus large leurs tapis : leurs ranges sont plus larges qu’en temps normal. Mais ne joue pas toi-même « comme si tu avais une deuxième vie » : chaque re-entry te coûte un buy-in.",
          "À la fin de la période, tout change : plus personne ne peut se réinscrire, les joueurs se resserrent. Reviens à ton jeu normal."
        ]
      },
      {
        "ask": "L’add-on, je le prends toujours ?",
        "h": "L’add-on : presque toujours oui",
        "p": [
          "Compare deux chiffres : ce que l’add-on te donne en jetons, et ce que vaut un jeton dans ce tournoi. Le plus souvent, l’add-on donne autant de jetons qu’une inscription pour un prix égal ou plus faible : c’est rentable.",
          "Il est indispensable quand ton tapis est petit : avec 8 000 jetons, un add-on de 10 000 fait plus que doubler ta valeur. Quand ton tapis est énorme (trois fois la moyenne), il pèse moins, mais reste souvent bon : si tout le monde le prend, ne pas le prendre te fait perdre du terrain sur les autres.",
          "Une seule vraie raison de le refuser : ton budget. Comme pour la re-entry, décide-le avant le tournoi."
        ]
      },
      {
        "ask": "Après l’add-on, il se passe quoi ?",
        "h": "Après l’add-on",
        "p": [
          "Juste après l’add-on, le tapis moyen grimpe d’un coup, mais les blindes continuent de monter. Calcule ton tapis en grosses blindes : c’est lui qui te dit dans quel chapitre tu joues (20, 21 ou 22).",
          "Beaucoup de joueurs se resserrent après l’add-on (« je ne peux plus racheter »). C’est un bon moment pour voler les blindes en fin de table."
        ]
      }
    ],
    "mistake": "Reprendre une re-entry sous le coup de la colère, au dernier niveau possible, avec un tapis de départ qui ne vaut plus que 20 BB.",
    "retain": [
      "Re-entry = nouveau tournoi : « paierais-je ce prix pour m’inscrire maintenant ? »",
      "Règle fixée à l’avance : nombre maximum de re-entries et tapis minimum en BB.",
      "Période de re-entry : les autres prennent plus de risques, mise pour la valeur.",
      "L’add-on est presque toujours rentable ; seule raison de le refuser : ton budget."
    ],
    "quiz": [
      {
        "q": "La bonne question avant une re-entry ?",
        "o": [
          "Comment me refaire ?",
          "Est-ce que je paierais ce prix pour m’inscrire maintenant ?",
          "Qui m’a éliminé ?",
          "Combien de joueurs restent ?"
        ],
        "a": 1,
        "why": "C’est un nouveau tournoi, pas une revanche."
      },
      {
        "q": "Re-entry au premier niveau, 20 000 jetons à 50/100 : tu repars avec…",
        "o": [
          "20 BB",
          "50 BB",
          "100 BB",
          "200 BB"
        ],
        "a": 3,
        "why": "20 000 ÷ 100 = 200 BB."
      },
      {
        "q": "Pendant la période de re-entry, les adversaires…",
        "o": [
          "se resserrent",
          "prennent plus de risques",
          "ne changent rien",
          "ne bluffent jamais"
        ],
        "a": 1,
        "why": "« Si je saute, je me réinscris » : ils jouent plus large."
      },
      {
        "q": "Ton ajustement pendant cette période ?",
        "o": [
          "Bluffer plus",
          "Miser pour la valeur, gros",
          "Ne jouer que les as",
          "Limper"
        ],
        "a": 1,
        "why": "Ils paient plus large : la valeur rapporte plus."
      },
      {
        "q": "Tu as 8 000 jetons, l’add-on en donne 10 000 au prix de l’inscription. Tu…",
        "o": [
          "refuses",
          "le prends : il fait plus que doubler ta valeur",
          "attends la pause suivante",
          "demandes un deal"
        ],
        "a": 1,
        "why": "Avec un petit tapis, l’add-on est indispensable."
      },
      {
        "q": "Seule vraie raison de refuser l’add-on ?",
        "o": [
          "Ton tapis est petit",
          "Ton budget",
          "Il est tard",
          "Les autres le prennent"
        ],
        "a": 1,
        "why": "Il est presque toujours rentable : seul le budget peut l’empêcher."
      },
      {
        "q": "Quand fixer ta règle de re-entry ?",
        "o": [
          "Après un bad beat",
          "Avant le tournoi, à froid",
          "Au dernier niveau",
          "Jamais"
        ],
        "a": 1,
        "why": "Décidée dans la colère, c’est du tilt de perte."
      },
      {
        "q": "Après la fin des re-entries, les joueurs…",
        "o": [
          "deviennent plus larges",
          "se resserrent : bon moment pour voler",
          "ne changent pas",
          "font tous tapis"
        ],
        "a": 1,
        "why": "Plus de deuxième vie : la prudence revient."
      }
    ]
  };
  L[34].podcast = [
   [
    "J",
    "Salut Yo ! Aujourd’hui, une question qui me travaille : la re-entry. Quand je saute tôt, je me réinscris presque toujours."
   ],
   [
    "Y",
    "Salut ! Bonne question, parce que c’est là qu’on perd beaucoup d’argent sans s’en rendre compte. D’abord, les mots. La re-entry, c’est quoi pour toi ?"
   ],
   [
    "J",
    "Je suis éliminé, je repaie, et je repars avec un tapis neuf."
   ],
   [
    "Y",
    "Exact. Et l’add-on ?"
   ],
   [
    "J",
    "À la pause, on peut acheter des jetons en plus, une seule fois."
   ],
   [
    "Y",
    "C’est ça. Et la recave, c’est racheter des jetons alors qu’on est encore en jeu, quand on est passé sous le tapis de départ. C’est plus rare chez nous. Les montants, c’est le club qui les fixe pour chaque tournoi, et l’horloge annonce la fin des re-entry et le moment de l’add-on."
   ],
   [
    "J",
    "Alors, la re-entry, je la prends ou pas ?"
   ],
   [
    "Y",
    "Pose-toi une seule question. Est-ce que je paierais ce prix pour m’inscrire maintenant, à ce niveau, avec ce tapis ?"
   ],
   [
    "J",
    "Pourquoi pas « est-ce que je peux me refaire » ?"
   ],
   [
    "Y",
    "Parce que l’argent de ta première entrée est parti. Une re-entry, c’est un nouveau tournoi. Elle vaut ce qu’elle vaut maintenant, pas ce que tu as perdu."
   ],
   [
    "J",
    "Et elle vaut combien ?"
   ],
   [
    "Y",
    "Regarde ton tapis en grosses blindes. Au premier niveau, vingt mille jetons à cinquante cent, ça fait deux cents grosses blindes. Une excellente affaire."
   ],
   [
    "J",
    "Et au dernier niveau de re-entry ?"
   ],
   [
    "Y",
    "Si les blindes sont à quatre cents huit cents, tes vingt mille jetons ne font plus que vingt-cinq grosses blindes. Tu entres directement en tapis court. Ça vaut beaucoup moins."
   ],
   [
    "J",
    "Donc plus c’est tard, moins c’est intéressant."
   ],
   [
    "Y",
    "Voilà. Et surtout, fixe ta règle avant le tournoi. Par exemple : une re-entry au maximum, seulement si je repars avec quarante grosses blindes ou plus."
   ],
   [
    "J",
    "Et si je saute sur un bad beat, énervé ?"
   ],
   [
    "Y",
    "C’est le pire moment pour décider. C’est exactement le tilt de perte du chapitre quarante-sept. Ta règle, écrite à froid, décide pour toi."
   ],
   [
    "J",
    "Et le budget ?"
   ],
   [
    "Y",
    "Trois entrées, c’est trois buy-ins. Si ton budget du mois ne le permet pas, pas de re-entry, même à deux cents grosses blindes."
   ],
   [
    "J",
    "Pendant la période de re-entry, les autres jouent bizarrement, je trouve."
   ],
   [
    "Y",
    "Tu as raison. Beaucoup se disent : si je saute, je me réinscris. Alors ils paient plus large, ils font tapis avec des tirages, ils bluffent plus."
   ],
   [
    "J",
    "Et moi, je fais quoi ?"
   ],
   [
    "Y",
    "Tu mises pour la valeur, et gros. Ta top paire avec un bon kicker vaut plus que d’habitude, parce qu’ils paient avec moins. Tu bluffes moins, parce qu’ils se couchent moins. Et tu paies un peu plus large leurs tapis."
   ],
   [
    "J",
    "Mais je ne joue pas comme si j’avais une deuxième vie."
   ],
   [
    "Y",
    "Surtout pas. Chaque re-entry te coûte un buy-in. Et quand la période se termine, tout change : plus personne ne peut se réinscrire, les joueurs se resserrent. C’est un très bon moment pour voler les blindes."
   ],
   [
    "J",
    "Et l’add-on, je le prends toujours ?"
   ],
   [
    "Y",
    "Presque toujours. Le plus souvent, il te donne autant de jetons qu’une inscription, pour le même prix ou moins. Avec un petit tapis, il est indispensable : avec huit mille jetons, un add-on de dix mille fait plus que doubler ta valeur."
   ],
   [
    "J",
    "Et avec un gros tapis ?"
   ],
   [
    "Y",
    "Il pèse moins, mais si tout le monde le prend et pas toi, tu perds du terrain. La seule vraie raison de le refuser, c’est ton budget."
   ],
   [
    "J",
    "Le quiz ?"
   ],
   [
    "Y",
    "Première question. La bonne question avant une re-entry ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Est-ce que je paierais ce prix pour m’inscrire maintenant ?"
   ],
   [
    "Y",
    "Oui. Deuxième question. Pendant la période de re-entry, ton ajustement ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Miser pour la valeur, gros, et bluffer moins."
   ],
   [
    "Y",
    "Parfait. Troisième question. Seule vraie raison de refuser l’add-on ?"
   ],
   [
    "P",
    5
   ],
   [
    "J",
    "Le budget."
   ],
   [
    "Y",
    "Exact. On résume. La re-entry est un nouveau tournoi : on la décide à l’avance, avec une règle et un budget, jamais dans la colère. Pendant la période de re-entry, on mise pour la valeur. L’add-on est presque toujours rentable. Et après, on vole les joueurs qui se resserrent. À bientôt !"
   ]
  ];
  L[51] = {
    v2: true, plan: true, minutes: 22, sit: 'bvb', links: [{ href: '#ranges', label: 'Ma range › Blinde contre blinde' }],
    key: ['Tout le monde s’est couché jusqu’à la petite blinde : il ne reste que les deux blindes. Au club, la petite blinde peut <b>compléter</b>, <b>relancer</b>, faire <b>tapis</b> ou <b>se coucher</b>.', 'Deux façons de jouer, toutes les deux bonnes : la range de Lionel (relancer ou se coucher, comme au bouton), ou la stratégie du solveur, qui <b>complète beaucoup de mains</b>. Ton tapis décide de tout.'],
    sections: [
      { ask: 'De quoi on parle exactement ?', h: 'La bataille des blindes : la situation',
        lead: 'Tu es en petite blinde, tout le monde s’est couché. Il reste toi et la grosse blinde, avec 2,5 BB au milieu.',
        fig: [{ t: 'seats', seats: ['SB', 'BB'], when: 'Après le flop' }],
        p: ['Au milieu : ta demi-blinde (0,5), la grosse blinde (1) et l’ante de grosse blinde (1). Avant le flop, tu parles en premier, la grosse blinde en dernier. <b>Après le flop aussi, tu parles en premier</b> : tu joueras tout le coup hors de position.'] },
      { ask: 'Qu’est-ce que je peux faire en petite blinde ?', h: 'Tes quatre options et leur prix',
        lead: 'Compléter coûte presque rien ; relancer fait coucher ; le tapis ne laisse pas de flop.',
        fig: [{ t: 'cards', items: [
          { c: 'vert', k: 'Compléter', t: '+ 0,5 BB', p: 'Tu égalises la grosse blinde. 0,5 pour un pot de 3 : il te suffit de 17 % d’équité. Mais la grosse blinde peut relancer, et tu joues hors de position.' },
          { c: 'orange', k: 'Relancer', t: '3 BB', p: 'Tu risques 2,5 BB de plus pour gagner 2,5 BB : rentable si la grosse blinde se couche une fois sur deux, sans compter le flop.' },
          { c: 'cyan', k: 'Tapis', t: 'Tout', p: 'Pas de flop hors de position : tu prends le pot, ou tu as toute ton équité à l’abattage. Le bon coup sous 30 BB.' },
          { c: 'gris', k: 'Se coucher', t: '0', p: 'Tu perds ta demi-blinde. Le solveur ne jette presque rien à 30 BB et plus.' }] }] },
      { ask: 'Il y a une bonne façon de jouer ?', h: 'Deux méthodes, toutes les deux bonnes',
        lead: 'La range de Lionel reste ta base. Compléter est une option que le règlement du club autorise.',
        fig: [{ t: 'cards', items: [
          { c: 'or', k: 'Méthode simple', t: 'La range de Lionel', tag: 'relancer ou se coucher', p: 'Tu ouvres à 3 BB la range du bouton (43 %, ligne verte de la grille) et tu te couches avec le reste. Simple, solide, difficile à exploiter pour la grosse blinde.' },
          { c: 'vert', k: 'Méthode du solveur', t: 'Compléter souvent', tag: 'plus fin', p: 'Calculée pour le club (ante de grosse blinde, limp permis) : à 30 BB et plus, on complète presque tout, on relance une main sur cinq, on ne jette rien ou presque.' }] }],
        p: ['Pourquoi le solveur complète-t-il autant ? Parce que c’est très bon marché, et que relancer avec une main moyenne fait grossir un pot qu’on jouera hors de position. En complétant, tu vois des flops pour presque rien, et la grosse blinde ne peut pas attaquer toutes tes mains : certaines grosses mains se cachent dans tes compléments.', 'Les deux méthodes gagnent à peu près autant. Choisis-en une et tiens-toi à elle : c’est le mélange au hasard qui coûte cher.'] },
      { ask: 'Et avec un gros tapis ?', h: 'Petite blinde, 30 BB et plus',
        lead: 'Le solveur complète 78 % des mains, relance 18 %, et ne jette que les quatre pires.',
        fig: [{ t: 'bvb', node: 'sb', band: 'deep', title: 'Petite blinde · 30 BB et plus · stratégie du solveur', cap: 'Relance à 3 BB : 1010 et mieux, les as assortis moyens, beaucoup de rois et de dames. On jette seulement 6-2 à 3-2 dépareillés.' }],
        retain: 'Profond : compléter est le coup normal. Relance la valeur et quelques mains bloquantes.' },
      { ask: 'Et entre 15 et 30 BB ?', h: 'Petite blinde, 15 à 30 BB',
        lead: 'Plus de petite relance : on complète ou on fait tapis.',
        fig: [{ t: 'bvb', node: 'sb', band: 'mid', title: 'Petite blinde · 15 à 30 BB', cap: 'Tapis avec les mains qui gagnent souvent à tapis mais jouent mal après le flop (as dépareillés, rois et dames moyens, connecteurs assortis). On complète le reste, y compris les grosses paires, pour piéger.' }],
        p: ['Pourquoi plus de relance à 3 BB ? À ce tapis, la grosse blinde paie ou fait tapis sur ta petite relance : tu te retrouves à jeter ta main après avoir mis 3 BB. Le tapis direct, lui, la fait coucher.'],
        warn: 'Relancer à 3 BB avec 18 BB et une main moyenne, puis se coucher sur son tapis : tu perds 15 % de ton tapis sans voir le flop.' },
      { ask: 'Et avec un petit tapis ?', h: 'Petite blinde, moins de 15 BB',
        lead: 'Tapis avec plus de la moitié des mains ; complète quelques grosses paires pour piéger.',
        fig: [{ t: 'bvb', node: 'sb', band: 'push', title: 'Petite blinde · moins de 15 BB', cap: 'Tapis 54 % des mains. Complète AA et QQ à 77 pour piéger, et les mains moyennes qui gagnent trop peu à tapis. Jette les petites dépareillées.' }] },
      { ask: 'Et quand je suis en grosse blinde ?', h: 'Grosse blinde : la petite blinde complète',
        lead: 'Tu as la position : tes mains moyennes voient le flop gratuitement, tes bonnes mains relancent.',
        fig: [{ t: 'bvb', node: 'limp', band: 'deep', title: 'Grosse blinde face au complément · 30 BB et plus', cap: 'Relance à 4 BB avec 37 % des mains (tous les as, toutes les paires, les bons rois et dames, quelques bluffs). Checke le reste.' }],
        p: ['Entre 15 et 30 BB : relance à 3 BB (20 %) ou tapis (25 %), checke le reste. Sous 15 BB : tapis avec 4 mains sur 5 ; checke seulement les petites dépareillées.'],
        warn: 'Relancer toutes tes mains moyennes après un complément : la petite blinde garde des grosses mains dans ses compléments, et ta relance n’a pas besoin de « punir » un limp. Checker te donne un flop gratuit, en position.' },
      { ask: 'Et si la petite blinde relance ?', h: 'Grosse blinde : la petite blinde relance à 3 BB',
        lead: 'Avec l’ante, tu paies 2 BB pour un pot de 7 : il te faut moins de 30 % d’équité. Tu défends presque tout.',
        fig: [{ t: 'bvb', node: 'raise', band: 'deep', title: 'Grosse blinde face à une relance à 3 BB · 30 BB et plus', cap: 'Défends 96 % des mains ; 3-bet à 9 BB environ avec 13 %. Et en position pour tout le coup.' }],
        p: ['Entre 15 et 30 BB, face à une petite relance : paie très large, et fais tapis avec les paires, les as et les gros rois (22 %).'] },
      { ask: 'Et si la petite blinde fait tapis ?', h: 'Grosse blinde : la petite blinde fait tapis',
        lead: 'Plus le tapis est court, plus elle pousse large, et plus tu paies.',
        fig: [{ t: 'bars', title: 'Mains à payer en grosse blinde face au tapis de la petite blinde', max: 50, rows: [{ l: '30 BB et plus', s: '77+, ATs, AJ+, KQs', v: 7.8, c: 'rouge' }, { l: '15 à 30 BB', s: 'paires, as, gros rois et dames', v: 25.2, c: 'or' }, { l: 'Moins de 15 BB', v: 45.4, c: 'vert' }] }] },
      { ask: 'Et après le flop, dans un pot complété ?', h: 'Après le flop, dans un pot complété',
        lead: 'Petit pot, petites mises : un tiers du pot suffit, et on bluffe peu contre les joueurs du club.',
        fig: [{ t: 'cards', items: [
          { c: 'bleu', k: 'Petite blinde', t: 'Hors de position', p: 'Avec une paire ou mieux, mise petit (1 BB dans un pot de 3). Sans rien, checke : la grosse blinde a autant de mains moyennes que toi.' },
          { c: 'vert', k: 'Grosse blinde', t: 'En position', p: 'Si la petite blinde checke, mise un tiers du pot avec tes paires et tes tirages : elle a souvent raté. Elle complète beaucoup de mains faibles.' }] }],
        p: ['Dans un pot de 3 BB, personne n’a montré de force : la main la plus forte est souvent une simple paire. Ne transforme pas ce petit pot en gros pot avec une main moyenne.'] },
      { ask: 'Tu me montres avec des exemples ?', h: 'Six coups expliqués',
        lead: 'Toujours dans cet ordre : ton tapis, ta place, puis ta main.',
        fig: [{ t: 'ex', rows: [
          { sit: 'Petite blinde · 40 BB · tout le monde s’est couché', hand: 'T6o', steps: ['30 BB et plus : compléter est le coup normal', 'T6o est trop faible pour relancer, mais 0,5 BB pour voir un flop, c’est donné'], ans: 'Compléter', c: 'vert' },
          { sit: 'Petite blinde · 40 BB', hand: 'KK', steps: ['Grosse valeur', 'Le solveur relance à 3 BB : tu veux un gros pot'], ans: 'Relancer 3 BB', c: 'orange' },
          { sit: 'Petite blinde · 20 BB', hand: 'A8o', steps: ['15 à 30 BB : plus de petite relance', 'A8o gagne souvent à tapis, mais joue mal hors de position'], ans: 'Tapis', c: 'cyan' },
          { sit: 'Petite blinde · 20 BB', hand: 'AA', steps: ['On complète les grosses paires pour piéger', 'La grosse blinde relance souvent : tu fais tapis derrière'], ans: 'Compléter', c: 'vert' },
          { sit: 'Grosse blinde · 40 BB · la SB complète', hand: 'J5s', steps: ['Tu as la position', 'Main moyenne : le flop est gratuit'], ans: 'Checker', c: 'vert' },
          { sit: 'Grosse blinde · 20 BB · la SB fait tapis', hand: 'A8o', steps: ['15 à 30 BB : tu paies un quart des mains', 'Les as font partie de ta range de call'], ans: 'Payer', c: 'vert' }] }],
        after: ['Pour t’entraîner : S’entraîner › Situations › « Bataille des blindes ». Les grilles complètes sont dans Ma range › Blinde contre blinde, à chaque tapis.'] }
    ],
    mistake: 'Mélanger les deux méthodes au hasard : relancer une fois, compléter la fois suivante avec la même main, ou relancer petit avec 18 BB puis se coucher sur un tapis.',
    retain: ['Petite blinde contre grosse blinde : 2,5 BB au milieu, et la petite blinde joue hors de position.', 'Range de Lionel : relancer 3 BB la range du bouton, se coucher le reste. Solveur : compléter beaucoup.', '30 BB et plus : compléter 78 %, relancer 18 % ; 15 à 30 BB : compléter ou tapis ; moins de 15 BB : tapis plus d’une main sur deux.', 'Grosse blinde : face au complément, checke tes mains moyennes en position ; face à une relance à 3 BB, défends presque tout.', 'Après le flop dans un pot complété : petites mises, peu de bluff.'],
    quiz: [
      { q: 'Tout le monde s’est couché, tu es en petite blinde. Combien y a-t-il au milieu (ante de grosse blinde) ?', o: ['1,5 BB', '2 BB', '2,5 BB', '3 BB'], a: 2, why: '0,5 + 1 + 1 d’ante = 2,5 BB.' },
      { q: 'Compléter en petite blinde : combien d’équité te suffit ?', o: ['Environ 17 %', 'Environ 33 %', 'Environ 44 %', 'Environ 50 %'], a: 0, why: '0,5 pour un pot de 3.' },
      { q: 'La range de Lionel en petite blinde, quand tout le monde s’est couché, c’est…', o: ['compléter tout', 'relancer à 3 BB la range du bouton, se coucher le reste', 'tapis toujours', 'se coucher toujours'], a: 1, why: 'Relancer ou se coucher, comme au bouton (43 %).' },
      { q: 'Petite blinde, 40 BB, T6o. Le solveur…', o: ['se couche', 'complète', 'relance', 'fait tapis'], a: 1, why: 'À 30 BB et plus, compléter est le coup normal.' },
      { q: 'Petite blinde, 20 BB, A8o. Le solveur…', o: ['complète', 'relance à 3 BB', 'fait tapis', 'se couche'], a: 2, why: 'Entre 15 et 30 BB, plus de petite relance ; A8o gagne souvent à tapis.' },
      { q: 'Pourquoi le solveur complète-t-il AA à 20 BB ?', o: ['Par erreur', 'Pour piéger : la grosse blinde relance souvent', 'Parce que AA est faible', 'C’est interdit de relancer'], a: 1, why: 'Tu feras tapis sur sa relance.' },
      { q: 'Grosse blinde, 40 BB, la petite blinde complète. Avec J5s, tu…', o: ['relances', 'checkes', 'fais tapis', 'te couches'], a: 1, why: 'Main moyenne, en position : le flop est gratuit.' },
      { q: 'Grosse blinde, la petite blinde relance à 3 BB (ante). Il te faut environ…', o: ['moins de 30 % d’équité', '40 %', '50 %', '60 %'], a: 0, why: '2 BB pour un pot de 7.' },
      { q: 'Pot complété au flop, tu es en petite blinde avec une paire. Ta mise ?', o: ['Tapis', 'Le pot', 'Un tiers du pot environ', 'Jamais'], a: 2, why: 'Petit pot, petites mises.' },
      { q: 'La pire erreur dans la bataille des blindes ?', o: ['Compléter souvent', 'Mélanger les méthodes au hasard', 'Suivre la range de Lionel', 'Relancer ses grosses mains'], a: 1, why: 'Choisis une méthode et tiens-toi à elle.' }
    ]
  };

  L[51].podcast = [
    ['J', 'Salut Yo ! Aujourd’hui, la bataille des blindes. Tout le monde se couche jusqu’à moi, en petite blinde. Je fais quoi ?'],
    ['Y', 'Salut ! C’est une situation à part. Il ne reste que toi et la grosse blinde. Au milieu, deux grosses blindes et demie : ta demi-blinde, sa blinde, et l’ante.'],
    ['J', 'Et au club, j’ai le droit de compléter.'],
    ['Y', 'Oui. C’est la seule place où tu peux compléter. Tu as donc quatre options : te coucher, compléter, relancer à trois grosses blindes, ou faire tapis.'],
    ['J', 'Compléter, ça coûte combien ?'],
    ['Y', 'Une demi-blinde. Pour un pot de trois grosses blindes. Il te suffit de dix-sept pour cent d’équité. C’est presque donné.'],
    ['J', 'Mais je joue hors de position.'],
    ['Y', 'Exactement. Après le flop, tu parles en premier à chaque tour. C’est le prix de ta place.'],
    ['J', 'Alors, quelle méthode ?'],
    ['Y', 'Il y en a deux, et elles sont bonnes toutes les deux. La méthode de Lionel : tu relances à trois grosses blindes la range du bouton, quarante-trois pour cent des mains, et tu te couches avec le reste. Simple et solide.'],
    ['J', 'Et l’autre ?'],
    ['Y', 'Celle du solveur, calculée pour le club, avec l’ante et le droit de compléter. Avec trente grosses blindes ou plus, il complète presque tout : soixante-dix-huit pour cent des mains. Il relance une main sur cinq. Et il ne jette que les quatre pires.'],
    ['J', 'Pourquoi il complète autant ?'],
    ['Y', 'Parce que c’est très bon marché. Et parce que relancer une main moyenne fait grossir un pot que tu joueras hors de position. En complétant, tu vois des flops pour presque rien.'],
    ['J', 'Mais la grosse blinde peut relancer.'],
    ['Y', 'Elle peut. Mais le solveur cache quelques grosses mains dans ses compléments. Si elle relance toutes tes mains, elle tombe un jour sur ta paire de rois.'],
    ['J', 'Et lequel je choisis ?'],
    ['Y', 'Les deux gagnent à peu près autant. Choisis-en un, et tiens-toi à lui. Ce qui coûte cher, c’est de mélanger au hasard.'],
    ['J', 'Et quand mon tapis baisse ?'],
    ['Y', 'Entre quinze et trente grosses blindes, plus de petite relance. Tu complètes, ou tu fais tapis. Tapis avec un quart des mains : les as dépareillés, les rois et dames moyens, les connecteurs assortis. Des mains qui gagnent souvent à tapis, mais jouent mal hors de position.'],
    ['J', 'Et mes grosses paires ?'],
    ['Y', 'Tu les complètes, pour piéger. La grosse blinde relance souvent : tu fais tapis derrière.'],
    ['J', 'Et sous quinze grosses blindes ?'],
    ['Y', 'Tapis avec plus d’une main sur deux. Et tu complètes encore quelques grosses paires pour piéger.'],
    ['J', 'Maintenant, je suis en grosse blinde. La petite blinde complète.'],
    ['Y', 'Tu as la position. Avec trente grosses blindes et plus, relance à quatre avec trente-sept pour cent des mains : tous les as, toutes les paires, les bons rois et dames. Le reste, tu checkes : le flop est gratuit.'],
    ['J', 'Et si elle relance à trois ?'],
    ['Y', 'Tu paies deux grosses blindes pour un pot de sept. Il te faut moins de trente pour cent. Tu défends presque tout.'],
    ['J', 'Et si elle fait tapis ?'],
    ['Y', 'Ça dépend de son tapis. Profond, elle ne pousse presque jamais : paie seulement les grosses mains. Entre quinze et trente, paie un quart des mains. Sous quinze, presque une sur deux.'],
    ['J', 'Et après le flop, dans un pot complété ?'],
    ['Y', 'Petit pot, petites mises. Un tiers du pot suffit. Personne n’a montré de force, la meilleure main est souvent une simple paire. Et contre les joueurs du club, on bluffe peu.'],
    ['J', 'On fait le quiz ?'],
    ['Y', 'Première question. Petite blinde, quarante grosses blindes, dix-six dépareillé. Le solveur fait quoi ?'],
    ['P', 5],
    ['J', 'Il complète.'],
    ['Y', 'Bravo. Deuxième question. Petite blinde, vingt grosses blindes, as-huit dépareillé.'],
    ['P', 5],
    ['J', 'Tapis.'],
    ['Y', 'Exactement. Troisième question. Grosse blinde, la petite blinde complète. Tu as valet-cinq assorti.'],
    ['P', 5],
    ['J', 'Je checke. J’ai la position, le flop est gratuit.'],
    ['Y', 'Parfait. On résume. En petite blinde, deux méthodes : la range de Lionel, relancer ou se coucher, ou le solveur, qui complète beaucoup. Profond, on complète ; entre quinze et trente, on complète ou on fait tapis ; plus court, tapis plus d’une fois sur deux. En grosse blinde, tu checkes tes mains moyennes en position, et tu défends presque tout face à une petite relance. À bientôt !']
  ];
  var CHAPTERS = PLAN.map(function (c, i) {
    var o = { n: c[0], part: c[1], title: c[2], page: c[3], step: i + 1, deep: DEEP[c[0]] || null }, l = L[c[0]];
    if (l) for (var k in l) o[k] = l[k];
    o.ready = !!l;
    return o;
  });



  window.PA_LESSONS = { PARTS: PARTS, CHAPTERS: CHAPTERS, DEEP: DEEP, get: function (n) { return CHAPTERS.filter(function (c) { return c.n === n; })[0]; } };
})();
