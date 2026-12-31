// ============================================================================
// 拋物線集氣投球 (Parabola Toss) — Pull-Back / Charge Parabola + Wind + Swish!
// ============================================================================

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function rand(min, max) { return min + Math.random() * (max - min); }

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="pt-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4E0;touch-action:none;user-select:none;">
      <canvas id="pt-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🏀 <span id="pt-score">0</span></span>
        <span style="opacity:0.35">·</span>
        <span>🔥 <span id="pt-streak">0</span></span>
        <span style="opacity:0.35">·</span>
        <span id="pt-wind">微風 0</span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="pt-best">${best}</span></span>
      </div>

      <div id="pt-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        向後拖曳拉出拋物線，放手投籃進框！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#pt-wrap');
  const canvas = container.querySelector('#pt-canvas');
  const g = canvas.getContext('2d');
  const scoreEl = container.querySelector('#pt-score');
  const streakEl = container.querySelector('#pt-streak');
  const windEl = container.querySelector('#pt-wind');
  const bestEl = container.querySelector('#pt-best');
  const tipEl = container.querySelector('#pt-tip');

  let W = 800, H = 560, dpr = 1, S = 1;
  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    S = clamp(Math.min(W, H) / 560, 0.75, 2.2); // 大螢幕時球、框、重力一起放大
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const BASE_GRAVITY = 960;
  const MAX_WIND = 90;
  const grav = () => BASE_GRAVITY * S;
  let score = 0, streak = 0, wind = 0;
  let ball = null, hoop = null, drag = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };
  let particles = [], floatText = null, rafId = null, lastTime = 0;

  // 力道依螢幕大小自動調整：確保「最遠、最高」的籃框在逆風下也投得到
  function maxPull() {
    return clamp(Math.min(W, H) * 0.3, 130, 280); // 拖曳多長算滿力（px）
  }
  function maxSpeed() {
    const startX = Math.max(70, W * 0.2);
    const startY = H - 105 * S;
    const dx = (W - 82 * S) - startX;               // 最遠籃框水平距離
    const h = startY - Math.max(150, H * 0.28);     // 最高籃框高度差
    const vMin = Math.sqrt(grav() * (h + Math.hypot(h, dx))); // 剛好投到所需最小速度
    return vMin * 1.35;                             // 留餘裕給逆風與好瞄
  }
  function launchVelocity(dx, dy) {
    const len = Math.hypot(dx, dy);
    const mp = maxPull();
    const power = Math.min(len, mp) / mp;
    const sp = power * maxSpeed();
    return { vx: (dx / len) * sp, vy: (dy / len) * sp, power };
  }

  function setupRound(moveHoop = true) {
    const startX = Math.max(70, W * 0.2);
    const startY = H - 105 * S;
    ball = { x: startX, y: startY, vx: 0, vy: 0, r: 20 * S, flying: false, scored: false, hitRim: false, rot: 0 };
    if (moveHoop || !hoop) {
      hoop = {
        x: rand(W * 0.56, W - 82 * S),
        y: rand(Math.max(150, H * 0.28), H * 0.58),
        rimW: 72 * S
      };
      wind = score >= 3 ? Math.round(rand(-MAX_WIND, MAX_WIND)) : 0;
    } else {
      hoop.rimW = 72 * S;
      hoop.x = Math.min(hoop.x, W - 82 * S);
    }
    const wDir = wind > 8 ? `→ ${Math.abs(wind)}` : wind < -8 ? `← ${Math.abs(wind)}` : '無風';
    windEl.textContent = `風 ${wDir}`;
  }

  function burst(x, y) {
    const colors = ['#FFD166', '#FF7A59', '#38C6A0', '#5AB9EA', '#FF7597'];
    for (let i = 0; i < 20; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(60, 220);
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rand(3, 6), color: colors[i % colors.length], life: 0.65 });
    }
  }

  function bouncePoint(px, py, pr = 6) {
    const dx = ball.x - px;
    const dy = ball.y - py;
    const d = Math.hypot(dx, dy);
    const minDist = ball.r + pr;
    if (d < minDist && d > 0.001) {
      const nx = dx / d;
      const ny = dy / d;
      ball.x = px + nx * minDist;
      ball.y = py + ny * minDist;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx = (ball.vx - 2 * dot * nx) * 0.72;
        ball.vy = (ball.vy - 2 * dot * ny) * 0.72;
        ball.hitRim = true;
        ctx.sound.click();
      }
    }
  }

  function update(dt) {
    if (ball.flying) {
      const prevY = ball.y;
      ball.vx += wind * S * dt;
      ball.vy += grav() * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.rot += ball.vx * 0.01 * dt;

      // Rim left & right pegs + backboard
      const leftRimX = hoop.x - hoop.rimW / 2;
      const rightRimX = hoop.x + hoop.rimW / 2;
      bouncePoint(leftRimX, hoop.y, 5 * S);
      bouncePoint(rightRimX, hoop.y, 5 * S);

      // Backboard on right side
      const boardX = rightRimX + 10 * S;
      if (ball.x + ball.r > boardX && ball.x - ball.r < boardX + 14 * S && ball.y > hoop.y - 68 * S && ball.y < hoop.y + 18 * S) {
        ball.x = boardX - ball.r;
        ball.vx = -Math.abs(ball.vx) * 0.72;
        ball.hitRim = true;
        ctx.sound.click();
      }

      // Score check: passing downward through hoop opening
      if (!ball.scored && prevY <= hoop.y && ball.y > hoop.y && ball.x > leftRimX + 6 * S && ball.x < rightRimX - 6 * S) {
        ball.scored = true;
        streak += 1;
        const pts = ball.hitRim ? 1 : 2; // Swish bonus!
        score += pts;
        if (score > best) {
          best = score;
          ctx.setBest(best);
          bestEl.textContent = best;
        }
        scoreEl.textContent = score;
        streakEl.textContent = streak;
        ctx.sound.win();
        burst(hoop.x, hoop.y + 12);
        floatText = { x: hoop.x, y: hoop.y - 18, text: ball.hitRim ? '+1 進球！' : '+2 空心刷網!!', life: 1.0 };
        ctx.scorePop?.(ball.hitRim ? '+1 進球！' : '+2 空心！', { sub: streak >= 3 ? `🔥 連進 ${streak} 球` : '', theme: ball.hitRim ? 'coral' : 'gold', duration: 850 });
        tipEl.textContent = streak >= 3 ? `🔥 連續進球 ${streak} 次！手感超燙！` : '漂亮進球！繼續挑戰下一球！';
      }

      // Reset when ball falls off screen
      if (ball.y > H + 60 || ball.x > W + 80 || ball.x < -80) {
        if (!ball.scored) {
          streak = 0;
          streakEl.textContent = 0;
          tipEl.textContent = '差一點！再調整一下拋物線角度試試～';
        }
        setupRound(ball.scored);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    if (floatText) {
      floatText.y -= 32 * dt;
      floatText.life -= dt;
      if (floatText.life <= 0) floatText = null;
    }
  }

  function render() {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#DFF3FF');
    bg.addColorStop(0.65, '#FFF6E5');
    bg.addColorStop(1, '#FFE8D0');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Cute floor
    g.fillStyle = '#B5EAD7';
    g.fillRect(0, H - 56, W, 56);
    g.fillStyle = '#8CD790';
    g.fillRect(0, H - 56, W, 6);

    // Hoop pole & backboard
    const leftRimX = hoop.x - hoop.rimW / 2;
    const rightRimX = hoop.x + hoop.rimW / 2;
    const boardX = rightRimX + 10 * S;

    g.fillStyle = '#CBD5E1';
    g.fillRect(boardX + 4 * S, hoop.y, 10 * S, H - hoop.y - 56);

    // Backboard
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#FF9EB8';
    g.lineWidth = 4 * S;
    g.beginPath();
    g.roundRect(boardX, hoop.y - 68 * S, 14 * S, 86 * S, 6 * S);
    g.fill();
    g.stroke();

    // Net
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 2.5 * S;
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      const topX = leftRimX + t * hoop.rimW;
      const botX = leftRimX + 10 * S + t * (hoop.rimW - 20 * S);
      g.beginPath();
      g.moveTo(topX, hoop.y);
      g.lineTo(botX, hoop.y + 42 * S);
      g.stroke();
    }

    // Rim
    g.strokeStyle = '#FF7A59';
    g.lineWidth = 6 * S;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(leftRimX, hoop.y);
    g.lineTo(rightRimX, hoop.y);
    g.stroke();

    // Parabola dotted preview while dragging
    if (drag.active && !ball.flying) {
      const dx = drag.sx - drag.cx;
      const dy = drag.sy - drag.cy;
      const len = Math.hypot(dx, dy);
      if (len > 10) {
        const { vx, vy, power } = launchVelocity(dx, dy);
        for (let step = 1; step <= 14; step++) {
          const t = step * 0.07;
          const px = ball.x + vx * t + 0.5 * wind * S * t * t;
          const py = ball.y + vy * t + 0.5 * grav() * t * t;
          g.beginPath();
          g.arc(px, py, Math.max(2.5, 6.5 - step * 0.3), 0, Math.PI * 2);
          g.fillStyle = `rgba(255, 122, 89, ${Math.max(0.15, 0.95 - step * 0.06)})`;
          g.fill();
        }
        // 力道條
        const bw = 70, bh = 10, bx = ball.x - bw / 2, by = ball.y + ball.r + 12;
        g.fillStyle = 'rgba(255,255,255,0.96)';
        g.beginPath(); g.roundRect(bx - 2, by - 2, bw + 4, bh + 4, 7); g.fill();
        g.fillStyle = power >= 0.999 ? '#FF4D4D' : power > 0.6 ? '#FF9F5A' : '#38C6A0';
        g.beginPath(); g.roundRect(bx, by, Math.max(4, bw * power), bh, 5); g.fill();
      }
    }

    // Cute smiling basketball
    g.save();
    g.translate(ball.x, ball.y);
    g.rotate(ball.rot);
    g.scale(S, S);
    const br = ball.r / S;
    g.beginPath();
    g.arc(0, 0, br, 0, Math.PI * 2);
    g.fillStyle = '#FF9F5A';
    g.fill();
    g.lineWidth = 2.8;
    g.strokeStyle = '#D96B27';
    g.stroke();

    // Basketball stripes
    g.strokeStyle = 'rgba(170, 74, 20, 0.35)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-br, 0);
    g.lineTo(br, 0);
    g.moveTo(0, -br);
    g.lineTo(0, br);
    g.stroke();

    // Cute face
    g.fillStyle = '#4A3728';
    g.beginPath();
    g.arc(-6, -3, 2.5, 0, Math.PI * 2);
    g.arc(6, -3, 2.5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(0, 2, 4, 0.1 * Math.PI, 0.9 * Math.PI);
    g.strokeStyle = '#4A3728';
    g.lineWidth = 2;
    g.stroke();
    g.restore();

    // Particles
    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.65);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    if (floatText) {
      g.globalAlpha = Math.max(0, floatText.life);
      g.font = '700 20px Fredoka, Noto Sans TC, sans-serif';
      g.textAlign = 'center';
      g.fillStyle = '#FF7A59';
      g.fillText(floatText.text, floatText.x, floatText.y);
      g.globalAlpha = 1;
    }
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
    for (let i = 0; i < steps; i++) update(dt / steps);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function onDown(e) {
    if (ball.flying) return;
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
      const v = launchVelocity(dx, dy);
      ball.vx = v.vx;
      ball.vy = v.vy;
      ball.flying = true;
      ctx.sound.pop();
    }
  }

  function onCancel() { drag.active = false; }
  function onResize() { resize(); setupRound(false); }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  window.addEventListener('resize', onResize);

  setupRound(true);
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
