// ============================================================================
// 膽小鬼氣球充氣機 (Balloon Pump) — 1–4 Player Pure Hold & Release Party Game!
// Hold mouse/screen to inflate the cute balloon -> higher score, higher risk!
// Release in time to bank your points — if it POPS, 0 points for the round!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="bp-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF5EC;touch-action:none;user-select:none;">
      <canvas id="bp-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div id="bp-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🎈 膽小鬼氣球充氣機
      </div>

      <div id="bp-tip" style="position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:8px 18px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        按住畫面幫氣球打氣！放開立刻得分，充爆就 0 分！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#bp-wrap');
  const canvas = container.querySelector('#bp-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#bp-hud');
  const tipEl = container.querySelector('#bp-tip');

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

  let phase = 'idle'; // idle | ready | pumping | popped | banked
  let fill = 0; // normalized 0..1+ independent of screen size
  let size = 48; // visual radius derived from fill & screen size
  let burstLimit = 0.8; // normalized threshold
  let currentPts = 0;
  let particles = [];
  let rafId = null, lastTime = 0, nextTimer = null;

  function calcSize() {
    const minR = Math.max(36, Math.min(W, H) * 0.11);
    const maxR = Math.min(W, H) * 0.36;
    return minR + fill * (maxR - minR);
  }

  const party = createPartyController(wrap, ctx, {
    title: '膽小鬼氣球充氣機',
    emoji: '🎈',
    description: '純「按住／放開」心理戰！按住幫氣球充氣越脹越大越拿高分，但充爆就直接 0 分！',
    defaultPlayers: 1,
    defaultRounds: 5,
    roundOptions: [3, 5],
    onStartTurn(player) {
      fill = 0;
      size = calcSize();
      // Random hidden burst threshold (normalized 0.38..1.0) so every screen size is fair!
      burstLimit = 0.38 + Math.random() * 0.62;
      currentPts = 0;
      phase = 'ready';
      hudEl.textContent = party.getHUDText();
      tipEl.textContent = `${player.emoji} ${player.name}：按住螢幕開始充氣，放開就收分！`;
    }
  });

  function explode(x, y, color) {
    for (let i = 0; i < 28; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 80 + Math.random() * 260;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 6, color, life: 0.7 });
    }
  }

  function update(dt) {
    if (phase === 'pumping') {
      fill += (0.34 + fill * 0.35) * dt;
      size = calcSize();
      currentPts = Math.round(fill * 200);
      if (fill >= burstLimit) {
        phase = 'popped';
        const p = party.currentPlayer();
        ctx.sound.gameOver();
        explode(W / 2, H * 0.48, p.color);
        tipEl.textContent = `💥 砰！！爆掉啦！${p.short} 本回合 0 分！`;
        clearTimeout(nextTimer);
        nextTimer = setTimeout(() => {
          party.finishTurn(0, `💥 ${p.emoji} ${p.short} 貪心充爆了（0 分）！`);
          hudEl.textContent = party.getHUDText();
        }, 1050);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function render(now) {
    g.clearRect(0, 0, W, H);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFF5EC');
    bg.addColorStop(1, '#FFE8F0');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const p = party.currentPlayer();
    const cx = W / 2;
    const cy = H * 0.48;

    if (p && phase !== 'popped' && phase !== 'idle') {
      size = calcSize();
      const dangerRatio = Math.max(0, fill / Math.max(0.01, burstLimit));
      const shake = phase === 'pumping' && dangerRatio > 0.55 ? (Math.random() - 0.5) * dangerRatio * 9 : 0;

      g.save();
      g.translate(cx + shake, cy + shake * 0.6);

      // Balloon string
      g.strokeStyle = '#C99B6B';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, size);
      g.quadraticCurveTo(10, size + 36, -6, size + 72);
      g.stroke();

      // Main balloon
      g.beginPath();
      g.ellipse(0, 0, size * 0.96, size * 1.04, 0, 0, Math.PI * 2);
      g.fillStyle = p.color;
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = p.stroke;
      g.stroke();

      // Gloss highlight
      g.beginPath();
      g.ellipse(-size * 0.32, -size * 0.34, size * 0.22, size * 0.12, -0.5, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.fill();

      // Expressive face (gets more nervous as balloon gets huge!)
      const eyeSpan = size * 0.28;
      const eyeR = Math.max(4, size * 0.085);
      g.fillStyle = '#4A3728';
      g.strokeStyle = '#4A3728';
      g.lineWidth = Math.max(2.5, size * 0.04);
      g.lineCap = 'round';

      if (dangerRatio > 0.68) {
        // Nervous > < face!
        g.beginPath();
        g.moveTo(-eyeSpan - eyeR, -eyeR); g.lineTo(-eyeSpan + eyeR * 0.6, 0); g.lineTo(-eyeSpan - eyeR, eyeR);
        g.moveTo(eyeSpan + eyeR, -eyeR); g.lineTo(eyeSpan - eyeR * 0.6, 0); g.lineTo(eyeSpan + eyeR, eyeR);
        g.stroke();
        g.beginPath();
        g.arc(0, size * 0.2, size * 0.1, 0, Math.PI * 2);
        g.stroke();
      } else {
        g.beginPath();
        g.arc(-eyeSpan, -size * 0.04, eyeR, 0, Math.PI * 2);
        g.arc(eyeSpan, -size * 0.04, eyeR, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(0, size * 0.1, size * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
        g.stroke();
      }

      // Live score number right below face
      g.fillStyle = '#FFFFFF';
      g.font = `700 ${Math.round(Math.max(20, size * 0.28))}px Fredoka, sans-serif`;
      g.textAlign = 'center';
      g.fillText(`+${currentPts}`, 0, size * 0.56);

      g.restore();
    }

    for (const pt of particles) {
      g.globalAlpha = Math.max(0, pt.life / 0.7);
      g.fillStyle = pt.color;
      g.beginPath();
      g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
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
    if (phase === 'ready') {
      phase = 'pumping';
      ctx.sound.pop();
    }
  }
  function onUp() {
    if (phase === 'pumping') {
      phase = 'banked';
      const p = party.currentPlayer();
      const banked = Math.max(5, currentPts);
      ctx.sound.win();
      tipEl.textContent = `🎉 安全收手！${p.short} 穩穩拿下 +${banked} 分！`;
      clearTimeout(nextTimer);
      nextTimer = setTimeout(() => {
        party.finishTurn(banked, `🎈 ${p.emoji} ${p.short} 見好就收，拿下 +${banked} 分！`);
        hudEl.textContent = party.getHUDText();
      }, 900);
    }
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
