// designlab.js – Playable 3D Cyberpunk Ring Collector & Flight mini‑game running in the Three.js scene

(function () {
  window.SV = window.SV || {};
  window.SV.minigames = window.SV.minigames || {};
  const mg = window.SV.minigames;

  if (typeof THREE === 'undefined') return;

  // Game state
  let active = false;
  let score = 0;
  let ringsCollected = 0;
  let totalRingsSpawned = 0;
  let gameTime = 45; // seconds
  const speed = 40; // units per second
  const playerSpeed = 15; // horizontal/vertical speed
  
  // Player position boundary
  const limitX = 14;
  const limitY = 12;
  const targetPos = new THREE.Vector3(0, 5, 0);

  const rings = [];
  const particlePool = [];
  let nextRingTime = 0;

  // Input state
  const keys = { w: false, s: false, a: false, d: false, ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };

  // Game elements
  let gameGroup = null;
  let playerMesh = null;
  let hudElement = null;
  let finishElement = null;

  // Keyboard handlers
  function handleKeyDown(e) {
    if (e.key in keys) keys[e.key] = true;
  }
  function handleKeyUp(e) {
    if (e.key in keys) keys[e.key] = false;
  }

  // Create UI overlays
  function createUI() {
    if (!hudElement) {
      hudElement = document.createElement('div');
      hudElement.id = 'designlab-hud';
      hudElement.style = `
        position: absolute;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        font-family: 'Outfit', sans-serif;
        color: #fff;
        font-size: 1.5rem;
        font-weight: 900;
        text-shadow: 0 0 10px #00ffff, 0 0 20px #ff00ff;
        z-index: 1001;
        display: none;
        pointer-events: none;
        letter-spacing: 2px;
      `;
      document.body.appendChild(hudElement);
    }

    if (!finishElement) {
      finishElement = document.createElement('div');
      finishElement.id = 'designlab-finish';
      finishElement.style = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(10, 10, 25, 0.95);
        border: 2px solid #00ffff;
        box-shadow: 0 0 30px rgba(0, 255, 255, 0.5);
        border-radius: 12px;
        padding: 2.5rem;
        text-align: center;
        z-index: 1002;
        color: #fff;
        font-family: 'Outfit', sans-serif;
        display: none;
      `;
      document.body.appendChild(finishElement);
    }
  }

  // Initialize meshes
  function initGameObjects(scene) {
    gameGroup = new THREE.Group();
    scene.add(gameGroup);

    // 1. Futuristic Collectors Probe (Player)
    const probe = new THREE.Group();
    
    // Core glowing orb
    const coreGeo = new THREE.SphereGeometry(1.0, 32, 32);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x051b1b,
      emissive: 0x00ffff,
      emissiveIntensity: 1.5,
      roughness: 0.1,
      metalness: 0.9
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    probe.add(core);

    // Orbiting rings
    const ring1Geo = new THREE.TorusGeometry(1.6, 0.1, 8, 32);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x050510,
      emissive: 0xff00ff,
      emissiveIntensity: 1.2,
      roughness: 0.2
    });
    const ring1 = new THREE.Mesh(ring1Geo, ringMat);
    ring1.rotation.x = Math.PI / 4;
    probe.add(ring1);

    const ring2 = new THREE.Mesh(ring1Geo, ringMat);
    ring2.rotation.y = Math.PI / 4;
    probe.add(ring2);

    probe.position.set(0, 5, 0);
    gameGroup.add(probe);
    playerMesh = probe;

    // 2. Neon Grid Floor
    const floorGeo = new THREE.PlaneGeometry(100, 1000);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x020205, roughness: 0.8 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -450);
    gameGroup.add(floor);

    // Add neon grid lines along Z
    for (let x = -40; x <= 40; x += 10) {
      const lineGeo = new THREE.BoxGeometry(0.2, 0.05, 1000);
      const lineMat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.2 });
      const line = new THREE.Mesh(lineGeo, lineMat);
      line.position.set(x, 0.02, -450);
      gameGroup.add(line);
    }
  }

  // Spawn collector ring
  function spawnRing() {
    const rx = (Math.random() - 0.5) * (limitX * 1.6);
    const ry = 2 + Math.random() * (limitY * 1.5);
    
    const ringGeo = new THREE.TorusGeometry(3.0, 0.25, 8, 32);
    // Emissive glowing cyan ring portal
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x050c0c,
      emissive: 0x00ffff,
      emissiveIntensity: 1.8,
      metalness: 0.9,
      roughness: 0.1
    });

    const mesh = new THREE.Mesh(ringGeo, ringMat);
    mesh.position.set(rx, ry, -350);
    gameGroup.add(mesh);
    rings.push(mesh);
    totalRingsSpawned++;
  }

  // Spawn collectible particle splash on success
  function triggerCollectEffect(pos) {
    const count = 15;
    for (let i = 0; i < count; i++) {
      const size = 0.2 + Math.random() * 0.3;
      const geo = new THREE.BoxGeometry(size, size, size);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 1.0
      });
      const p = new THREE.Mesh(geo, mat);
      p.position.copy(pos);
      gameGroup.add(p);

      const angle = Math.random() * Math.PI * 2;
      const radius = 5 + Math.random() * 8;
      particlePool.push({
        mesh: p,
        life: 0.8,
        vx: Math.cos(angle) * radius,
        vy: Math.sin(angle) * radius,
        vz: (Math.random() - 0.5) * 10
      });
    }
  }

  // End Game
  function finishGame() {
    active = false;
    if (playerMesh) playerMesh.visible = false;
    
    const accuracy = totalRingsSpawned > 0 ? Math.round((ringsCollected / totalRingsSpawned) * 100) : 0;
    
    // Telemetry
    if (window.SV.telemetry && typeof window.SV.telemetry.record === 'function') {
      window.SV.telemetry.record('designlab3d', { collected: ringsCollected, accuracy: accuracy });
    }

    // Award rewards
    var didCompleteMission = ringsCollected >= 6;
    if (window.SV.state) {
      window.SV.state.xp += 60;
      window.SV.state.coins += 30;
      
      // Award Event Pass XP if mission completed
      if (didCompleteMission && window.SV.pages && window.SV.pages.careerWorldData) {
        var data = window.SV.pages.careerWorldData;
        if (data.eventXP < 800) {
          data.eventXP = Math.min(800, data.eventXP + 200);
          data.eventLevel = Math.min(5, Math.floor(data.eventXP / 200) + 1);
        }
      }
      
      if (window.SV.toast) {
        if (didCompleteMission) {
          window.SV.toast('Flight Collector Successful! +200 Event XP, +60 XP, +30 Coins', 'success');
        } else {
          window.SV.toast('Flight Collector Finished! +60 XP, +30 Coins (Collect 6 rings to complete city mission)', 'warning');
        }
      }
    }

    // UI
    if (finishElement) {
      finishElement.innerHTML = `
        <h1 style="font-family:'Bebas Neue', sans-serif;font-size:3rem;margin:0;color:#00ffff;text-shadow:0 0 10px #00ffff;">SIMULATION COMPLETE</h1>
        <p style="margin:0.5rem 0;color:#ff00ff;font-size:1.2rem;">Data Portal Integrity: <strong>${accuracy}%</strong></p>
        <p style="color:#8ccfff;">Collected: <strong style="color:#00ffff;">${ringsCollected}</strong> / ${totalRingsSpawned} neon portals.</p>
        ${didCompleteMission 
          ? '<p style="color:#22c55e;font-weight:bold;margin:0.5rem 0;">✅ City Mission Completed (+200 Event XP)!</p>' 
          : '<p style="color:#f59e0b;font-weight:bold;margin:0.5rem 0;">⚠️ Collect at least 6 rings to complete the mission! (Try Again)</p>'}
        <div style="display:flex;gap:1rem;justify-content:center;margin-top:1.5rem;">
          <button onclick="window.SV.minigames.designlab.start()" style="padding:10px 20px;background:#00ffff;color:#000;border:none;border-radius:6px;font-weight:bold;cursor:pointer;box-shadow:0 0 10px #00ffff;">Restart Probe</button>
          <button id="exit-designlab-btn" style="padding:10px 20px;background:#555;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Exit</button>
        </div>
      `;
      finishElement.style.display = 'block';
      document.getElementById('exit-designlab-btn').onclick = function () {
        mg.designlab.stop();
        if (window.SV.pages && window.SV.pages.careerWorldData) {
          window.SV.pages.careerWorldData.activeMissionId = null;
        }
        window.SV.navigate('career-world');
      };
    }
  }

  mg.designlab = {
    enabled: false,
    init: function (scene) {
      createUI();
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
    },
    
    start: function () {
      if (this.enabled) return;
      this.enabled = true;
      active = true;
      score = 0;
      ringsCollected = 0;
      totalRingsSpawned = 0;
      gameTime = 45;
      nextRingTime = 0;
      targetPos.set(0, 5, 0);

      if (gameGroup && window.SV.engine.three) {
        window.SV.engine.three.scene.remove(gameGroup);
      }
      rings.length = 0;
      particlePool.length = 0;

      initGameObjects(window.SV.engine.three.scene);

      // Disable orbit controls
      const { controls } = window.SV.engine.three;
      if (controls) controls.enabled = false;

      if (hudElement) hudElement.style.display = 'block';
      if (finishElement) finishElement.style.display = 'none';
    },

    stop: function () {
      this.enabled = false;
      active = false;
      
      if (gameGroup && window.SV.engine.three) {
        window.SV.engine.three.scene.remove(gameGroup);
      }

      if (hudElement) hudElement.style.display = 'none';
      if (finishElement) finishElement.style.display = 'none';

      // Restore OrbitControls & camera
      if (window.SV.engine && window.SV.engine.three) {
        const { camera, controls } = window.SV.engine.three;
        if (controls) {
          controls.enabled = true;
          controls.reset();
        }
        camera.position.set(0, 20, 35);
        camera.lookAt(0, 0, 0);
      }
    },

    update: function (delta) {
      if (!this.enabled || !gameGroup) return;

      // Update particles
      for (let i = particlePool.length - 1; i >= 0; i--) {
        const p = particlePool[i];
        p.life -= delta;
        if (p.life <= 0) {
          gameGroup.remove(p.mesh);
          particlePool.splice(i, 1);
        } else {
          p.mesh.position.x += p.vx * delta;
          p.mesh.position.y += p.vy * delta;
          p.mesh.position.z += p.vz * delta;
          p.mesh.material.opacity = p.life;
        }
      }

      if (!active) return;

      // Update game timer
      gameTime -= delta;
      if (gameTime <= 0) {
        finishGame();
        return;
      }

      if (hudElement) {
        hudElement.textContent = `TIME REMAINING: ${Math.max(0, Math.ceil(gameTime))}s | PORTALS COLLECTED: ${ringsCollected}`;
      }

      // Rotate player probe mesh rings for visual flair
      if (playerMesh) {
        playerMesh.children[1].rotation.x += delta * 2;
        playerMesh.children[2].rotation.y += delta * 1.5;
        
        // Handle input to move target position
        let dx = 0;
        let dy = 0;
        if (keys.a || keys.ArrowLeft) dx = -playerSpeed * delta;
        if (keys.d || keys.ArrowRight) dx = playerSpeed * delta;
        if (keys.w || keys.ArrowUp) dy = playerSpeed * delta;
        if (keys.s || keys.ArrowDown) dy = -playerSpeed * delta;

        targetPos.x = THREE.MathUtils.clamp(targetPos.x + dx, -limitX, limitX);
        targetPos.y = THREE.MathUtils.clamp(targetPos.y + dy, 1.5, limitY);

        // Smoothly interpolate player mesh to target position
        playerMesh.position.lerp(targetPos, 10 * delta);
      }

      // Smooth camera follow (chase cam looking down grid corridor)
      if (window.SV.engine && window.SV.engine.three && playerMesh) {
        const { camera } = window.SV.engine.three;
        camera.position.x += (playerMesh.position.x - camera.position.x) * 6 * delta;
        camera.position.y += ((playerMesh.position.y + 3) - camera.position.y) * 6 * delta;
        camera.position.z += ((playerMesh.position.z + 18) - camera.position.z) * 6 * delta;
        camera.lookAt(playerMesh.position.x * 0.7, playerMesh.position.y * 0.7 + 1, playerMesh.position.z - 35);
      }

      // Spawning portal rings
      nextRingTime -= delta;
      if (nextRingTime <= 0) {
        spawnRing();
        nextRingTime = 0.8 + Math.random() * 0.8;
      }

      // Update rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.position.z += speed * delta; // move towards player

        // Rotation animation of the ring itself
        ring.rotation.z += delta * 0.5;

        // Collision Check (Pass through ring center)
        if (playerMesh) {
          const distZ = Math.abs(ring.position.z - playerMesh.position.z);
          // When Z aligns, check radial distance from center
          if (distZ < 1.8) {
            const dx = ring.position.x - playerMesh.position.x;
            const dy = ring.position.y - playerMesh.position.y;
            const radialDist = Math.sqrt(dx*dx + dy*dy);
            
            // Torus radius is 3.0, so checking if player is inside the ring (e.g. radial distance < 3.2)
            if (radialDist < 3.2) {
              ringsCollected++;
              triggerCollectEffect(ring.position);
              
              // Flash ring color green on collection before removal
              ring.material.emissive.setHex(0x33ff33);
              ring.scale.set(1.2, 1.2, 1.2);
              
              // Remove quickly
              setTimeout(() => {
                gameGroup.remove(ring);
              }, 60);
              
              rings.splice(i, 1);
              continue;
            }
          }
        }

        // Remove if missed
        if (ring.position.z > 30) {
          gameGroup.remove(ring);
          rings.splice(i, 1);
        }
      }
    }
  };
})();
