// ============================================================================
// 🐟 小魚躲大魚 (Ocean Dodge) — Pure Mouse / Touch Underwater Survival!
// Swim around grabbing golden pearls while dodging sharks & pufferfish!
// ============================================================================

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="od-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#CFF4F2;touch-action:none;user-select:none;">
      <canvas id="od-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🫧 <b id="od-score">0</b></span>
        <span>·</span>
        <span>⏱️ <b id="od-time">0.0</b> 秒</span>
        <span>·</span>
        <span>🏆 <b id="od-best">${ctx.getBest(0) || 0}</b></span>
      </div>
      <div id="od-tip" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);">
        移動小丑魚搶吃珍珠！閃開大鯊魚跟膨脹河豚！
      </div>
      <div id="od-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div id="od-ov-emoji" style="font-size:52px;line-height:1;">🐟</div>
        <h3 id="od-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">小魚躲大魚</h3>
        <p id="od-ov-desc" style="margin:0;max-width:320px;font-size:14px;color:var(--ink-muted);">游來游去吃珍珠拿高分！越後面海流越快、鯊魚越多，看誰能當海底存活王！</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="od-start" type="button" class="btn btn-coral btn-lg">潛水出發！</button>
          <button id="od-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#od-wrap');
  const canvas = container.querySelector('#od-canvas');
  const g = canvas.getContext('2d');
  const scoreEl = container.querySelector('#od-score');
  const timeEl = container.querySelector('#od-time');
  const bestEl = container.querySelector('#od-best');
  const overlay = container.querySelector('#od-overlay');
  const ovEmoji = container.querySelector('#od-ov-emoji');
  const ovTitle = container.querySelector('#od-ov-title');
  const ovDesc = container.querySelector('#od-ov-desc');
  const startBtn = container.querySelector('#od-start');

  let W = 600, H = 600, dpr = 1;
  let bgGrad = null;
  let bubbles = [];

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgGrad = g.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#BCEFF2');
    bgGrad.addColorStop(0.7, '#99E1E5');
    bgGrad.addColorStop(1, '#F5E1BE');
    bubbles = Array.from({ length: 18 }, (_, i) => ({ x: (i * 91) % W, y: (i * 77) % H, r: 4 + (i % 4) * 2.2, spd: 20 + (i % 3) * 14 }));
  }
  resize();

  let player = { x: W * 0.3, y: H * 0.55, r: 16 };
  let target = { x: W * 0.3, y: H * 0.55 };
  let enemies = [];
  let pearls = [];
  let running = false;
  let elapsed = 0;
  let score = 0;
  let spawnTimer = 0;
  let rafId = null, lastTime = 0;

  function spawnPearl() {
    pearls.push({
      x: W + 24,
      y: 112 + Math.random() * Math.max(120, H - 154),
      r: 12,
      spd: 120 + Math.random() * 50,
      gold: Math.random() < 0.28
    });
  }

  function spawnEnemy() {
    const isShark = Math.random() < 0.55;
    const fromRight = Math.random() < 0.72;
    const r = isShark ? (22 + Math.random() * 14) : (18 + Math.random() * 10);
    const spd = (isShark ? 145 : 95) + Math.min(200, elapsed * 4.5) + Math.random() * 50;
    enemies.push({
      x: fromRight ? W + r + 14 : -r - 14,
      y: 112 + Math.random() * Math.max(120, H - 154),
      vx: fromRight ? -spd : spd,
      r,
      emoji: isShark ? '🦈' : '🐡'
    });
  }

  function reset() {
    player = { x: W * 0.35, y: H * 0.55, r: 16 };
    target = { x: W * 0.35, y: H * 0.55 };
    enemies = [];
    pearls = [];
    for (let i = 0; i < 3; i++) spawnPearl();
    elapsed = 0;
    score = 0;
    spawnTimer = 0.4;
    scoreEl.textContent = '0';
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

  function endGame() {
    running = false;
    ctx.sound.gameOver();
    const prev = ctx.getBest(0) || 0;
    if (score > prev) {
      ctx.setBest(score);
      bestEl.textContent = String(score);
    }
    ovEmoji.textContent = score >= 150 ? '👑' : '🦈';
    ovTitle.textContent = '差一點就游過去啦！';
    ovDesc.textContent = `在海底撐了 ${elapsed.toFixed(1)} 秒，總分 ${score} 分！`;
    startBtn.textContent = '再潛一次！';
    overlay.style.display = 'flex';
  }

  function update(dt) {
    for (const b of bubbles) {
      b.y -= b.spd * dt;
      if (b.y < -12) b.y = H + 12;
    }
    if (!running) return;
    elapsed += dt;
    player.x += (target.x - player.x) * Math.min(1, dt * 14);
    player.y += (target.y - player.y) * Math.min(1, dt * 14);
    player.x = Math.max(player.r + 8, Math.min(W - player.r - 8, player.x));
    player.y = Math.max(player.r + 92, Math.min(H - player.r - 8, player.y));

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnEnemy();
      if (Math.random() < 0.65) spawnPearl();
      spawnTimer = Math.max(0.32, 0.92 - elapsed * 0.015);
    }

    for (let i = pearls.length - 1; i >= 0; i--) {
      const p = pearls[i];
      p.x -= p.spd * dt;
      if (Math.hypot(player.x - p.x, player.y - p.y) < player.r + p.r + 4) {
        score += p.gold ? 25 : 10;
        scoreEl.textContent = String(score);
        if (p.gold) { ctx.sound.win(); ctx.scorePop?.('黃金珍珠 +25!', { theme: 'gold', duration: 800 }); }
        else ctx.sound.pop();
        pearls.splice(i, 1);
      } else if (p.x < -40) pearls.splice(i, 1);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const en = enemies[i];
      en.x += en.vx * dt;
      if (Math.hypot(player.x - en.x, player.y - en.y) < player.r + en.r - 6) {
        endGame();
        return;
      }
      if (en.x < -80 || en.x > W + 80) enemies.splice(i, 1);
    }

    timeEl.textContent = elapsed.toFixed(1);
  }

  function render() {
    g.fillStyle = bgGrad || '#CFF4F2';
    g.fillRect(0, 0, W, H);

    // Rising bubbles
    g.fillStyle = 'rgba(255,255,255,0.42)';
    for (const b of bubbles) {
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      g.fill();
    }

    // Pearls
    for (const p of pearls) {
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fillStyle = p.gold ? '#FFD166' : '#FFFFFF';
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = p.gold ? '#E09F00' : '#7BCED6';
      g.stroke();
    }

    // Enemies
    for (const en of enemies) {
      g.save();
      g.translate(en.x, en.y);
      if (en.vx > 0) g.scale(-1, 1);
      g.font = `${Math.round(en.r * 1.9)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(en.emoji, 0, 2);
      g.restore();
    }

    // Player fish
    g.beginPath();
    g.arc(player.x, player.y, player.r + 3, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fill();
    g.font = '32px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('🐠', player.x, player.y + 1);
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
  container.querySelector('#od-exit').addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });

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
