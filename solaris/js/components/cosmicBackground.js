/**
 * Cosmic Dynamic Background — Planet Specific Effects.
 */
(function () {
  const S = window.SOLARIS;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let particles = [];
  let streams = []; 
  let type = 'planet';
  let planetId = '';
  let baseColor = '#F0B429';
  let width = 0, height = 0;
  let time = 0;

  function hexToRgb(hex) {
    const c = (hex || '#F0B429').replace('#', '');
    return { r: parseInt(c.substring(0, 2), 16), g: parseInt(c.substring(2, 4), 16), b: parseInt(c.substring(4, 6), 16) };
  }

  function initBg(bgType, color, id) {
    type = bgType;
    baseColor = color;
    planetId = id || '';
    
    if (canvas) return;

    canvas = document.createElement('canvas');
    canvas.className = 'cosmic-bg-canvas';
    document.body.prepend(canvas);
    ctx = canvas.getContext('2d');

    resize();
    window.addEventListener('resize', resize);
    createParticles();
    loop();
  }

  function resize() {
    if (!canvas) return;
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    streams = [];
    const rgb = hexToRgb(baseColor);

    // 1. MẶT TRỜI (Lửa bốc lên)
    if (type === 'sun') {
      for (let i = 0; i < 150; i++) {
        particles.push({
          x: Math.random() * width, y: height + Math.random() * 100,
          vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 3 - 1,
          size: Math.random() * 4 + 1, alpha: Math.random(),
          color: Math.random() > 0.5 ? '255, 150, 0' : '255, 50, 0'
        });
      }
    } 
    // 2. SỨ MỆNH (Warp Speed)
    else if (type === 'mission') {
      for (let i = 0; i < 100; i++) {
        particles.push({
          x: Math.random() * width, y: Math.random() * height,
          z: Math.random() * width, color: `rgba(232, 237, 245, ${Math.random() * 0.5 + 0.2})`
        });
      }
    }
    // 3. SAO MỘC & SAO THỔ (Dòng chảy khí quyển siêu tốc)
    else if (planetId === 'jupiter' || planetId === 'saturn') {
      for (let i = 0; i < 25; i++) {
        streams.push({
          yBase: Math.random() * height,
          amp1: Math.random() * 120 + 60,    
          freq1: Math.random() * 0.002 + 0.001, 
          amp2: Math.random() * 50 + 20,     
          freq2: Math.random() * 0.005 + 0.002,
          speed: Math.random() * 1.5 + 0.5,  // TĂNG TỐC ĐỘ UỐN LƯỢN
          phase: Math.random() * Math.PI * 2,
          width: Math.random() * 2 + 0.5,
          alpha: Math.random() * 0.15 + 0.05
        });
      }
      
      for (let i = 0; i < 150; i++) {
        particles.push({
          x: Math.random() * width, 
          y: Math.random() * height,
          vx: Math.random() * 8 + 3, // TĂNG TỐC ĐỘ BAY CỦA BỤI (nhanh gấp 3)
          size: Math.random() * 2 + 0.5,
          alpha: Math.random() * 0.8 + 0.2
        });
      }
    }
    // 4. HÀNH TINH BĂNG (Gió băng lướt nhanh)
    else if (planetId === 'uranus' || planetId === 'neptune') {
      for (let i = 0; i < 80; i++) {
        particles.push({
          x: Math.random() * width, y: Math.random() * height,
          len: Math.random() * 60 + 20, vx: (Math.random() - 0.5) * 6,
          vy: Math.random() * 2 - 1, alpha: Math.random() * 0.4 + 0.1
        });
      }
    }
    // 5. TRÁI ĐẤT & SAO KIM (Hào quang bồng bềnh)
    else if (planetId === 'earth' || planetId === 'venus') {
      for (let i = 0; i < 30; i++) {
        particles.push({
          x: Math.random() * width, y: Math.random() * height,
          size: Math.random() * 100 + 50, vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2, alpha: Math.random() * 0.06 + 0.02
        });
      }
    }
    // 6. HÀNH TINH ĐÁ, VỆ TINH (Bụi vũ trụ)
    else {
      for (let i = 0; i < 100; i++) {
        particles.push({
          x: Math.random() * width, y: Math.random() * height,
          size: Math.random() * 2 + 1, vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.1, alpha: Math.random() * 0.6 + 0.2
        });
      }
    }
  }

  function loop() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const rgb = hexToRgb(baseColor);
    
    // TĂNG TỐC ĐỘ TRÔI CỦA THỜI GIAN TỔNG THỂ (Nhanh gấp 4)
    time += 0.02; 

    if (type === 'sun') {
      ctx.globalCompositeOperation = 'screen';
      for (let p of particles) {
        p.x += p.vx; p.y += p.vy; p.alpha -= 0.005;
        if (p.y < -50 || p.alpha <= 0) { p.y = height + 50; p.x = Math.random() * width; p.alpha = Math.random() * 0.8 + 0.2; }
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    } 
    else if (type === 'mission') {
      for (let p of particles) {
        p.z -= 10;
        if (p.z <= 0) { p.z = width; p.x = Math.random() * width; p.y = Math.random() * height; }
        const x = (p.x - width / 2) * (width / p.z) + width / 2;
        const y = (p.y - height / 2) * (width / p.z) + height / 2;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    else if (planetId === 'jupiter' || planetId === 'saturn') {
      ctx.globalCompositeOperation = 'screen'; 
      
      const streamColor = planetId === 'jupiter' ? '255, 200, 120' : '240, 230, 160';

      streams.forEach(s => {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 20) {
          let y = s.yBase + 
                  Math.sin(x * s.freq1 + time * s.speed + s.phase) * s.amp1 +
                  Math.sin(x * s.freq2 - time * s.speed * 1.5) * s.amp2;
                  
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        
        const grad = ctx.createLinearGradient(0, 0, width, 0);
        grad.addColorStop(0, `rgba(${streamColor}, 0)`);
        grad.addColorStop(0.2, `rgba(${streamColor}, ${s.alpha})`);
        grad.addColorStop(0.8, `rgba(${streamColor}, ${s.alpha})`);
        grad.addColorStop(1, `rgba(${streamColor}, 0)`);
        
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.width;
        ctx.stroke();
      });

      for (let p of particles) {
        p.x += p.vx;
        if (p.x > width) { p.x = 0; p.y = Math.random() * height; }
        
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.beginPath(); 
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); 
        ctx.fill();
      }
      
      ctx.globalCompositeOperation = 'source-over';
    }
    else if (planetId === 'uranus' || planetId === 'neptune') {
      for (let p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x > width + 100) p.x = -100;
        if (p.x < -100) p.x = width + 100;
        
        ctx.beginPath(); ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 5, p.y - p.vy * 5);
        ctx.strokeStyle = `rgba(200, 230, 255, ${p.alpha})`;
        ctx.lineWidth = 1.5; ctx.stroke();
      }
    }
    else if (planetId === 'earth' || planetId === 'venus') {
      for (let p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -200) p.x = width + 200;
        if (p.x > width + 200) p.x = -200;
        if (p.y < -200) p.y = height + 200;
        if (p.y > height + 200) p.y = -200;
        
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${p.alpha})`);
        grad.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
    }
    else {
      for (let p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
        
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
    }
    rafId = requestAnimationFrame(loop);
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
    if (canvas) { canvas.remove(); canvas = null; ctx = null; }
    particles = [];
    streams = [];
    window.removeEventListener('resize', resize);
  }

  S.components.cosmicBackground = { initBg, destroy };
})();