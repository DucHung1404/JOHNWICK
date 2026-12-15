(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  function render(params = {}) {
    const msg = params.error
      ? `An error occurred: ${params.error}`
      : 'The page you are looking for does not exist.';

    return el('section', { class: 'notfound' }, [
      el('div', { class: 'container' }, [
        el('h1', null, '404'),
        el('p', null, msg),
        el('a', { href: '#/', class: 'btn btn--primary' }, 'Return to Home'),
      ]),
    ]);
  }

  S.views.notFound = { render };
})();