// The desk behind the opening screen. The photo is still; a canvas on top of it
// runs the network drawn on the mat: signals travel layer to layer, nodes near
// the cursor light up, and a tap sends a wave. Coordinates are photo pixels.
const DESK_W = 2400, DESK_H = 1350;
const DESK_LAYERS = [
    [795, [515, 623, 730, 838]],
    [936, [476, 574, 676, 779, 877]],
    [1081, [417, 514, 611, 742, 840, 937]],
    [1200, [571, 676, 784]],
    [1319, [417, 514, 611, 742, 840, 937]],
    [1463, [476, 574, 676, 779, 877]],
    [1604, [515, 623, 730, 838]],
];
// Copper traces on the wood, from the edge of the picture into the mat.
const DESK_TRACES = [
    [[1688, 0], [1688, 80], [1652, 130], [1652, 232]],
    [[2124, 130], [1760, 130], [1706, 190], [1706, 232]],
    [[190, 571], [330, 571], [380, 624], [474, 624]],
    [[2215, 575], [2070, 575], [2020, 628], [1928, 628]],
    [[640, 1350], [640, 1122]],
];

function initDesk() {
    const desk = document.getElementById('desk');
    if (!desk || FX_REDUCED) return;
    const canvas = desk.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = DESK_W / 2; canvas.height = DESK_H / 2;
    ctx.scale(0.5, 0.5);

    const glow = document.createElement('canvas');
    glow.width = glow.height = 64;
    const g = glow.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 236, 214, 1)');
    grad.addColorStop(0.25, 'rgba(255, 160, 80, 0.7)');
    grad.addColorStop(1, 'rgba(255, 138, 61, 0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    const dot = (x, y, r, a) => { ctx.globalAlpha = a; ctx.drawImage(glow, x - r, y - r, r * 2, r * 2); };

    const nodes = [];
    DESK_LAYERS.forEach(([x, ys], l) => ys.forEach(y => nodes.push({ x, y, l, heat: 0 })));
    const signals = [], waves = [];
    const mouse = { x: -9999, y: -9999 };
    let last = 0, nextSignal = 0, nextTrace = 0, raf = 0, visible = true;

    const fire = (from) => {
        const next = nodes.filter(n => n.l === from.l + 1);
        if (next.length) signals.push({ from, to: next[Math.floor(Math.random() * next.length)], k: 0 });
    };

    function toPhoto(e) {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * DESK_W, y: (e.clientY - r.top) / r.height * DESK_H };
    }
    const hero = document.getElementById('top');
    hero.addEventListener('pointermove', (e) => {
        Object.assign(mouse, toPhoto(e));
        if (e.pointerType === 'mouse') {
            const dx = e.clientX / window.innerWidth - 0.5, dy = e.clientY / window.innerHeight - 0.5;
            desk.style.transform = `scale(1.03) translate3d(${dx * -14}px, ${dy * -10}px, 0)`;
        }
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    hero.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button')) return;
        waves.push({ ...toPhoto(e), r: 0 });
        nodes.filter(n => n.l === 0).forEach(fire);
    });

    window.deskWave = (clientX, clientY) => {
        waves.push({ ...toPhoto({ clientX, clientY }), r: 0 });
    };

    function frame(now) {
        raf = 0;
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
        ctx.clearRect(0, 0, DESK_W, DESK_H);
        ctx.globalCompositeOperation = 'lighter';

        if (now > nextSignal) {
            const starts = nodes.filter(n => n.l < 2);
            fire(starts[Math.floor(Math.random() * starts.length)]);
            nextSignal = now + 420;
        }
        if (now > nextTrace) {
            signals.push({ path: DESK_TRACES[Math.floor(Math.random() * DESK_TRACES.length)], k: 0 });
            nextTrace = now + 1600;
        }

        for (let i = signals.length - 1; i >= 0; i--) {
            const s = signals[i];
            s.k += dt * (s.path ? 0.8 : 2.1);
            if (s.k >= 1) {
                signals.splice(i, 1);
                if (s.to) { s.to.heat = 1; if (signals.length < 60) fire(s.to); }
                continue;
            }
            // head plus a short tail
            for (let t = 0; t < 7; t++) {
                const k = s.k - t * 0.022;
                if (k < 0) break;
                let x, y;
                if (s.path) {
                    const seg = k * (s.path.length - 1), n = Math.floor(seg), f = seg - n;
                    x = lerp(s.path[n][0], s.path[n + 1][0], f);
                    y = lerp(s.path[n][1], s.path[n + 1][1], f);
                } else {
                    x = lerp(s.from.x, s.to.x, k); y = lerp(s.from.y, s.to.y, k);
                }
                dot(x, y, 10 - t, 0.7 - t * 0.1);
            }
        }

        for (let i = waves.length - 1; i >= 0; i--) {
            const w = waves[i];
            w.r += dt * 1500;
            if (w.r > 1400) { waves.splice(i, 1); continue; }
            ctx.globalAlpha = 0.5 * (1 - w.r / 1400);
            ctx.strokeStyle = '#ff9a52'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke();
            nodes.forEach(n => { if (Math.abs(Math.hypot(n.x - w.x, n.y - w.y) - w.r) < 40) n.heat = 1; });
        }

        nodes.forEach(n => {
            const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
            const near = clamp(1 - d / 320, 0, 1);
            if (near > 0) {
                ctx.globalAlpha = near * 0.45;
                ctx.strokeStyle = '#ffc391'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(n.x, n.y); ctx.stroke();
            }
            const a = Math.max(n.heat, near);
            if (a > 0.02) dot(n.x, n.y, 20 + a * 18, a * 0.7);
            n.heat = Math.max(0, n.heat - dt * 1.8);
        });
        ctx.globalAlpha = 1;
        if (visible) raf = requestAnimationFrame(frame);
    }

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
    }).observe(hero);
}
