// ============================================================================
// 糖果彈珠台 (Candy Pinball) — Cute Pastel Touchscreen Pinball!
// Hold/tap LEFT half for left flipper, RIGHT half for right flipper!
// ============================================================================

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="pb-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF0F5;touch-action:none;user-select:none;">
      <canvas id="pb-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🧲 <span id="pb-score">0</span></span>
        <span style="opacity:0.35">·</span>
        <span>珠 <span id="pb-balls">3</span></span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="pb-best">${best}</span></span>
      </div>
      <div id="pb-tip" style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        按住左半邊彈左檔板 · 按住右半邊彈右檔板！
      </div>
      <div id="pb-overlay" class="hidden" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div style="font-size:52px;line-height:1;">🧲</div>
        <h3 style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">糖果彈珠結束！</h3>
        <p id="pb-ov-desc" style="margin:0;max-width:300px;font-size:14px;color:var(--ink-muted);"></p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="pb-again" type="button" class="btn btn-coral btn-lg">再來一局！</button>
          <button id="pb-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#pb-wrap');
  const canvas = container.querySelector('#pb-canvas');
  const g = canvas.getContext('2d');
  const scoreEl = container.querySelector('#pb-score');
  const ballsEl = container.querySelector('#pb-balls');
  const bestEl = container.querySelector('#pb-best');
  const overlay = container.querySelector('#pb-overlay');
  const ovDesc = container.querySelector('#pb-ov-desc');
  const againBtn = container.querySelector('#pb-again');

  // Fixed logical board (360 x 560) centered & scaled cleanly on any screen
  const BW = 360, BH = 560;
  let W = 600, H = 700, dpr = 1, scale = 1, ox = 0, oy = 0;

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const availW = W - 20;
    const availH = H - 108;
    scale = Math.min(availW / BW, availH / BH, 1.35);
    ox = (W - BW * scale) / 2;
    oy = 62 + (availH - BH * scale) / 2;
  }
  resize();

  const bumpers = [
    { x: 180, y: 145, r: 28, color: '#FF9EB8', pts: 50, pulse: 0 },
    { x: 108, y: 225, r: 24, color: '#FFD166', pts: 30, pulse: 0 },
    { x: 252, y: 225, r: 24, color: '#38C6A0', pts: 30, pulse: 0 },
    { x: 180, y: 295, r: 21, color: '#72C8F0', pts: 40, pulse: 0 }
  ];

  // Flippers
  const leftF = { px: 96, py: 472, len: 70, angle: 0.48, target: 0.48, rest: 0.48, up: -0.52, active: false };
  const rightF = { px: 264, py: 472, len: 70, angle: Math.PI - 0.48, target: Math.PI - 0.48, rest: Math.PI - 0.48, up: Math.PI + 0.52, active: false };

  let ball = null, score = 0, ballsLeft = 3, gameOver = false, particles = [];
  let activePointers = new Map();
  let rafId = null, lastTime = 0;

  function launchBall() {
    ball = { x: 320, y: 490, vx: -95 - Math.random() * 65, vy: -880 - Math.random() * 90, r: 12 };
    ctx.sound.pop();
  }

  function addScore(pts) {
    score += pts;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      ctx.setBest(best);
      bestEl.textContent = best;
    }
  }

  function burst(x, y, color) {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 3.5, color, life: 0.45 });
    }
  }

  function reset() {
    score = 0;
    ballsLeft = 3;
    gameOver = false;
    scoreEl.textContent = 0;
    ballsEl.textContent = 3;
    overlay.classList.add('hidden');
    launchBall();
  }

  function collideSegment(x1, y1, x2, y2, thickness, bounceSpeed) {
    const abx = x2 - x1, aby = y2 - y1;
    const abLen2 = abx * abx + aby * aby;
    if (abLen2 < 1) return;
    const t = Math.max(0, Math.min(1, ((ball.x - x1) * abx + (ball.y - y1) * aby) / abLen2));
    const cx = x1 + abx * t;
    const cy = y1 + aby * t;
    const dx = ball.x - cx, dy = ball.y - cy;
    const d = Math.hypot(dx, dy);
    const minD = ball.r + thickness;
    if (d < minD && d > 0.001) {
      const nx = dx / d, ny = dy / d;
      ball.x = cx + nx * minD;
      ball.y = cy + ny * minD;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx = (ball.vx - 2 * dot * nx) * 0.78;
        ball.vy = (ball.vy - 2 * dot * ny) * 0.78;
      }
      if (bounceSpeed) {
        ball.vx += nx * bounceSpeed * 0.35;
        ball.vy = Math.min(ball.vy, -bounceSpeed);
        ctx.sound.pop();
      }
    }
  }

  function update(dt) {
    if (gameOver || !ball) return;

    const sub = 6;
    const sdt = dt / sub;
    for (let s = 0; s < sub; s++) {
      leftF.target = leftF.active ? leftF.up : leftF.rest;
      rightF.target = rightF.active ? rightF.up : rightF.rest;
      const prevL = leftF.angle, prevR = rightF.angle;
      leftF.angle += (leftF.target - leftF.angle) * Math.min(1, sdt * 24);
      rightF.angle += (rightF.target - rightF.angle) * Math.min(1, sdt * 24);
      const lKick = leftF.angle < prevL - 0.005 ? 620 : 0;
      const rKick = rightF.angle > prevR + 0.005 ? 620 : 0;

      ball.vy += 680 * sdt;
      ball.x += ball.vx * sdt;
      ball.y += ball.vy * sdt;

      // Clamp speed
      const sp = Math.hypot(ball.vx, ball.vy);
      if (sp > 980) { ball.vx = (ball.vx / sp) * 980; ball.vy = (ball.vy / sp) * 980; }

      // Outer rounded walls
      if (ball.x - ball.r < 18) { ball.x = 18 + ball.r; ball.vx = Math.abs(ball.vx) * 0.85; }
      if (ball.x + ball.r > BW - 18) { ball.x = BW - 18 - ball.r; ball.vx = -Math.abs(ball.vx) * 0.85; }
      if (ball.y - ball.r < 18) { ball.y = 18 + ball.r; ball.vy = Math.abs(ball.vy) * 0.85; }

      // Top slanted shoulders
      collideSegment(18, 95, 110, 18, 6, 0);
      collideSegment(BW - 18, 95, BW - 110, 18, 6, 0);

      // Slingshot bottom side guides funneling toward flippers
      collideSegment(18, 420, leftF.px, leftF.py, 7, 0);
      collideSegment(BW - 18, 420, rightF.px, rightF.py, 7, 0);

      // Flippers
      collideSegment(leftF.px, leftF.py, leftF.px + Math.cos(leftF.angle) * leftF.len, leftF.py + Math.sin(leftF.angle) * leftF.len, 8, lKick);
      collideSegment(rightF.px, rightF.py, rightF.px + Math.cos(rightF.angle) * rightF.len, rightF.py + Math.sin(rightF.angle) * rightF.len, 8, rKick);

      // Candy bumpers
      for (const b of bumpers) {
        b.pulse = Math.max(0, b.pulse - sdt * 4);
        const dx = ball.x - b.x, dy = ball.y - b.y;
        const d = Math.hypot(dx, dy);
        const minD = ball.r + b.r;
        if (d < minD && d > 0.001) {
          const nx = dx / d, ny = dy / d;
          ball.x = b.x + nx * minD;
          ball.y = b.y + ny * minD;
          ball.vx = nx * 460 + (Math.random() - 0.5) * 60;
          ball.vy = ny * 460;
          b.pulse = 1;
          addScore(b.pts);
          burst(b.x + nx * b.r, b.y + ny * b.r, b.color);
          ctx.sound.bigEat();
        }
      }
    }

    // Drain check
    if (ball.y > BH + 30) {
      ballsLeft -= 1;
      ballsEl.textContent = ballsLeft;
      if (ballsLeft <= 0) {
        gameOver = true;
        ctx.sound.gameOver();
        ovDesc.textContent = `總共彈出 ${score} 分！（歷史最高：${best} 分）`;
        overlay.classList.remove('hidden');
      } else {
        ctx.sound.click();
        launchBall();
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function render() {
    g.fillStyle = '#FFF0F5';
    g.fillRect(0, 0, W, H);

    g.save();
    g.translate(ox, oy);
    g.scale(scale, scale);

    // Cabinet board
    g.fillStyle = '#FFFDF9';
    g.strokeStyle = '#FF9EB8';
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(14, 14, BW - 28, BH - 28, 32);
    g.fill();
    g.stroke();

    // Shoulders & funnel guides
    g.strokeStyle = '#FFD166';
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(18, 95); g.lineTo(110, 18);
    g.moveTo(BW - 18, 95); g.lineTo(BW - 110, 18);
    g.moveTo(18, 420); g.lineTo(leftF.px, leftF.py);
    g.moveTo(BW - 18, 420); g.lineTo(rightF.px, rightF.py);
    g.stroke();

    // Bumpers
    for (const b of bumpers) {
      const r = b.r + b.pulse * 6;
      g.beginPath();
      g.arc(b.x, b.y, r, 0, Math.PI * 2);
      g.fillStyle = b.color;
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
      g.fillStyle = '#FFFFFF';
      g.font = '700 13px Fredoka, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`+${b.pts}`, b.x, b.y);
    }

    // Flippers
    for (const f of [leftF, rightF]) {
      g.strokeStyle = '#FF7A59';
      g.lineWidth = 16;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(f.px, f.py);
      g.lineTo(f.px + Math.cos(f.angle) * f.len, f.py + Math.sin(f.angle) * f.len);
      g.stroke();
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(f.px, f.py, 5, 0, Math.PI * 2);
      g.fill();
    }

    // Ball
    if (ball) {
      g.beginPath();
      g.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      g.fillStyle = '#FF7A59';
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.beginPath();
      g.arc(ball.x - 4, ball.y - 4, 3.5, 0, Math.PI * 2);
      g.fill();
    }

    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.45);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function syncFlippers() {
    let l = false, r = false;
    for (const side of activePointers.values()) {
      if (side === 'L') l = true;
      else r = true;
    }
    leftF.active = l;
    rightF.active = r;
  }

  function onDown(e) {
    if (e.target !== canvas || gameOver) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    activePointers.set(e.pointerId, x < W / 2 ? 'L' : 'R');
    syncFlippers();
  }
  function onUp(e) {
    activePointers.delete(e.pointerId);
    syncFlippers();
  }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('resize', resize);
  container.querySelector('#pb-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });
  againBtn.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); reset(); });

  reset();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    window.removeEventListener('resize', resize);
  };
}
