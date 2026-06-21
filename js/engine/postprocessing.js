// postprocessing.js – sets up Three.js EffectComposer with Bloom and film grain

(function () {
  window.SV = window.SV || {};
  window.SV.engine = window.SV.engine || {};
  const eng = window.SV.engine;

  // Ensure THREE is available
  if (typeof THREE === 'undefined') {
    console.error('Three.js not loaded for postprocessing');
    return;
  }

  // Composer will be initialized later when the scene is ready
  eng.post = {
    composer: null,
    renderPass: null,
    bloomPass: null,
    grainPass: null,
    // Default parameters
    params: {
      bloomStrength: 1.5,
      bloomThreshold: 0.0,
      bloomRadius: 0.4,
      grainOpacity: 0.05
    },
    // Called from three-setup after scene/camera/renderer are created
    init: function (renderer, scene, camera) {
      if (typeof THREE.EffectComposer === 'undefined') {
        console.warn('THREE.EffectComposer is not loaded — postprocessing disabled.');
        return;
      }

      const { EffectComposer, RenderPass, UnrealBloomPass } = THREE;

      // Basic render pass
      const renderPass = new RenderPass(scene, camera);

      // Bloom pass
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        this.params.bloomStrength,
        this.params.bloomRadius,
        this.params.bloomThreshold
      );

      // Simple grain shader pass (custom)
      const grainShader = {
        uniforms: {
          tDiffuse: { value: null },
          opacity: { value: this.params.grainOpacity }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D tDiffuse;
          uniform float opacity;
          varying vec2 vUv;
          float rand(vec2 co){
            return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
          }
          void main(){
            vec4 color = texture2D(tDiffuse, vUv);
            float grain = rand(vUv * 1000.0);
            color.rgb += grain * opacity;
            gl_FragColor = color;
          }
        `
      };
      
      if (typeof THREE.ShaderPass === 'undefined') {
        console.warn('THREE.ShaderPass is not loaded — grain pass disabled.');
        const composer = new EffectComposer(renderer);
        composer.addPass(renderPass);
        composer.addPass(bloomPass);
        this.composer = composer;
        this.renderPass = renderPass;
        this.bloomPass = bloomPass;
        return;
      }

      const grainPass = new THREE.ShaderPass(grainShader);

      const composer = new EffectComposer(renderer);
      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(grainPass);

      this.composer = composer;
      this.renderPass = renderPass;
      this.bloomPass = bloomPass;
      this.grainPass = grainPass;
    },
    // Update bloom intensity at runtime
    setBloomStrength: function (value) {
      this.params.bloomStrength = value;
      if (this.bloomPass) this.bloomPass.strength = value;
    },
    // Update grain opacity at runtime
    setGrainOpacity: function (value) {
      this.params.grainOpacity = value;
      if (this.grainPass) this.grainPass.uniforms.opacity.value = value;
    }
  };
})();
