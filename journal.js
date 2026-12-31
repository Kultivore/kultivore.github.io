'use strict';

/* LE JOURNAL DE KULTI (29/12, mise à jour 1.7 : V17) — idée de l'utilisateur, façon « nouvelles » de Clash Royale.
   Chargé après etoiles.js. Un petit bouton (journal dessiné) à droite de « Parcours | Escales » ouvre une page plein écran à 2 onglets :
   - « Nouveautés » : annonces du moment (annonces.json, lues sur le site), ce qui arrive bientôt (dates calculées), mises à jour ;
   - « Règles et astuces » : une case par sujet (fiche : 3 infos clés + quelques phrases), et une astuce de Kulti à la fois.
   La fenêtre « Quoi de neuf ? » reste au lancement d'une mise à jour : les nouveautés et les règles qui changent. Les lignes « Mieux »
   sont seulement dans le journal, et une petite phrase le dit. Fermée en moins de 2 secondes
   (personne n'a pu la lire), une pastille rouge reste sur le bouton du journal ; sinon, pas de pastille (choix de l'utilisateur).

   À CHAQUE MISE À JOUR : ajouter une entrée EN HAUT de JR_UPDATES, changer NOTES_DAY (script.js), relire JR_RULES si une règle change.
   Pour annoncer quelque chose SANS mise à jour : annonces.json à la racine du site (lu par le site et par l'appli, 6 h de mémoire) :
     { "annonces": [{ "id": "2027-01-15-concours", "icone": "🎉", "titre": "…", "texte": "…", "du": "2027-01-15", "au": "2027-01-22" }],
       "bientot": [{ "id": "nouveau-mode", "icone": "🎮", "titre": "…", "texte": "…" }] }
   « bientot » = ce qu'on prépare, sans date ni pastille, à la fin de « Bientôt » (l'enlever quand c'est sorti). */
const JOURNAL_ON = V17;
const JR_FAST_MS = 2000;   // « Quoi de neuf ? » fermée plus vite que ça = pas lue

// [icône, titre, texte du journal, étiquette, règle à ouvrir (JR_RULES), texte plus court pour la fenêtre]
const JR_UPDATES = [
    { v: '1.7', day: NOTES_DAY, items: [
        ['💎', 'Les niveaux diamant', 'Quand tu as fini le niveau 300, refais tes niveaux sans faute et sans aide : ils passent en diamant. Et 7 nouveaux badges à gagner.', 'Nouveau', 'diamants',
            'Niveau 300 fini ? Refais tes niveaux sans faute : ils passent en diamant.'],
        ['📰', 'Le journal de Kulti', 'Les nouveautés, les règles du jeu et mes astuces sont ici. Reviens quand tu veux !', 'Nouveau', '',
            'Règles et astuces : touche ce dessin, en haut du parcours.'],
        ['⚡', 'Parcours plus rapide', 'Après une partie, tu retrouves le parcours presque tout de suite.', 'Mieux', '',
            'Tu le retrouves presque tout de suite après une partie.'],
        ['🔗', 'Niveaux de paires', 'Quand tu perds, le jeu te montre les bonnes paires. Et tu retombes moins souvent sur les mêmes.', 'Mieux', '',
            'Quand tu perds, le jeu te montre les bonnes paires.'],
        ['✨', 'Révisions des étoiles', 'Une question ratée dans une constellation peut revenir dans les suivantes.', 'Mieux', '',
            'Une question ratée peut revenir dans la constellation suivante.'],
        ['🥇', 'Ligue des amis', 'Un ami qui n’a pas joué de la semaine ne compte plus pour la récompense du lundi.', 'Règle', 'ligue',
            'Un ami qui n’a pas joué de la semaine ne compte plus.'],
        ['🔁', 'Niveaux refaits', 'Ils rapportent jusqu’à 100 XP par jour (60 avant). Mais le même niveau n’en donne qu’une fois par jour.', 'Règle', 'xp',
            'Jusqu’à 100 XP par jour, mais une seule fois par niveau et par jour.']
    ] },
    { v: '1.6', day: '2026-12-21', items: [
        ['✨', 'Les étoiles', '100 niveaux après le 400, en 10 constellations.'],
        ['🕌', 'Le Maghreb', 'Une nouvelle escale, avec sa collection d’avatar « Médina ».'],
        ['📚', 'Livres terminés', 'Dans l’encyclopédie, un livre fini porte la marque « ✓ Complet ».']
    ] },
    { v: '1.4', day: '2026-12-06', items: [
        ['🏔️', 'Une montagne à gravir', 'Le parcours devient une vraie montagne : du village jusqu’au sommet, puis le ciel.'],
        ['🔑', 'Connexion avec Google', 'Un seul bouton pour sauvegarder ta partie, sans mot de passe à retenir.'],
        ['📤', 'Invite tes amis', 'Le bouton « Partager » du Profil envoie ton lien : tes amis t’ajoutent d’un seul tap.'],
        ['☁️', 'Une collection céleste', 'Au-dessus des nuages, gagne un emoji, un fond et un cadre pour ton avatar.']
    ] },
    { v: '1.3', day: '2026-11-30', items: [
        ['☁️', 'Au-dessus des nuages', '100 nouveaux niveaux après le 300, et 12 cartes célestes.'],
        ['🧩', 'Tes collections d’avatar', 'Dans Mon avatar, mets une collection entière d’un seul tap.'],
        ['👥', 'Et les autres joueurs ?', 'Après une réponse, vois quelle part des joueurs l’a trouvée.']
    ] }
];

