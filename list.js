// ---------------------------------------------------------------------------
// List mode: manifesto, the stack (told by the core), projects, experience and
// contact. Built from data.js so both languages share one layout.
// ---------------------------------------------------------------------------

// Top to bottom, matching the five layers of the core.
const STACK_ORDER = ['ai-engineering', 'backend', 'data-integration', 'frontend', 'cloud-devops'];

const PROJECT_SHOTS = {
    'secretaria': ['secretaria-1', 'secretaria-2'],
    'edisolutions': ['edisolutions-1', 'edisolutions-2'],
    'mueble-libre': ['mueble-libre-1', 'mueble-libre-2']
};

function renderTagList(tags) {
    if (!tags || !tags.length) return '';
    return `<ul class="tag-list">${tags.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>`;
}

function buildListView() {
    const root = document.getElementById('list-view');
    const nodes = getNodes();
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const pedro = byId['pedro'];
    const edisolutions = byId['edisolutions'];
    const educacion = byId['educacion'];
    const contacto = byId['contacto'];
    const email = contacto.detail.channels.find(c => c.href.startsWith('mailto:'));
    const phone = contacto.detail.channels.find(c => c.href.startsWith('tel:'));
    const social = contacto.detail.channels.filter(c => c.href.startsWith('http'));

    const chipsFor = (s) => {
        const kids = nodes.filter(n => n.type === 'tech' && TECH_PARENT[n.id] === s.id);
        const own = kids.map(k => ({ id: k.id, label: k.label }));
        const extra = (s.detail.tags || [])
            .filter(label => !own.some(o => o.label.toLowerCase().includes(label.toLowerCase())))
            .map(label => ({ id: s.id, label }));
        return own.concat(extra).slice(0, 7);
    };

    const works = [
        { id: 'secretaria', name: 'SecretarIA', desc: byId['secretaria'].detail.desc, tags: byId['secretaria'].detail.tags },
        { id: 'edisolutions', name: 'Edisolutions', desc: edisolutions.detail.companyNote, tags: edisolutions.detail.tags },
        { id: 'mueble-libre', name: 'Mueble Libre', desc: byId['mueble-libre'].detail.desc, tags: byId['mueble-libre'].detail.tags }
    ];

    root.innerHTML = `
        <section id="manifesto" class="manifesto" aria-labelledby="manifesto-h">
            <div class="manifesto-pin">
                <h2 id="manifesto-h" class="journey-title">${escapeHtml(t('journeyTitle'))}</h2>
                <p class="journey-intro">${escapeHtml(t('journeyIntro'))}</p>
                <div class="journey">
                    <div class="journey-rail" aria-hidden="true"><span>0</span><i><b></b></i><span>1</span></div>
                    <ol class="journey-stages">
                        ${[1, 2, 3, 4, 5].map(n => `<li class="stage">${escapeHtml(t('stage' + n))}</li>`).join('')}
                    </ol>
                </div>
            </div>
        </section>

        <section id="assembly" class="assembly" aria-labelledby="stack-h">
            <div class="scene-pin">
                <div class="assembly-copy">
                    <h2 id="stack-h" class="display">${escapeHtml(t('stackTitle'))}</h2>
                    <p class="step-text">${escapeHtml(t('stackHint'))}</p>
                </div>
            </div>
        </section>

        <section id="stack" class="stack" aria-label="Stack">
            ${STACK_ORDER.map((id, i) => {
                const s = byId[id];
                return `
                <article class="step">
                    <div class="step-in">
                        <img class="step-still" src="assets/nucleo/capa-${i + 1}.webp" alt="">
                        <h3 class="step-title">${escapeHtml(s.detail.title)}</h3>
                        <p class="step-text">${escapeHtml(s.detail.text)}</p>
                        <div class="chips">
                            ${chipsFor(s).map(c => `<button type="button" class="chip" data-node="${c.id}" data-label="${escapeHtml(c.label)}" aria-pressed="false">${escapeHtml(c.label)}</button>`).join('')}
                        </div>
                        <p class="readout" aria-live="polite">${escapeHtml(t('skillsEmpty'))}</p>
                        <button class="link-btn" type="button" data-detail="${id}">${escapeHtml(t('showDetail'))}</button>
                    </div>
                </article>`;
            }).join('')}
        </section>

        <section id="projects" class="projects" aria-labelledby="projects-h">
            <div class="wrap">
                <h2 id="projects-h" class="display reveal">${escapeHtml(t('showTitle'))}</h2>
                <p class="sub reveal">${escapeHtml(t('showSub'))}</p>
                ${works.map(w => `
                <article class="work">
                    <div class="work-media">
                        ${PROJECT_SHOTS[w.id].map((n, k) => `<img src="assets/projects/${n}.jpg" width="1700" height="1062" loading="lazy" decoding="async" alt="${escapeHtml(t('shotAlt'))} ${w.name} (${k + 1}/2)">`).join('')}
                    </div>
                    <div class="work-info">
                        <h3 class="work-name reveal">${w.name}</h3>
                        <div class="reveal">
                            <p class="work-desc">${escapeHtml(w.desc)}</p>
                            ${renderTagList((w.tags || []).slice(0, 7))}
                            <button class="link-btn" type="button" data-detail="${w.id}">${escapeHtml(t('showDetail'))}</button>
                        </div>
                    </div>
                </article>`).join('')}
            </div>
        </section>

        <section id="experience" class="experience" aria-labelledby="experience-h">
            <div class="wrap split">
                <h2 id="experience-h" class="display reveal">${escapeHtml(t('expTitle'))}</h2>
                <div>
                    <h3 class="exp-role reveal">${escapeHtml(edisolutions.detail.title)}</h3>
                    <p class="exp-company reveal">${escapeHtml(edisolutions.detail.company)}. ${escapeHtml(edisolutions.detail.period)}</p>
                    <ul class="exp-list">
                        ${edisolutions.detail.bullets.map(b => `<li class="reveal">${escapeHtml(b)}</li>`).join('')}
                    </ul>
                </div>
            </div>
        </section>

        <section id="about" class="about" aria-labelledby="about-h">
            <div class="wrap split">
                <h2 id="about-h" class="display reveal">${escapeHtml(t('aboutTitle'))}</h2>
                <div>
                    <p class="about-lead reveal">${escapeHtml(pedro.detail.paragraphs[1])}</p>
                    <p class="about-body reveal">${escapeHtml(pedro.detail.paragraphs[2])}</p>
                    <dl class="facts">
                        <div class="reveal"><dt>${escapeHtml(t('aboutFactStudies'))}</dt><dd>${escapeHtml(educacion.detail.degree)}, ${escapeHtml(educacion.detail.institution)}. ${escapeHtml(educacion.detail.period)}</dd></div>
                        <div class="reveal"><dt>${escapeHtml(t('aboutFactLanguages'))}</dt><dd>${educacion.detail.languages.map(l => `${escapeHtml(l.lang)}: ${escapeHtml(l.level)}`).join('<br>')}</dd></div>
                        <div class="reveal"><dt>${escapeHtml(t('aboutFactLocation'))}</dt><dd>${escapeHtml(pedro.detail.location)}</dd></div>
                    </dl>
                </div>
            </div>
        </section>

        <section id="rebuild" class="rebuild" aria-label="${escapeHtml(t('rebuildTitle'))}">
            <div class="scene-pin"><p class="rebuild-copy">${escapeHtml(t('rebuildTitle'))}</p></div>
        </section>

        <section id="contact" class="contact" aria-labelledby="contact-h">
            <div class="contact-in">
                <h2 id="contact-h" class="contact-display reveal">${escapeHtml(t('contactDisplay'))}</h2>
                <p class="contact-line reveal">${escapeHtml(contacto.detail.intro)}</p>
                <a class="btn btn-accent mail reveal" href="${email.href}">${escapeHtml(email.label)}</a>
                <p class="contact-social reveal">
                    <a href="${phone.href}">${escapeHtml(phone.label)}</a>
                    ${social.map(c => `<a href="${c.href}" target="_blank" rel="noopener">${escapeHtml(c.label)}</a>`).join('')}
                    <a href="assets/CV_Pedro_Mesaglio.pdf" download>${escapeHtml(t('cvLabel'))}</a>
                </p>
            </div>
            <footer class="site-foot"><span>${escapeHtml(t('footerTag'))}</span><span>${escapeHtml(t('footerRights'))}</span></footer>
        </section>
    `;

    root.querySelectorAll('[data-detail]').forEach(btn => btn.addEventListener('click', () => openDetailPanel(btn.dataset.detail)));
    initReveal(root);
    initChips(root, nodes);
    document.querySelectorAll('.core-label').forEach((label, i) => { label.textContent = byId[STACK_ORDER[i]].detail.title; });
    measureCore();
    paintScenes();
    paintWords();
    paintShots();
}

