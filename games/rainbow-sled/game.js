// ============================================================================
// 彩虹雪橇彈跳坡 (Rainbow Sled) — Tiny-Wings-Style Slope Momentum Physics!
// Hold screen / Space on downslopes to dive & rocket forward!
// Release on upslopes to soar into the rainbow sky and collect stars!
// ============================================================================

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="rs-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFEFF5;touch-action:none;user-select:none;">
      <canvas id="rs-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🛷 <span id="rs-dist">0</span>m</span>
        <span style="opacity:0.35">·</span>
        <span>⏱ <span id="rs-time">30</span>s</span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="rs-best">${best}m</span></span>
      </div>

      <div id="rs-tip" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12.5px;font-weight:700;color:var(--ink);white-space:nowrap;">
        ↘ 下坡按住壓低加速 · ↗ 上坡放開一飛沖天！
      </div>

      <div id="rs-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;">
        <div id="rs-ov-emoji" style="font-size:50px;line-height:1;">🛷</div>
        <h3 id="rs-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">彩虹雪橇彈跳坡</h3>
        <p id="rs-ov-desc" style="margin:0;max-width:320px;font-size:13px;color:var(--ink-muted);">
          <strong>下坡時按住螢幕</strong>壓低加速衝刺，<strong>上坡時放開</strong>一飛沖天！30 秒內衝得越遠分數越高！
        </p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="rs-start" type="button" class="btn btn-coral btn-lg">衝刺出發！</button>
          <button id="rs-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#rs-wrap');
  const canvas = container.querySelector('#rs-canvas');
  const g = canvas.getContext('2d');
  const distEl = container.querySelector('#rs-dist');
  const timeEl = container.querySelector('#rs-time');
  const bestEl = container.querySelector('#rs-best');
  const overlay = container.querySelector('#rs-overlay');
  const ovEmoji = container.querySelector('#rs-ov-emoji');
  const ovTitle = container.querySelector('#rs-ov-title');
  const ovDesc = container.querySelector('#rs-ov-desc');
  const startBtn = container.querySelector('#rs-start');

  let W = 800, H = 560, dpr = 1;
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

  function hillY(x) {
    const base = H * 0.68;
    return base + Math.sin(x * 0.0075) * 68 + Math.sin(x * 0.017) * 28;
  }
  function hillSlope(x) {
    return (hillY(x + 2) - hillY(x - 2)) / 4;
  }

  let running = false, diving = false, timeLeft = 30;
  let sled = null, camX = 0, trail = [], stars = [], nextStarX = 400;
  let rafId = null, lastTime = 0;

  function spawnStars(fromX) {
    const hy = hillY(fromX);
    for (let i = 0; i < 3; i++) {
      stars.push({ x: fromX + i * 44, y: hy - 95 - i * 18, taken: false });
    }
    nextStarX = fromX + 460;
  }

  function reset() {
    timeLeft = 30;
    sled = { x: 100, y: hillY(100) - 18, vx: 210, vy: 0, onGround: true, angle: 0 };
    camX = 0;
    trail = [];
    stars = [];
    nextStarX = 420;
    while (nextStarX < 1800) spawnStars(nextStarX);
    distEl.textContent = 0;
    timeEl.textContent = 30;
  }

  function start() {
    ctx.sound.click();
    reset();
    running = true;
    diving = false;
    overlay.style.display = 'none';
    lastTime = performance.now();
  }

  function finish() {
    running = false;
    diving = false;
    const distM = Math.max(0, Math.floor((sled.x - 100) / 20));
    if (distM > best) {
      best = distM;
      ctx.setBest(best);
      bestEl.textContent = `${best}m`;
      ctx.sound.win();
    } else {
      ctx.sound.bigEat();
    }
    ovEmoji.textContent = distM >= 500 ? '🏆' : '🛷';
    ovTitle.textContent = '時間到！滑行完成！';
    ovDesc.textContent = `你在 30 秒內衝出了 ${distM} 公尺！（歷史最遠：${best} 公尺）`;
    startBtn.textContent = '再衝一次！';
    overlay.style.display = 'flex';
  }

  function update(dt) {
    if (!running) return;
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      timeEl.textContent = 0;
      finish();
      return;
    }
    timeEl.textContent = Math.ceil(timeLeft);

    const grav = diving ? 1380 : 620;
    sled.vy += grav * dt;
    sled.x += sled.vx * dt;
    sled.y += sled.vy * dt;

    const gy = hillY(sled.x) - 16;
    const slope = hillSlope(sled.x);

    if (sled.y >= gy) {
      sled.y = gy;
      const slopeAngle = Math.atan(slope);
      const speed = Math.hypot(sled.vx, sled.vy);
      // Smoothly project velocity along slope; diving on a downslope gives awesome turbo!
      if (!sled.onGround && slope > 0.08) {
        // Smooth downhill landing boost!
        sled.vx = clamp(sled.vx + 95, 190, 620);
        ctx.sound.pop();
      }
      sled.onGround = true;
      sled.vy = sled.vx * slope;
      // Gravity along slope
      const accel = (diving ? 580 : 280) * Math.sin(slopeAngle);
      sled.vx = clamp(sled.vx + accel * dt + (diving ? 35 * dt : 0), 175, 620);
      sled.angle += (slopeAngle - sled.angle) * Math.min(1, dt * 14);
    } else {
      sled.onGround = false;
      const airAngle = clamp(Math.atan2(sled.vy, sled.vx), -0.7, 0.7);
      sled.angle += (airAngle - sled.angle) * Math.min(1, dt * 8);
    }

    // Stars give +1s time & speed boost!
    for (const s of stars) {
      if (!s.taken && Math.hypot(sled.x - s.x, sled.y - s.y) < 34) {
        s.taken = true;
        timeLeft = Math.min(45, timeLeft + 1.2);
        sled.vx = clamp(sled.vx + 45, 180, 640);
        ctx.sound.bigEat();
      }
    }

    camX = sled.x - W * 0.28;
    while (nextStarX < camX + W + 600) spawnStars(nextStarX);
    stars = stars.filter((s) => !s.taken && s.x > camX - 100);

    trail.push({ x: sled.x - 14, y: sled.y + 6, life: 0.45 });
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }

    const distM = Math.max(0, Math.floor((sled.x - 100) / 20));
    distEl.textContent = distM;
  }

  function render() {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#FFD6E7');
    sky.addColorStop(0.55, '#FFF4E0');
    sky.addColorStop(1, '#DFF7F2');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    g.save();
    g.translate(-camX, 0);

    // Rainbow striped dessert hill
    const startX = Math.floor(camX / 20) * 20 - 40;
    const endX = camX + W + 60;
    const bands = ['#FFFFFF', '#FFE3D3', '#FFF0B8', '#D9F7E8', '#D7EEFF'];

    bands.forEach((col, bi) => {
      g.beginPath();
      g.moveTo(startX, H + 40);
      for (let x = startX; x <= endX; x += 18) {
        g.lineTo(x, hillY(x) + bi * 26);
      }
      g.lineTo(endX, H + 40);
      g.closePath();
      g.fillStyle = col;
      g.fill();
    });

    // Crisp frosting top stroke
    g.beginPath();
    for (let x = startX; x <= endX; x += 18) {
      if (x === startX) g.moveTo(x, hillY(x));
      else g.lineTo(x, hillY(x));
    }
    g.strokeStyle = '#FF9EB8';
    g.lineWidth = 5;
    g.stroke();

    // Stars
    for (const s of stars) {
      g.beginPath();
      g.arc(s.x, s.y, 11, 0, Math.PI * 2);
      g.fillStyle = '#FFD166';
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#E09F1F';
      g.stroke();
    }

    // Sparkle trail
    for (let i = 1; i < trail.length; i++) {
      g.strokeStyle = `rgba(255, 117, 151, ${trail[i].life * 0.9})`;
      g.lineWidth = 5 * trail[i].life;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(trail[i - 1].x, trail[i - 1].y);
      g.lineTo(trail[i].x, trail[i].y);
      g.stroke();
    }

    // Cute Bear on Sled
    if (sled) {
      g.save();
      g.translate(sled.x, sled.y);
      g.rotate(sled.angle);

      // Wooden sled
      g.strokeStyle = '#C48D5A';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-20, 12);
      g.lineTo(18, 12);
      g.quadraticCurveTo(25, 12, 24, 4);
      g.stroke();

      // Cute bear head
      g.fillStyle = '#FFF0D6';
      g.strokeStyle = '#C99B6B';
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(-8, -12, 5, 0, Math.PI * 2);
      g.arc(8, -12, 5, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      g.beginPath();
      g.arc(0, -2, 13, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Pink knit hat
      g.fillStyle = '#FF9EB8';
      g.beginPath();
      g.arc(0, -8, 11, Math.PI, 0);
      g.fill();

      // Eye & rosy cheek
      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(5, -3, 2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FF8FAB';
      g.beginPath();
      g.arc(3, 1, 2.8, 0, Math.PI * 2);
      g.fill();

      g.restore();
    }

    g.restore();
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  const setDive = (v) => { if (running) diving = v; };
  function onDown(e) { if (e.target === canvas) setDive(true); }
  function onUp() { setDive(false); }
  function onKeyDown(e) { if (e.code === 'Space' || e.key === 'ArrowDown') { if (running) e.preventDefault(); setDive(true); } }
  function onKeyUp(e) { if (e.code === 'Space' || e.key === 'ArrowDown') setDive(false); }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resize);
  startBtn.addEventListener('click', start);
  container.querySelector('#rs-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });

  reset();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('resize', resize);
  };
}
