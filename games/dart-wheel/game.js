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
    // Carnival sunburst pastel background
    const bg = g.createRadialGradient(W / 2, H * 0.48, 20, W / 2, H * 0.48, Math.max(W, H) * 0.8);
    bg.addColorStop(0, '#FFFDF5');
    bg.addColorStop(0.55, '#E4F3FF');
    bg.addColorStop(1, '#FCE7F0');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const c = boardCenter();
    const R = boardRadius();

    // Soft rotating-style sunburst rays behind the board
    g.save();
    g.translate(c.x, c.y);
    const rayCount = 16;
    const maxR = Math.hypot(W, H);
    for (let i = 0; i < rayCount; i++) {
      if (i % 2 !== 0) continue;
      const a0 = (i / rayCount) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / rayCount;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, maxR, a0, a1);
      g.closePath();
      g.fillStyle = 'rgba(255, 255, 255, 0.34)';
      g.fill();
    }
    g.restore();

    // Soft cabinet drop shadow under dartboard
    g.beginPath();
    g.arc(c.x, c.y + 10, R + 16, 0, Math.PI * 2);
    g.fillStyle = 'rgba(92, 62, 42, 0.16)';
    g.fill();

    // Glossy outer wood/brass rim
    const rimGrad = g.createLinearGradient(c.x - R, c.y - R, c.x + R, c.y + R);
    rimGrad.addColorStop(0, '#F7D294');
    rimGrad.addColorStop(0.5, '#D99E57');
    rimGrad.addColorStop(1, '#B37835');
    g.beginPath();
    g.arc(c.x, c.y, R + 14, 0, Math.PI * 2);
    g.fillStyle = rimGrad;
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#FFF4DC';
    g.stroke();

    // 6 crisp pastel target rings (outer -> inner)
    const rings = [
      { r: R,        pts: '15', fill: '#E3F2FF', stroke: '#8ABBF2', textCol: '#2D6099' },
      { r: R * 0.80, pts: '25', fill: '#FFFFFF', stroke: '#DCE6F0', textCol: '#5B6E80' },
      { r: R * 0.62, pts: '40', fill: '#E0F9F0', stroke: '#62CBA6', textCol: '#176E50' },
      { r: R * 0.44, pts: '60', fill: '#FFE7EE', stroke: '#F28AA8', textCol: '#A62B50' },
      { r: R * 0.28, pts: '80', fill: '#FFF5D6', stroke: '#F0BC4D', textCol: '#996400' },
      { r: R * 0.14, pts: '100', fill: '#FF6B7D', stroke: '#C9384D', textCol: '#FFFFFF' }
    ];
    for (const rg of rings) {
      g.beginPath();
      g.arc(c.x, c.y, rg.r, 0, Math.PI * 2);
      g.fillStyle = rg.fill;
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = rg.stroke;
      g.stroke();
    }

    // Subtle wedge spokes
    g.save();
    g.translate(c.x, c.y);
    g.strokeStyle = 'rgba(74, 55, 40, 0.08)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath();
      g.moveTo(Math.cos(a) * R * 0.14, Math.sin(a) * R * 0.14);
      g.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      g.stroke();
    }
    g.restore();

    // Score labels right inside rings
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 11px Fredoka, sans-serif';
    for (let i = 0; i < rings.length; i++) {
      const cur = rings[i];
      const next = rings[i + 1];
      g.fillStyle = cur.textCol;
      if (!next) {
        g.font = '700 12px Fredoka, sans-serif';
        g.fillText('100', c.x, c.y);
      } else {
        const midR = (cur.r + next.r) / 2;
        g.fillText(cur.pts, c.x, c.y + midR);
      }
    }

    // Cute brass studs around outer rim
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.arc(c.x + Math.cos(a) * (R + 7), c.y + Math.sin(a) * (R + 7), 3, 0, Math.PI * 2);
      g.fillStyle = '#FFF3D1';
      g.fill();
    }

    // Stuck 3D feathered darts from this turn
    for (const s of shots) {
      g.save();
      g.translate(s.x, s.y);
      // Contact shadow
      g.beginPath();
      g.ellipse(4, 6, 7, 4, 0.3, 0, Math.PI * 2);
      g.fillStyle = 'rgba(74, 55, 40, 0.22)';
      g.fill();
      // Dart pin shaft
      g.strokeStyle = '#5A4A3E';
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(14, -14);
      g.stroke();
      // Feathered tail fins
      g.fillStyle = s.color;
      g.strokeStyle = '#FFFFFF';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(11, -11);
      g.lineTo(22, -16);
      g.lineTo(18, -8);
      g.closePath();
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(11, -11);
      g.lineTo(16, -22);
      g.lineTo(8, -18);
      g.closePath();
      g.fill();
      g.stroke();
      // Tip dot
      g.beginPath();
      g.arc(0, 0, 4.5, 0, Math.PI * 2);
      g.fillStyle = '#FFFFFF';
      g.fill();
      g.fillStyle = s.color;
      g.beginPath();
      g.arc(0, 0, 2.8, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // Crisp moving crosshair
    if (phase === 'aiming') {
      const ch = crosshairPos();
      g.save();
      g.translate(ch.x, ch.y);
      g.strokeStyle = '#FFFFFF';
      g.lineWidth = 5.5;
      g.beginPath();
      g.arc(0, 0, 17, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#3E2E22';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, 17, 0, Math.PI * 2);
      g.moveTo(-26, 0); g.lineTo(-9, 0);
      g.moveTo(9, 0); g.lineTo(26, 0);
      g.moveTo(0, -26); g.lineTo(0, -9);
      g.moveTo(0, 9); g.lineTo(0, 26);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, 4.5, 0, Math.PI * 2);
      g.fillStyle = '#FF5E48';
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
      g.lineWidth = 4;
      g.strokeStyle = '#FFFFFF';
      g.strokeText(floatMsg.text, floatMsg.x, floatMsg.y);
      g.fillStyle = '#FF5E48';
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
    if (d <= R * 0.14) { pts = 100; label = '🎯 +100 紅心!!'; ctx.sound.win(); }
    else if (d <= R * 0.28) { pts = 80; label = '+80 超準！'; ctx.sound.win(); }
    else if (d <= R * 0.44) { pts = 60; label = '+60 漂亮！'; ctx.sound.bigEat(); }
    else if (d <= R * 0.62) { pts = 40; label = '+40'; ctx.sound.pop(); }
    else if (d <= R * 0.80) { pts = 25; label = '+25'; ctx.sound.click(); }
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
