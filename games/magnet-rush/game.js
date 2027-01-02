// ============================================================================
// 🧲 磁力吸糖王 (Magnet Rush) — Pure Mouse / Touch Collect & Evade Chasers!
// Move your magnet to pull candies & coins while escaping speeding chaser balls!
// ============================================================================

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="mr-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4F7;touch-action:none;user-select:none;">
      <canvas id="mr-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🍬 <b id="mr-score">0</b></span>
        <span>·</span>
        <span>👾 追兵 <b id="mr-chasers">1</b></span>
        <span>·</span>
        <span>🏆 <b id="mr-best">${ctx.getBest(0) || 0}</b></span>
      </div>
      <div id="mr-tip" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);">
        移動小磁鐵吸糖果！吃超級磁鐵吸全場，別被紫色小怪追到！
      </div>
      <div id="mr-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div id="mr-ov-emoji" style="font-size:52px;line-height:1;">🧲</div>
        <h3 id="mr-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">磁力吸糖王</h3>
        <p id="mr-ov-desc" style="margin:0;max-width:320px;font-size:14px;color:var(--ink-muted);">靠近糖果就能吸進來！追兵會越來越多、越來越快，吃到「⚡ 超級磁鐵」能瞬間吸光全場！</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="mr-start" type="button" class="btn btn-coral btn-lg">開始吸糖！</button>
          <button id="mr-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#mr-wrap');
  const canvas = container.querySelector('#mr-canvas');
  const g = canvas.getContext('2d');
  const scoreEl = container.querySelector('#mr-score');
  const chaserEl = container.querySelector('#mr-chasers');
  const bestEl = container.querySelector('#mr-best');
  const overlay = container.querySelector('#mr-overlay');
  const ovEmoji = container.querySelector('#mr-ov-emoji');
  const ovTitle = container.querySelector('#mr-ov-title');
  const ovDesc = container.querySelector('#mr-ov-desc');
  const startBtn = container.querySelector('#mr-start');

  let W = 600, H = 600, dpr = 1;
  let bgGrad = null;

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgGrad = g.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#FFF1EC');
    bgGrad.addColorStop(1, '#E8FBF3');
  }
  resize();

  let player = { x: W / 2, y: H / 2, r: 17 };
  let target = { x: W / 2, y: H / 2 };
  let items = [];
  let chasers = [];
  let running = false;
  let score = 0;
  let boostTimer = 0;
  let elapsed = 0;
  let rafId = null, lastTime = 0;

  function spawnItem(superMag = false) {
    items.push({
      x: 34 + Math.random() * Math.max(100, W - 68),
      y: 112 + Math.random() * Math.max(100, H - 146),
      r: superMag ? 15 : 10,
      superMag,
      col: superMag ? '#38C6A0' : (Math.random() < 0.35 ? '#FFD166' : '#FF8FAB')
    });
  }

  function spawnChaser() {
    const corner = Math.floor(Math.random() * 4);
    const x = corner % 2 === 0 ? 28 : W - 28;
    const y = corner < 2 ? 108 : H - 28;
    chasers.push({ x, y, r: 16, spd: 86 + Math.random() * 34 });
    chaserEl.textContent = String(chasers.length);
  }

  function reset() {
    player = { x: W / 2, y: H * 0.55, r: 17 };
    target = { x: W / 2, y: H * 0.55 };
    items = [];
    for (let i = 0; i < 12; i++) spawnItem(false);
    chasers = [];
    spawnChaser();
    score = 0;
    boostTimer = 0;
    elapsed = 0;
    scoreEl.textContent = '0';
    chaserEl.textContent = '1';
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
    ovEmoji.textContent = score >= 250 ? '👑' : '👾';
    ovTitle.textContent = '被調皮小怪抓到啦！';
    ovDesc.textContent = `總共吸到 ${score} 分，撐了 ${elapsed.toFixed(1)} 秒（${chasers.length} 隻追兵）！`;
    startBtn.textContent = '再吸一次！';
    overlay.style.display = 'flex';
  }

  function update(dt) {
    if (!running) return;
    elapsed += dt;
    if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);

    player.x += (target.x - player.x) * Math.min(1, dt * 15);
    player.y += (target.y - player.y) * Math.min(1, dt * 15);
    player.x = Math.max(player.r + 8, Math.min(W - player.r - 8, player.x));
    player.y = Math.max(player.r + 92, Math.min(H - player.r - 8, player.y));

    const pullRange = boostTimer > 0 ? 480 : 120;
    const pullForce = boostTimer > 0 ? 640 : 280;

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      const dx = player.x - it.x, dy = player.y - it.y;
      const d = Math.hypot(dx, dy);
      if (d < pullRange && d > 1) {
        it.x += (dx / d) * pullForce * dt;
        it.y += (dy / d) * pullForce * dt;
      }
      if (d < player.r + it.r + 4) {
        if (it.superMag) {
          boostTimer = 4.2;
          score += 30;
          ctx.sound.win();
          ctx.scorePop?.('超級磁鐵! ⚡', { theme: 'mint', duration: 1000 });
        } else {
          score += 10;
          ctx.sound.pop();
        }
        scoreEl.textContent = String(score);
        items.splice(i, 1);
        spawnItem(Math.random() < 0.08);
      }
    }

    // Add a new chaser every 11s up to 7
    const targetChasers = Math.min(7, 1 + Math.floor(elapsed / 11));
    if (chasers.length < targetChasers) spawnChaser();

    for (const c of chasers) {
      const dx = player.x - c.x, dy = player.y - c.y;
      const d = Math.hypot(dx, dy) || 1;
      const spd = c.spd + Math.min(85, elapsed * 1.9);
      c.x += (dx / d) * spd * dt;
      c.y += (dy / d) * spd * dt;
      if (d < player.r + c.r - 4) {
        endGame();
        return;
      }
    }
  }

  function render() {
    g.fillStyle = bgGrad || '#FFF4F7';
    g.fillRect(0, 0, W, H);

    // Pull aura ring
    g.beginPath();
    g.arc(player.x, player.y, boostTimer > 0 ? 110 : 76, 0, Math.PI * 2);
    g.fillStyle = boostTimer > 0 ? 'rgba(56, 198, 160, 0.16)' : 'rgba(255, 122, 89, 0.09)';
    g.fill();
    g.strokeStyle = boostTimer > 0 ? 'rgba(56, 198, 160, 0.45)' : 'rgba(255, 122, 89, 0.25)';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.stroke();
    g.setLineDash([]);

    // Items
    for (const it of items) {
      g.beginPath();
      g.arc(it.x, it.y, it.r, 0, Math.PI * 2);
      g.fillStyle = it.col;
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
      if (it.superMag) {
        g.font = '15px sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('⚡', it.x, it.y + 1);
      }
    }

    // Chasers
    for (const c of chasers) {
      g.beginPath();
      g.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      g.fillStyle = '#5E4378';
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
      g.font = '17px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('👾', c.x, c.y + 1);
    }

    // Player Magnet
    g.beginPath();
    g.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    g.fillStyle = boostTimer > 0 ? '#38C6A0' : '#FF7A59';
    g.fill();
    g.lineWidth = 3.5;
    g.strokeStyle = '#FFFFFF';
    g.stroke();
    g.font = '19px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('🧲', player.x, player.y + 1);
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
  container.querySelector('#mr-exit').addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });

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
