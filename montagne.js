/* ============================================================
   05/12 (BAC À SABLE, MOUNT_ON) : LE PARCOURS DEVIENT UNE ASCENSION
   Aperçu validé : apercu-ascension.html (https://claude.ai/artifact/WmaWn4WZDZqDu5dop4ZcBj).
   Notre montagne : village à 400 m (niveau 1) → sommet à 3 333 m (niveau SUMMIT = 300), ~10 m par niveau.
   Au-dessus des nuages, PLUS DE MONTAGNE (on a tout gravi) : le ciel seulement. Altitudes RÉELLES (05/12, demande de
   l'utilisateur, pour qu'un futur palier « étoiles » suive) : 4 000 m au 301, 10 km au 325 (avions de ligne), 20 km au 350
   (couche d'ozone), 35 km au 375 (ballons-sondes), 100 km au 400 (bord de l'espace, ligne de Kármán) ; ce qui vole est rangé
   selon ces altitudes (oiseaux, cerfs-volants, montgolfières, dirigeable et planeurs en bas, avions vers 10 km, ballons-sondes,
   une fusée tout en haut). Panneaux du ciel = la même plaque jaune, suspendue à 3 ballons de baudruche (SKY_SIGNS).
   Paysage dessiné dans les marges, derrière le parcours et les icônes des thèmes (le dessin s'écarte autour d'elles) :
   bandes continues dont la couleur change en douceur avec l'altitude, dessins mélangés aux frontières, quelques repères
   (pont, cascade, tente, refuge, chamois), panneaux jaunes tous les 25 niveaux du côté libre, grande montagne + drapeau K
   sous la mer de nuages. Dessin FIXE (rien ne bouge), refait seulement si la largeur ou la hauteur du parcours change.
   Branché en enveloppant drawMapTrail (appelée après chaque dessin du parcours et au redimensionnement).
   Pour tous : MOUNT_ON = true.
   ============================================================ */
const MOUNT_ON = true;
const MOUNT_TOP = 3333;
const MOUNT_SIGNS = { 1: 'Le village', 25: 'Les vergers', 50: 'La lisière', 75: 'Le torrent', 100: 'La cascade', 125: 'L’alpage', 150: 'Les chalets',
    175: 'Derniers sapins', 200: 'Les marmottes', 225: 'Le col', 250: 'Le refuge', 275: 'Le glacier' };
const SKY_SIGNS = { 301: ['Mer de nuages', '4 000 m'], 325: ['Les avions', '10 000 m'], 350: ['Couche d’ozone', '20 km'],
    375: ['Ballons-sondes', '35 km'], 400: ['Bord de l’espace', '100 km'] };
let mountSig = '';
let mountWinter = false;   // 05/12 : décembre (décor de Noël) = la montagne en hiver

if (MOUNT_ON) {
    const baseDrawMapTrail = drawMapTrail;
    drawMapTrail = function () { baseDrawMapTrail(); try { mountDraw(); } catch (err) { console.warn('[montagne]', err); } };
    document.documentElement.classList.add('has-mount');
    if (!$('mapScreen').hidden) requestAnimationFrame(drawMapTrail);
}

