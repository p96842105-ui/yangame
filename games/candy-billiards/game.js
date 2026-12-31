// ============================================================================
// 糖果撞球碰碰樂 (Candy Billiards) — Elastic 2D Pool Collisions & Pockets
// ============================================================================

const CANDY_COLORS = ['#FF9AA2', '#FFB7B2', '#FFD166', '#9EE6CF', '#72C8F0', '#C7CEEA'];

export function mount(container, ctx) {
  let bestShots = ctx.getBest(null);

  container.innerHTML = `
    <div id="cb-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#E5F6F3;touch-action:none;user-select:none;">
      <canvas id="cb-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🎱 剩 <span id="cb-left">6</span> 顆</span>
        <span style="opacity:0.35">·</span>
        <span>出桿 <span id="cb-shots">0</span></span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="cb-best">${bestShots ? bestShots + '桿' : '--'}</span></span>
      </div>

      <div id="cb-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        向後拉動白球撞擊糖果球，全數進袋就過關！
      </div>

      <div id="cb-overlay" class="hidden" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div style="font-size:52px;line-height:1;">🎉</div>
        <h3 style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">清台大成功！</h3>
        <p id="cb-ov-desc" style="margin:0;max-width:300px;font-size:14px;color:var(--ink-muted);"></p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="cb-again" type="button" class="btn btn-coral btn-lg">再來一局！</button>
          <button id="cb-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#cb-wrap');
  const canvas = container.querySelector('#cb-canvas');
  const g = canvas.getContext('2d');
  const leftEl = container.querySelector('#cb-left');
  const shotsEl = container.querySelector('#cb-shots');
  const bestEl = container.querySelector('#cb-best');
  const overlay = container.querySelector('#cb-overlay');
  const ovDesc = container.querySelector('#cb-ov-desc');
  const againBtn = container.querySelector('#cb-again');

  let W = 600, H = 700, dpr = 1;
  let table = { x: 40, y: 74, w: 320, h: 480 };
  let pockets = [];

  function computeTable() {
    const padTop = 74, padBot = 60;
    const availH = Math.max(280, H - padTop - padBot);
    const availW = Math.max(240, W - 28);
    const tw = Math.min(availW, availH * 0.64, 400);
    const th = Math.min(availH, tw / 0.62);
    table = { x: (W - tw) / 2, y: padTop + (availH - th) / 2, w: tw, h: th };
    pockets = [
      { x: table.x + 8, y: table.y + 8 },
      { x: table.x + table.w - 8, y: table.y + 8 },
      { x: table.x + 6, y: table.y + table.h / 2 },
      { x: table.x + table.w - 6, y: table.y + table.h / 2 },
      { x: table.x + 8, y: table.y + table.h - 8 },
      { x: table.x + table.w - 8, y: table.y + table.h - 8 }
    ];
  }

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeTable();
  }
  resize();

  let balls = [];
  let shots = 0;
  let drag = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };
  let particles = [];
  let rafId = null, lastTime = 0;

  function resetTable() {
    shots = 0;
    balls = [];
    const r = Math.max(12, Math.min(16, table.w * 0.044));
    // Cue ball
    balls.push({
      id: 0,
      isCue: true,
      x: table.x + table.w / 2,
      y: table.y + table.h * 0.78,
      vx: 0,
      vy: 0,
      r,
      color: '#FFFFFF',
      potted: false
    });
    // Triangle rack of 6 candy balls
    const cx = table.x + table.w / 2;
    const cy = table.y + table.h * 0.30;
    const gap = r * 2.12;
    const rows = [
      [0],
      [-0.5, 0.5],
      [-1, 0, 1]
    ];
    let idx = 0;
    rows.forEach((row, rIdx) => {
      row.forEach((col) => {
        balls.push({
          id: idx + 1,
          isCue: false,
          x: cx + col * gap,
          y: cy - rIdx * (gap * 0.88),
          vx: 0,
          vy: 0,
          r,
          color: CANDY_COLORS[idx % CANDY_COLORS.length],
          potted: false
        });
        idx++;
      });
    });
    shotsEl.textContent = 0;
    leftEl.textContent = 6;
    overlay.classList.add('hidden');
  }

  function burst(x, y, color) {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 4, color, life: 0.5 });
    }
  }

  function allStopped() {
    return balls.every((b) => b.potted || Math.hypot(b.vx, b.vy) < 8);
  }

  function update(dt) {
    const steps = 3;
    const sdt = dt / steps;

    for (let step = 0; step < steps; step++) {
      // Move & cushion bounce
      for (const b of balls) {
        if (b.potted) continue;
        b.x += b.vx * sdt;
        b.y += b.vy * sdt;

        if (b.x - b.r < table.x) { b.x = table.x + b.r; b.vx = Math.abs(b.vx) * 0.86; ctx.sound.click(); }
        if (b.x + b.r > table.x + table.w) { b.x = table.x + table.w - b.r; b.vx = -Math.abs(b.vx) * 0.86; ctx.sound.click(); }
        if (b.y - b.r < table.y) { b.y = table.y + b.r; b.vy = Math.abs(b.vy) * 0.86; ctx.sound.click(); }
        if (b.y + b.r > table.y + table.h) { b.y = table.y + table.h - b.r; b.vy = -Math.abs(b.vy) * 0.86; ctx.sound.click(); }
      }

      // Elastic 2D ball-ball collisions
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i], b = balls[j];
          if (a.potted || b.potted) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const minDist = a.r + b.r;
          if (d < minDist && d > 0.001) {
            const nx = dx / d;
            const ny = dy / d;
            const overlap = (minDist - d) * 0.52;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal < 0) {
              const imp = -(1 + 0.92) * velAlongNormal * 0.5;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
              ctx.sound.pop();
            }
          }
        }
      }

      // Pocket checks
      for (const b of balls) {
        if (b.potted) continue;
        for (const p of pockets) {
          if (Math.hypot(b.x - p.x, b.y - p.y) < 22) {
            if (b.isCue) {
              // Scratch: respawn cue ball cleanly
              b.x = table.x + table.w / 2;
              b.y = table.y + table.h * 0.78;
              b.vx = 0;
              b.vy = 0;
              ctx.sound.gameOver();
            } else {
              b.potted = true;
              b.vx = 0;
              b.vy = 0;
              ctx.sound.bigEat();
              burst(p.x, p.y, b.color);
              const remaining = balls.filter((x) => !x.isCue && !x.potted).length;
              leftEl.textContent = remaining;
              if (remaining === 0) {
                ctx.sound.win();
                ctx.scorePop?.(`清台！${shots} 桿`, { sub: '全數進袋大成功', theme: 'gold', duration: 1100 });
                if (!bestShots || shots < bestShots) {
                  bestShots = shots;
                  ctx.setBest(bestShots);
                  bestEl.textContent = `${bestShots}桿`;
                }
                ovDesc.textContent = `你只用了 ${shots} 桿就把全部糖果球打進袋啦！（歷史最佳：${bestShots} 桿）`;
                overlay.classList.remove('hidden');
              } else {
                ctx.scorePop?.('進袋！', { sub: `還剩 ${remaining} 顆`, theme: 'mint', duration: 750 });
              }
            }
            break;
          }
        }
      }
    }

    // Felt friction
    const f = Math.pow(0.28, dt);
    for (const b of balls) {
      if (b.potted) continue;
      b.vx *= f;
      b.vy *= f;
      if (Math.hypot(b.vx, b.vy) < 7) { b.vx = 0; b.vy = 0; }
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
    g.fillStyle = '#E5F6F3';
    g.fillRect(0, 0, W, H);

    // Warm wooden rim
    g.fillStyle = '#E8B88A';
    g.strokeStyle = '#C48D5A';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(table.x - 14, table.y - 14, table.w + 28, table.h + 28, 26);
    g.fill();
    g.stroke();

    // Soft mint-teal felt
    g.fillStyle = '#8CDFD0';
    g.beginPath();
    g.roundRect(table.x, table.y, table.w, table.h, 16);
    g.fill();

    // Pockets
    for (const p of pockets) {
      g.beginPath();
      g.arc(p.x, p.y, 18, 0, Math.PI * 2);
      g.fillStyle = '#4A3728';
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#F2DFC6';
      g.stroke();
    }

    const cue = balls[0];
    // Aim line
    if (drag.active && allStopped() && cue) {
      const dx = drag.sx - drag.cx;
      const dy = drag.sy - drag.cy;
      const len = Math.hypot(dx, dy);
      if (len > 10) {
        const pull = Math.min(len, 150);
        const nx = dx / len, ny = dy / len;
        g.strokeStyle = 'rgba(255,255,255,0.85)';
        g.lineWidth = 3;
        g.setLineDash([6, 6]);
        g.beginPath();
        g.moveTo(cue.x, cue.y);
        g.lineTo(cue.x + nx * pull * 1.4, cue.y + ny * pull * 1.4);
        g.stroke();
        g.setLineDash([]);

        // Cute wooden cue stick pulling back
        g.strokeStyle = '#C48D5A';
        g.lineWidth = 6;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cue.x - nx * (cue.r + 10 + pull * 0.35), cue.y - ny * (cue.r + 10 + pull * 0.35));
        g.lineTo(cue.x - nx * (cue.r + 80 + pull * 0.35), cue.y - ny * (cue.r + 80 + pull * 0.35));
        g.stroke();
      }
    }

    // Draw balls with cute tiny faces
    for (const b of balls) {
      if (b.potted) continue;
      g.save();
      g.translate(b.x, b.y);
      g.beginPath();
      g.arc(0, 3, b.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(74,55,40,0.14)';
      g.fill();

      g.beginPath();
      g.arc(0, 0, b.r, 0, Math.PI * 2);
      g.fillStyle = b.color;
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = b.isCue ? '#CBD5E1' : 'rgba(74,55,40,0.22)';
      g.stroke();

      // Gloss dot
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.beginPath();
      g.arc(-b.r * 0.3, -b.r * 0.3, b.r * 0.22, 0, Math.PI * 2);
      g.fill();

      // Cute eyes
      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(-4, 0, 1.7, 0, Math.PI * 2);
      g.arc(4, 0, 1.7, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.5);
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

  function onDown(e) {
    if (!allStopped()) return;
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
    const cue = balls[0];
    if (!cue) return;
    const dx = drag.sx - drag.cx;
    const dy = drag.sy - drag.cy;
    const len = Math.hypot(dx, dy);
    if (len > 12) {
      const power = Math.min(len, 155) * 6.8;
      cue.vx = (dx / len) * power;
      cue.vy = (dy / len) * power;
      shots += 1;
      shotsEl.textContent = shots;
      ctx.sound.pop();
    }
  }

  function onCancel() { drag.active = false; }
  function onResize() {
    const oldT = { ...table };
    resize();
    if (oldT.w > 0 && oldT.h > 0) {
      for (const b of balls) {
        if (b.potted) continue;
        b.x = table.x + ((b.x - oldT.x) / oldT.w) * table.w;
        b.y = table.y + ((b.y - oldT.y) / oldT.h) * table.h;
      }
    }
  }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  window.addEventListener('resize', onResize);
  container.querySelector('#cb-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });
  againBtn.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); resetTable(); });

  resetTable();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('resize', onResize);
  };
}
