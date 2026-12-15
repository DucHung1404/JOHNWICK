(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  function orbitalStat(planet) {
    const m = planet.metrics && planet.metrics.orbitalPeriod;
    if (!m) return '';
    const days = m.value;
    
    // Dịch đơn vị thời gian
    const isVi = S.i18n.lang === 'vi';
    const unitDays = isVi ? 'ngày' : 'days';
    const unitYears = isVi ? 'năm' : 'years';

    if (days <= 400) return `${Math.round(days)} ${unitDays}`;
    const years = days / 365.25;
    return `${years.toFixed(1)} ${unitYears}`;
  }

  function create(planet) {
    const sphereWrapper = el('div', { 
      class: 'planet-preview__sphere', 
      style: `--planet-color: ${planet.accentColor};` 
    });

    if (planet.imageUrl) {
      const img = el('img', {
        src: planet.imageUrl,
        alt: planet.name,
        class: 'planet-preview__img',
        loading: 'lazy',
        onerror: (e) => { e.target.style.display = 'none'; }
      });
      sphereWrapper.appendChild(img);
    }

    return el(
      'a',
      {
        href: `#/planets/${planet.id}`,
        class: 'planet-preview',
        style: `--planet-color: ${planet.accentColor};`,
        'aria-label': `${planet.name} — ${planet.tagline}`,
      },
      [
        sphereWrapper,
        el('div', { class: 'planet-preview__meta' }, [
          // Dịch tên hành tinh
          el('span', { class: 'planet-preview__name' }, S.i18n.getName(planet)),
          el('span', { class: 'planet-preview__vi' }, S.i18n.lang === 'vi' ? planet.name : planet.nameVi),
          el('span', { class: 'planet-preview__stat' }, orbitalStat(planet)),
        ]),
      ]
    );
  }

  S.components.planetPreview = { create };
})();