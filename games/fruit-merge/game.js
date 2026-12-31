// ============================================================================
// Q 彈合成大西瓜 (Fruit Merge) — Cute Pastel Physics Fruit Drop & Merge!
// ============================================================================

const FRUITS = [
  { name: '櫻桃', r: 16, fill: '#FF758F', stroke: '#D64560', pts: 2 },
  { name: '草莓', r: 22, fill: '#FF8FA3', stroke: '#D95D75', pts: 4 },
  { name: '葡萄', r: 28, fill: '#B8A2F2', stroke: '#886ED4', pts: 8 },
  { name: '檸檬', r: 34, fill: '#FFE66D', stroke: '#D4B52C', pts: 16 },
  { name: '橘子', r: 41, fill: '#FFAE6B', stroke: '#D97C32', pts: 32 },
  { name: '水蜜桃', r: 49, fill: '#FFC2D1', stroke: '#E08BA0', pts: 64 },
  { name: '哈密瓜', r: 58, fill: '#9EE6B8', stroke: '#5BBF80', pts: 128 },
  { name: '大西瓜', r: 70, fill: '#57CC99', stroke: '#2F9E6E', pts: 256 }
];

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="fm-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4EB;touch-action:none;user-select:none;">
      <canvas id="fm-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🍉 <span id="fm-score">0</span></span>
        <span style="opacity:0.35">·</span>
        <span>下顆 <span id="fm-next">🍒</span></span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="fm-best">${best}</span></span>
      </div>

      <div id="fm-tip" style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        👆 左右拖曳瞄準，放開落下水果！同種碰撞變大顆
      </div>

      <div id="fm-overlay" class="hidden" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div style="font-size:52px;line-height:1;">🍉</div>
        <h3 style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">水果罐滿出來啦！</h3>
        <p id="fm-ov-desc" style="margin:0;max-width:300px;font-size:14px;color:var(--ink-muted);"></p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="fm-again" type="button" class="btn btn-coral btn-lg">再玩一次！</button>
          <button id="fm-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#fm-wrap');
  const canvas = container.querySelector('#fm-canvas');
  const g = canvas.getContext('2d');
  const scoreEl = container.querySelector('#fm-score');
  const nextEl = container.querySelector('#fm-next');
  const bestEl = container.querySelector('#fm-best');
  const overlay = container.querySelector('#fm-overlay');
  const ovDesc = container.querySelector('#fm-ov-desc');
  const againBtn = container.querySelector('#fm-again');

  const NEXT_ICONS = ['🍒', '🍓', '🍇', '🍋'];

  let W = 600, H = 700, dpr = 1;
  let jar = { x: 60, y: 110, w: 320, h: 460 };

  function computeJar() {
    const topPad = 112;
    const botPad = 24;
    const availH = Math.max(300, H - topPad - botPad);
    const jw = Math.min(W - 28, 370);
    const jh = Math.min(availH, 520);
    jar = { x: (W - jw) / 2, y: topPad + (availH - jh) / 2, w: jw, h: jh };
  }

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeJar();
  }
  resize();

  let fruits = [];
  let particles = [];
  let score = 0;
  let currentTier = 0;
  let nextTier = 1;
  let aimX = W / 2;
  let cooldown = 0;
  let overLineTime = 0;
  let gameOver = false;
  let rafId = null, lastTime = 0;

  function pickTier() {
    return Math.floor(Math.random() * 4);
  }

  function reset() {
    fruits = [];
    particles = [];
    score = 0;
    currentTier = pickTier();
    nextTier = pickTier();
    aimX = jar.x + jar.w / 2;
    cooldown = 0;
    overLineTime = 0;
    gameOver = false;
    scoreEl.textContent = 0;
    nextEl.textContent = NEXT_ICONS[nextTier];
    overlay.classList.add('hidden');
  }

  function burst(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 4, color, life: 0.45 });
    }
  }

  function dropFruit() {
    if (gameOver || cooldown > 0) return;
    const spec = FRUITS[currentTier];
    const x = clamp(aimX, jar.x + spec.r + 4, jar.x + jar.w - spec.r - 4);
    fruits.push({
      tier: currentTier,
      r: spec.r,
      x,
      y: jar.y - 10,
      vx: (Math.random() - 0.5) * 18,
      vy: 40,
      age: 0
    });
    ctx.sound.click();
    currentTier = nextTier;
    nextTier = pickTier();
    nextEl.textContent = NEXT_ICONS[nextTier];
    cooldown = 0.42;
  }

  function update(dt) {
    if (gameOver) return;
    cooldown = Math.max(0, cooldown - dt);

    const sub = 4;
    const sdt = dt / sub;
    const GRAV = 980;

    for (let s = 0; s < sub; s++) {
      for (const f of fruits) {
        f.vy += GRAV * sdt;
        f.x += f.vx * sdt;
        f.y += f.vy * sdt;
        f.age += sdt;

        // Jar walls & floor
        if (f.x - f.r < jar.x) { f.x = jar.x + f.r; f.vx = Math.abs(f.vx) * 0.35; }
        if (f.x + f.r > jar.x + jar.w) { f.x = jar.x + jar.w - f.r; f.vx = -Math.abs(f.vx) * 0.35; }
        if (f.y + f.r > jar.y + jar.h) {
          f.y = jar.y + jar.h - f.r;
          f.vy = -Math.abs(f.vy) * 0.22;
          f.vx *= 0.94;
        }
      }

      // Pairwise collision & merge
      const toRemove = new Set();
      const toAdd = [];

      for (let i = 0; i < fruits.length; i++) {
        if (toRemove.has(i)) continue;
        for (let j = i + 1; j < fruits.length; j++) {
          if (toRemove.has(j)) continue;
          const a = fruits[i], b = fruits[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const minDist = a.r + b.r;
          if (d < minDist && d > 0.001) {
            // Merge if same tier and not max tier
            if (a.tier === b.tier && a.tier < FRUITS.length - 1) {
              toRemove.add(i);
              toRemove.add(j);
              const nt = a.tier + 1;
              const spec = FRUITS[nt];
              const mx = clamp((a.x + b.x) / 2, jar.x + spec.r, jar.x + jar.w - spec.r);
              const my = Math.min((a.y + b.y) / 2, jar.y + jar.h - spec.r);
              toAdd.push({ tier: nt, r: spec.r, x: mx, y: my, vx: 0, vy: -80, age: 0.5 });
              score += spec.pts;
              scoreEl.textContent = score;
              if (score > best) {
                best = score;
                ctx.setBest(best);
                bestEl.textContent = best;
              }
              ctx.sound.bigEat();
              if (nt >= 4) {
                ctx.scorePop?.(`+${spec.pts}！`, { theme: nt >= 5 ? 'gold' : 'coral', duration: 780 });
              }
              burst(mx, my, spec.fill);
              break;
            } else {
              // Soft elastic separation
              const nx = dx / d;
              const ny = dy / d;
              const overlap = (minDist - d) * 0.5;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const vel = rvx * nx + rvy * ny;
              if (vel < 0) {
                const imp = -1.18 * vel * 0.5;
                a.vx -= imp * nx;
                a.vy -= imp * ny;
                b.vx += imp * nx;
                b.vy += imp * ny;
              }
            }
          }
        }
      }

      if (toRemove.size > 0) {
        fruits = fruits.filter((_, idx) => !toRemove.has(idx));
        fruits.push(...toAdd);
      }
    }

    // Damping
    for (const f of fruits) {
      f.vx *= Math.pow(0.85, dt);
    }

    // Check overflow line
    const danger = fruits.some((f) => f.age > 1.2 && f.y - f.r < jar.y + 8);
    if (danger) {
      overLineTime += dt;
      if (overLineTime > 1.6) {
        gameOver = true;
        ctx.sound.gameOver();
        ovDesc.textContent = `這次合成得到 ${score} 分！（歷史最高：${best} 分）`;
        overlay.classList.remove('hidden');
      }
    } else {
      overLineTime = 0;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawFruit(x, y, tier, alpha = 1) {
    const spec = FRUITS[tier];
    const r = spec.r;
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);

    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fillStyle = spec.fill;
    g.fill();
    g.lineWidth = 2.6;
    g.strokeStyle = spec.stroke;
    g.stroke();

    // Gloss
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath();
    g.ellipse(-r * 0.3, -r * 0.32, r * 0.24, r * 0.13, -0.5, 0, Math.PI * 2);
    g.fill();

    // Kawaii face
    const eyeSpan = r * 0.28;
    const eyeR = Math.max(2, r * 0.1);
    g.fillStyle = '#4A3728';
    g.beginPath();
    g.arc(-eyeSpan, -r * 0.02, eyeR, 0, Math.PI * 2);
    g.arc(eyeSpan, -r * 0.02, eyeR, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = '#4A3728';
    g.lineWidth = Math.max(1.6, r * 0.055);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, r * 0.1, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();

    g.restore();
  }

  function render() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#FFF4EB';
    g.fillRect(0, 0, W, H);

    // Glass jar
    g.fillStyle = 'rgba(255, 255, 255, 0.78)';
    g.strokeStyle = '#E4C9A8';
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(jar.x, jar.y, jar.w, jar.h, [12, 12, 26, 26]);
    g.fill();
    g.stroke();

    // Danger top dashed line
    g.strokeStyle = overLineTime > 0 ? '#FF5E78' : 'rgba(228, 201, 168, 0.65)';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(jar.x + 8, jar.y + 10);
    g.lineTo(jar.x + jar.w - 8, jar.y + 10);
    g.stroke();
    g.setLineDash([]);

    // Aim guide & current held fruit
    if (!gameOver) {
      const spec = FRUITS[currentTier];
      const clampedX = clamp(aimX, jar.x + spec.r + 4, jar.x + jar.w - spec.r - 4);
      g.strokeStyle = 'rgba(255, 122, 89, 0.35)';
      g.lineWidth = 2;
      g.setLineDash([5, 5]);
      g.beginPath();
      g.moveTo(clampedX, jar.y - 12);
      g.lineTo(clampedX, jar.y + jar.h);
      g.stroke();
      g.setLineDash([]);

      drawFruit(clampedX, jar.y - 18, currentTier, cooldown > 0 ? 0.45 : 1);
    }

    for (const f of fruits) drawFruit(f.x, f.y, f.tier);

    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / 0.45);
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

  function setAimFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    aimX = e.clientX - rect.left;
  }

  canvas.addEventListener('pointermove', setAimFromEvent);
  canvas.addEventListener('pointerdown', (e) => { setAimFromEvent(e); });
  canvas.addEventListener('pointerup', (e) => { setAimFromEvent(e); dropFruit(); });
  window.addEventListener('resize', resize);
  againBtn.addEventListener('click', () => { ctx.sound.click(); ctx.clearExitHint?.(); reset(); });
  container.querySelector('#fm-exit')?.addEventListener('click', () => { ctx.sound.click(); ctx.exitToLobby?.(); });

  reset();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}