/* Les règles : { id, icône, nom de la case, titre de la fiche, 3 infos [grand, petit], phrases }. « **mot** » = en gras.
   Les nombres viennent des constantes du jeu quand c'est possible : si un réglage change, la fiche suit. */
const JR_RULES = [
    { id: 'parcours', ic: '🏔️', name: 'Le parcours', wide: `De plus en plus dur jusqu’au ${SUMMIT}`, title: 'Le parcours',
        tiles: [[`1 à ${SUMMIT}`, 'de plus en plus dur'], [`${SUMMIT + 1} à ${jrLastLevel()}`, 'difficulté stable'], ['1 défi', `tous les ${CHALLENGE_EVERY} niveaux`]],
        text: [`Plus tu montes, plus les questions sont **difficiles**, jusqu’au sommet : le niveau ${SUMMIT}.`,
            'Après le sommet, c’est **plus facile**, et la difficulté ne monte plus : ni au-dessus des nuages, ni dans les étoiles.',
            'En chemin, il y a aussi des **paires** 🔗 à relier, des **frises** ⏳ à remettre dans l’ordre, et des **défis** 🏆 qui reprennent les derniers niveaux.'] },
    { id: 'gouttes', ic: '💧', name: 'Gouttes', title: 'Les gouttes',
        tiles: [[String(DROPS_MAX), 'au maximum'], ['+1', 'toutes les heures'], ['−1', 'par nouveau niveau']],
        text: ['Un **nouveau niveau** coûte 1 goutte, que tu gagnes ou que tu perdes.',
            '**C’est gratuit** de refaire un niveau déjà réussi, de réviser, de t’entraîner et de jouer le défi du jour.',
            `**Plus de gouttes ?** Termine une révision ou un entraînement avec au moins la moitié de bonnes réponses : tu gagnes 1 goutte (${DROPS_PRACTICE_DAY} par jour au maximum).`] },
    { id: 'coeurs', ic: '❤️', name: 'Cœurs', title: 'Les cœurs',
        tiles: [[String(HEARTS_MAX), 'questions et paires'], [String(CHALLENGE_HEARTS), 'frises et défis'], ['1', 'pour un diamant']],
        text: ['Une erreur te coûte **un cœur**. Quand tu n’en as plus, le niveau est perdu.',
            `Un **cœur de secours** 💖 te permet de continuer au lieu de perdre. Il coûte ${jrPrice('heart')} 🪙 dans la boutique.`,
            'L’entraînement, les révisions et le défi du jour se jouent **sans cœurs**.'] },
    { id: 'serie', ic: '🔥', name: 'Série', title: 'La série',
        tiles: [['1', 'partie par jour suffit'], ['1 🧊', 'par jour manqué'], [`${jrPrice('freeze')} 🪙`, 'pour un gel']],
        text: ['Ta série, c’est le nombre de jours **d’affilée** où tu as joué. Termine une partie dans la journée, même perdue, et elle continue.',
            'Tu manques un jour ? Un **gel** 🧊 est utilisé tout seul, et ta série est sauvée. Sans gel, elle repart de zéro.',
            'Seul le petit défi de Kulti ne compte pas pour la série.'] },
    { id: 'xp', ic: '⭐', name: 'XP et pièces', title: 'Les XP et les pièces',
        tiles: [['4 à 6 XP', 'par bonne réponse'], [`${XP_REPLAY} XP`, 'par bonne réponse (niveau refait)'], [`${coinRate()} XP`, 'te donnent 1 🪙']],
        text: ['Plus une question est **difficile**, plus elle rapporte.',
            'Les **XP** font monter ton titre et ta place dans la ligue. Les **pièces** 🪙 servent dans la boutique.',
            `**Refaire des niveaux** rapporte ${REPLAY_XP_DAY} XP par jour au maximum. Et le même niveau n’en donne qu’une fois par jour.`] },
    { id: 'revisions', ic: '🔁', name: 'Révisions', title: 'Les révisions',
        tiles: [['❌', '**Ratée** elle revient bientôt'], ['✅', '**Réussie** elle revient plus tard'], ['🧠', '**Bien sue** elle revient très peu']],
        text: ['Dans tes nouveaux niveaux, le jeu glisse quelques questions **déjà vues**, surtout celles que tu as ratées. C’est pour mieux les retenir.',
            V18 ? 'Tu veux refaire tes questions ratées **tout de suite** ? Touche le bouton ↻ en haut de l’écran : il réunit celles du parcours, des nuages et des étoiles.'
                : 'Tu veux refaire tes questions ratées **tout de suite** ? Touche le bouton ↻ en haut de l’écran. Il apparaît dès que tu en as.'] },
    { id: 'cartes', ic: '🃏', name: 'Cartes', title: 'Les cartes',
        tiles: [['1 coffre', `tous les ${CHEST_EVERY} niveaux`], [`${SHINY_AT} pareilles`, 'font une brillante'], [`Palier ${TRAIN_TIERS}`, 'donne la carte Maître']],
        text: ['Les cartes sont dans les **coffres** 🎁 : sur le parcours, mais aussi dans les missions, la ligue et la boutique.',
            `Quand tu as **${SHINY_AT} fois la même carte**, touche-la dans ta collection : elle devient brillante ✨. Après, chaque carte en trop te donne des pièces.`,
            `Chaque thème a une **carte Maître** 🔒. Pour l’avoir, réussis le palier ${TRAIN_TIERS} de ce thème dans S’entraîner.`] },
    { id: 'entrainement', ic: '🎯', name: 'Entraînement', title: 'L’entraînement',
        tiles: [[String(TRAIN_TIERS), 'paliers par thème'], ['2 sur 3', 'à réussir pour passer'], ['1', 'palier par jour et par thème']],
        text: ['Un **palier**, c’est un groupe de questions du même thème. Réussis-en 2 sur 3 : tu gagnes une carte, et le palier suivant, un peu plus dur, s’ouvre le lendemain.',
            'Une question est **maîtrisée** quand tu la réussis 2 fois de suite, sur 2 jours différents.',
            '**Les médailles** : 🥉 quand tu maîtrises un tiers du thème, 🥈 deux tiers, 🥇 toutes les questions.'] },
    { id: 'ligue', ic: '🥇', name: 'Ligue', title: 'La ligue des amis',
        tiles: PODIUM_COINS.map((c, i) => [`${c} 🪙`, ['1re place', '2e place', '3e place'][i]]),
        text: ['Du lundi au dimanche, gagne plus d’**XP** que tes amis. Le lundi suivant, tu reçois des pièces et un coffre de cartes.',
            `Il faut **deux choses** pour les avoir : au moins ${PODIUM_MIN_XP} XP dans la semaine, et au moins un ami battu. Plus tu bats d’amis, plus le coffre est gros.`,
            'Un ami qui **n’a pas joué** de la semaine ne compte pas.'] },
    { id: 'quete', ic: '🤝', name: 'Quête en duo', title: `La ${QUEST_NAME.toLowerCase()}`,
        tiles: [['Lundi', 'nouveau partenaire'], [`${QUEST_CARDS} cartes`, 'pour chacun'], [`${QUEST_COINS} 🪙`, 'pour chacun']],
        text: ['Chaque lundi, le jeu te donne un **partenaire** : un ami, un autre joueur, ou Kulti s’il n’y a personne. Il faut avoir un compte.',
            'Vos XP de la semaine **s’additionnent**. Si vous atteignez l’objectif avant dimanche soir, vous gagnez tous les deux.',
            V18 ? 'L’objectif dépend de vos XP des **3 dernières semaines**. **Kulti**, lui, ajoute des XP chaque jour où tu joues.'
                : 'L’objectif dépend de ce que vous jouez d’habitude. **Kulti**, lui, ajoute des XP chaque jour où tu joues.'] },
    { id: 'duels', ic: '⚔️', name: 'Duels', title: 'Les duels',
        tiles: [[String(DUEL_SIZE), 'questions'], [`${DUEL_HOURS} h`, 'pour répondre'], [`${DUEL_COINS} 🪙`, 'au gagnant']],
        text: [`Dans l’onglet **Amis**, défie un ami : tu réponds à ${DUEL_SIZE} questions, puis il a ${DUEL_HOURS} h pour répondre aux mêmes.`,
            'Celui qui a le plus de **bonnes réponses** gagne. En cas d’égalité, c’est le plus rapide.',
            `Le perdant reçoit quand même ${DUEL_COINS_LOSE} 🪙.`] },
    { id: 'diamants', ic: '💎', name: 'Diamants', title: 'Les niveaux diamant',
        tiles: [[String(SUMMIT), 'niveaux à finir d’abord'], ['0 faute', 'un seul cœur'], ['0 aide', 'ni indice, ni coup de pouce']],
        text: [`Quand tu as fini le niveau ${SUMMIT}, touche un **niveau doré** et choisis « Diamant ». Ça coûte 1 goutte.`,
            'Réponds à toutes ses questions **sans faute et sans aide** : il passe en diamant\u00a0💎.',
            'Tu as déjà joué ce niveau aujourd’hui ? Il faut attendre **demain** pour tenter le diamant.',
            'Un **nouveau niveau** réussi sans faute et sans aide passe en diamant tout de suite.'] },
    { id: 'escales', ic: '🧳', name: 'Escales', title: 'Les escales',
        tiles: [['1 billet', 'offert'], [`${fmtNum(ESC_TICKET_PRICE)} 🪙`, 'un autre billet'], ['15', 'niveaux par escale']],
        text: ['Une **escale**, c’est un petit voyage dans un pays, avec ses propres questions.',
            'Un **billet** ✈️ ouvre l’escale de ton choix, pour toujours.',
            'En chemin, 3 **coffres** donnent un emoji, un fond et un cadre pour ton avatar. À la fin, tu gagnes une carte et un tampon dans ton carnet de voyage.'] }
];
function jrLastLevel() { return typeof STARS_ON !== 'undefined' && STARS_ON ? STAR_CONSTS.filter(c => !c.soon).slice(-1)[0].first + 9 : MAX_LEVEL; }
function jrPrice(id) { return SHOP.find(s => s.id === id)?.price ?? '?'; }

