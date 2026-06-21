// registry.js – central registry for mini‑games and 3D overlays

(function () {
  window.SV = window.SV || {};
  window.SV.minigames = window.SV.minigames || {};
  const rg = window.SV.minigames;

  // 1. Central registry for HTML/canvas games (puzzle, platformer, shooter, etc.)
  const games = {};

  // Register a game
  rg.register = function (id, loader) {
    if (typeof loader !== 'function') {
      console.warn('Loader for', id, 'is not a function');
      return;
    }
    games[id] = loader;
  };

  // Load and start a game by ID
  rg.start = function (id) {
    const loader = games[id];
    if (!loader) {
      console.error('Mini‑game', id, 'not found');
      return;
    }
    // Create a container overlay for the game UI
    const overlay = document.createElement('div');
    overlay.id = 'minigame-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.background = 'rgba(0,0,0,0.85)';
    overlay.style.zIndex = '100';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    document.body.appendChild(overlay);

    // Provide a simple API for the game to signal completion
    const finish = (result) => {
      // Record telemetry
      if (window.SV.telemetry && typeof window.SV.telemetry.record === 'function') {
        window.SV.telemetry.record('minigame', { id, result });
      }
      // Clean up UI
      if (document.body.contains(overlay)) {
        document.body.removeChild(overlay);
      }
    };

    // Call the loader with the overlay element and finish callback
    try {
      loader(overlay, finish);
    } catch (e) {
      console.error('Error running mini‑game', id, e);
      finish({ error: e.message });
    }
  };

  // 2. 3D Scene-based Mini-games registry integration (runner, designlab)
  // These run inside the main Three.js scene.
  
  // Helper to create optional 3D minigame toggle controls when scene initializes
  function create3DControls() {
    if (document.getElementById('minigame-controls')) return;
    
    const container = document.createElement('div');
    container.id = 'minigame-controls';
    container.style.position = 'absolute';
    container.style.top = '50px'; // clear the back button
    container.style.right = '10px';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '6px';
    container.style.zIndex = '1000';
    
    const style = document.createElement('style');
    style.textContent = `
      #minigame-controls button {
        padding: 6px 12px;
        background: rgba(10,10,25,0.85);
        color: #fff;
        border: 1px solid var(--accent-purple, #a855f7);
        border-radius: 6px;
        cursor: pointer;
        font-family: 'Outfit', sans-serif;
        font-size: 0.85rem;
        transition: all 0.2s ease;
      }
      #minigame-controls button:hover { 
        background: var(--accent-purple, #a855f7); 
        box-shadow: 0 0 10px var(--accent-purple, #a855f7);
      }
    `;
    document.head.appendChild(style);

    function addButton(label, onClick) {
      const btn = document.createElement('button');
      btn.textContent = label;
      btn.onclick = onClick;
      container.appendChild(btn);
    }

    // Controls to play with 3D submodules
    addButton('🤖 Toggle Rain', () => {
      if (SV.effects) {
        const isRain = !!SV.effects.rain;
        SV.effects.toggleRain(!isRain);
        if (SV.toast) SV.toast(isRain ? 'Rain cleared' : 'Storm incoming!', 'info');
      }
    });
    
    addButton('🏃 Toggle 3D Runner', () => {
      if (rg.runner) {
        const next = !rg.runner.enabled;
        if (next) rg.runner.start(); else rg.runner.stop();
        if (SV.toast) SV.toast(next ? '3D Runner Game Active' : '3D Runner Stopped', 'info');
      }
    });

    addButton('🎨 Toggle 3D DesignLab', () => {
      if (rg.designlab) {
        const next = !rg.designlab.enabled;
        if (next) rg.designlab.start(); else rg.designlab.stop();
        if (SV.toast) SV.toast(next ? '3D DesignLab Active' : '3D DesignLab Stopped', 'info');
      }
    });

    document.body.appendChild(container);
  }

  rg.registry = {
    init: function (scene) {
      if (rg.runner && typeof rg.runner.init === 'function') rg.runner.init(scene);
      if (rg.designlab && typeof rg.designlab.init === 'function') rg.designlab.init(scene);
      create3DControls();
    },
    update: function (delta) {
      if (rg.runner && typeof rg.runner.update === 'function') rg.runner.update(delta);
      if (rg.designlab && typeof rg.designlab.update === 'function') rg.designlab.update(delta);
    }
  };
})();