function mountDraw() {
    const scr = $('mapScreen'), list = $('mapPath');
    let layer = $('mountLayer');
    if (!layer) { layer = el('div', 'mount-layer'); layer.id = 'mountLayer'; layer.setAttribute('aria-hidden', 'true'); if ($('skyBand')) $('skyBand').after(layer); else scr.prepend(layer); }
    if (scr.hidden || scr.classList.contains('is-esc') || !list.children.length) return;
    const sr = scr.getBoundingClientRect();
    const W = Math.round(scr.clientWidth), H = Math.round(scr.offsetHeight);
    mountWinter = document.body.classList.contains('deco-noel');
    // 28/12 (1.7) : la montagne ne dépend plus du niveau atteint, seulement de la place des niveaux. Avant : un niveau gagné = tout
    // redessiné (12 000 traits) et tous les arbres qui changent de place, parce qu'un texte de niveau avait changé.
    const places = V17 ? [...list.querySelectorAll(':scope > .stop[data-level] > .node')].map(nd => [nd.parentNode.offsetTop, nd.offsetTop, nd.offsetWidth]) : null;   // (places « au repos » : un niveau qui s'enfonce ou tremble ne compte pas)
    const spots = V17 ? textHash(places.join(';')) : state.data.unlocked;
    const listTop = Math.round(list.getBoundingClientRect().top - sr.top);
    const sig = `${W}|${H}|${listTop}|${spots}|${mountWinter}`;
    if (sig === mountSig && layer.children.length) { if (V17) mountTidy(sr); return; }
    mountSig = sig;
    if (V17) {   // 29/12 : seulement un petit décalage ? la montagne suit, sans être redessinée
        const from = mountAt;
        mountAt = { W, H, winter: mountWinter, y: places.map(([a, b, w]) => listTop + a + b + w / 2) };   // centre de chaque niveau, du 1 (en bas) au 400
        if (layer.children.length && mountWarp(layer, from, mountAt, sr)) return;
    }
    mountPlaced.length = 0;
    // 15/12 (V16) : le nouveau dessin est préparé À PART et remplace l'ancien d'un coup à la fin (l'ancien reste affiché pendant
    // ce temps). Avant : effacé d'abord, ce qui forçait une remise en page de tout le parcours avant les mesures.
    const live = layer;
    if (V16) layer = el('div'); else layer.replaceChildren();
    live.style.height = H + 'px';

    // ---- positions (coordonnées de #mapScreen) ----
    const Y = {}, X = {};
    list.querySelectorAll('.stop[data-level]').forEach(li => {
        const nd = li.querySelector('.node'); if (!nd) return;
        const b = nd.getBoundingClientRect();
        Y[li.dataset.level] = b.top - sr.top + b.height / 2; X[li.dataset.level] = b.left - sr.left + b.width / 2;
    });
    if (!Y[1] || !Y[SUMMIT]) { if (V16) live.replaceChildren(); return; }
    const sea = list.querySelector('.nuages-divider');
    const sb = sea ? sea.getBoundingClientRect() : null;
    const seaTop = sb ? sb.top - sr.top : Y[SUMMIT] - 200, seaBot = sb ? sb.bottom - sr.top : Y[SUMMIT] - 120;
    const alt = n => 400 + (n - 1) / (SUMMIT - 1) * (MOUNT_TOP - 400);
    const yG = seaTop + (seaBot - seaTop) * 0.55;   // le sol commence au milieu de la mer de nuages
    const yOfAlt = a => {
        const n = 1 + (a - 400) / (MOUNT_TOP - 400) * (SUMMIT - 1);
        if (n <= 1) return Y[1] + (1 - n) * 150;
        if (n >= SUMMIT) return Y[SUMMIT];
        const i = Math.floor(n), t = n - i; return Y[i] + (Y[i + 1] - Y[i]) * t;
    };
    const altOfY = y => {
        if (y < seaBot) return null;
        if (y >= Y[1]) return 400;
        if (y <= Y[SUMMIT]) return MOUNT_TOP;
        let lo = 1, hi = SUMMIT;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (Y[m] > y) lo = m; else hi = m; }
        const t = (Y[lo] - y) / (Y[lo] - Y[hi]); return alt(lo) + (alt(hi) - alt(lo)) * t;
    };
    const trap = (a, p0, p1, p2, p3) => a <= p0 || a >= p3 ? 0 : a < p1 ? (a - p0) / (p1 - p0) : a <= p2 ? 1 : (p3 - a) / (p3 - p2);
    let seed = 7; const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const NS = 'http://www.w3.org/2000/svg';
    const sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const V = n => `var(--mt-${n})`;
    const fmt = m => Math.round(m).toLocaleString('fr-FR').replace(/\s/g, ' ') + ' m';

    // largeur des marges : jusqu'au chemin (≈ 100 px de part et d'autre du milieu), 72 à 160 px
    const M = Math.max(72, Math.min(160, W / 2 - 110));

    // ---- fond du milieu : un dégradé d'étage en étage (sous la mer de nuages) ----
    const bg = el('div', 'mount-bg');
    const pct = y => (Math.max(0, Math.min(H, y)) / H * 100).toFixed(3) + '%';
    const CST = [[400, 'c-val'], [800, 'c-for'], [1600, 'c-alp'], [2200, 'c-pel'], [2700, 'c-roc'], [3050, 'c-nei']];
    const st = [`transparent 0%`, `transparent ${pct(yG)}`, `${V('c-nei')} ${pct(yG + 1)}`];
    [...CST].reverse().forEach(([a, c]) => st.push(`${V(c)} ${pct(yOfAlt(Math.max(a, 450)))}`));
    st.push(`${V('c-val')} 100%`);
    bg.style.background = `linear-gradient(to bottom,${st.join(',')})`;
    layer.append(bg);

    const sideOf = n => (X[n] > W / 2 - 1 ? 'left' : 'right');
    // ---- panneaux jaunes, tous les 25 niveaux, du côté libre (positions d'abord : les icônes s'en écartent) ----
    const SG = [];
    // [texte, altitude, x, y du bas, hauteur au-dessus de y, ciel ?]
    for (const n in MOUNT_SIGNS) if (Y[n]) SG.push([MOUNT_SIGNS[n], fmt(Math.round(alt(+n) / 10) * 10), sideOf(n) === 'left' ? 64 : W - 64, Y[n] + 18, 62, false]);
    SG.push(['Sommet', fmt(MOUNT_TOP), 64, Y[SUMMIT] + 18, 62, false]);
    // au-dessus des nuages : la plaque flotte, suspendue à des ballons de baudruche
    if (sb) for (const n in SKY_SIGNS) if (Y[n]) SG.push([...SKY_SIGNS[n], sideOf(n) === 'left' ? 64 : W - 64, Y[n] + 12, 112, true]);
    // 05/12 : une icône des thèmes à la hauteur d'un panneau, du même côté, est décalée au-dessus ou en dessous
    const signHit = (bx, by, hs) => SG.find(([, , sx, sy, sh]) => Math.abs(bx - sx) < 58 + hs && by > sy - sh - hs - 22 && by < sy + 2 + hs + 22);
    const placeBadge = (d, b, dTop, offTop) => {
        const bx = b.left - sr.left + b.width / 2, hs = b.width / 2;
        let by = offTop + dTop;   // centre (top + translate -50 %), sans le flottement, repère du parcours
        for (let k = 0; k < 4; k++) {
            const s = signHit(bx, by, hs); if (!s) break;
            const up = s[3] - s[4] - hs - 24, down = s[3] + 2 + hs + 24;
            by = Math.abs(by - up) <= Math.abs(by - down) ? up : down;
            d.style.setProperty('--y', `${Math.round(by - dTop)}px`);
        }
    };
    const badges = [...document.querySelectorAll('#mapDecor .decor-badge')];
    if (V16) {
        // 15/12 : d'abord toutes les icônes remises à leur place, PUIS toutes mesurées, puis décalées (avant : une remise en page
        // de tout le parcours PAR icône, 480 fois). Même résultat : les icônes sont placées en absolu, indépendantes les unes des autres.
        badges.forEach(d => { if (d.dataset.y0 == null) d.dataset.y0 = d.style.getPropertyValue('--y'); else d.style.setProperty('--y', d.dataset.y0); });
        const meas = badges.map(d => { const b = d.getBoundingClientRect(); return b.width ? [b, d.offsetParent ? d.offsetParent.getBoundingClientRect().top - sr.top : 0, d.offsetTop] : null; });
        badges.forEach((d, i) => { if (meas[i]) placeBadge(d, ...meas[i]); });
    } else badges.forEach(d => {
        if (d.dataset.y0 == null) d.dataset.y0 = d.style.getPropertyValue('--y'); else d.style.setProperty('--y', d.dataset.y0);
        const b = d.getBoundingClientRect(); if (!b.width) return;
        placeBadge(d, b, d.offsetParent ? d.offsetParent.getBoundingClientRect().top - sr.top : 0, d.offsetTop);
    });
    // ---- places à laisser libres : icônes des thèmes (+ panneaux, repères, dessins déjà posés) ----
    // 15/12 (V16) : places libres rangées par tranches de 64 px de hauteur. Avant : chaque essai de dessin était comparé à TOUS
    // les dessins déjà posés et à tous les noms de niveaux (~0,75 s sur téléphone) ; maintenant seulement à ses voisins.
    // Exactement le même résultat (même dessin) : un voisin qui gêne est forcément dans les tranches regardées.
    const GB = 64, hGrid = new Map(), hOdd = [], lGrid = new Map(), lOdd = [];
    let hMax = 0;
    const holes = [];
    holes.push = function (...hs) {
        for (const h of hs) {
            const [hx, hy, hr] = h;
            if (!Number.isFinite(hx) || !Number.isFinite(hy) || !Number.isFinite(hr)) { hOdd.push(h); continue; }
            if (hr > hMax) hMax = hr;
            const k = Math.floor(hy / GB), a = hGrid.get(k);
            if (a) a.push(h); else hGrid.set(k, [h]);
        }
        return Array.prototype.push.apply(this, hs);
    };
    document.querySelectorAll('#mapDecor .decor-badge').forEach(d => {
        const b = d.getBoundingClientRect(); if (!b.width) return;
        holes.push([b.left - sr.left + b.width / 2, b.top - sr.top + b.height / 2 - 7, b.width / 2 + 10]);
    });
    // 05/12 : les dessins évitent aussi les noms de niveaux (texte qui déborde sur les côtés)
    if (V17) mountLabels = new WeakMap();
    const labs = [...document.querySelectorAll('#mapScreen .stop-label')].map(l => { const b = l.getBoundingClientRect(); if (V17) mountLabels.set(l, Math.round(b.width)); return [b.left - sr.left, b.top - sr.top, b.right - sr.left, b.bottom - sr.top]; }).filter(r => r[2] > r[0]);
    labs.forEach(lb => {
        const [l, t, rr, bt] = lb;
        if (![l, t, rr, bt].every(Number.isFinite)) { lOdd.push(lb); return; }
        for (let k = Math.floor(t / GB), k1 = Math.floor(bt / GB); k <= k1; k++) { const a = lGrid.get(k); if (a) a.push(lb); else lGrid.set(k, [lb]); }
    });
    const free = (x, y, rad) => {
        if (!(Math.abs(x - W / 2) > 96 + rad * 0.4 && x > 4 && x < W - 4)) return false;
        const okH = ([hx, hy, hr]) => Math.hypot(x - hx, y - hy) > hr + rad + 6;
        const okL = ([l, t, rr, bt]) => x + rad + 6 < l || x - rad - 6 > rr || y + rad + 6 < t || y - rad - 6 > bt;
        if (!V16 || !Number.isFinite(y) || !Number.isFinite(rad)) return holes.every(okH) && labs.every(okL);
        if (!hOdd.every(okH) || !lOdd.every(okL)) return false;
        const D = hMax + rad + 6;
        for (let k = Math.floor((y - D) / GB), k1 = Math.floor((y + D) / GB); k <= k1; k++) { const a = hGrid.get(k); if (a && !a.every(okH)) return false; }
        for (let k = Math.floor((y - rad - 6) / GB), k1 = Math.floor((y + rad + 6) / GB); k <= k1; k++) { const a = lGrid.get(k); if (a && !a.every(okL)) return false; }
        return true;
    };
    const sign = (txt, sub, x, y, h, sky) => {
        const s = el('div', sky ? 'mount-sign is-sky' : 'mount-sign'); const p = el('div', 'mount-plate');
        const sm = document.createElement('small'); sm.textContent = sub; p.append(document.createTextNode(txt), sm);
        if (sky) s.append(mountBalloons(sv, V), p); else s.append(p, el('i', 'mount-post'));
        s.style.left = x + 'px'; s.style.top = y + 'px'; layer.append(s); holes.push([x, y - h / 2, Math.max(60, h / 2 + 6)]);
    };
    SG.forEach(a => sign(...a));

    // ---- quelques repères à des endroits précis ----
    const riverX = y => W - 26 + Math.sin(y / 70) * 11;
    const yRiverTop = yOfAlt(1950);
    const mark = (n, dy, w, hh, draw, fx) => {
        if (!Y[n]) return;
        const x = fx != null ? fx : (sideOf(n) === 'left' ? 44 : W - 44), y = Y[n] + dy;
        const m = sv('svg', { class: 'mount-svg', width: w, height: hh, viewBox: `${-w / 2} ${-hh} ${w} ${hh}` });
        m.style.left = (x - w / 2) + 'px'; m.style.top = (y - hh) + 'px'; m.style.zIndex = 1;
        draw((...e) => m.append(...e)); layer.append(m); holes.push([x, y - hh / 2, Math.max(w, hh) / 2]);
    };
    mark(62, -50, 70, 30, A => {
        A(sv('rect', { x: -32, y: -17, width: 64, height: 9, rx: 2, fill: V('wood') }), sv('line', { x1: -32, y1: -20, x2: 32, y2: -20, stroke: V('post'), 'stroke-width': 2 }));
        for (let i = -28; i <= 28; i += 8) A(sv('line', { x1: i, y1: -17, x2: i, y2: -8, stroke: V('post'), 'stroke-width': 1 }));
    }, Y[62] ? riverX(Y[62] - 67) + 8 : 0);
    mark(163, -30, 40, 30, A => A(sv('polygon', { points: '-16,0 16,0 0,-24', fill: V('tent') }), sv('polygon', { points: '-4,0 4,0 0,-12', fill: V('trunk') }), sv('line', { x1: 0, y1: -24, x2: 0, y2: -28, stroke: V('post'), 'stroke-width': 2 })));
    mark(250, -40, 46, 40, A => A(sv('rect', { x: -16, y: -18, width: 32, height: 18, rx: 2, fill: V('stone2') }), sv('polygon', { points: '-20,-17 20,-17 0,-32', fill: V('roof') }),
        sv('rect', { x: 8, y: -34, width: 5, height: 10, fill: V('stone2') }), sv('rect', { x: -4, y: -11, width: 8, height: 11, rx: 1, fill: V('wood') }), sv('rect', { x: -13, y: -13, width: 6, height: 5, fill: V('ice') }), ...(mountWinter ? [sv('polygon', { points: '-15,-20 15,-20 0,-32.5', fill: V('snow') })] : [])),
        sideOf(250) === 'left' ? 86 : W - 86);
    const chamois = A => A(sv('path', { d: 'M-16 0Q-14 -10 -4 -12Q6 -14 14 -8Q17 -3 16 0Z', fill: V('stone2') }), sv('ellipse', { cx: 0, cy: -19, rx: 8, ry: 4.5, fill: V('chamois') }),
        sv('rect', { x: -6, y: -16, width: 2, height: 5, fill: V('chamois') }), sv('rect', { x: 4, y: -16, width: 2, height: 5, fill: V('chamois') }), sv('circle', { cx: 8, cy: -24, r: 3.2, fill: V('chamois') }),
        sv('path', { d: 'M8 -27q1 -5 -2 -6M10 -27q2 -5 -1 -6', stroke: V('spot'), 'stroke-width': 1.3, fill: 'none' }));
    mark(212, -70, 40, 40, chamois); mark(283, -60, 40, 40, chamois);

    // ---- la grande montagne du sommet, avec le drapeau K ----
    {
        const px = W / 2, yt = Y[SUMMIT] - 150, yb = Y[SUMMIT] + 620;
        const s = sv('svg', { class: 'mount-svg', width: W, height: yb - yt + 70, viewBox: `0 ${yt - 70} ${W} ${yb - yt + 70}` });
        s.style.top = (yt - 70) + 'px';
        const g = sv('g', { opacity: 0.75 }); s.append(g);
        s.dataset.sommet = '1';
        g.append(sv('path', { d: `M${-60} ${yb}C${px - 120} ${yb - 140} ${px - 60} ${yt + 90} ${px} ${yt}C${px + 60} ${yt + 90} ${px + 120} ${yb - 140} ${W + 60} ${yb}Z`, fill: V('stone') }),
            sv('path', { d: `M${px} ${yt}C${px + 60} ${yt + 90} ${px + 120} ${yb - 140} ${W + 60} ${yb}L${px + 70} ${yb}C${px + 60} ${yb - 200} ${px + 30} ${yt + 120} ${px} ${yt}Z`, fill: V('stone2') }),
            sv('path', { d: `M${px - 46} ${yt + 92}C${px - 26} ${yt + 40} ${px - 10} ${yt + 10} ${px} ${yt}C${px + 10} ${yt + 10} ${px + 28} ${yt + 40} ${px + 48} ${yt + 90}Q${px + 30} ${yt + 82} ${px + 20} ${yt + 104}Q${px + 6} ${yt + 84} ${px - 8} ${yt + 110}Q${px - 26} ${yt + 86} ${px - 46} ${yt + 92}Z`, fill: V('snow') }));
        s.append(sv('rect', { x: px - 1.5, y: yt - 60, width: 3, height: 60, fill: V('post') }), sv('path', { d: `M${px + 1.5} ${yt - 59}L${px + 32} ${yt - 49}L${px + 1.5} ${yt - 39}Z`, fill: 'var(--blue)' }));
        const k = sv('text', { x: px + 10, y: yt - 45, 'font-size': 11, 'font-weight': 900, fill: '#fff', 'font-family': 'Nunito,sans-serif' }); k.textContent = 'K'; s.append(k);
        layer.append(s);
    }

    // ---- le sol : bandes continues + dessins, par morceaux de 2 400 px ----
    const BST = [[400, 'val'], [900, 'val'], [1200, 'for'], [1500, 'for'], [1800, 'alp'], [2100, 'alp'], [2400, 'pel'], [2600, 'pel'], [2850, 'roc'], [2950, 'roc'], [3150, 'nei']];
    const edge = (lf, w0, w1, k, y) => { const t = (Math.sin(y / 95 + k) + 0.5 * Math.sin(y / 41 + k * 2.3) + 1.5) / 3; const w = w0 + (w1 - w0) * t; return lf ? w : W - w; };
    const CH = 2400;
    const KINDS = mountKinds(sv, V, r);
    for (let top = Math.floor(yG / CH) * CH; top < H; top += CH) {
        const y0 = Math.max(top, yG), h = Math.min(top + CH, H) - y0; if (h <= 0) continue;
        const svg = sv('svg', { class: 'mount-svg', width: W, height: h, viewBox: `0 ${y0} ${W} ${h}` }); svg.style.top = y0 + 'px';
        const defs = sv('defs', {}); svg.append(defs);
        ['b', 'f'].forEach(p => {
            const gr = sv('linearGradient', { id: `mt${p}${top}`, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: 0, y2: H });
            const stops = [...BST].reverse().map(([a, c]) => [yOfAlt(a), c]); stops.unshift([yG - 60, 'nei']);
            stops.forEach(([y, c]) => gr.append(sv('stop', { offset: Math.max(0, Math.min(1, y / H)).toFixed(5), style: `stop-color:var(--mt-${p}-${c})` })));
            defs.append(gr);
        });
        const back = sv('g', {}), front = sv('g', {}); svg.append(back, front);
        layer.prepend(svg);
        const band = (lf, p, w0, w1, k) => {
            let d = `M ${lf ? -10 : W + 10} ${y0 - 40}`;
            for (let y = y0 - 40; y <= y0 + h + 40; y += 17) d += ` L ${edge(lf, w0, w1, k, y).toFixed(1)} ${y}`;
            back.append(sv('path', { d: d + ` L ${lf ? -10 : W + 10} ${y0 + h + 40} Z`, fill: `url(#mt${p}${top})` }));
        };
        band(true, 'b', 42, 84, 0.4); band(true, 'f', 22, 56, 1.7); band(false, 'b', 40, 82, 2.9); band(false, 'f', 20, 52, 4.1);
        // rivière (du bas jusqu'au lac de sa source, vers 1 950 m), cascade au niveau 100
        if (y0 + h > yRiverTop) {
            const a = Math.max(y0 - 10, yRiverTop), b = y0 + h + 10;
            if (b > a) { let d = ''; for (let y = a; y <= b; y += 14) d += (d ? ' L ' : 'M ') + riverX(y).toFixed(1) + ' ' + y; back.append(sv('path', { d, stroke: V('water'), 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' })); }
            if (yRiverTop >= y0 && yRiverTop < y0 + h) { back.append(sv('ellipse', { cx: W - 40, cy: yRiverTop, rx: 34, ry: 12, fill: V('water') })); holes.push([W - 40, yRiverTop, 30]); }
            const yc = Y[100] - 80;
            if (Y[100] && yc >= y0 && yc < y0 + h) {
                const x = riverX(yc);
                back.append(sv('rect', { x: x - 6, y: yc - 46, width: 12, height: 46, rx: 4, fill: V('water') }), sv('rect', { x: x - 2, y: yc - 44, width: 3, height: 40, rx: 1.5, fill: '#fff', opacity: 0.7 }));
                [[-10, -46], [9, -44], [-9, 0], [10, 2]].forEach(([dx, dy]) => back.append(sv('ellipse', { cx: x + dx, cy: yc + dy, rx: 7, ry: 4, fill: V('stone2') })));
                holes.push([x, yc - 20, 26]);
            }
        }
        // dessins choisis selon l'altitude (mélangés aux frontières)
        const want = Math.round(h / 1000 * 30); let p = 0, tries = 0;
        while (p < want && tries++ < want * 40) {
            const x = r() < 0.5 ? 6 + r() * M : W - 6 - r() * M, yy = y0 + 8 + r() * (h - 16);
            const a = altOfY(yy); if (a == null) continue;
            const ws = KINDS.map(k => k[1](a)), sum = ws.reduce((s, w) => s + w, 0); if (!sum) continue;
            let q = r() * sum, i = 0; while (q > ws[i]) { q -= ws[i]; i++; }
            const K = KINDS[i], rad = K[0] * 1.25;
            if (K[3] && (K.n || 0) >= K[3]) continue;   // 4e élément = nombre maximum
            if (yy > yRiverTop && Math.abs(x - riverX(yy)) < 14) continue;
            if (!free(x, yy, rad)) continue;
            const g = sv('g', { transform: `translate(${x} ${yy}) scale(1.25) translate(${-x} ${-yy})` });
            K[2]((...e) => g.append(...e), x, yy, a); front.append(g); holes.push([x, yy, rad * 0.8]); mountPlaced.push([x, yy, rad, [g]]); K.n = (K.n || 0) + 1; p++;
        }
        // le village, tout en bas
        if (y0 + h >= H - 1 && Y[1]) {
            const A = (...e) => front.append(...e), yv = Y[1] + 90;
            mountHouse(A, sv, V, W - 70, yv + 20, 1, false, true); mountHouse(A, sv, V, W - 40, yv + 34, 0.9); mountHouse(A, sv, V, 40, yv + 30, 0.85); mountHouse(A, sv, V, 72, yv, 0.8);
            if (mountWinter) { mountXmasTree(A, sv, V, W - 104, yv + 46); mountSnowman(A, sv, V, 104, yv + 40); }
        }
    }

    // ---- le ciel : plus de sol, des choses qui volent ----
    if (sb && Y[MAX_LEVEL]) {
        const ybot = seaTop, ytop = Y[MAX_LEVEL];
        const s = sv('svg', { class: 'mount-svg', width: W, height: ybot, viewBox: `0 0 ${W} ${ybot}` }); s.style.top = '0px';
        const A = (...e) => s.append(...e);
        const SKY = mountSkyKinds(sv, V, r);
        const want = Math.round((ybot - ytop) / 1000 * 14); let p = 0, t = 0;
        while (p < want && t++ < want * 40) {
            const lf = r() < 0.5, x = lf ? 14 + r() * (M - 12) : W - 14 - r() * (M - 12), y = ytop - 60 + r() * (ybot - ytop + 20), f = (ybot - y) / (ybot - ytop);
            const ws = SKY.map(k => k[1](f)), sum = ws.reduce((a, b) => a + b, 0); let q = r() * sum, i = 0; while (q > ws[i]) { q -= ws[i]; i++; }
            const K = SKY[i]; if (K[3] && (K.n || 0) >= K[3]) continue;   // 4e élément = nombre maximum (fusées)
            if (!free(x, y, K[0])) continue;
            const els = []; K[2]((...e) => { els.push(...e); A(...e); }, x, y, lf); holes.push([x, y, K[0]]); mountPlaced.push([x, y, K[0], els]); K.n = (K.n || 0) + 1; p++;
        }
        layer.prepend(s);
    }
    if (V16) live.replaceChildren(...layer.childNodes);   // 15/12 : le nouveau dessin remplace l'ancien d'un coup
}

/* 28/12 (1.7) : la montagne reste d'un retour à l'autre. Un texte de niveau a changé de largeur (« 7 questions + 4 révisions ») ?
   On enlève seulement les dessins qu'il touche ; tout est redessiné au prochain lancement du jeu. */
const mountPlaced = [];        // [x, y, rayon, éléments] de chaque dessin posé
let mountLabels = new WeakMap();   // texte de niveau -> sa largeur au moment du dessin
function mountTidy(sr, zones = []) {   // zones étirées [ancien haut, ancien bas, haut, bas] : tous leurs textes sont revérifiés
    const grown = [];
    document.querySelectorAll('#mapScreen .stop-label').forEach(l => {
        const b = l.getBoundingClientRect(), w = Math.round(b.width);
        if (!w || (mountLabels.get(l) === w && !zones.some(z => b.bottom - sr.top > z[2] && b.top - sr.top < z[3]))) return;
        mountLabels.set(l, w);
        grown.push([b.left - sr.left, b.top - sr.top, b.right - sr.left, b.bottom - sr.top]);
    });
    if (!grown.length) return;
    for (let i = mountPlaced.length - 1; i >= 0; i--) {
        const [x, y, rad, els] = mountPlaced[i];
        if (!grown.some(([l, t, r, bt]) => !(x + rad + 6 < l || x - rad - 6 > r || y + rad + 6 < t || y - rad - 6 > bt))) continue;
        els.forEach(e => e.remove());
        mountPlaced.splice(i, 1);
    }
}

/* 29/12 (1.7) : des niveaux ont glissé de quelques pixels (« 1 à revoir » apparu ou parti sous un niveau, ce qui arrive à chaque niveau fini avec
   une faute) : la montagne SUIT, au lieu d'être redessinée (~0,25 s sur téléphone). Chaque morceau est déplacé ; celui où est le changement est
   étiré de 1 ou 2 % ; panneaux et repères : seulement déplacés. Rend false si le changement est trop grand (largeur de l'écran, saison, plus de
   400 px, morceau étiré de plus de 6 %) : tout est alors redessiné, comme avant. */
let mountAt = null;   // place des niveaux au dernier dessin (ou au dernier glissement)
function mountWarp(layer, from, to, sr) {
    if (!from || from.W !== to.W || from.winter !== to.winter || from.y.length !== to.y.length || to.y.length < 2) return false;
    const n = to.y.length, a = from.y, b = to.y;   // y décroissants : niveau 1 tout en bas
    if (a.some((y, i) => Math.abs(b[i] - y) > 400)) return false;
    // où se retrouve un point du dessin : entre deux niveaux, en proportion ; au-delà, comme le niveau le plus proche
    const f = y => {
        if (y >= a[0]) return y + b[0] - a[0];
        if (y <= a[n - 1]) return y + b[n - 1] - a[n - 1];
        let lo = 0, hi = n - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] > y) lo = m; else hi = m; }
        return b[lo] + (b[hi] - b[lo]) * (a[lo] - y) / (a[lo] - a[hi]);
    };
    const moves = [], zones = [];
    for (const e of layer.children) {
        if (e.classList.contains('mount-bg')) continue;
        const top = parseFloat(e.style.top) || 0, h = e.localName === 'svg' ? Number(e.getAttribute('height')) : 0;
        if (h < 200) { moves.push([e, f(top + h) - h, h]); continue; }   // panneau ou petit repère : il suit le point où il est posé
        const t = f(top), h1 = f(top + h) - t, h0 = Number(e.getAttribute('viewBox').split(' ')[3]);
        if (h1 < h0 * 0.94 || h1 > h0 * 1.06) return false;
        moves.push([e, t, h1]);
        if (!e.dataset.sommet) zones.push([top, top + h, t, t + h1]);
    }
    for (const [e, top, h] of moves) {
        const t = `${Math.round(top * 100) / 100}px`;
        if (e.style.top !== t) e.style.top = t;
        if (h && Math.abs(Number(e.getAttribute('height')) - h) > 0.01) { e.setAttribute('height', h.toFixed(2)); e.setAttribute('preserveAspectRatio', 'none'); }
    }
    layer.style.height = `${to.H}px`;
    // les icônes décalées à la main (à côté d'un panneau) suivent aussi ; les autres sont placées en % de la page
    document.querySelectorAll('#mapDecor .decor-badge').forEach(d => {
        const y = d.style.getPropertyValue('--y');
        if (!y.endsWith('px')) return;
        const y1 = `${Math.round(f(parseFloat(y)))}px`;
        if (y1 !== y) d.style.setProperty('--y', y1);
    });
    for (const p of mountPlaced) {   // où sont maintenant les dessins (pour mountTidy)
        const z = zones.find(q => p[1] >= q[0] && p[1] <= q[1]);
        if (z) p[1] = z[2] + (p[1] - z[0]) * (z[3] - z[2]) / (z[1] - z[0]);
    }
    mountTidy(sr, zones.filter(z => Math.abs((z[3] - z[2]) - (z[1] - z[0])) > 0.5));
    return true;
}

