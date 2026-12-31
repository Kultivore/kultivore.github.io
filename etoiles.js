/* ============================================================================================================
   15/12 : LES ÉTOILES (essai, BAC À SABLE seulement : STARS_ON). Après le niveau 400 : des constellations de 10 niveaux.
   16/12 (choix A) : elles sont DANS le parcours, au-dessus du niveau 400 : une constellation par bloc, empilées (on continue
   de monter), chacune avec sa vraie forme (ses 10 niveaux sont ses étoiles) et un bouton « ▶ Jouer » (étoiles petites).
   - sorties à des dates communes (« from »), sans attente forcée : ce qui est sorti reste ouvert ;
   - 7 niveaux de questions (5 classiques + 1 spéciale : rébus, vrai ou faux ou date), 1 de paires, 1 de frises, 1 défi ;
   - la dernière étoile allumée : la forme de la constellation se dessine en or, et sa carte est gagnée.
   Questions : etoiles/ciel.js (window.STAR_BANKS). Ce fichier est chargé APRÈS montagne.js : il enveloppe escTakePending,
   showCard, endSession, returnToMap, renderMap, drawMapTrail, updateToCurrentBtn et placeMapKulti. Sauvegarde : data.stars = { done, fete }.
   Positions des étoiles : vraies coordonnées du ciel (projection), dans une boîte de 100 × 130.
   17/12 : les 10 constellations sont écrites (Grande Ourse → Petite Ourse, niveaux 401 à 500). Les 7 dernières : projection
   gnomonique (scratchpad etoiles/sky7_build.js), étoiles des listes Wikipédia ; panneaux de distance croissante (Soleil → étoile Polaire).
   ============================================================================================================ */
const STARS_ON = NUAGES && typeof window.STAR_BANKS === 'object';
const STAR_KINDS = ['q', 'q', 'pairs', 'q', 'q', 'order', 'q', 'q', 'q', 'challenge'];
const STAR_PLANNED = 10;   // constellations prévues en tout (numéro des cartes « 1/10 »)
const STAR_T = 3.4;        // difficulté visée des paires et des frises : comme au-dessus des nuages
const STAR_KIND_ICON = { pairs: '🔗', order: '⏳', challenge: '🏆' };

const STAR_CONSTS = [
    { id: 'grande-ourse', name: 'Grande Ourse', of: 'de la Grande Ourse', opened: 'La Grande Ourse est ouverte', icon: '🐻', first: 401, from: '2026-12-21',
      sign: ['🛰️', 'Station spatiale', '400 km'],
      myth: 'Ses 7 étoiles les plus brillantes forment la « casserole ». Prolonge son bord 5 fois : tu tombes sur l’étoile Polaire, qui montre le nord.',
      card: { id: 'st1', theme: 'Constellations', icon: '✨', name: 'Grande Ourse', rarity: 'epic', text: 'Sa « casserole » de 7 étoiles aide à trouver l’étoile Polaire, qui montre le nord.' },
      stars: [['Alkaid', 8, 114.3], ['Mizar', 12.6, 97], ['Alioth', 21.5, 89.9], ['Megrez', 31.4, 80.6], ['Phecda', 42.2, 82.3],
              ['Merak', 50, 65.1], ['Dubhe', 39.6, 57.4], ['Muscida', 59.1, 15.7], ['Talitha', 88.6, 32.6], ['Tania', 88.2, 72.8]],
      extra: [['θ', 75.4, 43.3, 3.17], ['ψ', 69.9, 85.4, 3.01], ['χ', 53.8, 90.9, 3.69], ['ν', 88.8, 107.5, 3.48], ['ξ', 92, 110.3, 3.79],
              ['23', 49.3, 33, 3.65], ['κ', 90.2, 35.1, 3.6], ['λ', 86.4, 69, 3.45], ['Alcor', 12, 97, 4]],
      lines: [['Alkaid', 'Mizar'], ['Mizar', 'Alioth'], ['Alioth', 'Megrez'], ['Megrez', 'Phecda'], ['Phecda', 'Merak'], ['Merak', 'Dubhe'],
              ['Dubhe', 'Megrez'], ['Dubhe', '23'], ['23', 'Muscida'], ['Merak', 'θ'], ['θ', 'Talitha'], ['Talitha', 'κ'], ['Phecda', 'χ'],
              ['χ', 'ψ'], ['ψ', 'Tania'], ['Tania', 'λ'], ['χ', 'ν'], ['ν', 'ξ']],
      via: { 6: ['23'] } },
    { id: 'orion', name: 'Orion', of: 'd’Orion', opened: 'Orion est ouvert', icon: '🏹', first: 411, from: '2026-12-21',
      sign: ['📡', 'Satellites GPS', '20 200 km'],
      myth: 'Le chasseur géant de la mythologie grecque. On le voit l’hiver : ses 3 étoiles alignées forment sa ceinture.',
      card: { id: 'st2', theme: 'Constellations', icon: '✨', name: 'Orion', rarity: 'epic', text: 'Le chasseur géant de l’hiver. Bételgeuse, son épaule rouge, est des centaines de fois plus large que le Soleil.' },
      stars: [['Saïph', 33.7, 123], ['Rigel', 65.4, 117.1], ['L’Épée', 45.5, 108.1], ['La Ceinture', 44.8, 90.1], ['Bellatrix', 55.2, 61.6],
              ['Le Bouclier', 84.6, 76.2], ['Tabit', 88.6, 58.8], ['Meïssa', 45.9, 48], ['La Massue', 15.6, 28.6], ['Bételgeuse', 27, 57.4]],
      extra: [['Alnitak', 40.5, 92.9, 1.77], ['Mintaka', 48.8, 86.6, 2.23], ['π2', 87.8, 51.4, 4.35], ['π1', 83.6, 46.7, 4.6], ['π4', 87.4, 64.1, 3.69],
              ['μ', 20.3, 48.7, 4.12], ['ξ', 11.4, 30.7, 4.45], ['χ1', 28.2, 7, 4.39], ['θ1', 45.7, 106.1, 4], ['42', 45.6, 104, 4.6]],
      lines: [['Bételgeuse', 'Meïssa'], ['Meïssa', 'Bellatrix'], ['Bételgeuse', 'Bellatrix'], ['Bételgeuse', 'Alnitak'], ['Bellatrix', 'Mintaka'],
              ['Mintaka', 'La Ceinture'], ['La Ceinture', 'Alnitak'], ['Alnitak', 'Saïph'], ['Mintaka', 'Rigel'], ['Bellatrix', 'Tabit'], ['π1', 'π2'],
              ['π2', 'Tabit'], ['Tabit', 'π4'], ['π4', 'Le Bouclier'], ['Bételgeuse', 'μ'], ['μ', 'ξ'], ['ξ', 'La Massue'], ['La Massue', 'χ1'],
              ['42', 'θ1'], ['θ1', 'L’Épée']],
      via: { 3: ['Mintaka'], 5: ['π4'], 6: ['π2', 'π1'], 8: ['ξ', 'μ'] } },
    { id: 'scorpion', name: 'Scorpion', of: 'du Scorpion', opened: 'Le Scorpion est ouvert', icon: '🦂', first: 421, from: '2026-12-28',
      sign: ['🌕', 'La Lune', '384 400 km'],
      myth: 'Selon la légende, ce scorpion a tué le chasseur Orion. Depuis, Orion se couche quand le Scorpion se lève.',
      card: { id: 'st3', theme: 'Constellations', icon: '✨', name: 'Scorpion', rarity: 'epic', text: 'Antarès, son cœur rouge, est si grosse qu’à la place du Soleil, elle avalerait Mars.' },
      stars: [['Le Dard', 16.9, 87.4], ['Sargas', 16.9, 110], ['La Queue', 34.4, 108.8], ['Xamidimura', 47.9, 88.7], ['Larawag', 49, 74.8],
              ['Antarès', 65.9, 45.9], ['Iklil', 92, 58.1], ['Fang', 91.7, 46.3], ['Dschubba', 91.8, 32.9], ['Acrab', 88.4, 21.7]],
      extra: [['ν', 82.5, 20, 4], ['Alniyat', 72.9, 43.1, 2.89], ['Paikauhale', 60.4, 52.4, 2.82], ['ζ2', 46.3, 104.9, 3.62],
              ['ι1', 8, 100.3, 3], ['Girtab', 11.2, 95.6, 2.39], ['Lesath', 19.1, 87.9, 2.69]],
      lines: [['Acrab', 'Dschubba'], ['Dschubba', 'Fang'], ['Fang', 'Iklil'], ['Acrab', 'ν'], ['Dschubba', 'Alniyat'], ['Alniyat', 'Antarès'],
              ['Antarès', 'Paikauhale'], ['Paikauhale', 'Larawag'], ['Larawag', 'Xamidimura'], ['Xamidimura', 'ζ2'], ['ζ2', 'La Queue'],
              ['La Queue', 'Sargas'], ['Sargas', 'ι1'], ['ι1', 'Girtab'], ['Girtab', 'Le Dard'], ['Le Dard', 'Lesath']],
      via: { 0: ['Girtab', 'ι1'], 2: ['ζ2'] } },
    // 17/12 : les 7 suivantes (niveaux 431 à 500). Panneaux : le voyage continue, toujours plus loin, jusqu’à l’étoile Polaire.
    { id: 'cassiopee', name: 'Cassiopée', of: 'de Cassiopée', opened: 'Cassiopée est ouverte', icon: '👑', first: 431, from: '2026-12-28',
      sign: ['☀️', 'Le Soleil', '150 millions\nde km'],
      myth: 'Une reine de la mythologie grecque, assise sur son trône. Dans le ciel du nord, on la voit toute l’année.',
      card: { id: 'st4', theme: 'Constellations', icon: '✨', name: 'Cassiopée', rarity: 'epic', text: 'En 1572, une « étoile nouvelle » y a brillé aussi fort que Vénus, même en plein jour : une supernova.' },
      stars: [['Rhô', 92, 80], ['Caph', 80.9, 74], ['Kappa', 64.3, 57.6], ['Schedar', 62.1, 89.1], ['Fulu', 65.5, 102],
              ['Marfak', 41.1, 96], ['Navi', 51.1, 69], ['Ruchbah', 33.5, 70.4], ['Psi', 37.7, 31.8], ['Segin', 20, 51]],
      extra: [['Achird', 56.1, 83.1, 3.46], ['Iota', 8, 28, 4.46]],
      lines: [['Caph', 'Schedar'], ['Schedar', 'Navi'], ['Navi', 'Ruchbah'], ['Ruchbah', 'Segin']],
      via: {} },
    { id: 'cygne', name: 'Cygne', of: 'du Cygne', opened: 'Le Cygne est ouvert', icon: '🦢', first: 441, from: '2027-01-04',
      sign: ['🪐', 'Neptune', '4,5 milliards\nde km'],
      myth: 'Un grand cygne en plein vol, ailes déployées, au milieu de la Voie lactée. On le voit surtout l’été.',
      card: { id: 'st5', theme: 'Constellations', icon: '✨', name: 'Cygne', rarity: 'epic', text: '61 du Cygne est la toute première étoile dont on a mesuré la distance, en 1838.' },
      stars: [['61 du Cygne', 25.4, 73.1], ['Zêta', 17.8, 100.6], ['Aljanah', 37.5, 89.6], ['Êta', 70.7, 85.3], ['Albireo', 92, 107.2],
              ['Kappa', 84.1, 22.8], ['Fawaris', 73.9, 52.3], ['Sadr', 53.2, 69.5], ['Deneb', 42.1, 53.3], ['Azelfafage', 11.9, 29.7]],
      extra: [['Thêta', 76.2, 35.2, 4.49], ['Iota', 78.9, 29.6, 3.76], ['Omicron', 57.5, 48.6, 3.8], ['Nu', 32.1, 65.9, 3.94],
              ['Xi', 28.4, 56.7, 3.72], ['Rhô', 12.5, 48.7, 3.98], ['Pi2', 8, 35.1, 4.23], ['Phi', 84.4, 100.5, 4.68]],
      lines: [['Deneb', 'Sadr'], ['Sadr', 'Êta'], ['Êta', 'Albireo'], ['Fawaris', 'Sadr'], ['Sadr', 'Aljanah'], ['Fawaris', 'Thêta'],
              ['Thêta', 'Iota'], ['Iota', 'Kappa'], ['Aljanah', 'Zêta']],
      via: { 5: ['Iota', 'Thêta'] } },
    { id: 'lion', name: 'Lion', of: 'du Lion', opened: 'Le Lion est ouvert', icon: '🦁', first: 451, from: '2027-01-04',
      sign: ['🛰️', 'Voyager 1', '26 milliards\nde km'],
      myth: 'Le lion de Némée, tué par Héraclès lors de ses douze travaux. On le voit surtout au printemps.',
      card: { id: 'st6', theme: 'Constellations', icon: '✨', name: 'Lion', rarity: 'epic', text: 'Régulus tourne si vite sur elle-même, en 16 heures, qu’elle est toute aplatie aux pôles.' },
      stars: [['Denebola', 24.1, 123], ['Zosma', 24.2, 88], ['Chertan', 38, 97.3], ['Régulus', 74.2, 58.5], ['Al Jabhah', 60.9, 50.4],
              ['Algieba', 47.6, 54.1], ['Adhafera', 38.7, 46.4], ['Ras Elased', 48.2, 25.3], ['Alterf', 55.2, 16.6], ['Kappa', 47.7, 7]],
      extra: [['Rasalas', 39.4, 26.7, 3.88], ['Subra', 90.8, 42.2, 3.52], ['Rhô', 72.2, 79.7, 3.84], ['Iota', 47.1, 113.1, 4],
              ['93 Leo', 9.2, 110.9, 4.5]],
      lines: [['Kappa', 'Alterf'], ['Alterf', 'Ras Elased'], ['Ras Elased', 'Rasalas'], ['Rasalas', 'Adhafera'], ['Adhafera', 'Algieba'], ['Algieba', 'Al Jabhah'],
              ['Al Jabhah', 'Régulus'], ['Algieba', 'Zosma'], ['Zosma', 'Denebola'], ['Denebola', 'Chertan'], ['Chertan', 'Régulus']],
      via: {  } },
    { id: 'pegase', name: 'Pégase', of: 'de Pégase', opened: 'Pégase est ouvert', icon: '🐴', first: 461, from: '2027-01-11',
      sign: ['⭐', 'Proxima', '4,2\nannées-lumière'],
      myth: 'Le cheval ailé de la mythologie grecque. Dans le ciel d’automne, on le voit… la tête en bas !',
      card: { id: 'st7', theme: 'Constellations', icon: '✨', name: 'Pégase', rarity: 'epic', text: 'Pégase est la 7e plus grande des 88 constellations du ciel.' },
      stars: [['Enif', 20.7, 122.4], ['Biham', 8, 102.5], ['Homam', 22.5, 77.7], ['Markab', 36.2, 60.5], ['Helvetios', 53, 66.2],
              ['Sadalbari', 64.5, 71.5], ['Matar', 81.7, 76.2], ['Scheat', 75.3, 62.3], ['Salm', 62.6, 50.2], ['Algenib', 39.3, 7.6]],
      extra: [['Alpheratz', 83.2, 17.7, 2.07], ['Pi', 92, 97.6, 4.28], ['Iota', 67.8, 101.2, 3.77], ['Kappa', 70.3, 117, 4.14]],
      lines: [['Markab', 'Scheat'], ['Scheat', 'Alpheratz'], ['Alpheratz', 'Algenib'], ['Algenib', 'Markab'], ['Markab', 'Homam'], ['Homam', 'Biham'],
              ['Biham', 'Enif'], ['Scheat', 'Matar'], ['Matar', 'Pi'], ['Scheat', 'Sadalbari'], ['Sadalbari', 'Iota'], ['Iota', 'Kappa']],
      via: { 8: ['Alpheratz'] } },
    { id: 'andromede', name: 'Andromède', of: 'd’Andromède', opened: 'Andromède est ouverte', icon: '👸', first: 471, from: '2027-01-11',
      sign: ['✨', 'Sirius', '8,6\nannées-lumière'],
      myth: 'Une princesse de la mythologie grecque. Tout près d’elle, on voit à l’œil nu une autre galaxie que la nôtre !',
      card: { id: 'st8', theme: 'Constellations', icon: '✨', name: 'Andromède', rarity: 'epic', text: 'La galaxie d’Andromède est si loin que sa lumière a voyagé 2,5 millions d’années pour arriver jusqu’à nous.' },
      stars: [['Veritate', 92, 87], ['Alpheratz', 52.5, 111], ['Delta', 33.8, 94.2], ['Mirach', 23.3, 67.8], ['Almach', 8, 25.2],
              ['Titawin', 20, 39.9], ['Nembus', 35.6, 19], ['Adhil', 36.5, 33.9], ['Mu', 36.6, 64.2], ['La Galaxie', 49.8, 60.6]],
      extra: [['Pi', 40.4, 86, 4.34], ['Sigma', 57.3, 82.5, 4.51], ['Thêta', 61, 76.7, 4.61], ['Phi', 46.5, 33.5, 4.26],
              ['Iota', 92, 71.6, 4.29]],
      lines: [['Alpheratz', 'Delta'], ['Delta', 'Mirach'], ['Mirach', 'Almach'], ['Mirach', 'Mu']],
      via: {} },
    { id: 'gemeaux', name: 'Gémeaux', of: 'des Gémeaux', opened: 'Les Gémeaux sont ouverts', icon: '👬', first: 481, from: '2027-01-18',
      sign: ['⭐', 'Pollux', '34\nannées-lumière'],
      myth: 'Deux jumeaux inséparables de la mythologie grecque, placés côte à côte dans le ciel par Zeus.',
      card: { id: 'st9', theme: 'Constellations', icon: '✨', name: 'Gémeaux', rarity: 'epic', text: 'Castor n’est pas une étoile, mais six : trois couples d’étoiles qui tournent ensemble.' },
      stars: [['Alzirr', 64.5, 109.9], ['Alhena', 71.4, 95], ['Tejat', 84.2, 69.1], ['Mebsuta', 63.9, 59.5], ['Mekbuda', 45.4, 78.4],
              ['Wasat', 30.4, 72.5], ['Pollux', 8.3, 46.8], ['Castor', 18.8, 31.6], ['Tau', 39.2, 39.2], ['Thêta', 54.9, 23.7]],
      extra: [['Upsilon', 16.5, 52, 4.06], ['Iota', 26, 48.8, 3.78], ['Kappa', 8, 61.6, 3.57], ['Lambda', 31.8, 94.8, 3.58],
              ['Nu', 79.1, 78.9, 4.13], ['Propus', 92, 68.5, 3.31], ['Jishui', 15.5, 20.1, 4.89]],
      lines: [['Castor', 'Tau'], ['Tau', 'Thêta'], ['Tau', 'Mebsuta'], ['Mebsuta', 'Tejat'], ['Tejat', 'Propus'], ['Mebsuta', 'Nu'],
              ['Pollux', 'Upsilon'], ['Upsilon', 'Wasat'], ['Wasat', 'Mekbuda'], ['Mekbuda', 'Alhena'], ['Wasat', 'Lambda'], ['Lambda', 'Alzirr'],
              ['Pollux', 'Kappa'], ['Tau', 'Iota'], ['Iota', 'Upsilon']],
      via: { 5: ['Upsilon'] } },
    { id: 'petite-ourse', name: 'Petite Ourse', of: 'de la Petite Ourse', opened: 'La Petite Ourse est ouverte', icon: '🧸', first: 491, from: '2027-01-18',
      sign: ['⭐', 'Étoile polaire', 'environ 440\nannées-lumière'],
      myth: 'Au bout de sa queue brille l’étoile Polaire : presque immobile, tout le ciel semble tourner autour d’elle.',
      card: { id: 'st10', theme: 'Constellations', icon: '✨', name: 'Petite Ourse', rarity: 'epic', text: 'Il y a près de 5 000 ans, ce n’était pas l’étoile Polaire qui montrait le nord, mais Thuban, une étoile du Dragon.' },
      stars: [['Tau', 54, 123], ['Xi', 71.4, 103.5], ['4 UMi', 62.6, 66.8], ['Kochab', 53.7, 84.3], ['Pherkad', 43.9, 95.3],
              ['Êta', 28.6, 74.6], ['Zêta', 39.2, 67.2], ['Epsilon', 32.3, 45.1], ['Yildun', 37.8, 23.9], ['Polaire', 46.4, 7]],
      extra: [],
      lines: [['Polaire', 'Yildun'], ['Yildun', 'Epsilon'], ['Epsilon', 'Zêta'], ['Zêta', 'Kochab'], ['Kochab', 'Pherkad'], ['Pherkad', 'Êta'],
              ['Êta', 'Zêta']],
      via: {} }
];
const STAR_CARDS = STAR_CONSTS.filter(c => !c.soon).map(c => c.card);
/* 17/12 : « descendant » n’est pas une faute de frappe d’« ascendant » (question des Gémeaux) : refusé dans les deux sens. */
if (STARS_ON && typeof CLOSE_WRONG !== 'undefined') CLOSE_WRONG.push([/^(?:(?:mon|son|ton) )?ascendants?$/, /^(?:(?:mon|son|ton) )?descendants?$/]);

