// puzzle.js – a tiny math puzzle mini‑game

(function () {
  window.SV = window.SV || {};
  window.SV.minigames = window.SV.minigames || {};
  const rg = window.SV.minigames;

  rg.register('puzzle', function (container, finish) {
    const html = `
      <div style="color:#fff; font-family:var(--font-display); text-align:center; max-width:400px;">
        <h2>Puzzle Challenge</h2>
        <p>Solve: <strong>7 × 8 = ?</strong></p>
        <input id="puzzle-input" type="text" placeholder="Your answer" style="padding:0.5rem; font-size:1rem; width:80%;" />
        <br/>
        <button id="puzzle-submit" class="btn" style="margin-top:1rem;">Submit</button>
      </div>`;
    container.innerHTML = html;
    const btn = document.getElementById('puzzle-submit');
    btn.onclick = function () {
      const ans = document.getElementById('puzzle-input').value.trim();
      const correct = ans === '56';
      finish({ score: correct ? 100 : 0, correct });
    };
  });
})();
