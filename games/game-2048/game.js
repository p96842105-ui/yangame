// Q 萌 2048 — Cute Pastel 2048 Module

export function mount(container, ctx) {
  let grid = Array.from({ length: 4 }, () => Array(4).fill(0));
  let score = 0;
  let best = ctx.getBest(0);
  let gameOver = false;

  container.innerHTML = `
    <div class="game-panel">
      <div class="score-row">
        <div class="score-box"><div class="muted-text">目前分數</div><div id="g2048-score" class="score-val">0</div></div>
        <div class="score-box"><div class="muted-text">最高紀錄</div><div id="g2048-best" class="score-val">${best}</div></div>
      </div>
      <div id="g2048-board" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px;border-radius:20px;background:#F5E5CF;border:2.5px solid var(--border);aspect-ratio:1/1;touch-action:none;user-select:none;"></div>
      <div id="g2048-status" class="muted-text" style="text-align:center;">🖱️ 滑鼠拖曳滑動，或點下方方向鍵！</div>
      <div id="g2048-pad" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:190px;margin:0 auto;">
        <div></div><button type="button" class="btn btn-cream" data-dir="up">↑</button><div></div>
        <button type="button" class="btn btn-cream" data-dir="left">←</button>
        <button type="button" class="btn btn-cream" data-dir="down">↓</button>
        <button type="button" class="btn btn-cream" data-dir="right">→</button>
      </div>
    </div>
  `;

  const boardEl = container.querySelector('#g2048-board');
  const scoreEl = container.querySelector('#g2048-score');
  const bestEl = container.querySelector('#g2048-best');
  const statusEl = container.querySelector('#g2048-status');

  const COLORS = {
    0: 'background:#FFFBF3;color:transparent;',
    2: 'background:#FFE8D6;color:#4A3728;',
    4: 'background:#FFD5B8;color:#4A3728;',
    8: 'background:#FFB88C;color:#FFFFFF;',
    16: 'background:#FF9466;color:#FFFFFF;',
    32: 'background:#FF7A59;color:#FFFFFF;',
    64: 'background:#FF5E78;color:#FFFFFF;',
    128: 'background:#FFD166;color:#4A3728;',
    256: 'background:#F6BD3A;color:#FFFFFF;',
    512: 'background:#38C6A0;color:#FFFFFF;',
    1024: 'background:#5AB9EA;color:#FFFFFF;',
    2048: 'background:#FF7597;color:#FFFFFF;'
  };

  function spawn() {
    const empty = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (grid[r][c] === 0) empty.push([r, c]);
      }
    }
    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  }

  function slide(line) {
    const nz = line.filter(Boolean);
    const out = [];
    let gained = 0;
    for (let i = 0; i < nz.length; i++) {
      if (nz[i] === nz[i + 1]) {
        out.push(nz[i] * 2);
        gained += nz[i] * 2;
        i++;
      } else {
        out.push(nz[i]);
      }
    }
    while (out.length < 4) out.push(0);
    return { out, gained };
  }

  function canMove() {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (grid[r][c] === 0) return true;
        if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
        if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
      }
    }
    return false;
  }

  function move(dir) {
    if (gameOver) return;
    let moved = false;
    let gainedTotal = 0;
    for (let i = 0; i < 4; i++) {
      const line = [];
      for (let j = 0; j < 4; j++) {
        if (dir === 'left') line.push(grid[i][j]);
        if (dir === 'right') line.push(grid[i][3 - j]);
        if (dir === 'up') line.push(grid[j][i]);
        if (dir === 'down') line.push(grid[3 - j][i]);
      }
      const { out, gained } = slide(line);
      gainedTotal += gained;
      for (let j = 0; j < 4; j++) {
        const v = out[j];
        if (dir === 'left' && grid[i][j] !== v) { grid[i][j] = v; moved = true; }
        if (dir === 'right' && grid[i][3 - j] !== v) { grid[i][3 - j] = v; moved = true; }
        if (dir === 'up' && grid[j][i] !== v) { grid[j][i] = v; moved = true; }
        if (dir === 'down' && grid[3 - j][i] !== v) { grid[3 - j][i] = v; moved = true; }
      }
    }
    if (moved) {
      if (gainedTotal > 0) ctx.sound.pop();
      score += gainedTotal;
      if (score > best) {
        best = score;
        ctx.setBest(best);
      }
      spawn();
      if (!canMove()) {
        gameOver = true;
        ctx.sound.gameOver();
        statusEl.textContent = '滿盤啦！點上方「重來」再挑戰一次！';
      }
      render();
    }
  }

  function render() {
    scoreEl.textContent = score;
    bestEl.textContent = best;
    boardEl.innerHTML = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const v = grid[r][c];
        const cell = document.createElement('div');
        cell.style.cssText = `border-radius:14px;display:grid;place-items:center;font-family:var(--font-display);font-weight:700;font-size:${v >= 1024 ? 17 : 21}px;${COLORS[v] || 'background:#FF7597;color:#fff;'}`;
        cell.textContent = v || '';
        boardEl.appendChild(cell);
      }
    }
  }

  function onKey(e) {
    const map = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right'
    };
    if (map[e.key]) {
      e.preventDefault();
      move(map[e.key]);
    }
  }

  let sx = 0;
  let sy = 0;
  let dragging = false;
  function onPointerDown(e) {
    dragging = true;
    sx = e.clientX;
    sy = e.clientY;
  }
  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  }
  function onPointerCancel() { dragging = false; }

  boardEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);

  container.querySelectorAll('[data-dir]').forEach((b) => {
    b.addEventListener('click', () => move(b.dataset.dir));
  });
  window.addEventListener('keydown', onKey);

  spawn();
  spawn();
  render();

  return () => {
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
  };
}
