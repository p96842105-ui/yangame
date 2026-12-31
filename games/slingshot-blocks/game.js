// ============================================================================
// 彈弓打積木堡壘 (Slingshot Blocks) — Pull-Back Slingshot + Tower Destruction!
// ============================================================================

const LEVELS = [
  {
    name: '第 1 關 · 積木小屋',
    shots: 4,
    blocks: [
      { rx: 0.68, ry: 0, w: 22, h: 72, color: '#FFB7B2' },
      { rx: 0.78, ry: 0, w: 22, h: 72, color: '#B5EAD7' },
      { rx: 0.73, ry: 72, w: 105, h: 20, color: '#FFD166' }
    ],
    targets: [
      { rx: 0.73, ry: 22, r: 17 },
      { rx: 0.73, ry: 112, r: 17 }
    ]
  },
  {
    name: '第 2 關 · 雙塔氣球',
    shots: 5,
    blocks: [
      { rx: 0.62, ry: 0, w: 20, h: 80, color: '#C7CEEA' },
      { rx: 0.72, ry: 0, w: 20, h: 80, color: '#C7CEEA' },
      { rx: 0.67, ry: 80, w: 100, h: 18, color: '#FFDAC1' },
      { rx: 0.82, ry: 0, w: 22, h: 95, color: '#FF9AA2' }
    ],
    targets: [
      { rx: 0.67, ry: 22, r: 16 },
      { rx: 0.67, ry: 116, r: 16 },
      { rx: 0.82, ry: 115, r: 17 }
    ]
  },
  {
    name: '第 3 關 · 甜點高塔',
    shots: 5,
    blocks: [
      { rx: 0.66, ry: 0, w: 22, h: 76, color: '#B5EAD7' },
      { rx: 0.78, ry: 0, w: 22, h: 76, color: '#B5EAD7' },
      { rx: 0.72, ry: 76, w: 120, h: 20, color: '#FFD166' },
      { rx: 0.69, ry: 96, w: 20, h: 66, color: '#FFB7B2' },
      { rx: 0.75, ry: 96, w: 20, h: 66, color: '#FFB7B2' },
      { rx: 0.72, ry: 162, w: 80, h: 18, color: '#72C8F0' }
    ],
    targets: [
      { rx: 0.72, ry: 24, r: 16 },
      { rx: 0.72, ry: 116, r: 16 },
      { rx: 0.72, ry: 198, r: 17 }
    ]
  }
];

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="sb-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#E6F7FF;touch-action:none;user-select:none;">
      <canvas id="sb-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🎯 <span id="sb-lvl">1/3</span></span>
        <span style="opacity:0.35">·</span>
        <span>小雞 <span id="sb-shots">4</span></span>
        <span style="opacity:0.35">·</span>
        <span>分數 <span id="sb-score">0</span></span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="sb-best">${best}</span></span>
      </div>

      <div id="sb-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        拉動彈弓上的小黃雞發射，擊破所有氣球目標！
      </div>

      <div id="sb-overlay" class="hidden" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;z-index:55;">
        <div id="sb-ov-emoji" style="font-size:52px;line-height:1;">🐣</div>
        <h3 id="sb-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">過關啦！</h3>
        <p id="sb-ov-desc" style="margin:0;max-width:300px;font-size:14px;color:var(--ink-muted);"></p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="sb-again" type="button" class="btn btn-coral btn-lg">再挑戰一次！</button>
          <button id="sb-exit" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#sb-wrap');
  const canvas = container.querySelector('#sb-canvas');
  const g = canvas.getContext('2d');
  const lvlEl = container.querySelector('#sb-lvl');
  const shotsEl = container.querySelector('#sb-shots');
  const scoreEl = container.querySelector('#sb-score');
  const bestEl = container.querySelector('#sb-best');
  const tipEl = container.querySelector('#sb-tip');
  const overlay = container.querySelector('#sb-overlay');
  const ovEmoji = container.querySelector('#sb-ov-emoji');
  const ovTitle = container.querySelector('#sb-ov-title');
  const ovDesc = container.querySelector('#sb-ov-desc');
  const againBtn = container.querySelector('#sb-again');

  let W = 800, H = 560, dpr = 1;
  function groundY() { return H - 62; }
  function slingPos() { return { x: Math.max(76, W * 0.18), y: groundY() - 82 }; }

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

  const GRAV = 820;
  const MAX_PULL = 115;
  // 彈弓力道依螢幕寬度自動調整：保證本關最遠的目標一定打得到
  function launchK() {
    const s = slingPos();
    let need = 0;
    for (const t of targets) {
      const dx = Math.max(1, t.x - s.x);
      const h = s.y - t.y; // 目標比彈弓高為正
      need = Math.max(need, Math.sqrt(GRAV * (h + Math.hypot(h, dx))));
    }
    if (!targets.length) need = Math.sqrt(GRAV * (W * 0.7));
    return Math.max(7.2, (need * 1.3) / MAX_PULL);
  }
  let lvlIdx = 0, shotsLeft = 4, score = 0;
  let blocks = [], targets = [], particles = [];
  let bird = null, drag = { active: false };
  let rafId = null, lastTime = 0, nextTimer = null;

  function spawnBird() {
    const s = slingPos();
    bird = { x: s.x, y: s.y, vx: 0, vy: 0, r: 17, flying: false, flightTime: 0 };
  }

  function loadLevel(idx) {
    lvlIdx = idx;
    const lv = LEVELS[lvlIdx];
    shotsLeft = lv.shots;
    const gy = groundY();
    blocks = lv.blocks.map((b) => ({
      x: W * b.rx - b.w / 2,
      y: gy - b.ry - b.h,
      w: b.w,
      h: b.h,
      vx: 0,
      vy: 0,
      color: b.color,
      hp: 2,
      broken: false
    }));
    targets = lv.targets.map((t, i) => ({
      x: W * t.rx,
      y: gy - t.ry - t.r,
      r: t.r,
      color: ['#FF9AA2', '#FFD166', '#72C8F0'][i % 3],
      popped: false,
      phase: i * 1.4
    }));
    spawnBird();
    lvlEl.textContent = `${lvlIdx + 1}/${LEVELS.length}`;
    shotsEl.textContent = shotsLeft;
    scoreEl.textContent = score;
    tipEl.textContent = `${lv.name} · 拉動小雞發射撞破氣球！`;
    overlay.classList.add('hidden');
  }

  function burst(x, y, color) {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 180;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3.5 + Math.random() * 4, color, life: 0.55 });
    }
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

  function checkLevelEnd() {
    const remaining = targets.filter((t) => !t.popped).length;
    if (remaining === 0) {
      addScore(shotsLeft * 50);
      ctx.sound.win();
      clearTimeout(nextTimer);
      nextTimer = setTimeout(() => {
        if (lvlIdx + 1 < LEVELS.length) {
          loadLevel(lvlIdx + 1);
        } else {
          ovEmoji.textContent = '🏆';
          ovTitle.textContent = '全關卡制霸！';
          ovDesc.textContent = `總分 ${score} 分！小黃雞太強啦！（最高紀錄：${best}）`;
          againBtn.textContent = '從第 1 關再玩！';
          overlay.classList.remove('hidden');
        }
      }, 900);
      return true;
    }
    if (shotsLeft <= 0 && !bird.flying) {
      ctx.sound.gameOver();
      ovEmoji.textContent = '🐣';
      ovTitle.textContent = '小雞用完囉！';
      ovDesc.textContent = `還差 ${remaining} 顆氣球！目前總分 ${score} 分。`;
      againBtn.textContent = '重玩本關！';
      overlay.classList.remove('hidden');
      return true;
    }
    return false;
  }

  function update(dt) {
    const gy = groundY();

    if (bird && bird.flying) {
      bird.vy += GRAV * dt;
      bird.x += bird.vx * dt;
      bird.y += bird.vy * dt;
      bird.flightTime += dt;

      if (bird.y + bird.r > gy) {
        bird.y = gy - bird.r;
        bird.vy = -Math.abs(bird.vy) * 0.45;
        bird.vx *= 0.72;
      }

      // Hit blocks
      for (const b of blocks) {
        if (b.broken) continue;
        const cx = Math.max(b.x, Math.min(bird.x, b.x + b.w));
        const cy = Math.max(b.y, Math.min(bird.y, b.y + b.h));
        const dx = bird.x - cx, dy = bird.y - cy;
        if (dx * dx + dy * dy < bird.r * bird.r && !(b.lastBird === bird && bird.flightTime - b.lastHit < 0.12)) {
          b.lastBird = bird;
          b.lastHit = bird.flightTime;
          b.vx += bird.vx * 0.45;
          b.vy += bird.vy * 0.35 - 60;
          b.hp -= 1;
          bird.vx *= 0.65;
          bird.vy *= 0.65;
          ctx.sound.pop();
          if (b.hp <= 0) {
            b.broken = true;
            addScore(25);
            burst(b.x + b.w / 2, b.y + b.h / 2, b.color);
          }
        }
      }

      // Hit balloon targets
      for (const t of targets) {
        if (!t.popped && Math.hypot(bird.x - t.x, bird.y - t.y) < bird.r + t.r + 4) {
          t.popped = true;
          addScore(100);
          ctx.sound.bigEat();
          ctx.scorePop?.('+100！', { theme: 'gold', duration: 800 });
          burst(t.x, t.y, t.color);
          checkLevelEnd();
        }
      }

      const speed = Math.hypot(bird.vx, bird.vy);
      if (bird.x > W + 60 || bird.x < -60 || bird.flightTime > 4.2 || (bird.y + bird.r >= gy - 2 && speed < 30)) {
        bird.flying = false;
        if (!checkLevelEnd()) {
          spawnBird();
        }
      }
    }

    // Simple block tumbling & knocking balloons
    for (const b of blocks) {
      if (b.broken) continue;
      if (Math.abs(b.vx) > 2 || Math.abs(b.vy) > 2) {
        b.vy += GRAV * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.25, dt);
        if (b.y + b.h > gy) {
          b.y = gy - b.h;
          b.vy = 0;
        }
        // Moving block can also pop targets!
        for (const t of targets) {
          if (!t.popped && t.x > b.x - t.r && t.x < b.x + b.w + t.r && t.y > b.y - t.r && t.y < b.y + b.h + t.r) {
            t.popped = true;
            addScore(100);
            ctx.sound.bigEat();
            ctx.scorePop?.('+100！', { theme: 'gold', duration: 800 });
            burst(t.x, t.y, t.color);
            checkLevelEnd();
          }
        }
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
  }

  function render(now) {
    const gy = groundY();
    const s = slingPos();

    // Sky & sunny meadow
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#C7ECFF');
    sky.addColorStop(1, '#FFF9EE');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#A8E6A3';
    g.fillRect(0, gy, W, H - gy);
    g.fillStyle = '#85D47F';
    g.fillRect(0, gy, W, 6);

    // Slingshot wooden fork
    g.strokeStyle = '#B57B4C';
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(s.x, gy);
    g.lineTo(s.x, s.y + 18);
    g.moveTo(s.x, s.y + 18);
    g.lineTo(s.x - 14, s.y - 6);
    g.moveTo(s.x, s.y + 18);
    g.lineTo(s.x + 14, s.y - 6);
    g.stroke();

    // Rubber band & trajectory preview when dragging
    if (drag.active && bird && !bird.flying) {
      g.strokeStyle = '#6B4423';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(s.x - 12, s.y - 4);
      g.lineTo(bird.x, bird.y);
      g.lineTo(s.x + 12, s.y - 4);
      g.stroke();

      const k = launchK();
      const vx = (s.x - bird.x) * k;
      const vy = (s.y - bird.y) * k;
      for (let i = 1; i <= 13; i++) {
        const t = i * 0.07;
        const px = bird.x + vx * t;
        const py = bird.y + vy * t + 0.5 * GRAV * t * t;
        g.beginPath();
        g.arc(px, py, Math.max(2.5, 5.5 - i * 0.35), 0, Math.PI * 2);
        g.fillStyle = 'rgba(255, 122, 89, 0.75)';
        g.fill();
      }
    }

    // Blocks
    for (const b of blocks) {
      if (b.broken) continue;
      g.fillStyle = b.color;
      g.strokeStyle = 'rgba(74,55,40,0.28)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect(b.x, b.y, b.w, b.h, 6);
      g.fill();
      g.stroke();
    }

    // Smiling Balloon Targets
    for (const t of targets) {
      if (t.popped) continue;
      const bob = Math.sin(now * 0.004 + t.phase) * 3;
      g.save();
      g.translate(t.x, t.y + bob);
      g.fillStyle = t.color;
      g.strokeStyle = 'rgba(74,55,40,0.25)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(0, 0, t.r, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(-5, -2, 2, 0, Math.PI * 2);
      g.arc(5, -2, 2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // Cute Yellow Chick Projectile
    if (bird) {
      g.save();
      g.translate(bird.x, bird.y);
      g.beginPath();
      g.arc(0, 0, bird.r, 0, Math.PI * 2);
      g.fillStyle = '#FFE066';
      g.fill();
      g.lineWidth = 2.6;
      g.strokeStyle = '#D9A61E';
      g.stroke();

      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(-5, -2, 2.3, 0, Math.PI * 2);
      g.arc(5, -2, 2.3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FF7A59';
      g.beginPath();
      g.moveTo(-3, 2);
      g.lineTo(3, 2);
      g.lineTo(0, 7);
      g.closePath();
      g.fill();
      g.restore();
    }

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
    // 細分物理步驟，避免高速飛行時穿過細積木
    const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
    for (let i = 0; i < steps; i++) update(dt / steps);
    render(now);
    rafId = requestAnimationFrame(loop);
  }

  function onDown(e) {
    if (!bird || bird.flying || shotsLeft <= 0) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    if (Math.hypot(px - bird.x, py - bird.y) < 70) {
      drag.active = true;
    }
  }
  function onMove(e) {
    if (!drag.active || !bird) return;
    const rect = canvas.getBoundingClientRect();
    const s = slingPos();
    let dx = (e.clientX - rect.left) - s.x;
    let dy = (e.clientY - rect.top) - s.y;
    const d = Math.hypot(dx, dy);
    if (d > MAX_PULL) { dx = (dx / d) * MAX_PULL; dy = (dy / d) * MAX_PULL; }
    bird.x = s.x + dx;
    bird.y = s.y + dy;
  }
  function onUp() {
    if (!drag.active || !bird) return;
    drag.active = false;
    const s = slingPos();
    const dx = s.x - bird.x;
    const dy = s.y - bird.y;
    if (Math.hypot(dx, dy) > 16) {
      const k = launchK();
      bird.vx = dx * k;
      bird.vy = dy * k;
      bird.flying = true;
      shotsLeft -= 1;
      shotsEl.textContent = shotsLeft;
      ctx.sound.pop();
    } else {
      bird.x = s.x;
      bird.y = s.y;
    }
  }

  function onCancel() {
    if (!drag.active || !bird) return;
    drag.active = false;
    const s = slingPos();
    bird.x = s.x;
    bird.y = s.y;
  }
  function onResize() { resize(); loadLevel(lvlIdx); }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  window.addEventListener('resize', onResize);
  container.querySelector('#sb-exit')?.addEventListener('click', () => { ctx.clearExitHint?.(); ctx.sound.click(); ctx.exitToLobby?.(); });
  againBtn.addEventListener('click', () => { ctx.clearExitHint?.();
    ctx.sound.click();
    if (lvlIdx + 1 >= LEVELS.length && targets.every((t) => t.popped)) {
      score = 0;
      loadLevel(0);
    } else {
      loadLevel(lvlIdx);
    }
  });

  loadLevel(0);
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    clearTimeout(nextTimer);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('resize', onResize);
  };
}
