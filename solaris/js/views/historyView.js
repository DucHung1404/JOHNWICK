(function () {
  const S = window.SOLARIS;
  const { el } = S.utils.dom;

  let scrollListener = null;
  let observer = null;

  function render() {
    const events = S.data.history || [];

    const timelineItems = events.map((ev, index) => {
      const isLeft = ev.era.toLowerCase() === 'cosmic';
      const isFuture = ev.era.toLowerCase() === 'future';
      
      let title = ev.title;
      let desc = ev.desc;
      if (S.i18n.lang === 'vi' && S.i18n.dataTranslations.vi[`history-${index + 1}`]) {
        title = S.i18n.dataTranslations.vi[`history-${index + 1}`].title;
        desc = S.i18n.dataTranslations.vi[`history-${index + 1}`].desc;
      }

      const content = el('div', { class: 'timeline-content', dataset: { era: ev.era.toLowerCase() } }, [
        el('span', { class: 'timeline-date' }, ev.when),
        el('h3', { class: 'timeline-title' }, title),
        el('p', { class: 'timeline-desc' }, desc)
      ]);

      if (ev.image) {
        content.appendChild(el('div', { class: 'timeline-image-wrapper' }, [
          el('img', { src: ev.image, class: 'timeline-image', alt: title, loading: 'lazy' })
        ]));
      }

      const itemClass = `timeline-item ${isLeft ? 'timeline-item--left' : 'timeline-item--right'} ${isFuture ? 'timeline-item--final' : ''}`;

      return el('div', { class: itemClass, dataset: { era: ev.era.toLowerCase() } }, [
        content,
        el('div', { class: 'timeline-dot' }, el('span', { class: 'timeline-icon' }, ev.icon || '•'))
      ]);
    });

    const root = el('div', { class: 'history-page-immersive' }, [
      el('aside', { class: 'timeline-sidebar' }, [
        el('p', { class: 'timeline-sidebar__label' }, 'CURRENT ERA'),
        el('div', { class: 'timeline-sidebar__indicator' }, [
          el('div', { class: 'timeline-sidebar__line', id: 'sidebar-line' })
        ]),
        el('p', { class: 'timeline-sidebar__year', id: 'sidebar-year' }, '4.6 BYA')
      ]),
      el('section', { class: 'list-hero' }, [
        el('div', { class: 'container' }, [
          el('p', { class: 'hero__eyebrow' }, '4.6 Billion Years in the Making'),
          el('h1', { class: 'list-hero__title' }, S.i18n.lang === 'vi' ? 'Lịch sử Hệ Mặt Trời' : 'History of the Solar System'),
          el('p', { class: 'list-hero__lede' }, S.i18n.lang === 'vi' ? 'Cuộn xuống để du hành thời gian. Từ sự sụp đổ của tinh vân đến kỷ nguyên tàu thăm dò giữa các vì sao.' : 'Scroll down to travel through time. From the collapse of a nebula to the age of interstellar probes.'),
        ]),
      ]),
      el('section', { class: 'timeline-section' }, [
        el('div', { class: 'timeline-track' }, [
          el('div', { class: 'timeline-progress', id: 'timeline-progress' }),
          ...timelineItems
        ]),
      ]),
    ]);

    requestAnimationFrame(() => {
      const yearEl = document.getElementById('sidebar-year');
      const progressEl = document.getElementById('timeline-progress');
      const sidebarLine = document.getElementById('sidebar-line');
      const items = document.querySelectorAll('.timeline-item');
      const finalDot = document.querySelector('.timeline-item--final .timeline-dot');
      const track = document.querySelector('.timeline-track');

      observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            const era = entry.target.dataset.era;
            if (era === 'human' || era === 'future') {
              document.body.classList.add('era-human');
            } else {
              document.body.classList.remove('era-human');
            }
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -20% 0px' });
      items.forEach(item => observer.observe(item));

      scrollListener = () => {
        if (!track || !finalDot) return;
        
        const trackRect = track.getBoundingClientRect();
        const dotRect = finalDot.getBoundingClientRect();
        const viewportCenter = window.innerHeight / 2;

        // 1. Tính tổng chiều dài thanh tiến trình (từ đỉnh track đến tâm của dot cuối cùng)
        const totalDistance = (dotRect.top + dotRect.height / 2) - trackRect.top;
        
        // 2. Gán chiều cao thực tế cho thanh tiến trình để nó không bị chạy quá đà
        if (progressEl) progressEl.style.height = `${Math.max(0, totalDistance)}px`;

        // 3. Tính toán phần trăm đã cuộn
        const currentDistance = viewportCenter - trackRect.top;
        let scrollPercent = currentDistance / totalDistance;
        scrollPercent = Math.max(0, Math.min(1, scrollPercent));
        
        if (progressEl) progressEl.style.transform = `translateX(-50%) scaleY(${scrollPercent})`;
        if (sidebarLine) sidebarLine.style.transform = `scaleY(${scrollPercent})`;

        // 4. Cập nhật text bên trái
        items.forEach((item) => {
          const itemRect = item.getBoundingClientRect();
          if (itemRect.top < viewportCenter && itemRect.bottom > viewportCenter) {
            const dateText = item.querySelector('.timeline-date').textContent;
            if (yearEl) yearEl.textContent = dateText;
          }
        });
      };
      
      window.addEventListener('scroll', scrollListener, { passive: true });
      scrollListener();
    });

    return root;
  }

  function destroy() {
    if (scrollListener) { window.removeEventListener('scroll', scrollListener); scrollListener = null; }
    if (observer) { observer.disconnect(); observer = null; }
    document.body.classList.remove('era-human');
  }

  S.views.historyView = { render, destroy };
})();