function mountHouse(A, sv, V, x, y, s, wood, church) {
    if (church) {
        A(sv('rect', { x: x - 9, y: y - 16, width: 18, height: 16, fill: V('wall') }), sv('rect', { x: x - 4, y: y - 34, width: 8, height: 20, fill: V('wall') }),
            sv('polygon', { points: `${x - 6},${y - 33} ${x + 6},${y - 33} ${x},${y - 46}`, fill: V('roof') }), sv('polygon', { points: `${x - 11},${y - 15} ${x + 11},${y - 15} ${x},${y - 24}`, fill: V('roof') }));
        if (mountWinter) A(sv('polygon', { points: `${x - 8},${y - 17} ${x + 8},${y - 17} ${x},${y - 24.5}`, fill: V('snow') }), sv('polygon', { points: `${x - 4},${y - 37} ${x + 4},${y - 37} ${x},${y - 46.5}`, fill: V('snow') }));
        return;
    }
    A(sv('rect', { x: x - 10 * s, y: y - 14 * s, width: 20 * s, height: 14 * s, rx: 2 * s, fill: V(wood ? 'wood' : 'wall') }), sv('polygon', { points: `${x - 13 * s},${y - 13 * s} ${x + 13 * s},${y - 13 * s} ${x},${y - 25 * s}`, fill: V('roof') }),
        sv('rect', { x: x - 3 * s, y: y - 8 * s, width: 6 * s, height: 8 * s, rx: 1, fill: V(wood ? 'trunk' : 'roof') }));
    if (mountWinter) A(sv('polygon', { points: `${x - 10.5 * s},${y - 15.5 * s} ${x + 10.5 * s},${y - 15.5 * s} ${x},${y - 25.6 * s}`, fill: V('snow') }));   // toit enneigé
}
/** Décembre : bonhomme de neige (écharpe rouge, nez carotte). */
function mountSnowman(A, sv, V, x, y) {
    A(sv('circle', { cx: x, cy: y - 7, r: 7, fill: V('snow'), stroke: V('snow2'), 'stroke-width': 1 }), sv('circle', { cx: x, cy: y - 17.5, r: 5, fill: V('snow'), stroke: V('snow2'), 'stroke-width': 1 }),
        sv('rect', { x: x - 5, y: y - 13.5, width: 10, height: 2.6, rx: 1.2, fill: V('balloon1') }), sv('rect', { x: x + 1, y: y - 13, width: 2.6, height: 6, rx: 1, fill: V('balloon1') }),
        sv('polygon', { points: `${x + 1},${y - 18} ${x + 1},${y - 16} ${x + 6},${y - 17}`, fill: V('tent') }),
        sv('circle', { cx: x - 1.8, cy: y - 19.2, r: 0.9, fill: V('spot') }), sv('circle', { cx: x + 1.6, cy: y - 19.4, r: 0.9, fill: V('spot') }),
        sv('rect', { x: x - 4, y: y - 23.5, width: 8, height: 2, rx: 0.8, fill: V('spot') }), sv('rect', { x: x - 2.6, y: y - 28.5, width: 5.2, height: 5.5, rx: 0.8, fill: V('spot') }));
}
/** Décembre : le sapin de Noël du village (boules et étoile). */
function mountXmasTree(A, sv, V, x, y) {
    A(sv('rect', { x: x - 2.5, y: y - 6, width: 5, height: 8, fill: V('trunk') }));
    [[0, 15], [1, 12], [2, 9]].forEach(([i, w]) => { const t = y - (10 + i * 10); A(sv('polygon', { points: `${x - w},${t + 12} ${x + w},${t + 12} ${x},${t - 5}`, fill: V(i % 2 ? 'pine2' : 'pine') })); });
    [[-7, -6, 'balloon1'], [6, -10, 'balloon2'], [-3, -17, 'balloon3'], [5, -22, 'balloon1'], [-5, -27, 'balloon2'], [2, -32, 'balloon3']].forEach(([dx, dy, c]) => A(sv('circle', { cx: x + dx, cy: y + dy, r: 1.9, fill: V(c) })));
    A(sv('polygon', { points: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 2.2 : 5; return `${(x + Math.cos(a) * rr).toFixed(1)},${(y - 41 + Math.sin(a) * rr).toFixed(1)}`; }).join(' '), fill: V('balloon2') }));
}

