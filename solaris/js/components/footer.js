(function () {
  const S = window.SOLARIS;
  const { el, clear } = S.utils.dom;

  function linkItem(href, label, external = false) {
    const attrs = { href };
    if (external) { attrs.target = '_blank'; attrs.rel = 'noopener noreferrer'; }
    return el('li', null, el('a', attrs, label));
  }

  function mount(container) {
    clear(container);
    // Cố định năm 2026 theo yêu cầu
    const year = 2026;

    container.appendChild(
      el('footer', { class: 'footer' }, [
        el('div', { class: 'container footer__inner' }, [
          el('div', { class: 'footer__col' }, [
            el('p', { class: 'footer__brand', style: 'font-size: 1.4rem; letter-spacing: 0.15em; color: var(--solar-gold);' }, 'SoLaR1s'),
            el('p', { class: 'footer__tagline' }, S.i18n.t('footer.desc')),
          ]),
          el('div', { class: 'footer__col' }, [
            el('p', { class: 'footer__heading' }, S.i18n.t('footer.explore')),
            el('ul', { class: 'footer__links' }, [
              linkItem('#/planets', S.i18n.t('nav.planets')),
              linkItem('#/sun', S.i18n.t('nav.sun')),
              linkItem('#/moons', S.i18n.t('nav.moons')),
              linkItem('#/missions', S.i18n.t('nav.missions')),
              linkItem('lienhe.html', S.i18n.t('nav.contact')),
            ]),
          ]),
          el('div', { class: 'footer__col' }, [
            el('p', { class: 'footer__heading' }, S.i18n.t('footer.sources')),
            el('ul', { class: 'footer__links' }, [
              linkItem('https://nssdc.gsfc.nasa.gov/planetary/factsheet/', 'NASA Fact Sheet', true),
              linkItem('https://science.nasa.gov/solar-system/', 'NASA Solar System', true),
              linkItem('https://www.iau.org/', 'International Astronomical Union', true),
            ]),
          ]),
        ]),
        el('div', { class: 'footer__bottom' }, [
          // CẬP NHẬT DÒNG COPYRIGHT TẠI ĐÂY
          el('p', { class: 'footer__copyright' }, [
            `© ${year} SoLaR1s — `,
            S.i18n.lang === 'vi' ? 'Dự án giáo dục từ ' : 'An educational project by ',
            el('span', { class: 'highlight-name' }, 'Bùi Đức Hùng'),
            S.i18n.lang === 'vi' 
              ? '. Dữ liệu khoa học được trích xuất từ NASA, ESA và IAU.' 
              : '. All science data sourced from NASA, ESA, and IAU.'
          ]),
        ]),
      ])
    );
  }

  S.components.footer = { mount };
})();