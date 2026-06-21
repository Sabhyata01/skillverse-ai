// city-map.js – creates a grid of simple building boxes using InstancedMesh for high performance

(function () {
  window.SV = window.SV || {};
  window.SV.engine = window.SV.engine || {};
  const eng = window.SV.engine;

  if (typeof THREE === 'undefined') return;

  // Configuration – easily tweakable
  const CONFIG = {
    rows: 40, // number of rows along X
    cols: 40, // number of columns along Z
    spacing: 5, // distance between building centers
    minHeight: 2,
    maxHeight: 25,
    baseColor: 0x111122,
    topColor: 0x8833ff
  };

  // Helper to generate a random height per instance
  function randomHeight() {
    return CONFIG.minHeight + Math.random() * (CONFIG.maxHeight - CONFIG.minHeight);
  }

  // Initialise city map – call after scene creation
  eng.cityMap = {
    mesh: null,
    enabled: false,
    init: function (scene) {
      if (this.mesh) return; // Guard against double initialization
      this.enabled = true;
      const geometry = new THREE.BoxGeometry(1, 1, 1);
      const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
      const count = CONFIG.rows * CONFIG.cols;
      const instanced = new THREE.InstancedMesh(geometry, material, count);
      instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

      const color = new THREE.Color();
      const dummy = new THREE.Object3D();
      let i = 0;
      for (let x = 0; x < CONFIG.rows; x++) {
        for (let z = 0; z < CONFIG.cols; z++) {
          const height = randomHeight();
          dummy.position.set(
            (x - CONFIG.rows / 2) * CONFIG.spacing,
            height / 2,
            (z - CONFIG.cols / 2) * CONFIG.spacing
          );
          dummy.scale.set(2.5, height, 2.5);
          dummy.updateMatrix();
          instanced.setMatrixAt(i, dummy.matrix);
          
          // Color building based on height (cyberpunk cyan to purple gradient)
          const ratio = (height - CONFIG.minHeight) / (CONFIG.maxHeight - CONFIG.minHeight);
          color.setHSL(0.5 + ratio * 0.3, 0.8, 0.4);
          instanced.setColorAt(i, color);
          i++;
        }
      }
      scene.add(instanced);
      this.mesh = instanced;
    },
    // Optional: call each frame if you want dynamics (e.g., slowly rotating city)
    update: function (delta) {
      if (!this.enabled || !this.mesh) return;
      this.mesh.rotation.y += delta * 0.01;
    },
    start: function () { this.enabled = true; },
    stop: function () { this.enabled = false; }
  };
  
  // Backward compatibility alias
  window.SV.city = eng.cityMap;
})();
