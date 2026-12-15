(function () {
  const S = window.SOLARIS;

  function boot() {
    S.i18n.init();

    S.router.defineRoutes([
      { pattern: '#/',                  view: 'home',              title: 'Home' },
      { pattern: '#/sun',               view: 'sun',               title: 'The Sun' },
      { pattern: '#/planets',           view: 'planetsList',       title: 'Planets' },
      { pattern: '#/planets/:id',       view: 'planetDetail',      title: 'Planet' },
      { pattern: '#/dwarf-planets',     view: 'dwarfPlanetsList',  title: 'Dwarf Planets' },
      { pattern: '#/dwarf-planets/:id', view: 'planetDetail',      title: 'Dwarf Planet' },
      { pattern: '#/moons',             view: 'moonsList',         title: 'Moons' },
      { pattern: '#/moons/:id',         view: 'moonDetail',        title: 'Moon' },
      { pattern: '#/missions',          view: 'missionsList',      title: 'Missions' },
      { pattern: '#/missions/:id',      view: 'missionDetail',     title: 'Mission' },
      { pattern: '#/history',           view: 'historyView',       title: 'History' },
      { pattern: '#/galaxies',          view: 'galaxiesView',      title: 'Galaxies' },
      { pattern: '#/explore',           view: 'exploreHub',        title: 'Explore' },
      { pattern: '#/explore/model',     view: 'solarModel',        title: 'Solar System' },
      { pattern: '#/explore/compare',   view: 'comparisonLabView', title: 'Comparison' },
      { pattern: '#/explore/age',       view: 'ageCalculatorView', title: 'Age Calculator' },
      { pattern: '#/explore/weight',    view: 'weightCalculatorView', title: 'Weight Calculator' },
    ]);

    const header = document.getElementById('site-header');
    const footer = document.getElementById('site-footer');

    if (header) S.components.nav.mount(header);
    if (footer) S.components.footer.mount(footer);
    if (S.components.backButton) S.components.backButton.create();
    if (S.components.searchModal) S.components.searchModal.create();

    // Render page underneath intro (so it's ready when intro closes)
    if (!location.hash) {
      history.replaceState(null, '', `${location.pathname}${location.search}#/`);
    }
    S.router.render();

    // Show intro AFTER page renders, on top of everything
    if (S.components.intro) S.components.intro.init();

    console.info(`SOLARIS v${S.version} — ready.`);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();