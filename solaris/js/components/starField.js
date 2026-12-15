/**
 * Star field background — Twinkling Stars & Shooting Stars (Dense Edition).
 */
(function () {
  const S = window.SOLARIS;

  let rafId = null;
  let resizeHandler = null;
  let visibilityHandler = null;
  let currentCanvas = null;

  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (resizeHandler) { window.removeEventListener('resize', resizeHandler); resizeHandler = null; }
    if (visibilityHandler) { document.removeEventListener('visibilitychange', visibilityHandler); visibilityHandler = null; }
    currentCanvas = null;
  }

  function autoInit() {
    const canvas = document.querySelector('#starfield');
    if (canvas && canvas === currentCanvas) return;

    cleanup();
    if (!canvas) return;

    currentCanvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0, height = 0;
    let stars = [];
    let shootingStars = [];

    function generateStars() {
      // TĂNG MẬT ĐỘ SAO: Giảm mẫu số từ 8000 xuống 4000, tăng max lên 450
      const count = Math.max(150, Math.min(450, Math.floor((width * height) / 4000)));
      stars = Array.from({ length: count }, () => {
        const isLarge = Math.random() > 0.85;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: isLarge ? Math.random() * 1.4 + 1.0 : Math.random() * 0.7 + 0.2,
          baseAlpha: Math.random() * 0.4 + 0.3,
          speed: Math.random() * 2.5 + 1.0,
          phase: Math.random() * Math.PI * 2,
          isLarge: isLarge
        };
      });
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      generateStars();
    }

    function spawnShootingStar() {
      // TĂNG TẦN SUẤT SAO BĂNG: Từ 0.008 lên 0.035, cho phép tối đa 7 sao băng
      if (Math.random() > 0.035 || shootingStars.length > 7) return; 
      
      shootingStars.push({
        x: Math.random() * width,
        y: -20,
        len: Math.random() * 100 + 50, // Làm đuôi sao băng dài hơn một chút
        speed: Math.random() * 8 + 5,  // Bay nhanh hơn
        angle: Math.PI / 4 + (Math.random() * 0.2 - 0.1),
        life: 1
      });
    }

    function drawShootingStars() {
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += Math.cos(ss.angle) * ss.speed;
        ss.y += Math.sin(ss.angle) * ss.speed;
        ss.life -= 0.004; // Mờ dần nhanh hơn chút
        
        const endX = ss.x - Math.cos(ss.angle) * ss.len;
        const endY = ss.y - Math.sin(ss.angle) * ss.len;
        
        const grad = ctx.createLinearGradient(ss.x, ss.y, endX, endY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${ss.life})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(endX, endY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        if (ss.life <= 0 || ss.y > height + 100 || ss.x > width + 100) {
          shootingStars.splice(i, 1);
        }
      }
    }

    function animate(t) {
      if (!currentCanvas) return;
      
      const time = t / 1000; 
      ctx.clearRect(0, 0, width, height);
      
      // Vẽ các ngôi sao lấp lánh
      for (const s of stars) {
        const alpha = s.baseAlpha + Math.sin(time * s.speed + s.phase) * 0.45;
        const finalAlpha = Math.max(0.05, Math.min(1, alpha)); 
        
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        
        if (s.isLarge && finalAlpha > 0.7) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = `rgba(255, 255, 255, 0.9)`;
          ctx.fillStyle = `rgba(255, 255, 255, ${finalAlpha})`;
        } else {
          ctx.shadowBlur = 0; 
          ctx.fillStyle = `rgba(232, 237, 245, ${finalAlpha})`;
        }
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      spawnShootingStar();
      drawShootingStars();

      rafId = requestAnimationFrame(animate);
    }

    function start() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(animate);
    }

    function stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    resize();

    resizeHandler = () => { resize(); };
    window.addEventListener('resize', resizeHandler);

    visibilityHandler = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', visibilityHandler);

    start();
  }

  S.components.starField = { autoInit };
})();