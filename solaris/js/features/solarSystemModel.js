/**
 * Interactive Solar System Model — Transparent Edition.
 */
(function () {
  const S = window.SOLARIS;

  const PLANET_CONFIG = [
    { id: 'mercury', au: 0.387, diameterKm: 4879,   periodYears: 0.241 },
    { id: 'venus',   au: 0.723, diameterKm: 12104,  periodYears: 0.615 },
    { id: 'earth',   au: 1.000, diameterKm: 12756,  periodYears: 1.000 },
    { id: 'mars',    au: 1.524, diameterKm: 6792,   periodYears: 1.881 },
    { id: 'jupiter', au: 5.204, diameterKm: 142984, periodYears: 11.86 },
    { id: 'saturn',  au: 9.573, diameterKm: 120536, periodYears: 29.46 },
    { id: 'uranus',  au: 19.165, diameterKm: 51118, periodYears: 84.01 },
    { id: 'neptune', au: 30.178, diameterKm: 49528, periodYears: 164.8 },
  ];

  const ORBIT_MIN_FRAC = 0.28;
  const ORBIT_MAX_FRAC = 0.95;
  const PLANET_BASE_FRAC = 0.008;
  const SUN_FRAC = 0.085;
  const EARTH_DIAMETER_KM = 12756;
  const TRAIL_LENGTH = 15;

  function hexToRgba(hex, alpha) {
    if (!hex || hex.length < 7) return `rgba(232, 237, 245, ${alpha})`;
    return `rgba(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}, ${alpha})`;
  }

  function create(container) {
    if (!container) return { destroy: () => {} };
    const planetData = S.data.planets || [];
    
    const planets = PLANET_CONFIG.map((cfg) => {
      const data = planetData.find((p) => p.id === cfg.id);
      if (!data) return null;
      return {
        id: cfg.id, name: data.name, color: data.accentColor || '#E8EDF5', au: cfg.au, diameterKm: cfg.diameterKm, periodYears: cfg.periodYears,
        angle: Math.random() * Math.PI * 2, orbitRadius: 0, radius: 0, x: 0, y: 0, trail: []
      };
    }).filter(Boolean);

    if (planets.length === 0) return { destroy: () => {} };

    container.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'solar-model__canvas-wrapper';
    const canvas = document.createElement('canvas');
    canvas.className = 'solar-model__canvas';
    wrapper.appendChild(canvas);

    const controls = document.createElement('div');
    controls.className = 'solar-model__controls';
    const pauseBtn = document.createElement('button');
    pauseBtn.type = 'button'; pauseBtn.className = 'solar-model__btn'; pauseBtn.textContent = '❚❚ Pause';

    const speedWrap = document.createElement('div');
    speedWrap.className = 'solar-model__speeds';
    const SPEEDS = [0.5, 1, 2];
    const speedButtons = SPEEDS.map((s) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'solar-model__btn solar-model__btn--speed';
      b.textContent = `${s}×`; b.dataset.speed = String(s);
      if (s === 1) b.classList.add('is-active');
      speedWrap.appendChild(b); return b;
    });

    controls.appendChild(pauseBtn); controls.appendChild(speedWrap);
    wrapper.appendChild(controls); container.appendChild(wrapper);

    const fallback = document.createElement('ul');
    fallback.className = 'solar-model__fallback';
    planets.forEach((p) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#/planets/${p.id}`; a.textContent = p.name;
      li.appendChild(a); fallback.appendChild(li);
    });
    container.appendChild(fallback);

    const ctx = canvas.getContext('2d');
    if (!ctx) return { destroy: () => {} };

    let width = 0, height = 0, sunX = 0, sunY = 0, sunRadius = 0;
    let rafId = null, lastTime = 0, paused = false, speedMultiplier = 1;
    let mouseX = -9999, mouseY = -9999, hoveredId = null;

    function computeLayout() {
      const minDim = Math.min(width, height);
      sunX = width / 2; sunY = height / 2; sunRadius = minDim * SUN_FRAC;
      const halfDim = minDim / 2;
      const logMin = Math.log10(PLANET_CONFIG[0].au);
      const logMax = Math.log10(PLANET_CONFIG[PLANET_CONFIG.length - 1].au);
      const logRange = logMax - logMin;

      planets.forEach((p) => {
        const t = (Math.log10(p.au) - logMin) / logRange;
        p.orbitRadius = (ORBIT_MIN_FRAC + t * (ORBIT_MAX_FRAC - ORBIT_MIN_FRAC)) * halfDim;
        const norm = Math.sqrt(p.diameterKm) / Math.sqrt(EARTH_DIAMETER_KM);
        p.radius = Math.max(3.5, norm * minDim * PLANET_BASE_FRAC);
      });
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      width = rect.width; height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      computeLayout(); updatePositions();
    }

    function updatePositions() {
      for (const p of planets) {
        p.x = sunX + Math.cos(p.angle) * p.orbitRadius;
        p.y = sunY + Math.sin(p.angle) * p.orbitRadius;
        if (!paused) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > TRAIL_LENGTH) p.trail.shift();
        }
      }
    }

    function updateAngles(dt) {
      for (const p of planets) {
        const visualPeriod = 12 * Math.sqrt(p.periodYears);
        p.angle += ((2 * Math.PI) / visualPeriod) * dt * speedMultiplier;
      }
    }

    function drawPlanet(p) {
      if (p.trail.length > 1) {
        ctx.beginPath(); ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let i = 1; i < p.trail.length; i++) ctx.lineTo(p.trail[i].x, p.trail[i].y);
        ctx.strokeStyle = hexToRgba(p.color, 0.15); 
        ctx.lineWidth = p.radius * 0.8; ctx.lineCap = 'round'; ctx.stroke();
      }

      if (hoveredId === p.id) {
        ctx.fillStyle = hexToRgba(p.color, 0.25); 
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2); ctx.fill();
      }

      const isSaturn = p.id === 'saturn';
      const ringAngle = Math.PI / 6;
      
      const drawRing = (isFront) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ringAngle);
        ctx.scale(1, 0.25);
        ctx.beginPath();
        if (isFront) ctx.arc(0, 0, p.radius * 2, 0, Math.PI);
        else ctx.arc(0, 0, p.radius * 2, Math.PI, Math.PI * 2);
        ctx.strokeStyle = 'rgba(228, 201, 124, 0.6)';
        ctx.lineWidth = p.radius * 0.5;
        ctx.stroke();
        ctx.restore();
      };

      if (isSaturn) drawRing(false);

      ctx.fillStyle = p.color; 
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();

      const angleToSun = Math.atan2(sunY - p.y, sunX - p.x);
      const lightX = p.x + Math.cos(angleToSun) * p.radius * 0.4;
      const lightY = p.y + Math.sin(angleToSun) * p.radius * 0.4;

      const grad = ctx.createRadialGradient(lightX, lightY, p.radius * 0.1, p.x, p.y, p.radius * 1.1);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.5)'); 
      grad.addColorStop(0.3, 'rgba(255, 255, 255, 0)'); 
      grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.5)');     
      grad.addColorStop(1, 'rgba(0, 0, 0, 0.9)');       

      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();

      if (isSaturn) drawRing(true);

      if (hoveredId === p.id) {
        ctx.font = '600 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        const text = p.name; const textW = ctx.measureText(text).width; const pad = 8; const labelY = p.y - p.radius - 15;
        ctx.fillStyle = 'rgba(5, 8, 16, 0.92)'; ctx.fillRect(p.x - textW / 2 - pad, labelY - 18, textW + pad * 2, 22);
        ctx.strokeStyle = hexToRgba(p.color, 0.5); ctx.lineWidth = 1; ctx.strokeRect(p.x - textW / 2 - pad, labelY - 18, textW + pad * 2, 22);
        ctx.fillStyle = '#E8EDF5'; ctx.fillText(text, p.x, labelY - 2);
      }
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);

      // Vẽ quỹ đạo
      ctx.strokeStyle = 'rgba(232, 237, 245, 0.06)'; ctx.lineWidth = 1;
      for (const p of planets) { ctx.beginPath(); ctx.arc(sunX, sunY, p.orbitRadius, 0, Math.PI * 2); ctx.stroke(); }

      // Vẽ Mặt Trời
      const pulse = Math.sin(time * 0.001) * 0.05 + 1; 
      const glowR = sunRadius * 3 * pulse;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.4, sunX, sunY, glowR);
      sunGrad.addColorStop(0, 'rgba(255, 245, 204, 1)'); 
      sunGrad.addColorStop(0.35, 'rgba(255, 204, 51, 0.6)');
      sunGrad.addColorStop(0.7, 'rgba(240, 180, 41, 0.15)'); 
      sunGrad.addColorStop(1, 'rgba(240, 180, 41, 0)');
      ctx.fillStyle = sunGrad; ctx.beginPath(); ctx.arc(sunX, sunY, glowR, 0, Math.PI * 2); ctx.fill();
      
      ctx.fillStyle = '#FFF5CC'; ctx.beginPath(); ctx.arc(sunX, sunY, sunRadius * pulse, 0, Math.PI * 2); ctx.fill();

      // Vẽ hành tinh
      for (const p of planets) drawPlanet(p);
    }

    function detectHover() {
      let newHovered = null;
      for (const p of planets) {
        if (Math.sqrt((mouseX - p.x)**2 + (mouseY - p.y)**2) <= p.radius + 8) { newHovered = p.id; break; }
      }
      if (newHovered !== hoveredId) { hoveredId = newHovered; canvas.style.cursor = hoveredId ? 'pointer' : 'default'; }
    }

    function frame(t) {
      if (!lastTime) lastTime = t;
      const dt = Math.min((t - lastTime) / 1000, 0.1); lastTime = t;
      if (!paused) updateAngles(dt);
      updatePositions(); detectHover(); draw(t);
      rafId = requestAnimationFrame(frame);
    }

    function start() { if (!rafId) { lastTime = 0; rafId = requestAnimationFrame(frame); } }
    function stop() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }

    function onMouseMove(e) { const rect = canvas.getBoundingClientRect(); mouseX = e.clientX - rect.left; mouseY = e.clientY - rect.top; }
    function onMouseLeave() { mouseX = -9999; mouseY = -9999; }
    function onClick(e) {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      for (const p of planets) { if (Math.sqrt((cx - p.x)**2 + (cy - p.y)**2) <= p.radius + 8) { window.location.hash = `#/planets/${p.id}`; return; } }
    }
    function togglePause() { paused = !paused; pauseBtn.textContent = paused ? '▶ Play' : '❚❚ Pause'; }
    function onSpeedClick(e) {
      const target = e.target.closest('[data-speed]');
      if (!target) return;
      speedMultiplier = parseFloat(target.dataset.speed);
      speedButtons.forEach((b) => b.classList.toggle('is-active', b === target));
    }

    pauseBtn.addEventListener('click', togglePause); speedWrap.addEventListener('click', onSpeedClick);
    canvas.addEventListener('mousemove', onMouseMove); canvas.addEventListener('mouseleave', onMouseLeave); canvas.addEventListener('click', onClick);
    window.addEventListener('resize', resize);
    
    resize(); start();

    return {
      destroy() {
        stop(); pauseBtn.removeEventListener('click', togglePause); speedWrap.removeEventListener('click', onSpeedClick);
        canvas.removeEventListener('mousemove', onMouseMove); canvas.removeEventListener('mouseleave', onMouseLeave); canvas.removeEventListener('click', onClick);
        window.removeEventListener('resize', resize);
      },
    };
  }

  S.features.solarSystemModel = { create };
})();