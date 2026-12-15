/**
 * Interactive Cosmic Map using 3D Math on Canvas 2D.
 */
(function () {
  const S = window.SOLARIS;

  function create(container, onSelect) {
    container.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.className = 'galaxy-map-canvas';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let width = 0, height = 0;
    let galaxies = [];
    let hoveredId = null;
    let selectedId = null;
    
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let mouseX = -9999, mouseY = -9999;
    
    let angleX = 0.4; 
    let angleY = 0;
    let targetAngleX = 0.4;
    let targetAngleY = 0;
    
    let rafId = null;
    let time = 0;

    const FOV = 800;
    const CAMERA_Z = 1500; 

    function computeLayout() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      galaxies = (S.data.galaxies || []).map(g => {
        const galaxyObj = { ...g, offCanvas: null };
        
        const imgObj = new Image();
        imgObj.src = g.imageUrl;
        
        imgObj.onload = () => {
          const res = 256; 
          const offCanvas = document.createElement('canvas');
          offCanvas.width = res;
          offCanvas.height = res;
          const octx = offCanvas.getContext('2d');
          octx.drawImage(imgObj, 0, 0, res, res);
          
          octx.globalCompositeOperation = 'destination-in';
          const grad = octx.createRadialGradient(res/2, res/2, res*0.35, res/2, res/2, res*0.5);
          grad.addColorStop(0, 'rgba(0,0,0,1)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          octx.fillStyle = grad;
          octx.fillRect(0, 0, res, res);

          galaxyObj.offCanvas = offCanvas;
        };

        return galaxyObj;
      });
    }

    function project(p) {
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const y1 = p.y * cosX - p.z * sinX;
      const z1 = p.y * sinX + p.z * cosX;
      
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const x2 = p.x * cosY - z1 * sinY;
      const z2 = p.x * sinY + z1 * cosY;
      
      const zDist = CAMERA_Z - z2;
      const scale = FOV / Math.max(10, zDist);
      
      return {
        x: width / 2 + x2 * scale,
        y: height / 2 + y1 * scale,
        scale: scale,
        z: z2
      };
    }

    function drawGrid() {
      ctx.lineWidth = 1;
      for (let r = 150; r <= 900; r += 150) {
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const p = { x: Math.cos(a) * r, y: 0, z: Math.sin(a) * r };
          const pp = project(p);
          
          if (i === 0) ctx.moveTo(pp.x, pp.y);
          else ctx.lineTo(pp.x, pp.y);
        }
        const alpha = 0.2 * (1 - r / 1000);
        ctx.strokeStyle = `rgba(77, 208, 225, ${Math.max(0, alpha)})`;
        ctx.stroke();
      }
      
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const p1 = { x: Math.cos(a) * 100, y: 0, z: Math.sin(a) * 100 };
        const p2 = { x: Math.cos(a) * 900, y: 0, z: Math.sin(a) * 900 };
        const pp1 = project(p1);
        const pp2 = project(p2);
        
        const grad = ctx.createLinearGradient(pp1.x, pp1.y, pp2.x, pp2.y);
        grad.addColorStop(0, 'rgba(77, 208, 225, 0.2)');
        grad.addColorStop(1, 'rgba(77, 208, 225, 0)');
        
        ctx.beginPath();
        ctx.moveTo(pp1.x, pp1.y);
        ctx.lineTo(pp2.x, pp2.y);
        ctx.strokeStyle = grad;
        ctx.stroke();
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      drawGrid();
      
      const projected = galaxies.map(g => {
        const pp = project(g);
        // TĂNG KÍCH THƯỚC LÊN GẤP ĐÔI (từ *4 thành *8)
        const baseSize = (g.id === hoveredId || g.id === selectedId ? g.size * 1.4 : g.size) * 8;
        return { ...g, px: pp.x, py: pp.y, pScale: pp.scale, pZ: pp.z, drawSize: baseSize * pp.scale };
      });

      projected.sort((a, b) => a.pZ - b.pZ);

      // ĐÃ XÓA PHẦN VẼ LÕI TRUNG TÂM (CORE) TẠI ĐÂY

      for (const g of projected) {
        const glowRadius = g.drawSize * 0.8;
        const grad = ctx.createRadialGradient(g.px, g.py, 0, g.px, g.py, glowRadius);
        grad.addColorStop(0, g.color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(g.px, g.py, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        if (g.offCanvas) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.drawImage(g.offCanvas, g.px - g.drawSize / 2, g.py - g.drawSize / 2, g.drawSize, g.drawSize);
          ctx.restore();
        } else {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(g.px, g.py, g.drawSize / 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Chỉnh lại font chữ cho to và rõ hơn
        ctx.font = `${g.id === hoveredId || g.id === selectedId ? 'bold' : 'normal'} ${Math.max(13, 16 * g.pScale)}px system-ui`;
        ctx.fillStyle = g.id === hoveredId || g.id === selectedId ? '#ffffff' : 'rgba(255, 255, 255, 0.8)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(S.i18n.lang === 'vi' ? g.nameVi : g.name, g.px, g.py + g.drawSize / 2 + 15);
      }

      let newHover = null;
      for (let i = projected.length - 1; i >= 0; i--) {
        const g = projected[i];
        const dx = mouseX - g.px;
        const dy = mouseY - g.py;
        const hitRadius = Math.max(30, g.drawSize / 2);
        if (Math.sqrt(dx * dx + dy * dy) <= hitRadius) {
          newHover = g.id;
          break;
        }
      }
      
      if (newHover !== hoveredId) {
        hoveredId = newHover;
      }
    }

    function loop(t) {
      if (!t) t = 0;
      time += 0.01;
      
      angleX += (targetAngleX - angleX) * 0.1;
      angleY += (targetAngleY - angleY) * 0.1;
      
      if (!isDragging && !hoveredId) {
        targetAngleY += 0.001;
      }

      draw();
      rafId = requestAnimationFrame(loop);
    }

    function onMouseDown(e) {
      e.preventDefault(); 
      isDragging = true;
      const rect = canvas.getBoundingClientRect();
      previousMousePosition = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function onMouseMove(e) {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;

      if (!isDragging) return;
      e.preventDefault(); 
      
      const deltaX = mouseX - previousMousePosition.x;
      const deltaY = mouseY - previousMousePosition.y;
      
      targetAngleY += deltaX * 0.005;
      targetAngleX = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, targetAngleX + deltaY * 0.005));
      
      previousMousePosition = { x: mouseX, y: mouseY };
    }

    function onMouseUp(e) { isDragging = false; }
    function onMouseLeave() { isDragging = false; mouseX = -9999; mouseY = -9999; }

    function onClick(e) {
      if (hoveredId) {
        selectedId = hoveredId;
        const galaxy = galaxies.find(g => g.id === selectedId);
        if (onSelect) onSelect(galaxy);
      }
    }

    computeLayout();
    window.addEventListener('resize', computeLayout);
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('click', onClick);
    loop();

    return {
      destroy() {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', computeLayout);
        canvas.removeEventListener('mousedown', onMouseDown);
        canvas.removeEventListener('mousemove', onMouseMove);
        canvas.removeEventListener('mouseup', onMouseUp);
        canvas.removeEventListener('mouseleave', onMouseLeave);
        canvas.removeEventListener('click', onClick);
        container.innerHTML = '';
      }
    };
  }

  S.features.galaxyMap = { create };
})();