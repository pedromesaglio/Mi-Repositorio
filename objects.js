// The things on the desk. Each one drifts away from the cursor, can be dragged,
// and does its own thing when touched. Screen texts are invented examples.
const DESK_OBJECTS = {
    es: {
        mac: { name: 'La Mac: escribir código', lines: ['# agente de turnos', 'agente = Agente(modelo="claude")', 'agente.usar(agenda, whatsapp)', '', 'async def atender(mensaje):', '    plan = await agente.pensar(mensaje)', '    return reglas.validar(plan)', '✓ 12 tests OK'] },
        iphone: { name: 'El iPhone: mensajes de un bot', chat: [['in', 'Hola, quiero un turno'], ['out', 'Tengo jueves 10:30 o viernes 16:00'], ['in', 'Jueves'], ['out', 'Listo, turno confirmado ✓']], title: 'Asistente · ejemplo' },
        chip: { name: 'El chip: inferencia', tag: 'inferencia…', done: '✓ respuesta en 0,8 s' },
        teclado: { name: 'El teclado' },
    },
    en: {
        mac: { name: 'The Mac: write code', lines: ['# booking agent', 'agent = Agent(model="claude")', 'agent.use(calendar, whatsapp)', '', 'async def handle(message):', '    plan = await agent.think(message)', '    return rules.validate(plan)', '✓ 12 tests passed'] },
        iphone: { name: 'The iPhone: bot messages', chat: [['in', 'Hi, I need an appointment'], ['out', 'Thursday 10:30 or Friday 4pm?'], ['in', 'Thursday'], ['out', 'Done, you are booked ✓']], title: 'Assistant · example' },
        chip: { name: 'The chip: inference', tag: 'inferring…', done: '✓ answered in 0.8 s' },
        teclado: { name: 'The keyboard' },
    },
};
const deskTimers = {};

function deskLang() { return DESK_OBJECTS[document.documentElement.lang === 'en' ? 'en' : 'es']; }

function deskPlay(id, el) {
    const text = deskLang()[id];
    deskTimers[id]?.forEach(clearTimeout);
    deskTimers[id] = [];
    const later = (ms, fn) => deskTimers[id].push(setTimeout(fn, FX_REDUCED ? 0 : ms));
    el.classList.add('is-busy');

    if (id === 'mac') {
        const out = el.querySelector('.obj-screen code');
        const full = text.lines.join('\n');
        if (FX_REDUCED) { out.textContent = full; return; }
        out.textContent = '';
        for (let i = 1; i <= full.length; i++) later(i * 16, () => { out.textContent = full.slice(0, i); });
        later(full.length * 16, () => el.classList.remove('is-busy'));
    } else if (id === 'iphone') {
        const chat = el.querySelector('.chat');
        chat.innerHTML = `<b>${escapeHtml(text.title)}</b>`;
        text.chat.forEach(([who, msg], i) => later(i * 750, () => {
            const p = document.createElement('p');
            p.className = 'bubble is-' + who; p.textContent = msg;
            chat.appendChild(p);
        }));
        later(text.chat.length * 750, () => el.classList.remove('is-busy'));
    } else if (id === 'chip') {
        const tag = el.querySelector('.obj-tag');
        tag.textContent = text.tag;
        const r = el.getBoundingClientRect();
        window.deskWave?.(r.left + r.width / 2, r.top + r.height / 2);
        later(900, () => { tag.textContent = text.done; });
        later(2600, () => el.classList.remove('is-busy'));
    } else {
        later(1400, () => el.classList.remove('is-busy'));
        const mac = document.querySelector('[data-obj="mac"]');
        if (mac && !mac.classList.contains('is-busy')) deskPlay('mac', mac);
    }
}

function initObjects() {
    const hero = document.getElementById('top');
    const els = [...hero.querySelectorAll('.obj')];
    const mouse = { x: -9999, y: -9999 };
    const state = els.map(el => ({ el, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, dx: 0, dy: 0, drag: null }));
    let raf = 0;

    function step() {
        raf = 0;
        let moving = false;
        state.forEach(s => {
            const box = s.el.getBoundingClientRect();
            const cx = box.left + box.width / 2 - s.x + s.dx, cy = box.top + box.height / 2 - s.y + s.dy;
            const ox = cx - mouse.x, oy = cy - mouse.y;
            const dist = Math.hypot(ox, oy) || 1;
            const reach = Math.max(box.width, box.height) * 0.8;
            // a gentle push away from the cursor, with a little twist
            const push = s.drag || FX_REDUCED ? 0 : clamp(1 - dist / reach, 0, 1) * 12;
            const tx = s.dx + (ox / dist) * push, ty = s.dy + (oy / dist) * push;
            const tr = (ox / dist) * push * 0.18;
            const k = s.drag ? 0.45 : 0.07, damp = s.drag ? 0.45 : 0.8;
            s.vx = (s.vx + (tx - s.x) * k) * damp;
            s.vy = (s.vy + (ty - s.y) * k) * damp;
            s.vr = (s.vr + ((s.drag ? clamp(s.vx * 0.5, -10, 10) : tr) - s.r) * 0.08) * 0.8;
            s.x += s.vx; s.y += s.vy; s.r += s.vr;
            s.el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${s.r}deg)`;
            if (Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.vr) > 0.02 || Math.abs(tx - s.x) > 0.3) moving = true;
        });
        if (moving) wake();
    }
    function wake() { if (!raf) raf = requestAnimationFrame(step); }

    hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; wake(); } });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; wake(); });

    state.forEach(s => {
        const id = s.el.dataset.obj;
        s.el.setAttribute('aria-label', deskLang()[id].name);
        s.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !s.el.classList.contains('is-busy')) deskPlay(id, s.el); });
        s.el.addEventListener('pointerdown', (e) => {
            s.drag = { x: e.clientX - s.dx, y: e.clientY - s.dy, moved: false };
            s.el.setPointerCapture(e.pointerId);
            s.el.classList.add('is-held');
        });
        s.el.addEventListener('pointermove', (e) => {
            if (!s.drag) return;
            s.dx = e.clientX - s.drag.x; s.dy = e.clientY - s.drag.y;
            s.drag.moved = true;
            wake();
        });
        const drop = () => { s.drag = null; s.el.classList.remove('is-held'); wake(); };
        s.el.addEventListener('pointerup', drop);
        s.el.addEventListener('pointercancel', drop);
        s.el.addEventListener('click', () => deskPlay(id, s.el));
    });

    // Screens start switched on, so nobody has to guess they react.
    els.forEach((el, i) => { if (el.dataset.obj === 'mac' || el.dataset.obj === 'iphone') setTimeout(() => deskPlay(el.dataset.obj, el), 1100 + i * 300); });
}
