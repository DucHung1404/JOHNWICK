(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;
  const sh = S.components.sectionHeading;
  const sb = S.components.statBlock;

  function buildHero(m, nextItem, baseRoute) {
    const desc = S.i18n.lang === 'vi' && S.i18n.dataTranslations.vi[m.id] ? S.i18n.dataTranslations.vi[m.id].description : m.description;
    const visual = el('div', { class: 'planet-hero__visual', 'aria-hidden': 'true' }, [el('div', { class: 'planet-hero__glow' })]);
    if (m.imageUrl) {
      const imgWrap = el('div', { class: 'mission-hero__img-wrapper' });
      imgWrap.appendChild(el('img', { src: m.imageUrl, alt: m.name, class: 'mission-hero__img' }));
      visual.appendChild(imgWrap);
    }

    const nextBtn = nextItem ? el('a', { 
      href: `${baseRoute}/${nextItem.id}`, 
      class: 'hero-nav-next',
      title: S.i18n.lang === 'vi' ? `Chuyển đến ${nextItem.name}` : `Go to ${nextItem.name}`
    }) : null;

    if (nextBtn) {
      nextBtn.innerHTML = `
        <span>${S.i18n.lang === 'vi' ? 'Tiếp theo' : 'Next'}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      `;
    }

    return el('section', { class: 'planet-hero', style: `--planet-color: ${m.color};` }, [
      nextBtn,
      el('div', { class: 'container planet-hero__inner' }, [
        visual,
        el('div', { class: 'planet-hero__content' }, [
          el('p', { class: 'planet-hero__eyebrow' }, `${m.agency} · ${m.launchYear}`),
          el('h1', { class: 'planet-hero__title' }, m.name),
          el('p', { class: 'planet-hero__vi' }, m.type),
          el('p', { class: 'planet-hero__tagline' }, m.target),
          el('p', { class: 'planet-hero__intro' }, desc),
        ]),
      ]),
    ]);
  }

  function buildStats(m) {
    const blocks = [
      sb.create({ label: S.i18n.lang === 'vi' ? 'Cơ quan' : 'Agency', value: m.agency }),
      sb.create({ label: S.i18n.lang === 'vi' ? 'Năm phóng' : 'Launch Year', value: String(m.launchYear) }),
      sb.create({ label: S.i18n.lang === 'vi' ? 'Trạng thái' : 'Status', value: m.status }),
      sb.create({ label: S.i18n.lang === 'vi' ? 'Loại' : 'Type', value: m.type }),
      sb.create({ label: S.i18n.lang === 'vi' ? 'Mục tiêu' : 'Target', value: m.target }),
    ];
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Mission Profile', title: S.i18n.lang === 'vi' ? 'Thông tin Sứ mệnh' : 'Key Information' }),
        el('div', { class: 'stat-grid', 'data-reveal': '' }, blocks),
      ]),
    ]);
  }

  function buildHighlights(m) {
    const h = (S.i18n.lang === 'vi' && S.i18n.dataTranslations.vi[m.id] ? S.i18n.dataTranslations.vi[m.id].highlights : m.highlights) || [];
    if (!h.length) return null;
    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Achievements', title: S.i18n.lang === 'vi' ? 'Thành tựu' : 'Mission Highlights' }),
        el('ul', { class: 'highlights-list', 'data-reveal': '' }, h.map((item) => el('li', { class: 'highlight-item' }, item))),
      ]),
    ]);
  }

  function buildFacts(m) {
    const f = (S.i18n.lang === 'vi' && S.i18n.dataTranslations.vi[m.id] ? S.i18n.dataTranslations.vi[m.id].facts : m.facts) || [];
    if (!f.length) return null;
    const factsList = f.map(item => typeof item === 'string' ? { text: item } : item);
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Trivia', title: S.i18n.t('detail.facts') }),
        el('ul', { class: 'facts-list', 'data-reveal': '' }, factsList.map((item) => el('li', { class: 'fact-item' }, item.text))),
      ]),
    ]);
  }

  function buildReferences(m) {
    if (!m.sources || !m.sources.length) return null;
    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Bibliography', title: S.i18n.t('detail.refs') }),
        el('ul', { class: 'references-list', 'data-reveal': '' }, m.sources.map((s) => el('li', null, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.label)))),
      ]),
    ]);
  }

  function buildNavigation(currentId, items, baseRoute) {
    const index = items.findIndex(item => item.id === currentId);
    if (index === -1) return null;
    const prev = index > 0 ? items[index - 1] : null;
    const next = index < items.length - 1 ? items[index + 1] : null;
    if (!prev && !next) return null;

    const container = el('div', { class: 'detail-navigation' });
    if (prev) {
      container.appendChild(el('a', { href: `${baseRoute}/${prev.id}`, class: 'detail-nav-btn prev' }, [
        el('span', { class: 'nav-arrow' }, '←'),
        el('div', { class: 'nav-text' }, [
          el('span', { class: 'nav-label' }, S.i18n.lang === 'vi' ? 'Trước' : 'Previous'),
          el('span', { class: 'nav-name' }, prev.name)
        ])
      ]));
    } else {
      container.appendChild(el('div', { class: 'detail-nav-btn disabled' }));
    }

    if (next) {
      container.appendChild(el('a', { href: `${baseRoute}/${next.id}`, class: 'detail-nav-btn next' }, [
        el('div', { class: 'nav-text' }, [
          el('span', { class: 'nav-label' }, S.i18n.lang === 'vi' ? 'Tiếp theo' : 'Next'),
          el('span', { class: 'nav-name' }, next.name)
        ]),
        el('span', { class: 'nav-arrow' }, '→')
      ]));
    } else {
      container.appendChild(el('div', { class: 'detail-nav-btn disabled' }));
    }
    return container;
  }

  function render(params) {
    const id = params && params.id;
    const sourceData = S.data.missions || [];
    const m = sourceData.find((x) => x.id === id);
    if (!m) return S.views.notFound.render({ error: `Mission "${id}" not found.` });

    if (S.components.cosmicBackground) S.components.cosmicBackground.initBg('mission', m.color);

    document.title = `${m.name} — SoLaR1s`;
    
    const index = sourceData.findIndex(x => x.id === id);
    const nextItem = index < sourceData.length - 1 ? sourceData[index + 1] : null;

    const navBar = buildNavigation(id, sourceData, '#/missions');

    return el('div', { class: 'planet-page' }, [
      buildHero(m, nextItem, '#/missions'), 
      buildStats(m), buildHighlights(m), buildFacts(m), buildReferences(m), navBar
    ].filter(Boolean));
  }

  S.views.missionDetail = { render };
})();