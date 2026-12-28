// ---------------------------------------------------------------------------
// Hero constellation: the portfolio's own graph, lit in the dark. Projects are
// the bright points, technologies the dim ones; choosing a project lights the
// edges (from GRAPH_EDGES) and the technologies it really uses.
// ---------------------------------------------------------------------------

const CONSTELLATION_PROJECTS = {
    'secretaria':   { x: 0.50, y: 0.47 },
    'edisolutions': { x: 0.25, y: 0.60 },
    'mueble-libre': { x: 0.77, y: 0.62 }
};

const CONSTELLATION_TECH = {
    'rag':              { x: 0.40, y: 0.17 },
    'llm-apps':         { x: 0.58, y: 0.15 },
    'python':           { x: 0.36, y: 0.33 },
    'fastapi-flask':    { x: 0.22, y: 0.40 },
    'auth':             { x: 0.08, y: 0.50 },
    'cloud-devops':     { x: 0.11, y: 0.80 },
    'orm-validation':   { x: 0.40, y: 0.65 },
    'data-integration': { x: 0.54, y: 0.84 },
    'ts-js':            { x: 0.68, y: 0.33 },
    'nextjs-react':     { x: 0.64, y: 0.58 },
    'tailwind':         { x: 0.86, y: 0.40 }
};

const CONSTELLATION_PROJECTS_NARROW = {
    'edisolutions': { x: 0.20, y: 0.50 },
    'secretaria':   { x: 0.63, y: 0.50 },
    'mueble-libre': { x: 0.40, y: 0.61 }
};
const CONSTELLATION_TECH_NARROW = {
    'rag':              { x: 0.07, y: 0.20 },
    'python':           { x: 0.07, y: 0.31 },
    'fastapi-flask':    { x: 0.07, y: 0.42 },
    'auth':             { x: 0.07, y: 0.70 },
    'orm-validation':   { x: 0.07, y: 0.81 },
    'cloud-devops':     { x: 0.07, y: 0.92 },
    'llm-apps':         { x: 0.93, y: 0.20 },
    'ts-js':            { x: 0.93, y: 0.31 },
    'nextjs-react':     { x: 0.93, y: 0.42 },
    'tailwind':         { x: 0.93, y: 0.70 },
    'data-integration': { x: 0.93, y: 0.81 }
};
const CONSTELLATION_NARROW_MQ = window.matchMedia('(max-width: 520px)');
let constellationMode = null;

