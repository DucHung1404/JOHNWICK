(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;
  const sh = S.components.sectionHeading;

  let activeMap = null;

  function translateDistance(distStr) {
    if (S.i18n.lang !== 'vi') return distStr;
    return distStr
      .replace('million ly', 'triệu năm ánh sáng')
      .replace('ly', 'năm ánh sáng')
      .replace('0 (Home)', '0 (Nhà)')
      .replace('Prehistoric', 'Thời tiền sử');
  }

  function render() {
    const mapContainer = el('div', { class: 'cosmic-map-wrapper' });
    const panel = el('div', { class: 'galaxy-info-panel', id: 'galaxy-panel' });
    
    const root = el('div', { class: 'galaxies-page' }, [
      el('div', { class: 'galaxies-header' }, [
        el('p', { class: 'hero__eyebrow' }, 'Interactive Map'),
        el('h1', { class: 'list-hero__title', style: 'font-size: 2rem; margin-bottom: 0;' }, S.i18n.t('nav.galaxies')),
      ]),
      mapContainer,
      panel
    ]);

    requestAnimationFrame(() => {
      if (S.features.galaxyMap) {
        activeMap = S.features.galaxyMap.create(mapContainer, (galaxy) => {
          panel.innerHTML = '';
          panel.classList.add('is-open');

          panel.appendChild(el('button', { 
            class: 'galaxy-panel-close', 
            innerHTML: '✕', 
            onclick: () => panel.classList.remove('is-open') 
          }));

          if (galaxy.imageUrl) {
            panel.appendChild(el('img', { src: galaxy.imageUrl, class: 'galaxy-panel-img', onerror: (e) => e.target.style.display = 'none' }));
          }

          // DỊCH CÁC NHÃN VÀ NỘI DUNG TẠI ĐÂY
          const desc = S.i18n.getData(galaxy, 'desc');
          const distTranslated = translateDistance(galaxy.distance);
          const discoverTranslated = translateDistance(galaxy.discovery);

          panel.appendChild(el('div', { class: 'galaxy-panel-content' }, [
            el('p', { class: 'galaxy-panel-type', style: `color: ${galaxy.color}` }, galaxy.type),
            el('h2', { class: 'galaxy-panel-title' }, S.i18n.lang === 'vi' ? galaxy.nameVi : galaxy.name),
            el('p', { class: 'galaxy-panel-desc' }, desc),
            
            el('div', { class: 'galaxy-panel-stats' }, [
              el('div', null, [
                el('span', { class: 'galaxy-stat-label' }, S.i18n.lang === 'vi' ? 'Khoảng cách' : 'Distance'),
                el('span', { class: 'galaxy-stat-value' }, distTranslated)
              ]),
              el('div', null, [
                el('span', { class: 'galaxy-stat-label' }, S.i18n.lang === 'vi' ? 'Phát hiện' : 'Discovery'),
                el('span', { class: 'galaxy-stat-value' }, discoverTranslated)
              ])
            ])
          ]));
        });
      }
    });

    return root;
  }

  function destroy() {
    if (activeMap) {
      activeMap.destroy();
      activeMap = null;
    }
  }

  S.views.galaxiesView = { render, destroy };
})();   