// ============================================================================
// 🍩 彈跳球逃生圈 (Ring Escape) — Pure Mouse / Touch Shrinking Arena Survival!
// Dodge bouncing gummy balls inside a shrinking donut ring; grab mint bubbles!
// ============================================================================

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="re-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FCEEF5;touch-action:none;user-select:none;">
      <canvas id="re-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>⏱️ <b id="re-time">0.0</b> 秒</span>
        <span>·</span>
        <span>🍩 球數 <b id="re-balls">2</b></span>
        <span>·</span>
        <span>🏆 <b id="re-best">${ctx.getBest(0) || 0}</b></span>
      </div>
      <div id="re-tip" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);">
        圓盤會越縮越小！閃開彈跳軟糖球，吃薄荷泡泡撐大場地！
      </div>
      <div id="re-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div id="re-ov-emoji" style="font-size:52px;line-height:1;">🍩</div>
        <h3 id="re-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">彈跳球逃生圈</h3>
        <p id="re-ov-desc" style="margin:0;max-width:320px;font-size:14px;color:var(--ink-muted);">甜點圓盤會越縮越小、彈跳球會越來越多！吃到綠色薄荷泡泡就能把圓盤再撐大一點！</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="re-start" type="button" class="btn btn-coral btn-lg">開始逃生！</button>
          <button id="re-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#re-wrap');
  const canvas = container.querySelector('#re-canvas');
  const g = canvas.getContext('2d');
  const timeEl = container.querySelector('#re-time');
  const ballsEl = container.querySelector('#re-balls');
  const bestEl = container.querySelector('#re-best');
  const overlay = container.querySelector('#re-overlay');
  const ovEmoji = container.querySelector('#re-ov-emoji');
  const ovTitle = container.querySelector('#re-ov-title');
  const ovDesc = container.querySelector('#re-ov-desc');
  const startBtn = container.querySelector('#re-start');

  let W = 600, H = 600, dpr = 1;
  let cx = 300, cy = 320, maxRingR = 230;
  let bgGrad = null;

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2;
    cy = 96 + (H - 114) / 2;
    maxRingR = Math.min(W - 44, H - 140) * 0.48;
    bgGrad = g.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#FCE4F0');
    bgGrad.addColorStop(1, '#FFF5E8');
  }
  resize();

  const BALL_COLS = ['#FF6B9A', '#FFD166', '#B388EB', '#FF8E72'];
  let ringR = maxRingR;
  let player = { x: cx, y: cy, r: 15 };
  let target = { x: cx, y: cy };
  let balls = [];
  let mintBubble = null;
  let running = false;
  let elapsed = 0;
  let rafId = null, lastTime = 0;

  function spawnBall() {
    const a = Math.random() * Math.PI * 2;
    const spd = 145 + Math.random() * 85;
    balls.push({
      x: cx + Math.cos(a) * (ringR * 0.55),
      y: cy + Math.sin(a) * (ringR * 0.55),
      vx: Math.cos(a + 1.8) * spd,
      vy: Math.sin(a + 1.8) * spd,
      r: 13 + Math.random() * 4,
      col: BALL_COLS[balls.length % BALL_COLS.length]
    });
    ballsEl.textContent = String(balls.length);
  }

  function spawnMint() {
    const a = Math.random() * Math.PI * 2;
    const dist = Math.random() * Math.max(20, ringR * 0.62);
    mintBubble = { x: cx + Math.cos(a) * dist, y: cy + Math.sin(a) * dist, r: 13 };
  }

  function reset() {
    ringR = maxRingR;
    player = { x: cx, y: cy, r: 15 };
    target = { x: cx, y: cy };
    balls = [];
    spawnBall();
    spawnBall();
    spawnMint();
    elapsed = 0;
    timeEl.textContent = '0.0';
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
    const score = Math.round(elapsed * 10);
    const prev = ctx.getBest(0) || 0;
    if (score > prev) {
      ctx.setBest(score);
      bestEl.textContent = String(score);
    }
    ovEmoji.textContent = elapsed >= 20 ? '👑' : '💥';
    ovTitle.textContent = reason;
    ovDesc.textContent = `在逃生圈撐了 ${elapsed.toFixed(1)} 秒（${score} 分），場上有 ${balls.length} 顆彈跳球！`;
    startBtn.textContent = '再逃一次！';
    overlay.style.display = 'flex';
  }

  function update(dt) {
    if (!running) return;
    elapsed += dt;
    ringR = Math.max(66, ringR - 5.2 * dt);

    player.x += (target.x - player.x) * Math.min(1, dt * 15);
    player.y += (target.y - player.y) * Math.min(1, dt * 15);
    // Keep player inside ring
    const pd = Math.hypot(player.x - cx, player.y - cy);
    if (pd + player.r > ringR) {
      endGame('哎呀！掉出甜甜圈擂台啦！');
      return;
    }

    // Add a new bouncing ball every 9 seconds up to 8
    const wantBalls = Math.min(8, 2 + Math.floor(elapsed / 9));
    if (balls.length < wantBalls) spawnBall();

    for (const b of balls) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const dx = b.x - cx, dy = b.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      if (d + b.r > ringR) {
        const nx = dx / d, ny = dy / d;
        b.x = cx + nx * (ringR - b.r);
        b.y = cy + ny * (ringR - b.r);
        const dot = b.vx * nx + b.vy * ny;
        if (dot > 0) {
          b.vx -= 2 * dot * nx;
          b.vy -= 2 * dot * ny;
        }
      }
      if (Math.hypot(player.x - b.x, player.y - b.y) < player.r + b.r - 3) {
        endGame('砰！被軟糖球撞飛了！');
        return;
      }
    }

    if (mintBubble && Math.hypot(player.x - mintBubble.x, player.y - mintBubble.y) < player.r + mintBubble.r + 3) {
      ringR = Math.min(maxRingR, ringR + 28);
      ctx.sound.win();
      ctx.scorePop?.('場地變大! ✨', { theme: 'mint', duration: 850 });
      spawnMint();
    }

    timeEl.textContent = elapsed.toFixed(1);
  }

  function render() {
    g.fillStyle = bgGrad || '#FCEEF5';
    g.fillRect(0, 0, W, H);

    // Outer frosted donut border
    g.beginPath();
    g.arc(cx, cy, ringR + 18, 0, Math.PI * 2);
    g.fillStyle = '#F7B7CF';
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = '#FFFFFF';
    g.stroke();

    // Playable inner circle
    g.beginPath();
    g.arc(cx, cy, ringR, 0, Math.PI * 2);
    g.fillStyle = '#FFFDF7';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#F28FB3';
    g.stroke();

    // Mint expansion bubble
    if (mintBubble) {
      g.beginPath();
      g.arc(mintBubble.x, mintBubble.y, mintBubble.r, 0, Math.PI * 2);
      g.fillStyle = '#5FD1AC';
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
      g.font = '14px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('🌿', mintBubble.x, mintBubble.y + 1);
    }

    // Bouncing gummy balls
    for (const b of balls) {
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      g.fillStyle = b.col;
      g.fill();
      g.lineWidth = 2.8;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
    }

    // Player pudding
    g.beginPath();
    g.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    g.fillStyle = '#FFD97D';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#FFFFFF';
    g.stroke();
    g.font = '18px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('🍮', player.x, player.y + 1);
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
    target.x = e.clientX - rect.left;
    target.y = e.clientY - rect.top;
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onMove);
  window.addEventListener('resize', resize);
  startBtn.addEventListener('click', start);
  container.querySelector('#re-exit').addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });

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
