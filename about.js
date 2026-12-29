// ---------------------------------------------------------------------------
// About me: one big statement, the stack as a small vector space you can
// query with the pointer, a short path, languages and the sky in Buenos Aires.
// ---------------------------------------------------------------------------

const ABOUT_COPY = {
    es: {
        big: 'Construyo productos de IA y SaaS de punta a punta.',
        space: 'Mi stack, como espacio vectorial',
        hint: 'Mové el cursor o tocá: se encienden las tecnologías más cercanas a tu consulta.',
        path: 'Recorrido',
        steps: [['Marzo 2024', 'Empiezo la Licenciatura en IA y Robótica', 'Universidad Empresarial Siglo 21'],
                ['Mayo 2024', 'AI Engineer & Full-Stack', 'Edisolutions'],
                ['Hoy', 'Estudio y construyo a la vez', 'Lo de la carrera va a proyectos reales']],
        day: 'Ahora es de día en mi escritorio', night: 'Ahora es de noche en mi escritorio'
    },
    en: {
        big: 'I build AI and SaaS products end to end.',
        space: 'My stack as a vector space',
        hint: 'Move the pointer or tap: the technologies closest to your query light up.',
        path: 'Path',
        steps: [['March 2024', 'Start the B.Sc. in AI & Robotics', 'Universidad Empresarial Siglo 21'],
                ['May 2024', 'AI Engineer & Full-Stack', 'Edisolutions'],
                ['Today', 'Studying and building at once', 'Coursework goes into real projects']],
        day: 'It is daytime at my desk', night: 'It is night at my desk'
    }
};

// name, x %, y %, is applied AI
const STACK_POINTS = [
    ['Python', 18, 14, 0], ['LLM apps', 52, 11, 1], ['RAG', 84, 18, 1],
    ['FastAPI', 16, 39, 0], ['LangGraph', 50, 36, 1], ['Vector search', 80, 43, 1],
    ['Flask', 21, 63, 0], ['REST APIs', 49, 61, 0], ['MCP', 83, 68, 1],
    ['PostgreSQL', 19, 87, 0], ['JWT · RBAC', 53, 85, 0], ['AWS', 82, 90, 0]
];

function aboutCards(pedro, edu) {
    const a = ABOUT_COPY[CURRENT_LANG === 'en' ? 'en' : 'es'];
    const e = escapeHtml;
    return `
        <p class="a-big reveal">${a.big.split(' ').slice(0, -3).map((w, i) => `<span style="--i:${i}">${e(w)}</span>`).join(' ')} <em>${a.big.split(' ').slice(-3).map((w, i) => `<span style="--i:${a.big.split(' ').length - 3 + i}">${e(w)}</span>`).join(' ')}</em></p>

        <div class="card a-space reveal">
            <h3>${e(a.space)}</h3>
            <p class="card-small">${e(a.hint)}</p>
            <div class="space">
                <svg class="space-lines" aria-hidden="true">${'<line></line>'.repeat(4)}</svg>
                <ul>${STACK_POINTS.map(([n, x, y, ai]) => `<li class="${ai ? 'ai' : ''}" style="left:${x}%;top:${y}%">${e(n)}</li>`).join('')}</ul>
                <span class="space-q" aria-hidden="true"></span>
            </div>
        </div>

        <div class="card a-path reveal">
            <h3>${e(a.path)}</h3>
            <ol>${a.steps.map(([when, what, where]) => `
                <li><time>${e(when)}</time><strong>${e(what)}</strong><span>${e(where)}</span></li>`).join('')}
            </ol>
        </div>

        <div class="card a-lang reveal">
            <h3>${e(t('aboutFactLanguages'))}</h3>
            <ul>${edu.detail.languages.map((l, i) => `
                <li><span><strong>${e(l.lang)}</strong><small>${e(l.level)}</small></span>
                <span class="d-bars" aria-hidden="true">${[1, 2, 3].map(n => `<i class="${n <= 3 - i ? 'on' : ''}"></i>`).join('')}</span></li>`).join('')}
            </ul>
        </div>

        <div class="card a-place reveal" data-day="${e(a.day)}" data-night="${e(a.night)}">
            <h3>${e(pedro.detail.location)}</h3>
            <p class="d-clock" data-tz="America/Argentina/Buenos_Aires">--:--</p>
            <p class="sky-text card-small"></p>
            <svg class="sky" viewBox="0 0 300 100" aria-hidden="true">
                <path d="M20 92 A130 80 0 0 1 280 92" fill="none"/>
                <line x1="0" y1="92" x2="300" y2="92"/>
                <circle class="orb-halo" r="20"/><circle class="orb" r="9"/>
            </svg>
        </div>`;
}

// The sun (or moon) sits on its arc according to Buenos Aires time.
function paintSky(card, hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const hour = h + m / 60;
    const day = hour >= 6 && hour < 19;
    const p = day ? (hour - 6) / 13 : ((hour - 19 + 24) % 24) / 11;
    const angle = Math.PI * (1 - p);
    const x = 150 + 130 * Math.cos(angle);
    const y = 92 - 80 * Math.sin(angle);
    card.querySelectorAll('circle').forEach(c => { c.setAttribute('cx', x); c.setAttribute('cy', y); });
    card.classList.toggle('night', !day);
    card.querySelector('.sky-text').textContent = day ? card.dataset.day : card.dataset.night;
}

let spaceFrame = 0;

function initSpace(root) {
    cancelAnimationFrame(spaceFrame);
    const space = root.querySelector('.space');
    if (!space) return;
    const card = space.closest('.card');
    const dot = space.querySelector('.space-q');
    const items = [...space.querySelectorAll('li')];
    const lines = [...space.querySelectorAll('line')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let target = null, idleAt = 0, x = 50, y = 50;

    const draw = () => {
        dot.style.left = `${x}%`;
        dot.style.top = `${y}%`;
        const w = space.clientWidth, h = space.clientHeight;
        const near = items
            .map((el, i) => ({ el, i, d: Math.hypot((STACK_POINTS[i][1] - x) * w, (STACK_POINTS[i][2] - y) * h) }))
            .sort((p, q) => p.d - q.d).slice(0, lines.length);
        items.forEach(el => el.classList.remove('hit'));
        near.forEach((n, k) => {
            n.el.classList.add('hit');
            lines[k].setAttribute('x1', `${x}%`);
            lines[k].setAttribute('y1', `${y}%`);
            lines[k].setAttribute('x2', `${STACK_POINTS[n.i][1]}%`);
            lines[k].setAttribute('y2', `${STACK_POINTS[n.i][2]}%`);
        });
    };

    const aim = (ev) => {
        const r = space.getBoundingClientRect();
        target = [(ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100];
        idleAt = performance.now() + 3000;
        if (still) { [x, y] = target; draw(); }
    };
    space.addEventListener('pointermove', aim);
    space.addEventListener('pointerdown', aim);
    draw();
    if (still) return;

    const loop = (now) => {
        spaceFrame = requestAnimationFrame(loop);
        if (!card.classList.contains('play')) return;
        const goal = now < idleAt && target ? target : [50 + 34 * Math.sin(now / 2600), 50 + 34 * Math.sin(now / 1700)];
        x += (goal[0] - x) * 0.08;
        y += (goal[1] - y) * 0.08;
        draw();
    };
    spaceFrame = requestAnimationFrame(loop);
}
