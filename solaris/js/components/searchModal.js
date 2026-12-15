/**
 * Global Search System.
 */
(function () {
  const S = window.SOLARIS;
  let overlay, input, resultsContainer;
  let searchIndex = [];

  function buildIndex() {
    searchIndex = [];
    
    searchIndex.push({ id: 'page-sun', title: S.i18n.t('nav.sun'), type: 'Page', url: '#/sun' });
    searchIndex.push({ id: 'page-explore', title: S.i18n.t('nav.explore'), type: 'Page', url: '#/explore' });
    searchIndex.push({ id: 'page-history', title: S.i18n.t('nav.history'), type: 'Page', url: '#/history' });
    searchIndex.push({ id: 'page-planets', title: S.i18n.t('nav.planets'), type: 'Page', url: '#/planets' });
    searchIndex.push({ id: 'page-moons', title: S.i18n.t('nav.moons'), type: 'Page', url: '#/moons' });
    searchIndex.push({ id: 'page-missions', title: S.i18n.t('nav.missions'), type: 'Page', url: '#/missions' });
    searchIndex.push({ id: 'lab-age', title: S.i18n.t('age.title'), type: 'Tool', url: '#/explore/age' });
    searchIndex.push({ id: 'lab-weight', title: S.i18n.t('weight.title'), type: 'Tool', url: '#/explore/weight' });
    searchIndex.push({ id: 'lab-compare', title: S.i18n.t('compare.title'), type: 'Tool', url: '#/explore/compare' });

    (S.data.planets || []).forEach(p => {
      searchIndex.push({ id: p.id, title: S.i18n.getName(p), type: 'Planet', url: `#/planets/${p.id}`, image: p.imageUrl });
    });
    (S.data.dwarfPlanets || []).forEach(p => {
      searchIndex.push({ id: p.id, title: S.i18n.getName(p), type: 'Dwarf Planet', url: `#/dwarf-planets/${p.id}`, image: p.imageUrl });
    });
    (S.data.moons || []).forEach(m => {
      searchIndex.push({ id: m.id, title: S.i18n.getName(m), type: 'Moon', url: `#/moons/${m.id}`, image: m.imageUrl });
    });
    (S.data.missions || []).forEach(m => {
      searchIndex.push({ id: m.id, title: m.name, type: 'Mission', url: `#/missions/${m.id}`, image: m.imageUrl });
    });
    (S.data.history || []).forEach((h, index) => {
      let title = h.title;
      if (S.i18n.lang === 'vi' && S.i18n.dataTranslations.vi[`history-${index + 1}`]) {
        title = S.i18n.dataTranslations.vi[`history-${index + 1}`].title;
      }
      searchIndex.push({ id: `hist-${index}`, title: title, type: 'History', url: '#/history' });
    });
  }

  function normalize(str) {
    return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function performSearch(query) {
    if (!query.trim()) {
      resultsContainer.innerHTML = '';
      return;
    }

    const normalizedQuery = normalize(query);
    const results = searchIndex.filter(item => normalize(item.title).includes(normalizedQuery)).slice(0, 8);

    resultsContainer.innerHTML = '';
    
    if (results.length === 0) {
      resultsContainer.innerHTML = `<div class="search-modal__empty">${S.i18n.lang === 'vi' ? 'Không tìm thấy kết quả.' : 'No results found.'}</div>`;
      return;
    }

    results.forEach(item => {
      const a = document.createElement('a');
      a.href = item.url;
      a.className = 'search-result-item';
      a.onclick = closeModal;

      if (item.image) {
        const img = document.createElement('img');
        img.src = item.image;
        img.className = 'search-result-item__img';
        a.appendChild(img);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'search-result-item__img';
        placeholder.style.display = 'flex';
        placeholder.style.alignItems = 'center';
        placeholder.style.justifyContent = 'center';
        placeholder.innerHTML = '🌌';
        a.appendChild(placeholder);
      }

      const info = document.createElement('div');
      info.className = 'search-result-item__info';
      info.innerHTML = `
        <span class="search-result-item__title">${item.title}</span>
        <span class="search-result-item__type">${item.type}</span>
      `;
      a.appendChild(info);
      resultsContainer.appendChild(a);
    });
  }

  function openModal() {
    buildIndex();
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => input.focus(), 100);
  }

  function closeModal() {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
    input.value = '';
    resultsContainer.innerHTML = '';
  }

  function create() {
    if (document.getElementById('search-overlay')) return;

    overlay = document.createElement('div');
    overlay.id = 'search-overlay';
    overlay.className = 'search-modal-overlay';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    const modal = document.createElement('div');
    modal.className = 'search-modal';

    // Dùng innerHTML để chèn SVG
    const header = document.createElement('div');
    header.className = 'search-modal__header';
    header.innerHTML = `
      <svg class="search-modal__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
    `;

    input = document.createElement('input');
    input.type = 'text';
    input.className = 'search-modal__input';
    input.placeholder = S.i18n.lang === 'vi' ? 'Tìm kiếm hành tinh, sứ mệnh, công cụ...' : 'Search planets, missions, tools...';
    input.addEventListener('input', (e) => performSearch(e.target.value));

    const escBtn = document.createElement('button');
    escBtn.className = 'search-modal__esc';
    escBtn.textContent = 'ESC';
    escBtn.onclick = closeModal;

    header.appendChild(input);
    header.appendChild(escBtn);

    resultsContainer = document.createElement('div');
    resultsContainer.className = 'search-modal__results';

    modal.appendChild(header);
    modal.appendChild(resultsContainer);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        openModal();
      }
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  S.components.searchModal = { create, openModal };
})();