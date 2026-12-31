// ============================================================================
// 切水果糖果秀 (Sweet Slice) — Cute Pastel Swipe-to-Slice Arcade!
// Swipe mouse or finger through flying desserts for combos, dodge bombs!
// ============================================================================

const SWEETS = ['🍓', '🍩', '🧁', '🍉', '🍑', '🍰', '🍮', '🍪'];

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="sw-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4E6;touch-action:none;user-select:none;">
      <canvas id="sw-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🔪 <span id="sw-score">0</span></span>
        <span style="opacity:0.35">·</span>
        <span>❤️ <span id="sw-lives">3</span></span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="sw-best">${best}</span></span>
      </div>
      <div id="sw-tip" style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🔪 直接劃開飛起來的甜點得分 · 小心避開 💣！
      </div>
      <div id="sw-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div style="font-size:52px;line-height:1;">🔪</div>
        <h3 id="sw-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">切水果糖果秀</h3>
        <p id="sw-ov-desc" style="margin:0;max-width:300px;font-size:14px;color:var(--ink-muted);">滑鼠或手指直接劃過飛上來的甜點切開得分！小心避開 💣 炸彈！</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="sw-start" type="button" class="btn btn-coral btn-lg">開始切切切！</button>
          <button id="sw-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#sw-wrap');
  const canvas = container.querySelector('#sw-canvas');
  const g = canvas.getContext('2d');
  const scoreEl = container.querySelector('#sw-score');
  const livesEl = container.querySelector('#sw-lives');
  const bestEl = container.querySelector('#sw-best');
  const overlay = container.querySelector('#sw-overlay');
  const ovTitle = container.querySelector('#sw-ov-title');
  const ovDesc = container.querySelector('#sw-ov-desc');
  const startBtn = container.querySelector('#sw-start');

  let W = 600, H = 700, dpr = 1;
  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let running = false, score = 0, lives = 3, spawnTimer = 0.4;
  let items = [], trail = [], particles = [], floatTexts = [];
  let slicing = false, lastPt = null;
  let rafId = null, lastTime = 0;

  function start() {
    ctx.sound.click();
    running = true;
    score = 0;
    lives = 3;
    spawnTimer = 0.35;
    items = [];
    trail = [];
    particles = [];
    floatTexts = [];
    scoreEl.textContent = 0;
    livesEl.textContent = 3;
    overlay.style.display = 'none';
    lastTime = performance.now();
  }

  function endGame(reason) {
    running = false;
    ctx.sound.gameOver();
    ovTitle.textContent = reason;
    ovDesc.textContent = `總共切出 ${score} 分！（歷史最高：${best} 分）`;
    startBtn.textContent = '再切一局！';
    overlay.style.display = 'flex';
  }

  function spawnWave() {
    const count = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const isBomb = Math.random() < 0.16 && score >= 5;
      const x = W * (0.18 + Math.random() * 0.64);
      const speedY = H * (0.98 + Math.random() * 0.25);
      items.push({
        x,
        y: H + 36,
        vx: (W / 2 - x) * (0.25 + Math.random() * 0.35),
        vy: -Math.sqrt(2 * 640 * Math.min(H * 0.72, speedY)),
        r: 28,
        emoji: isBomb ? '💣' : SWEETS[Math.floor(Math.random() * SWEETS.length)],
        isBomb,
        sliced: false,
        rot: Math.random() * Math.PI * 2,
        rotV: (Math.random() - 0.5) * 4
      });
    }
  }

  function burst(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 200;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 4, color, life: 0.5 });
    }
  }

  function checkSliceSegment(p1, p2) {
    for (const it of items) {
      if (it.sliced) continue;
      const abx = p2.x - p1.x, aby = p2.y - p1.y;
      const l2 = abx * abx + aby * aby;
      const t = l2 > 0 ? Math.max(0, Math.min(1, ((it.x - p1.x) * abx + (it.y - p1.y) * aby) / l2)) : 0;
      const cx = p1.x + abx * t, cy = p1.y + aby * t;
      if (Math.hypot(it.x - cx, it.y - cy) < it.r + 10) {
        it.sliced = true;
        if (it.isBomb) {
          burst(it.x, it.y, '#4A3728');
          endGame('💥 切到炸彈啦！');
          return;
        }
        score += 1;
        scoreEl.textContent = score;
        if (score > best) { best = score; ctx.setBest(best); bestEl.textContent = best; }
        ctx.sound.pop();
        burst(it.x, it.y, '#FF9EB8');
        floatTexts.push({ x: it.x, y: it.y, text: '+1', life: 0.55 });
      }
    }
  }

  function update(dt) {
    if (running) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnWave();
        spawnTimer = Math.max(0.7, 1.45 - score * 0.015);
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.vy += 640 * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.rot += it.rotV * dt;
        if (it.sliced || it.y > H + 70) {
          if (!it.sliced && !it.isBomb && it.vy > 0) {
            lives -= 1;
            livesEl.textContent = lives;
            ctx.sound.click();
            if (lives <= 0) { endGame('💔 漏掉太多甜點囉！'); return; }
          }
          items.splice(i, 1);
        }
      }
    }

    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.y -= 40 * dt; f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }
  }

  function render() {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFF6EB');
    bg.addColorStop(1, '#FFE8F0');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    for (const it of items) {
      g.save();
      g.translate(it.x, it.y);
      g.rotate(it.rot);
      g.font = '50px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(it.emoji, 0, 0);
      g.restore();
    }

    // Slice ribbon trail
    if (trail.length > 1) {
      g.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        g.strokeStyle = `rgba(255, 122, 89, ${Math.max(0, b.life / 0.22)})`;
        g.lineWidth = Math.max(2, (b.life / 0.22) * 10);
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
    }

    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.5);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    for (const f of floatTexts) {
      g.globalAlpha = Math.max(0, f.life / 0.55);
      g.fillStyle = '#FF7A59';
      g.font = '700 22px Fredoka, sans-serif';
      g.textAlign = 'center';
      g.fillText(f.text, f.x, f.y);
    }
    g.globalAlpha = 1;
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function onDown(e) {
    if (!running || e.target !== canvas) return;
    slicing = true;
    lastPt = getPt(e);
    trail.push({ ...lastPt, life: 0.22 });
  }
  function onMove(e) {
    if (!slicing || !running) return;
    const pt = getPt(e);
    if (lastPt) checkSliceSegment(lastPt, pt);
    lastPt = pt;
    trail.push({ ...pt, life: 0.22 });
  }
  function onUp() { slicing = false; lastPt = null; }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('resize', resize);
  startBtn.addEventListener('click', start);
  container.querySelector('#sw-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });

  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    window.removeEventListener('resize', resize);
  };
}
