// ============================================================================
// 泡泡龍射擊 (Bubble Pop) — Cute Pastel Aim & Shoot Match-3 Bubbles!
// Move/drag to aim, click/release to shoot! 3+ matching bubbles pop!
// ============================================================================

const COLORS = ['#FF7A59', '#FFD166', '#38C6A0', '#5AB9EA', '#FF8FAB'];

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="bb-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#E9F5FF;touch-action:none;user-select:none;">
      <canvas id="bb-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🫧 <span id="bb-score">0</span></span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="bb-best">${best}</span></span>
      </div>
      <div id="bb-tip" style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        👆 拖曳瞄準、放開發射，3 顆同色就消除！
      </div>
      <div id="bb-overlay" class="hidden" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div style="font-size:52px;line-height:1;">🫧</div>
        <h3 id="bb-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">泡泡龍結束！</h3>
        <p id="bb-ov-desc" style="margin:0;max-width:300px;font-size:14px;color:var(--ink-muted);"></p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="bb-again" type="button" class="btn btn-coral btn-lg">再來一局！</button>
          <button id="bb-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#bb-wrap');
  const canvas = container.querySelector('#bb-canvas');
  const g = canvas.getContext('2d');
  const scoreEl = container.querySelector('#bb-score');
  const bestEl = container.querySelector('#bb-best');
  const overlay = container.querySelector('#bb-overlay');
  const ovTitle = container.querySelector('#bb-ov-title');
  const ovDesc = container.querySelector('#bb-ov-desc');
  const againBtn = container.querySelector('#bb-again');

  const COLS = 8, ROWS = 11, R = 21, ROW_H = R * 1.76;
  const BW = COLS * R * 2 + 12, BH = 520;
  let W = 600, H = 700, dpr = 1, scale = 1, ox = 0, oy = 0;

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min((W - 20) / BW, (H - 96) / BH, 1.35);
    ox = (W - BW * scale) / 2;
    oy = 62 + ((H - 96) - BH * scale) / 2;
  }
  resize();

  const shooter = { x: BW / 2, y: BH - 36 };
  let grid = [];
  let aimAngle = -Math.PI / 2;
  let currentColor = 0, nextColor = 1, shot = null;
  let score = 0, gameOver = false, particles = [];
  let rafId = null, lastTime = 0;

  function cellPos(r, c) {
    const xOff = (r % 2 === 1) ? R : 0;
    return { x: 6 + R + c * R * 2 + xOff, y: 20 + R + r * ROW_H };
  }

  function colsInRow(r) { return (r % 2 === 1) ? COLS - 1 : COLS; }

  function pickColor() { return Math.floor(Math.random() * COLORS.length); }

  function reset() {
    grid = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: colsInRow(r) }, () => (r < 4 ? pickColor() : -1))
    );
    currentColor = pickColor();
    nextColor = pickColor();
    shot = null;
    score = 0;
    gameOver = false;
    scoreEl.textContent = 0;
    overlay.classList.add('hidden');
  }

  function addScore(pts) {
    score += pts;
    scoreEl.textContent = score;
    if (score > best) { best = score; ctx.setBest(best); bestEl.textContent = best; }
  }

  function burst(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 120;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3.5 + Math.random() * 3, color, life: 0.4 });
    }
  }

  function neighbors(r, c) {
    const odd = r % 2 === 1;
    const dirs = odd
      ? [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]]
      : [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]];
    return dirs.map(([dr, dc]) => [r + dr, c + dc]).filter(([nr, nc]) => nr >= 0 && nr < ROWS && nc >= 0 && nc < colsInRow(nr));
  }

  function snapAndMatch(sx, sy, color) {
    let bestR = 0, bestC = 0, bestD = Infinity;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < colsInRow(r); c++) {
        if (grid[r][c] !== -1) continue;
        const p = cellPos(r, c);
        const d = Math.hypot(sx - p.x, sy - p.y);
        if (d < bestD) { bestD = d; bestR = r; bestC = c; }
      }
    }
    grid[bestR][bestC] = color;

    // BFS match-3+
    const q = [[bestR, bestC]], seen = new Set([`${bestR},${bestC}`]), match = [[bestR, bestC]];
    while (q.length) {
      const [cr, cc] = q.shift();
      for (const [nr, nc] of neighbors(cr, cc)) {
        const k = `${nr},${nc}`;
        if (!seen.has(k) && grid[nr][nc] === color) {
          seen.add(k);
          q.push([nr, nc]);
          match.push([nr, nc]);
        }
      }
    }

    if (match.length >= 3) {
      for (const [mr, mc] of match) {
        const p = cellPos(mr, mc);
        burst(p.x, p.y, COLORS[color]);
        grid[mr][mc] = -1;
      }
      // Drop floating islands disconnected from top row!
      const attached = new Set();
      const aq = [];
      for (let c = 0; c < colsInRow(0); c++) {
        if (grid[0][c] !== -1) { attached.add(`0,${c}`); aq.push([0, c]); }
      }
      while (aq.length) {
        const [ar, ac] = aq.shift();
        for (const [nr, nc] of neighbors(ar, ac)) {
          const k = `${nr},${nc}`;
          if (!attached.has(k) && grid[nr][nc] !== -1) {
            attached.add(k);
            aq.push([nr, nc]);
          }
        }
      }
      let dropped = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < colsInRow(r); c++) {
          if (grid[r][c] !== -1 && !attached.has(`${r},${c}`)) {
            const p = cellPos(r, c);
            burst(p.x, p.y, COLORS[grid[r][c]]);
            grid[r][c] = -1;
            dropped++;
          }
        }
      }
      const gained = match.length * 10 + dropped * 15;
      addScore(gained);
      ctx.scorePop?.(`+${gained}！`, { sub: dropped ? `連掉 ${dropped} 顆！` : '', theme: dropped ? 'gold' : 'mint', duration: 750 });
      ctx.sound.bigEat();
    } else {
      ctx.sound.click();
    }

    // Check clear or overflow
    let remaining = 0, overflow = false;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < colsInRow(r); c++) {
        if (grid[r][c] !== -1) {
          remaining++;
          if (r >= ROWS - 2) overflow = true;
        }
      }
    }
    if (remaining === 0) {
      gameOver = true;
      ctx.sound.win();
      ovTitle.textContent = '🎉 全部清空啦！';
      ovDesc.textContent = `太強了！共獲得 ${score} 分！`;
      overlay.classList.remove('hidden');
    } else if (overflow) {
      gameOver = true;
      ctx.sound.gameOver();
      ovTitle.textContent = '泡泡滿下來囉！';
      ovDesc.textContent = `這次得分 ${score} 分！（歷史最高：${best} 分）`;
      overlay.classList.remove('hidden');
    }
  }

  function update(dt) {
    if (shot && !gameOver) {
      const sub = 4;
      const sdt = dt / sub;
      for (let s = 0; s < sub; s++) {
        shot.x += shot.vx * sdt;
        shot.y += shot.vy * sdt;
        if (shot.x - R < 6) { shot.x = 6 + R; shot.vx = Math.abs(shot.vx); }
        if (shot.x + R > BW - 6) { shot.x = BW - 6 - R; shot.vx = -Math.abs(shot.vx); }

        let hit = shot.y - R <= 20;
        if (!hit) {
          for (let r = 0; r < ROWS && !hit; r++) {
            for (let c = 0; c < colsInRow(r); c++) {
              if (grid[r][c] === -1) continue;
              const p = cellPos(r, c);
              if (Math.hypot(shot.x - p.x, shot.y - p.y) < R * 1.9) { hit = true; break; }
            }
          }
        }
        if (hit) {
          const sx = shot.x, sy = shot.y, col = shot.color;
          shot = null;
          snapAndMatch(sx, sy, col);
          break;
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function render() {
    g.fillStyle = '#E9F5FF';
    g.fillRect(0, 0, W, H);

    g.save();
    g.translate(ox, oy);
    g.scale(scale, scale);

    // Frame
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#9ED8F6';
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(0, 0, BW, BH, 26);
    g.fill();
    g.stroke();

    // Danger line
    const dlY = cellPos(ROWS - 2, 0).y - R;
    g.strokeStyle = 'rgba(255, 122, 89, 0.35)';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath(); g.moveTo(10, dlY); g.lineTo(BW - 10, dlY); g.stroke();
    g.setLineDash([]);

    // Grid bubbles
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < colsInRow(r); c++) {
        const col = grid[r][c];
        if (col === -1) continue;
        const p = cellPos(r, c);
        drawBubble(p.x, p.y, COLORS[col]);
      }
    }

    // Aim dotted line
    if (!shot && !gameOver) {
      g.fillStyle = COLORS[currentColor];
      for (let i = 1; i <= 8; i++) {
        g.globalAlpha = 0.75 - i * 0.08;
        g.beginPath();
        g.arc(shooter.x + Math.cos(aimAngle) * i * 24, shooter.y + Math.sin(aimAngle) * i * 24, 4, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      drawBubble(shooter.x, shooter.y, COLORS[currentColor]);
      drawBubble(shooter.x - 46, shooter.y + 8, COLORS[nextColor], 13);
      g.fillStyle = '#647D63';
      g.font = '700 11px Noto Sans TC, sans-serif';
      g.textAlign = 'center';
      g.fillText('下顆', shooter.x - 46, shooter.y + 32);
    }

    if (shot) drawBubble(shot.x, shot.y, COLORS[shot.color]);

    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.4);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
  }

  function drawBubble(x, y, color, rad = R - 1.5) {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.beginPath();
    g.arc(x - rad * 0.3, y - rad * 0.3, rad * 0.25, 0, Math.PI * 2);
    g.fill();
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function updateAim(e) {
    const r = canvas.getBoundingClientRect();
    const lx = (e.clientX - r.left - ox) / scale;
    const ly = (e.clientY - r.top - oy) / scale;
    const a = Math.atan2(ly - shooter.y, lx - shooter.x);
    aimAngle = Math.max(-Math.PI + 0.18, Math.min(-0.18, a));
  }

  function shoot() {
    if (shot || gameOver) return;
    shot = {
      x: shooter.x,
      y: shooter.y,
      vx: Math.cos(aimAngle) * 680,
      vy: Math.sin(aimAngle) * 680,
      color: currentColor
    };
    currentColor = nextColor;
    nextColor = pickColor();
    ctx.sound.pop();
  }

  canvas.addEventListener('pointermove', updateAim);
  canvas.addEventListener('pointerdown', (e) => { updateAim(e); });
  canvas.addEventListener('pointerup', (e) => { updateAim(e); shoot(); });
  window.addEventListener('resize', resize);
  container.querySelector('#bb-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });
  againBtn.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); reset(); });

  reset();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}
