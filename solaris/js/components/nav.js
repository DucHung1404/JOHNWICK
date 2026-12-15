(function () {
  const S = window.SOLARIS;
  const { el, qsa, qs, clear } = S.utils.dom;

  // Cấu trúc lại thanh menu
  function getLinks() {
    return [
      { label: 'nav.home', hash: '#/' },
      { label: 'nav.sun', hash: '#/sun' },
      { 
        label: 'nav.planets', 
        hash: '#/planets',
        children: (S.data.planets || []).map(p => ({ label: p.name, nameVi: p.nameVi, hash: `#/planets/${p.id}` }))
      },
      { 
        label: 'nav.dwarf', 
        hash: '#/dwarf-planets',
        children: (S.data.dwarfPlanets || []).map(p => ({ label: p.name, nameVi: p.nameVi, hash: `#/dwarf-planets/${p.id}` }))
      },
      { 
        label: 'nav.moons', 
        hash: '#/moons',
        children: (S.data.moons || []).map(m => ({ label: m.name, nameVi: m.nameVi, hash: `#/moons/${m.id}` }))
      },
      { label: 'nav.missions', hash: '#/missions' },
      { label: 'nav.history', hash: '#/history' },
      { 
        label: 'nav.explore', 
        hash: '#/explore',
        children: [
          { label: 'explore.lab1.title', hash: '#/explore/weight' },
          { label: 'explore.lab2.title', hash: '#/explore/compare' },
          { label: 'explore.lab3.title', hash: '#/explore/age' }
        ]
        
      },
      { label: 'nav.galaxies', hash: '#/galaxies' },
      { label: 'nav.contact', hash: 'lienhe.html' }
    ];
  }

  let isOpen = false;

  function toggleMenu() {
    isOpen = !isOpen;
    const nav = qs('.nav');
    const toggle = qs('.nav__toggle');
    if (!nav || !toggle) return;
    nav.classList.toggle('nav--open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    updateToggleLabel(toggle);
    document.body.classList.toggle('nav-open', isOpen);
  }

  function updateToggleLabel(toggle = qs('.nav__toggle')) {
    if (!toggle) return;
    const state = S.i18n.lang === 'vi'
      ? (isOpen ? 'Đóng menu' : 'Mở menu')
      : (isOpen ? 'Close menu' : 'Open menu');
    toggle.setAttribute('aria-label', state);
  }

  function closeMenu() {
    if (!isOpen) return;
    isOpen = false;
    const nav = qs('.nav');
    const toggle = qs('.nav__toggle');
    if (nav) nav.classList.remove('nav--open');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      updateToggleLabel(toggle);
    }
    document.body.classList.remove('nav-open');
  }

  function mount(container) {
    clear(container);

    const skipLink = el('a', { href: '#app', class: 'skip-link' }, S.i18n.t('nav.skip'));
    container.appendChild(skipLink);

    const brand = el('a', { href: '#/', class: 'nav__brand' }, [
      el('img', { src: 'images/LOGO/SoLaR1S.png', alt: 'SoLaR1s Logo', class: 'nav__logo' }),
      el('span', null, 'SOLARIS')
    ]);

    const LINKS = getLinks();

    const links = LINKS.map(item => {
      if (item.children) {
        const wrapper = el('div', { class: 'nav__link-wrapper' });
        
        // Thẻ cha (Có mũi tên)
        const trigger = el('a', { 
          href: item.hash, 
          class: 'nav__link nav__link-btn',
          dataset: { label: item.label }
        }, [
          el('span', { class: 'nav__link-text' }, S.i18n.t(item.label)),
          el('svg', { class: 'nav__chevron', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
            el('polyline', { points: '6 9 12 15 18 9' })
          ])
        ]);
        wrapper.appendChild(trigger);

        // Thẻ con (Dropdown menu)
        const dropdown = el('div', { class: 'nav__dropdown-menu' });
        item.children.forEach(child => {
          const isTool = child.label.startsWith('explore.');
          const childText = S.i18n.lang === 'vi' && child.nameVi && !isTool ? child.nameVi : S.i18n.t(child.label);
          
          dropdown.appendChild(el('a', { 
            href: child.hash, 
            class: 'nav__dropdown-item',
            dataset: { 
              nameEn: child.label, 
              nameVi: child.nameVi || child.label,
              isTool: isTool,
              label: child.label 
            }
          }, childText));
        });
        wrapper.appendChild(dropdown);

        return wrapper;
      } else {
        return el('a', { 
          href: item.hash, 
          class: 'nav__link',
          dataset: { label: item.label }
        }, S.i18n.t(item.label));
      }
    });

    const searchBar = el('button', { 
      class: 'nav__search-bar', 'aria-label': 'Search',
      onclick: () => S.components.searchModal.openModal()
    });
    searchBar.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
      <span class="nav__search-text">${S.i18n.lang === 'vi' ? 'Tìm kiếm...' : 'Search...'}</span>
    `;

    const langBtn = el('button', { 
      class: 'nav__lang', type: 'button', 'aria-label': 'Toggle language',
      onclick: () => S.i18n.toggle() 
    }, `🌐 ${S.i18n.lang.toUpperCase()}`);

    const toggle = el('button', {
        class: 'nav__toggle', type: 'button', 'aria-expanded': 'false',
        'aria-label': S.i18n.lang === 'vi' ? 'Mở menu' : 'Open menu',
        onclick: toggleMenu,
      }, [
        el('span', { class: 'nav__toggle-bar' }),
        el('span', { class: 'nav__toggle-bar' }),
        el('span', { class: 'nav__toggle-bar' }),
      ]
    );

    const nav = el('nav', { class: 'nav' }, [
      brand,
      el('div', { class: 'nav__links', id: 'nav-links' }, links),
      el('div', { class: 'nav__actions' }, [searchBar, langBtn, toggle])
    ]);

    container.appendChild(nav);

    window.addEventListener('hashchange', closeMenu);
    window.addEventListener('resize', () => { if (window.innerWidth > 1200 && isOpen) closeMenu(); });
  }

  function updateLangBtn() {
    const btn = qs('.nav__lang');
    if (btn) btn.textContent = `🌐 ${S.i18n.lang.toUpperCase()}`;
    updateToggleLabel();
    
    const searchText = qs('.nav__search-text');
    if (searchText) searchText.textContent = S.i18n.lang === 'vi' ? 'Tìm kiếm...' : 'Search...';

    // Cập nhật thẻ cha
    qsa('.nav__link[data-label]').forEach(a => {
      const label = a.dataset.label;
      const textSpan = a.querySelector('.nav__link-text');
      if (textSpan) textSpan.textContent = S.i18n.t(label);
      else if (label) a.textContent = S.i18n.t(label);
    });

    // Cập nhật thẻ con (Dropdown items)
    qsa('.nav__dropdown-item').forEach(a => {
      const nameEn = a.dataset.nameEn;
      const nameVi = a.dataset.nameVi;
      const isTool = a.dataset.isTool === 'true';
      
      if (isTool) {
        a.textContent = S.i18n.t(a.dataset.label);
      } else {
        a.textContent = S.i18n.lang === 'vi' && nameVi ? nameVi : nameEn;
      }
    });
  }

  function setActive(currentHash) {
    qsa('.nav__link, .nav__dropdown-item').forEach((a) => {
      const href = a.getAttribute('href');
      if (href && href.startsWith('#')) {
        const active = href === currentHash || (href !== '#/' && currentHash.startsWith(href + '/'));
        a.classList.toggle('is-active', active);
      }
    });

    qsa('.nav__link-wrapper').forEach(wrapper => {
      const hasActiveChild = wrapper.querySelector('.nav__dropdown-item.is-active');
      const parentLink = wrapper.querySelector('.nav__link');
      if (parentLink) {
        if (hasActiveChild) parentLink.classList.add('is-active');
        else parentLink.classList.remove('is-active');
      }
    });
  }

  S.components.nav = { mount, setActive, closeMenu, updateLangBtn };
})();