// runner.js – Playable 3D Cyberpunk Dodge & Runner mini‑game running in the Three.js scene

(function () {
  window.SV = window.SV || {};
  window.SV.minigames = window.SV.minigames || {};
  const mg = window.SV.minigames;

  if (typeof THREE === 'undefined') return;

  // Game state
  let active = false;
  let score = 0;
  let speed = 35; // units per second
  let playerLane = 0; // -1 = Left, 0 = Center, 1 = Right
  let targetX = 0;
  const laneWidth = 8;
  const obstacles = [];
  const particlePool = [];
  let nextObstacleTime = 0;
  
  // Game meshes / groups
  let gameGroup = null;
  let playerMesh = null;
  let highwayMesh = null;
  let hudElement = null;
  let gameOverElement = null;

  // Keyboard controls handler
  function handleKeyDown(e) {
    if (!active) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      if (playerLane > -1) {
        playerLane--;
        targetX = playerLane * laneWidth;
        playSteerEffect();
      }
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      if (playerLane < 1) {
        playerLane++;
        targetX = playerLane * laneWidth;
        playSteerEffect();
      }
    }
  }

  function playSteerEffect() {
    if (playerMesh) {
      // Subtle roll tilt when steering
      playerMesh.rotation.z = -playerLane * 0.25;
      setTimeout(() => { if (playerMesh) playerMesh.rotation.z = 0; }, 200);
    }
  }

  // Create UI elements
  function createUI() {
    // HUD overlay
    if (!hudElement) {
      hudElement = document.createElement('div');
      hudElement.id = 'runner-hud';
      hudElement.style = `
        position: absolute;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        font-family: 'Outfit', 'JetBrains Mono', sans-serif;
        color: #fff;
        font-size: 1.5rem;
        font-weight: 900;
        text-shadow: 0 0 10px #ff00ff, 0 0 20px #00ffff;
        z-index: 1001;
        display: none;
        pointer-events: none;
        letter-spacing: 2px;
      `;
      document.body.appendChild(hudElement);
    }

    // Game Over Panel
    if (!gameOverElement) {
      gameOverElement = document.createElement('div');
      gameOverElement.id = 'runner-gameover';
      gameOverElement.style = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(10, 10, 25, 0.95);
        border: 2px solid #ff00ff;
        box-shadow: 0 0 30px rgba(255, 0, 255, 0.5);
        border-radius: 12px;
        padding: 2.5rem;
        text-align: center;
        z-index: 1002;
        color: #fff;
        font-family: 'Outfit', sans-serif;
        display: none;
      `;
      document.body.appendChild(gameOverElement);
    }
  }

  // Initialize Game Objects
  function initGameObjects(scene) {
    gameGroup = new THREE.Group();
    scene.add(gameGroup);

    // 1. Sleek Cyberpunk Player Ship
    const shipGroup = new THREE.Group();
    
    // Core body (futuristic hover jet)
    const bodyGeo = new THREE.ConeGeometry(1.2, 4, 4);
    bodyGeo.rotateX(Math.PI / 2); // point forward
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0c0c1b,
      emissive: 0x00ffff,
      emissiveIntensity: 0.8,
      metalness: 0.9,
      roughness: 0.1
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    shipGroup.add(body);

    // Left and Right Wings with neon pink lights
    const wingGeo = new THREE.BoxGeometry(3, 0.2, 1.5);
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x050510,
      emissive: 0xff00ff,
      emissiveIntensity: 1.2,
      metalness: 0.8,
      roughness: 0.2
    });
    
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-1.8, 0, -0.5);
    leftWing.rotation.y = 0.2;
    shipGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(1.8, 0, -0.5);
    rightWing.rotation.y = -0.2;
    shipGroup.add(rightWing);

    // Thruster glow (rear cone)
    const thrusterGeo = new THREE.ConeGeometry(0.6, 1.5, 8);
    thrusterGeo.rotateX(-Math.PI / 2);
    const thrusterMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
    const thruster = new THREE.Mesh(thrusterGeo, thrusterMat);
    thruster.position.set(0, 0, -2);
    shipGroup.add(thruster);

    shipGroup.position.set(0, 1.2, 0);
    gameGroup.add(shipGroup);
    playerMesh = shipGroup;

    // 2. Neon-lit Highway
    const highwayGeo = new THREE.PlaneGeometry(30, 1000);
    const highwayMat = new THREE.MeshStandardMaterial({
      color: 0x030308,
      roughness: 0.7,
      metalness: 0.8
    });
    highwayMesh = new THREE.Mesh(highwayGeo, highwayMat);
    highwayMesh.rotation.x = -Math.PI / 2;
    highwayMesh.position.set(0, 0, -450);
    gameGroup.add(highwayMesh);

    // Add glowing lane borders
    const borderLeftGeo = new THREE.BoxGeometry(0.4, 0.1, 1000);
    const borderLeftMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
    const borderLeft = new THREE.Mesh(borderLeftGeo, borderLeftMat);
    borderLeft.position.set(-15, 0.05, -450);
    gameGroup.add(borderLeft);

    const borderRight = new THREE.Mesh(borderLeftGeo, borderLeftMat);
    borderRight.position.set(15, 0.05, -450);
    gameGroup.add(borderRight);

    // Center dotted lines (cyan/magenta dotted highway)
    for (let z = 0; z > -1000; z -= 30) {
      const lineGeo = new THREE.BoxGeometry(0.2, 0.06, 8);
      const lineMat = new THREE.MeshBasicMaterial({ color: 0xff00ff });
      const line1 = new THREE.Mesh(lineGeo, lineMat);
      line1.position.set(-laneWidth/2, 0.03, z);
      const line2 = new THREE.Mesh(lineGeo, lineMat);
      line2.position.set(laneWidth/2, 0.03, z);
      gameGroup.add(line1);
      gameGroup.add(line2);
    }
  }

  // Spawn an Obstacle
  function spawnObstacle() {
    const lane = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
    const size = 2.5 + Math.random() * 1.5;
    
    // Choose obstacle style: vertical cylinder or block
    let geo;
    if (Math.random() > 0.5) {
      geo = new THREE.BoxGeometry(size, size * 1.8, size);
    } else {
      geo = new THREE.CylinderGeometry(size/2, size/2, size * 1.8, 8);
    }
    
    // Cyberpunk neon orange/red obstacle material
    const mat = new THREE.MeshStandardMaterial({
      color: 0x100505,
      emissive: 0xff3300,
      emissiveIntensity: 1.5,
      metalness: 0.9,
      roughness: 0.1
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(lane * laneWidth, size * 0.9, -300);
    gameGroup.add(mesh);
    obstacles.push(mesh);
  }

  // Create thruster particle trailing behind the ship
  function spawnThrusterParticle() {
    if (!playerMesh) return;
    const pGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const pMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.8
    });
    const p = new THREE.Mesh(pGeo, pMat);
    p.position.copy(playerMesh.position);
    p.position.z -= 2;
    p.position.x += (Math.random() - 0.5) * 0.8;
    p.position.y += (Math.random() - 0.5) * 0.5;
    
    gameGroup.add(p);
    particlePool.push({
      mesh: p,
      life: 1.0,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      vz: -speed * 0.2 - Math.random() * 10
    });
  }

  // Spawn explosion on crash
  function triggerExplosion() {
    const count = 40;
    const colors = [0xff00ff, 0x00ffff, 0xffaa00];
    for (let i = 0; i < count; i++) {
      const size = 0.3 + Math.random() * 0.4;
      const geo = new THREE.BoxGeometry(size, size, size);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const mat = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 1.0 });
      const p = new THREE.Mesh(geo, mat);
      p.position.copy(playerMesh.position);
      
      gameGroup.add(p);
      
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 15;
      particlePool.push({
        mesh: p,
        life: 1.5,
        vx: Math.cos(angle) * radius,
        vy: 2 + Math.random() * 12,
        vz: (Math.random() - 0.5) * 25
      });
    }
  }

  // End Game Setup
  function gameOver() {
    active = false;
    triggerExplosion();
    if (playerMesh) playerMesh.visible = false;
    
    // Trigger telemetry record
    if (window.SV.telemetry && typeof window.SV.telemetry.record === 'function') {
      window.SV.telemetry.record('runner3d', { score: Math.floor(score) });
    }

    // Award rewards inside SkillVerse AI State
    var didCompleteMission = score >= 150;
    if (window.SV.state) {
      window.SV.state.xp += 50;
      window.SV.state.coins += 20;
      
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
          window.SV.toast('Dodge Run Successful! +200 Event XP, +50 XP, +20 Coins', 'success');
        } else {
          window.SV.toast('Dodge Run Finished! +50 XP, +20 Coins (Reach 150m to complete city mission)', 'warning');
        }
      }
    }

    // Display Game Over Panel
    if (gameOverElement) {
      gameOverElement.innerHTML = `
        <h1 style="font-family:'Bebas Neue', sans-serif;font-size:3rem;margin:0;color:#ff00ff;text-shadow:0 0 10px #ff00ff;">SYSTEM CRASHED</h1>
        <p style="margin:0.5rem 0;color:#8ccfff;">You drifted: <strong style="font-size:1.4rem;color:#00ffff;">${Math.floor(score)}m</strong> before impact.</p>
        ${didCompleteMission 
          ? '<p style="color:#22c55e;font-weight:bold;margin:0.5rem 0;">✅ City Mission Completed (+200 Event XP)!</p>' 
          : '<p style="color:#f59e0b;font-weight:bold;margin:0.5rem 0;">⚠️ Score 150m to complete the mission! (Try Again)</p>'}
        <div style="display:flex;gap:1rem;justify-content:center;margin-top:1.5rem;">
          <button onclick="window.SV.minigames.runner.start()" style="padding:10px 20px;background:#00ffff;color:#000;border:none;border-radius:6px;font-weight:bold;cursor:pointer;box-shadow:0 0 10px #00ffff;">Reboot System</button>
          <button id="exit-runner-btn" style="padding:10px 20px;background:#555;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Exit</button>
        </div>
      `;
      gameOverElement.style.display = 'block';
      document.getElementById('exit-runner-btn').onclick = function () {
        mg.runner.stop();
        if (window.SV.pages && window.SV.pages.careerWorldData) {
          window.SV.pages.careerWorldData.activeMissionId = null;
        }
        window.SV.navigate('career-world');
      };
    }
  }

  mg.runner = {
    enabled: false,
    init: function (scene) {
      createUI();
      window.addEventListener('keydown', handleKeyDown);
    },
    
    start: function () {
      if (this.enabled) return;
      this.enabled = true;
      active = true;
      score = 0;
      speed = 35;
      playerLane = 0;
      targetX = 0;
      nextObstacleTime = 0;

      // Clear old meshes
      if (gameGroup && window.SV.engine.three) {
        window.SV.engine.three.scene.remove(gameGroup);
      }
      
      obstacles.length = 0;
      particlePool.length = 0;

      // Initialize meshes
      initGameObjects(window.SV.engine.three.scene);
      
      // Update camera and disable OrbitControls
      const { camera, controls } = window.SV.engine.three;
      if (controls) controls.enabled = false;
      
      if (hudElement) hudElement.style.display = 'block';
      if (gameOverElement) gameOverElement.style.display = 'none';
    },

    stop: function () {
      this.enabled = false;
      active = false;
      
      // Remove meshes from scene
      if (gameGroup && window.SV.engine.three) {
        window.SV.engine.three.scene.remove(gameGroup);
      }

      // Clean up UI
      if (hudElement) hudElement.style.display = 'none';
      if (gameOverElement) gameOverElement.style.display = 'none';

      // Restore camera & controls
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

      // Increment score & difficulty speed
      score += speed * delta;
      speed += 0.8 * delta; // speed up slowly

      if (hudElement) {
        hudElement.textContent = `SYSTEM ACCESS: ${Math.floor(score)}m | SPEED: ${Math.round(speed * 3.6)} km/h`;
      }

      // Smoothly move player ship horizontally towards target lane X
      if (playerMesh) {
        playerMesh.position.x += (targetX - playerMesh.position.x) * 15 * delta;
        // spawn particles
        spawnThrusterParticle();
      }

      // Position camera behind ship
      if (window.SV.engine && window.SV.engine.three && playerMesh) {
        const { camera } = window.SV.engine.three;
        camera.position.x += (playerMesh.position.x - camera.position.x) * 8 * delta;
        camera.position.y += ((playerMesh.position.y + 4.5) - camera.position.y) * 8 * delta;
        camera.position.z += ((playerMesh.position.z + 16) - camera.position.z) * 8 * delta;
        camera.lookAt(playerMesh.position.x, playerMesh.position.y + 1, playerMesh.position.z - 25);
      }

      // Spawn obstacles periodically
      nextObstacleTime -= delta;
      if (nextObstacleTime <= 0) {
        spawnObstacle();
        nextObstacleTime = 0.5 + Math.random() * 0.8; // randomize interval
      }

      // Update active obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.position.z += speed * delta; // move towards player (rearwards)

        // Collision Check (Simple bounding box)
        if (playerMesh) {
          const dx = Math.abs(obs.position.x - playerMesh.position.x);
          const dz = Math.abs(obs.position.z - playerMesh.position.z);
          // Collision threshold
          if (dx < 2.0 && dz < 2.5) {
            gameOver();
            return;
          }
        }

        // Recycle obstacles once they pass behind camera
        if (obs.position.z > 30) {
          gameGroup.remove(obs);
          obstacles.splice(i, 1);
        }
      }
    }
  };
})();
