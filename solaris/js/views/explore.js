(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  const LABS = [
    // THAY ĐỔI THẺ ĐẦU TIÊN TẠI ĐÂY
    { titleKey: 'explore.lab1.title', descKey: 'explore.lab1.desc', icon: '🏋️', href: '#/explore/weight', color: '#F0B429' },
    { titleKey: 'explore.lab2.title', descKey: 'explore.lab2.desc', icon: '⚖️', href: '#/explore/compare', color: '#4DD0E1' },
    { titleKey: 'explore.lab3.title', descKey: 'explore.lab3.desc', icon: '⏳', href: '#/explore/age', color: '#7C6DB8' }
  ];

  function render() {
    return el('div', { class: 'explore-page' }, [
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, 'Interactive Tools'),
          el('h1', { class: 'list-hero__title' }, S.i18n.t('explore.title')),
          el('p', { class: 'list-hero__lede' }, S.i18n.t('explore.lede')),
        ]),
      ]),
      el('section', { class: 'list-section' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'list-grid', 'data-reveal': '' }, 
            LABS.map(lab => el('a', { href: lab.href, class: 'planet-card', style: `--planet-color: ${lab.color}; text-align: center; justify-content: center;` }, [
              el('div', { style: 'font-size: 4rem; margin-bottom: 1rem;' }, lab.icon),
              el('h3', { class: 'planet-card__name' }, S.i18n.t(lab.titleKey)),
              el('p', { class: 'planet-card__tagline', style: 'margin-top: 0.5rem; font-style: normal;' }, S.i18n.t(lab.descKey))
            ]))
          )
        ])
      ])
    ]);
  }

  S.views.exploreHub = { render };
})();