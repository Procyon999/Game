/* L'histoire, les niveaux de la quête, les rangs et les décors.
   C'est le fichier à modifier pour changer les textes ou la difficulté. */
(function (root) {
  'use strict';

  // c = nombre de couleurs, m = couches mystère (cachées tant qu'on ne les découvre pas)
  const CHAPTERS = [
    {
      title: 'Le grenier d’Ambroise', gate: 0, tint: ['#1d4a52', '#0e2a33'],
      levels: [{ c: 3 }, { c: 4 }, { c: 4 }, { c: 5 }, { c: 5 }],
      intro: [
        'Au royaume de Prisma, toutes les couleurs naissent dans des flacons. Cette nuit, une Brume grise a tout mélangé. Au matin, le monde était gris.',
        'Dans le grenier du vieil alchimiste Ambroise, tu trouves une luciole enfermée dans un bocal. « Je m’appelle Luma ! Ambroise a disparu. Aide-moi à trier ses flacons ! »'
      ],
      beats: [
        'Le premier flacon pur se met à briller. Luma fait une pirouette : « Tu as le don ! »',
        'Une latte du plancher reprend sa couleur miel. Dessous, il y a une clé en cuivre.',
        'La clé ouvre un coffre. À l’intérieur : le grimoire d’Ambroise, presque effacé.',
        'Des mots réapparaissent sur la page : « Si je disparais, suivez la Brume. »',
        'La lucarne s’illumine. Au loin, une forêt toute grise vous attend.'
      ],
      outro: 'Le grenier a retrouvé ses couleurs ! Sur la dernière page du grimoire, une carte se dessine toute seule. Première étape : la forêt des Murmures.'
    },
    {
      title: 'La forêt des Murmures', gate: 8, tint: ['#23563f', '#0f2f2a'],
      levels: [{ c: 5 }, { c: 5 }, { c: 6 }, { c: 6 }, { c: 6 }],
      intro: [
        'Ici, les arbres parlent. Mais sans leur vert, ils ont oublié leurs mots et ne font plus que chuchoter.',
        '« Écoute », souffle Luma. « Ils essaient de nous dire où est parti Ambroise. Rendons-leur leur sève ! »'
      ],
      beats: [
        'Un bouleau s’étire et bâille : « Merci… J’ai dormi combien de temps ? »',
        'Les champignons se rallument un par un, comme des lampions.',
        'Un renard tout gris te suit de loin. Au flacon suivant, il redevient roux !',
        'Le renard s’appelle Safran. Il a vu Ambroise entrer dans les grottes.',
        'Le grand chêne retrouve sa voix : « Méfie-toi. Là-bas, les flacons cachent des secrets. »'
      ],
      outro: 'La forêt chante à pleine voix. Safran décide de vous accompagner et vous guide jusqu’à une fissure dans la roche : l’entrée des grottes de Cristal.'
    },
    {
      title: 'Les grottes de Cristal', gate: 17, tint: ['#354a78', '#161f42'],
      levels: [{ c: 5, m: 1 }, { c: 6, m: 1 }, { c: 6, m: 1 }, { c: 7 }, { c: 7, m: 1 }],
      intro: [
        'Il fait si sombre que les liquides se cachent. Les couches marquées « ? » ne montrent leur couleur que quand elles arrivent en haut du flacon.',
        '« Pas de panique », dit Luma. « Verse, regarde, et reviens en arrière si tu te trompes. C’est comme ça qu’on explore ! »'
      ],
      beats: [
        'Un cristal s’allume et projette une image : Ambroise, une lanterne à la main.',
        'L’écho répète une phrase étrange : « Elle n’est pas méchante… méchante… »',
        'Safran déterre la lanterne d’Ambroise. Elle est encore tiède !',
        'Les cristaux chantent chacun une note. Ensemble, ils ouvrent un passage.',
        'Au bout du tunnel, pas de sortie : un océan qui flotte dans le ciel.'
      ],
      outro: 'Les grottes scintillent de mille feux. Dans le dernier cristal, tu vois Ambroise parler à la Brume. On dirait qu’il essaie de la consoler…'
    },
    {
      title: 'L’océan suspendu', gate: 27, tint: ['#1c5f7d', '#0c2b48'],
      levels: [{ c: 7 }, { c: 7, m: 1 }, { c: 8 }, { c: 8 }, { c: 8, m: 1 }],
      intro: [
        'Des îles flottent dans le ciel, entourées d’une mer sans couleur. Sans bleu, les vagues ne savent plus dans quel sens tomber.',
        'Une baleine volante s’approche : « Je veux bien vous porter, mais je ne vois plus mon chemin. Rendez-moi mon océan ! »'
      ],
      beats: [
        'Une première vague retombe dans le bon sens. Tout le monde est trempé !',
        'Les poissons-lanternes reviennent éclairer la route.',
        'La baleine se présente : Ondine, 312 ans, et toujours en retard.',
        'Dans une bouteille à la mer, un mot d’Ambroise : « La Brume a peur du feu. »',
        'Ondine prend son élan. À l’horizon, une montagne fume à peine.'
      ],
      outro: 'L’océan brille de nouveau ! Ondine vous dépose au pied d’un volcan. « Il s’est éteint le jour où la Brume est passée », dit-elle. « Réchauffez-le doucement. »'
    },
    {
      title: 'Le volcan endormi', gate: 38, tint: ['#7a3b35', '#33191f'],
      levels: [{ c: 8, m: 1 }, { c: 9 }, { c: 9 }, { c: 9, m: 1 }, { c: 9 }],
      intro: [
        'Le volcan est froid et ronchon. Sans ses rouges et ses orangés, impossible de se réveiller.',
        '« Les mélanges sont coriaces ici », prévient Luma. « Garde toujours un flacon vide en réserve. C’est le secret des grands alchimistes. »'
      ],
      beats: [
        'Une braise s’allume. Le volcan grogne : « Cinq minutes encore… »',
        'De petites salamandres sortent se réchauffer autour de tes flacons.',
        'Le volcan éternue. Heureusement, ce ne sont que des étincelles !',
        'Dans la fumée, la Brume apparaît un instant. Elle a l’air… triste ?',
        'La lave dessine un chemin lumineux jusqu’au sommet : la tour est là.'
      ],
      outro: 'Le volcan ronronne comme un gros chat. À sa lumière, tu vois enfin la tour de la Brume. Et à la fenêtre, quelqu’un te fait signe : Ambroise !'
    },
    {
      title: 'La tour de la Brume', gate: 50, tint: ['#5a4673', '#251d3d'],
      levels: [{ c: 9, m: 1 }, { c: 10 }, { c: 10 }, { c: 10, m: 1 }, { c: 10, m: 1 }],
      intro: [
        'La tour touche les étoiles. À chaque étage, la Brume a caché ses mélanges les plus compliqués.',
        '« Elle ne nous attaque pas », remarque Safran. « Elle nous regarde. » Luma hoche la tête : « Montons. Je crois qu’elle attend quelque chose. »'
      ],
      beats: [
        'Premier étage : des centaines de dessins au crayon gris, accrochés partout.',
        'Deuxième étage : les dessins montrent un arc-en-ciel, toujours raturé.',
        'Troisième étage : Ambroise t’ouvre la porte. « Tu en as mis du temps ! »',
        '« Elle voulait juste avoir des couleurs, elle aussi », explique-t-il. « Alors elle a tout pris d’un coup. »',
        'Tu tends le dernier flacon à la Brume. Elle hésite… puis elle sourit.'
      ],
      outro: 'La Brume devient un immense arc-en-ciel au-dessus de Prisma. Elle n’était pas méchante, elle se sentait seule. Ambroise te confie son grimoire : « Il est à toi, désormais. » Bravo, tu as sauvé les couleurs !'
    }
  ];

  // Rangs du joueur selon le total d'étoiles (90 au maximum)
  const RANKS = [
    { at: 0, name: 'Goûte-gouttes' }, { at: 5, name: 'Rince-fioles' }, { at: 12, name: 'Trie-couleurs' },
    { at: 21, name: 'Souffle-bulles' }, { at: 32, name: 'Mage des mélanges' }, { at: 45, name: 'Chef des potions' },
    { at: 60, name: 'Garde des couleurs' }, { at: 78, name: 'Légende de Prisma' }
  ];

  /* ---------- Décors (SVG 400 x 220) ---------- */
  const el = (n, a) => `<${n} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
  const p = (d, fill, x) => el('path', Object.assign({ d, fill }, x));
  const c = (cx, cy, r, fill, x) => el('circle', Object.assign({ cx, cy, r, fill }, x));
  const r = (x, y, width, height, fill, rx) => el('rect', { x, y, width, height, fill, rx: rx || 0 });
  const bottle = (x, y, col) => r(x + 6, y - 34, 8, 12, '#e8f4ee') + r(x, y - 24, 20, 24, '#e8f4ee', 6) + r(x + 2, y - 15, 16, 13, col, 4) + r(x + 5, y - 38, 10, 5, '#a86a3a', 2);
  const stars = '<g fill="#fff3c4">' + [[40, 30], [90, 58], [150, 22], [230, 44], [300, 20], [360, 60], [330, 95], [20, 90]].map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="1.8"/>`).join('') + '</g>';

  const tree = (x, y, s, col) => r(x - 4 * s, y - 30 * s, 8 * s, 32 * s, '#7b4a2b') + c(x, y - 52 * s, 30 * s, col) + c(x - 18 * s, y - 38 * s, 20 * s, col) + c(x + 18 * s, y - 38 * s, 20 * s, col);
  const shroom = (x, y, col) => r(x - 4, y - 14, 8, 15, '#ffeccb', 3) + p(`M${x - 15} ${y - 12} a15 14 0 0 1 30 0z`, col) + c(x - 5, y - 18, 2.5, '#fff') + c(x + 6, y - 17, 2, '#fff');
  const crystal = (x, y, w, h, a, b) => p(`M${x} ${y} l${-w} ${-h * 0.6} L${x} ${y - h}z`, a) + p(`M${x} ${y} l${w} ${-h * 0.6} L${x} ${y - h}z`, b);
  const isle = (x, y, w) => p(`M${x - w} ${y} h${2 * w} q${-w * 0.4} ${w * 0.7} ${-w} ${w * 0.9} q${-w * 0.7} ${-w * 0.3} ${-w} ${-w * 0.9}z`, '#a7683c') + p(`M${x - w} ${y} q${w} ${-w * 0.5} ${2 * w} 0 q${-w} ${w * 0.25} ${-2 * w} 0z`, '#58c26a');

  const SCENES = [
    () => r(0, 0, 400, 220, '#8a5a35') + p('M0 0H400L200 -60z M0 0 L60 0 L0 70z M400 0 L340 0 L400 70z', '#6b4226')
      + c(200, 78, 54, '#5b3820') + c(200, 78, 46, '#27507a') + c(216, 64, 15, '#ffe9a3') + r(197, 32, 6, 92, '#5b3820') + r(154, 75, 92, 6, '#5b3820')
      + r(24, 112, 104, 8, '#4d2f1a', 3) + bottle(34, 112, '#e6394a') + bottle(64, 112, '#ffd23a') + bottle(94, 112, '#2b62e3')
      + r(272, 112, 104, 8, '#4d2f1a', 3) + bottle(282, 112, '#1fa35c') + bottle(312, 112, '#ff86c8') + bottle(342, 112, '#ff8a1f')
      + r(0, 180, 400, 40, '#a8703f') + r(0, 180, 400, 4, '#c98d55') + r(150, 150, 100, 40, '#c4483f', 6) + r(150, 164, 100, 5, '#ffcf5a') + r(193, 160, 14, 14, '#ffcf5a', 3),
    () => r(0, 0, 400, 220, '#8fdcc4') + c(320, 50, 24, '#fff0a8') + p('M0 130 Q100 80 200 125 T400 110 V220 H0z', '#56b788')
      + tree(60, 172, 1.1, '#2f9e5b') + tree(135, 160, 0.8, '#3fb46a') + tree(262, 160, 0.85, '#3fb46a') + tree(345, 174, 1.2, '#278a50')
      + p('M0 172 Q200 146 400 172 V220 H0z', '#1f7a4a') + shroom(105, 194, '#e6394a') + shroom(300, 198, '#ff8a1f') + shroom(134, 204, '#8a4de0')
      + p('M190 196 q-4 -26 16 -26 l4 -12 8 9 8 -9 3 14 q6 24 -10 26z', '#f27b2c') + c(214, 172, 1.8, '#222') + c(223, 172, 1.8, '#222') + p('M190 196 q-30 2 -28 -20 q10 12 30 6z', '#f27b2c'),
    () => r(0, 0, 400, 220, '#2b2f63') + p('M0 0H400V50 L360 24 L320 66 L270 22 L220 54 L170 20 L120 62 L70 26 L0 64z', '#1c1f47') + p('M0 190 Q200 160 400 190 V220 H0z', '#1c1f47')
      + crystal(70, 196, 22, 100, '#35d0e6', '#8becf7') + crystal(110, 204, 16, 62, '#ff86c8', '#ffc1e2') + crystal(200, 198, 26, 124, '#8a4de0', '#b98bf5') + crystal(246, 204, 16, 70, '#ffd23a', '#ffeb9a')
      + crystal(320, 198, 24, 104, '#1fa35c', '#7be0a3') + crystal(362, 204, 14, 56, '#ff8a1f', '#ffc083'),
    () => r(0, 0, 400, 220, '#a9e4f7') + c(60, 46, 22, '#fff0a8') + isle(90, 104, 46) + isle(318, 78, 38) + tree(90, 98, 0.5, '#2f9e5b') + tree(318, 72, 0.42, '#2f9e5b')
      + p('M0 160 q25 -18 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V220 H0z', '#2f8fe0') + p('M150 128 q10 -44 70 -40 q48 4 50 34 q14 -2 20 -18 q12 14 0 28 q-14 14 -40 14 h-70 q-28 0 -30 -18z', '#2b62c9')
      + p('M156 138 q40 14 90 6 q-14 8 -34 8 h-34 q-18 0 -22 -14z', '#cfe6ff') + c(176, 118, 3.5, '#fff') + c(176, 118, 2, '#123')
      + p('M0 182 q25 -16 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V220 H0z', '#1c6fc4'),
    () => r(0, 0, 400, 220, '#ffb36b') + c(330, 56, 28, '#ffe28a') + p('M0 170 L70 110 L130 160 L300 150 L360 116 L400 150 V220 H0z', '#b5563f')
      + p('M70 210 L168 70 H232 L330 210z', '#6d3436') + p('M168 70 H232 L240 82 Q226 104 218 88 Q210 140 200 100 Q190 116 182 88 Q172 98 160 82z', '#ff5a2a') + p('M178 70 H222 L216 80 H184z', '#ffd23a')
      + c(200, 48, 13, '#ffe0c2') + c(220, 32, 17, '#ffe0c2') + c(196, 20, 11, '#ffe0c2') + r(0, 200, 400, 20, '#4a2329') + p('M120 210 q40 -14 80 0 t80 0 V220 H120z', '#ff8a1f'),
    () => r(0, 0, 400, 220, '#443a7c') + stars
      + [['#e6394a', 128], ['#ff8a1f', 118], ['#ffd23a', 108], ['#1fa35c', 98], ['#2b62e3', 88], ['#8a4de0', 78]].map(a => c(200, 200, a[1] + 40, 'none', { stroke: a[0], 'stroke-width': 10 })).join('')
      + r(172, 78, 56, 142, '#c9b6e4') + p('M162 80 L200 28 L238 80z', '#e6394a') + r(190, 96, 20, 28, '#ffe28a', 10) + r(190, 146, 20, 28, '#ffe28a', 10)
      + '<g fill="#fff">' + [[60, 196, 34], [104, 204, 26], [20, 206, 28], [300, 200, 30], [342, 192, 36], [386, 206, 26], [200, 218, 30], [150, 216, 22], [252, 216, 24]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}"/>`).join('') + '</g>'
      + c(332, 190, 3, '#443a7c') + c(352, 190, 3, '#443a7c') + p('M334 200 q8 8 16 0', 'none', { stroke: '#443a7c', 'stroke-width': 2.5, 'stroke-linecap': 'round' })
  ];

  // Le décor passe du gris à la couleur selon la progression (0 à 1)
  function scene(i, progress) {
    const sat = 0.04 + 0.96 * Math.max(0, Math.min(1, progress));
    return `<svg class="scene" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="filter:saturate(${sat.toFixed(2)})">${SCENES[i]()}</svg>`;
  }

  // Luma, la luciole
  const LUMA = '<svg class="luma" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="46" r="32" fill="#ffd166" opacity=".28"/><path d="M34 36Q8 18 14 40q6 12 22 6zM46 36q26-18 20 4-6 12-22 6z" fill="#d8f3ee"/><ellipse cx="40" cy="54" rx="13" ry="17" fill="#ffd166"/><path d="M28 50q12 6 24 0M28 58q12 6 24 0" stroke="#e09b2d" stroke-width="3" fill="none"/><circle cx="40" cy="32" r="14" fill="#3c2a4d"/><path d="M34 19Q30 8 24 9M46 19q4-11 10-10" stroke="#3c2a4d" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="35" cy="31" r="4.5" fill="#fff"/><circle cx="45" cy="31" r="4.5" fill="#fff"/><circle cx="36" cy="32" r="2.2" fill="#1b1226"/><circle cx="44" cy="32" r="2.2" fill="#1b1226"/><path d="M36 39q4 4 8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';

  const api = { CHAPTERS, RANKS, scene, LUMA };
  if (typeof module !== 'undefined') module.exports = api; else root.Story = api;
})(this);
