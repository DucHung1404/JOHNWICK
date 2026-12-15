/**
 * Dwarf Planets list view.
 */
(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  function render() {
    const dwarfPlanets = (S.data.dwarfPlanets || []).sort((a, b) => a.name.localeCompare(b.name));
    
    const cards = dwarfPlanets.map(p => {
      const card = S.components.planetCard.create(p);
      card.href = `#/dwarf-planets/${p.id}`;
      return card;
    });

    return el('div', { class: 'planets-list-page' }, [
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, S.i18n.lang === 'vi' ? 'Những Thế giới Nhỏ bé' : 'The Small Worlds'),
          el('h1', { class: 'list-hero__title' }, S.i18n.t('list.dwarf.title')),
          el('p', { class: 'list-hero__lede' }, S.i18n.t('list.dwarf.lede')),
        ]),
      ]),
      el('section', { class: 'list-section' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'list-grid', 'data-reveal': '' }, cards),
        ]),
      ]),
    ]);
  }

  S.views.dwarfPlanetsList = { render };
})();