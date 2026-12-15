/**
 * Scroll reveal — reveals [data-reveal] elements when scrolled into view.
 * Safe to call after every route render (disconnects previous observer).
 */
(function () {
  const S = window.SOLARIS;

  let observer = null;

  function init() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    const els = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
    if (!els.length) return;

    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  S.components.scrollReveal = { init };
})();