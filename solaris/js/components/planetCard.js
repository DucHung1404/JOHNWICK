(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;
  const fmt = S.utils.format;

  const TYPE_LABELS = { 'terrestrial': 'filter.terrestrial', 'gas-giant': 'filter.gas', 'ice-giant': 'filter.ice', 'dwarf-planet': 'nav.dwarf' };

  function create(planet) {
    const diameter = planet.metrics && planet.metrics.diameter;
    const orbital  = planet.metrics && planet.metrics.orbitalPeriod;

    const sphereWrapper = el('div', { class: 'planet-card__sphere', style: `--planet-color: ${planet.accentColor};` });
    if (planet.imageUrl) {
      sphereWrapper.appendChild(el('img', { 
        src: planet.imageUrl, 
        alt: planet.name, 
        class: 'planet-card__img', 
        loading: 'lazy', 
        onerror: (e) => { e.target.style.display = 'none'; } 
      }));
    }

    return el('a', {
      href: planet.type === 'dwarf-planet' ? `#/dwarf-planets/${planet.id}` : `#/planets/${planet.id}`,
      class: 'planet-card',
      style: `--planet-color: ${planet.accentColor};`,
      dataset: { type: planet.type },
    }, [
      el('div', { class: 'planet-card__header' }, [
        el('span', { class: 'planet-card__order' }, `0${planet.orderFromSun}`.slice(-2)),
        el('span', { class: 'planet-card__type' }, S.i18n.t(TYPE_LABELS[planet.type] || planet.type)),
      ]),
      el('div', { class: 'planet-card__sphere-wrapper' }, [ sphereWrapper ]),
      el('div', { class: 'planet-card__body' }, [
        el('h3', { class: 'planet-card__name' }, S.i18n.getName(planet)),
        el('p', { class: 'planet-card__vi' }, S.i18n.lang === 'vi' ? planet.name : planet.nameVi),
        el('p', { class: 'planet-card__tagline' }, planet.tagline),
        el('div', { class: 'planet-card__stats' }, [
          el('div', null, [
            el('span', { class: 'planet-card__stat-label' }, S.i18n.t('stat.diameter')),
            el('span', { class: 'planet-card__stat-value' }, fmt.metric(diameter)),
          ]),
          el('div', null, [
            el('span', { class: 'planet-card__stat-label' }, 'Year'),
            el('span', { class: 'planet-card__stat-value' }, fmt.metric(orbital)),
          ]),
        ]),
      ]),
    ]);
  }

  S.components.planetCard = { create };
})();