// Entrance: heading, text, picture rise in turn as their section enters.
function initReveal(root) {
    const els = root.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('in'));
        return;
    }
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const siblings = [...entry.target.parentElement.querySelectorAll(':scope > .reveal')];
            const idx = Math.max(0, siblings.indexOf(entry.target));
            entry.target.style.transitionDelay = `${Math.min(idx, 4) * 70}ms`;
            entry.target.classList.add('in');
            io.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
}

// Live thing: choose a technology, read which projects it is really used in.
function initChips(root, nodes) {
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const usedBy = (id) => {
        const names = new Set();
        GRAPH_EDGES.forEach(([a, b]) => {
            const other = a === id ? b : b === id ? a : null;
            const n = other && byId[other];
            if (n && (n.type === 'project' || n.type === 'experience')) names.add(n.label);
        });
        return [...names];
    };

    root.querySelectorAll('.step').forEach(step => {
        const readout = step.querySelector('.readout');
        const chips = [...step.querySelectorAll('.chip')];
        chips.forEach(chip => chip.addEventListener('click', () => {
            const on = chip.getAttribute('aria-pressed') !== 'true';
            chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
            chip.setAttribute('aria-pressed', String(on));
            readout.classList.toggle('has-value', on);
            if (!on) { readout.textContent = t('skillsEmpty'); return; }
            const list = usedBy(chip.dataset.node);
            const joined = list.length > 1
                ? `${list.slice(0, -1).join(', ')} ${t('skillsAnd')} ${list[list.length - 1]}`
                : list[0] || '—';
            readout.textContent = t('skillsUsedIn').replace('{tech}', chip.dataset.label).replace('{list}', joined);
        }));
    });
}
