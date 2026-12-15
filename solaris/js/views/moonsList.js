/**
 * Moons List View.
 */
(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  function createMoonCard(moon) {
    const sphereWrapper = el('div', { 
      class: 'planet-card__sphere', 
      style: `--planet-color: ${moon.accentColor};` 
    });

    if (moon.imageUrl) {
      const img = el('img', {
        src: moon.imageUrl,
        alt: moon.name,
        class: 'planet-card__img',
        loading: 'lazy',
        onerror: (e) => { e.target.style.display = 'none'; }
      });
      sphereWrapper.appendChild(img);
    }

    return el('a', {
      href: `#/moons/${moon.id}`,
      class: 'planet-card',
      style: `--planet-color: ${moon.accentColor};`,
    }, [
      el('div', { class: 'planet-card__header' }, [
        el('span', { class: 'planet-card__order' }, ''),
        el('span', { class: 'planet-card__type' }, moon.type), // Giữ nguyên type tiếng Anh
      ]),
      el('div', { class: 'planet-card__sphere-wrapper' }, [ sphereWrapper ]),
      el('div', { class: 'planet-card__body' }, [
        el('h3', { class: 'planet-card__name' }, S.i18n.getName(moon)), // Dịch tên
        el('p', { class: 'planet-card__vi' }, S.i18n.lang === 'vi' ? moon.name : moon.nameVi), // Tên phụ
        el('p', { class: 'planet-card__tagline' }, S.i18n.getData(moon, 'tagline')),
        el('div', { class: 'planet-card__stats' }, [
          el('div', null, [
            el('span', { class: 'planet-card__stat-label' }, S.i18n.t('detail.orbits')),
            el('span', { class: 'planet-card__stat-value' }, moon.parentPlanet),
          ]),
          el('div', null, [
            el('span', { class: 'planet-card__stat-label' }, S.i18n.t('stat.diameter')),
            el('span', { class: 'planet-card__stat-value' }, `${moon.metrics.diameter.value.toLocaleString()} km`),
          ]),
        ]),
      ]),
    ]);
  }

  function render() {
    const moons = S.data.moons || [];

    return el('div', { class: 'planets-list-page' }, [
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, S.i18n.lang === 'vi' ? 'Bạn đồng hành của các Hành tinh' : 'Companions of the Planets'),
          el('h1', { class: 'list-hero__title' }, S.i18n.t('list.moons.title')),
          el('p', { class: 'list-hero__lede' }, S.i18n.t('list.moons.lede')),
        ]),
      ]),
      el('section', { class: 'list-section' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'list-grid', 'data-reveal': '' }, moons.map(createMoonCard)),
        ]),
      ]),
    ]);
  }

  S.views.moonsList = { render };
})();