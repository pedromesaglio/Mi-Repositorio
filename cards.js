// ---------------------------------------------------------------------------
// Experience and About as cards, each with a small demo of the idea.
// Demo data is invented for illustration. Loops run only while on screen.
// ---------------------------------------------------------------------------

const CARD_COPY = {
    es: {
        note: 'Las demos son ilustrativas, con datos inventados.',
        titles: ['De la idea a producción', 'APIs con acceso por roles', 'Autoservicio por WhatsApp', 'AWS y PDFs seguros', 'Sin trabajos duplicados', 'Lo crítico, testeado'],
        ship: ['Backend', 'Frontend', 'Integraciones', 'Despliegue'], live: 'En producción',
        roles: ['Admin', 'Vecino'], ok: 'Lista completa del tenant', no: 'Sin permiso para este recurso',
        ask: '¿Cuánto debo?', answer: 'Tu saldo es $ 12.400. Te paso el resumen.', file: 'resumen.pdf', assistant: 'Asistente del consorcio', claim: 'Hay una pérdida de agua', logged: 'Reclamo cargado. Te aviso cuando haya novedades.',
        signed: 'enlace firmado', worker: 'Worker', done: 'procesado', skip: 'duplicado, se descarta',
        studying: 'Cursando', now: 'Hoy', local: 'hora local'
    },
    en: {
        note: 'Demos are illustrative and use made-up data.',
        titles: ['From idea to production', 'APIs with role-based access', 'Self-service on WhatsApp', 'AWS and secure PDFs', 'No duplicated jobs', 'Critical paths, tested'],
        ship: ['Backend', 'Frontend', 'Integrations', 'Deploy'], live: 'In production',
        roles: ['Admin', 'Resident'], ok: 'Full list for the tenant', no: 'Not allowed on this resource',
        ask: 'How much do I owe?', answer: 'Your balance is $ 12,400. Sending the statement.', file: 'statement.pdf', assistant: 'Building assistant', claim: 'There is a water leak', logged: 'Claim filed. I will keep you posted.',
        signed: 'signed link', worker: 'Worker', done: 'processed', skip: 'duplicate, dropped',
        studying: 'In progress', now: 'Now', local: 'local time'
    }
};

function cardCopy() { return CARD_COPY[CURRENT_LANG === 'en' ? 'en' : 'es']; }

function experienceCards(bullets) {
    const c = cardCopy();
    const e = escapeHtml;
    const demos = [
        `<div class="d-ship" aria-hidden="true">
            ${c.ship.map((s, i) => `<span class="d-row k${i + 1}"><i></i>${e(s)}</span>`).join('')}
            <span class="d-badge k5">${e(c.live)}</span>
        </div>`,
        `<div class="d-rbac">
            <div class="d-seg" role="group" aria-label="Rol">
                ${c.roles.map((r, i) => `<button type="button" data-role="${i}" aria-pressed="${i === 0}">${e(r)}</button>`).join('')}
            </div>
            <code class="d-req">GET /api/unidades</code>
            <p class="d-res" aria-live="polite"><b>200</b> <span>${e(c.ok)}</span></p>
        </div>`,
        `<div class="d-chat" aria-hidden="true">
            <span class="d-chat-head"><i></i>${e(c.assistant)}</span>
            <span class="d-msg me k1">${e(c.ask)}</span>
            <span class="d-msg bot k2">${e(c.answer)}</span>
            <span class="d-msg bot d-file k3"><i>PDF</i>${e(c.file)}</span>
            <span class="d-msg me k4">${e(c.claim)}</span>
            <span class="d-msg bot k5">${e(c.logged)}</span>
        </div>`,
        `<div class="d-aws" aria-hidden="true">
            <div class="d-url"><svg viewBox="0 0 12 14" width="10" height="12"><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="1" y="6" width="10" height="7" rx="1.6" fill="currentColor"/></svg>https:// · ${e(c.signed)}</div>
            <div class="d-path"><span>S3</span><span>Nginx · EC2</span><span>PDF</span><i class="d-doc"></i></div>
        </div>`,
        `<div class="d-jobs" aria-hidden="true">
            <code class="d-job">job #4821</code>
            <span class="d-worker k1"><b>${e(c.worker)} A</b><em>✓ ${e(c.done)}</em></span>
            <span class="d-worker dup k2"><b>${e(c.worker)} B</b><em>× ${e(c.skip)}</em></span>
        </div>`,
        `<pre class="d-term" aria-hidden="true"><span class="k1">$ pytest tests/bot</span>
<span class="k2">test_saldo .............. <b>PASSED</b></span>
<span class="k3">test_resumen_pdf ........ <b>PASSED</b></span>
<span class="k4">test_reclamo ............ <b>PASSED</b></span>
<span class="k5">test_emergencia ......... <b>PASSED</b></span></pre>`
    ];
    return bullets.slice(0, demos.length).map((b, i) => `
        <li class="card c${i + 1} reveal">
            <div class="card-demo">${demos[i]}</div>
            <div class="card-text"><h3>${e(c.titles[i])}</h3><p>${e(b)}</p></div>
        </li>`).join('');
}

