// ---------------------------------------------------------------------------
// List mode: the page as a walk through an AI engineer's sky. Projects play out
// on screen first; the rest of the content follows on the same dark canvas.
// ---------------------------------------------------------------------------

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
    const skills = nodes.filter(n => n.type === 'skill');
    const email = contacto.detail.channels.find(c => c.href.startsWith('mailto:'));
    const phone = contacto.detail.channels.find(c => c.href.startsWith('tel:'));
    const social = contacto.detail.channels.filter(c => c.href.startsWith('http'));

    const showcase = [
        { id: 'secretaria', tab: t('tabSecretaria'), node: byId['secretaria'] },
        { id: 'edisolutions', tab: t('tabEdi'), node: edisolutions },
        { id: 'mueble-libre', tab: t('tabMueble'), node: byId['mueble-libre'] }
    ];
    const capDesc = (s) => s.id === 'edisolutions' ? `${edisolutions.detail.title} · ${edisolutions.detail.companyNote}` : s.node.detail.desc;

    const techChildren = (skillId) => nodes.filter(n => n.type === 'tech' && TECH_PARENT[n.id] === skillId);
    const chipsFor = (s) => {
        const kids = techChildren(s.id);
        if (kids.length) return kids.map(k => ({ id: k.id, label: k.label }));
        return (s.detail.tags || []).map(label => ({ id: s.id, label }));
    };

    const techBand = ['Python', 'FastAPI', 'LangGraph', 'RAG', 'LLM apps', 'Next.js', 'PostgreSQL', 'AWS', 'Docker', 'Redis', 'Celery'];
    const bandItems = techBand.map((w, i) => `<span class="band-item${i % 2 ? ' is-solid' : ''}">${escapeHtml(w)}</span><i class="band-dot"></i>`).join('');

    root.innerHTML = `
        <section id="projects" class="sec showcase" data-tone="violet" aria-labelledby="projects-h">
            <div class="wrap showcase-inner">
                <h2 id="projects-h" class="sec-title on-sky reveal">${t('showTitle')}</h2>
                <p class="sec-sub on-sky reveal">${t('showSub')}</p>

                <div class="stage reveal">
                    ${showcase.map((s) => `<div class="screen" data-screen="${s.id}">${screenMarkup(s.id, s.tab)}</div>`).join('')}
                </div>

                <div class="tabbar" role="tablist" aria-label="${escapeHtml(t('navProjects'))}">
                    ${showcase.map((s, i) => `
                        <button class="tab" role="tab" type="button" aria-selected="${i === 0}" data-tab="${s.id}">
                            <span>${escapeHtml(s.tab)}</span><i class="tab-progress"></i>
                        </button>`).join('')}
                </div>

                <div class="caps">
                    ${showcase.map((s, i) => `
                        <div class="cap" ${i ? 'hidden' : ''}>
                            <p class="cap-desc">${escapeHtml(capDesc(s))}</p>
                            ${renderTagList((s.node.detail.tags || []).slice(0, 7))}
                            <button class="link-btn" type="button" data-detail="${s.id}">${t('showDetail')}</button>
                        </div>`).join('')}
                </div>
            </div>
        </section>

        <div class="band" aria-hidden="true" data-tone="violet">
            <div class="band-track">${bandItems}${bandItems}</div>
        </div>

        <section id="about" class="sec about" data-tone="indigo" aria-labelledby="about-h">
            <div class="wrap">
                <h2 id="about-h" class="sec-title reveal">${t('aboutTitle')}</h2>
                <div class="bento about-bento">
                    <div class="card about-card reveal">
                        <p class="lead">${escapeHtml(pedro.detail.paragraphs[0])}</p>
                        <p class="body">${escapeHtml(pedro.detail.paragraphs[1])}</p>
                        <p class="body">${escapeHtml(pedro.detail.paragraphs[2])}</p>
                    </div>
                    <div class="glass tile tile-loc reveal">
                        <span class="tile-k">${t('aboutFactLocation')}</span>
                        <strong>${escapeHtml(pedro.detail.location)}</strong>
                    </div>
                    <div class="glass tile tile-study reveal">
                        <span class="tile-k">${t('aboutFactStudies')}</span>
                        <strong>${escapeHtml(educacion.detail.degree)}</strong>
                        <span class="tile-sub">${escapeHtml(educacion.detail.institution)} · ${escapeHtml(educacion.detail.period)}</span>
                    </div>
                    <div class="glass tile tile-lang reveal">
                        <span class="tile-k">${t('aboutFactLanguages')}</span>
                        <ul class="lang-list">${educacion.detail.languages.map(l => `<li><strong>${escapeHtml(l.lang)}</strong><span>${escapeHtml(l.level)}</span></li>`).join('')}</ul>
                    </div>
                </div>
            </div>
        </section>

        <section id="experience" class="sec experience" data-tone="blue" aria-labelledby="experience-h">
            <div class="wrap">
                <h2 id="experience-h" class="sec-title reveal">${t('expTitle')}</h2>
                <div class="bento exp-bento">
                    <figure class="glass exp-shot reveal"><img src="assets/projects/edisolutions-2.jpg" width="1700" height="1062" loading="lazy" decoding="async" alt="${escapeHtml(t('shotAlt'))} Edisolutions"></figure>
                    <div class="card exp-card reveal">
                        <div class="exp-head">
                            <div>
                                <p class="exp-role">${escapeHtml(edisolutions.detail.title)}</p>
                                <p class="exp-company">${escapeHtml(edisolutions.detail.company)} · ${escapeHtml(edisolutions.detail.companyNote)}</p>
                            </div>
                            <p class="exp-period">${escapeHtml(edisolutions.detail.period)}</p>
                        </div>
                        <ul class="exp-list">
                            ${edisolutions.detail.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
                        </ul>
                        ${renderTagList(edisolutions.detail.tags)}
                    </div>
                </div>
            </div>
        </section>

        <section id="skills" class="sec skills" data-tone="violet" aria-labelledby="skills-h">
            <div class="wrap">
                <h2 id="skills-h" class="sec-title reveal">${t('skillsTitle')}</h2>
                <p class="sec-sub reveal">${t('skillsLead')}</p>
                <p id="skills-readout" class="skills-readout reveal" aria-live="polite">${t('skillsEmpty')}</p>
                <div class="bento skills-bento">
                    ${skills.map((s, i) => `
                        <div class="${i === 0 ? 'card' : 'glass'} skill sk-${i} reveal">
                            <h3>${escapeHtml(s.detail.title)}</h3>
                            <p>${escapeHtml(s.detail.text)}</p>
                            <div class="chips">
                                ${chipsFor(s).map(c => `<button type="button" class="chip" data-node="${c.id}" data-label="${escapeHtml(c.label)}" aria-pressed="false">${escapeHtml(c.label)}</button>`).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </section>

        <section id="contact" class="contact" data-tone="dusk" aria-labelledby="contact-h">
            <div class="contact-in">
                <h2 id="contact-h" class="contact-display">${escapeHtml(t('contactDisplay'))}</h2>
                <p class="contact-line">${escapeHtml(contacto.detail.intro)}</p>
                <a class="mail-card" href="${email.href}">${escapeHtml(email.label)}</a>
                <div class="contact-foot">
                    <p><a href="${phone.href}">${escapeHtml(phone.label)}</a> · ${escapeHtml(pedro.detail.location)}</p>
                    <p class="contact-social">${social.map(c => `<a href="${c.href}" target="_blank" rel="noopener">${escapeHtml(c.label)}</a>`).join('')}<a href="assets/CV_Pedro_Mesaglio.pdf" download>${t('cvLabel')}</a></p>
                </div>
            </div>
        </section>

        <footer class="site-foot" data-tone="dusk">
            <p class="foot-name" aria-hidden="true">Pedro Mesaglio</p>
            <p>${t('footerTag')}</p>
            <p class="site-foot-year">${t('footerRights')}</p>
        </footer>
    `;

    initFxList();
    initReveal(root);
    initShowcase(root);
    initSkillsExplorer(root, nodes);
    if (window.initSky) initSky();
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
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
}

// Live thing: choose a technology, read which projects it is really used in.
function initSkillsExplorer(root, nodes) {
    const readout = root.querySelector('#skills-readout');
    const chips = [...root.querySelectorAll('.chip')];
    if (!readout) return;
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

    let current = null;
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            const same = current === chip;
            chips.forEach(c => { c.classList.remove('is-on'); c.setAttribute('aria-pressed', 'false'); });
            if (same) {
                current = null;
                readout.textContent = t('skillsEmpty');
                readout.classList.remove('has-value');
                return;
            }
            current = chip;
            chip.classList.add('is-on');
            chip.setAttribute('aria-pressed', 'true');
            const list = usedBy(chip.dataset.node);
            const joined = list.length > 1
                ? `${list.slice(0, -1).join(', ')} ${t('skillsAnd')} ${list[list.length - 1]}`
                : list[0] || '—';
            readout.textContent = t('skillsUsedIn').replace('{tech}', chip.dataset.label).replace('{list}', joined);
            readout.classList.add('has-value');
        });
    });
}
