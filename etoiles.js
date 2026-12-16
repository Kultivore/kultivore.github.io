/* ============================================================================================================
   15/12 : LES ÉTOILES (essai, BAC À SABLE seulement : STARS_ON). Après le niveau 400 : des constellations de 10 niveaux.
   Chaque constellation a SA « carte du ciel » : un écran, sa vraie forme, et ses 10 niveaux sont ses étoiles
   (choix fait pour le téléphone en portrait : un chemin qui défile vers le haut étirerait les formes).
   - sorties à des dates communes (« from »), sans attente forcée : ce qui est sorti reste ouvert ;
   - 7 niveaux de questions (2 classiques + 2 « Vrai ou faux » + 2 « Devine l'année »), 1 de paires, 1 de frises, 1 défi ;
   - la dernière étoile allumée : la forme de la constellation se dessine en or, et sa carte est gagnée.
   Questions : etoiles/ciel.js (window.STAR_BANKS). Ce fichier est chargé APRÈS montagne.js : il enveloppe escTakePending,
   showCard, endSession, returnToMap, showScreen, renderMap et closeTopOverlay. Sauvegarde : data.stars = { done, fete }.
   Positions des étoiles : vraies coordonnées du ciel (projection), dans une boîte de 100 × 130.
   ============================================================================================================ */
const STARS_ON = BAC && NUAGES && typeof window.STAR_BANKS === 'object';
const STAR_KINDS = ['q', 'q', 'pairs', 'q', 'q', 'order', 'q', 'q', 'q', 'challenge'];
const STAR_PLANNED = 10;   // constellations prévues en tout (numéro des cartes « 1/10 »)
const STAR_T = 3.4;        // difficulté visée des paires et des frises : comme au-dessus des nuages
const STAR_KIND_ICON = { pairs: '🔗', order: '⏳', challenge: '🏆' };

