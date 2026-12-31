// ============================================================================
// 口袋 Q 版高爾夫 (Mini Golf) — Pull-Back Aim, Wall Ricochet & 5 Pastel Holes
// ============================================================================

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

// Normalized coordinates (0..1) inside the green course box so it scales cleanly on any phone/desktop!
const HOLES = [
  {
    name: '第 1 洞 · 暖陽草地',
    par: 2,
    start: { x: 0.5, y: 0.84 },
    cup: { x: 0.5, y: 0.16 },
    walls: [
      { x: 0.25, y: 0.48, w: 0.5, h: 0.04 }
    ]
  },
  {
    name: '第 2 洞 · 折返轉角',
    par: 3,
    start: { x: 0.22, y: 0.84 },
    cup: { x: 0.78, y: 0.16 },
    walls: [
      { x: 0.0, y: 0.56, w: 0.62, h: 0.045 },
      { x: 0.38, y: 0.30, w: 0.62, h: 0.045 }
    ]
  },
  {
    name: '第 3 洞 · 彈跳走廊',
    par: 3,
    start: { x: 0.5, y: 0.86 },
    cup: { x: 0.5, y: 0.14 },
    walls: [
      { x: 0.18, y: 0.62, w: 0.36, h: 0.04 },
      { x: 0.46, y: 0.36, w: 0.36, h: 0.04 }
    ]
  },
  {
    name: '第 4 洞 · 雙門挑戰',
    par: 3,
    start: { x: 0.2, y: 0.84 },
    cup: { x: 0.2, y: 0.16 },
    walls: [
      { x: 0.0, y: 0.48, w: 0.7, h: 0.05 },
      { x: 0.45, y: 0.24, w: 0.05, h: 0.26 }
    ]
  },
  {
    name: '第 5 洞 · 終極小迷宮',
    par: 4,
    start: { x: 0.82, y: 0.86 },
    cup: { x: 0.18, y: 0.15 },
    walls: [
      { x: 0.25, y: 0.68, w: 0.75, h: 0.04 },
      { x: 0.0, y: 0.46, w: 0.72, h: 0.04 },
      { x: 0.28, y: 0.26, w: 0.72, h: 0.04 }
    ]
  }
];