/** Dessins du sol : [rayon, poids selon l'altitude, dessin]. */
function mountKinds(sv, V, r) {
    const trap = (a, p0, p1, p2, p3) => a <= p0 || a >= p3 ? 0 : a < p1 ? (a - p0) / (p1 - p0) : a <= p2 ? 1 : (p3 - a) / (p3 - p2);
    const W0 = mountWinter ? 0 : 1;   // décembre : ni fleurs, ni vaches (à l'étable), ni marmottes (elles hibernent)
    const tree = (A, x, y, s) => {
        A(sv('rect', { x: x - 2 * s, y: y - 6 * s, width: 4 * s, height: 10 * s, rx: s, fill: V('trunk') }), sv('circle', { cx: x, cy: y - 13 * s, r: 9 * s, fill: V(r() < 0.5 ? 'leaf' : 'leaf2') }));
        if (mountWinter) A(sv('path', { d: `M${x - 8.6 * s} ${y - 15 * s}A${9 * s} ${9 * s} 0 0 1 ${x + 8.6 * s} ${y - 15 * s}Q${x} ${y - 11 * s} ${x - 8.6 * s} ${y - 15 * s}Z`, fill: V('snow') }));   // neige sur le houppier
    };
    const pine = (A, x, y, s) => {
        A(sv('rect', { x: x - 1.6 * s, y: y - 4 * s, width: 3.2 * s, height: 7 * s, fill: V('trunk') }));
        for (let i = 0; i < 3; i++) {
            const w = (11 - i * 3) * s, t = y - (8 + i * 8) * s;
            A(sv('polygon', { points: `${x - w},${t + 10 * s} ${x + w},${t + 10 * s} ${x},${t - 4 * s}`, fill: V(i % 2 ? 'pine2' : 'pine') }));
            if (mountWinter) A(sv('polygon', { points: `${x - w * 0.5},${t + 3 * s} ${x + w * 0.5},${t + 3 * s} ${x},${t - 4.2 * s}`, fill: V('snow') }));   // neige sur les branches
        }
    };
    const rock = (A, x, y, s, cap) => {
        A(sv('path', { d: `M${x - 15 * s} ${y}Q${x - 13 * s} ${y - 10 * s} ${x - 5 * s} ${y - 14 * s}Q${x + 4 * s} ${y - 18 * s} ${x + 11 * s} ${y - 9 * s}Q${x + 16 * s} ${y - 4 * s} ${x + 16 * s} ${y}Z`, fill: V('stone2') }),
            sv('path', { d: `M${x - 15 * s} ${y}Q${x - 13 * s} ${y - 10 * s} ${x - 5 * s} ${y - 14 * s}Q${x - 1 * s} ${y - 15 * s} ${x + 1 * s} ${y - 12 * s}Q${x - 3 * s} ${y - 6 * s} ${x - 2 * s} ${y}Z`, fill: V('stone') }));
        if (cap) A(sv('path', { d: `M${x - 7 * s} ${y - 13 * s}Q${x + 2 * s} ${y - 19 * s} ${x + 10 * s} ${y - 10 * s}Q${x + 3 * s} ${y - 12 * s} ${x - 7 * s} ${y - 13 * s}Z`, fill: V('snow') }));
    };
    const cow = (A, x, y) => A(sv('ellipse', { cx: x, cy: y - 7, rx: 9, ry: 5.5, fill: V('cow') }), sv('circle', { cx: x + 9, cy: y - 10, r: 3.6, fill: V('cow') }), sv('circle', { cx: x - 3, cy: y - 8, r: 2.4, fill: V('spot') }),
        sv('rect', { x: x - 7, y: y - 3, width: 2, height: 4, fill: V('spot') }), sv('rect', { x: x + 4, y: y - 3, width: 2, height: 4, fill: V('spot') }));
    const marmot = (A, x, y) => A(sv('ellipse', { cx: x, cy: y - 7, rx: 4.5, ry: 7, fill: V('marmot') }), sv('circle', { cx: x, cy: y - 15, r: 3.4, fill: V('marmot') }));
    const edel = (A, x, y) => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, cx = x + Math.cos(a) * 3.2, cy = y + Math.sin(a) * 3.2; A(sv('ellipse', { cx, cy, rx: 3, ry: 1.6, transform: `rotate(${a * 57.3} ${cx} ${cy})`, fill: V('snow') })); } A(sv('circle', { cx: x, cy: y, r: 1.6, fill: V('fl2') })); };
    const cairn = (A, x, y) => [[0, 0, 7, 3.4], [0, -6, 5.6, 3], [1, -11, 4.2, 2.6], [0, -15.5, 2.8, 2]].forEach(([dx, dy, rx, ry], i) => A(sv('ellipse', { cx: x + dx, cy: y + dy, rx, ry, fill: V(i % 2 ? 'stone' : 'stone2') })));
    const scree = (A, x, y) => { for (let i = 0; i < 6; i++) A(sv('circle', { cx: x + (r() - 0.5) * 24, cy: y + (r() - 0.5) * 12, r: 1.5 + r() * 2.2, fill: V(r() < 0.5 ? 'stone2' : 'stone') })); };
    return [
        [15, a => trap(a, 0, 300, 1050, 1450) * 1.1, (A, x, y) => tree(A, x, y, 0.9 + r() * 0.3)],
        [14, a => trap(a, 0, 300, 650, 850) * 0.35, (A, x, y) => mountHouse(A, sv, V, x, y, 0.8)],
        [15, a => trap(a, 850, 1150, 1950, 2250) * 1.2, (A, x, y) => pine(A, x, y, 0.85 + r() * 0.3)],
        [14, a => trap(a, 1550, 1700, 2050, 2200) * 0.35, (A, x, y) => mountHouse(A, sv, V, x, y, 0.85, true)],
        [12, a => trap(a, 1550, 1700, 2150, 2300) * 0.6 * W0, cow],
        [3, a => trap(a, 0, 200, 2300, 2600) * 1.3 * W0, (A, x, y, a) => A(sv('circle', { cx: x, cy: y, r: 2.6, fill: V(a < 1500 ? (r() < 0.5 ? 'fl1' : 'fl2') : (r() < 0.6 ? 'fl3' : 'fl2')) }))],
        [15, a => trap(a, 1500, 2200, 2850, 3050) * 0.8, (A, x, y, a) => rock(A, x, y, 0.75 + r() * 0.35, a > 2650 || mountWinter)],
        [8, a => trap(a, 2050, 2250, 2600, 2800) * 0.45 * W0, marmot],
        [5, a => trap(a, 2150, 2350, 2700, 2900) * 0.7 * W0, edel],
        [13, a => trap(a, 300, 500, 2000, 2300) * 0.3 * (1 - W0), (A, x, y) => mountSnowman(A, sv, V, x, y), 6],
        [8, a => trap(a, 2350, 2550, 3100, 3300) * 0.3, cairn],
        [13, a => trap(a, 2500, 2750, 3150, 3400) * 1.1, scree],
        [18, a => trap(a, 2650, 2950, 3400, 3500) * 0.9, (A, x, y) => A(sv('ellipse', { cx: x, cy: y, rx: 16 + r() * 8, ry: 5 + r() * 2, fill: V('snow') }))],
        [15, a => trap(a, 2950, 3100, 3400, 3500) * 0.8, (A, x, y) => A(sv('path', { d: `M${x - 14} ${y}q7 -3 14 0t14 0`, stroke: V('ice'), 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }))]
    ];
}