// Les astuces : [humeur de Kulti, texte]
const JR_TIPS = [
    ['content', 'Touche les petites icônes au bord du parcours : chacune cache une anecdote.'],
    ['clin', 'Une petite faute de frappe ? Pas grave, je comprends quand même.'],
    ['content', 'Pour une personne, le nom de famille suffit : « Hugo » marche aussi bien que « Victor Hugo ».'],
    ['fier', 'Quand j’ai un ! orange à côté de moi, j’ai un défi pour toi. Touche-moi !'],
    ['content', 'Dans une frise, reste appuyé sur une carte déjà placée, puis glisse-la où tu veux.'],
    ['fier', 'Touche une photo ou un drapeau pour le voir en grand.'],
    ['content', 'Avec un indice, touche un mot de la grille : tu écris à partir de lui.'],
    ['clin', 'Glisse ton doigt vers la gauche ou la droite pour changer d’onglet.'],
    ['content', 'Touche l’avatar d’un ami sur le parcours pour voir son profil.'],
    ['fier', 'Toutes les questions que tu as réussies t’attendent dans ton Profil, onglet Savoirs.'],
    ['content', 'Bloqué sur une frise ou des paires ? Le coup de pouce 👆 t’en donne une bonne.'],
    ['clin', 'Touche la 🔥 en haut de l’écran : tu verras tous les jours où tu as joué.']
];

