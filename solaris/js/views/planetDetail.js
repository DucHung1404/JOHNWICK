(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;
  const fmt = S.utils.format;
  const sh  = S.components.sectionHeading;
  const sb  = S.components.statBlock;

  let activeModel = null;

  function formatTemp(tempObj) {
    if (!tempObj) return '—';
    const isVi = S.i18n.lang === 'vi';
    const parts = [];
    if (tempObj.avg) parts.push(`${isVi ? 'TB' : 'avg'} ${fmt.metric(tempObj.avg)}`);
    if (tempObj.min) parts.push(`${isVi ? 'thấp nhất' : 'min'} ${fmt.metric(tempObj.min)}`);
    if (tempObj.max) parts.push(`${isVi ? 'cao nhất' : 'max'} ${fmt.metric(tempObj.max)}`);
    return parts.length ? parts.join(' / ') : '—';
  }

  function formatRotation(rotObj) {
    if (!rotObj) return '—';
    const isRetrograde = rotObj.value < 0;
    const v = Math.abs(rotObj.value);
    const num = v >= 1000 ? fmt.number(v) : v.toString();
    const unit = rotObj.unit || 'hours';
    const tUnit = fmt.translateUnit(unit);
    const retro = S.i18n.lang === 'vi' ? ' (quay nghịch)' : ' (retrograde)';
    return `${num} ${tUnit}${isRetrograde ? retro : ''}`;
  }

  function metricBlock(labelKey, m, formatter) {
    if (!m) return null;
    return sb.create({ label: S.i18n.t(labelKey), value: formatter ? formatter(m) : fmt.metric(m), note: S.i18n.note(m.note) });
  }

  function buildHero(planet, nextItem, baseRoute) {
    const sphereWrapper = el('div', { class: 'planet-hero__sphere', style: `--planet-color: ${planet.accentColor};` });
    
    const modelContainer = el('div', { 
      class: 'planet-3d-container', 
      style: 'width: 100%; height: 100%; position: absolute; inset: 0; cursor: grab; z-index: 2;' 
    });
    sphereWrapper.appendChild(modelContainer);

    setTimeout(() => {
      if (S.components.planet3D && modelContainer.isConnected) {
        activeModel = S.components.planet3D.create(modelContainer, planet.imageUrl, planet.accentColor, planet.id);
      }
    }, 100);

    const nextBtn = nextItem ? el('a', { 
      href: `${baseRoute}/${nextItem.id}`, 
      class: 'hero-nav-next',
      title: S.i18n.lang === 'vi' ? `Chuyển đến ${S.i18n.getName(nextItem)}` : `Go to ${S.i18n.getName(nextItem)}`
    }) : null;

    // SỬ DỤNG INNERHTML ĐỂ VẼ SVG
    if (nextBtn) {
      nextBtn.innerHTML = `
        <span>${S.i18n.lang === 'vi' ? 'Tiếp theo' : 'Next'}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      `;
    }

    return el('section', { class: 'planet-hero', style: `--planet-color: ${planet.accentColor};` }, [
      nextBtn,
      el('div', { class: 'container planet-hero__inner' }, [
        el('div', { class: 'planet-hero__visual', 'aria-hidden': 'true' }, [ el('div', { class: 'planet-hero__glow' }), sphereWrapper ]),
        el('div', { class: 'planet-hero__content' }, [
          el('p', { class: 'planet-hero__eyebrow' }, `${S.i18n.t('common.planet')} ${planet.orderFromSun}`),
          el('h1', { class: 'planet-hero__title' }, S.i18n.getName(planet)),
          el('p', { class: 'planet-hero__vi' }, S.i18n.lang === 'vi' ? planet.name : planet.nameVi),
          el('p', { class: 'planet-hero__tagline' }, S.i18n.getData(planet, 'tagline')),
          el('p', { class: 'planet-hero__intro' }, S.i18n.getData(planet, 'intro')),
        ]),
      ]),
    ]);
  }

  function buildMetrics(planet) {
    const m = planet.metrics || {};
    const blocks = [
      metricBlock('stat.distance', m.distanceFromSun), metricBlock('stat.diameter', m.diameter),
      metricBlock('stat.mass', m.mass), metricBlock('stat.gravity', m.gravity), metricBlock('stat.escape', m.escapeVelocity),
      m.surfaceTemp ? sb.create({ label: S.i18n.t('stat.temp'), value: formatTemp(m.surfaceTemp), note: S.i18n.note(m.surfaceTemp.note) }) : null,
      m.rotationPeriod ? sb.create({ label: S.i18n.t('stat.rotation'), value: formatRotation(m.rotationPeriod), note: S.i18n.note(m.rotationPeriod.note) }) : null,
      metricBlock('stat.orbital', m.orbitalPeriod),
      m.moons ? sb.create({ label: S.i18n.t('stat.moons'), value: fmt.number(m.moons.value), note: S.i18n.note(m.moons.note) }) : null,
      metricBlock('stat.axial', m.axialTilt),
    ].filter(Boolean);

    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Key Facts', title: S.i18n.t('detail.stats') }),
        el('div', { class: 'stat-grid', 'data-reveal': '' }, blocks),
      ]),
    ]);
  }

  function buildAtmosphere(planet) {
    const a = planet.atmosphere;
    if (!a || !a.composition || !a.composition.length) return null;
    const transNote = S.i18n.getData(planet, 'atmosphereNote');
    const note = transNote || a.note;

    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: S.i18n.t('detail.chemistry'), title: S.i18n.t('detail.atmosphere'), lede: S.i18n.note(note) }),
        el('div', { class: 'composition-list', 'data-reveal': '' },
          a.composition.map((c) => el('div', { class: 'composition-item' }, [
            el('div', { class: 'composition-item__header' }, [
              el('span', { class: 'composition-item__symbol' }, ''),
              el('span', { class: 'composition-item__name' }, c.gas),
              el('span', { class: 'composition-item__percent' }, `${c.percent.toFixed(2)}%`),
            ]),
            el('div', { class: 'composition-item__bar' }, [ el('div', { class: 'composition-item__fill', style: `width: ${Math.min(c.percent, 100)}%;` }) ]),
          ]))
        ),
      ]),
    ]);
  }

  function buildStructureAndFormation(planet) {
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Inside Out', title: S.i18n.t('detail.structure') }),
        el('div', { class: 'planet-columns', 'data-reveal': '' }, [
          el('div', { class: 'planet-column' }, [ el('h3', null, S.i18n.t('detail.internal')), el('p', null, S.i18n.getData(planet, 'structure') || '—') ]),
          el('div', { class: 'planet-column' }, [ el('h3', null, S.i18n.t('detail.formation')), el('p', null, S.i18n.getData(planet, 'formation') || '—') ]),
        ]),
      ]),
    ]);
  }

  function buildHighlights(planet) {
    const h = S.i18n.getData(planet, 'highlights');
    if (!h || !h.length) return null;
    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Special', title: S.i18n.t('detail.highlights') }),
        el('ul', { class: 'highlights-list', 'data-reveal': '' }, h.map((item) => el('li', { class: 'highlight-item' }, item))),
      ]),
    ]);
  }

  function buildFacts(planet) {
    const f = S.i18n.getData(planet, 'facts');
    if (!f || !f.length) return null;
    const factsList = f.map(item => typeof item === 'string' ? { text: item } : item);
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Trivia', title: S.i18n.t('detail.facts') }),
        el('ul', { class: 'facts-list', 'data-reveal': '' }, factsList.map((item) => el('li', { class: 'fact-item' }, item.text))),
      ]),
    ]);
  }

  function buildMissions(planet) {
    if (!planet.missions || !planet.missions.length) return null;
    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Exploration', title: S.i18n.t('detail.missions') }),
        el('div', { class: 'mission-tags', 'data-reveal': '' }, planet.missions.map((id) => el('span', { class: 'mission-tag' }, id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-')))),
      ]),
    ]);
  }

  function buildReferences(planet) {
    if (!planet.sources || !planet.sources.length) return null;
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Bibliography', title: S.i18n.t('detail.refs') }),
        el('ul', { class: 'references-list', 'data-reveal': '' }, planet.sources.map((s) => el('li', null, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.label)))),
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
      container.appendChild(
        el('a', { href: `${baseRoute}/${prev.id}`, class: 'detail-nav-btn prev' }, [
          el('span', { class: 'nav-arrow' }, '←'),
          el('div', { class: 'nav-text' }, [
            el('span', { class: 'nav-label' }, S.i18n.lang === 'vi' ? 'Trước' : 'Previous'),
            el('span', { class: 'nav-name' }, S.i18n.getName(prev))
          ])
        ])
      );
    } else {
      container.appendChild(el('div', { class: 'detail-nav-btn disabled' }));
    }

    if (next) {
      container.appendChild(
        el('a', { href: `${baseRoute}/${next.id}`, class: 'detail-nav-btn next' }, [
          el('div', { class: 'nav-text' }, [
            el('span', { class: 'nav-label' }, S.i18n.lang === 'vi' ? 'Tiếp theo' : 'Next'),
            el('span', { class: 'nav-name' }, S.i18n.getName(next))
          ]),
          el('span', { class: 'nav-arrow' }, '→')
        ])
      );
    } else {
      container.appendChild(el('div', { class: 'detail-nav-btn disabled' }));
    }

    return container;
  }

  function render(params) {
    const id = params && params.id;
    
    let sourceData = S.data.planets || [];
    let baseRoute = '#/planets';
    let planet = sourceData.find((p) => p.id === id);

    if (!planet) {
      sourceData = S.data.dwarfPlanets || [];
      baseRoute = '#/dwarf-planets';
      planet = sourceData.find((p) => p.id === id);
    }

    if (!planet) return S.views.notFound.render({ error: `Celestial body "${id}" not found.` });

    if (S.components.cosmicBackground) S.components.cosmicBackground.initBg('planet', planet.accentColor, planet.id);

    document.title = `${S.i18n.getName(planet)} — SoLaR1s`;

    const index = sourceData.findIndex(p => p.id === id);
    const nextItem = index < sourceData.length - 1 ? sourceData[index + 1] : null;

    const navBar = buildNavigation(id, sourceData, baseRoute);

    return el('div', { class: 'planet-page' }, [
      buildHero(planet, nextItem, baseRoute), 
      buildMetrics(planet), buildAtmosphere(planet),
      buildStructureAndFormation(planet), buildHighlights(planet),
      buildFacts(planet), buildMissions(planet), buildReferences(planet),
      navBar
    ].filter(Boolean));
  }

  function destroy() {
    if (activeModel) {
      activeModel.destroy();
      activeModel = null;
    }
  }

  S.views.planetDetail = { render, destroy };
})();