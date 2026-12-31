// ============================================================================
// 擠奶油大作戰 (Cream Piping) — 1–4 Player Hold & Release Precision Game!
// Hold to pipe fluffy cream up to the mint target line; release to score!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="cpip-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF7EE;touch-action:none;user-select:none;">
      <canvas id="cpip-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div id="cpip-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🧁 擠奶油大作戰
      </div>
      <div id="cpip-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        按住擠奶油，越靠近薄荷虛線越高分！擠爆就塌掉 0 分！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#cpip-wrap');
  const canvas = container.querySelector('#cpip-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#cpip-hud');
  const tipEl = container.querySelector('#cpip-tip');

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

  let phase = 'idle'; // idle | ready | piping | done
  let height = 0; // normalized 0..1.2
  let target = 0.65;
  let speed = 0.55;
  let collapsed = false;
  let particles = [];
  let rafId = null, lastTime = 0, nextTimer = null;

  function burst(x, y, color) {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 180;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 5, color, life: 0.6 });
    }
  }

  const party = createPartyController(wrap, ctx, {
    title: '擠奶油大作戰',
    emoji: '🧁',
    description: '純「按住／放開」！按住幫杯子蛋糕擠上滿滿鮮奶油，停在薄荷目標線拿 100 分，擠過頭塌掉就 0 分！',
    defaultPlayers: 1,
    defaultRounds: 5,
    roundOptions: [3, 5],
    onStartTurn(player, pState) {
      height = 0;
      collapsed = false;
      target = 0.42 + Math.random() * 0.44;
      speed = 0.48 + (pState.round - 1) * 0.08;
      phase = 'ready';
      hudEl.textContent = party.getHUDText();
      tipEl.textContent = `${player.emoji} ${player.name}：按住擠奶油，對準薄荷虛線放手！`;
    }
  });

  function update(dt) {
    if (phase === 'piping') {
      height += speed * dt;
      if (height >= target + 0.14) {
        phase = 'done';
        collapsed = true;
        const p = party.currentPlayer();
        ctx.sound.gameOver();
        burst(W / 2, H * 0.5, '#FFFFFF');
        tipEl.textContent = `💦 哎呀擠太滿塌掉啦！${p.short} 0 分！`;
        clearTimeout(nextTimer);
        nextTimer = setTimeout(() => {
          party.finishTurn(0, `🧁 ${p.emoji} ${p.short} 奶油擠爆塌掉了（0 分）！`);
          hudEl.textContent = party.getHUDText();
        }, 1000);
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function render() {
    g.fillStyle = '#FFF7EE';
    g.fillRect(0, 0, W, H);

    const cx = W / 2;
    const baseY = H * 0.72;
    const maxH = Math.min(320, H * 0.46);
    const cupW = Math.min(180, W * 0.44);

    // Target dashed mint line
    const ty = baseY - target * maxH;
    g.strokeStyle = '#38C6A0';
    g.lineWidth = 3.5;
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(cx - cupW * 0.85, ty);
    g.lineTo(cx + cupW * 0.85, ty);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#1F7A61';
    g.font = '700 13px Noto Sans TC, sans-serif';
    g.textAlign = 'left';
    g.fillText('目標線 ✨', cx + cupW * 0.9, ty + 4);

    // Cream swirls
    const p = party.currentPlayer();
    const layers = Math.max(0, Math.ceil((Math.min(height, 1.05) * maxH) / 22));
    if (phase !== 'idle') {
      const shake = collapsed ? 10 : (height > target ? 3 : 0);
      for (let i = 0; i < layers; i++) {
        const t = i / Math.max(1, layers);
        const ly = baseY - i * 21 - 8;
        const lw = cupW * (0.95 - t * 0.58);
        const ox = collapsed ? Math.sin(i * 1.4) * 28 : (Math.random() - 0.5) * shake;
        g.beginPath();
        g.roundRect(cx - lw / 2 + ox, ly - 18, lw, 26, 13);
        g.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#FFF0F5';
        g.fill();
        g.lineWidth = 2.5;
        g.strokeStyle = p ? p.color : '#FF9EB8';
        g.stroke();
      }
    }

    // Cupcake wrapper base
    g.fillStyle = '#FFD6A5';
    g.strokeStyle = '#C99B6B';
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(cx - cupW * 0.48, baseY);
    g.lineTo(cx + cupW * 0.48, baseY);
    g.lineTo(cx + cupW * 0.36, baseY + 76);
    g.lineTo(cx - cupW * 0.36, baseY + 76);
    g.closePath();
    g.fill();
    g.stroke();

    // Cute face on cupcake
    g.fillStyle = '#4A3728';
    g.beginPath();
    g.arc(cx - 16, baseY + 36, 3.5, 0, Math.PI * 2);
    g.arc(cx + 16, baseY + 36, 3.5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(cx, baseY + 42, 7, 0.1 * Math.PI, 0.9 * Math.PI);
    g.strokeStyle = '#4A3728';
    g.lineWidth = 2.4;
    g.stroke();

    for (const pt of particles) {
      g.globalAlpha = Math.max(0, pt.life / 0.6);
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
    render();
    rafId = requestAnimationFrame(loop);
  }

  function onDown(e) {
    if (e.target !== canvas || phase !== 'ready') return;
    phase = 'piping';
    ctx.sound.pop();
  }
  function onUp() {
    if (phase !== 'piping') return;
    phase = 'done';
    const p = party.currentPlayer();
    const diff = Math.abs(height - target);
    const pts = diff <= 0.025 ? 100 : Math.max(10, Math.round(100 - diff * 320));
    if (pts >= 90) { ctx.sound.win(); burst(W / 2, H * 0.45, '#FFD166'); }
    else ctx.sound.bigEat();
    tipEl.textContent = pts === 100 ? `✨ 完美擠奶油！${p.short} +100 分！` : `🧁 ${p.short} 精準度得分 +${pts} 分！`;
    clearTimeout(nextTimer);
    nextTimer = setTimeout(() => {
      party.finishTurn(pts, `🧁 ${p.emoji} ${p.short} 擠出 +${pts} 分${pts === 100 ? '（完美！）' : ''}！`);
      hudEl.textContent = party.getHUDText();
    }, 950);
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
