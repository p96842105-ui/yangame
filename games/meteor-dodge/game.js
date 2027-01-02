// ============================================================================
// ☄️ 隕石閃閃躲 (Meteor Dodge) — Pure Mouse / Touch Dodge Survival!
// Move your star anywhere to dodge incoming candy meteors; close calls give bonus!
// ============================================================================

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="md-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#EDE8FF;touch-action:none;user-select:none;">
      <canvas id="md-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>⏱️ <b id="md-time">0.0</b> 秒</span>
        <span>·</span>
        <span>⭐ <b id="md-score">0</b></span>
        <span>·</span>
        <span>🏆 <b id="md-best">${ctx.getBest(0) || 0}</b></span>
      </div>
      <div id="md-tip" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);">
        移動小星星閃開糖果隕石！擦邊閃過加分超刺激！
      </div>
      <div id="md-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div id="md-ov-emoji" style="font-size:52px;line-height:1;">☄️</div>
        <h3 id="md-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">隕石閃閃躲</h3>
        <p id="md-ov-desc" style="margin:0;max-width:320px;font-size:14px;color:var(--ink-muted);">四面八方飛來糖果隕石！擦邊閃過還能賺「驚險 +10」，看誰能極限走位撐最久！</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="md-start" type="button" class="btn btn-coral btn-lg">開始閃躲！</button>
          <button id="md-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#md-wrap');
  const canvas = container.querySelector('#md-canvas');
  const g = canvas.getContext('2d');
  const timeEl = container.querySelector('#md-time');
  const scoreEl = container.querySelector('#md-score');
  const bestEl = container.querySelector('#md-best');
  const overlay = container.querySelector('#md-overlay');
  const ovEmoji = container.querySelector('#md-ov-emoji');
  const ovTitle = container.querySelector('#md-ov-title');
  const ovDesc = container.querySelector('#md-ov-desc');
  const startBtn = container.querySelector('#md-start');

  let W = 600, H = 600, dpr = 1;
  let bgGrad = null;
  let bgStars = [];

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgGrad = g.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#DCD6FF');
    bgGrad.addColorStop(0.55, '#EFEBFF');
    bgGrad.addColorStop(1, '#FCE7F3');
    bgStars = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 83) % W,
      y: (i * 127) % H,
      r: 1.8 + (i % 3) * 1.2
    }));
  }
  resize();

  const METEOR_COLS = ['#FF7A9C', '#FF8E72', '#B892F5', '#F28482'];
  let player = { x: W / 2, y: H / 2, r: 16 };
  let target = { x: W / 2, y: H / 2 };
  let meteors = [];
  let running = false;
  let elapsed = 0;
  let bonus = 0;
  let spawnTimer = 0;
  let rafId = null, lastTime = 0;

  function spawnMeteor() {
    const side = Math.floor(Math.random() * 4);
    const r = 14 + Math.random() * 14;
    let x = 0, y = 0;
    if (side === 0) { x = Math.random() * W; y = -r - 8; }
    else if (side === 1) { x = W + r + 8; y = Math.random() * H; }
    else if (side === 2) { x = Math.random() * W; y = H + r + 8; }
    else { x = -r - 8; y = Math.random() * H; }

    // Aim loosely near player so dodging feels thrilling!
    const aimX = player.x + (Math.random() - 0.5) * 180;
    const aimY = player.y + (Math.random() - 0.5) * 180;
    const ang = Math.atan2(aimY - y, aimX - x);
    const spd = 155 + Math.min(240, elapsed * 5.2) + Math.random() * 65;
    meteors.push({
      x, y, r,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      col: METEOR_COLS[Math.floor(Math.random() * METEOR_COLS.length)],
      grazed: false
    });
  }

  function reset() {
    player = { x: W / 2, y: H * 0.55, r: 15 };
    target = { x: W / 2, y: H * 0.55 };
    meteors = [];
    elapsed = 0;
    bonus = 0;
    spawnTimer = 0.25;
    timeEl.textContent = '0.0';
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

  function endGame() {
    running = false;
    ctx.sound.gameOver();
    const finalScore = Math.floor(elapsed * 10) + bonus;
    const prev = ctx.getBest(0) || 0;
    if (finalScore > prev) {
      ctx.setBest(finalScore);
      bestEl.textContent = String(finalScore);
    }
    ovEmoji.textContent = elapsed >= 25 ? '👑' : '💫';
    ovTitle.textContent = elapsed >= 25 ? '神級走位大師！' : '被糖果隕石撞到啦！';
    ovDesc.textContent = `存活了 ${elapsed.toFixed(1)} 秒，總分 ${finalScore} 分！`;
    startBtn.textContent = '再躲一次！';
    overlay.style.display = 'flex';
  }

  function update(dt) {
    if (!running) return;
    elapsed += dt;
    player.x += (target.x - player.x) * Math.min(1, dt * 16);
    player.y += (target.y - player.y) * Math.min(1, dt * 16);
    player.x = Math.max(player.r + 8, Math.min(W - player.r - 8, player.x));
    player.y = Math.max(player.r + 92, Math.min(H - player.r - 8, player.y));

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnMeteor();
      spawnTimer = Math.max(0.24, 0.78 - elapsed * 0.016);
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const d = Math.hypot(player.x - m.x, player.y - m.y);
      if (d < player.r + m.r - 4) {
        endGame();
        return;
      }
      if (!m.grazed && d < player.r + m.r + 24) {
        m.grazed = true;
        bonus += 10;
        ctx.sound.pop();
        ctx.scorePop?.('驚險 +10!', { theme: 'mint', duration: 650 });
      }
      if (m.x < -80 || m.x > W + 80 || m.y < -80 || m.y > H + 80) {
        meteors.splice(i, 1);
      }
    }

    timeEl.textContent = elapsed.toFixed(1);
    scoreEl.textContent = String(Math.floor(elapsed * 10) + bonus);
  }

  function render() {
    g.fillStyle = bgGrad || '#EDE8FF';
    g.fillRect(0, 0, W, H);

    // Background tiny stars
    g.fillStyle = 'rgba(255,255,255,0.75)';
    for (const s of bgStars) {
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.fill();
    }

    // Meteors
    for (const m of meteors) {
      g.beginPath();
      g.arc(m.x - m.vx * 0.05, m.y - m.vy * 0.05, m.r * 0.72, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.fill();

      g.beginPath();
      g.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      g.fillStyle = m.col;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#FFFFFF';
      g.stroke();

      // Cute sprinkle dot
      g.fillStyle = 'rgba(255,255,255,0.65)';
      g.beginPath();
      g.arc(m.x - m.r * 0.28, m.y - m.r * 0.28, m.r * 0.22, 0, Math.PI * 2);
      g.fill();
    }

    // Player golden star
    g.beginPath();
    g.arc(player.x, player.y, player.r + 5, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 214, 102, 0.36)';
    g.fill();
    g.beginPath();
    g.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    g.fillStyle = '#FFD166';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#FFFFFF';
    g.stroke();
    g.font = '18px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('⭐', player.x, player.y + 1);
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
  container.querySelector('#md-exit').addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });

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
