// avatar.js – simple avatar customization UI and state handling

(function () {
  window.SV = window.SV || {};
  window.SV.avatar = window.SV.avatar || {};
  const av = window.SV.avatar;

  // Default avatar state
  av.state = {
    hair: 'short',
    outfit: 'default',
    color: 'blue'
  };

  // Load persisted avatar from localStorage if present
  const persisted = localStorage.getItem('sv_avatar');
  if (persisted) {
    try { av.state = JSON.parse(persisted); } catch (e) { console.warn('Invalid avatar data'); }
  }

  // Save avatar state
  av.save = function () {
    localStorage.setItem('sv_avatar', JSON.stringify(av.state));
    if (window.SV.telemetry && typeof window.SV.telemetry.record === 'function') {
      SV.telemetry.record('avatar', { state: av.state });
    }
  };

  // UI rendering – creates a floating modal overlay
  av.showPanel = function () {
    // Avoid duplicate panels
    if (document.getElementById('avatar-panel')) return;
    const overlay = document.createElement('div');
    overlay.id = 'avatar-panel';
    overlay.style = `position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.85);z-index:200;display:flex;align-items:center;justify-content:center;`;
    overlay.innerHTML = `
      <div class="card" style="max-width:400px;background:rgba(30,30,45,0.8);">
        <h2 style="color:#fff;">Avatar Customization</h2>
        <label style="color:#fff;display:block;margin-top:0.5rem;">Hair Style</label>
        <select id="hair-select" style="width:100%;margin-top:0.25rem;">
          <option value="short">Short</option>
          <option value="long">Long</option>
          <option value="punk">Punk</option>
        </select>
        <label style="color:#fff;display:block;margin-top:0.5rem;">Outfit</label>
        <select id="outfit-select" style="width:100%;margin-top:0.25rem;">
          <option value="default">Default</option>
          <option value="cyber">Cyber</option>
          <option value="stealth">Stealth</option>
        </select>
        <label style="color:#fff;display:block;margin-top:0.5rem;">Accent Color</label>
        <input type="color" id="color-picker" value="#00aaff" style="width:100%;margin-top:0.25rem;"/>
        <div style="margin-top:1rem;text-align:center;">
          <button id="avatar-save" class="btn">Save</button>
          <button id="avatar-cancel" class="btn" style="margin-left:0.5rem;background:#555;">Cancel</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    // Populate current values
    document.getElementById('hair-select').value = av.state.hair;
    document.getElementById('outfit-select').value = av.state.outfit;
    document.getElementById('color-picker').value = av.state.color;

    document.getElementById('avatar-save').onclick = function () {
      av.state.hair = document.getElementById('hair-select').value;
      av.state.outfit = document.getElementById('outfit-select').value;
      av.state.color = document.getElementById('color-picker').value;
      av.save();
      document.body.removeChild(overlay);
    };
    document.getElementById('avatar-cancel').onclick = function () {
      document.body.removeChild(overlay);
    };
  };

  // Expose a helper for navigation sidebar
  av.navigate = function () {
    av.showPanel();
  };
})();
