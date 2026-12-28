// ---------------------------------------------------------------------------
// Motion layer. Everything here is transform / opacity / clip only, is skipped
// under prefers-reduced-motion, and never hides content if it fails to run.
// ---------------------------------------------------------------------------

const FX_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FX_FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Word-safe letter split: letters rise one by one, words never break mid-word.
function splitLetters(el, className) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    let n = 0;
    el.innerHTML = text.split(' ').map(word =>
        `<span class="word" aria-hidden="true">${[...word].map(ch => `<span class="${className}" style="--i:${n++}">${ch}</span>`).join('')}</span>`
    ).join(' ');
}

function initHeroLetters() {
    const name = document.getElementById('hero-name');
    if (!name) return;
    if (!FX_REDUCED) splitLetters(name, 'ch');
    const go = () => document.body.classList.add('is-loaded');
    requestAnimationFrame(() => requestAnimationFrame(go));
    setTimeout(go, 150);
}

// Section headings: each word is lifted out of a mask as the section enters.
// Inline emphasis (the cursive word) is kept and lifted as one piece.
function initTitles() {
    if (FX_REDUCED) return;
    document.querySelectorAll('.sec-title').forEach(el => {
        if (el.dataset.split) return;
        el.dataset.split = '1';
        el.setAttribute('aria-label', el.textContent);
        let i = 0;
        const out = [];
        el.childNodes.forEach(node => {
            if (node.nodeType === 3) {
                node.nodeValue.split(/\s+/).filter(Boolean).forEach(w => {
                    out.push(`<span class="mask" aria-hidden="true"><span class="mask-in" style="--i:${i++}">${escapeHtml(w)}</span></span>`);
                });
            } else {
                out.push(`<span class="mask" aria-hidden="true"><span class="mask-in" style="--i:${i++}">${node.outerHTML}</span></span>`);
            }
        });
        el.innerHTML = out.join(' ');
    });
}

// The showcase window leans a few degrees toward the cursor.
function initTilt() {
    if (FX_REDUCED || !FX_FINE) return;
    document.querySelectorAll('.showcase').forEach(zone => {
        if (zone.dataset.tilt) return;
        zone.dataset.tilt = '1';
        zone.addEventListener('pointermove', (e) => {
            const r = zone.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            zone.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`);
            zone.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`);
        });
        zone.addEventListener('pointerleave', () => {
            zone.style.setProperty('--ry', '0deg');
            zone.style.setProperty('--rx', '0deg');
        });
    });
}

// Chapter dots on the right edge: where you are, and a way to jump.
function initChapters() {
    let nav = document.getElementById('chapters');
    if (!nav) {
        nav = document.createElement('nav');
        nav.id = 'chapters';
        nav.className = 'chapters';
        document.body.appendChild(nav);
    }
    nav.setAttribute('aria-label', CURRENT_LANG === 'en' ? 'Chapters' : 'Capítulos');
    const items = [
        ['top', CURRENT_LANG === 'en' ? 'Home' : 'Inicio'],
        ['projects', t('navProjects')],
        ['about', t('navAbout')],
        ['experience', t('navExperience')],
        ['skills', t('navSkills')],
        ['contact', t('navContact')]
    ];
    nav.innerHTML = items.map(([id, label]) =>
        `<a href="#${id}" data-ch="${id}"><span class="chapter-label">${escapeHtml(label)}</span><span class="chapter-dot"></span></a>`).join('');
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const top = target.id === 'top' ? 0 : target.getBoundingClientRect().top + window.pageYOffset - 56;
        window.scrollTo({ top, behavior: FX_REDUCED ? 'auto' : 'smooth' });
    }));

    if (window.__chScroll) window.removeEventListener('scroll', window.__chScroll);
    const ids = items.map(i => i[0]);
    window.__chScroll = () => {
        if (document.body.dataset.mode !== 'list') { nav.hidden = true; return; }
        nav.hidden = false;
        let current = 'top';
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el && window.pageYOffset >= el.offsetTop - window.innerHeight * 0.45) current = id;
        });
        nav.querySelectorAll('a').forEach(a => a.classList.toggle('is-current', a.dataset.ch === current));
        nav.classList.toggle('on-light', current === 'contact');
    };
    window.addEventListener('scroll', window.__chScroll, { passive: true });
    window.__chScroll();
}

// A soft dot that trails the cursor and swells over anything you can press.
function initCursor() {
    if (FX_REDUCED || !FX_FINE || document.getElementById('cursor')) return;
    const dot = document.createElement('div');
    dot.id = 'cursor';
    dot.className = 'cursor';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const loop = () => {
        cx += (x - cx) * 0.2;
        cy += (y - cy) * 0.2;
        dot.style.transform = `translate(${cx}px, ${cy}px)`;
        raf = (Math.abs(x - cx) > 0.1 || Math.abs(y - cy) > 0.1) ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener('pointermove', (e) => {
        x = e.clientX; y = e.clientY;
        document.body.classList.add('has-cursor');
        if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
        dot.classList.toggle('is-link', !!e.target.closest('a, button, .c-node, .chip'));
    });
    document.addEventListener('pointerleave', () => document.body.classList.remove('has-cursor'));
}

function initFxStatic() {
    initHeroLetters();
    initCursor();
}

function initFxList() {
    initTitles();
    initTilt();
    initChapters();
}
