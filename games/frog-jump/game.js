// ============================================================================
// 荷葉跳跳樂 (Frog Jump) — 1–4 Player Classic Hold-to-Charge Jump!
// Hold mouse/screen to squish & charge, release to leap onto the next lily pad!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

function rand(min, max) { return min + Math.random() * (max - min); }

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="fj-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#CCF3EE;touch-action:none;user-select:none;">
      <canvas id="fj-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div id="fj-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🐸 荷葉跳跳樂
      </div>

      <div id="fj-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        按住畫面蓄力，放開讓小青蛙跳到下一片荷葉！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#fj-wrap');
  const canvas = container.querySelector('#fj-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#fj-hud');
  const tipEl = container.querySelector('#fj-tip');

  let W = 800, H = 560, dpr = 1;
  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (frog && (phase === 'ready' || phase === 'charging')) {
      frog.y = pondY() - 14;
    }
  }
  let phase = 'idle'; // idle | ready | charging | jumping | splash
  let charge = 0;
  let pads = [];
  let frog = null;
  let camX = 0;
  let turnPts = 0;
  let combo = 0;
  let particles = [];
  let rafId = null, lastTime = 0, nextTimer = null;

  resize();

  function pondY() { return H * 0.68; }

  function spawnNextPad() {
    const last = pads[pads.length - 1];
    const gap = rand(110, Math.min(260, W * 0.44));
    const r = rand(36, 52);
    pads.push({ x: last.x + gap, r, centerHit: false });
  }

  function resetTurn(player) {
    pads = [{ x: 140, r: 50, centerHit: false }];
    spawnNextPad();
    spawnNextPad();
    frog = { x: 140, y: pondY() - 14, vx: 0, vy: 0, startX: 140 };
    camX = 0;
    charge = 0;
    turnPts = 0;
    combo = 0;
    phase = 'ready';
    hudEl.textContent = `${party.getHUDText()} · 本輪 +0`;
    tipEl.textContent = `${player.emoji} ${player.name}：按住蓄力、放開起跳！落水就換下一位！`;
  }

  const party = createPartyController(wrap, ctx, {
    title: '荷葉跳跳樂',
    emoji: '🐸',
    description: '純「按住蓄力／放開起跳」！跳到荷葉正中央連擊加倍，掉進水裡就結束本回合！',
    defaultPlayers: 1,
    defaultRounds: 3,
    roundOptions: [2, 3, 5],
    onStartTurn(player) {
      resetTurn(player);
    }
  });

  function burst(x, y, color) {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 160;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3.5 + Math.random() * 4, color, life: 0.55 });
    }
  }

  function update(dt) {
    if (phase === 'charging') {
      charge = Math.min(1, charge + dt * 0.95);
    } else if (phase === 'jumping') {
      frog.vy += 1100 * dt;
      frog.x += frog.vx * dt;
      frog.y += frog.vy * dt;

      if (frog.y >= pondY() - 14) {
        frog.y = pondY() - 14;
        // Check landing on any pad
        let landed = null;
        for (const pad of pads) {
          if (Math.abs(frog.x - pad.x) <= pad.r + 6) {
            landed = pad;
            break;
          }
        }
        if (landed && landed.x > frog.startX + 10) {
          const distCenter = Math.abs(frog.x - landed.x);
          const isPerfect = distCenter < 14;
          combo = isPerfect ? combo + 1 : 0;
          const pts = isPerfect ? 20 + combo * 10 : 10;
          turnPts += pts;
          if (isPerfect) {
            ctx.sound.win();
            burst(frog.x, frog.y, '#FFD166');
            tipEl.textContent = `✨ 跳中正中央！+${pts} 分（連擊 ×${combo}）`;
          } else {
            ctx.sound.pop();
            burst(frog.x, frog.y, '#9EE6CF');
            tipEl.textContent = `👍 穩穩著陸！+${pts} 分，繼續跳！`;
          }
          hudEl.textContent = `${party.getHUDText()} · 本輪 +${turnPts}`;
          frog.startX = landed.x;
          phase = 'ready';
          charge = 0;
          while (pads[pads.length - 1].x < frog.x + W) spawnNextPad();
          pads = pads.filter((p) => p.x > frog.x - 300);
        } else if (landed) {
          // Stayed on same pad (tiny jump)
          phase = 'ready';
          charge = 0;
        } else {
          // Fell in pond!
          phase = 'splash';
          ctx.sound.gameOver();
          burst(frog.x, pondY(), '#FFFFFF');
          const p = party.currentPlayer();
          tipEl.textContent = `💦 撲通落水！${p.short} 本回合共得 ${turnPts} 分！`;
          clearTimeout(nextTimer);
          nextTimer = setTimeout(() => {
            party.finishTurn(turnPts, `🐸 ${p.emoji} ${p.short} 跳出了 +${turnPts} 分！`);
            hudEl.textContent = party.getHUDText();
          }, 950);
        }
      }
    }

    if (frog) {
      const targetCam = frog.x - Math.min(180, W * 0.28);
      camX += (targetCam - camX) * Math.min(1, dt * 6);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function render() {
    const py = pondY();
    const sky = g.createLinearGradient(0, 0, 0, py);
    sky.addColorStop(0, '#D7F3FF');
    sky.addColorStop(1, '#FFF9EE');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, py);

    const water = g.createLinearGradient(0, py, 0, H);
    water.addColorStop(0, '#8EE3DC');
    water.addColorStop(1, '#58C4BE');
    g.fillStyle = water;
    g.fillRect(0, py, W, H - py);

    g.save();
    g.translate(-camX, 0);

    // Lily pads
    for (const pad of pads) {
      g.beginPath();
      g.ellipse(pad.x, py + 4, pad.r, 15, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(30, 120, 100, 0.22)';
      g.fill();

      g.beginPath();
      g.ellipse(pad.x, py, pad.r, 14, 0, 0, Math.PI * 2);
      g.fillStyle = '#7ED989';
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#4AA857';
      g.stroke();

      // Center bullseye dot
      g.beginPath();
      g.ellipse(pad.x, py, 8, 3, 0, 0, Math.PI * 2);
      g.fillStyle = '#FFE680';
      g.fill();
    }

    // Cute Frog
    if (frog && phase !== 'splash') {
      const p = party.currentPlayer();
      const sqX = 1 + charge * 0.35;
      const sqY = 1 - charge * 0.38;
      g.save();
      g.translate(frog.x, frog.y + charge * 8);
      g.scale(sqX, sqY);

      g.beginPath();
      g.arc(0, 0, 20, 0, Math.PI * 2);
      g.fillStyle = p ? p.color : '#6ED4B4';
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = p ? p.stroke : '#219E7D';
      g.stroke();

      // Frog eyes
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(-8, -14, 6, 0, Math.PI * 2);
      g.arc(8, -14, 6, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(-7, -14, 2.8, 0, Math.PI * 2);
      g.arc(9, -14, 2.8, 0, Math.PI * 2);
      g.fill();

      g.restore();

      // Charge power bar underneath frog
      if (phase === 'charging') {
        g.fillStyle = 'rgba(255,255,255,0.96)';
        g.beginPath();
        g.roundRect(frog.x - 32, py + 24, 64, 10, 5);
        g.fill();
        g.fillStyle = '#FF7A59';
        g.beginPath();
        g.roundRect(frog.x - 30, py + 26, 60 * charge, 6, 3);
        g.fill();
      }
    }

    for (const pt of particles) {
      g.globalAlpha = Math.max(0, pt.life / 0.55);
      g.fillStyle = pt.color;
      g.beginPath();
      g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function onDown(e) {
    if (e.target !== canvas || phase !== 'ready') return;
    phase = 'charging';
    charge = 0.05;
  }
  function onUp() {
    if (phase !== 'charging') return;
    phase = 'jumping';
    frog.vx = 140 + charge * 360;
    frog.vy = -(360 + charge * 260);
    ctx.sound.pop();
  }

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