/* ---------- Progression ---------- */
function starData() {
    const d = state.data;
    if (!d.stars || typeof d.stars !== 'object') d.stars = {};
    if (!d.stars.done || typeof d.stars.done !== 'object') d.stars.done = {};
    if (!d.stars.fete || typeof d.stars.fete !== 'object') d.stars.fete = {};
    return d.stars;
}
const starById = id => STAR_CONSTS.find(c => c.id === id);
const starReleased = c => !c.soon && (BAC || todayKey() >= c.from);
const starList = () => STAR_CONSTS.filter(starReleased);
const starGate = () => !!state.data.done[MAX_LEVEL];   // il faut avoir fini le niveau 400
const starDone = c => { const sd = starData(); for (let i = 0; i < 10; i++) if (!sd.done[c.first + i]) return false; return true; };
const starCount = c => { const sd = starData(); let k = 0; for (let i = 0; i < 10; i++) if (sd.done[c.first + i]) k++; return k; };
/** 1er niveau pas encore réussi, dans l'ordre (0 = tout ce qui est sorti est fait). */
function starCurrent() {
    const sd = starData();
    for (const c of starList()) for (let i = 0; i < 10; i++) if (!sd.done[c.first + i]) return c.first + i;
    return 0;
}
/** Constellation ouverte : sortie, et la précédente est entièrement allumée (pas d'attente en plus). */
const starIsOpen = c => starReleased(c) && (starDone(c) || starCurrent() >= c.first);
const starTotalDone = () => starList().reduce((s, c) => s + starCount(c), 0);

/* ---------- Contenu d'un niveau ---------- */
/** n → 6 questions : 5 classiques (des plus faciles aux plus dures au fil de la constellation) + 1 « spéciale »
 *  (rébus, vrai ou faux ou devine l’année, dans l’ordre du fichier ciel.js : une par niveau). 16/12 : avant, 2 + 2 + 2. */
const starSpecial = q => q.tf || q.year !== undefined || q.rebus;
function starQuestionLevels(c) {
    const bank = window.STAR_BANKS[c.id] || [];
    const sortD = list => [...list].sort((a, b) => (a.d + escNoise(a.id) * 0.5) - (b.d + escNoise(b.id) * 0.5) || a.id - b.id);
    const groups = [sortD(bank.filter(q => !starSpecial(q))), bank.filter(starSpecial)];
    const qIdx = STAR_KINDS.map((k, i) => (k === 'q' ? i : -1)).filter(i => i >= 0);
    const out = {};
    qIdx.forEach((i, j) => {
        out[c.first + i] = groups.flatMap(g => g.slice(Math.floor(j * g.length / qIdx.length), Math.floor((j + 1) * g.length / qIdx.length)));
    });
    return out;
}
/** Révisions : 2 questions ratées au plus, des niveaux d'avant de la même constellation ; 29/12 (1.7, demande de l'utilisateur) : et des
    constellations d'avant (sinon une question ratée dans la Grande Ourse ne revenait plus jamais). Les plus ratées d'abord. */
