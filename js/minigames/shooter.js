// shooter.js – a tiny click‑to‑shoot mini‑game (stub)

(function () {
  window.SV = window.SV || {};
  window.SV.minigames = window.SV.minigames || {};
  const rg = window.SV.minigames;

  rg.register('shooter', function (container, finish) {
    const html = `
      <div style="color:#fff; font-family:var(--font-display); text-align:center; max-width:400px;">
        <h2>Shooter Demo</h2>
        <p>Click the target to score.</p>
        <button id="target-btn" class="btn" style="margin-top:1rem; background:red;">Target</button>
      </div>`;
    container.innerHTML = html;
    const btn = document.getElementById('target-btn');
    btn.onclick = function () {
      finish({ score: 100, action: 'hit' });
    };
  });
})();