/** Les 3 ballons de baudruche qui tiennent un panneau du ciel (la plaque est en dessous, au milieu). */
function mountBalloons(sv, V) {
    const s = sv('svg', { class: 'mount-bal', width: 80, height: 66, viewBox: '0 0 80 66' });
    [[20, 24, 'balloon1', 31], [60, 26, 'balloon3', 49], [40, 15, 'fl1', 40]].forEach(([cx, cy, c, to]) => {
        s.append(sv('path', { d: `M${cx} ${cy + 15}Q${(cx + to) / 2 + (cx < 40 ? -4 : cx > 40 ? 4 : 3)} ${(cy + 66) / 2 + 6} ${to} 66`, stroke: V('post'), 'stroke-width': 1.2, fill: 'none' }),
            sv('ellipse', { cx, cy, rx: 11, ry: 13.5, fill: V(c) }),
            sv('polygon', { points: `${cx - 3},${cy + 15.5} ${cx + 3},${cy + 15.5} ${cx},${cy + 12}`, fill: V(c) }),
            sv('ellipse', { cx: cx - 4, cy: cy - 5, rx: 3, ry: 4.5, fill: '#fff', opacity: 0.55, transform: `rotate(25 ${cx - 4} ${cy - 5})` }));
    });
    return s;
}

