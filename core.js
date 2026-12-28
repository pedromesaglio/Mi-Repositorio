// ---------------------------------------------------------------------------
// The AI core: one object that follows the scroll. Five cut-out layers (from a
// render of the exploded device) plus the assembled render. Every frame eases
// the current pose towards the pose dictated by the scroll position.
// ---------------------------------------------------------------------------

const FX_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FX_FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Geometry in source pixels (the layer images are 800 wide).
const CORE_W = 800;
const LAYERS = [
    { h: 294, open: 0,    shut: 0 },
    { h: 265, open: 448,  shut: 150 },
    { h: 424, open: 862,  shut: 345 },
    { h: 336, open: 1415, shut: 655 },
    { h: 432, open: 1873, shut: 835 }
];
const OPEN_H = 2305;
const SHUT_H = 1267;

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (k) => k * k * (3 - 2 * k);
// The first stretch of the explosion is a light scan that swaps the assembled
// render for the layers; only then do the layers travel, outer ones first.
const SCAN = 0.14;
const DELAY = [0, 0.16, 0, 0.16, 0];

let coreEls = null;
let corePose = null;
let coreRaf = 0;
let coreKeys = [];
let pointer = { x: 0, y: 0 };

// A pose: centre (x, y) as viewport fractions, width in px, explosion e (0..1),
// focus (layer index the camera follows), lit (highlight strength), alpha, rim.
function coreScenes() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const narrow = vw < 900;
    const top = (el) => el.getBoundingClientRect().top + window.pageYOffset;
    const hero = document.getElementById('top');
    const stack = document.getElementById('stack');
    const projects = document.getElementById('projects');
    const contact = document.getElementById('contact');
    const about = document.getElementById('about');
    if (!stack || !contact) return [];

    const assembly = document.getElementById('assembly');
    const rebuild = document.getElementById('rebuild');
    const fit = (k) => (vh * k) / (OPEN_H / CORE_W);
    const fitOpen = fit(narrow ? 0.46 : 0.84);
    const big = narrow ? Math.min(vw * 0.66, vh * 0.36) : Math.min(vw * 0.36, vh * 0.47);
    const zoom = narrow ? Math.min(vw * 0.62, vh * 0.34) : Math.min(vw * 0.34, vh * 0.64);
    const base = { x: 0.5, y: 0.5, w: 300, e: 0, focus: 2, follow: 0, lit: 0, alpha: 1, rim: 0, labels: 0, flat: 0 };
    const k = (at, pose) => ({ at, pose: { ...base, ...pose } });

    // On the desk, the core stands in the middle of the drawn network.
    const heroPose = narrow
        ? { x: 0.5, y: vh < 700 ? 0.47 : 0.43, w: Math.min(vw * 0.58, vh * (vh < 700 ? 0.26 : 0.28)), flat: 1 }
        : { x: 0.5, y: 0.54, w: Math.min(vw * 0.2, vh * 0.27), flat: 1 };
    const side = narrow ? { x: 0.5, y: vh < 700 ? 0.16 : 0.27 } : { x: 0.7, y: 0.5 };
    const openPose = { x: narrow ? 0.33 : 0.5, y: 0.52, w: fit(narrow ? 0.66 : 0.82), e: 1, rim: 0.9, labels: 1 };

    // Without motion the core stands from the start: keep it clear of the name.
    if (FX_REDUCED && narrow) Object.assign(heroPose, { y: 0.49, w: Math.min(vw * 0.36, vh * 0.2) });
    const list = [k(0, heroPose)];

    // The big moment: centre stage, then the core comes apart under the scroll.
    const A = top(assembly), AL = assembly.offsetHeight - vh;
    // on a phone the headline sits above, so the core waits a little lower
    const cy = narrow ? 0.6 : 0.53;
    list.push(k(A, { x: 0.5, y: cy, w: big }), k(A + AL * 0.12, { x: 0.5, y: cy, w: big * 1.04 }));
    list.push(k(A + AL * 0.8, openPose), k(A + AL, openPose));

    // Then the camera travels layer by layer.
    stack.querySelectorAll('.step').forEach((step, i) => {
        // on a phone the text stays pinned for a while: hold the layer with it
        const at = narrow ? top(step) + vh * 0.2 : top(step) - (vh - step.offsetHeight) / 2;
        const hold = vh * (narrow ? 0.25 : 0.12);
        const pose = { ...side, w: narrow && vh < 700 ? zoom * 0.8 : zoom, e: 1, focus: i, follow: 1, lit: 1 };
        list.push(k(at - hold, pose), k(at + hold, pose));
    });

    list.push(k(top(projects), { x: narrow ? 0.5 : 0.88, y: 0.5, w: zoom * 0.5, alpha: 0 }));
    list.push(k(top(about) + about.offsetHeight - vh * 0.75, { x: 0.5, y: 0.56, w: fitOpen, e: 1, alpha: 0 }));

    // And it puts itself back together before the contact.
    const R = top(rebuild), RL = rebuild.offsetHeight - vh;
    const closed = { x: 0.5, y: 0.58, w: big * 0.92, rim: 1 };
    list.push(k(R, { x: 0.5, y: 0.55, w: narrow ? fit(0.6) : fit(0.82), e: 1 }));
    list.push(k(R + RL * 0.75, closed), k(R + RL, closed));
    // On a phone the core takes whatever room is left above the headline at the
    // very end of the page, and bows out if there is none.
    let end = { x: 0.75, y: 0.48, w: Math.min(vw * 0.28, vh * 0.44), rim: 1 };
    if (narrow) {
        const head = contact.querySelector('.contact-display');
        const room = top(head) - (document.documentElement.scrollHeight - vh) - 100;
        const w = Math.max(60, Math.min(vw * 0.36, (room - 16) * 946 / 1519));
        end = { x: 0.5, y: (72 + room / 2) / vh, w, rim: 1, alpha: room < 130 ? 0 : 1 };
    }
    list.push(k(Math.min(top(contact), document.documentElement.scrollHeight - vh), end));
    return list.sort((a, b) => a.at - b.at);
}

