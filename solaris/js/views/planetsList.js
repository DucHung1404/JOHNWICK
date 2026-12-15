/**
 * Planets list view — grid of all 8 planets with type filter.
 */
(function () {
  const S = window.SOLARIS;
  const { el, qsa } = S.utils.dom;

  function getFilters() {
    return [
      { id: 'all',         label: S.i18n.t('filter.all') },
      { id: 'terrestrial', label: S.i18n.t('filter.terrestrial') },
      { id: 'gas-giant',   label: S.i18n.t('filter.gas') },
      { id: 'ice-giant',   label: S.i18n.t('filter.ice') },
    ];
  }

  function buildHero() {
    return el('section', { class: 'list-hero' }, [
      el('div', { class: 'container' }, [
        el('p', { class: 'hero__eyebrow' }, S.i18n.t('home.eightworlds')),
        el('h1', { class: 'list-hero__title' }, S.i18n.t('list.planets.title')),
        el('p', { class: 'list-hero__lede' }, S.i18n.t('list.planets.lede')),
      ]),
    ]);
  }

  function buildFilters() {
    const buttons = getFilters().map(({ id, label }, i) =>
      el(
        'button',
        {
          type: 'button',
          class: `filter-btn${i === 0 ? ' is-active' : ''}`,
          dataset: { filter: id },
        },
        label
      )
    );
    return el('div', { class: 'filter-bar', role: 'tablist' }, buttons);
  }

  function buildGrid(planets) {
    return el(
      'div',
      { class: 'list-grid', 'data-reveal': '' },
      planets.map(S.components.planetCard.create)
    );
  }

  function wireFilters(root) {
    const buttons = qsa('.filter-btn', root);
    const grid = root.querySelector('.list-grid');
    if (!grid) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));

        qsa('.planet-card', grid).forEach((card) => {
          const type = card.dataset.type;
          const show = filter === 'all' || type === filter;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  function render() {
    const planets = (S.data.planets || []).slice().sort(
      (a, b) => a.orderFromSun - b.orderFromSun
    );

    const root = el('div', { class: 'planets-list-page' }, [
      buildHero(),
      el('section', { class: 'list-section' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'section-heading' }, [
            el('p', { class: 'section-heading__eyebrow' }, S.i18n.lang === 'vi' ? 'Duyệt tìm' : 'Browse'),
            el('h2', { class: 'section-heading__title' }, S.i18n.lang === 'vi' ? 'Tất cả Hành tinh' : 'All Planets'),
          ]),
          buildFilters(),
          buildGrid(planets),
        ]),
      ]),
    ]);

    wireFilters(root);
    return root;
  }

  S.views.planetsList = { render };
})();