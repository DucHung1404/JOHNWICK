(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;
  const fmt = S.utils.format;
  const sh  = S.components.sectionHeading;
  const sb  = S.components.statBlock;

  let activeModel = null;

  const LAYER_ORDER = ['core', 'radiativeZone', 'convectiveZone', 'photosphere', 'chromosphere', 'corona'];

  function buildHero(sun) {
    const sphereWrapper = el('div', { class: 'sun-hero__sphere' });
    
    const modelContainer = el('div', { 
      class: 'planet-3d-container', 
      style: 'width: 100%; height: 100%; position: absolute; inset: 0; cursor: grab; z-index: 2;' 
    });
    sphereWrapper.appendChild(modelContainer);

    setTimeout(() => {
      if (S.components.planet3D && modelContainer.isConnected) {
        activeModel = S.components.planet3D.create(modelContainer, sun.imageUrl, sun.accentColor, 'sun');
      }
    }, 100);

    return el('section', { class: 'sun-hero' }, [
      el('div', { class: 'container sun-hero__inner' }, [
        el('div', { class: 'sun-hero__visual' }, [ 
          el('div', { class: 'sun-hero__corona' }), 
          sphereWrapper 
        ]),
        el('div', { class: 'sun-hero__content' }, [
          el('p', { class: 'sun-hero__eyebrow' }, 'The Star at the Center'),
          el('h1', { class: 'sun-hero__title' }, S.i18n.getName(sun)),
          el('p', { class: 'sun-hero__type' }, sun.type),
          el('p', { class: 'sun-hero__lede' }, S.i18n.getData(sun, 'intro')),
        ]),
      ]),
    ]);
  }

  function buildMetrics(sun) {
    const m = sun.metrics;
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Key Facts', title: S.i18n.t('detail.stats') }),
        el('div', { class: 'stat-grid', 'data-reveal': '' }, [
          sb.create({ label: S.i18n.t('stat.diameter'), value: fmt.metric(m.diameter), note: S.i18n.note(m.diameter.note) }),
          sb.create({ label: S.i18n.t('stat.mass'), value: fmt.metric(m.mass), note: S.i18n.note(m.mass.note) }),
          sb.create({ label: S.i18n.t('stat.gravity'), value: fmt.metric(m.surfaceGravity), note: S.i18n.note(m.surfaceGravity.note) }),
          sb.create({ label: 'Photosphere Temp', value: fmt.metric(m.photosphereTemp), note: S.i18n.note(m.photosphereTemp.note) }),
          sb.create({ label: 'Core Temperature', value: fmt.metric(m.coreTemp), note: S.i18n.note(m.coreTemp.note) }),
          sb.create({ label: 'Age', value: fmt.metric(m.age), note: S.i18n.note(m.age.note) }),
        ]),
      ]),
    ]);
  }

  function buildComposition(sun) {
    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Chemistry', title: S.i18n.getData(sun, 'compositionDesc') ? 'Thành phần Hóa học' : 'Composition', lede: S.i18n.getData(sun, 'compositionDesc') || 'Approximate elemental composition.' }),
        el('div', { class: 'composition-list', 'data-reveal': '' },
          sun.composition.map((c) => el('div', { class: 'composition-item' }, [
            el('div', { class: 'composition-item__header' }, [
              el('span', { class: 'composition-item__symbol' }, c.symbol),
              el('span', { class: 'composition-item__name' }, c.element),
              el('span', { class: 'composition-item__percent' }, `${c.percent.toFixed(2)}%`),
            ]),
            el('div', { class: 'composition-item__bar' }, [ el('div', { class: 'composition-item__fill', style: `width: ${c.percent}%;` }) ]),
          ]))
        ),
      ]),
    ]);
  }

  function buildStructure(sun) {
    const transLayers = S.i18n.lang === 'vi' && S.i18n.dataTranslations.vi['sun'].structureLayers ? S.i18n.dataTranslations.vi['sun'].structureLayers : sun.structure;
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'From Core to Corona', title: S.i18n.t('detail.structure'), lede: S.i18n.getData(sun, 'structureDesc') || 'Six layers...' }),
        el('div', { class: 'layer-list', 'data-reveal': '' },
          LAYER_ORDER.map((key, i) => {
            const layer = transLayers[key];
            if (!layer) return null;
            return el('div', { class: 'layer-card' }, [
              el('span', { class: 'layer-card__number' }, String(i + 1).padStart(2, '0')),
              el('div', { class: 'layer-card__body' }, [
                el('h3', { class: 'layer-card__title' }, layer.title),
                el('p', { class: 'layer-card__desc' }, layer.description),
              ]),
            ]);
          })
        ),
      ]),
    ]);
  }

  function buildActivity(sun) {
    // LẤY DỮ LIỆU ACTIVITY ĐÃ ĐƯỢC DỊCH
    const a = S.i18n.getData(sun, 'activity'); 
    
    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Activity', title: S.i18n.lang === 'vi' ? 'Hoạt động Mặt Trời' : 'Solar Dynamics', lede: S.i18n.getData(sun, 'activityDesc') || '...' }),
        el('div', { class: 'activity-grid', 'data-reveal': '' }, [
          el('div', { class: 'activity-card' }, [ el('h3', null, S.i18n.lang === 'vi' ? 'Vết đen Mặt Trời' : 'Sunspots'), el('p', null, a.sunspots) ]),
          el('div', { class: 'activity-card' }, [ el('h3', null, S.i18n.lang === 'vi' ? 'Gió Mặt Trời' : 'Solar Wind'), el('p', null, a.solarWind) ]),
          el('div', { class: 'activity-card' }, [ el('h3', null, S.i18n.lang === 'vi' ? 'Bùng phát & CMEs' : 'Flares & CMEs'), el('p', null, a.flaresAndCMEs) ]),
        ]),
      ]),
    ]);
  }

  function buildLifecycle(sun) {
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Past and Future', title: S.i18n.lang === 'vi' ? 'Vòng đời' : 'Lifecycle' }),
        el('p', { class: 'prose', 'data-reveal': '' }, S.i18n.getData(sun, 'lifecycle')),
      ]),
    ]);
  }

  function buildFacts(sun) {
    const f = S.i18n.getData(sun, 'facts');
    if (!f || !f.length) return null;
    const factsList = f.map(item => typeof item === 'string' ? { text: item } : item);
    return el('section', { class: 'section section--alt' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Trivia', title: S.i18n.t('detail.facts') }),
        el('ul', { class: 'facts-list', 'data-reveal': '' }, factsList.map((item) => el('li', { class: 'fact-item' }, item.text))),
      ]),
    ]);
  }

  function buildReferences(sun) {
    if (!sun.sources || !sun.sources.length) return null;
    return el('section', { class: 'section' }, [
      el('div', { class: 'container' }, [
        sh.create({ eyebrow: 'Bibliography', title: S.i18n.t('detail.refs') }),
        el('ul', { class: 'references-list', 'data-reveal': '' }, sun.sources.map((s) => el('li', null, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.label)))),
      ]),
    ]);
  }

  function render() {
    if (S.components.cosmicBackground) S.components.cosmicBackground.initBg('sun', '#F0B429');

    const sun = S.data.sun;
    if (!sun) return el('section', { class: 'section' }, [el('div', { class: 'container' }, [el('p', null, 'Sun data unavailable.')])]);

    return el('div', { class: 'sun-page' }, [
      buildHero(sun), buildMetrics(sun), buildComposition(sun),
      buildStructure(sun), buildActivity(sun), buildLifecycle(sun),
      buildFacts(sun), buildReferences(sun),
    ]);
  }

  function destroy() {
    if (activeModel) {
      activeModel.destroy();
      activeModel = null;
    }
  }

  S.views.sun = { render, destroy };
})();