const JR_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.6 9.2h2.6c.6 0 1 .4 1 1v7.6a2.2 2.2 0 0 1-4.4 0z" fill="#cfd9ec"/><path d="M2.6 5.4c0-.9.7-1.6 1.6-1.6h11.8c.9 0 1.6.7 1.6 1.6v12.4c0 1.2 1 2.2 2.2 2.2H4.8a2.2 2.2 0 0 1-2.2-2.2z" fill="#fff" stroke="#8fa0c4" stroke-width="1.1"/><rect x="4.8" y="6" width="10.6" height="3.4" rx="1" fill="#3d8bff"/><rect x="4.8" y="11.2" width="4.8" height="4.8" rx="1" fill="#ff86a8"/><path d="M11.6 12h3.8M11.6 14h3.8M11.6 16h2.6M4.8 18h9" stroke="#8fa0c4" stroke-width="1.3" stroke-linecap="round"/></svg>';
// le journal ouvert que lit Kulti (en haut de la page)
const JR_PAPER = '<path d="M7 62 58 70V112L7 103Z" fill="#fffdf6"/><path d="M113 62 62 70V112L113 103Z" fill="#f1ecdd"/><path d="M58 70 60 71 62 70V112L60 113 58 112Z" fill="#cfc7b2"/><path d="M13 68.5 52 74.7V81.7L13 75.5Z" fill="#1b2745"/><path d="M13 81 30 83.7V99.7L13 97Z" fill="#ff86a8"/><path d="M34 84.8 52 87.6M34 90 52 92.8M34 95.2 52 98M34 100.4 46 102.3" stroke="#a9a08a" stroke-width="2" stroke-linecap="round"/><path d="M68 78.5 107 72.3M68 84.5 107 78.3M68 90.5 88 87.3M68 96.5 88 93.3M68 102.5 88 99.3" stroke="#b5ac96" stroke-width="2" stroke-linecap="round"/><path d="M92 87 107 84.6V98.6L92 101Z" fill="#3d8bff"/>';

// flèches et croix dessinées, pile au milieu de leur case (le « ← » écrit dépend de la police du téléphone : il était décalé)
const JR_DRAW = { back: 'M20 12H4M11 5l-7 7 7 7', close: 'M6 6l12 12M18 6 6 18', prev: 'M15.75 4.5 8.25 12l7.5 7.5', next: 'M8.25 4.5 15.75 12l-7.5 7.5', down: 'M12 4v16M5 13l7 7 7-7' };
const jrDraw = k => `<svg class="jr-draw" viewBox="0 0 24 24" aria-hidden="true"><path d="${JR_DRAW[k]}"/></svg>`;