const STAR_CONSTS = [
    { id: 'grande-ourse', name: 'Grande Ourse', of: 'de la Grande Ourse', opened: 'La Grande Ourse est ouverte', icon: '🐻', first: 401, from: '2027-01-04',
      sign: ['🛰️', 'Station spatiale', '400 km'],
      myth: 'Ses 7 étoiles les plus brillantes forment la « casserole ». Prolonge son bord 5 fois : tu tombes sur l’étoile Polaire, qui montre le nord.',
      card: { id: 'st1', theme: 'Constellations', icon: '✨', name: 'Grande Ourse', rarity: 'epic', text: 'Sa « casserole » de 7 étoiles aide à trouver l’étoile Polaire, qui montre le nord.' },
      stars: [['Alkaid', 17, 118], ['Mizar', 12.7, 103.1], ['Alioth', 17.9, 93.1], ['Megrez', 25.1, 80.7], ['Phecda', 36.1, 79.6],
              ['Merak', 43.6, 61], ['Dubhe', 33.7, 53.6], ['Muscida', 71.7, 12], ['Talitha', 87.2, 38.9], ['Tania', 79.1, 71.9]],
      extra: [['θ', 72.9, 42.9, 3.17], ['ψ', 62.7, 80.7, 3.01], ['χ', 48.3, 86.1, 3.69], ['ν', 80.7, 100.1, 3.48], ['ξ', 83.5, 102.3, 3.79],
              ['23', 53.2, 25.8, 3.65], ['κ', 87.7, 41.4, 3.6], ['λ', 77.9, 68.3, 3.45], ['Alcor', 8.6, 99.4, 4]],
      lines: [['Alkaid', 'Mizar'], ['Mizar', 'Alioth'], ['Alioth', 'Megrez'], ['Megrez', 'Phecda'], ['Phecda', 'Merak'], ['Merak', 'Dubhe'],
              ['Dubhe', 'Megrez'], ['Dubhe', '23'], ['23', 'Muscida'], ['Merak', 'θ'], ['θ', 'Talitha'], ['Talitha', 'κ'], ['Phecda', 'χ'],
              ['χ', 'ψ'], ['ψ', 'Tania'], ['Tania', 'λ'], ['χ', 'ν'], ['ν', 'ξ']],
      via: { 6: ['23'] } },
    { id: 'orion', name: 'Orion', of: 'd’Orion', opened: 'Orion est ouvert', icon: '🏹', first: 411, from: '2027-01-18',
      sign: ['📡', 'Satellites GPS', '20 200 km'],
      myth: 'Le chasseur géant de la mythologie grecque. On le voit l’hiver : ses 3 étoiles alignées forment sa ceinture.',
      card: { id: 'st2', theme: 'Constellations', icon: '✨', name: 'Orion', rarity: 'epic', text: 'Le chasseur géant de l’hiver. Bételgeuse, son épaule rouge, est des centaines de fois plus large que le Soleil.' },
      stars: [['Saïph', 35.1, 118], ['Rigel', 64.4, 112.8], ['L’Épée', 46, 104.7], ['La Ceinture', 45.3, 88], ['Bellatrix', 55.1, 61.3],
              ['Le Bouclier', 82.3, 75.1], ['Tabit', 86.2, 59.1], ['Meïssa', 46.2, 48.6], ['La Massue', 17.6, 31.5], ['Bételgeuse', 28.6, 57.6]],
      extra: [['Alnitak', 41.3, 90.6, 1.77], ['Mintaka', 49, 84.8, 2.23], ['π2', 85.6, 52.3, 4.35], ['π1', 81.8, 47.8, 4.6], ['π4', 85, 63.9, 3.69],
              ['μ', 22.2, 49.6, 4.12], ['ξ', 13.8, 33.5, 4.45], ['χ1', 29.3, 12, 4.39], ['θ1', 46.1, 102.8, 4], ['42', 46, 100.9, 4.6]],
      lines: [['Bételgeuse', 'Meïssa'], ['Meïssa', 'Bellatrix'], ['Bételgeuse', 'Bellatrix'], ['Bételgeuse', 'Alnitak'], ['Bellatrix', 'Mintaka'],
              ['Mintaka', 'La Ceinture'], ['La Ceinture', 'Alnitak'], ['Alnitak', 'Saïph'], ['Mintaka', 'Rigel'], ['Bellatrix', 'Tabit'], ['π1', 'π2'],
              ['π2', 'Tabit'], ['Tabit', 'π4'], ['π4', 'Le Bouclier'], ['Bételgeuse', 'μ'], ['μ', 'ξ'], ['ξ', 'La Massue'], ['La Massue', 'χ1'],
              ['42', 'θ1'], ['θ1', 'L’Épée']],
      via: { 3: ['Mintaka'], 5: ['π4'], 6: ['π2', 'π1'], 8: ['ξ', 'μ'] } },
    { id: 'scorpion', name: 'Scorpion', of: 'du Scorpion', opened: 'Le Scorpion est ouvert', icon: '🦂', first: 421, from: '2027-02-01',
      sign: ['🌕', 'La Lune', '384 400 km'],
      myth: 'Selon la légende, ce scorpion a tué le chasseur Orion. Depuis, Orion se couche quand le Scorpion se lève.',
      card: { id: 'st3', theme: 'Constellations', icon: '✨', name: 'Scorpion', rarity: 'epic', text: 'Antarès, son cœur rouge, est si grosse qu’à la place du Soleil, elle avalerait Mars.' },
      stars: [['Acrab', 81.5, 24.5], ['Dschubba', 85.5, 37], ['Fang', 87, 49.5], ['Iklil', 89, 62], ['Antarès', 65.7, 49],
              ['Larawag', 51.4, 74.6], ['Xamidimura', 50.3, 86.8], ['La Queue', 36.3, 103.7], ['Sargas', 19, 102.9], ['Le Dard', 21.6, 83.7]],
      extra: [['ν', 76.5, 22, 4], ['Alniyat', 71.3, 46.3, 2.89], ['Paikauhale', 61.2, 54.8, 2.82], ['ζ2', 48.4, 100.8, 3.62],
              ['ι1', 12, 93.6, 3], ['Girtab', 15.5, 90, 2.39], ['Lesath', 23.5, 84.4, 2.69]],
      lines: [['Acrab', 'Dschubba'], ['Dschubba', 'Fang'], ['Fang', 'Iklil'], ['Acrab', 'ν'], ['Dschubba', 'Alniyat'], ['Alniyat', 'Antarès'],
              ['Antarès', 'Paikauhale'], ['Paikauhale', 'Larawag'], ['Larawag', 'Xamidimura'], ['Xamidimura', 'ζ2'], ['ζ2', 'La Queue'],
              ['La Queue', 'Sargas'], ['Sargas', 'ι1'], ['ι1', 'Girtab'], ['Girtab', 'Le Dard'], ['Le Dard', 'Lesath']],
      via: { 6: ['ζ2'], 8: ['ι1', 'Girtab'] } },
    // Pas encore écrite : seulement sa forme, en aperçu (« Bientôt »)
    { id: 'cassiopee', name: 'Cassiopée', of: 'de Cassiopée', opened: 'Cassiopée est ouverte', icon: '👑', soon: true,
      myth: 'La reine vaniteuse de la mythologie grecque. Ses 5 étoiles dessinent un grand W.',
      stars: [], extra: [['Caph', 88, 70.5, 2.27], ['Schedar', 65.4, 85.6, 2.24], ['Navi', 53.7, 61.5, 2.15], ['Ruchbah', 32.6, 64.2, 2.68], ['Segin', 12, 44.4, 3.37]],
      lines: [['Caph', 'Schedar'], ['Schedar', 'Navi'], ['Navi', 'Ruchbah'], ['Ruchbah', 'Segin']], via: {} }
];
const STAR_CARDS = STAR_CONSTS.filter(c => !c.soon).map(c => c.card);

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
/** Révisions : 2 questions ratées au plus des niveaux d'avant de la même constellation (comme le parcours). */
function starReviews(c, n, lv) {
    const before = new Set(Object.entries(lv).filter(([k]) => Number(k) < n).flatMap(([, qs]) => qs.map(q => q.id)));
    return shuffle((window.STAR_BANKS[c.id] || []).filter(q => before.has(q.id) && missCount(q.id) > 0 && !isLater(q.id)))
        .sort((a, b) => missCount(b.id) - missCount(a.id)).slice(0, 2);
}
/** Paires : 3 grilles, familles de thèmes différents, prises dans TOUTES les familles (essai : pas encore de familles à elles). */
function starPairGrids() {
    const near = f => f.pairs.filter(p => Math.abs(p[2] - STAR_T) <= 1.2).length;
    const fams = [];
    for (const f of shuffle(PAIR_FAMILIES.filter(f => near(f) >= PAIRS_PER_GRID))) {
        if (fams.length < PAIRS_GRIDS && !fams.some(g => g.theme === f.theme)) fams.push(f);
    }
    return fams.map(family => ({ family, pairs: pickPairs(family, STAR_T), matched: new Set(), failed: new Set(), order: null }));
}
/** Frises : 3 frises de 5 cartes (les familles des dernières frises jouées passent derrière, comme au parcours). */
function starOrderRounds() {
    const near = f => f.items.filter(it => Math.abs(it[3] - STAR_T) <= 1.2).length;
    const recent = state.data.orderRecent || [];
    const fams = [];
    for (const f of weightedPick(ORDER_FAMILIES.filter(f => near(f) >= 5), f => (recent.includes(f.id) ? 0.15 : 1), ORDER_FAMILIES.length)) {
        if (fams.length < ORDER_ROUNDS && !fams.some(g => g.theme === f.theme)) fams.push(f);
    }
    state.data.orderRecent = [...fams.map(f => f.id), ...recent.filter(id => !fams.some(f => f.id === id))].slice(0, 6);
    return fams.map(family => ({ family, items: pickOrderItems(family, STAR_T, 5, 0.6), placed: [], checked: false }));
}
function starItems(c, n) {
    const kind = STAR_KINDS[n - c.first];
    if (kind === 'q') {
        const lv = starQuestionLevels(c);
        return shuffle([...lv[n].map(q => ({ q, review: false })), ...starReviews(c, n, lv).map(q => ({ q, review: true }))]);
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
function starStart(c, n) {
    const kind = STAR_KINDS[n - c.first];
    const done = !!starData().done[n];
    starPending = { mode: kind === 'q' ? 'level' : kind, items: starItems(c, n), esc: null, cost: !done, replay: done, star: { c: c.id, n } };
    startSession(starPending.mode);
    starPending = null;   // startSession l'a pris (ou a renoncé : pas de goutte)
}
const starName = (c, n) => c.stars[n - c.first][0];
async function starTap(c, n) {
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
    const what = kind === 'q' ? `6 questions${rv ? ` + ${plural(rv, 'révision', 'révisions')}` : ''} · vrai ou faux, années…`
        : kind === 'pairs' ? '3 grilles de paires' : kind === 'order' ? '3 frises de 5 cartes · 2 cœurs' : '10 questions de la constellation · 2 cœurs';
    syncDrops();
    const drops = state.data.drops;
    const rd = done ? replayTilesData('escale') : null;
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
    if (!state.star) return;
    const c = starById(state.star.c);
    const q = state.current && state.current.q;
    const tag = $('challengeTag');
    tag.hidden = false;
    tag.textContent = state.mode === 'challenge' ? `🏆 Défi · ${state.done + 1}/${state.total}`
        : `${c.icon} ${c.name}${q && q.year !== undefined ? ' · Devine l’année (à 5 ans près)' : q && q.tf ? ' · Vrai ou faux' : ''}`;
};

/* ---------- Fin d'un niveau des étoiles ---------- */
const starOrigEndSession = endSession;
endSession = function (win) {
    if (!state.star) return starOrigEndSession(win);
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
    starUi.view = c.id;
    if (!win) {
        playSound('lose');
        setEnd({
            emoji: '💔',
            title: kind === 'challenge' ? 'Défi raté' : 'Niveau raté',
            text: `💔 Plus de cœurs. L’étoile ${starName(c, n)} t’attend : tu peux réessayer quand tu veux.`,
            extra: xpSummary(),
            primary: 'Réessayer',
            onPrimary: () => starStart(c, n),
            secondary: 'Retour aux étoiles',
            onSecondary: returnToMap
        });
        showRescueOption();
        bumpStreak();
        renderHeader();
        checkBadges();
        return;
    }
    $('progressBar').style.width = '100%';
    if (PAL_ELEC) placeProgressRider(100);
    bumpStreak();
    if (state.errors === 0 && !state.replay) { addXp(XP_FLAWLESS); state.data.totals.flawless++; }
    if (kind === 'challenge' && !state.replay) addXp(XP_CHALLENGE_WIN);
    if (!state.replay) {   // comme un niveau du parcours pour les missions
        missionEvent('levels');
        if (state.errors === 0) missionEvent('flawless');
        if (kind === 'order') missionEvent('order');
        if (kind === 'pairs') missionEvent('pairs');
    }
    const sd = starData();
    const first = !sd.done[n];
    sd.done[n] = sd.done[n] || todayKey();
    const complete = first && k === 9;
    if (first && k < 9) starUi.hop = { c: c.id, from: n, to: n + 1 };   // Kulti ira allumer l'étoile suivante
    setEnd({
        emoji: kind === 'challenge' ? '🏆' : '✨',
        face: kind === 'challenge' || state.errors === 0 ? 'fier' : 'content',
        title: complete ? `${c.name} : toutes les étoiles !` : kind === 'challenge' ? 'Défi relevé !' : `Niveau ${n} terminé !`,
        text: complete ? `✨ La constellation va s’illuminer…\n🃏 Carte « ${c.card.name} » à gagner`
            : first && k < 9 ? `L’étoile suivante s’allume : ${c.stars[k + 1][0]}.` : '',
        stamp: state.errors === 0 && !complete,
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

/* ---------- Retour : on revient sur la carte du ciel ---------- */
const starOrigReturn = returnToMap;
returnToMap = function () {
    const s = state.star;
    starOrigReturn.apply(this, arguments);
    if (s && STARS_ON) { state.star = null; starOpen(s.c); }
};
const starOrigShowScreen = showScreen;
showScreen = function (name) {
    starOrigShowScreen(name);
    if (name !== 'map') starClose();
};
const starOrigCloseTop = closeTopOverlay;
closeTopOverlay = function () {
    if (starOrigCloseTop()) return true;
    const sky = $('starSky');
    if (sky && !sky.hidden) { starClose(); return true; }
    return false;
};

/* ---------- Le portail, tout en haut du parcours (au-dessus du niveau 400) ---------- */
const starOrigRenderMap = renderMap;
renderMap = function () {
    starOrigRenderMap.apply(this, arguments);
    try { starEnsurePortal(); } catch (err) { console.warn('[étoiles]', err); }
};
function starEnsurePortal() {
    const list = $('mapPath');
    if (!list || !STARS_ON) return;
    let p = list.querySelector(':scope > .star-portal');
    if (p && p === list.lastElementChild) { starFillPortal(p); return; }
    // Ajouté en haut de la carte : ce qui est dessous descend → on compense le défilement (pas de saut)
    const anchor = list.querySelector(':scope > .stop');
    const before = anchor ? anchor.getBoundingClientRect().top : 0;
    if (!p) {
        p = el('li', 'star-portal');
        const btn = el('button', 'star-portal-btn');
        btn.type = 'button';
        btn.innerHTML = '<span class="star-portal-sky" aria-hidden="true"></span><b>✨ Les étoiles</b><small></small><span class="star-portal-go"></span>';
        const sky = btn.querySelector('.star-portal-sky');
        for (let i = 0; i < 22; i++) {
            const s = el('i');
            s.style.left = `${Math.round(escNoise(i * 7 + 3) * 96) + 2}%`;
            s.style.top = `${Math.round(escNoise(i * 11 + 5) * 90) + 4}%`;
            s.style.animationDelay = `${(escNoise(i * 13 + 1) * 3).toFixed(2)}s`;
            if (i % 4 === 0) s.className = 'is-big';
            sky.append(s);
        }
        btn.addEventListener('click', () => {
            if (!starGate()) { showToast(`🔒 Termine le niveau ${MAX_LEVEL} pour monter jusqu’aux étoiles.`); return; }
            starOpen();
        });
        p.append(btn);
    }
    list.append(p);
    starFillPortal(p);
    if (anchor) { const d = anchor.getBoundingClientRect().top - before; if (d) window.scrollBy(0, d); }
}
function starFillPortal(p) {
    const list = starList();
    const all = list.length * 10;
    const done = starTotalDone();
    p.querySelector('small').textContent = !starGate() ? `Après le niveau ${MAX_LEVEL} : ${plural(list.length, 'constellation', 'constellations')} à allumer`
        : `${done} / ${all} étoiles allumées · niveaux ${list[0]?.first || 401} à ${(list[list.length - 1]?.first || 401) + 9}`;
    p.querySelector('.star-portal-go').textContent = starGate() ? (done ? 'Continuer ›' : 'Entrer ›') : '🔒';
    p.classList.toggle('is-locked', !starGate());
    p.classList.toggle('has-fete', starGate() && list.some(c => starDone(c) && !starData().fete[c.id]));
}

/* ---------- La carte du ciel ---------- */
const starUi = { view: null, hop: null, feting: null, fetePlanned: null, drawn: null };
const starWait = ms => new Promise(r => setTimeout(r, ms));
const starViews = () => [...starList(), ...STAR_CONSTS.filter(c => c.soon)];
function starDefaultView() {
    const cur = starCurrent();
    const c = cur ? starOf(cur) : starList()[starList().length - 1];
    return (c || STAR_CONSTS[0]).id;
}
function starBuild() {
    const ov = el('div', 'modal-overlay star-sky');
    ov.id = 'starSky';
    ov.hidden = true;
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'Les étoiles');
    // Fond : petites étoiles qui scintillent (toujours les mêmes places) et une Voie lactée très douce
    const ns = 'http://www.w3.org/2000/svg';
    const bg = document.createElementNS(ns, 'svg');
    bg.setAttribute('class', 'star-bg');
    bg.setAttribute('viewBox', '0 0 100 100');
    bg.setAttribute('preserveAspectRatio', 'none');
    bg.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 90; i++) {
        const s = document.createElementNS(ns, 'circle');
        s.setAttribute('cx', (escNoise(i * 3 + 11) * 100).toFixed(2));
        s.setAttribute('cy', (escNoise(i * 5 + 17) * 100).toFixed(2));
        s.setAttribute('r', (0.08 + escNoise(i * 7 + 23) * 0.16).toFixed(3));
        if (i % 3 === 0) { s.setAttribute('class', 'tw'); s.style.animationDelay = `${(escNoise(i + 29) * 4).toFixed(2)}s`; }
        bg.append(s);
    }
    const milky = el('div', 'star-milky');
    const wrap = el('div', 'star-wrap');
    wrap.innerHTML = `
        <div class="star-head">
            <button type="button" class="star-back" aria-label="Retour au parcours">←</button>
            <div class="star-h"><b>✨ Les étoiles</b><small></small></div>
            <button type="button" class="star-drops" aria-label="Gouttes"></button>
        </div>
        <div class="star-nav">
            <button type="button" class="star-arrow is-prev" aria-label="Constellation précédente"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            <div class="star-name"><b></b><small></small></div>
            <button type="button" class="star-arrow is-next" aria-label="Constellation suivante"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        </div>
        <div class="star-dots"></div>
        <div class="star-chart" id="starChart"></div>
        <div class="star-foot"></div>`;
    ov.append(bg, milky, wrap);
    document.body.append(ov);
    wrap.querySelector('.star-back').addEventListener('click', () => starClose());
    wrap.querySelector('.star-drops').addEventListener('click', () => openDropsModal());
    wrap.querySelector('.is-prev').addEventListener('click', () => starNav(-1));
    wrap.querySelector('.is-next').addEventListener('click', () => starNav(1));
    // Balayage gauche / droite = constellation suivante / précédente
    const chart = wrap.querySelector('.star-chart');
    let sx = 0, sy = 0, down = false;
    chart.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sy = e.clientY; });
    chart.addEventListener('pointerup', e => {
        if (!down) return;
        down = false;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) starNav(dx < 0 ? 1 : -1);
    });
    chart.addEventListener('pointercancel', () => { down = false; });
    let rz = 0;
    window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!ov.hidden) starRender(); }, 150); });
    return ov;
}
function starOpen(cid) {
    if (!STARS_ON || !starGate()) return;
    const ov = $('starSky') || starBuild();
    const views = starViews();
    starUi.view = cid && views.some(v => v.id === cid) ? cid : starUi.view && views.some(v => v.id === starUi.view) ? starUi.view : starDefaultView();
    ov.hidden = false;
    starRender();
}
function starClose() {
    const ov = $('starSky');
    if (!ov || ov.hidden) return;
    ov.hidden = true;
    starUi.feting = null;
    starUi.drawn = null;
    starUi.fetePlanned = null;
    const p = document.querySelector('#mapPath > .star-portal');
    if (p) starFillPortal(p);
}
function starNav(d) {
    if (starUi.feting) return;
    const views = starViews();
    const i = views.findIndex(v => v.id === starUi.view);
    const j = Math.max(0, Math.min(views.length - 1, i + d));
    if (j === i) return;
    starUi.view = views[j].id;
    starRender(d);
}
function starRender(dir = 0) {
    const ov = $('starSky');
    if (!ov || ov.hidden) return;
    const views = starViews();
    const c = starById(starUi.view) || views[0];
    const idx = views.indexOf(c);
    const list = starList();
    syncDrops();
    ov.querySelector('.star-h small').textContent = list.length ? `Niveaux ${list[0].first} à ${list[list.length - 1].first + 9}` : '';
    ov.querySelector('.star-drops').textContent = `💧 ${state.data.drops}`;
    ov.querySelector('.is-prev').disabled = idx <= 0;
    ov.querySelector('.is-next').disabled = idx >= views.length - 1;
    const name = ov.querySelector('.star-name');
    name.querySelector('b').textContent = `${c.icon} ${c.name}`;
    name.querySelector('small').textContent = c.soon ? 'Bientôt' : !starReleased(c) ? `S’ouvre le ${starDateLabel(c.from)}`
        : starDone(c) ? '✓ Constellation complète' : `${starCount(c)} / 10 étoiles allumées`;
    // Points : une constellation chacun (or = complète, anneau = celle qu'on regarde)
    const dots = ov.querySelector('.star-dots');
    dots.replaceChildren(...views.map(v => {
        const b = el('button', `star-dot${v === c ? ' is-on' : ''}${!v.soon && starDone(v) ? ' is-done' : ''}${v.soon || !starIsOpen(v) ? ' is-locked' : ''}`);
        b.type = 'button';
        b.setAttribute('aria-label', v.name);
        b.addEventListener('click', () => { if (starUi.feting) return; const d = views.indexOf(v) - views.indexOf(starById(starUi.view)); starUi.view = v.id; starRender(Math.sign(d)); });
        return b;
    }));
    const chart = $('starChart');
    chart.classList.remove('is-from-left', 'is-from-right');
    if (dir) { void chart.offsetWidth; chart.classList.add(dir > 0 ? 'is-from-right' : 'is-from-left'); }
    starRenderChart(c);
    starRenderFoot(c);
    // Une constellation complète dont la fête n'a pas encore eu lieu : on la fait (une fois)
    const pend = list.find(x => starDone(x) && !starData().fete[x.id]);
    if (pend && !starUi.feting && starUi.fetePlanned !== pend.id) {
        starUi.fetePlanned = pend.id;
        setTimeout(() => { if (!ov.hidden) starFete(pend); }, 500);
    }
}
const starDateLabel = day => new Date(`${day}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

function starRenderChart(c) {
    const ns = 'http://www.w3.org/2000/svg';
    const box = $('starChart');
    box.replaceChildren();
    const W0 = box.clientWidth, H0 = box.clientHeight;
    const s = Math.max(1.4, Math.min(W0 / 100, H0 / 130));
    const W = 100 * s, H = 130 * s;
    const inn = el('div', 'star-chart-in');
    inn.style.width = `${W}px`;
    inn.style.height = `${H}px`;
    box.append(inn);
    const sd = starData();
    const cur = starCurrent();
    const open = !c.soon && starIsOpen(c);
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
        const st = sd.done[n] ? 'is-done' : isCur && !pre ? 'is-current' : 'is-locked';
        const b = el('button', `star-node ${st}${kind === 'challenge' ? ' is-challenge' : ''}${STAR_KIND_ICON[kind] ? ' has-icon' : ''}`);
        b.type = 'button';
        const size = Math.round(base * (kind === 'challenge' ? 1.2 : 1) + (isCur ? 4 : 0));
        b.style.width = b.style.height = `${size}px`;
        b.style.left = `${pos[nm][0]}px`;
        b.style.top = `${pos[nm][1]}px`;
        b.textContent = STAR_KIND_ICON[kind] || String(n);
        b.setAttribute('aria-label', `Niveau ${n} : ${nm}`);
        if (c.soon || !starReleased(c)) b.disabled = true;
        b.addEventListener('click', () => starTap(c, n));
        inn.append(b);
        nodes.push({ x: pos[nm][0], y: pos[nm][1], r: size / 2, el: b, n, nm, cur: isCur });
    });

    // Kulti (casque d'astronaute) à côté de l'étoile en cours ; tout fini : à côté de la dernière étoile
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
        kulti = kultiEl(starDone(c) ? 'fier' : 'content', 'star-kulti', false, 'astro');
        kulti.style.width = kulti.style.height = `${kw}px`;
        let start = kRect;
        if (hop) {   // il part de l'étoile qu'on vient d'allumer
            const from = nodes.find(o => o.n === hop.from);
            if (from) start = { x: from.x + (kRect.x - kNode.x), y: from.y + (kRect.y - kNode.y) };
        }
        kulti.style.left = `${start.x}px`;
        kulti.style.top = `${start.y}px`;
        inn.append(kulti);
        obstacles.push(kRect);
    }

    // Panneau de distance (comme ceux de la montagne), dans le coin le plus libre
    if (c.sign) {
        const sign = el('div', 'star-sign');
        sign.innerHTML = '<b></b><small></small>';
        sign.querySelector('b').textContent = `${c.sign[0]} ${c.sign[1]}`;
        sign.querySelector('small').textContent = c.sign[2];
        inn.append(sign);
        const sw = sign.offsetWidth, sh = sign.offsetHeight;
        const corners = [[4, 4], [W - sw - 4, 4], [4, H - sh - 4], [W - sw - 4, H - sh - 4]].map(([x, y]) => ({ x, y, w: sw, h: sh }));
        const score = r => obstacles.reduce((k, o) => k + (r.x < o.x + o.w + 6 && o.x < r.x + r.w + 6 && r.y < o.y + o.h + 6 && o.y < r.y + r.h + 6 ? 10 : 0), 0)
            + samples.reduce((k, [x, y]) => k + (x > r.x - 2 && x < r.x + r.w + 2 && y > r.y - 2 && y < r.y + r.h + 2 ? 1 : 0), 0);
        const best = corners.reduce((a, b) => (score(b) < score(a) ? b : a));
        sign.style.left = `${best.x}px`;
        sign.style.top = `${best.y}px`;
        obstacles.push(best);
    }

    // Noms des étoiles : placés là où ils ne touchent ni une étoile, ni un nom, ni le chemin
    const labels = nodes.map(o => {
        const t = el('span', `star-label${o.el.classList.contains('is-done') ? ' is-done' : ''}${o.cur ? ' is-current' : ''}`);
        t.textContent = o.nm;
        inn.append(t);
        return { o, t, w: t.offsetWidth, h: t.offsetHeight };
    });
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
            }, 380);
        }, 420);
    }
}
function starRenderFoot(c) {
    const foot = $('starSky').querySelector('.star-foot');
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
    } else if (!starIsOpen(c)) {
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
async function starFete(c) {
    if (starUi.feting || !STARS_ON) return;
    const ov = $('starSky');
    if (!ov || ov.hidden) return;
    starUi.feting = c.id;
    starUi.view = c.id;
    starRender();
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (state.data.sound) try { c.lines.forEach((l, i) => synthTone(784 * Math.pow(2, (i % 8) / 12), 0.05 + i * 0.09, 0.45, 'sine', 0.045)); } catch (err) { /* pas de son */ }
    await starWait(reduce ? 200 : 600 + c.lines.length * 90);
    if (starUi.feting !== c.id || ov.hidden) return;
    const chart = $('starChart');
    chart.querySelector('.star-svg')?.classList.add('is-glow');
    starUi.drawn = c.id;
    const ban = el('div', 'star-fete');
    const idx = STAR_CONSTS.indexOf(c) + 1;
    ban.innerHTML = '<small></small><b></b><p></p><button type="button" class="btn star-gold"></button>';
    ban.querySelector('small').textContent = `Constellation ${idx} / ${STAR_PLANNED}`;
    ban.querySelector('b').textContent = `${c.icon} ${c.name}`;
    ban.querySelector('p').textContent = nbspPunct(c.myth);
    const btn = ban.querySelector('button');
    btn.textContent = state.data.cards[c.card.id] ? 'Super !' : '🃏 Récupérer ma carte';
    btn.addEventListener('click', () => {
        ban.remove();
        const sd = starData();
        sd.fete[c.id] = todayKey();
        const owned = !!state.data.cards[c.card.id];
        saveData();
        starUi.feting = null;
        starUi.drawn = null;
        starRender();
        if (!owned) openCardBoxes([{ fixed: [c.card] }], `✨ Carte de la constellation !`);
        const next = starList()[starList().indexOf(c) + 1];
        if (next) setTimeout(() => showToast(`${next.icon} ${next.opened} : va voir à droite ›`), owned ? 300 : 2600);
    });
    $('starSky').querySelector('.star-foot').replaceChildren(ban);
    starRenderChart(c);   // la carte du bas est plus haute : la constellation est redessinée à la place qui reste
    playSound('win');
    launchConfetti(['#ffd84d', '#fff3b0', '#9fc2ff', '#ffffff', '#c9b5ff']);
}

/* ---------- Kulti en astronaute ---------- */
if (typeof KULTI_HATS !== 'undefined') {
    KULTI_HATS.astro = '<svg class="kulti-hat" viewBox="0 0 36 36" aria-hidden="true"><circle cx="17.6" cy="17.2" r="18.6" fill="rgba(190,225,255,.15)" stroke="rgba(225,242,255,.92)" stroke-width="1.1"/><path d="M5.6 11.5A14 14 0 0 1 14.6 3.7" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".85"/><rect x="8.6" y="33.6" width="18" height="3.8" rx="1.9" fill="#d3dcee" stroke="#8b97b3" stroke-width=".5"/></svg>';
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
function starCardsSection(container, btnFn) {
    if (!STARS_ON) return;
    const n = STAR_CARDS.filter(c => state.data.cards[c.id]).length;
    const head = el('div', 'card-theme-head is-const');
    head.textContent = `✨ Constellations · ${n}/${STAR_CARDS.length}${n === STAR_CARDS.length ? ' ✓' : ''}`;
    const row = el('div', 'card-row');
    row.style.setProperty('--per-row', String(Math.max(6, STAR_CARDS.length)));
    row.style.setProperty('--per-row-phone', String(Math.max(6, STAR_CARDS.length)));
    for (const card of STAR_CARDS) {
        if (state.data.cards[card.id]) { row.append(btnFn(card)); continue; }
        const box = el('button', `kcard is-missing rarity-${card.rarity}`);
        box.type = 'button';
        box.textContent = '?';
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
        text: top ? `✨ Ouvrir LES ÉTOILES : ${plural(starList().length, 'constellation', 'constellations')} à allumer (essai) ?`
            : `✨ Essayer LES ÉTOILES (essai) : ${plural(starList().length, 'constellation', 'constellations')} après le niveau ${MAX_LEVEL}. Dans la copie, les ${MAX_LEVEL} premiers niveaux sont comptés comme faits.`,
        yes: top ? 'Ouvrir' : 'Y aller', alt: any ? '↺ Recommencer les étoiles' : '', no: 'Plus d’options'
    });
    if (!r) return false;
    const d = state.data;
    if (r === 'alt') {
        d.stars = { done: {}, fete: {} };
        STAR_CARDS.forEach(card => { delete d.cards[card.id]; });
        starUi.view = null;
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
    mapFocusLevel = MAX_LEVEL;
    showScreen('map');
    renderMap({ full: true });
    renderHeader();
    starOpen();
    return true;
}
