// ============================================================================
// 一筆畫滑梯接球 (Draw Slide) — Draw a Cream Slide & Guide the Pudding!
// Pure mouse / touch line drawing + 2D rolling physics across 5 cute levels!
// ============================================================================

const LEVELS = [
  { start: [0.2, 0.2], cup: [0.8, 0.82], stars: [[0.45, 0.45], [0.62, 0.62]] },
  { start: [0.8, 0.18], cup: [0.2, 0.84], stars: [[0.6, 0.42], [0.38, 0.65]] },
  { start: [0.18, 0.22], cup: [0.82, 0.78], stars: [[0.5, 0.36], [0.5, 0.6], [0.72, 0.56]] },
  { start: [0.5, 0.16], cup: [0.5, 0.86], stars: [[0.3, 0.44], [0.7, 0.64]] },
  { start: [0.16, 0.18], cup: [0.84, 0.28], stars: [[0.35, 0.56], [0.62, 0.54], [0.78, 0.4]] }
];

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="ds-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#E8F8F5;touch-action:none;user-select:none;">
      <canvas id="ds-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🌈 關卡 <span id="ds-lvl">1/${LEVELS.length}</span></span>
        <span style="opacity:0.35">·</span>
        <span>⭐ <span id="ds-stars">0</span></span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="ds-best">${best}</span></span>
      </div>
      <div id="ds-tip" style="position:fixed;bottom:70px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12.5px;font-weight:700;color:var(--ink);white-space:nowrap;">
        ✏️ 在畫面上拖曳畫滑梯，再按「放下布丁！▶」
      </div>
      <div style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;display:flex;gap:8px;">
        <button id="ds-drop" type="button" class="btn btn-coral">放下布丁！▶</button>
        <button id="ds-clear" type="button" class="btn btn-cream">重畫線條</button>
      </div>
      <div id="ds-overlay" class="hidden" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div style="font-size:52px;line-height:1;">🌈</div>
        <h3 style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">滑梯大師通關！</h3>
        <p id="ds-ov-desc" style="margin:0;max-width:300px;font-size:14px;color:var(--ink-muted);"></p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="ds-again" type="button" class="btn btn-coral btn-lg">再挑戰一次！</button>
          <button id="ds-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#ds-wrap');
  const canvas = container.querySelector('#ds-canvas');
  const g = canvas.getContext('2d');
  const lvlEl = container.querySelector('#ds-lvl');
  const starsEl = container.querySelector('#ds-stars');
  const bestEl = container.querySelector('#ds-best');
  const dropBtn = container.querySelector('#ds-drop');
  const clearBtn = container.querySelector('#ds-clear');
  const overlay = container.querySelector('#ds-overlay');
  const ovDesc = container.querySelector('#ds-ov-desc');
  const againBtn = container.querySelector('#ds-again');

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

  let lvlIdx = 0, totalStars = 0;
  let lines = [], drawing = null;
  let ball = null, cup = null, stars = [];
  let state = 'draw'; // draw | run | win
  let particles = [];
  let rafId = null, lastTime = 0, nextTimer = null;

  function loadLevel(idx, keepLines = false) {
    lvlIdx = idx;
    const lv = LEVELS[lvlIdx];
    ball = { x: W * lv.start[0], y: H * lv.start[1], vx: 0, vy: 0, r: 18 };
    cup = { x: W * lv.cup[0], y: H * lv.cup[1], w: 68, h: 48 };
    stars = lv.stars.map(([sx, sy]) => ({ x: W * sx, y: H * sy, r: 13, taken: false }));
    if (!keepLines) lines = [];
    drawing = null;
    state = 'draw';
    lvlEl.textContent = `${lvlIdx + 1}/${LEVELS.length}`;
    starsEl.textContent = totalStars;
    overlay.classList.add('hidden');
  }

  function burst(x, y, color) {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 170;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3.5 + Math.random() * 4, color, life: 0.55 });
    }
  }

  function update(dt) {
    if (state === 'run') {
      const sub = 6;
      const sdt = dt / sub;
      for (let s = 0; s < sub; s++) {
        ball.vy += 760 * sdt;
        ball.x += ball.vx * sdt;
        ball.y += ball.vy * sdt;

        // Walls
        if (ball.x - ball.r < 8) { ball.x = 8 + ball.r; ball.vx = Math.abs(ball.vx) * 0.5; }
        if (ball.x + ball.r > W - 8) { ball.x = W - 8 - ball.r; ball.vx = -Math.abs(ball.vx) * 0.5; }

        // Collide with drawn cream lines
        for (const pts of lines) {
          for (let i = 1; i < pts.length; i++) {
            const x1 = pts[i - 1].x, y1 = pts[i - 1].y;
            const x2 = pts[i].x, y2 = pts[i].y;
            const abx = x2 - x1, aby = y2 - y1;
            const l2 = abx * abx + aby * aby;
            if (l2 < 1) continue;
            const t = Math.max(0, Math.min(1, ((ball.x - x1) * abx + (ball.y - y1) * aby) / l2));
            const cx = x1 + abx * t, cy = y1 + aby * t;
            const dx = ball.x - cx, dy = ball.y - cy;
            const d = Math.hypot(dx, dy);
            const minD = ball.r + 6;
            if (d < minD && d > 0.001) {
              const nx = dx / d, ny = dy / d;
              ball.x = cx + nx * minD;
              ball.y = cy + ny * minD;
              const dot = ball.vx * nx + ball.vy * ny;
              if (dot < 0) {
                ball.vx -= 1.25 * dot * nx;
                ball.vy -= 1.25 * dot * ny;
                ball.vx *= 0.992;
              }
            }
          }
        }

        // Stars
        for (const st of stars) {
          if (!st.taken && Math.hypot(ball.x - st.x, ball.y - st.y) < ball.r + st.r + 4) {
            st.taken = true;
            totalStars += 1;
            starsEl.textContent = totalStars;
            if (totalStars > best) { best = totalStars; ctx.setBest(best); bestEl.textContent = best; }
            ctx.sound.pop();
            burst(st.x, st.y, '#FFD166');
          }
        }

        // Cup catch
        if (Math.abs(ball.x - cup.x) < cup.w * 0.48 && Math.abs(ball.y - cup.y) < cup.h * 0.55) {
          state = 'win';
          ctx.sound.win();
          ctx.scorePop?.('進杯通關！', { theme: 'mint', duration: 900 });
          burst(cup.x, cup.y - 10, '#38C6A0');
          clearTimeout(nextTimer);
          nextTimer = setTimeout(() => {
            if (lvlIdx + 1 < LEVELS.length) {
              loadLevel(lvlIdx + 1);
            } else {
              ovDesc.textContent = `全部 5 關通關！共收集 ${totalStars} 顆星星！`;
              overlay.classList.remove('hidden');
            }
          }, 850);
          break;
        }
      }

      if (ball.y > H + 60) {
        ctx.sound.gameOver();
        loadLevel(lvlIdx, true); // Keep drawn line so player can tweak or redraw!
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function render() {
    g.fillStyle = '#E8F8F5';
    g.fillRect(0, 0, W, H);

    // Level 1 visual guide before player draws anything
    if (lvlIdx === 0 && lines.length === 0 && state === 'draw') {
      g.save();
      g.strokeStyle = 'rgba(74, 168, 107, 0.38)';
      g.lineWidth = 6;
      g.setLineDash([10, 10]);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(ball.x, ball.y + 30);
      g.quadraticCurveTo((ball.x + cup.x) / 2, (ball.y + cup.y) / 2 + 24, cup.x, cup.y - 24);
      g.stroke();
      g.restore();
    }

    // Draw cream slide lines
    g.strokeStyle = '#FF7A59';
    g.lineWidth = 12;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const pts of lines) {
      if (pts.length < 2) continue;
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.stroke();
    }

    // Cup
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#38C6A0';
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(cup.x - cup.w / 2, cup.y - cup.h / 2, cup.w, cup.h, [6, 6, 20, 20]);
    g.fill();
    g.stroke();
    g.fillStyle = '#1F7A61';
    g.font = '700 12px Noto Sans TC, sans-serif';
    g.textAlign = 'center';
    g.fillText('終點杯', cup.x, cup.y + 5);

    // Stars
    for (const st of stars) {
      if (st.taken) continue;
      g.font = '26px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('⭐', st.x, st.y);
    }

    // Pudding ball
    g.beginPath();
    g.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    g.fillStyle = '#FFD166';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#C9961A';
    g.stroke();
    g.fillStyle = '#4A3728';
    g.beginPath();
    g.arc(ball.x - 5, ball.y - 2, 2.3, 0, Math.PI * 2);
    g.arc(ball.x + 5, ball.y - 2, 2.3, 0, Math.PI * 2);
    g.fill();

    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.55);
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

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function onDown(e) {
    if (e.target !== canvas || state !== 'draw') return;
    drawing = [getPt(e)];
    lines.push(drawing);
  }
  function onMove(e) {
    if (!drawing || state !== 'draw') return;
    const pt = getPt(e);
    const last = drawing[drawing.length - 1];
    if (Math.hypot(pt.x - last.x, pt.y - last.y) > 8) drawing.push(pt);
  }
  function onUp() { drawing = null; }
  function onResize() { resize(); loadLevel(lvlIdx, false); }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('resize', onResize);

  dropBtn.addEventListener('click', () => {
    if (state === 'draw') { state = 'run'; ctx.sound.pop(); }
  });
  clearBtn.addEventListener('click', () => {
    ctx.sound.click();
    loadLevel(lvlIdx, false);
  });
  container.querySelector('#ds-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });
  againBtn.addEventListener('click', () => { ctx.clearExitHint?.();
    ctx.sound.click();
    totalStars = 0;
    loadLevel(0, false);
  });

  loadLevel(0, false);
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    clearTimeout(nextTimer);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    window.removeEventListener('resize', onResize);
  };
}