function starReviews(c, n, lv) {
    const before = new Set(Object.entries(lv).filter(([k]) => Number(k) < n).flatMap(([, qs]) => qs.map(q => q.id)));
    const older = V17 ? STAR_CONSTS.filter(x => !x.soon && x.first < c.first).flatMap(x => window.STAR_BANKS[x.id] || []) : [];
    return shuffle([...older, ...(window.STAR_BANKS[c.id] || []).filter(q => before.has(q.id))].filter(q => missCount(q.id) > 0 && !isLater(q.id)))
        .sort((a, b) => missCount(b.id) - missCount(a.id)).slice(0, 2);
}
/** Paires : 3 grilles, familles de thèmes différents, prises dans TOUTES les familles (essai : pas encore de familles à elles). */
function starPairGrids() {
    const near = f => f.pairs.filter(p => Math.abs(p[2] - STAR_T) <= 1.2).length;
    const fams = [];
    // 17/12 : d'abord les familles réservées aux étoiles (etoiles/ciel.js), les autres seulement s'il en manque
    const mine = shuffle((window.STAR_PAIRS || []).filter(f => near(f) >= PAIRS_PER_GRID));
    for (const f of [...mine, ...shuffle(PAIR_FAMILIES.filter(f => near(f) >= PAIRS_PER_GRID))]) {
        if (fams.length < PAIRS_GRIDS && !fams.some(g => g.theme === f.theme)) fams.push(f);
    }
    return fams.map(family => ({ family, pairs: pickPairs(family, STAR_T), matched: new Set(), failed: new Set(), order: null }));
}
/** Frises : 3 frises de 5 cartes (les familles des dernières frises jouées passent derrière, comme au parcours). */
function starOrderRounds() {
    const near = f => f.items.filter(it => Math.abs(it[3] - STAR_T) <= 1.2).length;
    const recent = state.data.orderRecent || [];
    const fams = [];
    // 17/12 : d'abord les frises réservées aux étoiles (etoiles/ciel.js), les autres seulement s'il en manque
    const mine = (window.STAR_ORDER || []).filter(f => near(f) >= 5);
    const w = f => (recent.includes(f.id) ? 0.15 : 1);
    for (const f of [...weightedPick(mine, w, mine.length), ...weightedPick(ORDER_FAMILIES.filter(f => near(f) >= 5), w, ORDER_FAMILIES.length)]) {
        if (fams.length < ORDER_ROUNDS && !fams.some(g => g.theme === f.theme)) fams.push(f);
    }
    state.data.orderRecent = [...fams.map(f => f.id), ...recent.filter(id => !fams.some(f => f.id === id))].slice(0, 6);
    return fams.map(family => ({ family, items: pickOrderItems(family, STAR_T, 5, 0.6), placed: [], checked: false }));
}
function starItems(c, n, dia = false) {   // dia (28/12) : tentative de diamant = sans révisions
    const kind = STAR_KINDS[n - c.first];
    if (kind === 'q') {
        const lv = starQuestionLevels(c);
        return shuffle([...lv[n].map(q => ({ q, review: false })), ...(dia ? [] : starReviews(c, n, lv)).map(q => ({ q, review: true }))]);
    }
    if (kind === 'pairs') return starPairGrids();
    if (kind === 'order') return starOrderRounds();
    // Défi : 10 questions de la constellation, les plus ratées d'abord
    return shuffle([...(window.STAR_BANKS[c.id] || [])]).sort((a, b) => missCount(b.id) - missCount(a.id)).slice(0, 10).map(q => ({ q, review: false }));
}

/* ---------- Lancer un niveau (même chemin que les escales : startSession prend le niveau préparé) ---------- */
let starPending = null;
const starOrigTake = escTakePending;
escTakePending = function () {
    const sp = starPending;
    starPending = null;
    if (sp) { state.star = sp.star; return sp; }
    state.star = null;
    return starOrigTake();
};
function starStart(c, n, dia = false) {
    const kind = STAR_KINDS[n - c.first];
    const done = !!starData().done[n];
    starPending = { mode: kind === 'q' ? 'level' : kind, items: starItems(c, n, dia), esc: null, cost: !done || dia, replay: done && !dia, dia, star: { c: c.id, n } };
    startSession(starPending.mode);
    starPending = null;   // startSession l'a pris (ou a renoncé : pas de goutte)
}
const starName = (c, n) => c.stars[n - c.first][0];
async function starTap(c, n) {
    if (!starGate()) { showToast(`🔒 Termine le niveau ${MAX_LEVEL} pour monter jusqu’aux étoiles.`); return; }
    const sd = starData();
    const done = !!sd.done[n];
    const cur = starCurrent();
    if (!done && n !== cur) {
        showToast(cur && cur < n ? `🔒 Allume d’abord ${starName(starById(starOf(cur).id), cur)} (niveau ${cur}).` : '🔒 Pas encore.');
        return;
    }
    const kind = STAR_KINDS[n - c.first];
    const lv = kind === 'q' ? starQuestionLevels(c) : null;
    const rv = lv ? starReviews(c, n, lv).length : 0;
    const what = kind === 'q' ? `6 questions${rv ? ` + ${plural(rv, 'révision', 'révisions')}` : ''}`   // 20/12 : le rébus / vrai ou faux est déjà dit sur la carte de la constellation
        : kind === 'pairs' ? '3 grilles de paires' : kind === 'order' ? '3 frises de 5 cartes · 2 cœurs' : '10 questions de la constellation · 2 cœurs';
    if (done && diaOpen()) {   // 28/12 (1.7) : tenter le diamant ou rejouer (même fenêtre que le parcours)
        const size = kind === 'q' ? '6 questions' : kind === 'pairs' ? '3 grilles' : kind === 'order' ? '3 frises' : '10 questions';
        diaAsk({
            n,
            icon: STAR_KIND_ICON[kind] || '✨',
            title: `${kind === 'challenge' ? 'Défi' : 'Niveau'} ${n}`,
            name: starName(c, n),
            kind,
            what: size,
            again: [size, rv ? `+ ${plural(rv, 'révision', 'révisions')}` : ''],
            hearts: kind === 'order' || kind === 'challenge' ? 2 : 3,
            missions: 'escale',
            missionsHelp: '🗓️ Les niveaux des étoiles refaits ne comptent pas pour les missions (seulement la première fois).',
            play: dia => starStart(c, n, dia)
        });
        return;
    }
    syncDrops();
    const drops = state.data.drops;
    const rd = done ? replayTilesData('escale', n) : null;
    if (rd) rd.helps[2] = '🗓️ Les niveaux des étoiles refaits ne comptent pas pour les missions (seulement la première fois).';
    const info = rd ? rd.tiles
        : [{ big: `💧 ${drops}`, label: 'gouttes' }, { big: `💧 ${Math.max(0, drops - 1)}`, label: 'il t’en restera', tone: drops > 1 ? null : 'warn' }];
    const asked = askConfirm({
        title: `${STAR_KIND_ICON[kind] || '✨'} ${kind === 'challenge' ? 'Défi' : 'Niveau'} ${n} · ${starName(c, n)}`,
        info,
        sub: what,
        text: kind === 'challenge' && !done ? 'Réussis-le pour allumer toute la constellation !' : '',
        yes: done ? 'Rejouer' : 'Commencer · −1 💧', no: 'Plus tard'
    });
    if (rd) replayTilesHelp($('askInfo').firstElementChild, rd.helps);
    if (!(await asked)) return;
    starStart(c, n);
}
const starOf = n => STAR_CONSTS.find(c => !c.soon && n >= c.first && n < c.first + 10);

/* ---------- Pendant la partie : étiquette de la question ---------- */
const starOrigShowCard = showCard;
showCard = function () {
    starOrigShowCard();
    // 31/12 (1.8) : date d'une étoile reposée par le bouton ↻ : dire qu'on a droit à 5 ans d'écart (dans les étoiles, c'est dans l'étiquette)
    if (V18 && state.mode === 'review' && state.current?.q.year !== undefined) {
        $('challengeTag').hidden = false;
        $('challengeTag').textContent = '📅 À 5 ans près';
    }
    if (!state.star) return;
    const c = starById(state.star.c);
    const q = state.current && state.current.q;
    const tag = $('challengeTag');
    tag.hidden = false;
    tag.textContent = state.mode === 'challenge' && !state.dia ? `🏆 Défi · ${state.done + 1}/${state.total}`
        : `${state.dia ? `💎 Diamant · ${state.done + 1}/${state.total}` : `${c.icon} ${c.name}`}${q && q.year !== undefined ? ' · Devine l’année (à 5 ans près)' : q && q.tf ? ' · Vrai ou faux' : ''}`;
};

/* ---------- Fin d'un niveau des étoiles ---------- */
const starOrigEndSession = endSession;
endSession = function (win) {
    if (!state.star) return starOrigEndSession(win);
    const heard = state.phase === 'pairs-lost';   // 27/12 (1.7) : son de défaite déjà joué, avec le bandeau rouge des paires (showPairsAnswers)
    const c = starById(state.star.c);
    const n = state.star.n;
    const k = n - c.first;
    const kind = STAR_KINDS[k];
    stopTimer();
    queueStats(win ? 'won' : 'lost');
    state.phase = 'over';
    $('cardView').hidden = true;
    $('pairsView').hidden = true;
    $('orderView').hidden = true;
    $('endView').hidden = false;
    if (!win) {
        if (!heard) playSound('lose');
        setEnd(state.dia ? diaLostEnd(`L’étoile ${starName(c, n)}`, 'dorée', 'Retour aux étoiles') : {
            emoji: '💔',
            title: kind === 'challenge' ? 'Défi raté' : 'Niveau raté',
            text: `💔 Plus de cœurs. L’étoile ${starName(c, n)} t’attend : tu peux réessayer quand tu veux.`,
            extra: xpSummary(),
            primary: retryLabel(),
            onPrimary: () => starStart(c, n),
            secondary: 'Retour aux étoiles',
            onSecondary: returnToMap
        });
        if (!state.dia) showRescueOption();
        bumpStreak();
        renderHeader();
        checkBadges();
        return;
    }
    $('progressBar').style.width = '100%';
    if (PAL_ELEC) placeProgressRider(100);
    bumpStreak();
    const diaBefore = !diaOpen() || diaHas(n);   // 28/12 (1.7)
    if (state.errors === 0 && !state.replay) { addXp(XP_FLAWLESS); state.data.totals.flawless++; notePerfect(starData(), n); }
    if (kind === 'challenge' && !state.replay) addXp(XP_CHALLENGE_WIN);
    if (!state.replay) {   // comme un niveau du parcours pour les missions
        missionEvent('levels');
        if (state.errors === 0) missionEvent('flawless');
        if (kind === 'order') missionEvent('order');
        if (kind === 'pairs') missionEvent('pairs');
    }
    const diaNew = !diaBefore && diaHas(n);
    if (diaNew) diaDrop = n;
    const sd = starData();
    const first = !sd.done[n];
    sd.done[n] = sd.done[n] || todayKey();
    const complete = first && k === 9;
    if (first && k < 9) starUi.hop = { c: c.id, from: n, to: n + 1 };   // Kulti ira allumer l'étoile suivante
    setEnd({
        emoji: kind === 'challenge' ? '🏆' : '✨',
        face: kind === 'challenge' || state.errors === 0 ? 'fier' : 'content',
        title: state.dia ? `${starName(c, n)} en diamant !` : complete ? `${c.name} : toutes les étoiles !` : kind === 'challenge' ? 'Défi relevé !' : `Niveau ${n} terminé !`,
        text: state.dia ? `${starAllDia(c) ? `👑 ${c.name} : toute la constellation est en diamant !\n` : ''}${diaWonText()}`
            : (diaNew ? '💎 Sans faute et sans aide : elle est en diamant !\n' : diaWhyNot(n, diaOpen())) + (complete ? `✨ La constellation va s’illuminer…\n🃏 Carte « ${c.card.name} » à gagner`
            : first && k < 9 ? `L’étoile suivante s’allume : ${c.stars[k + 1][0]}.` : ''),
        stamp: diaStamp(n) && !complete,
        stats: [statXp(), statAccuracy(), statTime()],
        extra: rewardSummary(),
        primary: complete ? 'Voir la constellation' : 'Continuer',
        onPrimary: returnToMap
    });
    playSound('win');
    launchConfetti();
    saveData();
    renderHeader();
    checkBadges();
};

