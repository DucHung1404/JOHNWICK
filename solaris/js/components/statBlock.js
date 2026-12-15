/**
 * Stat block: label / value / optional note.
 * Use inside .stat-grid for layout.
 */
(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  function create({ label, value, note }) {
    return el('div', { class: 'stat-block' }, [
      el('p', { class: 'stat-block__label' }, label),
      el('p', { class: 'stat-block__value' }, value),
      note ? el('p', { class: 'stat-block__note' }, note) : null,
    ]);
  }

  S.components.statBlock = { create };
})();