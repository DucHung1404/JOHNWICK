/**
 * Cinematic intro splash — Your Name style shooting stars.
 */
(function () {
  const S = window.SOLARIS;

  const STORAGE_KEY = 'solaris-intro-seen';
  let overlay = null;

  function shouldShow() {
    try {
      if (localStorage.getItem(STORAGE_KEY) === '1') return false;
    } catch (e) { /* ignore */ }
    if (location.search.indexOf('skipintro') !== -1) return false;
    return true;
  }

  function markSeen() {
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch (e) { /* ignore */ }
  }

  function createStars(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    let width = 0, height = 0;
    let stars = [];
    let shootingStars = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      
      stars = Array.from({ length: 350 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.2,
        alpha: Math.random() * 0.7 + 0.3,
        speed: Math.random() * 4 + 1, 
        phase: Math.random() * Math.PI * 2,
      }));
    }

    // Hàm tạo 1 ngôi sao băng với thông số ngẫu nhiên
    function createShootingStar() {
      shootingStars.push({
        x: Math.random() * width * 1.2 - width * 0.1, 
        // Tọa độ Y ngẫu nhiên từ -50 đến -450 để các sao băng không dính chùm
        y: Math.random() * -400 - 50, 
        len: Math.random() * 100 + 200, 
        speed: Math.random() * 3 + 5,   
        angle: Math.PI / 3.5 + (Math.random() * 0.2 - 0.1),
        life: 1,
        width: Math.random() * 1.5 + 2.5, 
        glow: Math.random() * 8 + 15,     
      });
    }

    // Thuật toán duy trì số lượng sao băng
    function maintainShootingStars() {
      const MIN_STARS = 3;
      const MAX_STARS = 7;

      if (shootingStars.length < MIN_STARS) {
        // Nếu thiếu, bù đắp ngay lập tức để đủ 3 cái
        const needed = MIN_STARS - shootingStars.length;
        for (let i = 0; i < needed; i++) {
          createShootingStar();
        }
      } else if (shootingStars.length < MAX_STARS) {
        // Nếu đã đủ 3, thỉnh thoảng vẫn spawn thêm (khoảng 2% mỗi frame)
        if (Math.random() > 0.02) {
          createShootingStar();
        }
      }
    }

    function drawShootingStars() {
      ctx.save();
      // Dùng chế độ cộng sáng để các sao băng đè lên nhau rực rỡ hơn
      ctx.globalCompositeOperation = 'lighter';

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += Math.cos(ss.angle) * ss.speed;
        ss.y += Math.sin(ss.angle) * ss.speed;
        ss.life -= 0.005; // Mờ dần chậm

        // Xóa khi bay ra khỏi màn hình
        if (ss.life <= 0 || ss.y > height + 200 || ss.x > width + 200) {
          shootingStars.splice(i, 1);
          continue;
        }

        const endX = ss.x - Math.cos(ss.angle) * ss.len;
        const endY = ss.y - Math.sin(ss.angle) * ss.len;
        
        const perpX = -Math.sin(ss.angle);
        const perpY = Math.cos(ss.angle);
        const w = ss.width;

        // --- LỚP 1: Quầng sáng ngoài của đuôi ---
        ctx.beginPath();
        ctx.moveTo(ss.x + perpX * w * 2.5, ss.y + perpY * w * 2.5);
        ctx.lineTo(ss.x - perpX * w * 2.5, ss.y - perpY * w * 2.5);
        ctx.lineTo(endX, endY);
        ctx.closePath();
        
        const glowGrad = ctx.createLinearGradient(ss.x, ss.y, endX, endY);
        glowGrad.addColorStop(0, `rgba(180, 230, 255, ${ss.life * 0.4})`);
        glowGrad.addColorStop(1, 'rgba(100, 180, 255, 0)');
        ctx.fillStyle = glowGrad;
        ctx.fill();

        // --- LỚP 2: Đuôi chính dạng tam giác ---
        ctx.beginPath();
        ctx.moveTo(ss.x + perpX * w, ss.y + perpY * w);
        ctx.lineTo(ss.x - perpX * w, ss.y - perpY * w);
        ctx.lineTo(endX, endY);
        ctx.closePath();

        const tailGrad = ctx.createLinearGradient(ss.x, ss.y, endX, endY);
        tailGrad.addColorStop(0,    `rgba(255, 255, 255, ${ss.life})`);
        tailGrad.addColorStop(0.15, `rgba(220, 245, 255, ${ss.life * 0.95})`);
        tailGrad.addColorStop(0.5,  `rgba(160, 220, 255, ${ss.life * 0.5})`);
        tailGrad.addColorStop(1,    'rgba(100, 180, 255, 0)');
        
        ctx.fillStyle = tailGrad;
        ctx.fill();

        // --- LỚP 3: Đầu sao băng (Quầng sáng lan tỏa) ---
        const headRadius = w * 3.5;
        const headGrad = ctx.createRadialGradient(ss.x, ss.y, 0, ss.x, ss.y, headRadius);
        headGrad.addColorStop(0,    `rgba(255, 255, 255, ${ss.life})`);
        headGrad.addColorStop(0.25, `rgba(230, 245, 255, ${ss.life * 0.8})`);
        headGrad.addColorStop(0.6,  `rgba(150, 210, 255, ${ss.life * 0.3})`);
        headGrad.addColorStop(1,    'rgba(100, 180, 255, 0)');
        
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(ss.x, ss.y, headRadius, 0, Math.PI * 2);
        ctx.fill();

        // --- LỚP 4: Lõi đầu sao băng (chói nhất) ---
        ctx.shadowBlur = ss.glow;
        ctx.shadowColor = 'rgba(200, 240, 255, 1)';
        ctx.fillStyle = `rgba(255, 255, 255, ${ss.life})`;
        ctx.beginPath();
        ctx.arc(ss.x, ss.y, w * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }

    function frame(t) {
      const time = t / 1000;
      ctx.clearRect(0, 0, width, height);

      // 1. Vẽ sao lấp lánh
      for (const s of stars) {
        const a = s.alpha + Math.sin(time * s.speed + s.phase) * 0.5;
        const finalAlpha = Math.max(0, Math.min(1, a));
        
        ctx.fillStyle = `rgba(232, 237, 245, ${finalAlpha})`;
        if (s.r > 1.2 && finalAlpha > 0.8) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#ffffff';
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0; 

      // 2. Duy trì và vẽ sao băng
      maintainShootingStars();
      drawShootingStars();

      rafId = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }

  function build() {
    const el = document.createElement('div');
    el.className = 'intro-overlay';
    el.id = 'intro-overlay';

    const canvas = document.createElement('canvas');
    canvas.className = 'intro-stars';
    el.appendChild(canvas);

    const content = document.createElement('div');
    content.className = 'intro-content';

    const lines = [
      { key: 'intro.line1', delay: 0.4 },
      { key: 'intro.line2', delay: 1.4 },
      { key: 'intro.line3', delay: 2.4 },
      { key: 'intro.line4', delay: 3.4, big: true },
    ];

    lines.forEach((l) => {
      const p = document.createElement('p');
      p.className = 'intro-line' + (l.big ? ' intro-line--big' : '');
      p.textContent = S.i18n.t(l.key);
      p.style.animationDelay = l.delay + 's';
      content.appendChild(p);
    });

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'intro-btn';
    btn.textContent = S.i18n.t('intro.btn');
    btn.addEventListener('click', () => close(true));
    content.appendChild(btn);

    el.appendChild(content);

    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'intro-skip';
    skip.textContent = S.i18n.t('intro.skip');
    skip.addEventListener('click', () => close(false));
    el.appendChild(skip);

    document.body.appendChild(el);

    const destroyStars = createStars(canvas);
    overlay = { el, destroyStars };

    window.addEventListener('keydown', onKey);
    function onKey(e) {
      if (e.key === 'Escape') {
        window.removeEventListener('keydown', onKey);
        close(false);
      }
    }
  }

  function close(goHome) {
    if (!overlay) return;
    overlay.el.classList.add('intro-overlay--closing');
    markSeen();

    setTimeout(() => {
      if (overlay) {
        overlay.destroyStars();
        overlay.el.remove();
        overlay = null;
      }
      document.body.classList.remove('intro-active');

      if (goHome && location.hash !== '#/' && location.hash !== '') {
        location.hash = '#/';
      }
    }, 800);
  }

  function init() {
    if (!shouldShow()) return false;
    document.body.classList.add('intro-active');
    build();
    return true;
  }

  S.components.intro = { init };
})();