// guild.js – simple guild creation/join UI and state handling

(function () {
  window.SV = window.SV || {};
  window.SV.guild = window.SV.guild || {};
  const gu = window.SV.guild;

  gu.state = {
    name: null,
    members: []
  };

  // Load persisted guild data
  const persisted = localStorage.getItem('sv_guild');
  if (persisted) {
    try { gu.state = JSON.parse(persisted); } catch (e) { console.warn('Invalid guild data'); }
  }

  gu.save = function () {
    localStorage.setItem('sv_guild', JSON.stringify(gu.state));
    if (window.SV.telemetry && typeof window.SV.telemetry.record === 'function') {
      SV.telemetry.record('guild', { state: gu.state });
    }
  };

  gu.showPanel = function () {
    if (document.getElementById('guild-panel')) return;
    const overlay = document.createElement('div');
    overlay.id = 'guild-panel';
    overlay.style = `position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.85);z-index:200;display:flex;align-items:center;justify-content:center;`;
    overlay.innerHTML = `
      <div class="card" style="max-width:400px;background:rgba(30,30,45,0.8);">
        <h2 style="color:#fff;">Guild Management</h2>
        <label style="color:#fff;display:block;margin-top:0.5rem;">Guild Name</label>
        <input type="text" id="guild-name" value="${gu.state.name || ''}" style="width:100%;margin-top:0.25rem;"/>
        <div style="margin-top:1rem;text-align:center;">
          <button id="guild-save" class="btn">Save</button>
          <button id="guild-cancel" class="btn" style="margin-left:0.5rem;background:#555;">Cancel</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    document.getElementById('guild-save').onclick = function () {
      gu.state.name = document.getElementById('guild-name').value.trim();
      var userId = (SV.state.user && SV.state.user.id) || 'guest';
      if (!gu.state.members.includes(userId)) {
        gu.state.members.push(userId);
      }
      gu.save();
      document.body.removeChild(overlay);
    };
    document.getElementById('guild-cancel').onclick = function () {
      document.body.removeChild(overlay);
    };
  };

  gu.navigate = function () { gu.showPanel(); };
})();