let jrTab = 'news';       // onglet ouvert
let jrRule = null;        // fiche ouverte (id de JR_RULES)
let jrShownAt = 0;        // heure d'ouverture de la fenêtre « Quoi de neuf ? »
let jrNews = [];          // annonces lues sur le site (annonces.json)
let jrPlans = [];         // ce qu'on prépare (« bientot » du même fichier)

/** Petit texte avec du **gras** (jamais de HTML : tout passe par textContent), espaces insécables avant ! ? : ; ». */
function jrText(tag, text, cls = '') {
    const n = el(tag, cls);
    nbspPunct(text).replace(/(\d) (🪙|XP|h\b|🧊)/gu, '$1\u00a0$2').split('**').forEach((part, i) => {
        if (!part) return;
        if (i % 2) { const b = el('b'); b.textContent = part; n.append(b); } else n.append(part);
    });
    return n;
}
function jrButton(cls, label, fn) {
    const b = el('button', cls);
    b.type = 'button';
    if (label) b.textContent = label;
    b.addEventListener('click', fn);
    return b;
}
/** Bouton dont le contenu est un dessin de JR_DRAW. */
function jrDrawButton(cls, draw, label, fn) {
    const b = jrButton(cls, '', fn);
    b.innerHTML = jrDraw(draw);
    b.setAttribute('aria-label', label);
    return b;
}
const JR_TAG = { Nouveau: '', Mieux: ' is-better', Règle: ' is-rule' };
/** Une nouveauté : icône, titre + étiquette, texte ; avec une règle liée, toute la ligne ouvre sa fiche. */
function jrRow([icon, title, text, tag, rule, short], small = false) {
    const row = rule && !small ? jrButton('jr-row', '', () => jrOpenRule(rule)) : el('div', 'jr-row');
    const ic = el('span', 'jr-ic');
    if (icon === '📰') ic.innerHTML = JR_ICON;   // le même dessin que le bouton
    else ic.textContent = icon;
    const body = el('span', 'jr-row-body');
    const head = jrText('strong', title);
    if (tag) { const t = el('span', `jr-tag${JR_TAG[tag] || ''}`); t.textContent = tag; head.append(' ', t); }
    body.append(head, jrText('span', small && short ? short : text, 'jr-row-text'));
    row.append(ic, body);
    if (rule && !small) { const go = el('span', 'jr-go'); go.innerHTML = jrDraw('next'); row.append(go); }
    return row;
}
const jrTitle = t => jrText('h3', t, 'jr-h');

/* ---------- Bouton ---------- */
function jrUnread() {
    const d = state.data;
    return d.journalDot === NOTES_DAY || jrNews.some(n => !d.journalIds.includes(n.id));
}
function jrRefreshDot() {
    const b = $('jrBtn');
    if (!b) return;
    const on = jrUnread();
    if (!!b.querySelector('.esc-dot') === on) return;
    b.querySelector('.esc-dot')?.remove();
    if (on) { const dot = el('span', 'esc-dot'); dot.textContent = '1'; b.append(dot); }
}
function jrAddButton(sw) {
    if ($('jrBtn')) return;
    const b = jrButton('jr-btn', '', () => openJournal());
    b.id = 'jrBtn';
    b.setAttribute('aria-label', 'Le journal de Kulti : nouveautés, règles et astuces');
    b.innerHTML = JR_ICON;
    sw.classList.add('has-journal');
    sw.append(b);
    jrRefreshDot();
}

/* ---------- Bientôt : les dates du jeu (rien à écrire à la main) ---------- */
function jrSoon() {
    const today = todayKey(), max = shiftDays(today, 15), by = {};
    const add = (day, ...what) => { if (day > today && day <= max) (by[day] = by[day] || []).push(what); };   // icône, titre, précision
    if (typeof STARS_ON !== 'undefined' && STARS_ON) {
        const next = {};
        STAR_CONSTS.filter(c => !c.soon).forEach(c => (next[c.from] = next[c.from] || []).push(c.name));
        const days = Object.keys(next).sort();
        days.forEach(day => {
            const l = next[day], n = l.length;
            const what = day === days[days.length - 1] ? (n > 1 ? `${n} dernières constellations` : 'Dernière constellation') : (n > 1 ? `${n} nouvelles constellations` : 'Une nouvelle constellation');
            add(day, '✨', what, `${l.join(' et ')}, après le ${STAR_CONSTS[0].first - 1}`);
        });
    }
    // boutique : seulement les collections jamais vues (sans dire laquelle : la surprise reste)
    for (let k = 1; k <= 2; k++) {
        const p = vitrinePlan(vitrineWeek() + k);
        if (p && p.coll && !p.back) add(shiftDays(weekStart(), 7 * k), '🛍️', 'Nouvelle collection d’avatar', 'Une semaine dans la boutique');
    }
    EVENTS.filter(e => !e.bacOnly).forEach(e => add(e.start, e.icon, e.title, `Jusqu’au ${shortDate(e.end)}`));
    return Object.keys(by).sort().slice(0, 2).map(day => [day, by[day]]);
}
function jrDay(key) {
    const [y, m, d] = key.split('-').map(Number), t = new Date(y, m - 1, d);
    const box = el('span', 'jr-cal'), a = el('i'), b = el('b');
    a.textContent = t.toLocaleDateString('fr-FR', { month: 'short' });
    b.textContent = String(d);
    box.append(a, b);
    return box;
}

