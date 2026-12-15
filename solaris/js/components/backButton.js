(function () {
  const S = window.SOLARIS;
  let btn = null;

  function create() {
    if (document.getElementById('global-back-btn')) return;
    
    btn = document.createElement('button');
    btn.id = 'global-back-btn';
    btn.className = 'global-back-btn';
    // Icon mũi tên chỉ sang trái
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
      </svg>
      <span>Quay lại</span>
    `;
    
    btn.addEventListener('click', smartBack);
    document.body.appendChild(btn);
  }

  function smartBack() {
    const hash = location.hash || '#/';
    
    // Logic quay lại thông minh (quay về trang danh sách gốc, không phải lùi lịch sử)
    if (hash.startsWith('#/planets/')) location.hash = '#/planets';
    else if (hash.startsWith('#/dwarf-planets/')) location.hash = '#/dwarf-planets';
    else if (hash.startsWith('#/moons/')) location.hash = '#/moons';
    else if (hash.startsWith('#/missions/')) location.hash = '#/missions';
    else if (hash.startsWith('#/explore/')) location.hash = '#/explore';
    else location.hash = '#/'; // Fallback
  }

  function updateVisibility(hash) {
    if (!btn) return;
    // Ẩn nút khi ở Trang chủ
    if (hash === '#/' || hash === '' || hash === '#') {
      btn.classList.remove('is-visible');
    } else {
      btn.classList.add('is-visible');
    }
  }

  S.components.backButton = { create, updateVisibility };
})();