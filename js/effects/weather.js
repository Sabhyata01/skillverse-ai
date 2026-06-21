// weather.js – simple particle rain effect for the world

(function () {
  window.SV = window.SV || {};
  window.SV.effects = window.SV.effects || {};
  const fx = window.SV.effects;

  // Create a rain particle system (very lightweight)
  fx.initRain = function (scene) {
    const rainCount = 1500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 200; // x
      positions[i * 3 + 1] = Math.random() * 100 + 20; // y above camera
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200; // z
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0x88ccff, size: 0.1, transparent: true });
    const rain = new THREE.Points(geometry, material);
    rain.name = 'rain-system';
    scene.add(rain);
    fx.rain = rain;
  };

  fx.updateRain = function () {
    if (!fx.rain) return;
    const positions = fx.rain.geometry.attributes.position.array;
    const count = positions.length / 3;
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] -= 0.5; // fall speed
      if (positions[i * 3 + 1] < 0) {
        positions[i * 3 + 1] = Math.random() * 100 + 20;
      }
    }
    fx.rain.geometry.attributes.position.needsUpdate = true;
  };

  // Simple toggle
  fx.toggleRain = function (enable) {
    if (enable && !fx.rain) {
      fx.initRain(SV.engine.three.scene);
    } else if (!enable && fx.rain) {
      SV.engine.three.scene.remove(fx.rain);
      fx.rain = null;
    }
  };
})();
