// Turns a layer render around its own axis. The renders are flat pictures, so the
// side wall is unwrapped from the front of each one and wrapped around again, and
// the top face turns as an ellipse. Lighting at the edges stays where it was.
// Geometry is in layer pixels (800 wide): side wall = front edge of the ellipse
// (cy, rx, ry) down `h`; cap = the ellipse of the top face, if it has one to turn.
const SPIN_SHAPES = [
    { side: { cy: 45, rx: 388, ry: 68, h: 172 }, cap: { cy: 56, rx: 268, ry: 44 } },
    { side: { cy: 90, rx: 386, ry: 82, h: 90 }, cap: { cy: 90, rx: 372, ry: 79 } },
    { side: { cy: 95, rx: 385, ry: 88, h: 232 }, cap: { cy: 118, rx: 312, ry: 68 } },
    { side: { cy: 108, rx: 380, ry: 98, h: 120 }, cap: null },
    { side: { cy: 122, rx: 377, ry: 104, h: 198 }, cap: { cy: 116, rx: 312, ry: 86 } },
];
const SPIN_SPAN = Math.PI / 3; // unwrap ±60°, then ping-pong: repeats every 240°
const SPIN_PERIOD = SPIN_SPAN * 4;
const STRIP_W = 520;

function makeSpinner(canvas, src, shape) {
    const ctx = canvas.getContext('2d');
    const strip = document.createElement('canvas');
    const img = new Image();
    let angle = 0, drawn = null, ready = false;
    const { side, cap } = shape;

    function unwrap() {
        strip.width = STRIP_W; strip.height = side.h;
        const s = strip.getContext('2d');
        for (let u = 0; u < STRIP_W; u++) {
            const th = (u / (STRIP_W - 1)) * 2 * SPIN_SPAN - SPIN_SPAN;
            const x = 400 + side.rx * Math.sin(th);
            s.drawImage(img, x - 0.75, side.cy + side.ry * Math.cos(th), 1.5, side.h, u, 0, 1, side.h);
        }
    }

    function paint() {
        if (!ready) return;
        const rot = Math.round((((angle % SPIN_PERIOD) + SPIN_PERIOD) % SPIN_PERIOD) * 200) / 200;
        if (rot === drawn) return;
        drawn = rot;
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        if (!rot) return;
        ctx.globalCompositeOperation = 'source-atop'; // never leave the silhouette
        const fadeFrom = 0.9, fadeTo = 1.2; // radians: edges keep their own light
        for (let x = Math.ceil(400 - side.rx); x < 400 + side.rx; x += 2) {
            const th = Math.asin(clamp((x + 1 - 400) / side.rx, -1, 1));
            const a = clamp((fadeTo - Math.abs(th)) / (fadeTo - fadeFrom), 0, 1);
            if (!a) continue;
            let t = (th - rot + SPIN_SPAN) % SPIN_PERIOD;
            if (t < 0) t += SPIN_PERIOD;
            if (t > 2 * SPIN_SPAN) t = SPIN_PERIOD - t;
            ctx.globalAlpha = a;
            ctx.drawImage(strip, (t / (2 * SPIN_SPAN)) * (STRIP_W - 1), 0, 1, side.h,
                x, side.cy + side.ry * Math.cos(th), 2.4, side.h);
        }
        ctx.globalAlpha = 1;
        if (cap) {
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(400, cap.cy, cap.rx, cap.ry, 0, 0, Math.PI * 2);
            ctx.clip();
            ctx.translate(400, cap.cy);
            ctx.scale(1, cap.ry / cap.rx);
            ctx.rotate(rot * 1.5); // 1.5 × 240° = a whole turn
            ctx.scale(1, cap.rx / cap.ry);
            ctx.drawImage(img, -400, -cap.cy);
            ctx.restore();
        }
    }

    img.onload = () => {
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        unwrap(); ready = true; drawn = null; paint();
    };
    img.src = src;
    return (next) => { angle = next; paint(); };
}

// Lifting the core off the desk: a filmed turn (assets/nucleo/levantar) scrubbed
// by scroll. Frames are placed into the coordinates of the assembled render
// (946 × 1519), from the disc on the mat to the standing core.
const LIFT = { frames: 54, fw: 572, fh: 850, pad: 120, w: 946, h: 1720,
    flat: { x: 473, y: 757, fx: 286, fy: 330, sx: 1.624, sy: 1.624 },
    up: { x: 476.5, y: 764, fx: 288, fy: 411, sx: 2.033, sy: 1.878 } };

function makeLifter(canvas, frontSrc) {
    const ctx = canvas.getContext('2d');
    const front = new Image();
    let flat = 1, drawn = '';
    canvas.width = LIFT.w + LIFT.pad * 2; canvas.height = LIFT.h;

    function paint() {
        const f = Math.round(flat * 500) / 500, t = 1 - f;
        let i = Math.round(t * (LIFT.frames - 1));
        while (i > 0 && !frames[i].naturalWidth) i--; // still loading
        const img = frames[i];
        if (!img.naturalWidth || `${i}:${f}` === drawn) return;
        drawn = `${i}:${f}`;
        const a = LIFT.flat, b = LIFT.up;
        const sx = lerp(a.sx, b.sx, t), sy = lerp(a.sy, b.sy, t);
        const x = LIFT.pad + lerp(a.x, b.x, t) - lerp(a.fx, b.fx, t) * sx;
        const y = lerp(a.y, b.y, t) - lerp(a.fy, b.fy, t) * sy;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Over the last stretch the film hands over to the real render.
        const settle = front.naturalWidth ? clamp(1 - f / 0.12, 0, 1) : 0;
        ctx.globalAlpha = 1 - settle * settle;
        ctx.drawImage(img, x, y, LIFT.fw * sx, LIFT.fh * sy);
        if (settle) { ctx.globalAlpha = settle; ctx.drawImage(front, LIFT.pad, 0); }
        ctx.globalAlpha = 1;
    }

    const frames = Array.from({ length: LIFT.frames }, (_, i) => {
        const img = new Image();
        img.onload = () => { drawn = ''; paint(); };
        img.src = `assets/nucleo/levantar/${String(i).padStart(2, '0')}.webp`;
        return img;
    });
    front.src = frontSrc;
    return (next) => { flat = next; paint(); };
}
