// ============================================================================
// 🍬 糖果貪吃蛇派對 (Candy Snake) — Pure Mouse / Touch Follow-Cursor Survival!
// Zero backdrop-filter, smart DPR cap, cached background gradient, smooth 60fps!
// ============================================================================

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="cs-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF7E8;touch-action:none;user-select:none;">
      <canvas id="cs-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🍬 長度 <b id="cs-len">1</b></span>
        <span>·</span>
        <span>⭐ <b id="cs-score">0</b></span>
        <span>·</span>
        <span>🏆 <b id="cs-best">${ctx.getBest(0) || 0}</b></span>
      </div>
      <div id="cs-tip" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);">
        滑鼠／手指指哪就游向哪！吃糖果變長，別撞牆或自己尾巴！
      </div>
      <div id="cs-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div id="cs-ov-emoji" style="font-size:52px;line-height:1;">🐛</div>
        <h3 id="cs-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">糖果貪吃蛇派對</h3>
        <p id="cs-ov-desc" style="margin:0;max-width:320px;font-size:14px;color:var(--ink-muted);">移動滑鼠／手指帶牠吃糖果越變越長！越長越刺激，撞到牆壁或自己就爆開啦～</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="cs-start" type="button" class="btn btn-coral btn-lg">開始扭扭蛇！</button>
          <button id="cs-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#cs-wrap');
  const canvas = container.querySelector('#cs-canvas');
  const g = canvas.getContext('2d');
  const lenEl = container.querySelector('#cs-len');
  const scoreEl = container.querySelector('#cs-score');
  const bestEl = container.querySelector('#cs-best');
  const overlay = container.querySelector('#cs-overlay');
  const ovEmoji = container.querySelector('#cs-ov-emoji');
  const ovTitle = container.querySelector('#cs-ov-title');
  const ovDesc = container.querySelector('#cs-ov-desc');
  const startBtn = container.querySelector('#cs-start');

  let W = 600, H = 600, dpr = 1;
  let arena = { x: 20, y: 100, w: 560, h: 480 };
  let bgGrad = null;

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const padTop = 98, padSide = 18, padBot = 18;
    arena = { x: padSide, y: padTop, w: Math.max(240, W - padSide * 2), h: Math.max(240, H - padTop - padBot) };
    bgGrad = g.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#FFF5E1');
    bgGrad.addColorStop(1, '#E8FBF2');
  }
  resize();

  const CANDY_COLORS = ['#FF7A9C', '#FFD166', '#6ED4B4', '#72C8F0', '#C3A2F5'];
  let snake = [];
  let dir = { x: 1, y: 0 };
  let pointer = { x: W / 2 + 80, y: H / 2 };
  let candies = [];
  let running = false;
  let score = 0;
  let targetLen = 10;
  let speed = 185;
  let rafId = null, lastTime = 0;

  function spawnCandy(bonus = false) {
    const r = bonus ? 15 : 11;
    candies.push({
      x: arena.x + 28 + Math.random() * (arena.w - 56),
      y: arena.y + 28 + Math.random() * (arena.h - 56),
      r,
      bonus,
      col: bonus ? '#FFB703' : CANDY_COLORS[Math.floor(Math.random() * CANDY_COLORS.length)],
      emoji: bonus ? '⭐' : ''
    });
  }

  function reset() {
    const cx = arena.x + arena.w / 2;
    const cy = arena.y + arena.h / 2;
    snake = [];
    for (let i = 0; i < 12; i++) snake.push({ x: cx - i * 8, y: cy });
    dir = { x: 1, y: 0 };
    pointer = { x: cx + 120, y: cy };
    candies = [];
    for (let i = 0; i < 4; i++) spawnCandy(false);
    score = 0;
    targetLen = 12;
    speed = 190;
    lenEl.textContent = '1';
    scoreEl.textContent = '0';
  }

  function start() {
    ctx.sound.click();
    ctx.clearExitHint?.();
    reset();
    running = true;
    overlay.style.display = 'none';
    lastTime = performance.now();
  }

  function endGame(reason) {
    running = false;
    ctx.sound.gameOver();
    const prevBest = ctx.getBest(0) || 0;
    if (score > prevBest) {
      ctx.setBest(score);
      bestEl.textContent = String(score);
    }
    ovEmoji.textContent = score >= 150 ? '👑' : '💥';
    ovTitle.textContent = reason;
    ovDesc.textContent = `這次吃了 ${Math.round(score / 10)} 顆糖果，總分 ${score} 分！`;
    startBtn.textContent = '再來一局！';
    overlay.style.display = 'flex';
  }

  function update(dt) {
    if (!running || !snake.length) return;
    const head = snake[0];
    const dx = pointer.x - head.x;
    const dy = pointer.y - head.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      const tx = dx / d, ty = dy / d;
      const turn = Math.min(1, dt * 8.5);
      dir.x += (tx - dir.x) * turn;
      dir.y += (ty - dir.y) * turn;
      const nd = Math.hypot(dir.x, dir.y) || 1;
      dir.x /= nd;
      dir.y /= nd;
    }

    const nx = head.x + dir.x * speed * dt;
    const ny = head.y + dir.y * speed * dt;
    const hr = 14;

    // Wall collision
    if (nx - hr < arena.x || nx + hr > arena.x + arena.w || ny - hr < arena.y || ny + hr > arena.y + arena.h) {
      endGame('砰！撞到圍牆啦～');
      return;
    }

    snake.unshift({ x: nx, y: ny });
    // Trim spacing cleanly
    while (snake.length > targetLen) snake.pop();

    // Self collision (skip front segments)
    for (let i = 16; i < snake.length; i += 2) {
      if (Math.hypot(nx - snake[i].x, ny - snake[i].y) < 16) {
        endGame('哎呀！咬到自己尾巴了！');
        return;
      }
    }

    // Eat candies
    for (let i = candies.length - 1; i >= 0; i--) {
      const c = candies[i];
      if (Math.hypot(nx - c.x, ny - c.y) < hr + c.r + 4) {
        const pts = c.bonus ? 30 : 10;
        score += pts;
        targetLen += c.bonus ? 8 : 4;
        speed = Math.min(340, speed + (c.bonus ? 8 : 3.5));
        scoreEl.textContent = String(score);
        lenEl.textContent = String(Math.floor((targetLen - 8) / 4));
        if (c.bonus) {
          ctx.sound.win();
          ctx.scorePop?.(`+30 大糖果!`, { theme: 'gold', duration: 900 });
        } else {
          ctx.sound.pop();
        }
        candies.splice(i, 1);
        spawnCandy(Math.random() < 0.16);
      }
    }
  }

  function render() {
    g.fillStyle = bgGrad || '#FFF7E8';
    g.fillRect(0, 0, W, H);

    // Checkerboard candy arena
    g.save();
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#6ED4B4';
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(arena.x, arena.y, arena.w, arena.h, 24);
    g.fill();
    g.clip();
    const cell = 42;
    g.fillStyle = '#FFF7EA';
    for (let r = 0; r * cell < arena.h; r++) {
      for (let c = 0; c * cell < arena.w; c++) {
        if ((r + c) % 2 === 0) g.fillRect(arena.x + c * cell, arena.y + r * cell, cell, cell);
      }
    }
    g.restore();
    g.strokeStyle = '#58C4A3';
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(arena.x, arena.y, arena.w, arena.h, 24);
    g.stroke();

    // Candies
    for (const c of candies) {
      g.beginPath();
      g.arc(c.x, c.y + 3, c.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(74,55,40,0.14)';
      g.fill();
      g.beginPath();
      g.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      g.fillStyle = c.col;
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
      if (c.emoji) {
        g.font = '15px sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(c.emoji, c.x, c.y + 1);
      }
    }

    // Snake body (back -> head)
    for (let i = snake.length - 1; i >= 0; i--) {
      const s = snake[i];
      const rad = i === 0 ? 15 : Math.max(9, 13.5 - (i / Math.max(12, snake.length)) * 3.5);
      g.beginPath();
      g.arc(s.x, s.y + 3, rad, 0, Math.PI * 2);
      g.fillStyle = 'rgba(74,55,40,0.12)';
      g.fill();
      g.beginPath();
      g.arc(s.x, s.y, rad, 0, Math.PI * 2);
      g.fillStyle = (Math.floor(i / 3) % 2 === 0) ? '#5FD1AC' : '#FF9E82';
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
    }

    // Cute head eyes
    if (snake.length) {
      const h = snake[0];
      const px = -dir.y * 5.5, py = dir.x * 5.5;
      g.fillStyle = '#2F241D';
      g.beginPath();
      g.arc(h.x + dir.x * 6 + px, h.y + dir.y * 6 + py, 3, 0, Math.PI * 2);
      g.arc(h.x + dir.x * 6 - px, h.y + dir.y * 6 - py, 3, 0, Math.PI * 2);
      g.fill();
    }
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function onMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onMove);
  window.addEventListener('resize', resize);
  startBtn.addEventListener('click', start);
  container.querySelector('#cs-exit').addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });

  reset();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerdown', onMove);
    window.removeEventListener('resize', resize);
  };
}
