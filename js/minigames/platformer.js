// platformer.js – a tiny platform‑jump mini‑game (stub)

(function () {
  window.SV = window.SV || {};
  window.SV.minigames = window.SV.minigames || {};
  const rg = window.SV.minigames;

  rg.register('platformer', function (container, finish) {
    const html = `
      <div style="color:#fff; font-family:var(--font-display); text-align:center; max-width:400px;">
        <h2>Platformer Demo</h2>
        <p>Press the button to "jump".</p>
        <button id="jump-btn" class="btn" style="margin-top:1rem;">Jump</button>
      </div>`;
    container.innerHTML = html;
    const btn = document.getElementById('jump-btn');
    btn.onclick = function () {
      // Simulate a successful jump
      finish({ score: 100, action: 'jump' });
    };
  });
})();
