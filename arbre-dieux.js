/* Arbre des dieux de l'encyclopédie (12/11) : 3 panthéons. Chaque dieu : position (x en %, y en px), parents (traits de l'arbre),
   questions qui parlent de lui (q). Un dieu se dévoile dès qu'une de ses questions est sue. Rangées (tier) : bandes de titre.
   Pour ajouter une question à un dieu : mettre son id dans q. */
window.ENC_GODS = {
  grece: {
    label: 'Grèce et Rome', color: '#1e3a8a', h: 1010, roman: true,
    tiers: [['Les premiers dieux', 10], ['Les Titans', 120], ['Les Olympiens', 330], ['Leurs enfants', 540], ['Autres divinités', 770]],
    nodes: [
      { id: 'nyx', name: 'Nyx', emo: '🌑', x: 16, y: 62, q: [22169], desc: 'La Nuit, née du Chaos.' },
      { id: 'gaia', name: 'Gaïa', alt: 'Tellus', emo: '🌍', x: 50, y: 62, q: [22110], desc: 'La Terre, mère de tous les dieux.' },
      { id: 'ouranos', name: 'Ouranos', alt: 'Uranus', emo: '🌌', x: 80, y: 62, q: [22130], desc: 'Le Ciel, époux de Gaïa, père des Titans.' },
      { id: 'cronos', name: 'Cronos', alt: 'Saturne', emo: '⏳', x: 22, y: 172, parents: ['gaia', 'ouranos'], q: [22082], desc: 'Le Titan qui dévorait ses enfants.' },
      { id: 'rhea', name: 'Rhéa', emo: '👑', x: 42, y: 172, parents: ['gaia', 'ouranos'], q: [22170], desc: 'Mère de Zeus, qu’elle sauva de Cronos.' },
      { id: 'atlas', name: 'Atlas', emo: '🌐', x: 64, y: 172, q: [22014], desc: 'Condamné à porter la voûte du ciel.' },
      { id: 'promethee', name: 'Prométhée', emo: '🔥', x: 85, y: 172, q: [155, 22180], desc: 'Il vola le feu aux dieux pour les humains.' },
      { id: 'helios', name: 'Hélios', alt: 'Sol', emo: '☀️', x: 16, y: 272, q: [22115], desc: 'Le Soleil, sur son char de feu.' },
      { id: 'selene', name: 'Séléné', alt: 'Luna', emo: '🌙', x: 38, y: 272, q: [22168], desc: 'La Lune.' },
      { id: 'eos', name: 'Éos', alt: 'Aurore', emo: '🌅', x: 60, y: 272, q: [22167], desc: 'L’Aurore aux doigts de rose.' },
      { id: 'epimethee', name: 'Épiméthée', emo: '📦', x: 84, y: 272, parents: [], q: [22179, 22059], desc: 'Frère de Prométhée, époux de Pandore.' },
      { id: 'zeus', name: 'Zeus', alt: 'Jupiter', emo: '⚡', x: 12, y: 382, parents: ['cronos', 'rhea'], q: [108, 22054, 22184, 22159, 22078], desc: 'Roi des dieux, maître de la foudre.' },
      { id: 'hera', name: 'Héra', alt: 'Junon', emo: '🦚', x: 31, y: 382, parents: ['cronos', 'rhea'], q: [22019, 22111], desc: 'Reine des dieux, épouse de Zeus.' },
      { id: 'poseidon', name: 'Poséidon', alt: 'Neptune', emo: '🔱', x: 50, y: 382, parents: ['cronos', 'rhea'], q: [22002, 656], desc: 'Dieu des mers, armé d’un trident.' },
      { id: 'hades', name: 'Hadès', alt: 'Pluton', emo: '💀', x: 69, y: 382, parents: ['cronos', 'rhea'], q: [334, 2099, 22031, 22181, 1110], desc: 'Roi des Enfers.' },
      { id: 'demeter', name: 'Déméter', alt: 'Cérès', emo: '🌾', x: 88, y: 382, parents: ['cronos', 'rhea'], q: [22024], desc: 'Déesse des moissons.' },
      { id: 'hestia', name: 'Hestia', alt: 'Vesta', emo: '🏠', x: 31, y: 480, parents: ['cronos', 'rhea'], q: [22121, 22182], desc: 'Déesse du foyer.' },
      { id: 'aphrodite', name: 'Aphrodite', alt: 'Vénus', emo: '🌹', x: 72, y: 480, parents: ['ouranos'], q: [22102, 152, 22128, 22083], desc: 'Déesse de l’amour, née de l’écume.' },
      { id: 'athena', name: 'Athéna', alt: 'Minerve', emo: '🦉', x: 12, y: 592, parents: ['zeus'], q: [327, 22068, 22081], desc: 'Déesse de la sagesse, sortie du crâne de Zeus.' },
      { id: 'apollon', name: 'Apollon', emo: '🎵', x: 31, y: 592, parents: ['zeus'], q: [22060, 22080], desc: 'Dieu du soleil, des arts et de la musique.' },
      { id: 'artemis', name: 'Artémis', alt: 'Diane', emo: '🏹', x: 50, y: 592, parents: ['zeus'], q: [22027, 22104], desc: 'Déesse de la chasse, jumelle d’Apollon.' },
      { id: 'ares', name: 'Arès', alt: 'Mars', emo: '⚔️', x: 69, y: 592, parents: ['zeus', 'hera'], q: [22062, 22005], desc: 'Dieu de la guerre.' },
      { id: 'hephaistos', name: 'Héphaïstos', alt: 'Vulcain', emo: '🔨', x: 88, y: 592, parents: ['zeus', 'hera'], q: [22011, 22103], desc: 'Dieu forgeron.' },
      { id: 'hermes', name: 'Hermès', alt: 'Mercure', emo: '👟', x: 12, y: 692, parents: ['zeus'], q: [22028, 22105, 22158], desc: 'Messager des dieux.' },
      { id: 'dionysos', name: 'Dionysos', alt: 'Bacchus', emo: '🍇', x: 31, y: 692, parents: ['zeus'], q: [22010, 22173], desc: 'Dieu du vin et de la fête.' },
      { id: 'persephone', name: 'Perséphone', alt: 'Proserpine', emo: '🌸', x: 50, y: 692, parents: ['zeus', 'demeter'], q: [22119, 22077], desc: 'Reine des Enfers une partie de l’année.' },
      { id: 'hebe', name: 'Hébé', emo: '🥂', x: 69, y: 692, parents: ['zeus', 'hera'], q: [22171], desc: 'Déesse de la jeunesse.' },
      { id: 'eros', name: 'Éros', alt: 'Cupidon', emo: '💘', x: 88, y: 692, parents: ['aphrodite'], q: [22006, 22056], desc: 'Dieu de l’amour et de ses flèches.' },
      { id: 'muses', name: 'Les Muses', emo: '🎭', x: 12, y: 822, parents: ['zeus'], q: [22112, 22176, 22177, 22178], desc: 'Les 9 filles de Zeus qui inspirent les arts.' },
      { id: 'hypnos', name: 'Hypnos', alt: 'Somnus', emo: '😴', x: 31, y: 822, parents: ['nyx'], q: [22075], desc: 'Dieu du sommeil.' },
      { id: 'thanatos', name: 'Thanatos', alt: 'Mors', emo: '⚰️', x: 50, y: 822, parents: ['nyx'], q: [22133], desc: 'La Mort.' },
      { id: 'eris', name: 'Éris', alt: 'Discordia', emo: '🍎', x: 69, y: 822, parents: ['nyx'], q: [22087], desc: 'Déesse de la discorde.' },
      { id: 'nemesis', name: 'Némésis', emo: '⚖️', x: 88, y: 822, parents: ['nyx'], q: [22116], desc: 'Déesse de la vengeance.' },
      { id: 'morphee', name: 'Morphée', emo: '💤', x: 31, y: 922, parents: ['hypnos'], q: [22076], desc: 'Dieu des rêves, fils d’Hypnos.' },
      { id: 'eole', name: 'Éole', emo: '🌬️', x: 12, y: 922, q: [22114], desc: 'Maître des vents.' },
      { id: 'parques', name: 'Les Moires', alt: 'Les Parques', emo: '🧶', x: 50, y: 922, q: [4248], desc: 'Elles filent et coupent le fil de la vie.' },
      { id: 'erinyes', name: 'Les Érinyes', alt: 'Les Furies', emo: '🐍', x: 69, y: 922, q: [4780], desc: 'Déesses de la vengeance.' },
      { id: 'graces', name: 'Les Grâces', emo: '💃', x: 88, y: 922, parents: ['zeus'], q: [22172], desc: 'Beauté, joie et abondance.' },
      { id: 'janus', name: 'Janus', emo: '🚪', x: 50, y: 1000 - 18, q: [22069, 22183], desc: 'Dieu romain aux deux visages, et les lares de la maison.' }
    ]
  },
  egypte: {
    label: 'Égypte', color: '#b45309', h: 760,
    tiers: [['Le Soleil et les créateurs', 10], ['La famille d’Osiris', 230], ['Les autres dieux', 450]],
    nodes: [
      { id: 're', name: 'Rê', emo: '☀️', x: 18, y: 62, q: [22017, 22125], desc: 'Le Soleil, dans sa barque.' },
      { id: 'amon', name: 'Amon', emo: '👑', x: 42, y: 62, q: [22185], desc: '« Le caché », roi des dieux à Thèbes.' },
      { id: 'aton', name: 'Aton', emo: '🌞', x: 64, y: 62, q: [22186, 2002], desc: 'Le disque solaire d’Akhenaton.' },
      { id: 'ptah', name: 'Ptah', emo: '🛠️', x: 85, y: 62, q: [22188], desc: 'Créateur, patron des artisans.' },
      { id: 'khnoum', name: 'Khnoum', emo: '🐏', x: 30, y: 162, q: [3076], desc: 'Il façonnait les humains sur un tour de potier.' },
      { id: 'apophis', name: 'Apophis', emo: '🐍', x: 70, y: 162, q: [22091], desc: 'Le serpent qui attaque le Soleil chaque nuit.' },
      { id: 'osiris', name: 'Osiris', emo: '🌿', x: 30, y: 282, q: [22072], desc: 'Dieu des morts, tué par Seth.' },
      { id: 'isis', name: 'Isis', emo: '🪽', x: 70, y: 282, q: [22029, 22161], desc: 'Grande magicienne, épouse d’Osiris.' },
      { id: 'horus', name: 'Horus', emo: '🦅', x: 50, y: 392, parents: ['osiris', 'isis'], q: [22009, 22162], desc: 'Dieu faucon, fils d’Osiris.' },
      { id: 'anubis', name: 'Anubis', emo: '🐺', x: 12, y: 392, parents: ['osiris'], q: [716], desc: 'Dieu à tête de chacal de l’embaumement.' },
      { id: 'maat', name: 'Maât', emo: '🪶', x: 12, y: 502, q: [22096], desc: 'Elle pèse le cœur des morts contre sa plume.' },
      { id: 'ammout', name: 'Ammout', emo: '🐊', x: 31, y: 502, q: [22044], desc: 'Elle dévore le cœur des défunts indignes.' },
      { id: 'thot', name: 'Thot', emo: '📜', x: 50, y: 502, q: [22038], desc: 'Dieu à tête d’ibis, de l’écriture.' },
      { id: 'bastet', name: 'Bastet', emo: '🐱', x: 69, y: 502, q: [22073], desc: 'Déesse chat, protectrice des foyers.' },
      { id: 'sekhmet', name: 'Sekhmet', emo: '🦁', x: 88, y: 502, q: [2098], desc: 'Déesse lionne de la guerre.' },
      { id: 'hathor', name: 'Hathor', emo: '🐄', x: 22, y: 612, q: [22124], desc: 'Déesse vache de l’amour et de la musique.' },
      { id: 'sobek', name: 'Sobek', emo: '🐊', x: 50, y: 612, q: [22088], desc: 'Dieu crocodile du Nil.' },
      { id: 'apis', name: 'Apis', emo: '🐂', x: 78, y: 612, q: [22187], desc: 'Taureau sacré de Memphis.' }
    ]
  },
  nordique: {
    label: 'Nordique', color: '#475569', h: 800,
    tiers: [['Le monde', 10], ['Les Ases', 200], ['La famille de Loki', 510]],
    nodes: [
      { id: 'yggdrasil', name: 'Yggdrasil', emo: '🌳', x: 30, y: 62, q: [22033, 3075, 22146], desc: 'L’arbre qui relie les neuf mondes.' },
      { id: 'asgard', name: 'Asgard', emo: '🏰', x: 70, y: 62, q: [22085, 22034, 22084], desc: 'Le royaume des dieux, et le Valhalla des guerriers.' },
      { id: 'ragnarok', name: 'Ragnarök', emo: '🔥', x: 50, y: 152, q: [22042], desc: 'La bataille de la fin du monde.' },
      { id: 'odin', name: 'Odin', emo: '👁️', x: 30, y: 252, q: [22016, 22099, 22095], desc: 'Le dieu borgne, père de Thor.' },
      { id: 'frigg', name: 'Frigg', emo: '🧵', x: 70, y: 252, q: [22070], desc: 'Épouse d’Odin.' },
      { id: 'thor', name: 'Thor', emo: '🔨', x: 14, y: 362, parents: ['odin'], q: [111, 2096], desc: 'Dieu du tonnerre, armé de Mjöllnir.' },
      { id: 'balder', name: 'Balder', emo: '✨', x: 38, y: 362, parents: ['odin', 'frigg'], q: [22090], desc: 'Le dieu aimé de tous, tué par le gui.' },
      { id: 'sif', name: 'Sif', emo: '🌾', x: 62, y: 362, q: [22047], desc: 'Déesse aux cheveux d’or, épouse de Thor.' },
      { id: 'heimdall', name: 'Heimdall', emo: '🌈', x: 86, y: 362, q: [22046], desc: 'Gardien du pont Bifröst.' },
      { id: 'tyr', name: 'Tyr', emo: '✋', x: 14, y: 452, q: [22127], desc: 'Il perdit une main face à Fenrir.' },
      { id: 'freyja', name: 'Freyja', emo: '🐈', x: 38, y: 452, q: [22135], desc: 'Déesse de l’amour, au char tiré par des chats.' },
      { id: 'loki', name: 'Loki', emo: '🦊', x: 50, y: 562, q: [1104], desc: 'Le dieu malin et imprévisible.' },
      { id: 'hel', name: 'Hel', emo: '💀', x: 14, y: 682, parents: ['loki'], q: [22043], desc: 'Reine des morts sans gloire.' },
      { id: 'fenrir', name: 'Fenrir', emo: '🐺', x: 38, y: 682, parents: ['loki'], q: [22035], desc: 'Le loup qui dévorera Odin.' },
      { id: 'jormungand', name: 'Jörmungand', emo: '🐍', x: 62, y: 682, parents: ['loki'], q: [22032], desc: 'Le serpent qui encercle le monde.' },
      { id: 'sleipnir', name: 'Sleipnir', emo: '🐎', x: 86, y: 682, parents: ['loki'], q: [2097], desc: 'Le cheval à huit jambes d’Odin.' }
    ]
  }
};
/* 29/11 : questions « Au-dessus des nuages » (ids 5000-5485) */
(g => { for (const t in g) for (const id in g[t]) { const n = window.ENC_GODS[t].nodes.find(x => x.id === id); if (n) n.q.push(...g[t][id]); } })({"grece":{"zeus":[5087],"cronos":[5264]}});