/* ---------- Retour d'un niveau des étoiles : le parcours, ouvert sur la constellation ---------- */
const starOrigReturn = returnToMap;
returnToMap = function () {
    const s = state.star;
    state.star = null;
    if (s && STARS_ON) starUi.focus = s.c;   // le parcours s'ouvrira sur cette constellation (Kulti y allume l'étoile suivante)
    return starOrigReturn.apply(this, arguments);
};

/* ============================================================================================================
   16/12 (choix A de l'utilisateur) : les constellations DANS le parcours, au-dessus du niveau 400.
   Plus d'écran à part ni de bouton d'entrée : on continue de monter. Une « porte » (✨ Les étoiles), puis les constellations
   empilées (la 1re juste au-dessus du 400), chacune à peu près de la hauteur de l'écran, avec sa vraie forme et son « ▶ Jouer ».
   La barre du haut et les onglets restent là. Fond de nuit : #starNight (derrière, comme la bande du ciel des nuages).
   Une constellation n'est redessinée que si quelque chose a changé pour elle (empreinte data-sig) : « Continuer » reste rapide.
   ============================================================================================================ */
const starUi = { hop: null, feting: null, drawn: null, focus: null, feteWait: 0, gate: null, blocks: {} };
const starWait = ms => new Promise(r => setTimeout(r, ms));
const starViews = () => [...starList(), ...STAR_CONSTS.filter(c => c.soon)];
function starDefaultView() {
    const cur = starCurrent();
    const c = cur ? starOf(cur) : starList()[starList().length - 1];
    return (c || STAR_CONSTS[0]).id;
}
const starDateLabel = day => new Date(`${day}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
const starBlock = id => starUi.blocks[id] && starUi.blocks[id].isConnected ? starUi.blocks[id] : null;

/** Ce qui cache le haut de la page : la barre du haut, le bandeau d'un événement et l'interrupteur « Parcours | Escales »
 *  (collés en haut). Leur place VOULUE (style.top) + leur hauteur : la mesure à l'écran est fausse pendant l'arrivée sur la page. */
function starTopCover() {
    let top = topbarHeight();
    const eb = $('eventBanner');
    if (eb && !eb.hidden) top = Math.max(top, (parseFloat(eb.style.top) || 0) + eb.offsetHeight);
    const sw = $('escSwitch');
    if (sw && !sw.hidden && sw.offsetParent !== null) top = Math.max(top, (parseFloat(sw.style.top) || top) + sw.offsetHeight);
    return top + 4;
}
/** Hauteur des onglets du bas (téléphone) : 0 sur grand écran (onglets en haut). */
function starNavH() {
    const nav = document.querySelector('nav.nav');
    if (!nav) return 0;
    const r = nav.getBoundingClientRect();
    return r.height && r.top > innerHeight / 2 ? Math.max(0, innerHeight - r.top) : 0;
}
/** Place visible pour une constellation, entre la barre du haut et les onglets du bas. Hauteur STABLE (clientHeight ne bouge
 *  pas quand la barre d'adresse de Chrome se cache en défilant) et arrondie : pas de dessin refait pour quelques pixels. */
function starAvail() {
    const h = document.documentElement.clientHeight || innerHeight;
    return Math.max(300, Math.round((h - starTopCover() - starNavH()) / 20) * 20);
}

/** 28/12 (1.7) : étoiles en diamant d'une constellation (0 tant que l'option n'est pas ouverte). */
const starDiaCount = c => (c.soon || !diaOpen() ? 0 : Array.from({ length: 10 }, (_, i) => c.first + i).filter(n => starData().done[n] && diaHas(n)).length);
const starAllDia = c => starDiaCount(c) === 10;
/** Texte sous le nom de la constellation. */
function starStatus(c) {
    if (c.soon) return 'Bientôt';
    if (!starReleased(c)) return `🔒 S’ouvre le ${starDateLabel(c.from)}`;
    if (starAllDia(c)) return '💎 10 / 10 en diamant';
    if (starDone(c)) return `✓ Constellation complète${starDiaCount(c) ? ` · 💎 ${starDiaCount(c)} / 10` : ''}`;
    return `${starCount(c)} / 10 étoiles allumées · niveaux ${c.first} à ${c.first + 9}`;
}
/** Empreinte : tout ce qui change le dessin d'une constellation. Même empreinte = rien à refaire. */
function starBlockSig(c, w, avail) {
    const sd = starData();
    const bits = c.soon ? '' : Array.from({ length: 10 }, (_, i) => (sd.done[c.first + i] ? (diaOpen() && diaHas(c.first + i) ? 2 : 1) : 0)).join('');   // 2 = en diamant (28/12)
    return [w, avail, starGate() ? 1 : 0, c.soon ? 's' : starReleased(c) ? 'r' : 'l', !c.soon && starIsOpen(c) ? 'o' : '', bits,
        starGate() ? starCurrent() : 0, sd.fete[c.id] ? 'f' : '', c.card && state.data.cards[c.card.id] ? 'k' : '',
        starUi.feting === c.id ? `F${starUi.drawn === c.id ? 'd' : ''}` : '', kultiPending() ? '!' : '',
        c.soon ? '' : Array.from({ length: 10 }, (_, i) => starFriendsAt(c.first + i).map(f => f.pseudo).join('+')).join(',')].join('|');   // 17/12 : amis
}

/** Ajoute (ou remet) la porte et les constellations tout en haut du parcours, et redessine celles qui ont changé.
 *  La vue ne bouge pas : ce qui est au milieu de l'écran reste à sa place (la page grandit au-dessus). */
function starEnsureZone() {
    const list = $('mapPath');
    if (!STARS_ON || !list || !list.querySelector(':scope > .stop')) return;
    const scr = $('mapScreen');
    const visible = !scr.hidden && !scr.classList.contains('is-esc');
    if (V17 && starZoneOk(list, visible)) return;   // 28/12 (1.7) : rien n'a changé (appelée 3 fois par retour au parcours)
    let anchor = null, before = 0;
    if (visible) {   // repère : l'élément du parcours au milieu de l'écran
        const hit = document.elementsFromPoint(innerWidth / 2, innerHeight / 2).find(e => e.closest('#mapPath > li'));
        anchor = hit ? hit.closest('#mapPath > li') : list.querySelector(':scope > .stop');
        before = anchor.getBoundingClientRect().top;
    }
    let gate = starUi.gate;
    if (!gate) {
        gate = starUi.gate = el('li', 'star-gate');
        gate.innerHTML = '<b>✨ Les étoiles</b><small></small>';
    }
    const views = starViews();
    const blocks = views.map(c => {
        let li = starUi.blocks[c.id];
        if (!li) {
            li = starUi.blocks[c.id] = el('li', 'star-block');
            li.dataset.c = c.id;
            li.innerHTML = '<div class="star-block-head"><b></b><small></small><em class="star-far" hidden></em></div><div class="star-chart"></div><div class="star-foot"></div>';
            mapCalm([li]);   // 28/12 (1.7) : étoiles qui scintillent seulement près de l'écran
        }
        return li;
    });
    const want = [gate, ...blocks];   // liste à l'envers : la dernière est tout en haut
    const tail = [...list.children].slice(-want.length);
    if (!want.every((x, i) => tail[i] === x)) list.append(...want);
    starFillGate(gate);
    const w = visible ? Math.round(list.clientWidth) : 0;
    if (w) {
        const avail = starAvail();
        views.forEach((c, i) => {
            const sig = starBlockSig(c, w, avail);
            if (blocks[i].dataset.sig === sig) return;
            starRenderBlock(blocks[i], c);
            blocks[i].dataset.sig = sig;
        });
    }
    if (anchor && anchor.isConnected) {
        const d = anchor.getBoundingClientRect().top - before;
        if (Math.abs(d) > 0.5) window.scrollBy(0, d);
    }
}
const starGateText = () => (starGate() ? `${starTotalDone()} / ${starList().length * 10} étoiles allumées` : `🔒 Termine le niveau ${MAX_LEVEL} pour y monter`);
function starFillGate(gate) {
    gate.querySelector('small').textContent = starGateText();
    gate.classList.toggle('is-locked', !starGate());
}
/** La porte et toutes les constellations sont-elles déjà en place, à jour, tout en haut du parcours ? */
function starZoneOk(list, visible) {
    const gate = starUi.gate;
    if (!gate || gate.parentNode !== list || gate.querySelector('small').textContent !== starGateText() || gate.classList.contains('is-locked') === starGate()) return false;
    const views = starViews();
    let x = gate;
    for (const c of views) { x = x.nextElementSibling; if (!x || x !== starUi.blocks[c.id]) return false; }
    if (x.nextElementSibling) return false;
    const w = visible ? Math.round(list.clientWidth) : 0;
    if (!w) return true;
    const avail = starAvail();
    return views.every(c => starUi.blocks[c.id].dataset.sig === starBlockSig(c, w, avail));
}
function starRenderBlock(li, c) {
    const head = li.querySelector('.star-block-head');
    head.querySelector('b').textContent = `${c.icon} ${c.name}`;
    head.querySelector('small').textContent = starStatus(c);
    const far = head.querySelector('.star-far');   // 17/12 : « 🌕 À 384 400 km de la Terre, comme la Lune »
    if (far) { far.textContent = starFarText(c); far.hidden = !far.textContent; }
    li.classList.toggle('is-done', !c.soon && starDone(c));
    li.classList.toggle('is-diamond', starAllDia(c));   // 28/12 : traits de glace et une seule couronne, sur son nom
    li.classList.toggle('is-locked', c.soon || !starGate() || !starIsOpen(c));
    starRenderFoot(c, li);
    starRenderChart(c, li);
}

/** Fait défiler pour montrer toute la constellation entre la barre du haut et les onglets (sinon : son bas, avec « ▶ Jouer »). */
function starScrollToBlock(li, smooth) {
    if (!li || !li.isConnected) return;
    const r = li.getBoundingClientRect();
    const top = starTopCover(), bottom = innerHeight - starNavH();
    const room = bottom - top;
    const y = r.height <= room ? r.top - top - (room - r.height) / 2 : r.bottom - bottom + 6;
    if (Math.abs(y) > 2) window.scrollBy({ top: y, behavior: smooth ? 'smooth' : 'auto' });
}
/** Après le dessin du parcours : comme pour le niveau en cours, on arrive sur la constellation en cours (sauf si un niveau
 *  précis du parcours devait être montré : niveau refait, traversée des nuages…). */
function starFocusAfterMap(wanted) {
    const id = starUi.focus;
    starUi.focus = null;
    const scr = $('mapScreen');
    if (!STARS_ON || !starGate() || wanted || skyPassPending() || scr.hidden || scr.classList.contains('is-esc')) return;
    starScrollToBlock(starBlock(id || starDefaultView()));
    starFeteCheck();
}

const starOrigRenderMap = renderMap;
renderMap = function () {
    const wanted = mapFocusLevel;   // un niveau précis à montrer : on ne monte pas aux étoiles
    const out = starOrigRenderMap.apply(this, arguments);
    try { starEnsureZone(); starFocusAfterMap(wanted); mapCalmSync(); } catch (err) { console.warn('[étoiles]', err); }   // 29/12 : l'entourage de l'écran, une fois la page à sa place
    return out;
};
/* Pointillés du parcours (et montagne) : la zone des étoiles est mise en place AVANT (les mesures en tiennent compte),
   puis le fond de nuit est posé. */
const starOrigTrail = drawMapTrail;
drawMapTrail = function () {
    if (STARS_ON) try { starEnsureZone(); } catch (err) { console.warn('[étoiles]', err); }
    const out = starOrigTrail.apply(this, arguments);
    if (STARS_ON) try { starNightLayer(); } catch (err) { console.warn('[étoiles]', err); }
    return out;
};
/** Le ciel de nuit derrière la zone des étoiles : du haut de la page jusqu'un peu sous la porte, où il se fond dans le ciel. */
function starNightLayer() {
    const scr = $('mapScreen'), gate = starUi.gate;
    if (!gate || !gate.isConnected || scr.hidden || scr.classList.contains('is-esc')) return;
    const sr = scr.getBoundingClientRect(), g = gate.getBoundingClientRect();
    const bottom = Math.round(g.top - sr.top + g.height / 2 + 170);
    let night = $('starNight');
    if (!night) {
        night = el('div', 'star-night');
        night.id = 'starNight';
        night.setAttribute('aria-hidden', 'true');
        scr.prepend(night);
    }
    const ml = $('mountLayer');   // par-dessus la montagne, sous le parcours
    if (ml && (night.compareDocumentPosition(ml) & Node.DOCUMENT_POSITION_FOLLOWING)) ml.after(night);
    const W = Math.round(scr.clientWidth);
    const key = `${W}|${bottom}`;
    if (night.dataset.k !== key) {
        night.dataset.k = key;
        night.style.height = `${bottom}px`;
        night.replaceChildren(starDots(W, Math.max(0, bottom - 120)));
    }
    // Les icônes à anecdotes des côtés s'arrêtent où commencent les étoiles (elles cacheraient des étoiles des bords)
    document.querySelectorAll('#mapDecor .decor-badge').forEach(b => b.classList.toggle('is-starzone', b.offsetTop < bottom - 130));
}
/** Petites étoiles fixes (pas d'animation : le défilement reste fluide), toujours aux mêmes places. */
function starDots(W, H) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'star-night-dots');
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const n = Math.min(900, Math.round(W * H / 2600));
    for (let i = 0; i < n; i++) {
        const s = document.createElementNS(ns, 'circle');
        s.setAttribute('cx', (escNoise(i * 3 + 11) * W).toFixed(1));
        s.setAttribute('cy', (escNoise(i * 5 + 17) * H).toFixed(1));
        const big = escNoise(i * 7 + 23);
        s.setAttribute('r', (0.45 + big * big * 1.1).toFixed(2));
        s.setAttribute('opacity', (0.35 + escNoise(i * 11 + 5) * 0.6).toFixed(2));
        svg.append(s);
    }
    return svg;
}

/* « 📍 Mon niveau » : au-dessus du 400, il montre l'étoile en cours. Le bouton d'origine cherche un niveau « en cours » du
   parcours (il n'y en a plus une fois le 400 fini) : on corrige après lui. */
function starUpdateToCurrent() {
    if (!STARS_ON || !starGate() || $('mapScreen').hidden) return;
    const btn = $('toCurrentBtn');
    if (starUi.feting) { btn.hidden = true; return; }   // pendant la fête : il cacherait « Récupérer ma carte »
    const cur = document.querySelector('#mapPath .star-node.is-current');
    if (!cur) return;
    const r = cur.getBoundingClientRect();
    const above = r.bottom < starTopCover(), below = r.top > innerHeight - starNavH() - 30;
    btn.hidden = !(above || below);
    btn.textContent = above ? '⬆ Mon niveau' : '⬇ Mon niveau';
}
if (STARS_ON) {
    const starOrigToCurrent = updateToCurrentBtn;
    updateToCurrentBtn = function () { starOrigToCurrent.apply(this, arguments); starUpdateToCurrent(); };
    window.addEventListener('scroll', starUpdateToCurrent, { passive: true });   // après celui d'origine
    document.addEventListener('click', e => {   // avant celui d'origine (phase de capture)
        if (!e.target.closest || !e.target.closest('#toCurrentBtn') || !starGate()) return;
        const cur = document.querySelector('#mapPath .star-node.is-current');
        if (!cur) return;
        e.stopPropagation();
        starScrollToBlock(cur.closest('.star-block'), true);
        setTimeout(starUpdateToCurrent, 800);   // à la fin du défilement « doux »
    }, true);
    // Kulti du parcours : une fois le 400 fini, c'est Kulti en astronaute, dans les étoiles, qui l'accompagne
    const starOrigPlaceKulti = placeMapKulti;
    placeMapKulti = function () {
        const out = starOrigPlaceKulti.apply(this, arguments);
        if (starGate()) {
            document.querySelectorAll('#mapPath .map-kulti').forEach(k => k.remove());
            document.querySelectorAll('#mapPath .stop.has-kulti-right').forEach(s => s.classList.remove('has-kulti-right'));
        }
        return out;
    };
    let starRz = 0;
    window.addEventListener('resize', () => {
        clearTimeout(starRz);
        starRz = setTimeout(() => { if (!$('mapScreen').hidden) requestAnimationFrame(drawMapTrail); }, 200);
    });
}

/* ---------- Le dessin d'une constellation (dans son bloc du parcours) ---------- */
function starRenderChart(c, li) {
    const ns = 'http://www.w3.org/2000/svg';
    const box = li.querySelector('.star-chart');
    box.replaceChildren();
    const W0 = box.clientWidth;
    const room = starAvail() - li.querySelector('.star-block-head').offsetHeight - li.querySelector('.star-foot').offsetHeight - 34;
    const s = Math.max(2.4, Math.min(5, W0 / 100, room / 130));
    const W = 100 * s, H = 130 * s;
    box.style.height = `${Math.round(H)}px`;
    const inn = el('div', 'star-chart-in');
    inn.style.width = `${W}px`;
    inn.style.height = `${H}px`;
    box.append(inn);
    const sd = starData();
    const gate = starGate();
    const cur = gate ? starCurrent() : 0;
    const open = !c.soon && gate && starIsOpen(c);
    const complete = !c.soon && starDone(c);
    const feting = starUi.feting === c.id;
    const drawn = feting && starUi.drawn === c.id;   // fête : forme déjà dessinée (carte affichée en bas)
    const lit = complete && (sd.fete[c.id] || feting);
    const pos = {};
    c.stars.forEach(([nm, x, y]) => { pos[nm] = [x * s, y * s]; });
    (c.extra || []).forEach(([nm, x, y]) => { pos[nm] = [x * s, y * s]; });

    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', `star-svg${lit ? ' is-lit' : ''}${feting && !drawn ? ' is-drawing' : ''}${drawn ? ' is-glow' : ''}${c.soon || !open ? ' is-dim' : ''}`);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // Forme de la constellation : dorée une fois toutes les étoiles allumées (et en pointillés très doux pour « Bientôt »)
    if (lit || c.soon) c.lines.forEach(([a, b], i) => {
        const l = document.createElementNS(ns, 'line');
        l.setAttribute('x1', pos[a][0]); l.setAttribute('y1', pos[a][1]);
        l.setAttribute('x2', pos[b][0]); l.setAttribute('y2', pos[b][1]);
        l.setAttribute('class', 'star-fig');
        if (!c.soon) l.setAttribute('pathLength', '1');   // longueur 1 : le dessin « au feutre » de la fête
        l.style.setProperty('--i', String(i));
        svg.append(l);
    });
    // Chemin des niveaux : pointillés, dorés jusqu'à l'étoile en cours
    const samples = [];
    for (let i = 0; i < c.stars.length - 1; i++) {
        const pts = [c.stars[i][0], ...((c.via || {})[i] || []), c.stars[i + 1][0]].map(nm => pos[nm]);
        const pl = document.createElementNS(ns, 'polyline');
        pl.setAttribute('points', pts.map(p => p.join(',')).join(' '));
        pl.setAttribute('class', `star-trail${sd.done[c.first + i] ? ' is-done' : ''}`);
        svg.append(pl);
        for (let j = 0; j < pts.length - 1; j++) {
            const [x1, y1] = pts[j], [x2, y2] = pts[j + 1];
            const len = Math.hypot(x2 - x1, y2 - y1);
            for (let t = 0; t <= len; t += 4) samples.push([x1 + (x2 - x1) * t / len, y1 + (y2 - y1) * t / len]);
        }
    }
    // Étoiles du décor (celles qui ne sont pas des niveaux) : petites, selon leur éclat
    (c.extra || []).forEach(([nm, , , mag], i) => {
        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', pos[nm][0]); dot.setAttribute('cy', pos[nm][1]);
        dot.setAttribute('r', Math.max(1, (0.9 + (4.7 - (mag || 4)) * 0.5) * s / 3.2).toFixed(2));
        dot.setAttribute('class', 'star-x');
        dot.style.animationDelay = `${(escNoise(i * 17 + c.id.length) * 3).toFixed(2)}s`;
        svg.append(dot);
    });
    inn.append(svg);

    // Les 10 niveaux = les étoiles de la constellation
    const hop = starUi.hop && starUi.hop.c === c.id && !feting ? starUi.hop : null;
    if (hop) starUi.hop = null;
    const base = Math.max(24, Math.min(36, s * 9.4));
    const nodes = [];
    c.stars.forEach(([nm], i) => {
        const n = c.first + i;
        const kind = STAR_KINDS[i];
        const isCur = open && n === cur;
        const pre = hop && n === hop.to;   // l'étoile que Kulti va allumer : encore éteinte un instant
        const st = sd.done[n] ? (diaOpen() && diaHas(n) ? 'is-done is-dia' : 'is-done') : isCur && !pre ? 'is-current' : 'is-locked';
        const b = el('button', `star-node ${st}${kind === 'challenge' ? ' is-challenge' : ''}${STAR_KIND_ICON[kind] ? ' has-icon' : ''}`);
        b.type = 'button';
        const size = Math.round(base * (kind === 'challenge' ? 1.2 : 1) + (isCur ? 4 : 0));
        b.style.width = b.style.height = `${size}px`;
        b.style.left = `${pos[nm][0]}px`;
        b.style.top = `${pos[nm][1]}px`;
        b.textContent = STAR_KIND_ICON[kind] || String(n);
        b.setAttribute('aria-label', `Niveau ${n} : ${nm}${st.includes('is-dia') ? ', en diamant' : ''}`);
        b.dataset.n = String(n);   // 17/12 : les amis se placent à côté de leur étoile
        if (c.soon || !starReleased(c)) b.disabled = true;
        b.addEventListener('click', () => starTap(c, n));
        inn.append(b);
        nodes.push({ x: pos[nm][0], y: pos[nm][1], r: size / 2, el: b, n, nm, cur: isCur });
    });

    // Kulti (casque d'astronaute) à côté de l'étoile en cours ; tout fini : à côté de la dernière étoile.
    // Il remplace Kulti du parcours : même pastille « ! » du défi de Kulti, mêmes petites phrases quand on le touche.
    const obstacles = nodes.map(o => ({ x: o.x - o.r, y: o.y - o.r, w: o.r * 2, h: o.r * 2, node: o }));
    let kRect = null;
    const kNode = open ? (nodes.find(o => o.cur) || (!cur && c === starList()[starList().length - 1] ? nodes[nodes.length - 1] : null)) : null;
    let kulti = null;
    if (kNode) {
        const kw = Math.round(Math.max(30, Math.min(40, base * 1.15)));
        const hit = r => obstacles.reduce((k, o) => k + (r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h ? 1 : 0), 0)
            + (r.x < 0 || r.x + r.w > W || r.y < 0 || r.y + r.h > H ? 5 : 0);
        const cands = [[kNode.r + 3, -kw * 0.72], [-kNode.r - 3 - kw, -kw * 0.72], [-kw / 2, -kNode.r - kw - 2], [-kw / 2, kNode.r + 2]]
            .map(([dx, dy]) => ({ x: kNode.x + dx, y: kNode.y + dy, w: kw, h: kw }));
        kRect = cands.reduce((a, b) => (hit(b) < hit(a) ? b : a));
        kulti = el('button', 'star-kulti');
        kulti.type = 'button';
        kulti.setAttribute('aria-label', 'Kulti, la mascotte');
        kulti.append(kultiEl(starDone(c) ? 'fier' : 'content', '', false, 'astro'));
        if (kultiPending()) {
            const bd = el('span', 'map-kulti-badge');
            bd.textContent = '!';
            kulti.append(bd);
        }
        kulti.addEventListener('click', e => {
            e.stopPropagation();
            if (kultiPending()) { openKultiDefi(); return; }
            const now = Date.now();
            kultiTaps = now - kultiTapAt < 1500 ? kultiTaps + 1 : 1;
            kultiTapAt = now;
            if (SECRET_ON && kultiTaps >= 10) { kultiTaps = 0; kultiTickled(kulti); return; }
            kultiSay(kulti);
        });
        kulti.style.width = kulti.style.height = `${kw}px`;
        let start = kRect;
        if (hop) {   // il part de l'étoile qu'on vient d'allumer
            const from = nodes.find(o => o.n === hop.from);
            if (from) start = { x: from.x + (kRect.x - kNode.x), y: from.y + (kRect.y - kNode.y) };
        }
        kulti.style.left = `${start.x}px`;
        kulti.style.top = `${start.y}px`;
        inn.append(kulti);
        obstacles.push({ x: kRect.x, y: kRect.y - 9, w: kRect.w + 9, h: kRect.h + 9 });   // avec la pastille « ! » du coin
    }
    // 17/12 : les amis qui sont sur une étoile de cette constellation (2 avatars au plus, puis « +N »)
    nodes.forEach(o => {
        const friends = starFriendsAt(o.n);
        if (!friends.length) return;
        const fw = friends.length > 1 ? 50 : 30, fh = 30;
        const hit = r => obstacles.reduce((k, ob) => k + (r.x < ob.x + ob.w && ob.x < r.x + r.w && r.y < ob.y + ob.h && ob.y < r.y + r.h ? 1 : 0), 0)
            + (r.x < 0 || r.x + r.w > W || r.y < 0 || r.y + r.h > H ? 5 : 0);
        const cands = [[o.r + 2, -fh / 2], [-o.r - 2 - fw, -fh / 2], [-fw / 2, -o.r - fh - 2], [-fw / 2, o.r + 2], [o.r * 0.7, o.r * 0.7], [-o.r * 0.7 - fw, -o.r * 0.7 - fh]]
            .map(([dx, dy]) => ({ x: o.x + dx, y: o.y + dy, w: fw, h: fh }));
        const at = cands.reduce((a, b) => (hit(b) < hit(a) ? b : a));
        const box = el('div', 'star-friends');   // pas « map-friends » : renderMapFriends les effacerait
        friends.slice(0, 2).forEach(f => {
            const b = el('button', 'map-friend');
            b.type = 'button';
            b.setAttribute('aria-label', `${f.pseudo} est à l’étoile ${o.n}`);
            b.append(avatarEl(f.pseudo, f.look, 'is-small'));
            b.addEventListener('click', e => { e.stopPropagation(); openFriendProfile(f); });
            box.append(b);
        });
        if (friends.length > 2) {
            const more = el('span', 'map-friends-more');
            more.textContent = `+${friends.length - 2}`;
            box.append(more);
        }
        box.style.left = `${at.x}px`;
        box.style.top = `${at.y}px`;
        inn.append(box);
        obstacles.push(at);
    });

    // Panneau de distance et noms des étoiles : tout est ajouté d'un coup, puis mesuré d'un coup (une seule mise en page)
    let sign = null;
    // 17/12 : plus de panneau dans le dessin : la distance est écrite dans l'en-tête (starFarText)
    const labels = nodes.map(o => {
        const t = el('span', `star-label${o.el.classList.contains('is-done') ? ' is-done' : ''}${o.cur ? ' is-current' : ''}`);
        t.textContent = o.nm;
        inn.append(t);
        return { o, t };
    });
    const sw = sign ? sign.offsetWidth : 0, sh = sign ? sign.offsetHeight : 0;
    labels.forEach(l => { l.w = l.t.offsetWidth; l.h = l.t.offsetHeight; });
    // Panneau (comme ceux de la montagne), dans le coin le plus libre
    if (sign) {
        const corners = [[4, 4], [W - sw - 4, 4], [4, H - sh - 4], [W - sw - 4, H - sh - 4]].map(([x, y]) => ({ x, y, w: sw, h: sh }));
        const score = r => obstacles.reduce((k, o) => k + (r.x < o.x + o.w + 6 && o.x < r.x + r.w + 6 && r.y < o.y + o.h + 6 && o.y < r.y + r.h + 6 ? 10 : 0), 0)
            + samples.reduce((k, [x, y]) => k + (x > r.x - 2 && x < r.x + r.w + 2 && y > r.y - 2 && y < r.y + r.h + 2 ? 1 : 0), 0);
        const best = corners.reduce((a, b) => (score(b) < score(a) ? b : a));
        sign.style.left = `${best.x}px`;
        sign.style.top = `${best.y}px`;
        obstacles.push(best);
    }
    // Noms des étoiles : placés là où ils ne touchent ni une étoile, ni un nom, ni le chemin
    const placed = [];
    const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    labels.forEach(({ o, t, w, h }) => {
        const g = 2;
        const cands = [[-w / 2, o.r + g], [o.r + g, -h / 2], [-o.r - g - w, -h / 2], [-w / 2, -o.r - g - h],
            [o.r * 0.6, o.r * 0.6], [-o.r * 0.6 - w, o.r * 0.6], [o.r * 0.6, -o.r * 0.6 - h], [-o.r * 0.6 - w, -o.r * 0.6 - h]];
        let best = null, bestScore = Infinity;
        cands.forEach(([dx, dy], i) => {
            const r = { x: o.x + dx, y: o.y + dy, w, h };
            let sc = i * 0.05;
            if (r.x < 1 || r.y < 1 || r.x + w > W - 1 || r.y + h > H - 1) sc += 40;
            obstacles.forEach(ob => { if (ob.node !== o && over(r, ob)) sc += 12; });
            placed.forEach(p => { if (over(r, p)) sc += 20; });
            samples.forEach(([x, y]) => { if (x > r.x && x < r.x + w && y > r.y && y < r.y + h) sc += 1.5; });
            if (sc < bestScore) { bestScore = sc; best = r; }
        });
        placed.push(best);
        t.style.left = `${best.x}px`;
        t.style.top = `${best.y}px`;
    });

    // Retour d'un niveau réussi : Kulti saute jusqu'à l'étoile suivante, qui s'allume
    if (hop && kulti) {
        const target = nodes.find(o => o.n === hop.to);
        setTimeout(() => {
            if (!target || !target.el.isConnected) return;
            kulti.style.left = `${kRect.x}px`;
            kulti.style.top = `${kRect.y}px`;
            kulti.classList.add('is-hopping');
            setTimeout(() => {
                target.el.classList.remove('is-locked');
                target.el.classList.add('is-current', 'is-lighting');
                playSound('unlock');
                starUpdateToCurrent();
            }, 380);
        }, 420);
    }
}
function starRenderFoot(c, li) {
    const foot = li.querySelector('.star-foot');
    if (starUi.feting === c.id && foot.querySelector('.star-fete')) return;   // la fête est affichée à la place
    foot.replaceChildren();
    const card = el('div', 'star-foot-card');
    const txt = el('div', 'star-foot-txt');
    const b = el('b');
    const sm = el('small');
    txt.append(b, sm);
    card.append(txt);
    const cur = starCurrent();
    const btn = el('button', 'btn star-play');
    btn.type = 'button';
    if (c.soon) {
        b.textContent = `🌌 Bientôt : ${c.name}`;
        sm.textContent = nbspPunct(c.myth);
    } else if (!starReleased(c)) {
        b.textContent = `🔒 S’ouvre le ${starDateLabel(c.from)}`;
        sm.textContent = nbspPunct(c.myth);
    } else if (!starGate() && c === starList()[0]) {
        b.textContent = `🔒 Après le niveau ${MAX_LEVEL}`;
        sm.textContent = nbspPunct(c.myth);
    } else if (!starGate() || !starIsOpen(c)) {
        const prev = starList()[starList().indexOf(c) - 1];
        b.textContent = '🔒 Pas encore';
        sm.textContent = `Allume d’abord toutes les étoiles ${prev ? prev.of : 'de la constellation d’avant'}.`;
    } else if (starDone(c)) {
        b.textContent = `${c.icon} ${c.name}`;
        sm.textContent = nbspPunct(c.myth);
        btn.textContent = state.data.cards[c.card.id] ? '🃏 Ma carte' : '✨ La fête';
        btn.addEventListener('click', () => { if (state.data.cards[c.card.id]) openCardView(c.card); else starFete(c); });
        card.append(btn);
    } else {
        const k = cur - c.first;
        const kind = STAR_KINDS[k];
        b.textContent = `${kind === 'challenge' ? 'Défi' : 'Niveau'} ${cur} · ${c.stars[k][0]}`;
        const sp = kind === 'q' ? (starQuestionLevels(c)[cur] || []).find(starSpecial) : null;   // 16/12 : la spéciale de ce niveau
        sm.textContent = kind === 'q' ? `6 questions, dont ${!sp ? 'une surprise' : sp.rebus ? 'un rébus 🧩' : sp.tf ? 'un vrai ou faux' : 'une date à deviner'}` : kind === 'pairs' ? '3 grilles de paires'
            : kind === 'order' ? '3 frises de 5 cartes' : 'Réussis le défi pour allumer toute la constellation !';
        btn.textContent = '▶ Jouer';
        btn.addEventListener('click', () => starTap(c, cur));
        card.append(btn);
    }
    foot.append(card);
}

/* ---------- La fête : toutes les étoiles allumées → la forme se dessine en or, puis la carte ---------- */
/** Une constellation complète dont la fête n'a pas eu lieu : on la fait (une fois), quand rien d'autre n'est ouvert. */
function starFeteCheck(tries = 0) {
    clearTimeout(starUi.feteWait);
    if (!STARS_ON || starUi.feting || !starGate()) return;
    const c = starList().find(x => starDone(x) && !starData().fete[x.id]);
    if (!c) { starTopCheck(); return; }   // 17/12 : plus de fête de constellation en attente : la grande fête de l'étoile Polaire ?
    if (skyPassBusy() || !starBlock(c.id)) {   // parcours caché, leçon, fenêtre, fête… : on attend
        if (tries < 200) starUi.feteWait = setTimeout(() => starFeteCheck(tries + 1), 600);
        return;
    }
    starUi.feteWait = setTimeout(() => {
        if (skyPassBusy() || !starBlock(c.id)) { starFeteCheck(tries + 1); return; }
        starFete(c);
    }, 500);
}
async function starFete(c) {
    if (starUi.feting || !STARS_ON) return;
    const li = starBlock(c.id);
    if (!li) return;
    starUi.feting = c.id;
    starUi.drawn = null;
    $('toCurrentBtn').hidden = true;
    starRenderBlock(li, c);
    li.dataset.sig = starBlockSig(c, Math.round($('mapPath').clientWidth), starAvail());
    starScrollToBlock(li, true);
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (state.data.sound) try { c.lines.forEach((l, i) => synthTone(784 * Math.pow(2, (i % 8) / 12), 0.05 + i * 0.09, 0.45, 'sine', 0.045)); } catch (err) { /* pas de son */ }
    await starWait(reduce ? 200 : 600 + c.lines.length * 90);
    if (starUi.feting !== c.id || !li.isConnected) { starUi.feting = null; return; }
    li.querySelector('.star-svg')?.classList.add('is-glow');
    starUi.drawn = c.id;
    const ban = el('div', 'star-fete');
    const idx = STAR_CONSTS.indexOf(c) + 1;
    ban.innerHTML = '<small></small><b></b><p></p><em class="star-gift" hidden></em><button type="button" class="btn star-gold"></button>';
    ban.querySelector('small').textContent = `Constellation ${idx} / ${STAR_PLANNED}`;
    ban.querySelector('b').textContent = `${c.icon} ${c.name}`;
    ban.querySelector('p').textContent = nbspPunct(c.myth);
    if (!(starData().gift || {})[c.id]) { const gi = ban.querySelector('.star-gift'); gi.textContent = `🎁 En prime : ${starGiftLabel(starGift(c))}`; gi.hidden = false; }   // 17/12
    const btn = ban.querySelector('button');
    btn.textContent = state.data.cards[c.card.id] ? 'Super !' : '🃏 Récupérer ma carte';
    btn.addEventListener('click', () => {
        ban.remove();
        const sd = starData();
        sd.fete[c.id] = todayKey();
        const owned = !!state.data.cards[c.card.id];
        const gift = starGiveGift(c);   // 17/12 : le cadeau de la constellation (pièces ou objet utile)
        saveData();
        if (gift) renderHeader();
        starUi.feting = null;
        starUi.drawn = null;
        starEnsureZone();
        updateToCurrentBtn();
        if (!owned) openCardBoxes([{ fixed: [c.card] }], `✨ Carte de la constellation !`);
        if (!owned) state.starNewCards = [c.card.id];   // 17/12 : brillera dans la grande fête de l'étoile Polaire
        const next = starList()[starList().indexOf(c) + 1];
        if (next) setTimeout(() => showToast(`${next.icon} ${next.opened} : juste au-dessus ⬆️`), owned ? 300 : 2600);
        else setTimeout(() => starTopCheck(), owned ? 400 : 1200);   // 17/12 : la dernière : la grande fête de l'étoile Polaire
    });
    li.querySelector('.star-foot').replaceChildren(ban);
    starRenderChart(c, li);   // la carte du bas est plus haute : la constellation est redessinée à la place qui reste
    li.dataset.sig = starBlockSig(c, Math.round($('mapPath').clientWidth), starAvail());
    starScrollToBlock(li, true);
    playSound('win');
    launchConfetti(['#ffd84d', '#fff3b0', '#9fc2ff', '#ffffff', '#c9b5ff']);
}

/* ---------- Kulti en astronaute ---------- */
if (typeof KULTI_HATS !== 'undefined') {
    KULTI_HATS.astro = '<svg class="kulti-hat" viewBox="0 0 36 36" aria-hidden="true"><line x1="25.5" y1="0.4" x2="28.4" y2="-4.6" stroke="#c9d3e6" stroke-width="1" stroke-linecap="round"/><circle cx="28.6" cy="-4.9" r="1.45" fill="#ff5a5f"/><circle cx="17.6" cy="17.4" r="19.6" fill="rgba(170,215,255,.14)" stroke="rgba(235,246,255,.95)" stroke-width=".9"/><path d="M4.2 10.2A15.6 15.6 0 0 1 12.8 2.6" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" opacity=".9"/><circle cx="4.3" cy="13.9" r=".95" fill="#fff" opacity=".85"/><rect x="-3.1" y="14.2" width="3.4" height="6.4" rx="1.4" fill="#dfe6f2" stroke="#8b97b3" stroke-width=".45"/><rect x="34.9" y="14.2" width="3.4" height="6.4" rx="1.4" fill="#dfe6f2" stroke="#8b97b3" stroke-width=".45"/></svg>';   // 17/12 : casque A « bulle de verre » (choix de l’utilisateur ; l’ancien, avec son col, faisait « pot »)
}

/* ---------- Cartes « Constellations » (une par constellation, gagnée une seule fois) ---------- */
/** Dessin de la carte : la forme de la constellation (étoiles blanches, traits dorés), fait à partir des positions. */
function starCardSvg(c) {
    const pos = {};
    c.stars.forEach(([nm, x, y]) => { pos[nm] = [x, y]; });
    c.extra.forEach(([nm, x, y]) => { pos[nm] = [x, y]; });
    const lines = c.lines.map(([a, b]) => `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}"/>`).join('');
    const dots = [...c.stars.map(([nm]) => [nm, 3.4]), ...c.extra.map(([nm, , , mag]) => [nm, Math.max(1.3, 2.6 - (mag - 2) * 0.45)])]
        .map(([nm, r]) => `<circle cx="${pos[nm][0]}" cy="${pos[nm][1]}" r="${r.toFixed(2)}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 0 130 130"><g fill="none" stroke="#ffd84d" stroke-width="2.2" stroke-linecap="round" opacity=".95">${lines}</g><g fill="#ffffff">${dots}</g></svg>`;
}
if (STARS_ON && typeof CARD_IMAGES !== 'undefined') {
    STAR_CONSTS.filter(c => !c.soon).forEach(c => { CARD_IMAGES[c.card.id] = `data:image/svg+xml,${encodeURIComponent(starCardSvg(c))}`; });
}
function starCountedCards() { return STARS_ON ? STAR_CARDS : []; }
function starCardNumber(card) { const i = STAR_CARDS.indexOf(card); return i >= 0 ? `${i + 1}/${STAR_PLANNED}` : '★'; }
/** Rangée « ✨ Constellations » de la collection (Profil). */
function starCardsSection(container, btnFn, has = null) {   // has = les cartes d'un ami (28/12)
    if (!STARS_ON) return;
    const owned = has || (c => !!state.data.cards[c.id]);
    const n = STAR_CARDS.filter(owned).length;
    if (has && !n) return;
    const head = el('div', 'card-theme-head is-const');
    head.textContent = `✨ Constellations · ${n}/${STAR_CARDS.length}${n === STAR_CARDS.length ? ' ✓' : ''}`;
    const row = el('div', 'card-row');
    row.style.setProperty('--per-row', String(STAR_CARDS.length));   // 17/12 : 10 cartes = 1 ligne sur grand écran, 2 lignes de 5 sur téléphone
    row.style.setProperty('--per-row-phone', String(Math.ceil(STAR_CARDS.length / 2)));
    for (const card of STAR_CARDS) {
        if (owned(card)) { row.append(btnFn(card)); continue; }
        const box = el(has ? 'div' : 'button', `kcard is-missing rarity-${card.rarity}`);
        box.textContent = '?';
        if (has) { row.append(box); continue; }
        box.type = 'button';
        box.addEventListener('click', () => showToast('✨ Allume toutes les étoiles d’une constellation (après le niveau 400) pour gagner sa carte.'));
        row.append(box);
    }
    container.append(head, row);
}

