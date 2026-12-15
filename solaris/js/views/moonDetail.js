(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;
  const fmt = S.utils.format;
  const sh  = S.components.sectionHeading;
  const sb  = S.components.statBlock;

  let activeModel = null;

  function buildHero(moon, nextItem, baseRoute) {
    const sphereWrapper = el('div', { class: 'planet-hero__sphere', style: `--planet-color: ${moon.accentColor};` });
    
    const modelContainer = el('div', { 
      class: 'planet-3d-container', 
      style: 'width: 100%; height: 100%; position: absolute; inset: 0; cursor: grab; z-index: 2;' 
    });
    sphereWrapper.appendChild(modelContainer);

    setTimeout(() => {
      if (S.components.planet3D && modelContainer.isConnected) {
        activeModel = S.components.planet3D.create(modelContainer, moon.imageUrl, moon.accentColor, moon.id);
      }
    }, 100);

    const nextBtn = nextItem ? el('a', { 
      href: `${baseRoute}/${nextItem.id}`, 
      class: 'hero-nav-next',
      title: S.i18n.lang === 'vi' ? `Chuyển đến ${S.i18n.getName(nextItem)}` : `Go to ${S.i18n.getName(nextItem)}`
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

    return el('section', { class: 'planet-hero', style: `--planet-color: ${moon.accentColor};` }, [
      nextBtn,
      el('div', { class: 'container planet-hero__inner' }, [
        el('div', { class: 'planet-hero__visual', 'aria-hidden': 'true' }, [ el('div', { class: 'planet-hero__glow' }), sphereWrapper ]),
        el('div', { class: 'planet-hero__content' }, [
          el('p', { class: 'planet-hero__eyebrow' }, `${S.i18n.t('common.moon')} / ${moon.parentPlanet}`),
          el('h1', { class: 'planet-hero__title' }, S.i18n.getName(moon)),
          el('p', { class: 'planet-hero__vi' }, S.i18n.lang === 'vi' ? moon.name : moon.nameVi),
          el('p', { class: 'planet-hero__tagline' }, S.i18n.getData(moon, 'tagline')),
          el('p', { class: 'planet-hero__intro' }, S.i18n.getData(moon, 'intro')),
        ]),
      ]),
    ]);
  }

  function buildMetrics(moon) {
    const m = moon.metrics || {};
    let orbPeriod = '—';
    if (m.orbitalPeriod) {
      const isRetrograde = m.orbitalPeriod.value < 0;
      const tUnit = fmt.translateUnit(m.orbitalPeriod.unit || 'Earth days');
      const retro = S.i18n.lang === 'vi' ? ' (quay nghịch)' : ' (retrograde)';
      orbPeriod = `${Math.abs(m.orbitalPeriod.value)} ${tUnit}${isRetrograde ? retro : ''}`;
    }
    
    const blocks = [
      sb.create({ label: S.i18n.t('detail.orbits'), value: moon.parentPlanet }),
      m.diameter ? sb.create({ label: S.i18n.t('stat.diameter'), value: fmt.metric(m.diameter), note: S.i18n.note(m.diameter.note) }) : null,
      m.mass ? sb.create({ label: S.i18n.t('stat.mass'), value: fmt.metric(m.mass), note: S.i18n.note(m.mass.note) }) : null,
      m.gravity ? sb.create({ label: S.i18n.t('stat.gravity'), value: fmt.metric(m.gravity), note: S.i18n.note(m.gravity.note) }) : null,
      m.distanceFromParent ? sb.create({ label: S.i18n.lang === 'vi' ? 'Khoảng cách tới Sao mẹ' : 'Distance to Parent', value: fmt.metric(m.distanceFromParent), note: S.i18n.note(m.distanceFromParent.note) }) : null,
      m.orbitalPeriod ? sb.create({ label: S.i18n.t('stat.orbital'), value: orbPeriod, note: S.i18n.note(m.orbitalPeriod.note) }) : null,
    ].filter(Boolean);

    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Key Facts', title: S.i18n.t('detail.moonstats') }),
        el('div', { class: 'stat-grid', 'data-reveal': '' }, blocks),
      ]),
    ]);
  }

  function buildFacts(moon) {
    const f = S.i18n.getData(moon, 'facts');
    if (!f || !f.length) return null;
    const factsList = f.map(item => typeof item === 'string' ? { text: item } : item);
    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Trivia', title: S.i18n.t('detail.facts') }),
        el('ul', { class: 'facts-list', 'data-reveal': '' }, factsList.map((item) => el('li', { class: 'fact-item' }, item.text))),
      ]),
    ]);
  }

  function buildReferences(moon) {
    if (!moon.sources || !moon.sources.length) return null;
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Bibliography', title: S.i18n.t('detail.refs') }),
        el('ul', { class: 'references-list', 'data-reveal': '' }, moon.sources.map((s) => el('li', null, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.label)))),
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
          el('span', { class: 'nav-name' }, S.i18n.getName(prev))
        ])
      ]));
    } else {
      container.appendChild(el('div', { class: 'detail-nav-btn disabled' }));
    }

    if (next) {
      container.appendChild(el('a', { href: `${baseRoute}/${next.id}`, class: 'detail-nav-btn next' }, [
        el('div', { class: 'nav-text' }, [
          el('span', { class: 'nav-label' }, S.i18n.lang === 'vi' ? 'Tiếp theo' : 'Next'),
          el('span', { class: 'nav-name' }, S.i18n.getName(next))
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
    const sourceData = S.data.moons || [];
    const moon = sourceData.find((m) => m.id === id);
    if (!moon) return S.views.notFound.render({ error: `Moon "${id}" not found.` });

    if (S.components.cosmicBackground) S.components.cosmicBackground.initBg('moon', moon.accentColor, moon.id);

    document.title = `${S.i18n.getName(moon)} — SoLaR1s`;

    const index = sourceData.findIndex(m => m.id === id);
    const nextItem = index < sourceData.length - 1 ? sourceData[index + 1] : null;

    const navBar = buildNavigation(id, sourceData, '#/moons');

    return el('div', { class: 'planet-page' }, [
      buildHero(moon, nextItem, '#/moons'), 
      buildMetrics(moon), buildFacts(moon), buildReferences(moon), navBar
    ].filter(Boolean));
  }

  function destroy() {
    if (activeModel) {
      activeModel.destroy();
      activeModel = null;
    }
  }

  S.views.moonDetail = { render, destroy };
})();