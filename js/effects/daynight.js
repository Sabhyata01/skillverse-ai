// daynight.js – simple day/night cycle for the three.js scene

(function () {
  window.SV = window.SV || {};
  window.SV.effects = window.SV.effects || {};
  const fx = window.SV.effects;

  // Cycle length in seconds (full day = 120 seconds)
  const DAY_LENGTH = 120;
  let startTime = Date.now();

  const getProgress = () => ((Date.now() - startTime) % (DAY_LENGTH * 1000)) / (DAY_LENGTH * 1000);

  fx.updateDayNight = function () {
    if (!SV.engine || !SV.engine.three) return;
    const { scene, ambient, renderer } = SV.engine.three;
    const p = getProgress(); // 0-1
    const dayColor = new THREE.Color(0x88caff);
    const nightColor = new THREE.Color(0x001133);
    const cur = nightColor.clone().lerp(dayColor, Math.abs(Math.cos(p * Math.PI * 2)));
    if (ambient) { ambient.color.copy(cur); ambient.intensity = 0.3 + 0.5 * Math.abs(Math.cos(p * Math.PI * 2)); }
    if (renderer) { renderer.setClearColor(cur); }
  };
})();
