// ---------------------------------------------------------------------------
// App shell: mode toggle (graph/list), detail panel open/close + focus
// management, list-mode scrollspy, initial boot.
// ---------------------------------------------------------------------------

let lastFocusedNode = null;

function openDetailPanel(nodeId) {
    const node = getNodes().find(n => n.id === nodeId);
    if (!node) return;

    lastFocusedNode = document.activeElement;

    const panel = document.getElementById('detail-panel');
    const body = document.getElementById('detail-panel-body');
    body.innerHTML = renderNodeDetail(node);

    panel.classList.add('open');
    document.getElementById('detail-backdrop').classList.add('visible');
    document.getElementById('panel-close-btn').focus();

    if (document.body.dataset.mode === 'graph') {
        setHighlight(nodeId);
    }
}

function closeDetailPanel() {
    document.getElementById('detail-panel').classList.remove('open');
    document.getElementById('detail-backdrop').classList.remove('visible');
    if (document.body.dataset.mode === 'graph') {
        setHighlight(null);
    }
    if (lastFocusedNode) {
        lastFocusedNode.focus();
        lastFocusedNode = null;
    }
}

function setMode(mode) {
    document.body.dataset.mode = mode;
    const graphView = document.getElementById('graph-view');
    const listView = document.getElementById('list-view');
    const hero = document.getElementById('top');
    const toggleBtn = document.getElementById('mode-toggle');
    const listNav = document.getElementById('list-nav');

    if (mode === 'graph') {
        graphView.hidden = false;
        listView.hidden = true;
        hero.hidden = true;
        listNav.hidden = true;
        closeMenu();
        toggleBtn.textContent = t('modeToList');
        window.scrollTo(0, 0);
        renderGraph();
    } else {
        graphView.hidden = true;
        listView.hidden = false;
        hero.hidden = false;
        listNav.hidden = false;
        toggleBtn.textContent = t('modeToGraph');
        teardownGraph();
    }
}

function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
        el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelector('.lang-toggle-label').textContent = t('langSwitchTo');
    document.documentElement.lang = CURRENT_LANG;
    document.getElementById('panel-close-btn').setAttribute('aria-label', t('navClose'));
}

function setLang(lang) {
    if (lang === CURRENT_LANG) return;
    CURRENT_LANG = lang;
    try {
        localStorage.setItem('lang', lang);
    } catch (e) {
        // localStorage unavailable (private mode, etc.) — language just won't persist
    }

    closeDetailPanel();
    applyTranslations();
    buildListView();
    buildConstellation();
    setMode(document.body.dataset.mode);
}

function initLangToggle() {
    document.getElementById('lang-toggle').addEventListener('click', () => {
        setLang(CURRENT_LANG === 'en' ? 'es' : 'en');
    });
}

function initModeToggle() {
    const toggleBtn = document.getElementById('mode-toggle');
    toggleBtn.addEventListener('click', () => {
        const next = document.body.dataset.mode === 'graph' ? 'list' : 'graph';
        const go = () => { setMode(next); initChapters(); };
        if (document.startViewTransition && !FX_REDUCED) {
            document.startViewTransition(go);
        } else {
            go();
        }
    });
}

function initPanel() {
    document.getElementById('panel-close-btn').addEventListener('click', closeDetailPanel);
    document.getElementById('detail-backdrop').addEventListener('click', closeDetailPanel);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('detail-panel').classList.contains('open')) {
            closeDetailPanel();
        }
    });
}

function closeMenu() {
    const nav = document.getElementById('list-nav');
    const btn = document.getElementById('menu-toggle');
    nav.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
}

function initMenu() {
    const btn = document.getElementById('menu-toggle');
    btn.addEventListener('click', () => {
        const open = !document.getElementById('list-nav').classList.contains('is-open');
        document.getElementById('list-nav').classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('menu-open', open);
    });
}

function initListNav() {
    document.querySelectorAll('.list-nav-link, .nav-brand, .text-link[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            closeMenu();
            const top = target.id === 'top' ? 0 : target.getBoundingClientRect().top + window.pageYOffset - 56;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    const header = document.getElementById('app-header');
    let lastY = 0;
    const onScroll = () => {
        const y = window.pageYOffset;
        header.classList.toggle('is-scrolled', y > window.innerHeight * 0.6);
        // Goes away while reading downward, returns the moment you scroll up.
        const goingDown = y > lastY + 4;
        const goingUp = y < lastY - 4;
        if (goingDown && y > window.innerHeight * 0.8 && !document.body.classList.contains('menu-open')) header.classList.add('is-hidden');
        else if (goingUp || y < window.innerHeight * 0.8) header.classList.remove('is-hidden');
        lastY = y;
        if (document.body.dataset.mode !== 'list') return;
        const sections = document.querySelectorAll('#list-view section[id]');
        let current = '';
        sections.forEach(section => {
            if (y >= section.offsetTop - 160) current = section.id;
        });
        document.querySelectorAll('.list-nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

// Browsers without scroll-driven animations: scale the wordmark by hand.
function initWordmark() {
    if (window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const name = document.getElementById('hero-name');
    const update = () => {
        const p = Math.min(1, Math.max(0, window.pageYOffset / window.innerHeight));
        name.style.transform = `scale(${1 - p * 0.06})`;
    };
    window.addEventListener('scroll', () => window.requestAnimationFrame(update), { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
    try {
        const savedLang = localStorage.getItem('lang');
        if (savedLang === 'en' || savedLang === 'es') CURRENT_LANG = savedLang;
    } catch (e) {
        // localStorage unavailable — default language stands
    }

    applyTranslations();
    buildListView();
    buildConstellation();
    initModeToggle();
    initLangToggle();
    initPanel();
    initMenu();
    initListNav();
    initWordmark();
    initFxStatic();
    if (window.initSky) initSky();

    setMode('list');
});