function buildConstellation() {
    const narrow = CONSTELLATION_NARROW_MQ.matches;
    const PROJECTS = narrow ? CONSTELLATION_PROJECTS_NARROW : CONSTELLATION_PROJECTS;
    const TECH = narrow ? CONSTELLATION_TECH_NARROW : CONSTELLATION_TECH;
    const REST = narrow ? null : 'secretaria';
    constellationMode = narrow;
    const root = document.getElementById('constellation');
    if (!root) return;

    const nodes = getNodes();
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const NS = 'http://www.w3.org/2000/svg';
    const W = 1000, H = 500;

    const placed = { ...PROJECTS, ...TECH };
    const edges = GRAPH_EDGES.filter(([a, b]) =>
        (a in PROJECTS && b in TECH) ||
        (b in PROJECTS && a in TECH));

    root.innerHTML = '';
    root.setAttribute('aria-label', t('constellationLabel'));

    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('class', 'constellation-svg');
    root.appendChild(svg);

    const edgeEls = edges.map(([a, b]) => {
        const line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', placed[a].x * W);
        line.setAttribute('y1', placed[a].y * H);
        line.setAttribute('x2', placed[b].x * W);
        line.setAttribute('y2', placed[b].y * H);
        line.setAttribute('class', 'c-edge');
        line.style.setProperty('--i', edges.findIndex(e => e[0] === a && e[1] === b));
        line.dataset.a = a;
        line.dataset.b = b;
        svg.appendChild(line);
        return line;
    });

    // HTML buttons over the SVG so every node is keyboard- and touch-reachable.
    const layer = document.createElement('div');
    layer.className = 'c-nodes';
    root.appendChild(layer);

    const nodeEls = Object.entries(placed).map(([id, pos]) => {
        const isProject = id in PROJECTS;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'c-node ' + (isProject ? 'c-node--project' : 'c-node--tech') + (pos.x > 0.8 ? ' c-node--flip' : '');
        btn.dataset.id = id;
        btn.style.setProperty('--n', Object.keys(placed).indexOf(id));
        btn.style.left = `${pos.x * 100}%`;
        btn.style.top = `${pos.y * 100}%`;
        btn.style.setProperty('--d', `${(Object.keys(placed).indexOf(id) % 7) * -1.3}s`);
        btn.innerHTML = `<span class="c-dot"></span><span class="c-label">${escapeHtml(byId[id].label)}</span>`;
        layer.appendChild(btn);
        return btn;
    });

    function neighbours(id) {
        const set = new Set([id]);
        edges.forEach(([a, b]) => {
            if (a === id) set.add(b);
            if (b === id) set.add(a);
        });
        return set;
    }

    function light(id) {
        if (!id) {
            root.classList.remove('is-lit');
            nodeEls.forEach(el => el.classList.remove('is-on'));
            edgeEls.forEach(el => el.classList.remove('is-on'));
            return;
        }
        const on = neighbours(id);
        root.classList.add('is-lit');
        nodeEls.forEach(el => el.classList.toggle('is-on', on.has(el.dataset.id)));
        edgeEls.forEach(el => el.classList.toggle('is-on', el.dataset.a === id || el.dataset.b === id));
    }

    nodeEls.forEach(el => {
        const id = el.dataset.id;
        el.addEventListener('mouseenter', () => light(id));
        el.addEventListener('focus', () => light(id));
        el.addEventListener('mouseleave', () => light(REST));
        el.addEventListener('blur', () => light(REST));
        el.addEventListener('click', () => {
            light(id);
            openDetailPanel(id);
        });
    });

    // Resting state: the main project is lit so the idea is readable at once.
    light(REST);
    const ready = () => root.classList.add('is-ready');
    requestAnimationFrame(() => requestAnimationFrame(ready));
    setTimeout(ready, 150);
    if (!window.__constellationMQ) {
        window.__constellationMQ = true;
        CONSTELLATION_NARROW_MQ.addEventListener('change', () => buildConstellation());
    }
    attachConstellationMotion(root, nodeEls, edgeEls, placed, W, H);
}

// Parallax + magnet: nodes drift against the cursor at different depths and
// lean toward it when it is close; the edges follow every frame.
function attachConstellationMotion(root, nodeEls, edgeEls, placed, W, H) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = nodeEls.map((el, i) => ({
        el, id: el.dataset.id, x: 0, y: 0,
        depth: el.classList.contains('c-node--project') ? 1 : 0.4 + ((i * 37) % 7) / 10
    }));
    const byId = Object.fromEntries(items.map(it => [it.id, it]));
    let mx = null, my = null, px = 0, py = 0, raf = 0;

    function frame() {
        const r = root.getBoundingClientRect();
        let moving = false;
        items.forEach(it => {
            const bx = placed[it.id].x * r.width, by = placed[it.id].y * r.height;
            let tx = -px * 16 * it.depth, ty = -py * 12 * it.depth;
            if (mx !== null) {
                const dx = mx - (bx + tx), dy = my - (by + ty), d = Math.hypot(dx, dy) || 1;
                if (d < 200) {
                    const f = (1 - d / 200) * (it.depth >= 1 ? 12 : 20);
                    tx += dx / d * f; ty += dy / d * f;
                }
            }
            it.x += (tx - it.x) * 0.1;
            it.y += (ty - it.y) * 0.1;
            if (Math.abs(tx - it.x) > 0.05 || Math.abs(ty - it.y) > 0.05) moving = true;
            it.el.style.translate = `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px`;
        });
        edgeEls.forEach(l => {
            const a = byId[l.dataset.a], b = byId[l.dataset.b];
            l.setAttribute('x1', placed[l.dataset.a].x * W + a.x * W / r.width);
            l.setAttribute('y1', placed[l.dataset.a].y * H + a.y * H / r.height);
            l.setAttribute('x2', placed[l.dataset.b].x * W + b.x * W / r.width);
            l.setAttribute('y2', placed[l.dataset.b].y * H + b.y * H / r.height);
        });
        raf = moving ? requestAnimationFrame(frame) : 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    root.addEventListener('pointermove', (e) => {
        const r = root.getBoundingClientRect();
        mx = e.clientX - r.left; my = e.clientY - r.top;
        px = (mx / r.width - 0.5) * 2; py = (my / r.height - 0.5) * 2;
        kick();
    });
    root.addEventListener('pointerleave', () => { mx = my = null; px = py = 0; kick(); });
}
