/**
 * Adds a smooth 3D tilt effect on mouse move for elements with class .planet-card
 */
(function () {
  const S = window.SOLARIS;
  
  function applyTilt() {
    const cards = document.querySelectorAll('.planet-card, .mission-card');
    
    cards.forEach(card => {
      card.classList.add('tilt-target');
      
      // Tránh gắn nhiều lần event listener
      if (card.dataset.tiltActive) return;
      card.dataset.tiltActive = 'true';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -10; // Max 10 deg
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
        card.style.transition = 'transform 0.5s var(--ease-out-expo)';
      });
      
      card.addEventListener('mouseenter', () => {
        card.style.transition = 'none'; // Tắt transition khi bắt đầu di chuột để không bị lag
      });
    });
  }

  S.features.tiltEffect = { applyTilt };
})();