/* ---------- Bac à sable : essayer les étoiles ---------- */
async function starBacMenu() {
    if (!STARS_ON) return false;
    const sd = starData();
    const any = Object.keys(sd.done).length > 0;
    const top = starGate();
    const r = await askConfirm({
        title: '🧪 Bac à sable',
        text: top ? `✨ Aller aux ÉTOILES : ${plural(starList().length, 'constellation', 'constellations')} à allumer, tout en haut du parcours (essai) ?`
            : `✨ Essayer LES ÉTOILES (essai) : ${plural(starList().length, 'constellation', 'constellations')} après le niveau ${MAX_LEVEL}. Dans la copie, les ${MAX_LEVEL} premiers niveaux sont comptés comme faits.`,
        yes: 'Y aller', alt: any ? '↺ Recommencer les étoiles' : '', no: 'Plus d’options'
    });
    if (!r && top) {   // 17/12 : essayer la fin (étoile Polaire) sans jouer les 100 niveaux
        const r2 = await askConfirm({ title: '🧪 Bac à sable', text: '✨ Étoiles : aller juste avant l’étoile Polaire (99 étoiles allumées), ou voir tout de suite la grande fête de la fin ?',
            yes: 'Juste avant', alt: 'Voir la fête', no: 'Plus d’options' });
        if (!r2) return false;
        if (r2 === 'alt') { celebrate(() => showSummitAnim({ star: true })); return true; }
        const sd = starData();
        const last = STAR_CONSTS[STAR_CONSTS.length - 1];
        if (!sd.gift || typeof sd.gift !== 'object') sd.gift = {};
        STAR_CONSTS.filter(c => !c.soon).forEach(c => {
            for (let i = 0; i < 10; i++) { const n = c.first + i; if (n < last.first + 9) sd.done[n] = sd.done[n] || todayKey(); else delete sd.done[n]; }
            if (c !== last) { sd.fete[c.id] = sd.fete[c.id] || todayKey(); sd.gift[c.id] = sd.gift[c.id] || todayKey(); state.data.cards[c.card.id] = state.data.cards[c.card.id] || 1; }
            else { delete sd.fete[c.id]; delete sd.gift[c.id]; delete state.data.cards[c.card.id]; }
        });
        delete sd.top;
        saveData();
        starUi.focus = last.id;
        showScreen('map');
        renderMap({ full: true });
        renderHeader();
        return true;
    }
    if (!r) return false;
    const d = state.data;
    if (r === 'alt') {
        d.stars = { done: {}, fete: {} };
        STAR_CARDS.forEach(card => { delete d.cards[card.id]; });
    }
    if (!top) {
        for (let n = 1; n <= MAX_LEVEL; n++) { d.done[n] = d.done[n] || todayKey(); if (n % CHEST_EVERY === 0) d.chests[n] = d.chests[n] || Date.now(); }
        d.unlocked = MAX_LEVEL;
        d.summitDone = d.summitDone || todayKey();
        d.summitSeen = true;
        d.parcoursRecapSeen = true;
        d.skyPassSeen = d.skyPassSeen || todayKey();
        d.skyTopDone = d.skyTopDone || todayKey();
    }
    saveData();
    starUi.focus = starDefaultView();
    showScreen('map');
    renderMap({ full: true });
    renderHeader();
    return true;
}