/** Ce qui vole au-dessus des nuages : [rayon, poids selon la hauteur, dessin].
    Hauteur f : 0 = nuages (≈ 4 000 m), 0,24 ≈ 10 km (niveau 325), 0,5 ≈ 20 km (350), 0,75 ≈ 35 km (375), 1 = 100 km (400). */
function mountSkyKinds(sv, V, r) {
    const trap = (a, p0, p1, p2, p3) => a <= p0 || a >= p3 ? 0 : a < p1 ? (a - p0) / (p1 - p0) : a <= p2 ? 1 : (p3 - a) / (p3 - p2);
    const puff = (A, x, y) => { const k = 0.55 + r() * 0.8; [[0, 0, 16], [15, -5, 12], [-14, -2, 11]].forEach(([dx, dy, rr]) => A(sv('circle', { cx: x + dx * k, cy: y + dy * k, r: rr * k, fill: V('cloud'), opacity: 0.9 }))); };
    const bird = (A, x, y) => A(sv('path', { d: `M${x - 8} ${y}q4 -5 8 0q4 -5 8 0`, stroke: V('bird'), 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }));
    const kite = (A, x, y) => A(sv('polygon', { points: `${x},${y - 12} ${x + 8},${y} ${x},${y + 12} ${x - 8},${y}`, fill: V('balloon1') }), sv('path', { d: `M${x} ${y + 12}q6 10 -2 18q-6 8 2 16`, stroke: V('bird'), 'stroke-width': 1.2, fill: 'none' }));
    const balloon = (A, x, y) => {
        const c = ['balloon1', 'balloon2', 'balloon3'][Math.floor(r() * 3)];
        A(sv('ellipse', { cx: x, cy: y - 14, rx: 12, ry: 14, fill: V(c) }), sv('path', { d: `M${x - 5} ${y - 14}q5 -14 10 0`, stroke: '#fff', opacity: 0.5, 'stroke-width': 2, fill: 'none' }),
            sv('line', { x1: x - 6, y1: y - 2, x2: x - 3, y2: y + 6, stroke: V('trunk'), 'stroke-width': 1 }), sv('line', { x1: x + 6, y1: y - 2, x2: x + 3, y2: y + 6, stroke: V('trunk'), 'stroke-width': 1 }),
            sv('rect', { x: x - 4, y: y + 6, width: 8, height: 6, rx: 1.5, fill: V('wood') }));
    };
    const ship = (A, x, y) => A(sv('ellipse', { cx: x, cy: y, rx: 22, ry: 8, fill: V('balloon3') }), sv('path', { d: `M${x - 14} ${y - 3}h28`, stroke: '#fff', opacity: 0.45, 'stroke-width': 2 }),
        sv('polygon', { points: `${x + 18},${y} ${x + 27},${y - 7} ${x + 27},${y + 7}`, fill: V('balloon3') }), sv('rect', { x: x - 6, y: y + 7, width: 12, height: 4, rx: 2, fill: V('stone2') }));
    const glider = (A, x, y) => A(sv('path', { d: `M${x - 18} ${y}L${x + 18} ${y}L${x + 2} ${y - 2}Z`, fill: V('plane') }), sv('path', { d: `M${x - 4} ${y - 1}L${x + 12} ${y - 1}L${x + 14} ${y - 6}Z`, fill: V('plane') }),
        sv('rect', { x: x - 14, y: y - 1, width: 30, height: 3, rx: 1.5, fill: V('stone2') }));
    const plane = (A, x, y, lf) => {
        const d = lf ? 1 : -1;
        A(sv('line', { x1: x - d * 14, y1: y, x2: x - d * 60, y2: y + 10, stroke: V('cloud'), 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.9 }), sv('rect', { x: x - 14, y: y - 3, width: 28, height: 6, rx: 3, fill: V('plane') }),
            sv('polygon', { points: `${x - 2},${y} ${x + 4},${y} ${x - 4 * d},${y + 9}`, fill: V('stone2') }), sv('polygon', { points: `${x - 2},${y} ${x + 4},${y} ${x - 4 * d},${y - 9}`, fill: V('stone2') }),
            sv('polygon', { points: `${x - 12 * d},${y - 2} ${x - 14 * d},${y - 8} ${x - 9 * d},${y - 2}`, fill: V('stone2') }));
    };
    // ballon-sonde : grand ballon blanc, ficelle, petite boîte de mesures
    const sonde = (A, x, y) => A(sv('circle', { cx: x, cy: y - 14, r: 10, fill: V('snow') }), sv('path', { d: `M${x - 4} ${y - 18}q4 -6 8 0`, stroke: '#fff', opacity: 0.7, 'stroke-width': 2, fill: 'none' }),
        sv('line', { x1: x, y1: y - 4, x2: x, y2: y + 10, stroke: V('bird'), 'stroke-width': 1 }), sv('rect', { x: x - 3.5, y: y + 10, width: 7, height: 6, rx: 1, fill: V('tent') }));
    // fusée qui monte vers l'espace, avec sa traînée
    const rocket = (A, x, y) => A(sv('path', { d: `M${x} ${y + 14}q-5 12 2 22q5 9 -1 18`, stroke: V('cloud'), 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: 0.9 }),
        sv('polygon', { points: `${x - 3},${y + 10} ${x + 3},${y + 10} ${x},${y + 19}`, fill: V('balloon2') }),
        sv('polygon', { points: `${x - 5},${y + 2} ${x - 9},${y + 11} ${x - 4},${y + 9}`, fill: V('balloon1') }), sv('polygon', { points: `${x + 5},${y + 2} ${x + 9},${y + 11} ${x + 4},${y + 9}`, fill: V('balloon1') }),
        sv('rect', { x: x - 5, y: y - 8, width: 10, height: 19, rx: 4, fill: V('plane') }), sv('path', { d: `M${x - 5} ${y - 6}Q${x} ${y - 20} ${x + 5} ${y - 6}Z`, fill: V('balloon1') }),
        sv('circle', { cx: x, cy: y - 1, r: 2.4, fill: V('balloon3') }));
    return [
        [28, f => trap(f, 0, 0.04, 0.2, 0.3) * 0.3, ship],
        [12, f => trap(f, 0, 0.01, 0.15, 0.26), bird],
        [16, f => trap(f, 0, 0.01, 0.08, 0.15), kite],
        [20, f => trap(f, 0, 0.03, 0.22, 0.38) * 1.3, balloon],
        [20, f => trap(f, 0.02, 0.08, 0.22, 0.35) * 0.8, glider],
        [30, f => trap(f, 0.1, 0.18, 0.4, 0.52), plane],
        [20, f => trap(f, 0.42, 0.55, 0.8, 0.9) * 0.55, sonde],
        [22, f => trap(f, 0.84, 0.9, 1.1, 1.2) * 0.35, rocket, 2],
        [22, f => 0.9 - 0.65 * Math.min(1, Math.max(0, (f - 0.45) / 0.4)), puff]
    ];
}