function aboutCards(pedro, edu) {
    const c = cardCopy();
    const e = escapeHtml;
    const level = (i) => 3 - i; // languages are listed from strongest to weakest
    return `
        <div class="card a-lead reveal">
            <p class="about-lead">${e(pedro.detail.paragraphs[1])}</p>
        </div>
        <div class="card a-study reveal">
            <h3>${e(t('aboutFactStudies'))}</h3>
            <p><strong>${e(edu.detail.degree)}</strong><br>${e(edu.detail.institution)}</p>
            <div class="d-study" aria-hidden="true"><span>2024</span><i></i><span>${e(c.now)}</span></div>
            <p class="card-small">${e(edu.detail.period)}</p>
        </div>
        <div class="card a-lang reveal">
            <h3>${e(t('aboutFactLanguages'))}</h3>
            <ul>${edu.detail.languages.map((l, i) => `
                <li><span><strong>${e(l.lang)}</strong><small>${e(l.level)}</small></span>
                <span class="d-bars" aria-hidden="true">${[1, 2, 3].map(n => `<i class="${n <= level(i) ? 'on' : ''}"></i>`).join('')}</span></li>`).join('')}
            </ul>
        </div>
        <div class="card a-place reveal">
            <h3>${e(t('aboutFactLocation'))}</h3>
            <p class="d-clock" data-tz="America/Argentina/Buenos_Aires">--:--</p>
            <p><span class="d-pin" aria-hidden="true"></span>${e(pedro.detail.location)} · ${e(c.local)}</p>
        </div>
        <div class="card a-now reveal"><p>${e(pedro.detail.paragraphs[2])}</p></div>`;
}

let cardsClock = null;

function initCards(root) {
    const c = cardCopy();

    // Play each loop only while its card is visible.
    const cards = root.querySelectorAll('.card');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => entries.forEach(x => x.target.classList.toggle('play', x.isIntersecting)), { threshold: 0.2 });
        cards.forEach(el => io.observe(el));
    } else cards.forEach(el => el.classList.add('play'));

    // Role switch: the same request answers differently.
    root.querySelectorAll('.d-rbac').forEach(box => {
        const res = box.querySelector('.d-res');
        box.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
            const admin = btn.dataset.role === '0';
            box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            res.classList.toggle('denied', !admin);
            res.querySelector('b').textContent = admin ? '200' : '403';
            res.querySelector('span').textContent = admin ? c.ok : c.no;
        }));
    });

    const clock = root.querySelector('.d-clock');
    clearInterval(cardsClock);
    if (clock) {
        const fmt = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: clock.dataset.tz });
        const tick = () => { clock.textContent = fmt.format(new Date()); };
        tick();
        cardsClock = setInterval(tick, 15000);
    }
}