/* ---------- La page ---------- */
function openJournal(tab = 'news') {
    let ov = $('journalModal');
    if (!ov) {
        ov = el('div', 'modal-overlay is-journal');
        ov.id = 'journalModal';
        ov.hidden = true;
        const page = el('div', 'jr-page');
        page.setAttribute('role', 'dialog');
        page.setAttribute('aria-modal', 'true');
        page.setAttribute('aria-label', 'Le journal de Kulti');
        const top = el('div', 'jr-top');
        const back = jrDrawButton('jr-back', 'back', 'Retour au jeu', () => closeJournal());
        const h = el('h2');
        h.append('Le journal', el('br'), 'de Kulti');
        const art = el('div', 'jr-art');
        art.innerHTML = `<svg viewBox="0 0 120 116" aria-hidden="true"><g transform="translate(19 -2) scale(2.28)">${kultiSVG('content').replace(/<\/?svg[^>]*>/g, '')}</g>${JR_PAPER}</svg>`;
        top.append(back, h, art);
        const tabs = el('div', 'jr-tabs');
        tabs.setAttribute('role', 'tablist');
        [['news', '✨ Nouveautés'], ['rules', '📖 Règles et astuces']].forEach(([k, t]) => {
            const b = jrButton('jr-tab', t, () => { if (jrTab !== k) { jrTab = k; jrRender(); } });
            b.dataset.tab = k;
            b.setAttribute('role', 'tab');
            tabs.append(b);
        });
        const body = el('div', 'jr-body');
        body.id = 'jrBody';
        page.append(top, tabs, body);
        ov.append(page);
        ov.addEventListener('click', e => { if (e.target === ov) closeJournal(); });   // grand écran : toucher à côté
        document.body.append(ov);
    }
    jrTab = tab;
    jrRule = null;
    // vu : la pastille part
    const d = state.data;
    if (jrUnread()) {
        d.journalDot = null;
        d.journalIds = jrNews.map(n => n.id);
        saveData();
        jrRefreshDot();
    }
    ov.hidden = false;
    jrRender();
}
function closeJournal() {
    jrCloseRule();
    if ($('journalModal')) $('journalModal').hidden = true;
}
/** Touche retour du téléphone : la fiche d'abord, puis la page. */
function jrBack() { if (jrRule) jrCloseRule(); else closeJournal(); }