function poseAt(y) {
    const keys = coreKeys;
    if (!keys.length) return null;
    if (y <= keys[0].at) return keys[0].pose;
    for (let i = 1; i < keys.length; i++) {
        if (y > keys[i].at) continue;
        const a = keys[i - 1], b = keys[i];
        const t = smooth(clamp((y - a.at) / Math.max(1, b.at - a.at), 0, 1));
        const out = {};
        for (const key in a.pose) out[key] = lerp(a.pose[key], b.pose[key], t);
        return out;
    }
    return keys[keys.length - 1].pose;
}

function drawCore(p) {
    const s = p.w / CORE_W;
    const scan = clamp(p.e / SCAN, 0, 1);
    const open = clamp((p.e - SCAN) / (1 - SCAN), 0, 1);
    const part = LAYERS.map((l, i) => smooth(clamp((open - DELAY[i]) / (1 - DELAY[i]), 0, 1)));
    // Positions relative to the middle layer, which stays put while the rest leave.
    const rel = LAYERS.map((l, i) => lerp(l.shut - LAYERS[2].shut, l.open - LAYERS[2].open, part[i]));
    const ys = rel.map(v => v - rel[0]);
    const height = ys[4] + LAYERS[4].h;

    const f0 = Math.floor(p.focus), f1 = Math.min(4, f0 + 1), ft = p.focus - f0;
    const focusY = lerp(ys[f0] + LAYERS[f0].h / 2, ys[f1] + LAYERS[f1].h / 2, ft);
    const centre = lerp(height / 2, focusY, p.follow);

    const tx = p.x * window.innerWidth - p.w / 2;
    const ty = p.y * window.innerHeight - centre * s;
    coreEls.rig.style.width = `${p.w}px`;
    coreEls.rig.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    coreEls.rig.style.opacity = p.alpha;
    coreEls.tilt.style.transformOrigin = `50% ${centre * s}px`;
    coreEls.tilt.style.transform = `perspective(1200px) rotateY(${pointer.x * 7}deg) rotateX(${pointer.y * -5}deg)`;

    // Scan line: layers above it, assembled render below it.
    const full = Math.max(height, SHUT_H) * s;
    const line = scan * full;
    coreEls.shut.style.clipPath = `inset(${line / (p.w * 1519 / 946) * 100}% 0 0 0)`;
    coreEls.shut.style.visibility = scan >= 1 ? 'hidden' : 'visible';
    coreEls.parts.style.clipPath = scan >= 1 ? 'none' : `polygon(-20% -20%, 120% -20%, 120% ${line}px, -20% ${line}px)`;
    coreEls.parts.style.visibility = scan <= 0 ? 'hidden' : 'visible';
    coreEls.scan.style.transform = `translate3d(0, ${line}px, 0)`;
    coreEls.scan.style.opacity = scan > 0 && scan < 1 ? Math.min(1, Math.sin(scan * Math.PI) * 2.5) : 0;

    coreEls.layers.forEach((img, i) => {
        const near = clamp(1 - Math.abs(p.focus - i), 0, 1);
        // each piece leans a little while it travels, and settles flat
        const lean = Math.sin(part[i] * Math.PI) * (i - 2) * 1.6;
        img.style.transform = `translate3d(${near * p.lit * p.w * -0.035}px, ${ys[i] * s}px, 0) rotate(${lean}deg)`;
        img.style.opacity = lerp(1, lerp(0.22, 1, near), p.lit);
        // Each layer turns as it leaves, neighbours in opposite directions, and
        // keeps turning while the camera walks down the stack.
        const dir = i % 2 ? -1 : 1;
        coreEls.spin[i](FX_REDUCED ? 0 : dir * (part[i] * SPIN_PERIOD + p.follow * p.focus * 1.4));
    });

    // Light left behind in each gap while the pieces separate.
    coreEls.beams.forEach((beam, i) => {
        const gapTop = ys[i] + LAYERS[i].h, gapEnd = ys[i + 1];
        const moving = Math.max(part[i], part[i + 1]);
        beam.style.transform = `translate3d(0, ${(gapTop + gapEnd) / 2 * s}px, 0) scaleX(${lerp(0.55, 1.25, moving)})`;
        beam.style.opacity = Math.sin(clamp(moving, 0, 1) * Math.PI) * (1 - p.follow);
    });

    coreEls.labels.forEach((label, i) => {
        label.style.transform = `translate3d(0, ${(ys[i] + LAYERS[i].h / 2) * s}px, 0)`;
        label.style.opacity = (window.innerWidth < 900 ? p.labels ** 4 : p.labels) * clamp((part[i] - 0.72) / 0.28, 0, 1);
    });

    coreEls.light.style.transform = `translate3d(${p.x * window.innerWidth}px, ${p.y * window.innerHeight}px, 0) scale(${1 + Math.sin(open * Math.PI) * 0.35})`;
    coreEls.light.style.opacity = p.alpha;
    const phone = window.innerWidth < 900;
    coreEls.rim.style.opacity = p.rim * (phone ? 0.4 : 1);
    // resting on the mat only while the desk is on screen

    // On the desk the core is seen from above, lying like a coaster. Scrolling
    // lifts it: the top view tips away while the front view stands up.
    const flat = FX_REDUCED || p.flat < 0.002 ? 0 : p.flat;
    coreEls.contact.style.opacity = clamp(1 - window.scrollY / (window.innerHeight * 0.45), 0, 1) * (1 - flat);
    const air = Math.sin(flat * Math.PI); // highest halfway up
    coreEls.morph.style.visibility = flat ? 'visible' : 'hidden';
    coreEls.morph.style.transform = `translate3d(0, ${air * p.w * -0.12}px, 0) scale(${1 + air * 0.09})`;
    // the shadow leaves the object as it rises, and is gone once it stands
    coreEls.morph.style.filter = flat
        ? `brightness(${1 - 0.08 * flat}) drop-shadow(${3 + air * 18}px ${5 + air * 30}px ${4 + air * 14}px rgba(5, 2, 0, ${0.9 * flat + 0.1})) drop-shadow(${24 * flat}px ${34 * flat}px 30px rgba(5, 2, 0, ${0.65 * flat}))`
        : 'none';
    coreEls.lift(flat);
    if (flat) coreEls.shut.style.visibility = 'hidden';
    coreEls.float.classList.toggle('is-flat', flat > 0.4); // no bobbing while it lies down
}

