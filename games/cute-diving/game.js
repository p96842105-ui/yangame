// ============================================================================
// 花式跳水大挑戰 (Cute Diving) — Upgraded to 1–4 Player Turn-Based Competition!
// Pure mouse/touch: Click to jump -> Hold to tuck & spin -> Release to dive!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="cd-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#D6F4FF;touch-action:none;user-select:none;">
      <canvas id="cd-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div id="cd-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🤿 花式跳水大挑戰
      </div>

      <div id="cd-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        點一下起跳！空中「按住」抱膝翻滾，「放開」筆直入水！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#cd-wrap');
  const canvas = container.querySelector('#cd-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#cd-hud');
  const tipEl = container.querySelector('#cd-tip');

  let W = 600, H = 700, dpr = 1;
  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (diver && phase === 'ready') {
      diver.x = boardX() + 26;
      diver.y = boardY() - 24;
    }
  }
  let phase = 'idle'; // idle | ready | air | splash
  let holding = false;
  let diver = null;
  let droplets = [];
  let resultBanner = null;
  let rafId = null, lastTime = 0, nextTimer = null;

  resize();

  function waterY() { return H * 0.78; }
  function boardX() { return Math.max(70, W * 0.22); }
  function boardY() { return Math.max(125, H * 0.24); }

  function resetDiver(player) {
    phase = 'ready';
    holding = false;
    resultBanner = null;
    diver = {
      x: boardX() + 26,
      y: boardY() - 24,
      vx: 0,
      vy: 0,
      angle: 0,
      angVel: 0,
      totalSpin: 0,
      tucked: false,
      color: player ? player.color : '#7DC4F0',
      stroke: player ? player.stroke : '#4B8BB5'
    };
    hudEl.textContent = party.getHUDText();
    tipEl.textContent = `${player.emoji} ${player.name}：點一下起跳！空中按住翻滾，入水前放開！`;
  }

  const party = createPartyController(wrap, ctx, {
    title: '花式跳水大挑戰',
    emoji: '🤿',
    description: '1～4 人輪流上跳台！空中按住加速翻滾、入水前放開筆直壓水花，拼最高跳水總分！',
    defaultPlayers: 1,
    defaultRounds: 3,
    roundOptions: [2, 3, 5],
    onStartTurn(player) {
      resetDiver(player);
    }
  });

  function jump() {
    phase = 'air';
    resultBanner = null;
    diver.vx = clamp((W * 0.56 - diver.x) / 1.55, 70, 190);
    diver.vy = -310;
    diver.angVel = 1.6;
    ctx.sound.pop();
    tipEl.textContent = '空中按住螢幕加速翻滾，落水前放開身體筆直入水！';
  }

  function makeSplash(x, y, size) {
    const count = Math.floor(14 + size * 30);
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const sp = (90 + Math.random() * 210) * (0.6 + size * 0.9);
      droplets.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3.5 + Math.random() * 5, life: 0.75 });
    }
  }

  function update(dt) {
    if (phase === 'air' && diver) {
      diver.tucked = holding;
      diver.vy += 470 * dt;
      diver.x += diver.vx * dt;
      diver.y += diver.vy * dt;

      const targetSpin = holding ? 9.2 : 1.1;
      diver.angVel += (targetSpin - diver.angVel) * Math.min(1, dt * 8);
      diver.angle += diver.angVel * dt;
      diver.totalSpin += diver.angVel * dt;

      if (diver.y >= waterY()) {
        phase = 'splash';
        const norm = ((diver.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const distHead = Math.abs(norm - Math.PI);
        const distFeet = Math.min(norm, Math.PI * 2 - norm);
        const err = Math.min(distHead, distFeet);
        const accuracy = clamp(1 - err / (Math.PI * 0.5), 0, 1);

        const flipsCount = Math.floor(diver.totalSpin / (Math.PI * 2));
        const stylePts = Math.round(accuracy * 100);
        const flipBonus = flipsCount * 35;
        const roundScore = accuracy > 0.35 ? stylePts + flipBonus : Math.round(accuracy * 30);

        makeSplash(diver.x, waterY(), 1 - accuracy);
        const p = party.currentPlayer();

        let verdict = '💥 肚皮大拍水！';
        if (accuracy >= 0.86) { verdict = `✨ 完美壓水花！${flipsCount} 圈！`; ctx.sound.win(); }
        else if (accuracy >= 0.6) { verdict = `👍 漂亮入水！${flipsCount} 圈`; ctx.sound.bigEat(); }
        else { ctx.sound.gameOver(); }

        resultBanner = { text: verdict, score: `+${roundScore} 分`, life: 1.4 };
        clearTimeout(nextTimer);
        nextTimer = setTimeout(() => {
          party.finishTurn(roundScore, `🤿 ${p.emoji} ${p.short} ${verdict}（+${roundScore} 分）`);
          hudEl.textContent = party.getHUDText();
        }, 1350);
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

  function drawPenguin(d) {
    g.save();
    g.translate(d.x, d.y);
    g.rotate(d.angle);

    const rx = d.tucked ? 18 : 15;
    const ry = d.tucked ? 19 : 26;

    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = d.color;
    g.fill();
    g.lineWidth = 2.6;
    g.strokeStyle = d.stroke;
    g.stroke();

    g.beginPath();
    g.ellipse(0, 3, rx * 0.65, ry * 0.62, 0, 0, Math.PI * 2);
    g.fillStyle = '#FFFDF7';
    g.fill();

    g.fillStyle = '#FFD166';
    g.strokeStyle = '#C9961A';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(-5, -ry * 0.35, 5, 0, Math.PI * 2);
    g.arc(5, -ry * 0.35, 5, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    g.fillStyle = '#FF9F5A';
    g.beginPath();
    g.moveTo(-4, -ry * 0.14);
    g.lineTo(4, -ry * 0.14);
    g.lineTo(0, -ry * 0.14 + 6);
    g.closePath();
    g.fill();

    g.restore();
  }

  function render(now) {
    const sky = g.createLinearGradient(0, 0, 0, waterY());
    sky.addColorStop(0, '#BDE8FF');
    sky.addColorStop(1, '#FFF8EE');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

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

    if (diver && (phase === 'ready' || phase === 'air')) {
      drawPenguin(diver);
    }

    const wy = waterY();
    const pool = g.createLinearGradient(0, wy, 0, H);
    pool.addColorStop(0, '#5AD2E6');
    pool.addColorStop(1, '#2FA8C4');
    g.fillStyle = pool;
    g.fillRect(0, wy, W, H - wy);

    g.fillStyle = 'rgba(255,255,255,0.45)';
    for (let wx = 0; wx < W + 40; wx += 40) {
      const oy = Math.sin(now * 0.004 + wx * 0.05) * 3;
      g.beginPath();
      g.arc(wx, wy + oy, 12, Math.PI, 0);
      g.fill();
    }

    for (const d of droplets) {
      g.globalAlpha = Math.max(0, d.life / 0.75);
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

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
  }
  function onUp() { holding = false; }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('resize', resize);

  party.showSetup();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    clearTimeout(nextTimer);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    window.removeEventListener('resize', resize);
  };
}
