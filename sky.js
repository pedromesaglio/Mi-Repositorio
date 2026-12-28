// ---------------------------------------------------------------------------
// "Embedding sky": one fixed canvas behind the whole page, drawn from the
// subject's own world. Each cloud is a cluster of points in a 3D embedding
// space, lit from inside and linked to its nearest neighbours. The sky turns
// with the cursor and with the scroll, and its colour travels from section to
// section (every section declares its own data-tone).
// ---------------------------------------------------------------------------

(function () {
    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const TONES = {
        blue:   { bg: [6, 20, 52],  blob: [[43, 127, 255], [120, 175, 255]], pts: [[255,255,255],[255,255,255],[220,232,255],[169,196,255],[43,127,255]], link: [168, 196, 255] },
        indigo: { bg: [10, 14, 46], blob: [[80, 100, 255], [150, 140, 255]], pts: [[255,255,255],[255,255,255],[224,226,255],[170,176,255],[43,127,255]], link: [160, 170, 255] },
        violet: { bg: [20, 11, 52], blob: [[135, 90, 255], [200, 160, 255]], pts: [[255,255,255],[255,255,255],[236,222,255],[196,170,255],[43,127,255]], link: [196, 170, 255] },
        dusk:   { bg: [28, 12, 44], blob: [[255, 140, 110], [150, 120, 255]], pts: [[255,255,255],[255,255,255],[255,230,208],[255,190,150],[169,196,255]], link: [255, 196, 160] }
    };

    function rng(seed) {
        let a = seed >>> 0;
        return () => {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    const gauss = (r) => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-6))) * Math.cos(2 * Math.PI * r());

    function build(seed, count) {
        const r = rng(seed);
        const clusters = [];
        for (let i = 0; i < 11; i++) {
            clusters.push({
                x: (r() - 0.5) * 3.8, y: (r() - 0.5) * 2.0, z: (r() - 0.5) * 2.4,
                s: 0.34 + r() * 0.44, w: 0.5 + r()
            });
        }
        const totalW = clusters.reduce((a, c) => a + c.w, 0);
        const pts = [];
        clusters.forEach((c, ci) => {
            const n = Math.round(count * c.w / totalW);
            for (let i = 0; i < n; i++) {
                pts.push({
                    x: c.x + gauss(r) * c.s, y: c.y + gauss(r) * c.s * 0.62, z: c.z + gauss(r) * c.s,
                    r: 0.6 + r() * r() * 2.1, c: Math.floor(r() * r() * 5), k: ci
                });
            }
        });
        const links = [];
        const byCluster = {};
        pts.forEach((p, i) => { (byCluster[p.k] = byCluster[p.k] || []).push(i); });
        Object.values(byCluster).forEach(list => {
            list.slice(0, Math.min(list.length, 80)).forEach(i => {
                const a = pts[i];
                let best = [], bd = [Infinity, Infinity];
                for (let tries = 0; tries < 14; tries++) {
                    const j = list[Math.floor(r() * list.length)];
                    if (j === i) continue;
                    const b = pts[j];
                    const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
                    if (d < bd[0]) { bd = [d, bd[0]]; best = [j, best[0]]; }
                    else if (d < bd[1]) { bd[1] = d; best[1] = j; }
                }
                best.forEach(j => { if (j !== undefined) links.push([i, j]); });
            });
        });
        return { pts, links, clusters };
    }

    const lerp = (a, b, t) => a + (b - a) * t;
    const lerpArr = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
    const rgb = (a) => `${Math.round(a[0])},${Math.round(a[1])},${Math.round(a[2])}`;

    window.initSky = function () {
        if (document.getElementById('sky-fixed')) { watchTones(); return; }
        const canvas = document.createElement('canvas');
        canvas.id = 'sky-fixed';
        canvas.className = 'sky-fixed';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(canvas, document.body.firstChild);
        const ctx = canvas.getContext('2d');

        const small = window.innerWidth < 700;
        const { pts, links, clusters } = build(7, small ? 800 : 1900);
        let w = 0, h = 0, dpr = 1;
        let tx = 0, ty = 0, cx = 0, cy = 0;
        let raf = 0, t0 = performance.now();

        let cur = JSON.parse(JSON.stringify(TONES.blue));
        let targetName = 'blue';

        function setTone(name) {
            if (!TONES[name] || name === targetName) return;
            targetName = name;
            if (REDUCED) { cur = JSON.parse(JSON.stringify(TONES[name])); draw(performance.now()); }
            else kick();
        }
        window.__setSkyTone = setTone;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            w = window.innerWidth; h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            draw(performance.now());
        }

        function step() {
            const tt = TONES[targetName];
            cur.bg = lerpArr(cur.bg, tt.bg, 0.045);
            cur.link = lerpArr(cur.link, tt.link, 0.045);
            cur.blob = cur.blob.map((c, i) => lerpArr(c, tt.blob[i], 0.045));
            cur.pts = cur.pts.map((c, i) => lerpArr(c, tt.pts[i], 0.045));
        }

        function draw(now) {
            const sy = window.scrollY || 0;
            const a = REDUCED ? 0.6 : (now - t0) * 0.00004 + cx * 0.35 + sy * 0.00032;
            const tilt = REDUCED ? 0.05 : cy * 0.18 + Math.sin(sy * 0.0009) * 0.22;
            const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
            const unit = Math.max(w * 0.3, h * 0.55);
            const f = 2.6;

            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = `rgb(${rgb(cur.bg)})`;
            ctx.fillRect(0, 0, w, h);

            const proj = new Float32Array(pts.length * 3);
            for (let i = 0; i < pts.length; i++) {
                const p = pts[i];
                const x1 = p.x * ca - p.z * sa;
                const z1 = p.x * sa + p.z * ca;
                const y1 = p.y * ct - z1 * st;
                const z2 = p.y * st + z1 * ct;
                const s = f / (f + z2 + 1.2);
                proj[i * 3] = w / 2 + x1 * unit * s;
                proj[i * 3 + 1] = h / 2 + y1 * unit * s;
                proj[i * 3 + 2] = s;
            }

            // the clouds themselves: soft light pooled around each cluster
            ctx.globalCompositeOperation = 'lighter';
            clusters.forEach((c, ci) => {
                const x1 = c.x * ca - c.z * sa;
                const z1 = c.x * sa + c.z * ca;
                const y1 = c.y * ct - z1 * st;
                const z2 = c.y * st + z1 * ct;
                const s = f / (f + z2 + 1.2);
                const X = w / 2 + x1 * unit * s, Y = h / 2 + y1 * unit * s;
                const R = c.s * unit * s * 2.6;
                const col = cur.blob[ci % 2];
                const g = ctx.createRadialGradient(X, Y, 0, X, Y, R);
                const al = Math.min(0.24, 0.07 + s * 0.1);
                g.addColorStop(0, `rgba(${rgb(col)},${al.toFixed(3)})`);
                g.addColorStop(1, `rgba(${rgb(col)},0)`);
                ctx.fillStyle = g;
                ctx.fillRect(X - R, Y - R, R * 2, R * 2);
            });

            ctx.globalCompositeOperation = 'source-over';
            ctx.lineWidth = 0.7;
            const lc = rgb(cur.link);
            for (let i = 0; i < links.length; i++) {
                const [p, q] = links[i];
                const s = (proj[p * 3 + 2] + proj[q * 3 + 2]) / 2;
                ctx.strokeStyle = `rgba(${lc},${Math.min(0.34, 0.08 + s * 0.14).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(proj[p * 3], proj[p * 3 + 1]);
                ctx.lineTo(proj[q * 3], proj[q * 3 + 1]);
                ctx.stroke();
            }

            const cols = cur.pts.map(rgb);
            for (let i = 0; i < pts.length; i++) {
                const s = proj[i * 3 + 2];
                ctx.fillStyle = `rgba(${cols[pts[i].c]},${Math.min(1, 0.22 + (s - 0.55) * 1.2).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(proj[i * 3], proj[i * 3 + 1], pts[i].r * s * (small ? 0.85 : 1.1), 0, 6.2832);
                ctx.fill();
            }
        }

        function loop(now) {
            cx += (tx - cx) * 0.04;
            cy += (ty - cy) * 0.04;
            step();
            draw(now);
            raf = document.hidden ? 0 : requestAnimationFrame(loop);
        }
        function kick() { if (!raf && !REDUCED) raf = requestAnimationFrame(loop); }

        resize();
        window.addEventListener('resize', resize);
        if (!REDUCED) {
            window.addEventListener('pointermove', (e) => {
                tx = e.clientX / window.innerWidth - 0.5;
                ty = e.clientY / window.innerHeight - 0.5;
            }, { passive: true });
            document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
            raf = requestAnimationFrame(loop);
        } else {
            window.addEventListener('scroll', () => requestAnimationFrame(() => draw(performance.now())), { passive: true });
        }
        watchTones();
    };

    // the section under the middle of the screen decides the sky's colour
    function watchTones() {
        if (window.__toneScroll) window.removeEventListener('scroll', window.__toneScroll);
        const pick = () => {
            const mid = window.innerHeight * 0.5;
            let found = null;
            document.querySelectorAll('[data-tone]').forEach(el => {
                const r = el.getBoundingClientRect();
                if (r.top <= mid && r.bottom > mid) found = el.dataset.tone;
            });
            if (found && window.__setSkyTone) window.__setSkyTone(found);
        };
        window.__toneScroll = () => requestAnimationFrame(pick);
        window.addEventListener('scroll', window.__toneScroll, { passive: true });
        pick();
    }
})();