function tick() {
    coreRaf = 0;
    if (document.body.dataset.mode !== 'list') return;
    const target = poseAt(window.pageYOffset);
    if (!target) return;
    let moving = false;
    if (!corePose || FX_REDUCED) {
        corePose = { ...target };
    } else {
        for (const key in target) {
            const d = target[key] - corePose[key];
            const eps = key === 'w' ? 0.3 : 0.002;
            if (Math.abs(d) > eps) { corePose[key] += d * 0.13; moving = true; }
            else corePose[key] = target[key];
        }
    }
    drawCore(corePose);
    if (moving) wakeCore();
}

function wakeCore() {
    if (!coreRaf) coreRaf = requestAnimationFrame(tick);
}

function measureCore() {
    coreKeys = coreScenes();
    wakeCore();
}

// The stage is built once; list.js calls measureCore() after every re-render.
function initCore() {
    const stage = document.getElementById('core-stage');
    stage.innerHTML = `
        <div class="core-light"></div>
        <div class="core-rig">
            <div class="core-enter"><div class="core-float"><div class="core-tilt">
                <i class="core-contact"></i>
                <canvas class="core-morph"></canvas>
                <img class="core-shut" src="assets/nucleo/armado.webp" alt="" width="946" height="1519">
                <div class="core-beams">${'<i class="core-beam"></i>'.repeat(4)}</div>
                <div class="core-parts">${[5, 4, 3, 2, 1].map(n => `<canvas class="core-layer" data-layer="${n - 1}" width="800" height="${LAYERS[n - 1].h}"></canvas>`).join('')}</div>
                <i class="core-scan"></i>
            </div></div></div>
            ${[0, 1, 2, 3, 4].map(n => `<span class="core-label ${n % 2 ? 'is-left' : 'is-right'}"></span>`).join('')}
        </div>
        <div class="core-rim"></div>`;
    coreEls = {
        light: stage.querySelector('.core-light'),
        rig: stage.querySelector('.core-rig'),
        tilt: stage.querySelector('.core-tilt'),
        shut: stage.querySelector('.core-shut'),
        rim: stage.querySelector('.core-rim'),
        contact: stage.querySelector('.core-contact'),
        morph: stage.querySelector('.core-morph'),
        float: stage.querySelector('.core-float'),
        parts: stage.querySelector('.core-parts'),
        scan: stage.querySelector('.core-scan'),
        beams: [...stage.querySelectorAll('.core-beam')],
        labels: [...stage.querySelectorAll('.core-label')],
        layers: [...stage.querySelectorAll('.core-layer')].sort((a, b) => a.dataset.layer - b.dataset.layer)
    };
    coreEls.lift = makeLifter(coreEls.morph, 'assets/nucleo/armado.webp');
    coreEls.spin = coreEls.layers.map((c, i) => makeSpinner(c, `assets/nucleo/capa-${i + 1}.webp`, SPIN_SHAPES[i]));

    const onScroll = () => { fadeHeroFoot(); wakeCore(); paintShots(); paintScenes(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    // Phone browsers fire resize as the URL bar slides; only a real change of
    // shape should move the core.
    let size = [window.innerWidth, window.innerHeight];
    window.addEventListener('resize', () => {
        if (window.innerWidth === size[0] && Math.abs(window.innerHeight - size[1]) < 160) return;
        size = [window.innerWidth, window.innerHeight];
        measureCore(); paintScenes();
    });
    window.addEventListener('load', measureCore);
    if (document.fonts) document.fonts.ready.then(measureCore);

    if (FX_FINE && !FX_REDUCED) {
        window.addEventListener('pointermove', (e) => {
            pointer = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 };
            wakeCore();
        }, { passive: true });
    }

    splitName();
    initDesk();
    initObjects();
    const ready = () => document.body.classList.add('is-loaded');
    coreEls.shut.decode ? coreEls.shut.decode().then(ready, ready) : ready();
    setTimeout(ready, 1200);
}

// Project screenshots tip up from depth as they come into view.
function paintShots() {
    if (FX_REDUCED) return;
    document.querySelectorAll('.work-media').forEach(media => {
        const r = media.getBoundingClientRect();
        if (r.top > window.innerHeight || r.bottom < 0) return;
        const p = smooth(clamp((window.innerHeight - r.top) / (window.innerHeight * 0.75), 0, 1));
        const [main, second] = media.children;
        main.style.transform = `perspective(1400px) rotateX(${(1 - p) * 24}deg) scale(${lerp(0.88, 1, p)})`;
        if (second) second.style.transform = `translate3d(0, ${(1 - p) * 140}px, 0)`;
    });
}

// Phone only: each layer's text is pinned at the bottom and fades to the next,
// over one still shade, so nothing with an edge ever slides across the core.
let stackShade = null;
function paintSteps() {
    const stack = document.getElementById('stack');
    if (!stack || FX_REDUCED) return;
    if (!stackShade) {
        stackShade = document.createElement('i');
        stackShade.className = 'stack-shade';
        document.getElementById('core-stage').appendChild(stackShade);
    }
    const vh = window.innerHeight;
    const phone = window.innerWidth < 900;
    stack.querySelectorAll('.step').forEach(step => {
        const text = step.firstElementChild;
        if (!phone) { text.style.opacity = text.style.visibility = ''; return; }
        const r = step.getBoundingClientRect();
        const enter = clamp((vh - r.top - text.offsetHeight * 0.75) / (text.offsetHeight * 0.25), 0, 1);
        const leave = clamp(1 - (vh - r.bottom) / (vh * 0.16), 0, 1);
        const o = Math.min(enter, leave);
        text.style.opacity = o;
        text.style.visibility = o ? '' : 'hidden';
    });
    const s = stack.getBoundingClientRect();
    stackShade.style.opacity = phone ? clamp((vh - s.top) / (vh * 0.6), 0, 1) * clamp(s.bottom / (vh * 0.8), 0, 1) : 0;
}

// The headlines of the two big scenes step aside for the object.
function paintScenes() {
    if (FX_REDUCED) return;
    paintSteps();
    const progress = (id) => {
        const el = document.getElementById(id);
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
    };
    const intro = document.querySelector('.assembly-copy');
    const outro = document.querySelector('.rebuild-copy');
    if (intro) {
        const k = smooth(clamp((progress('assembly') - 0.16) / 0.2, 0, 1));
        const arrived = window.innerWidth < 900
            ? clamp(1 - document.getElementById('assembly').getBoundingClientRect().top / (window.innerHeight * 0.2), 0, 1)
            : 1;
        intro.style.opacity = Math.min(1 - k, arrived);
        intro.style.transform = `translate3d(0, ${k * -60}px, 0)`;
    }
    if (outro) {
        const k = smooth(clamp((progress('rebuild') - 0.55) / 0.25, 0, 1));
        outro.style.opacity = k;
        outro.style.transform = `translate3d(0, ${(1 - k) * 50}px, 0)`;
    }
}

// The name rises letter by letter.
function splitName() {
    let n = 0;
    document.querySelectorAll('#hero-name > span > span').forEach(word => {
        word.innerHTML = [...word.textContent].map(ch => `<b style="--i:${n++}">${ch}</b>`).join('');
    });
    document.getElementById('hero-name').setAttribute('aria-label', 'Pedro Mesaglio');
}

// Once the core lifts off, the desk's things and text step out of its way.
function fadeHeroFoot() {
    if (FX_REDUCED) return;
    const k = clamp(window.scrollY / (window.innerHeight * 0.3), 0, 1);
    document.querySelectorAll('.hero-foot, .desk-things, .desk-light').forEach(el => {
        el.style.opacity = k ? 1 - k : '';
        el.style.visibility = k === 1 ? 'hidden' : '';
    });
}