/* ====================================================================================================
   17/12 : COMME POUR LES NUAGES (demande de l'utilisateur) : bandeau du Profil, Records, profil des amis, 3 badges, un cadeau à
   chaque fête de constellation, amis sur les constellations, grande fête de l'étoile Polaire (niveau 500) et récap à partager.
   ==================================================================================================== */
const STAR_TOTAL = STAR_PLANNED * 10;   // 100 étoiles (niveaux 401 à 500)

/** Bandeau fin « ✨ Les étoiles · 12 / 100 » sous les cases du Profil (et du profil d'un ami), comme celui des nuages. */
function starWideTile(grid, n, show) {
    if (!grid) return;
    let t = grid.querySelector('.tile-star-wide');
    if (!STARS_ON || !show) { if (t) t.remove(); return; }
    if (!t) {
        t = el('div', 'tile tile-sky-wide tile-star-wide');
        const l = el('span', 'tile-label');
        l.textContent = '✨ Les étoiles';
        t.append(l, el('b'));
        grid.append(t);
    }
    t.querySelector(':scope > b').textContent = `${n}\u00a0/\u00a0${STAR_TOTAL}`;
}
/** L'étoile où en est le joueur (son avatar chez ses amis) : celle à allumer, sinon la dernière allumée. */
function starWhere() {
    const cur = starCurrent();
    if (cur) return cur;
    const sd = starData();
    const done = Object.keys(sd.done).map(Number).filter(n => sd.done[n] && n > MAX_LEVEL);
    return done.length ? Math.max(...done) : 0;
}
/** Ajouté au résumé envoyé aux amis (profileSummary). */
function starSummary() {
    if (!STARS_ON || !starGate()) return {};
    return { stars: starTotalDone(), starAt: starWhere() || null };
}

