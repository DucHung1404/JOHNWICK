/**
 * Weight Calculator View — Interactive Edition.
 */
(function () {
  const S = window.SOLARIS;
  const { el, qs } = S.utils.dom;

  let selectedIds = []; // Mảng lưu ID các thiên thể đang chọn
  let currentEarthWeight = 60; // Cân nặng mặc định

  // Lấy tất cả các thiên thể có trọng lực
  function getAllBodies() {
    const planets = S.data.planets || [];
    const dwarfs = S.data.dwarfPlanets || [];
    const moons = S.data.moons || [];
    return [...planets, ...dwarfs, ...moons].filter(p => p.metrics && p.metrics.gravity);
  }

  function initDefaults() {
    const all = getAllBodies();
    // Mặc định chọn 8 hành tinh + 5 hành tinh lùn (loại bỏ các vệ tinh)
    selectedIds = all.filter(b => 
      b.type !== 'moon' && b.type !== 'Major Moon' && b.type !== 'Ocean Moon' && 
      b.type !== 'Atmospheric Moon' && b.type !== 'Volcanic Moon' && b.type !== 'Captured Moon'
    ).map(b => b.id);
  }

  function renderResults() {
    const resultsContainer = document.getElementById('weight-results');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = '';
    const allBodies = getAllBodies();
    
    if (selectedIds.length === 0) {
      resultsContainer.innerHTML = `<p style="color:var(--text-muted); grid-column: 1/-1; text-align:center;">${S.i18n.lang === 'vi' ? 'Chưa có thiên thể nào được chọn.' : 'No celestial bodies selected.'}</p>`;
      return;
    }

    const earthGravity = 9.81;

    selectedIds.forEach(id => {
      const p = allBodies.find(x => x.id === id);
      if (!p) return;

      const ratio = p.metrics.gravity.value / earthGravity;
      const weightOnPlanet = (currentEarthWeight * ratio).toFixed(1);

      const card = el('div', { 
        class: 'age-result-card',
        style: `--planet-color: ${p.accentColor};`
      }, [
        // Nút Xóa (Tái sử dụng CSS của Age Calculator)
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
        el('div', { class: 'age-result-card__value' }, `${weightOnPlanet} kg`),
        el('div', { class: 'age-result-card__sub' }, `${ratio.toFixed(2)}x ${S.i18n.lang === 'vi' ? 'Trái Đất' : 'Earth'}`)
      ]);
      
      resultsContainer.appendChild(card);
    });
  }

  function calculateWeight() {
    const input = document.getElementById('earth-weight');
    const errorEl = document.getElementById('weight-error');
    if (!input) return;

    const val = parseFloat(input.value);
    if (isNaN(val) || val <= 0) {
      errorEl.textContent = S.i18n.lang === 'vi' ? 'Vui lòng nhập số dương.' : 'Please enter a positive number.';
      return;
    }
    errorEl.textContent = '';
    currentEarthWeight = val;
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

    const root = el('div', { class: 'lab-page' }, [
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, S.i18n.lang === 'vi' ? 'Công cụ Trọng lực' : 'Gravity Tool'),
          el('h1', { class: 'list-hero__title' }, S.i18n.t('weight.title')),
          el('p', { class: 'list-hero__lede' }, S.i18n.t('weight.lede')),
        ]),
      ]),
      el('section', { class: 'list-section' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'age-layout' }, [
            // Cột trái: Form
            el('div', { class: 'age-form-card', 'data-reveal': '' }, [
              el('h3', null, S.i18n.t('weight.label')),
              el('div', { class: 'age-input-group' }, [
                el('label', { for: 'earth-weight' }, S.i18n.lang === 'vi' ? 'Cân nặng của bạn (kg)' : 'Your Weight (kg)'),
                el('input', { type: 'number', id: 'earth-weight', value: '60', min: '1', step: '0.1' })
              ]),
              el('button', { 
                class: 'btn btn--primary', 
                onclick: calculateWeight,
                style: 'width: 100%'
              }, S.i18n.t('weight.btn')),
              el('div', { class: 'age-error', id: 'weight-error' })
            ]),
            
            // Cột phải: Kết quả & Nút thêm
            el('div', { class: 'age-results-container', 'data-reveal': '' }, [
              el('div', { class: 'age-results-grid', id: 'weight-results' }),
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

    requestAnimationFrame(() => calculateWeight());
    return root;
  }

  S.views.weightCalculatorView = { render };
})();