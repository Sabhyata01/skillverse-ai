// skybox.js – adds a procedural nebula skybox using a large inverted sphere

(function () {
  // Ensure global namespace
  window.SV = window.SV || {};
  window.SV.engine = window.SV.engine || {};
  const eng = window.SV.engine;

  if (typeof THREE === 'undefined') return;

  // Create a simple noise function (hash based) for the fragment shader
  const skyboxShader = {
    uniforms: {
      time: { value: 0 },
      // Colors – cyberpunk magenta/cyan gradient
      colorA: { value: new THREE.Color(0x0080ff) }, // cyan
      colorB: { value: new THREE.Color(0xff00ff) } // magenta
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main(){
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform vec3 colorA;
      uniform vec3 colorB;
      varying vec3 vWorldPosition;
      // Simple hash‑based 3D noise
      float hash(vec3 p){
        p = fract(p * 0.3183099 + .1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise(vec3 p){
        vec3 i = floor(p);
        vec3 f = fract(p);
        // Trilinear interpolation of hashes at cube corners
        float n000 = hash(i + vec3(0.0,0.0,0.0));
        float n001 = hash(i + vec3(0.0,0.0,1.0));
        float n010 = hash(i + vec3(0.0,1.0,0.0));
        float n011 = hash(i + vec3(0.0,1.0,1.0));
        float n100 = hash(i + vec3(1.0,0.0,0.0));
        float n101 = hash(i + vec3(1.0,0.0,1.0));
        float n110 = hash(i + vec3(1.0,1.0,0.0));
        float n111 = hash(i + vec3(1.0,1.0,1.0));
        vec3 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
          mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
          u.z);
      }
      void main(){
        // Normalize direction for sky effect
        vec3 dir = normalize(vWorldPosition);
        float n = noise(dir * 4.0 + time * 0.05);
        // Blend two colors based on noise
        vec3 col = mix(colorA, colorB, n);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  };

  eng.skybox = {
    mesh: null,
    material: null,
    // Initialise skybox – should be called after the scene is created
    init: function (scene) {
      if (this.mesh) return; // Guard against double initialization
      // Invert the sphere geometry so the interior is rendered
      const geometry = new THREE.SphereGeometry(500, 64, 64);
      geometry.scale(-1, 1, 1);
      const material = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: skyboxShader.uniforms,
        vertexShader: skyboxShader.vertexShader,
        fragmentShader: skyboxShader.fragmentShader,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      this.mesh = mesh;
      this.material = material;
    },
    // Update time uniform – call each frame for subtle animation
    update: function (delta) {
      if (this.material) {
        this.material.uniforms.time.value += delta;
      }
    }
  };
})();