/* ---------- Badges : famille « ✨ Les étoiles » (15 🪙 comme les autres) ---------- */
const STAR_BADGES = [
    { id: 'et1',   icon: '⭐', name: 'Première étoile', desc: 'Allumer une étoile (un niveau après le 400)', test: () => STARS_ON && starTotalDone() >= 1 },
    { id: 'et50',  icon: '🔭', name: 'Astronome',        desc: 'Allumer 50 étoiles',                         test: () => STARS_ON && starTotalDone() >= 50 },
    { id: 'et100', icon: '🌌', name: 'Jusqu’à l’étoile Polaire', desc: 'Allumer les 100 étoiles, jusqu’à l’étoile Polaire', test: () => STARS_ON && starTotalDone() >= STAR_TOTAL }
];
if (STARS_ON && typeof NUAGES_BADGES !== 'undefined' && typeof BADGE_FAMS !== 'undefined') {
    NUAGES_BADGES.push(...STAR_BADGES);
    const i = BADGE_FAMS.findIndex(f => f[1] === 'Au-dessus des nuages');
    BADGE_FAMS.splice(i >= 0 ? i + 1 : 1, 0, ['✨', 'Les étoiles', 'étoiles allumées',
        [['et1', '1 étoile', 1, () => starTotalDone()], ['et50', '50 étoiles', 50, () => starTotalDone()], ['et100', 'les 100', STAR_TOTAL, () => starTotalDone()]]]);
}

