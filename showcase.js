// ---------------------------------------------------------------------------
// Project showcase: one light "window" that walks through the three products,
// each with its own screen playing out (chat, agenda, document, search). The
// demos are CSS animations driven by a class; JS only picks the tab, restarts
// the demo and advances when the progress bar finishes.
// ---------------------------------------------------------------------------

const SHOWCASE_MS = 9000;

// Real screenshots of each product (taken from the running apps, public screens only).
const SHOWCASE_SHOTS = {
    'secretaria': ['secretaria-1', 'secretaria-2'],
    'edisolutions': ['edisolutions-1', 'edisolutions-2'],
    'mueble-libre': ['mueble-libre-1', 'mueble-libre-2']
};

function screenMarkup(id, label) {
    const names = SHOWCASE_SHOTS[id];
    return `
        <div class="shot-window">
            <div class="shot-bar" aria-hidden="true"><i></i><i></i><i></i><span>${escapeHtml(label)}</span></div>
            <div class="shots">
                ${names.map((n, i) => `<img class="shot${i === 0 ? ' is-on' : ''}" src="assets/projects/${n}.jpg" width="1700" height="1062" ${id === 'secretaria' && i === 0 ? '' : 'loading="lazy"'} decoding="async" alt="${escapeHtml(t('shotAlt'))} ${escapeHtml(label)} (${i + 1}/${names.length})">`).join('')}
            </div>
        </div>`;
}

function initShowcase(root) {
    const wrap = root.querySelector('.showcase');
    if (!wrap) return;
    const tabs = [...wrap.querySelectorAll('.tab')];
    const screens = [...wrap.querySelectorAll('.screen')];
    const caps = [...wrap.querySelectorAll('.cap')];
    const tabbar = wrap.querySelector('.tabbar');
    const autoplay = !FX_REDUCED;
    let idx = 0, inView = false, shotTimer = 0;

    function select(i) {
        idx = i;
        tabs.forEach((tab, n) => {
            const on = n === i;
            tab.classList.toggle('is-active', on);
            tab.setAttribute('aria-selected', String(on));
            tab.tabIndex = on ? 0 : -1;
            const bar = tab.querySelector('.tab-progress');
            bar.classList.remove('run');
            if (on && autoplay) { void bar.offsetWidth; bar.classList.add('run'); }
        });
        clearTimeout(shotTimer);
        screens.forEach((s, n) => {
            const on = n === i;
            s.classList.toggle('is-active', on);
            s.classList.remove('is-playing');
            const shots = [...s.querySelectorAll('.shot')];
            shots.forEach((img, k) => img.classList.toggle('is-on', k === 0));
            if (on) {
                void s.offsetWidth;
                s.classList.add('is-playing');
                if (autoplay && shots.length > 1) {
                    shotTimer = setTimeout(() => shots.forEach((img, k) => img.classList.toggle('is-on', k === 1)), SHOWCASE_MS / 2);
                }
            }
        });
        caps.forEach((c, n) => { c.hidden = n !== i; });
    }

    tabs.forEach((tab, n) => {
        tab.addEventListener('click', () => select(n));
        tab.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                const next = (n + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
                tabs[next].focus();
                select(next);
            }
        });
        tab.querySelector('.tab-progress').addEventListener('animationend', () => select((idx + 1) % tabs.length));
    });

    screens.forEach(s => s.addEventListener('click', () => {
        const shots = [...s.querySelectorAll('.shot')];
        const cur = shots.findIndex(x => x.classList.contains('is-on'));
        shots.forEach((img, k) => img.classList.toggle('is-on', k === (cur + 1) % shots.length));
    }));

    wrap.querySelectorAll('[data-detail]').forEach(btn => btn.addEventListener('click', () => openDetailPanel(btn.dataset.detail)));

    const setPaused = () => tabbar.classList.toggle('is-paused', !inView);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { inView = e.isIntersecting; setPaused(); }, { threshold: 0.35 }).observe(wrap.querySelector('.stage'));
    } else { inView = true; }

    select(0);
}
