// ============================================================================
// 雲端滑翔吃星星 (Glider Stars) — Aerodynamic Gliding Physics
// Hold screen / Space / Mouse: Dive to gain speed
// Release: Pitch up & soar using lift + ride thermal updrafts & bouncy clouds!
// ============================================================================

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function rand(min, max) { return min + Math.random() * (max - min); }

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="gl-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#DFF3FF;touch-action:none;user-select:none;">
      <canvas id="gl-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.95);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>⭐ <span id="gl-stars">0</span></span>
        <span style="opacity:0.35">·</span>
        <span><span id="gl-dist">0</span>m</span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="gl-best">${best}</span></span>
      </div>

      <div id="gl-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;box-shadow:0 3px 10px rgba(74,55,40,0.1);">
        按住俯衝加速 ↘ · 放開借風拉升 ↗
      </div>

      <div id="gl-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;">
        <div id="gl-ov-emoji" style="font-size:50px;line-height:1;">🪂</div>
        <h3 id="gl-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">雲端滑翔吃星星</h3>
        <p id="gl-ov-desc" style="margin:0;max-width:330px;font-size:14px;line-height:1.6;color:var(--ink-body);">
          這不是連點遊戲！玩法像溜滑梯：<br>
          <strong>1. 按住不放</strong> → 往下俯衝「存速度」<br>
          <strong>2. 放開手指</strong> → 借著速度「往上升飛翔」<br>
          撞到<strong>綠色氣流</strong>或<strong>底下的雲朵</strong>都會彈飛！
        </p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="gl-start" type="button" class="btn btn-coral btn-lg">起飛滑翔！</button>
          <button id="gl-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#gl-wrap');
  const canvas = container.querySelector('#gl-canvas');
  const g = canvas.getContext('2d');
  const starsEl = container.querySelector('#gl-stars');
  const distEl = container.querySelector('#gl-dist');
  const bestEl = container.querySelector('#gl-best');
  const tipEl = container.querySelector('#gl-tip');
  const overlay = container.querySelector('#gl-overlay');
  const ovEmoji = container.querySelector('#gl-ov-emoji');
  const ovTitle = container.querySelector('#gl-ov-title');
  const ovDesc = container.querySelector('#gl-ov-desc');
  const startBtn = container.querySelector('#gl-start');

  let W = 800, H = 500, dpr = 1;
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

  let running = false, diving = false, rafId = null, lastTime = 0;
  let glider = null, camX = 0, score = 0, starCount = 0;
  let stars = [], thermals = [], bounceClouds = [], trail = [], particles = [], bgClouds = [];
  let nextSpawnX = 400;

  function spawnChunk(startX) {
    // Star arc
    const baseY = rand(H * 0.22, H * 0.65);
    const arcCount = 5;
    for (let i = 0; i < arcCount; i++) {
      const t = i / (arcCount - 1);
      stars.push({
        x: startX + i * 48,
        y: baseY - Math.sin(t * Math.PI) * 70,
        r: 13,
        taken: false,
        phase: rand(0, Math.PI * 2)
      });
    }
    // Thermal updraft column
    if (Math.random() < 0.72) {
      thermals.push({
        x: startX + rand(120, 260),
        w: 64,
        phase: rand(0, Math.PI * 2)
      });
    }
    // Bouncy cloud near bottom
    if (Math.random() < 0.8) {
      bounceClouds.push({
        x: startX + rand(40, 240),
        y: H - rand(65, 115),
        r: rand(38, 52),
        squish: 0
      });
    }
    nextSpawnX = startX + rand(300, 400);
  }

  function reset() {
    glider = { x: 120, y: H * 0.34, vx: 230, vy: 0, angle: 0 };
    camX = 0;
    score = 0;
    starCount = 0;
    stars = [];
    thermals = [];
    bounceClouds = [];
    trail = [];
    particles = [];
    bgClouds = Array.from({ length: 10 }, () => ({
      x: rand(0, W * 1.4),
      y: rand(40, H * 0.7),
      s: rand(0.6, 1.3)
    }));
    nextSpawnX = 320;
    while (nextSpawnX < W + 700) spawnChunk(nextSpawnX);
    updateHUD();
  }

  function updateHUD() {
    const distM = Math.max(0, Math.floor((glider.x - 120) / 22));
    score = distM + starCount * 15;
    starsEl.textContent = starCount;
    distEl.textContent = distM;
    if (score > best) {
      best = score;
      ctx.setBest(best);
      bestEl.textContent = best;
    }
  }

  function start() {
    ctx.sound.click();
    reset();
    running = true;
    diving = false;
    overlay.style.display = 'none';
    lastTime = performance.now();
  }

  function gameOver() {
    running = false;
    diving = false;
    ctx.sound.gameOver();
    const distM = Math.max(0, Math.floor((glider.x - 120) / 22));
    ovEmoji.textContent = starCount >= 15 ? '🌟' : '☁️';
    ovTitle.textContent = '軟綿綿降落雲海！';
    ovDesc.textContent = `飛了 ${distM} 公尺、收集了 ${starCount} 顆星星糖，總分 ${score} 分！`;
    startBtn.textContent = '再飛一次！';
    overlay.style.display = 'flex';
  }

  function burst(x, y, color) {
    for (let i = 0; i < 10; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(50, 160);
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rand(3, 6), color, life: 0.45 });
    }
  }

  function update(dt) {
    if (!running) return;

    // Aerodynamic glide physics:
    // Diving increases downward velocity and horizontal speed; releasing converts speed into upward lift!
    if (diving) {
      glider.vy += 640 * dt;
      glider.vx = clamp(glider.vx + 280 * dt, 180, 460);
      tipEl.textContent = '↘ 俯衝加速中…（存夠速度就放開！）';
      tipEl.style.borderColor = '#FF7A59';
      tipEl.style.color = '#DF5A3A';
    } else {
      const lift = clamp((glider.vx - 140) * 2.2, 0, 520);
      glider.vy += (230 - lift) * dt;
      glider.vx = clamp(glider.vx - 62 * dt, 165, 450);
      const rising = glider.vx > 245;
      tipEl.textContent = rising ? '↗ 滑翔爬升中！快去吃星星' : '↘ 速度不夠囉！按住俯衝加速';
      tipEl.style.borderColor = rising ? '#38C6A0' : '#FFD166';
      tipEl.style.color = rising ? '#1B8265' : '#9A6700';
    }
    glider.vy = clamp(glider.vy, -360, 420);

    // Thermal updrafts give gentle upward boost!
    for (const th of thermals) {
      if (Math.abs(glider.x - th.x) < th.w * 0.65) {
        glider.vy -= 520 * dt;
        glider.vx = clamp(glider.vx + 45 * dt, 170, 420);
      }
    }

    glider.x += glider.vx * dt;
    glider.y += glider.vy * dt;

    // Soft ceiling
    if (glider.y < 36) {
      glider.y = 36;
      if (glider.vy < 0) glider.vy *= -0.2;
    }

    const targetAngle = clamp(Math.atan2(glider.vy, glider.vx), -0.65, 0.72);
    glider.angle += (targetAngle - glider.angle) * Math.min(1, dt * 10);

    // Trail
    trail.push({ x: glider.x - 16, y: glider.y, life: 0.55 });
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }

    // Collect stars
    for (const s of stars) {
      if (!s.taken && Math.hypot(glider.x - s.x, glider.y - s.y) < 32) {
        s.taken = true;
        starCount += 1;
        glider.vx = clamp(glider.vx + 18, 170, 440);
        ctx.sound.pop();
        burst(s.x, s.y, '#FFD166');
      }
    }

    // Bouncy clouds save you & bounce you skyward!
    for (const c of bounceClouds) {
      c.squish = Math.max(0, c.squish - dt * 4);
      if (glider.vy > 0 && Math.hypot(glider.x - c.x, glider.y - c.y) < c.r + 16) {
        glider.vy = -340;
        glider.vx = clamp(glider.vx + 60, 210, 440);
        c.squish = 0.4;
        ctx.sound.bigEat();
        burst(c.x, c.y - 10, '#FFFFFF');
      }
    }

    // Spawn ahead & prune behind
    camX = glider.x - W * 0.28;
    while (nextSpawnX < camX + W + 450) spawnChunk(nextSpawnX);
    stars = stars.filter((s) => !s.taken && s.x > camX - 100);
    thermals = thermals.filter((t) => t.x > camX - 120);
    bounceClouds = bounceClouds.filter((c) => c.x > camX - 140);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    updateHUD();

    // Floor check
    if (glider.y > H - 18) {
      gameOver();
    }
  }

  function drawStar(x, y, r, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a1 + Math.PI / 5;
      g.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      g.lineTo(Math.cos(a2) * r * 0.48, Math.sin(a2) * r * 0.48);
    }
    g.closePath();
    g.fillStyle = '#FFD166';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#E09F1F';
    g.stroke();
    g.restore();
  }

  function render(now) {
    // Pastel sky gradient
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#BCE6FF');
    sky.addColorStop(0.65, '#E9F7FF');
    sky.addColorStop(1, '#FFF5E6');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Parallax fluffy bg clouds
    g.fillStyle = 'rgba(255,255,255,0.65)';
    for (const c of bgClouds) {
      const sx = ((c.x - camX * 0.25) % (W + 240) + (W + 240)) % (W + 240) - 120;
      g.beginPath();
      g.arc(sx, c.y, 24 * c.s, 0, Math.PI * 2);
      g.arc(sx + 20 * c.s, c.y - 8 * c.s, 28 * c.s, 0, Math.PI * 2);
      g.arc(sx + 44 * c.s, c.y, 22 * c.s, 0, Math.PI * 2);
      g.fill();
    }

    g.save();
    g.translate(-camX, 0);

    // Thermals (soft upward wind ribbons)
    for (const th of thermals) {
      const grad = g.createLinearGradient(0, H, 0, 40);
      grad.addColorStop(0, 'rgba(130, 232, 206, 0.28)');
      grad.addColorStop(1, 'rgba(130, 232, 206, 0.0)');
      g.fillStyle = grad;
      g.fillRect(th.x - th.w / 2, 40, th.w, H - 40);

      // Rising wind streaks
      g.strokeStyle = 'rgba(56, 198, 160, 0.45)';
      g.lineWidth = 2.5;
      g.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const yOff = ((now * 0.14 + k * 140 + th.phase * 50) % (H - 80));
        const sy = H - yOff;
        g.beginPath();
        g.moveTo(th.x + (k - 1) * 16, sy);
        g.lineTo(th.x + (k - 1) * 16, sy - 26);
        g.stroke();
      }
    }

    // Bouncy clouds
    for (const c of bounceClouds) {
      g.save();
      g.translate(c.x, c.y);
      g.scale(1 + c.squish * 0.35, 1 - c.squish * 0.3);
      g.fillStyle = '#FFFFFF';
      g.strokeStyle = '#FFB7C5';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(-c.r * 0.5, 4, c.r * 0.55, 0, Math.PI * 2);
      g.arc(0, -6, c.r * 0.72, 0, Math.PI * 2);
      g.arc(c.r * 0.5, 4, c.r * 0.55, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      // Cute smile on cloud
      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(-8, -4, 2.5, 0, Math.PI * 2);
      g.arc(8, -4, 2.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // Stars
    for (const s of stars) {
      const bob = Math.sin(now * 0.005 + s.phase) * 4;
      drawStar(s.x, s.y + bob, s.r, Math.sin(now * 0.003 + s.phase) * 0.25);
    }

    // Sparkle ribbon trail
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        g.strokeStyle = `rgba(255, 178, 125, ${trail[i].life * 0.9})`;
        g.lineWidth = 5 * trail[i].life;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(trail[i - 1].x, trail[i - 1].y);
        g.lineTo(trail[i].x, trail[i].y);
        g.stroke();
      }
    }

    // Cute Bunny Glider
    if (glider) {
      g.save();
      g.translate(glider.x, glider.y);
      g.rotate(glider.angle);

      // Pastel rainbow glider wing
      g.beginPath();
      g.moveTo(-26, -8);
      g.lineTo(28, -14);
      g.lineTo(-10, -28);
      g.closePath();
      g.fillStyle = '#FF9AA2';
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#DF5A3A';
      g.stroke();

      // Cute round cream bunny hanging below wing
      g.beginPath();
      g.arc(0, 4, 13, 0, Math.PI * 2);
      g.fillStyle = '#FFF5E1';
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = '#C99B6B';
      g.stroke();

      // Bunny ear
      g.beginPath();
      g.ellipse(-10, -3, 8, 4, -0.4, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Eye & rosy cheek
      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(5, 2, 2.3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FF8FAB';
      g.beginPath();
      g.arc(2, 6, 3, 0, Math.PI * 2);
      g.fill();

      g.restore();
    }

    // Particles
    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.45);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    g.restore();

    // Soft cloud sea at bottom
    g.fillStyle = 'rgba(255, 255, 255, 0.85)';
    g.fillRect(0, H - 16, W, 16);
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render(now);
    rafId = requestAnimationFrame(loop);
  }

  const setDive = (v) => { if (running) diving = v; };
  function onDown(e) { if (e.target === canvas) setDive(true); }
  function onUp() { setDive(false); }
  function onKeyDown(e) { if (e.code === 'Space' || e.key === 'ArrowDown') { if (running) e.preventDefault(); setDive(true); } }
  function onKeyUp(e) { if (e.code === 'Space' || e.key === 'ArrowDown') setDive(false); }

  window.addEventListener('resize', resize);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onDown);
  startBtn.addEventListener('click', start);
  container.querySelector('#gl-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });

  reset();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
