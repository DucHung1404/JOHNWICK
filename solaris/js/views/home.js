/**
 * Home view — Integrated with Interactive Solar System Model.
 */
(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  let activeModel = null;
  let typeTimer = null;

  function startTypewriter() {
    const textEl = document.querySelector('.hero__typewriter');
    if (!textEl) return;
    
    // Xóa bộ đếm cũ nếu có để tránh gõ 2 lần
    if (typeTimer) clearTimeout(typeTimer);
    
    const text = S.i18n.t('home.title.2');
    textEl.textContent = '';
    let i = 0;
    
    function type() {
      if (i < text.length) {
        textEl.textContent += text.charAt(i);
        i++;
        typeTimer = setTimeout(type, 80);
      }
    }
    typeTimer = setTimeout(type, 500);
  }

  function render() {
    const planets = S.data.planets || [];

    const modelContainer = el('div', { class: 'hero__model-container' });

    const root = el('div', { class: 'home' }, [
      el('section', { class: 'hero' }, [
        el('canvas', { id: 'starfield', class: 'starfield', 'aria-hidden': 'true' }),
        
        el('div', { class: 'container hero__inner' }, [
          el('div', { class: 'hero__content' }, [
            el('p', { class: 'hero__eyebrow' }, S.i18n.t('home.eyebrow')),
            
            el('h1', { class: 'hero__title' }, [
              S.i18n.t('home.title.1') + ' ',
              el('br', null),
              el('span', { class: 'hero__title-accent', style: 'position: relative; display: inline-block; white-space: nowrap;' }, [
                el('span', { style: 'visibility: hidden;' }, S.i18n.t('home.title.2')),
                el('span', { class: 'hero__title-accent hero__typewriter', style: 'position: absolute; left: 0; top: 0;' })
              ]),
            ]),
            
            el('p', { class: 'hero__lede' }, S.i18n.t('home.lede')),
            el('div', { class: 'hero__actions' }, [
              el('a', { href: '#/planets', class: 'btn btn--primary' }, S.i18n.t('home.btn.planets')),
              el('a', { href: '#/sun', class: 'btn btn--ghost' }, S.i18n.t('home.btn.sun')),
            ]),
            el('p', { class: 'hero__meta' }, 'DATA · NASA · ESA · IAU'),
          ]),
          modelContainer
        ]),

        el('div', { class: 'hero__scroll animate-float', 'aria-hidden': 'true' }, [
          el('span', null, S.i18n.t('home.scroll')),
          el('svg', { class: 'hero__scroll-icon', viewBox: '0 0 24 24', fill: 'none', 'stroke-width': '2' }, [el('polyline', { points: '6 9 12 15 18 9' })]),
        ]),
      ]),

      el('section', { class: 'planets-overview' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'section-heading', 'data-reveal': '' }, [
            el('p', { class: 'section-heading__eyebrow' }, S.i18n.t('home.eightworlds')),
            el('h2', { class: 'section-heading__title' }, S.i18n.t('home.exploreevery')),
          ]),
          el('div', { class: 'planet-strip', 'data-reveal': '' }, planets.map(S.components.planetPreview.create)),
        ]),
      ]),
    ]);

    requestAnimationFrame(() => {
      startTypewriter();
      if (S.features.solarSystemModel) {
        activeModel = S.features.solarSystemModel.create(modelContainer);
      }
    });

    return root;
  }

  function destroy() {
    if (typeTimer) clearTimeout(typeTimer);
    if (activeModel) {
      activeModel.destroy();
      activeModel = null;
    }
  }

  S.views.home = { render, destroy };
})();