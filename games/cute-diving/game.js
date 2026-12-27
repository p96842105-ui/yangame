// ============================================================================
// 花式跳水大挑戰 (Cute Diving) — Angular Momentum Tuck-Spin & Vertical Entry!
// Tap to jump -> Hold to tuck & spin fast -> Release to straighten for 10/10!
// ============================================================================

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

export function mount(container, ctx) {
  let best = ctx.getBest(0);

  container.innerHTML = `
    <div id="cd-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#D6F4FF;touch-action:none;user-select:none;">
      <canvas id="cd-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.9);backdrop-filter:blur(8px);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🤿 <span id="cd-score">0</span>分</span>
        <span style="opacity:0.35">·</span>
        <span>翻滾 <span id="cd-flips">0</span>圈</span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="cd-best">${best}</span></span>
      </div>

      <div id="cd-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        點擊跳水！空中「按住」抱膝翻滾，「放開」筆直入水！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#cd-wrap');
  const canvas = container.querySelector('#cd-canvas');
  const g = canvas.getContext('2d');
  const scoreEl = container.querySelector('#cd-score');
  const flipsEl = container.querySelector('#cd-flips');
  const bestEl = container.querySelector('#cd-best');
  const tipEl = container.querySelector('#cd-tip');

  let W = 600, H = 700, dpr = 1;
  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let phase = 'ready'; // ready | air | splash
  let holding = false;
  let diver = null;
  let droplets = [];
  let resultBanner = null;
  let rafId = null, lastTime = 0, resetTimer = null;

  function waterY() { return H * 0.78; }
  function boardX() { return Math.max(70, W * 0.22); }
  function boardY() { return Math.max(125, H * 0.24); }

  function resetRound() {
    phase = 'ready';
    holding = false;
    diver = {
      x: boardX() + 26,
      y: boardY() - 24,
      vx: 0,
      vy: 0,
      angle: 0, // 0 = upright, PI = headfirst dive!
      angVel: 0,
      totalSpin: 0,
      tucked: false
    };
    flipsEl.textContent = '0';
    tipEl.textContent = '點擊畫面起跳！空中按住翻滾，放開對準頭朝下入水！';
  }

  function jump() {
    phase = 'air';
    resultBanner = null;
    diver.vx = clamp((W * 0.56 - diver.x) / 1.55, 70, 190);
    diver.vy = -310;
    diver.angVel = 1.6;
    ctx.sound.pop();
    tipEl.textContent = '空中按住螢幕加速翻滾，入水前放開身體筆直插水！';
  }

  function makeSplash(x, y, size) {
    const count = Math.floor(14 + size * 30);
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const sp = (90 + Math.random() * 210) * (0.6 + size * 0.9);
      droplets.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 3.5 + Math.random() * 5,
        life: 0.75
      });
    }
  }

  function update(dt) {
    if (phase === 'air') {
      diver.tucked = holding;
      diver.vy += 470 * dt;
      diver.x += diver.vx * dt;
      diver.y += diver.vy * dt;

      const targetSpin = holding ? 9.2 : 1.1;
      diver.angVel += (targetSpin - diver.angVel) * Math.min(1, dt * 8);
      diver.angle += diver.angVel * dt;
      diver.totalSpin += diver.angVel * dt;

      const flips = Math.floor(diver.totalSpin / (Math.PI * 2));
      flipsEl.textContent = flips;

      if (diver.y >= waterY()) {
        phase = 'splash';
        // Evaluate entry angle! Best is headfirst (PI) or feetfirst (0), worst is belly flop (PI/2 or 3PI/2)
        const norm = ((diver.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const distHead = Math.abs(norm - Math.PI);
        const distFeet = Math.min(norm, Math.PI * 2 - norm);
        const err = Math.min(distHead, distFeet); // 0 = vertical, PI/2 = flat belly flop!
        const accuracy = clamp(1 - err / (Math.PI * 0.5), 0, 1);

        const flipsCount = Math.floor(diver.totalSpin / (Math.PI * 2));
        const stylePts = Math.round(accuracy * 100);
        const flipBonus = flipsCount * 35;
        const roundScore = accuracy > 0.35 ? stylePts + flipBonus : Math.round(accuracy * 30);

        scoreEl.textContent = roundScore;
        if (roundScore > best) {
          best = roundScore;
          ctx.setBest(best);
          bestEl.textContent = best;
        }

        const splashFactor = 1 - accuracy;
        makeSplash(diver.x, waterY(), splashFactor);

        let verdict = '💥 肚皮大拍水！';
        if (accuracy >= 0.86) {
          verdict = `✨ 完美壓水花！${flipsCount} 圈翻滾！`;
          ctx.sound.win();
        } else if (accuracy >= 0.6) {
          verdict = `👍 漂亮入水！${flipsCount} 圈翻滾`;
          ctx.sound.bigEat();
        } else {
          ctx.sound.gameOver();
        }

        resultBanner = { text: verdict, score: `${roundScore} 分`, life: 2.0 };
        tipEl.textContent = '點擊畫面再跳一次！';

        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          if (phase === 'splash') resetRound();
        }, 2100);
      }
    }

    for (let i = droplets.length - 1; i >= 0; i--) {
      const d = droplets[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 580 * dt;
      d.life -= dt;
      if (d.life <= 0) droplets.splice(i, 1);
    }
    if (resultBanner) {
      resultBanner.life -= dt;
      if (resultBanner.life <= 0) resultBanner = null;
    }
  }

  function drawPenguin(x, y, angle, tucked) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);

    const rx = tucked ? 18 : 15;
    const ry = tucked ? 19 : 26;

    // Body
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = '#7DC4F0';
    g.fill();
    g.lineWidth = 2.6;
    g.strokeStyle = '#4B8BB5';
    g.stroke();

    // Cream tummy
    g.beginPath();
    g.ellipse(0, 3, rx * 0.65, ry * 0.62, 0, 0, Math.PI * 2);
    g.fillStyle = '#FFFDF7';
    g.fill();

    // Yellow goggles
    g.fillStyle = '#FFD166';
    g.strokeStyle = '#C9961A';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(-5, -ry * 0.35, 5, 0, Math.PI * 2);
    g.arc(5, -ry * 0.35, 5, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Cute beak
    g.fillStyle = '#FF9F5A';
    g.beginPath();
    g.moveTo(-4, -ry * 0.14);
    g.lineTo(4, -ry * 0.14);
    g.lineTo(0, -ry * 0.14 + 6);
    g.closePath();
    g.fill();

    // Flippers
    g.fillStyle = '#62B1E3';
    g.beginPath();
    g.ellipse(-rx - 2, tucked ? 2 : -4, 4, tucked ? 8 : 11, tucked ? 0.5 : -0.4, 0, Math.PI * 2);
    g.ellipse(rx + 2, tucked ? 2 : -4, 4, tucked ? 8 : 11, tucked ? -0.5 : 0.4, 0, Math.PI * 2);
    g.fill();

    g.restore();
  }

  function render(now) {
    const sky = g.createLinearGradient(0, 0, 0, waterY());
    sky.addColorStop(0, '#BDE8FF');
    sky.addColorStop(1, '#FFF8EE');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Diving tower & springboard
    const bx = boardX(), by = boardY();
    g.fillStyle = '#F2DFC6';
    g.fillRect(bx - 48, by, 34, waterY() - by);
    g.fillStyle = '#FF9AA2';
    g.strokeStyle = '#DF5A3A';
    g.lineWidth = 2.5;
    g.beginPath();
    g.roundRect(bx - 40, by - 8, 86, 14, 7);
    g.fill();
    g.stroke();

    // Diver
    if (phase !== 'splash') {
      drawPenguin(diver.x, diver.y, diver.angle, diver.tucked);
    }

    // Sparkling Aqua Pool
    const wy = waterY();
    const pool = g.createLinearGradient(0, wy, 0, H);
    pool.addColorStop(0, '#5AD2E6');
    pool.addColorStop(1, '#2FA8C4');
    g.fillStyle = pool;
    g.fillRect(0, wy, W, H - wy);

    // Gentle wave top
    g.fillStyle = 'rgba(255,255,255,0.45)';
    for (let wx = 0; wx < W + 40; wx += 40) {
      const oy = Math.sin(now * 0.004 + wx * 0.05) * 3;
      g.beginPath();
      g.arc(wx, wy + oy, 12, Math.PI, 0);
      g.fill();
    }

    // Droplets
    for (const d of droplets) {
      g.globalAlpha = Math.max(0, d.life / 0.75);
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    // Result Judge Card
    if (resultBanner) {
      g.save();
      g.fillStyle = 'rgba(255,255,255,0.94)';
      g.strokeStyle = '#FFD166';
      g.lineWidth = 3;
      const bw = Math.min(300, W - 40);
      g.beginPath();
      g.roundRect((W - bw) / 2, H * 0.34, bw, 86, 20);
      g.fill();
      g.stroke();

      g.fillStyle = '#4A3728';
      g.font = '700 18px Noto Sans TC, sans-serif';
      g.textAlign = 'center';
      g.fillText(resultBanner.text, W / 2, H * 0.34 + 34);
      g.fillStyle = '#FF7A59';
      g.font = '700 24px Fredoka, sans-serif';
      g.fillText(resultBanner.score, W / 2, H * 0.34 + 68);
      g.restore();
    }
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render(now);
    rafId = requestAnimationFrame(loop);
  }

  function onDown(e) {
    if (e.target !== canvas) return;
    if (phase === 'ready') jump();
    else if (phase === 'air') holding = true;
    else if (phase === 'splash') { clearTimeout(resetTimer); resetRound(); }
  }
  function onUp() { holding = false; }
  function onKeyDown(e) {
    if (e.code === 'Space') {
      e.preventDefault();
      if (phase === 'ready') jump();
      else if (phase === 'air') holding = true;
      else if (phase === 'splash') { clearTimeout(resetTimer); resetRound(); }
    }
  }
  function onKeyUp(e) { if (e.code === 'Space') holding = false; }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', () => { resize(); if (phase === 'ready') resetRound(); });

  resetRound();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    clearTimeout(resetTimer);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
