// pages-world.js – adds a new view for the 3D open‑world exploration

(function () {
  window.SV = window.SV || {};
  window.SV.pages = window.SV.pages || {};
  const pages = window.SV.pages;

  // View that displays the 3D world. The three‑setup script already creates a canvas.
  pages.worldExplore = function () {
    // Ensure the Three.js scene is initialized (three-setup runs on load).
    if (window.SV.engine && window.SV.engine.three) {
      // Initialize the placeholder city layout.
      if (window.SV.city && typeof window.SV.city.init === 'function') {
        window.SV.city.init(window.SV.engine.three.scene);
      }
    }
    // Simple overlay UI – a back button to return to career cities.
    return '\n      <div class="world-overlay" style="position:absolute;top:10px;left:10px;z-index:10;pointer-events:auto;">' +
             '<button class="btn" onclick="if(window.SV.pages.careerWorldData){window.SV.pages.careerWorldData.activeMissionId=null;}SV.navigate(\'career-world\')">← Career Cities</button>' +
           '</div>\n    ';
  };

  // Set up afterRender to pass pointer events through main-content to the 3D canvas
  window.SV.pages.afterRender = window.SV.pages.afterRender || {};
  window.SV.pages.afterRender.worldExplore = function () {
    const main = document.getElementById('main-content');
    if (main) {
      main.style.pointerEvents = 'none';
    }
  };
})();
