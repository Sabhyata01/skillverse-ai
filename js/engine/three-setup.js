// three-setup.js – initializes a basic Three.js scene for the open‑world view
// Three.js is loaded from a CDN in index.html (see script tag).
// The 3D canvas is HIDDEN by default and only shown on pages that need it.
// Call SV.engine.show() / SV.engine.hide().

(function () {
  // Guard: if THREE didn't load, skip silently so the rest of the app works
  if (typeof THREE === 'undefined') {
    console.warn('[three-setup] THREE is not loaded — skipping 3D engine init.');
    // Provide stub API so callers don't crash
    window.SV = window.SV || {};
    window.SV.engine = window.SV.engine || {};
    window.SV.engine.show = function () {};
    window.SV.engine.hide = function () {};
    return;
  }

  // Ensure a global namespace for our engine
  window.SV = window.SV || {};
  window.SV.engine = window.SV.engine || {};
  const eng = window.SV.engine;

  // Create scene, camera, renderer
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);

  // Append renderer canvas to a container (create if missing)
  let container = document.getElementById('world-canvas');
  if (!container) {
    container = document.createElement('div');
    container.id = 'world-canvas';
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.zIndex = '1';
    container.style.pointerEvents = 'none';
    // HIDDEN BY DEFAULT — only shown when SV.engine.show() is called
    container.style.display = 'none';
    document.body.appendChild(container);
  }
  container.appendChild(renderer.domElement);

  // Basic lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);

  // Simple floor plane for reference (fallback if city-map is disabled)
  const floorGeo = new THREE.PlaneGeometry(200, 200);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x050510, roughness: 0.9 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  // Camera start position
  camera.position.set(0, 20, 35);
  camera.lookAt(0, 0, 0);

  // Orbit controls (guard in case OrbitControls didn't load)
  let controls = null;
  if (THREE.OrbitControls) {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // don't go below floor
    controls.minDistance = 5;
    controls.maxDistance = 150;
  }

  // Initialize Clock
  const clock = new THREE.Clock();

  // Track whether the engine is visible / active
  let engineVisible = false;
  let initializedSubmodules = false;

  // Lazy sub-modules initialization
  function initSubmodules() {
    if (initializedSubmodules) return;

    // 1. Postprocessing
    if (eng.post && typeof eng.post.init === 'function') {
      eng.post.init(renderer, scene, camera);
    }
    
    // 2. Skybox
    if (eng.skybox && typeof eng.skybox.init === 'function') {
      eng.skybox.init(scene);
    }

    // 3. City Map
    if (eng.cityMap && typeof eng.cityMap.init === 'function') {
      eng.cityMap.init(scene);
    }

    // 4. Minigames / Weather Rain particle initialization
    if (SV.effects && typeof SV.effects.initRain === 'function') {
      SV.effects.initRain(scene);
    }

    initializedSubmodules = true;
  }

  // Animation loop — only renders when visible
  function animate() {
    requestAnimationFrame(animate);
    if (!engineVisible) return; // don't burn GPU when hidden

    const delta = clock.getDelta();

    if (controls) controls.update();

    // Update dynamic environment effects
    if (SV.effects && typeof SV.effects.updateRain === 'function') {
      SV.effects.updateRain(delta);
    }
    if (SV.effects && typeof SV.effects.updateDayNight === 'function') {
      SV.effects.updateDayNight(delta);
    }

    // Update skybox & city map rotations or animations
    if (eng.skybox && typeof eng.skybox.update === 'function') {
      eng.skybox.update(delta);
    }
    if (eng.cityMap && typeof eng.cityMap.update === 'function') {
      eng.cityMap.update(delta);
    }

    // Update interactive mini-games
    if (SV.minigames && SV.minigames.registry && typeof SV.minigames.registry.update === 'function') {
      SV.minigames.registry.update(delta);
    }

    // Render pass
    if (eng.post && eng.post.composer) {
      eng.post.composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  // Handle resize
  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (eng.post && eng.post.composer) {
      eng.post.composer.setSize(window.innerWidth, window.innerHeight);
    }
  });

  // ── Public API ──────────────────────────────────────────
  window.SV.engine.three = { scene, camera, renderer, controls, ambient, dirLight, animate };

  /** Show the 3D canvas */
  window.SV.engine.show = function (interactive) {
    initSubmodules();
    container.style.display = 'block';
    if (interactive) {
      container.style.zIndex = '1';
      container.style.pointerEvents = 'auto';
    } else {
      container.style.zIndex = '-1';
      container.style.pointerEvents = 'none';
    }
    engineVisible = true;
    clock.getDelta(); // reset clock to avoid large delta jumps
  };

  /** Hide the 3D canvas */
  window.SV.engine.hide = function () {
    container.style.display = 'none';
    engineVisible = false;
  };

  // Start the loop (it self-pauses when hidden)
  animate();
})();
