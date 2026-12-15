/**
 * Age Calculator View — Interactive Edition.
 */
(function () {
  const S = window.SOLARIS;
  const { el, qs } = S.utils.dom;

  let selectedIds = []; // Mảng lưu ID các thiên thể đang chọn
  let currentEarthDays = 0;

  // Lấy tất cả các thiên thể có chu kỳ quỹ đạo
  function getAllBodies() {
    const planets = S.data.planets || [];
    const dwarfs = S.data.dwarfPlanets || [];
    const moons = S.data.moons || [];
    return [...planets, ...dwarfs, ...moons].filter(p => p.metrics && p.metrics.orbitalPeriod);
  }

  function initDefaults() {
    const all = getAllBodies();
    // Mặc định chọn 8 hành tinh + 5 hành tinh lùn
    selectedIds = all.filter(b => b.type !== 'moon' && b.type !== 'Major Moon' && b.type !== 'Ocean Moon' && b.type !== 'Atmospheric Moon' && b.type !== 'Volcanic Moon' && b.type !== 'Captured Moon').map(b => b.id);
  }

  function renderResults() {
    const resultsContainer = document.getElementById('age-results');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = '';
    const allBodies = getAllBodies();
    
    if (selectedIds.length === 0) {
      resultsContainer.innerHTML = `<p style="color:var(--text-muted); grid-column: 1/-1; text-align:center;">${S.i18n.lang === 'vi' ? 'Chưa có thiên thể nào được chọn.' : 'No celestial bodies selected.'}</p>`;
      return;
    }

    selectedIds.forEach(id => {
      const p = allBodies.find(x => x.id === id);
      if (!p) return;

      const periodDays = p.metrics.orbitalPeriod.value;
      const planetAge = currentEarthDays / periodDays;

      const card = el('div', { 
        class: 'age-result-card',
        style: `--planet-color: ${p.accentColor};`
      }, [
        // Nút Xóa
        el('button', { 
          class: 'age-delete-btn', 
          'aria-label': 'Remove', 
          innerHTML: '✕',
          onclick: () => {
            selectedIds = selectedIds.filter(x => x !== id);
            renderResults();
          }
        }),
        el('div', { class: 'age-result-card__name' }, S.i18n.getName(p)),
        el('div', { class: 'age-result-card__value' }, planetAge.toFixed(1)),
        el('div', { class: 'age-result-card__sub' }, S.i18n.t('age.result'))
      ]);
      
      resultsContainer.appendChild(card);
    });
  }

  function calculateAge() {
    const input = document.getElementById('birthdate');
    const errorEl = document.getElementById('age-error');
    if (!input) return;
    
    const birthDateVal = input.value;
    if (!birthDateVal) { errorEl.textContent = S.i18n.t('age.error.empty'); return; }

    const birthDate = new Date(birthDateVal);
    const now = new Date();
    if (birthDate > now) { errorEl.textContent = S.i18n.t('age.error.future'); return; }
    errorEl.textContent = '';

    const diffMs = now - birthDate;
    currentEarthDays = diffMs / (1000 * 60 * 60 * 24);
    
    renderResults();
  }

  function openAddMenu() {
    const addBtn = document.getElementById('add-body-btn');
    const menu = document.getElementById('add-body-menu');
    if (!menu || !addBtn) return;

    if (menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      return;
    }

    // Lấy những thiên thể CHƯA được chọn
    const allBodies = getAllBodies();
    const available = allBodies.filter(b => !selectedIds.includes(b.id));

    menu.innerHTML = '';
    if (available.length === 0) {
      menu.innerHTML = `<div style="padding: 10px; color: var(--text-muted); text-align: center;">${S.i18n.lang === 'vi' ? 'Đã chọn tất cả thiên thể' : 'All bodies selected'}</div>`;
    } else {
      available.forEach(b => {
        menu.appendChild(el('button', {
          class: 'add-body-item',
          onclick: () => {
            selectedIds.push(b.id);
            renderResults();
            menu.classList.remove('is-open');
          }
        }, S.i18n.getName(b)));
      });
    }
    
    menu.classList.add('is-open');
  }

  function render() {
    initDefaults();

    const defaultDate = new Date();
    defaultDate.setFullYear(defaultDate.getFullYear() - 20);
    const defaultDateStr = defaultDate.toISOString().split('T')[0];

    const root = el('div', { class: 'lab-page' }, [
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, 'Time Tool'),
          el('h1', { class: 'list-hero__title' }, S.i18n.t('age.title')),
          el('p', { class: 'list-hero__lede' }, S.i18n.t('age.lede')),
        ]),
      ]),
      el('section', { class: 'list-section' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'age-layout' }, [
            // Cột trái: Form
            el('div', { class: 'age-form-card', 'data-reveal': '' }, [
              el('h3', null, S.i18n.t('age.label')),
              el('div', { class: 'age-input-group' }, [
                el('label', { for: 'birthdate' }, S.i18n.t('age.label')),
                el('input', { type: 'date', id: 'birthdate', value: defaultDateStr, max: new Date().toISOString().split('T')[0] })
              ]),
              el('button', { class: 'btn btn--primary', onclick: calculateAge, style: 'width: 100%' }, S.i18n.t('age.btn')),
              el('div', { class: 'age-error', id: 'age-error' })
            ]),
            
            // Cột phải: Kết quả
            el('div', { class: 'age-results-container', 'data-reveal': '' }, [
              el('div', { class: 'age-results-grid', id: 'age-results' }),
              // Khu vực nút Thêm
              el('div', { class: 'add-body-wrapper' }, [
                el('button', { class: 'btn btn--ghost', id: 'add-body-btn', onclick: openAddMenu }, `+ ${S.i18n.lang === 'vi' ? 'Thêm Thiên thể' : 'Add Celestial Body'}`),
                el('div', { class: 'add-body-menu', id: 'add-body-menu' })
              ])
            ])
          ])
        ]),
      ]),
    ]);

    requestAnimationFrame(() => calculateAge());
    return root;
  }

  S.views.ageCalculatorView = { render };
})();