/* ---------- Un cadeau à chaque fête de constellation (en plus de la carte), comme les coffres des nuages ----------
   Constellations 1, 3, 5… : 30 pièces ; 2, 4, 6… : un objet utile. Donné en touchant le bouton de la fête. */
const STAR_GIFT_ITEMS = ['hintLetter', 'nudge', 'freeze', 'heart', 'hintStart'];
const STAR_GIFT_COINS = 30;
function starGift(c) {
    const i = STAR_CONSTS.indexOf(c);
    if (i % 2 === 0) return { coins: STAR_GIFT_COINS, item: null };
    return { coins: 0, item: STAR_GIFT_ITEMS[((i - 1) / 2) % STAR_GIFT_ITEMS.length] };
}
function starGiftLabel(g) {
    if (g.coins) return `+${g.coins} 🪙`;
    const it = typeof SHOP !== 'undefined' ? SHOP.find(x => x.id === g.item) : null;
    return it ? `${it.icon} ${it.short}` : '🎁';
}
/** Donne le cadeau de la constellation (une seule fois). Renvoie le cadeau donné, ou null. */
function starGiveGift(c) {
    const sd = starData();
    if (!sd.gift || typeof sd.gift !== 'object') sd.gift = {};
    if (sd.gift[c.id]) return null;
    const g = starGift(c);
    const d = state.data;
    if (g.coins) d.coins += g.coins;
    if (g.item) d.inv[g.item] = (d.inv[g.item] || 0) + 1;
    sd.gift[c.id] = todayKey();
    return g;
}

/* ---------- Les amis sur les constellations (placés par starRenderChart, comme Kulti) ---------- */
function starFriendsAt(n) {
    if (!STARS_ON || typeof league === 'undefined' || !league?.friends?.length) return [];
    return league.friends.filter(f => f.summary?.starAt === n);
}
if (STARS_ON) {
    const starOrigMapFriends = renderMapFriends;
    renderMapFriends = function () {
        if (typeof league === 'undefined' || !league?.friends) return starOrigMapFriends.apply(this, arguments);
        const all = league.friends;
        league.friends = all.filter(f => !(f.summary?.starAt > MAX_LEVEL));   // ceux qui sont dans les étoiles n'attendent plus au niveau 400
        try { starOrigMapFriends.apply(this, arguments); } finally { league.friends = all; }
        starEnsureZone();   // les constellations où un ami a bougé sont redessinées
    };
}

/* ---------- Grande fête de l'étoile Polaire (les 100 étoiles allumées), puis le récap ---------- */
function starTopCheck(tries = 0) {
    if (!STARS_ON || !starGate()) return;
    const sd = starData();
    if (sd.top || starTotalDone() < STAR_TOTAL) return;
    if (starList().some(c => starDone(c) && !sd.fete[c.id])) return;   // la fête de la dernière constellation passe d'abord
    if (skyPassBusy() || starUi.feting) { if (tries < 300) setTimeout(() => starTopCheck(tries + 1), 500); return; }
    sd.top = todayKey();
    saveData();
    celebrate(() => showSummitAnim({ star: true }));
}
function starRecap() {
    const d = state.data, sd = starData();
    const qs = Object.values(window.STAR_BANKS || {}).flat();
    let tries = 0, right = 0, seen = 0, resisted = null;
    const byTheme = {};
    for (const q of qs) {
        const st = d.stats[q.id];
        if (!st || !st.tries) continue;
        seen++;
        tries += st.tries;
        right += st.right || 0;
        const t = byTheme[q.theme] = byTheme[q.theme] || { theme: q.theme, tries: 0, right: 0 };
        t.tries += st.tries; t.right += st.right || 0;
        const miss = st.tries - (st.right || 0);
        if (st.right >= 1 && miss >= 2 && !q.tf && !q.year && (!resisted || miss > resisted.miss)) resisted = { q, miss };
    }
    const rate = tries ? Math.round(right / tries * 100) : 0;
    const dayOf = v => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);
    const firsts = qs.map(q => d.stats[q.id]?.first).filter(Boolean).sort();
    const start = dayOf(sd.done[MAX_LEVEL + 1]) || firsts[0] || todayKey();
    const end = dayOf(sd.top) || todayKey();
    const span = Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000) + 1);
    const owned = STAR_CARDS.filter(c => d.cards[c.id]).length;
    const badges = STAR_BADGES.filter(b => d.badges[b.id]).length;
    const themes = Object.values(byTheme).filter(t => t.tries >= 3).map(t => ({ ...t, rate: Math.round(t.right / t.tries * 100) })).sort((a, b) => b.rate - a.rate);
    return { tries, right, seen, resisted, rate, start, end, span, owned, badges, themes };
}
function starRecapSlides() {
    const d = state.data;
    const fmt = n => n.toLocaleString('fr-FR');
    const icon = th => (THEME_DECOR.find(t => t.theme === th) || {}).icon || '⭐';
    const { tries, seen, resisted, rate, start, end, span, owned, badges, themes } = starRecap();
    const NIGHT = 'linear-gradient(180deg,#24357a,#0d1838)';
    const slides = [{ bg: NIGHT, face: 'fier', hat: 'astro', h: 'Les étoiles', p: `Du niveau ${MAX_LEVEL + 1} au niveau ${MAX_LEVEL + STAR_TOTAL}, jusqu’à l’étoile Polaire. On revoit ce voyage ensemble ?` }];
    slides.push({ bg: 'linear-gradient(160deg,#6366f1,#312e81)', big: plural(span, 'jour', 'jours'), h: 'dans les étoiles',
        p: `Première étoile allumée le ${fmtDay(start)}, étoile Polaire le ${fmtDay(end)}.` });
    if (tries) slides.push({ bg: 'linear-gradient(160deg,#0ea5e9,#1e3a8a)', big: fmt(tries), h: tries > 1 ? 'réponses dans les étoiles' : 'réponse dans les étoiles',
        p: `${fmt(seen)} questions différentes, et ${rate} % de bonnes réponses.${rate >= 75 ? ' Une vraie tête d’astronaute !' : ''}` });
    if (themes.length >= 3) {
        const top = themes.slice(0, 3), best = themes[0], worst = themes[themes.length - 1];
        slides.push({ bg: 'linear-gradient(160deg,#f59e0b,#b45309)', h: 'Ton podium des thèmes',
            node: () => {
                const box = el('div', 'rp-themes');
                top.forEach(t => {
                    const row = el('div');
                    const name = el('span'); name.textContent = `${icon(t.theme)} ${t.theme}`;
                    const bar = el('i'); const fill = el('b'); fill.style.width = `${t.rate}%`; bar.append(fill);
                    const v = el('span'); v.textContent = `${t.rate} %`;
                    row.append(name, bar, v);
                    box.append(row);
                });
                return box;
            },
            p: `Dans les étoiles, ton point fort : ${icon(best.theme)} ${best.theme}. Le plus coriace : ${icon(worst.theme)} ${worst.theme}.` });
    }
    if (resisted) slides.push({ bg: 'linear-gradient(160deg,#ef4444,#991b1b)', h: 'Celle qui t’a résisté',
        node: () => { const q = el('div', 'rp-quote'); q.textContent = `« ${resisted.q.q} »`; return q; },
        p: `Ratée ${resisted.miss} fois avant de la réussir. La réponse : ${resisted.q.a[0]}.` });
    slides.push({ bg: 'linear-gradient(160deg,#4338ca,#1e1b4b)', h: 'Tes constellations',
        node: () => {
            const box = el('div', 'rp-skycards rp-starcards');
            STAR_CONSTS.filter(c => c.card).forEach(c => { const has = !!d.cards[c.card.id]; const cell = el('span', has ? 'is-has' : ''); if (has) cell.append(emojiImg(c.icon)); else cell.textContent = '?'; box.append(cell); });
            return box;
        },
        p: owned >= STAR_CARDS.length ? `Les ${STAR_CARDS.length} cartes « Constellation », toutes à toi !` : `${owned} / ${STAR_CARDS.length} cartes « Constellation ».` });
    slides.push({ bg: NIGHT, face: 'fier', hat: 'astro', h: 'Étoile Polaire atteinte !',
        node: recapTiles([[String(STAR_TOTAL), 'étoiles allumées'], [fmt(tries), 'réponses'], [`${rate} %`, 'réussite'], [`${badges} / ${STAR_BADGES.length}`, 'badges des étoiles']]),
        p: 'Merci d’avoir voyagé aussi loin avec Kulti !' });
    return slides;
}
function openStarRecap(fromQueue = false) {
    recapFromQueue = fromQueue;
    recapMonth = 'etoiles';
    recapSlides = starRecapSlides();
    recapOverlay();
    showRecapSlide(0);
}

/* ---------- 17/12 : distance de chaque constellation, écrite dans son en-tête ---------- */
const STAR_FAR_NAMES = { 'Station spatiale': 'la Station spatiale', 'Satellites GPS': 'les satellites GPS', 'La Lune': 'la Lune', 'Le Soleil': 'le Soleil',
    'Voyager 1': 'la sonde Voyager 1', 'Étoile polaire': 'l’étoile Polaire' };
function starFarText(c) {
    if (!c.sign || c.soon) return '';
    const [icon, label, dist] = c.sign;
    return `${icon} À ${dist.replace(/\s*\n\s*/g, ' ')} de la Terre, comme ${STAR_FAR_NAMES[label] || label}`;
}

/* ---------- 17/12 (choix A sur l'aperçu) : COLLECTION « ASTRONAUTE », gagnée dans les étoiles, jamais vendue ----------
   emoji 🧑‍🚀 en allumant l'étoile du niveau 425, fond « Orbite » au 450, cadre « Hublot » au 500. Styles en fin de style.css. */
const STAR_LOOKS = [
    { id: 'pic-🧑‍🚀', type: 'pic', emoji: '🧑‍🚀', name: 'Emoji', level: 425 },
    { id: 'bg-orbite', type: 'bg', name: 'Orbite', level: 450 },
    { id: 'fr-hublot', type: 'frame', fx: 'tag', name: 'Hublot', level: 500 }
];
if (STARS_ON && typeof AV_ALL !== 'undefined') STAR_LOOKS.forEach(({ level, ...x }) => {
    const it = { ...x, kind: 'earn', star: true, how: `Allume l’étoile du niveau ${level} (dans les étoiles)`, test: () => !!starData().done[level] };
    if (!AVI[it.id]) { AV_ALL.push(it); AVI[it.id] = it; }
});
if (STARS_ON && typeof avOutfitList === 'function') {
    const starOrigOutfits = avOutfitList;
    avOutfitList = function () {
        const list = starOrigOutfits.apply(this, arguments);
        const items = AV_ALL.filter(it => it.star);
        if (items.length) list.push({ id: 'astronaute', name: 'Astronaute', icon: '🚀', items });
        return list;
    };
}
