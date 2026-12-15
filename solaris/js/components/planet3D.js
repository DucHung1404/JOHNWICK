/**
 * Planet 3D Viewer using Three.js (Simplified Edition).
 */
(function () {
  const S = window.SOLARIS;

  function create(container, imageUrl, accentColor, planetId) {
    if (!window.THREE) return { destroy: () => {} };

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    
    if (planetId === 'sun') camera.position.z = 2.8; 
    else if (planetId === 'saturn') camera.position.z = 5.2;
    else if (planetId === 'earth') camera.position.z = 5.0; 
    else camera.position.z = 3.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0); 
    
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0; 
    
    container.appendChild(renderer.domElement);

    // Hệ thống ánh sáng
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4); 
    scene.add(ambientLight);
    
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5); 
    dirLight.position.set(5, 3, 5);
    scene.add(dirLight);
    
    const backLight = new THREE.DirectionalLight(0xffffff, 0.1);
    backLight.position.set(-5, -3, -5);
    scene.add(backLight);

    const planetGroup = new THREE.Group();
    
    // 1. TẠO QUẢ CẦU CHÍNH (Chỉ 1 layer duy nhất)
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    let material;

    let textureBase64 = null;
    if (planetId === 'sun' && S.data.sunTexture) textureBase64 = S.data.sunTexture['sun'];
    else if (S.data.moonTextures && S.data.moonTextures[planetId]) textureBase64 = S.data.moonTextures[planetId];
    else if (S.data.textures) textureBase64 = S.data.textures[planetId];

    if (planetId === 'sun') {
      material = new THREE.MeshBasicMaterial({ 
        map: textureBase64 ? new THREE.TextureLoader().load(textureBase64) : null,
        color: 0xffffff 
      }); 
    } 
    else {
      // Tất cả các hành tinh (bao gồm cả Trái Đất) giờ dùng chung 1 cấu hình
      material = new THREE.MeshStandardMaterial({ 
        color: accentColor || 0xffffff,
        roughness: 0.8, 
        metalness: 0.1
      });
      if (textureBase64) {
        const texture = new THREE.TextureLoader().load(textureBase64);
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        material.map = texture;
      }
    }

    const sphere = new THREE.Mesh(geometry, material);
    
    if (planetId === 'saturn') sphere.rotation.z = 0.3;
    if (planetId === 'uranus') {
      sphere.rotation.z = 1.7;
      sphere.rotation.x = 0.2;
    }
    planetGroup.add(sphere);

    // 2. MẶT TRĂNG CỦA TRÁI ĐẤT (Giữ lại để không bị trống)
    let moonPivot = null;
    let moonMesh = null;
    
    if (planetId === 'earth') {
      moonPivot = new THREE.Group();
      planetGroup.add(moonPivot);

      // Vòng quỹ đạo mờ
      const orbitGeo = new THREE.RingGeometry(1.8, 1.82, 64);
      const orbitMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.1 });
      const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
      orbitRing.rotation.x = Math.PI / 2;
      moonPivot.add(orbitRing);

      // Mặt Trăng
      const moonGeo = new THREE.SphereGeometry(0.27, 32, 32); 
      const mTex = S.data.moonTextures ? S.data.moonTextures['moon'] : null;
      const moonMat = new THREE.MeshStandardMaterial({ 
        map: mTex ? new THREE.TextureLoader().load(mTex) : null, 
        roughness: 1.0,
        color: mTex ? 0xffffff : 0xaaaaaa
      });
      
      moonMesh = new THREE.Mesh(moonGeo, moonMat);
      moonMesh.position.x = 2.0; 
      moonPivot.add(moonMesh);
    }

    // 3. VÀNH ĐAI SAO THỔ
    if (planetId === 'saturn') {
      const innerRadius = 1.3;
      const outerRadius = 2.4;
      const ringGeo = new THREE.RingGeometry(innerRadius, outerRadius, 128);
      
      const pos = ringGeo.attributes.position;
      const v3 = new THREE.Vector3();
      const uv = ringGeo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
          v3.fromBufferAttribute(pos, i);
          const r = v3.length();
          const normalizedR = (r - innerRadius) / (outerRadius - innerRadius);
          uv.setXY(i, normalizedR, 0.5); 
      }

      const ringTexBase64 = S.data.textures && S.data.textures['saturn-ring'];
      let ringMaterial;
      
      if (ringTexBase64) {
        const ringTex = new THREE.TextureLoader().load(ringTexBase64);
        ringMaterial = new THREE.MeshBasicMaterial({ 
          map: ringTex, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false, alphaTest: 0.1
        });
      } else {
        ringMaterial = new THREE.MeshBasicMaterial({ color: 0xC2B280, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
      }

      const ringMesh = new THREE.Mesh(ringGeo, ringMaterial);
      ringMesh.rotation.x = Math.PI / 2 + 0.2; 
      ringMesh.rotation.y = -0.2;
      planetGroup.add(ringMesh);
      planetGroup.scale.set(0.85, 0.85, 0.85);
    }

    scene.add(planetGroup);

    // Tương tác chuột
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let targetRotation = { x: 0, y: 0 };
    let currentRotation = { x: 0, y: 0 };

    container.addEventListener('mousedown', (e) => { isDragging = true; previousMousePosition = { x: e.offsetX, y: e.offsetY }; });
    container.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const deltaMove = { x: e.offsetX - previousMousePosition.x, y: e.offsetY - previousMousePosition.y };
      targetRotation.y += deltaMove.x * 0.01;
      targetRotation.x += deltaMove.y * 0.01;
      previousMousePosition = { x: e.offsetX, y: e.offsetY };
    });
    container.addEventListener('mouseup', () => { isDragging = false; });
    container.addEventListener('mouseleave', () => { isDragging = false; });

    container.addEventListener('touchstart', (e) => { isDragging = true; previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
    container.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      const deltaMove = { x: e.touches[0].clientX - previousMousePosition.x, y: e.touches[0].clientY - previousMousePosition.y };
      targetRotation.y += deltaMove.x * 0.01;
      targetRotation.x += deltaMove.y * 0.01;
      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    container.addEventListener('touchend', () => { isDragging = false; });

    // Render Loop
    let rafId;
    function animate() {
      rafId = requestAnimationFrame(animate);

      if (!isDragging) {
        targetRotation.y += 0.001;
        if (moonPivot) moonPivot.rotation.y += 0.005; 
        if (moonMesh) moonMesh.rotation.y += 0.005; 
      }

      currentRotation.x += (targetRotation.x - currentRotation.x) * 0.1;
      currentRotation.y += (targetRotation.y - currentRotation.y) * 0.1;

      planetGroup.rotation.x = currentRotation.x;
      planetGroup.rotation.y = currentRotation.y;

      renderer.render(scene, camera);
    }
    animate();

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    resizeObserver.observe(container);

    return {
      destroy() {
        cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        geometry.dispose();
        material.dispose();
        if (moonMesh) moonMesh.geometry.dispose();
        renderer.dispose();
        container.innerHTML = '';
      }
    };
  }

  S.components.planet3D = { create };
})();