function jrRender() {
    document.querySelectorAll('.jr-tab').forEach(b => { const on = b.dataset.tab === jrTab; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
    const body = $('jrBody');
    body.replaceChildren(...(jrTab === 'news' ? jrNewsNodes() : jrRulesNodes()));
    body.scrollTop = 0;
    jrDownHint(body, `Mise à jour ${JR_UPDATES[0].v}`, () => $('jrNow'));   // elle est plus bas que l'écran ? une pastille y mène
}
function jrNewsNodes() {
    const out = [];
    if (jrNews.length) {
        const card = el('div', 'jr-card');
        jrNews.forEach(n => card.append(jrRow([n.icone, n.titre, n.texte])));
        out.push(jrTitle('En ce moment'), card);
    }
    const soon = jrSoon();
    if (soon.length || jrPlans.length) {
        const card = el('div', 'jr-card');
        soon.forEach(([day, list]) => {
            const row = el('div', 'jr-day'), txt = el('div');
            // deux lignes par date : la mise à jour, juste dessous, doit se voir sans défiler (demande de l'utilisateur)
            list.forEach(([ic, t, s]) => {
                const p = el('p', 'has-ic'), i = el('i'), what = el('span');
                i.textContent = ic;
                what.append(jrText('strong', t));
                if (list.length < 2) what.append(jrText('small', s));
                p.append(i, what);
                txt.append(p);
            });
            row.append(jrDay(day), txt);
            card.append(row);
        });
        jrPlans.forEach(p => {   // ce qu'on prépare : pas de date promise
            const row = el('div', 'jr-day'), cal = el('span', 'jr-cal is-plan'), txt = el('div'), t = el('p');
            cal.textContent = p.icone;
            t.append(jrText('strong', p.titre), jrText('small', p.texte));
            txt.append(t);
            row.append(cal, txt);
            card.append(row);
        });
        out.push(jrTitle('Bientôt'), card);
    }
    const [now, ...old] = JR_UPDATES;
    const card = el('div', 'jr-card');
    now.items.forEach(i => card.append(jrRow(i)));
    const h = jrTitle(`Mise à jour ${now.v}`);
    h.id = 'jrNow';
    const when = el('small');
    when.textContent = shortDate(now.day);
    h.append(when);
    out.push(h, card);
    const past = el('div', 'jr-card');
    old.forEach(u => {
        const box = el('details'), s = el('summary'), date = el('small');
        date.textContent = shortDate(u.day);
        s.append(`Mise à jour ${u.v}`, date);
        box.append(s, ...u.items.map(i => jrRow(i)));
        past.append(box);
    });
    out.push(jrTitle('Avant'), past);
    return out;
}
function jrRulesNodes() {
    const grid = el('div', 'jr-grid');
    JR_RULES.forEach(r => {
        const b = jrButton(`jr-tile${r.wide ? ' is-wide' : ''}`, '', () => jrOpenRule(r.id));
        const i = el('i'), t = el('span');
        i.textContent = r.ic;
        t.textContent = r.name;
        b.append(i, t);
        if (r.wide) { t.append(jrText('small', r.wide)); const go = el('b', 'jr-go'); go.innerHTML = jrDraw('next'); b.append(go); }
        grid.append(b);
    });
    // une astuce à la fois ; la suivante la prochaine fois qu'on ouvre la page
    const box = el('div', 'jr-tip'), k = el('span', 'jr-tip-kulti'), bub = el('div', 'jr-bubble');
    const show = () => {
        const [mood, text] = JR_TIPS[state.data.journalTip % JR_TIPS.length];
        k.innerHTML = kultiSVG(mood);
        bub.replaceChildren(jrText('span', text));
        state.data.journalTip = (state.data.journalTip + 1) % JR_TIPS.length;
        saveData();
    };
    show();
    box.append(k, bub);
    return [jrTitle('Les règles'), grid, jrTitle('L’astuce de Kulti'), box, jrButton('btn btn-ghost jr-more', 'Une autre !', show)];
}

/* ---------- Fiche d'une règle ---------- */
function jrOpenRule(id) {
    const n = JR_RULES.findIndex(r => r.id === id);
    if (n < 0) return;
    const r = JR_RULES[n], first = !jrRule;
    jrRule = id;
    $('jrSheet')?.remove();
    const veil = el('div', `jr-veil${first ? ' is-new' : ''}`);
    veil.id = 'jrSheet';
    const sheet = el('div', 'jr-sheet');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', r.title);
    const head = el('div', 'jr-sheet-head'), ic = el('span', 'jr-ic'), h = el('h3');
    ic.textContent = r.ic;
    h.textContent = r.title;
    head.append(ic, h, jrDrawButton('jr-x', 'close', 'Fermer', () => jrCloseRule()));
    const tiles = el('div', 'jr-tiles');
    r.tiles.forEach(([big, small]) => { const t = el('div'); t.append(jrText('strong', big), jrText('span', small)); tiles.append(t); });
    const text = el('div', 'jr-sheet-text');
    r.text.forEach(t => text.append(jrText('p', t)));
    const go = k => jrOpenRule(JR_RULES[(n + k + JR_RULES.length) % JR_RULES.length].id);
    const nav = el('div', 'jr-nav'), at = el('small');
    at.textContent = `${n + 1} / ${JR_RULES.length}`;
    nav.append(jrDrawButton('jr-arrow', 'prev', 'Règle précédente', () => go(-1)), at, jrDrawButton('jr-arrow', 'next', 'Règle suivante', () => go(1)));
    const mid = el('div', 'jr-sheet-mid');
    mid.append(tiles, text);
    sheet.append(head, mid, nav);
    veil.append(sheet);
    veil.addEventListener('click', e => { if (e.target === veil) jrCloseRule(); });
    // glisser à gauche ou à droite : règle suivante ou précédente
    let x0 = null, y0 = 0;
    sheet.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    sheet.addEventListener('touchend', e => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    $('journalModal').querySelector('.jr-page').append(veil);
    jrDownHint(mid);
}
function jrCloseRule() { jrRule = null; $('jrSheet')?.remove(); }

/* ---------- Fenêtre « Quoi de neuf ? » (appelée par maybeShowPatchNotes, script.js) ---------- */
function jrOpenWindow() {
    const list = $('patchList'), all = JR_UPDATES[0].items, main = all.filter(i => i[3] !== 'Mieux'), more = main.length ? all.length - main.length : 0;
    list.replaceChildren(...(main.length ? main : all).map(i => jrRow(i, true)));
    if (more) list.append(jrText('p', `+ ${more} amélioration${more > 1 ? 's' : ''} dans le journal`, 'jr-plus'));
    list.scrollTop = 0;
    $('patchTitle').textContent = '✨ Quoi de neuf ?';
    $('patchOk').textContent = 'C’est parti !';
    $('patchModal').classList.add('is-journal-news');
    if (!$('patchMore')) {
        const b = jrButton('btn btn-ghost', '', () => { jrShownAt = -1; closePatchNotes(); openJournal(); }), two = el('div', 'jr-two');
        b.id = 'patchMore';
        b.innerHTML = `${JR_ICON}<span>Le journal</span>`;
        $('patchOk').before(two);
        two.append(b, $('patchOk'));
    }
    $('patchModal').hidden = false;
    jrDownHint(list, 'nouveauté');
    jrShownAt = performance.now();
}
/** Contenu plus haut que sa place : une pastille « ↓ Encore 2 nouveautés » (ou « ↓ La suite ») reste affichée tant qu'on n'est
    pas en bas ; la toucher fait descendre. Avec `aim` (page du journal) : la pastille porte le texte `what`, reste seulement tant que
    ce titre est sous l'écran, et y mène. Mesures en offsetTop : la fenêtre grandit en s'ouvrant. */
function jrDownHint(box, what, aim) {
    if (!box.jrDown) {
        const top = e => e.offsetTop - box.firstElementChild.offsetTop;
        const go = () => box.scrollBy({ top: aim ? top(aim()) - box.scrollTop : box.clientHeight - 70, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        const wrap = el('div', 'jr-down'), b = jrButton('', '', go);
        b.innerHTML = `<i>${jrDraw('down')}</i><span></span>`;
        wrap.append(b);
        box.after(wrap);
        box.jrDown = () => {
            const bottom = box.scrollTop + box.clientHeight, to = aim && aim();
            const cut = aim ? !!to && top(to) + to.offsetHeight + 16 > bottom : box.scrollHeight - bottom > 8;
            box.classList.toggle('is-cut', cut && !aim);
            wrap.hidden = !cut;
            if (!cut) return;
            if (aim) { b.lastChild.textContent = what; return; }
            const n = Math.max(1, [...box.querySelectorAll('.jr-row')].filter(r => top(r) + r.offsetHeight > bottom - 38).length);   // 38 : sous la pastille, on ne lit pas
            b.lastChild.textContent = what ? `Encore ${n} ${what}${n > 1 ? 's' : ''}` : 'La suite';
        };
        box.addEventListener('scroll', box.jrDown, { passive: true });
        // la pastille laisse passer le doigt (on peut faire défiler en partant d'elle) : c'est la liste qui reçoit l'appui
        box.addEventListener('click', e => {
            const r = b.getBoundingClientRect();
            if (wrap.hidden || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
            e.preventDefault();
            e.stopPropagation();   // pas la ligne qui se trouve dessous
            go();
        }, true);
        if (window.ResizeObserver) new ResizeObserver(box.jrDown).observe(box);
    }
    box.jrDown();
}
/** Fenêtre fermée : trop vite pour avoir été lue → la pastille rouge reste sur le journal. */
function jrWindowClosed() {
    const fast = jrShownAt > 0 && performance.now() - jrShownAt < JR_FAST_MS;
    jrShownAt = 0;
    state.data.journalDot = fast ? NOTES_DAY : null;
    jrRefreshDot();
}

/* ---------- Annonces lues sur le site (annonces.json) : pas de mise à jour nécessaire ---------- */
const JR_NEWS_KEY = 'kultivo_annonces2';   // { t, list, soon } : dernière lecture, sur l'appareil
function jrClean(list) {
    const today = todayKey(), s = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
    return (Array.isArray(list) ? list : []).filter(a => a && typeof a.id === 'string' && a.titre && (!a.du || a.du <= today) && (!a.au || a.au >= today))
        .slice(0, 4).map(a => ({ id: s(a.id, 60), icone: s(a.icone, 8) || '📣', titre: s(a.titre, 80), texte: s(a.texte, 300) }));
}
async function jrLoadNews() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(JR_NEWS_KEY) || 'null'); } catch (err) { /* illisible */ }
    let { list, soon } = saved || {};
    if (!saved || !(Date.now() - saved.t < 6 * 3600e3) || saved.t > Date.now()) {
        try {
            const r = await fetch(`${new URL('annonces.json', GAME_URL).href}?t=${Math.floor(Date.now() / 3600e3)}`, { cache: 'no-store' });
            if (r.ok) {
                ({ annonces: list, bientot: soon } = await r.json());
                localStorage.setItem(JR_NEWS_KEY, JSON.stringify({ t: Date.now(), list, soon }));
            }
        } catch (err) { /* hors ligne : les annonces déjà lues */ }
    }
    jrNews = jrClean(list);
    jrPlans = jrClean(soon).slice(0, 2);
    // tout nouveau joueur : rien à rattraper, pas de pastille
    const d = state.data;
    if (jrNews.length && !Object.keys(d.activeDays || {}).some(k => k < todayKey())) d.journalIds = jrNews.map(n => n.id);
    jrRefreshDot();
    // journal ouvert avant la fin de la lecture, et pas encore parcouru : on le complète
    if (jrTab === 'news' && !jrRule && $('journalModal')?.hidden === false && $('jrBody').scrollTop < 5) jrRender();
}

if (JOURNAL_ON) {
    const base = escSwitchEl;
    escSwitchEl = function () { const sw = base(); jrAddButton(sw); return sw; };
    if ($('escSwitch')) jrAddButton($('escSwitch'));
    setTimeout(jrLoadNews, 4000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) jrLoadNews(); });   // au plus une lecture toutes les 6 h
}
