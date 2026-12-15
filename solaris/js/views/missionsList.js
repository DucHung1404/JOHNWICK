(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  function createCard(m) {
    const desc = S.i18n.lang === 'vi' && S.i18n.dataTranslations.vi[m.id] ? S.i18n.dataTranslations.vi[m.id].description : m.description;

    const card = el('a', {
      href: `#/missions/${m.id}`, class: 'mission-card', style: `--mission-color: ${m.color};`,
    }, [
      el('div', { class: 'mission-card__header' }, [
        el('span', { class: 'mission-card__year' }, String(m.launchYear)),
        el('span', { class: `mission-card__status mission-card__status--${m.status.toLowerCase()}` }, m.status),
      ]),
      el('h3', { class: 'mission-card__name' }, m.name),
      el('p', { class: 'mission-card__agency' }, m.agency),
    ]);

    if (m.imageUrl) {
      card.appendChild(el('div', { class: 'mission-card__img-wrapper' }, [
        el('img', { src: m.imageUrl, alt: m.name, class: 'mission-card__img', loading: 'lazy' })
      ]));
    }

    card.appendChild(el('p', { class: 'mission-card__target' }, m.target));
    card.appendChild(el('p', { class: 'mission-card__desc' }, desc));

    return card;
  }

  function render() {
    const missions = (S.data.missions || []).slice().sort((a, b) => a.launchYear - b.launchYear);
    return el('div', { class: 'missions-page' }, [
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, S.i18n.lang === 'vi' ? 'Hành trình Nhân loại' : 'Humanity’s Journey'),
          el('h1', { class: 'list-hero__title' }, S.i18n.lang === 'vi' ? 'Sứ mệnh Không gian' : 'Space Missions'),
          el('p', { class: 'list-hero__lede' }, S.i18n.lang === 'vi' ? 'Các tàu thăm dò robot và tàu vũ trụ có phi hành đoàn đã mở rộng hiểu biết của chúng ta về Hệ Mặt Trời.' : 'Robotic probes and crewed spacecraft that have expanded our understanding of the Solar System.'),
        ]),
      ]),
      el('section', { class: 'list-section' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'mission-grid', 'data-reveal': '' }, missions.map(createCard)),
        ]),
      ]),
    ]);
  }

  S.views.missionsList = { render };
})();