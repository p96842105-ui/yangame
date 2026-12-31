// ============================================================================
// 轉盤神射手 (Dart Wheel) — 1–4 Player Pure 1-Click Timing Judgment!
// Crosshair sweeps across the cute target — click 3 times per turn to hit bullseye!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="dw-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#E9F5FF;touch-action:none;user-select:none;">
      <canvas id="dw-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div id="dw-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🎯 轉盤神射手
      </div>

      <div id="dw-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        準心經過正中央金色紅心時「點一下」射出飛鏢！每輪 3 鏢！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#dw-wrap');
  const canvas = container.querySelector('#dw-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#dw-hud');
  const tipEl = container.querySelector('#dw-tip');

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

  let phase = 'idle'; // idle | aiming | done
  let dartsLeft = 3;
  let turnPts = 0;
  let shots = [];
  let tPhase = 0;
  let speed = 2.6;
  let particles = [];
  let floatMsg = null;
  let rafId = null, lastTime = 0, nextTimer = null;

  function boardRadius() { return Math.min(W, H) * 0.31; }
  function boardCenter() { return { x: W / 2, y: H * 0.5 }; }

  const party = createPartyController(wrap, ctx, {
    title: '轉盤神射手',
    emoji: '🎯',
    description: '純「單點一下」時機判斷！準心在靶面上來回畫 8 字擺動，每回合射 3 鏢，射中紅心直接 +100 分！',
    defaultPlayers: 1,
    defaultRounds: 3,
    roundOptions: [2, 3, 5],
    onStartTurn(player, pState) {
      dartsLeft = 3;
      turnPts = 0;
      shots = [];
      tPhase = Math.random() * Math.PI * 2;
      speed = 2.4 + (pState.round - 1) * 0.45;
      phase = 'aiming';
      hudEl.textContent = `${party.getHUDText()} · 剩 ${dartsLeft} 鏢`;
      tipEl.textContent = `${player.emoji} ${player.name}：對準金色紅心點一下發射！`;
    }
  });

  function crosshairPos() {
    const c = boardCenter();
    const R = boardRadius() * 0.96;
    // Smooth figure-8 sweep across center!
    return {
      x: c.x + Math.sin(tPhase) * R,
      y: c.y + Math.sin(tPhase * 2) * (R * 0.55)
    };
  }

  function burst(x, y, color) {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 170;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3.5 + Math.random() * 4, color, life: 0.5 });
    }
  }

  function update(dt) {
    if (phase === 'aiming') {
      tPhase += speed * dt;
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    if (floatMsg) {
      floatMsg.y -= 35 * dt;
      floatMsg.life -= dt;
      if (floatMsg.life <= 0) floatMsg = null;
    }
  }

  function render() {
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#E3F4FF');
    bg.addColorStop(1, '#FFF0F5');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const c = boardCenter();
    const R = boardRadius();

    // Cute pastel dartboard rings
    const rings = [
      { r: R, col: '#FFFFFF', stroke: '#E4C9A8' },
      { r: R * 0.88, col: '#72C8F0' },
      { r: R * 0.64, col: '#FFFFFF' },
      { r: R * 0.40, col: '#FF8FAB' },
      { r: R * 0.17, col: '#FFD166', stroke: '#D99B26' }
    ];
    for (const rg of rings) {
      g.beginPath();
      g.arc(c.x, c.y, rg.r, 0, Math.PI * 2);
      g.fillStyle = rg.col;
      g.fill();
      if (rg.stroke) {
        g.lineWidth = 4;
        g.strokeStyle = rg.stroke;
        g.stroke();
      }
    }

    // Stuck darts from this turn
    for (const s of shots) {
      g.beginPath();
      g.arc(s.x, s.y, 9, 0, Math.PI * 2);
      g.fillStyle = s.color;
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
    }

    // Moving crosshair
    if (phase === 'aiming') {
      const ch = crosshairPos();
      g.save();
      g.translate(ch.x, ch.y);
      g.strokeStyle = '#4A3728';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, 16, 0, Math.PI * 2);
      g.moveTo(-24, 0); g.lineTo(-8, 0);
      g.moveTo(8, 0); g.lineTo(24, 0);
      g.moveTo(0, -24); g.lineTo(0, -8);
      g.moveTo(0, 8); g.lineTo(0, 24);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, 4, 0, Math.PI * 2);
      g.fillStyle = '#FF7A59';
      g.fill();
      g.restore();
    }

    for (const pt of particles) {
      g.globalAlpha = Math.max(0, pt.life / 0.5);
      g.fillStyle = pt.color;
      g.beginPath();
      g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    if (floatMsg) {
      g.globalAlpha = Math.max(0, floatMsg.life);
      g.font = '700 22px Fredoka, Noto Sans TC, sans-serif';
      g.textAlign = 'center';
      g.fillStyle = '#FF7A59';
      g.fillText(floatMsg.text, floatMsg.x, floatMsg.y);
      g.globalAlpha = 1;
    }
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function onDown(e) {
    if (e.target !== canvas || phase !== 'aiming') return;
    const ch = crosshairPos();
    const c = boardCenter();
    const R = boardRadius();
    const d = Math.hypot(ch.x - c.x, ch.y - c.y);

    let pts = 10;
    let label = '+10';
    if (d <= R * 0.17) { pts = 100; label = '🎯 +100 紅心!!'; ctx.sound.win(); }
    else if (d <= R * 0.40) { pts = 60; label = '+60 漂亮！'; ctx.sound.bigEat(); }
    else if (d <= R * 0.64) { pts = 35; label = '+35'; ctx.sound.pop(); }
    else { pts = 15; label = '+15'; ctx.sound.click(); }

    const p = party.currentPlayer();
    shots.push({ x: ch.x, y: ch.y, color: p.color });
    burst(ch.x, ch.y, pts >= 100 ? '#FFD166' : p.color);
    floatMsg = { x: ch.x, y: ch.y - 16, text: label, life: 0.9 };

    turnPts += pts;
    dartsLeft -= 1;
    hudEl.textContent = `${party.getHUDText()} · 剩 ${dartsLeft} 鏢`;

    if (dartsLeft <= 0) {
      phase = 'done';
      clearTimeout(nextTimer);
      nextTimer = setTimeout(() => {
        party.finishTurn(turnPts, `🎯 ${p.emoji} ${p.short} 三鏢共射出 +${turnPts} 分！`);
        hudEl.textContent = party.getHUDText();
      }, 950);
    }
  }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('resize', resize);

  party.showSetup();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    clearTimeout(nextTimer);
    window.removeEventListener('resize', resize);
  };
}