export function mount(container, ctx) {
  let bestTotal = ctx.getBest(null);

  container.innerHTML = `
    <div id="mg-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#DFF7E2;touch-action:none;user-select:none;">
      <canvas id="mg-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>⛳ <span id="mg-hole">1/5</span></span>
        <span style="opacity:0.35">·</span>
        <span>桿數 <span id="mg-strokes">0</span></span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="mg-best">${bestTotal ? bestTotal + '桿' : '--'}</span></span>
      </div>

      <div id="mg-banner" style="position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        向後拉動白球蓄力，放開推桿進洞！
      </div>

      <div id="mg-overlay" class="hidden" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div style="font-size:52px;line-height:1;">🏆</div>
        <h3 id="mg-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">5 洞全數通關！</h3>
        <p id="mg-ov-desc" style="margin:0;max-width:300px;font-size:14px;color:var(--ink-muted);"></p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="mg-again" type="button" class="btn btn-coral btn-lg">再挑戰 5 洞！</button>
          <button id="mg-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#mg-wrap');
  const canvas = container.querySelector('#mg-canvas');
  const g = canvas.getContext('2d');
  const holeEl = container.querySelector('#mg-hole');
  const strokesEl = container.querySelector('#mg-strokes');
  const bestEl = container.querySelector('#mg-best');
  const bannerEl = container.querySelector('#mg-banner');
  const overlay = container.querySelector('#mg-overlay');
  const ovDesc = container.querySelector('#mg-ov-desc');
  const againBtn = container.querySelector('#mg-again');

  let W = 600, H = 700, dpr = 1;
  let course = { x: 40, y: 70, w: 320, h: 480 };

  function computeCourse() {
    const padTop = 74;
    const padBot = 62;
    const availH = Math.max(260, H - padTop - padBot);
    const availW = Math.max(240, W - 28);
    const cw = Math.min(availW, availH * 0.72, 430);
    const ch = Math.min(availH, cw / 0.68);
    course = {
      x: (W - cw) / 2,
      y: padTop + (availH - ch) / 2,
      w: cw,
      h: ch
    };
  }

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeCourse();
  }
  resize();

  let holeIdx = 0, strokes = 0, totalStrokes = 0;
  let ball = { x: 0.5, y: 0.84, vx: 0, vy: 0, r: 12, sunk: false };
  let drag = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };
  let particles = [];
  let rafId = null, lastTime = 0, transitionTimer = null;

  function loadHole(idx) {
    holeIdx = idx;
    strokes = 0;
    const h = HOLES[holeIdx];
    ball = {
      x: course.x + h.start.x * course.w,
      y: course.y + h.start.y * course.h,
      vx: 0,
      vy: 0,
      r: 12,
      sunk: false
    };
    holeEl.textContent = `${holeIdx + 1}/${HOLES.length}`;
    strokesEl.textContent = totalStrokes;
    bannerEl.textContent = `${h.name} · 向後拉線蓄力推桿！`;
  }

  function burst(x, y) {
    const colors = ['#FFD166', '#FF7A59', '#38C6A0', '#5AB9EA'];
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 70 + Math.random() * 190;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 3.5 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 0.7
      });
    }
  }

  function resolveRectCollision(rx, ry, rw, rh) {
    const closestX = clamp(ball.x, rx, rx + rw);
    const closestY = clamp(ball.y, ry, ry + rh);
    const dx = ball.x - closestX;
    const dy = ball.y - closestY;
    const d2 = dx * dx + dy * dy;
    if (d2 < ball.r * ball.r && d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const nx = dx / d;
      const ny = dy / d;
      ball.x = closestX + nx * ball.r;
      ball.y = closestY + ny * ball.r;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx = (ball.vx - 2 * dot * nx) * 0.82;
        ball.vy = (ball.vy - 2 * dot * ny) * 0.82;
        ctx.sound.click();
      }
    }
  }

  function update(dt) {
    const h = HOLES[holeIdx];
    const cupX = course.x + h.cup.x * course.w;
    const cupY = course.y + h.cup.y * course.h;

    if (!ball.sunk) {
      // Sub-step physics for crisp wall bounces
      const steps = 3;
      const sdt = dt / steps;
      for (let s = 0; s < steps; s++) {
        ball.x += ball.vx * sdt;
        ball.y += ball.vy * sdt;

        // Outer course borders
        if (ball.x - ball.r < course.x) { ball.x = course.x + ball.r; ball.vx = Math.abs(ball.vx) * 0.82; ctx.sound.click(); }
        if (ball.x + ball.r > course.x + course.w) { ball.x = course.x + course.w - ball.r; ball.vx = -Math.abs(ball.vx) * 0.82; ctx.sound.click(); }
        if (ball.y - ball.r < course.y) { ball.y = course.y + ball.r; ball.vy = Math.abs(ball.vy) * 0.82; ctx.sound.click(); }
        if (ball.y + ball.r > course.y + course.h) { ball.y = course.y + course.h - ball.r; ball.vy = -Math.abs(ball.vy) * 0.82; ctx.sound.click(); }

        // Inner walls
        for (const w of h.walls) {
          resolveRectCollision(
            course.x + w.x * course.w,
            course.y + w.y * course.h,
            w.w * course.w,
            w.h * course.h
          );
        }
      }

      // Grass friction
      const dragFactor = Math.pow(0.22, dt);
      ball.vx *= dragFactor;
      ball.vy *= dragFactor;
      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed < 9) { ball.vx = 0; ball.vy = 0; }

      // Cup capture check
      const distCup = Math.hypot(ball.x - cupX, ball.y - cupY);
      if (distCup < 19 && speed < 360) {
        ball.sunk = true;
        ball.vx = 0;
        ball.vy = 0;
        ball.x = cupX;
        ball.y = cupY;
        ctx.sound.win();
        burst(cupX, cupY);
        bannerEl.textContent = strokes === 1 ? '🎉 一桿進洞 Hole in One!!' : `✨ 進洞！本洞用了 ${strokes} 桿`;
        ctx.scorePop?.(strokes === 1 ? '🎉 一桿進洞！' : `進洞！${strokes} 桿`, { theme: 'gold', duration: 1000 });

        clearTimeout(transitionTimer);
        transitionTimer = setTimeout(() => {
          if (holeIdx + 1 < HOLES.length) {
            loadHole(holeIdx + 1);
          } else {
            if (!bestTotal || totalStrokes < bestTotal) {
              bestTotal = totalStrokes;
              ctx.setBest(bestTotal);
              bestEl.textContent = `${bestTotal}桿`;
            }
            ovDesc.textContent = `你總共用了 ${totalStrokes} 桿完成全部 5 洞！（歷史最佳：${bestTotal} 桿）`;
            overlay.classList.remove('hidden');
          }
        }, 1100);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function render() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#E6F9E8';
    g.fillRect(0, 0, W, H);

    const h = HOLES[holeIdx];
    const cupX = course.x + h.cup.x * course.w;
    const cupY = course.y + h.cup.y * course.h;

    // Course outer wood rim
    g.fillStyle = '#EBC49F';
    g.beginPath();
    g.roundRect(course.x - 10, course.y - 10, course.w + 20, course.h + 20, 26);
    g.fill();
    g.strokeStyle = '#C99B6B';
    g.lineWidth = 3;
    g.stroke();

    // Pastel striped turf
    g.save();
    g.beginPath();
    g.roundRect(course.x, course.y, course.w, course.h, 18);
    g.clip();
    g.fillStyle = '#9CE0A8';
    g.fillRect(course.x, course.y, course.w, course.h);
    g.fillStyle = '#8FD69C';
    const stripeH = 36;
    for (let sy = course.y; sy < course.y + course.h; sy += stripeH * 2) {
      g.fillRect(course.x, sy, course.w, stripeH);
    }
    g.restore();

    // Inner walls (cute cream bumpers)
    for (const w of h.walls) {
      const rx = course.x + w.x * course.w;
      const ry = course.y + w.y * course.h;
      const rw = w.w * course.w;
      const rh = w.h * course.h;
      g.fillStyle = '#FFF5E1';
      g.strokeStyle = '#D4A574';
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect(rx, ry, rw, rh, 10);
      g.fill();
      g.stroke();
    }

    // Cup & cute red flag
    g.beginPath();
    g.arc(cupX, cupY, 17, 0, Math.PI * 2);
    g.fillStyle = '#4A3728';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#FFFFFF';
    g.stroke();

    // Flag pole
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cupX + 2, cupY);
    g.lineTo(cupX + 2, cupY - 40);
    g.stroke();
    g.fillStyle = '#FF7A59';
    g.beginPath();
    g.moveTo(cupX + 3, cupY - 40);
    g.lineTo(cupX + 26, cupY - 32);
    g.lineTo(cupX + 3, cupY - 24);
    g.closePath();
    g.fill();

    // Aim trajectory preview when dragging
    if (drag.active && !ball.sunk) {
      const dx = drag.sx - drag.cx;
      const dy = drag.sy - drag.cy;
      const len = Math.hypot(dx, dy);
      if (len > 10) {
        const pull = Math.min(len, 130);
        const nx = dx / len;
        const ny = dy / len;

        // Power dots forward
        for (let i = 1; i <= 6; i++) {
          const d = i * (pull * 0.25);
          g.beginPath();
          g.arc(ball.x + nx * d, ball.y + ny * d, Math.max(2.5, 6 - i * 0.6), 0, Math.PI * 2);
          g.fillStyle = `rgba(255, 255, 255, ${0.95 - i * 0.12})`;
          g.fill();
        }
        // Pull line backward
        g.strokeStyle = '#FF7A59';
        g.lineWidth = 3;
        g.setLineDash([5, 5]);
        g.beginPath();
        g.moveTo(ball.x, ball.y);
        g.lineTo(ball.x - nx * pull * 0.55, ball.y - ny * pull * 0.55);
        g.stroke();
        g.setLineDash([]);
      }
    }

    // Cute smiling Golf Ball
    if (!ball.sunk) {
      g.save();
      g.translate(ball.x, ball.y);
      g.beginPath();
      g.arc(0, 3, ball.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(74,55,40,0.16)';
      g.fill();

      g.beginPath();
      g.arc(0, 0, ball.r, 0, Math.PI * 2);
      g.fillStyle = '#FFFFFF';
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = '#CBD5E1';
      g.stroke();

      // Cute eyes & blush
      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(-4, -1, 1.8, 0, Math.PI * 2);
      g.arc(4, -1, 1.8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FF9AA2';
      g.beginPath();
      g.arc(-6.5, 2, 2, 0, Math.PI * 2);
      g.arc(6.5, 2, 2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // Particles
    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.7);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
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

  function canShoot() {
    return !ball.sunk && Math.hypot(ball.vx, ball.vy) < 12;
  }

  function onDown(e) {
    if (!canShoot()) return;
    const rect = canvas.getBoundingClientRect();
    drag.active = true;
    drag.sx = e.clientX - rect.left;
    drag.sy = e.clientY - rect.top;
    drag.cx = drag.sx;
    drag.cy = drag.sy;
  }
  function onMove(e) {
    if (!drag.active) return;
    const rect = canvas.getBoundingClientRect();
    drag.cx = e.clientX - rect.left;
    drag.cy = e.clientY - rect.top;
  }
  function onUp() {
    if (!drag.active) return;
    drag.active = false;
    const dx = drag.sx - drag.cx;
    const dy = drag.sy - drag.cy;
    const len = Math.hypot(dx, dy);
    if (len > 12) {
      const power = Math.min(len, 140) * 6.4;
      ball.vx = (dx / len) * power;
      ball.vy = (dy / len) * power;
      strokes += 1;
      totalStrokes += 1;
      strokesEl.textContent = totalStrokes;
      ctx.sound.pop();
    }
  }

  function onCancel() { drag.active = false; }
  function onResize() {
    const oldC = { ...course };
    resize();
    if (oldC.w > 0 && oldC.h > 0) {
      ball.x = course.x + ((ball.x - oldC.x) / oldC.w) * course.w;
      ball.y = course.y + ((ball.y - oldC.y) / oldC.h) * course.h;
    }
  }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  window.addEventListener('resize', onResize);
  container.querySelector('#mg-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });
  againBtn.addEventListener('click', () => { ctx.clearExitHint?.();
    ctx.sound.click();
    totalStrokes = 0;
    overlay.classList.add('hidden');
    loadHole(0);
  });

  loadHole(0);
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    clearTimeout(transitionTimer);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('resize', onResize);
  };
}
