(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  let mountRafId = null;
  let activeModel = null;

  function render() {
    const root = el('div', { class: 'explore-page' }, [
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, 'Interactive Exploration'),
          el('h1', { class: 'list-hero__title' }, 'The Solar System'),
          el('p', { class: 'list-hero__lede' },
            'Hover to identify any world. Click to open its page.'
          ),
        ]),
      ]),
      el('section', { class: 'solar-model' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'solar-model__frame' }, [
            el('div', { class: 'solar-model__mount' }),
          ]),
          el('p', { class: 'solar-model__hint' },
            'Sizes, distances, and orbital periods are compressed for clarity'
          ),
        ]),
      ]),
    ]);

    mountRafId = requestAnimationFrame(() => {
      mountRafId = null;
      if (!root.isConnected) return;
      const mount = root.querySelector('.solar-model__mount');
      if (mount) activeModel = S.features.solarSystemModel.create(mount);
    });

    return root;
  }

  function destroy() {
    if (mountRafId) cancelAnimationFrame(mountRafId);
    if (activeModel) activeModel.destroy();
  }

  S.views.solarModel = { render, destroy };
})();