/**
 * Reusable section heading: eyebrow + title + optional lede.
 */
(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  function create({ eyebrow, title, lede }) {
    return el('div', { class: 'section-heading', 'data-reveal': '' }, [
      eyebrow ? el('p', { class: 'section-heading__eyebrow' }, eyebrow) : null,
      el('h2', { class: 'section-heading__title' }, title),
      lede ? el('p', { class: 'section-heading__lede' }, lede) : null,
    ]);
  }

  S.components.sectionHeading = { create };
})();