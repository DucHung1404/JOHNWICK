(function () {
  const S = window.SOLARIS;
  const { clear } = S.utils.dom;

  const routes = [];
  const scrollMemory = {};
  let currentView = null;

  function defineRoutes(defs) {
    routes.length = 0;
    for (const d of defs) routes.push(d);
  }

  function match(hash) {
    for (const r of routes) {
      if (r.pattern === hash) return { route: r, params: {} };
      if (r.pattern.includes(':')) {
        const rp = r.pattern.split('/');
        const hp = hash.split('/');
        if (rp.length !== hp.length) continue;
        const params = {};
        let ok = true;
        for (let i = 0; i < rp.length; i++) {
          if (rp[i].startsWith(':')) params[rp[i].slice(1)] = hp[i];
          else if (rp[i] !== hp[i]) { ok = false; break; }
        }
        if (ok) return { route: r, params };
      }
    }
    return null;
  }

  function render() {
    const hash = location.hash || '#/';
    const app = document.getElementById('app');
    if (!app) return;

    if (currentView && currentView.__id) scrollMemory[currentView.__id] = window.scrollY;
    if (currentView && typeof currentView.destroy === 'function') {
      try { currentView.destroy(); } catch (e) {}
    }

    if (S.components.cosmicBackground) S.components.cosmicBackground.destroy();

    // Hàm thực thi việc thay đổi DOM
    const updateDOM = () => {
      clear(app);
      const matched = match(hash);
      const viewName = matched ? matched.route.view : 'notFound';
      let view = S.views[viewName];

      if (!view) view = S.views.notFound;

      try {
        const node = view.render(matched ? matched.params : {});
        if (node) app.appendChild(node);
        currentView = view;
      } catch (err) {
        app.appendChild(S.views.notFound.render({ error: err.message }));
        currentView = S.views.notFound;
      }
    };

    // KÍCH HOẠT MORPH TRANSITION
    if (document.startViewTransition) {
      document.startViewTransition(() => updateDOM());
    } else {
      updateDOM(); // Fallback cho trình duyệt cũ
    }

    // Các tác vụ chạy sau khi render (Scroll, Nav active...)
    setTimeout(() => {
      const saved = scrollMemory[hash];
      window.scrollTo(0, typeof saved === 'number' ? saved : 0);

      if (S.components.nav) S.components.nav.setActive(hash);
      document.title = `${match(hash) && match(hash).route.title ? match(hash).route.title : 'Not Found'} — SoLaR1s`;

      if (S.components.starField) S.components.starField.autoInit();
      if (S.components.scrollReveal) S.components.scrollReveal.init();
      if (S.features.tiltEffect) S.features.tiltEffect.applyTilt();
      if (S.components.backButton) S.components.backButton.updateVisibility(hash);
    }, 50);
  }

  window.addEventListener('hashchange', render);
  S.router = { defineRoutes, render };
})();