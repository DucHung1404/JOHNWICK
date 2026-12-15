(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  function render() {
    const allBodies = [ ...(S.data.planets || []), ...(S.data.dwarfPlanets || []) ].filter(p => p.metrics && p.metrics.diameter);
    const maxDiameter = Math.max(...allBodies.map(p => p.metrics.diameter.value));

    const rows = allBodies.map(p => {
      const d = p.metrics.diameter.value;
      const ratio = d / maxDiameter; 
      const sizePx = Math.max(12, ratio * 200); 

      return el('div', { class: 'compare-row' }, [
        el('div', { class: 'compare-label' }, S.i18n.getName(p)),
        el('div', { class: 'compare-bar-container' }, [
          el('div', { class: 'compare-sphere', style: `--planet-color: ${p.accentColor}; width: ${sizePx}px; height: ${sizePx}px;` }),
          el('span', { class: 'compare-value' }, `${d.toLocaleString()} km`)
        ])
      ]);
    });

    return el('div', { class: 'lab-page' }, [
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, 'Scale Tool'),
          el('h1', { class: 'list-hero__title' }, S.i18n.t('compare.title')),
          el('p', { class: 'list-hero__lede' }, S.i18n.t('compare.lede')),
        ]),
      ]),
      el('section', { class: 'list-section' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'compare-layout' }, [
            el('div', { class: 'compare-planet-list', 'data-reveal': '' }, rows)
          ])
        ]),
      ]),
    ]);
  }

  S.views.comparisonLabView = { render };
})();