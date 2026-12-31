// ============================================================================
// 桌上 Q 版冰壺 (Curling Party) — 1–4 Player Turn-Based Elastic Ice Curling!
// Pure mouse / touch drag-back to slide your stone and knock rivals out!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="cp-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#E6F6FF;touch-action:none;user-select:none;">
      <canvas id="cp-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div id="cp-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🥌 桌上 Q 版冰壺
      </div>

      <div id="cp-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        向後拖曳冰壺滑向圓心！可以直接撞飛對手的冰壺喔！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#cp-wrap');
  const canvas = container.querySelector('#cp-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#cp-hud');
  const tipEl = container.querySelector('#cp-tip');

  let W = 600, H = 700, dpr = 1;
  let rink = { x: 40, y: 70, w: 340, h: 520 };
  let target = { x: 210, y: 185, r: 95 };

  function computeRink() {
    const padTop = 70, padBot = 58;
    const availH = Math.max(300, H - padTop - padBot);
    const availW = Math.max(250, W - 28);
    const rw = Math.min(availW, availH * 0.66, 430);
    const rh = Math.min(availH, rw / 0.6);
    rink = { x: (W - rw) / 2, y: padTop + (availH - rh) / 2, w: rw, h: rh };
    target = { x: rink.x + rink.w / 2, y: rink.y + rink.h * 0.27, r: Math.min(rink.w * 0.36, 110) };
  }

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeRink();
  }
  resize();

  let stones = [];
  let activeStone = null;
  let phase = 'idle'; // idle | aiming | sliding
  let drag = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };
  let rafId = null, lastTime = 0, settleTimer = 0;

  const party = createPartyController(wrap, ctx, {
    title: '桌上 Q 版冰壺',
    emoji: '🥌',
    description: '1～4 人輪流把冰壺滑向圓心！後推的人可以直接撞飛前面對手的冰壺！',
    defaultPlayers: 1,
    defaultRounds: 3,
    roundOptions: [2, 3, 5],
    onStartMatch() {
      stones = [];
    },
    onStartTurn(player, pState) {
      // Clear rink at start of each new round so every round is a fresh battle!
      if (pState.turnIdx === 0) stones = [];
      spawnStone(player);
      hudEl.textContent = party.getHUDText();
      tipEl.textContent = `${player.emoji} ${player.name}：向後拖曳發射冰壺，越近紅心越高分！`;
    }
  });

  function spawnStone(player) {
    const r = Math.max(15, Math.min(20, rink.w * 0.055));
    activeStone = {
      owner: player,
      x: rink.x + rink.w / 2,
      y: rink.y + rink.h * 0.84,
      vx: 0,
      vy: 0,
      r,
      launched: false
    };
    stones.push(activeStone);
    phase = 'aiming';
  }

  function scoreForStone(s) {
    const d = Math.hypot(s.x - target.x, s.y - target.y);
    if (d <= target.r * 0.28) return 100;
    if (d <= target.r * 0.62) return 60;
    if (d <= target.r) return 30;
    return 10;
  }

  function update(dt) {
    if (phase !== 'sliding') return;

    const steps = 3;
    const sdt = dt / steps;
    for (let k = 0; k < steps; k++) {
      for (const s of stones) {
        s.x += s.vx * sdt;
        s.y += s.vy * sdt;
        // Soft ice wall bounce
        if (s.x - s.r < rink.x) { s.x = rink.x + s.r; s.vx = Math.abs(s.vx) * 0.6; ctx.sound.click(); }
        if (s.x + s.r > rink.x + rink.w) { s.x = rink.x + rink.w - s.r; s.vx = -Math.abs(s.vx) * 0.6; ctx.sound.click(); }
        if (s.y - s.r < rink.y) { s.y = rink.y + s.r; s.vy = Math.abs(s.vy) * 0.6; ctx.sound.click(); }
        if (s.y + s.r > rink.y + rink.h) { s.y = rink.y + rink.h - s.r; s.vy = -Math.abs(s.vy) * 0.6; ctx.sound.click(); }
      }

      // Elastic stone-stone collisions!
      for (let i = 0; i < stones.length; i++) {
        for (let j = i + 1; j < stones.length; j++) {
          const a = stones[i], b = stones[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const minD = a.r + b.r;
          if (d < minD && d > 0.001) {
            const nx = dx / d, ny = dy / d;
            const ov = (minD - d) * 0.52;
            a.x -= nx * ov; a.y -= ny * ov;
            b.x += nx * ov; b.y += ny * ov;
            const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              const imp = -1.88 * vn * 0.5;
              a.vx -= imp * nx; a.vy -= imp * ny;
              b.vx += imp * nx; b.vy += imp * ny;
              ctx.sound.bigEat();
            }
          }
        }
      }
    }

    // Smooth ice glide friction
    const f = Math.pow(0.24, dt);
    let moving = false;
    for (const s of stones) {
      s.vx *= f;
      s.vy *= f;
      if (Math.hypot(s.vx, s.vy) > 9) moving = true;
      else { s.vx = 0; s.vy = 0; }
    }

    if (!moving) {
      settleTimer += dt;
      if (settleTimer > 0.45) {
        phase = 'idle';
        settleTimer = 0;
        const pts = activeStone ? scoreForStone(activeStone) : 0;
        const p = party.currentPlayer();
        if (pts >= 100) ctx.sound.win();
        else ctx.sound.pop();
        party.finishTurn(pts, `${p.emoji} ${p.short} 滑出 ${pts} 分！${pts === 100 ? '🎯 正中紅心！' : ''}`);
        hudEl.textContent = party.getHUDText();
      }
    }
  }

  function render() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#E6F6FF';
    g.fillRect(0, 0, W, H);

    // Rink frame
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#9ED8F6';
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(rink.x, rink.y, rink.w, rink.h, 24);
    g.fill();
    g.stroke();

    // Target concentric rings (House)
    const rings = [
      { r: target.r, col: '#BCE6FF' },
      { r: target.r * 0.62, col: '#FFFFFF' },
      { r: target.r * 0.28, col: '#FF9AA2' }
    ];
    for (const rg of rings) {
      g.beginPath();
      g.arc(target.x, target.y, rg.r, 0, Math.PI * 2);
      g.fillStyle = rg.col;
      g.fill();
    }

    // Launch line
    g.strokeStyle = 'rgba(122, 82, 48, 0.16)';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(rink.x + 16, rink.y + rink.h * 0.78);
    g.lineTo(rink.x + rink.w - 16, rink.y + rink.h * 0.78);
    g.stroke();
    g.setLineDash([]);

    // Aim guide
    if (drag.active && phase === 'aiming' && activeStone) {
      const dx = drag.sx - drag.cx;
      const dy = drag.sy - drag.cy;
      const len = Math.hypot(dx, dy);
      if (len > 10) {
        const pull = Math.min(len, 160);
        const nx = dx / len, ny = dy / len;
        for (let i = 1; i <= 7; i++) {
          g.beginPath();
          g.arc(activeStone.x + nx * i * (pull * 0.22), activeStone.y + ny * i * (pull * 0.22), Math.max(2.5, 6 - i * 0.5), 0, Math.PI * 2);
          g.fillStyle = activeStone.owner.color;
          g.globalAlpha = 0.85 - i * 0.1;
          g.fill();
        }
        g.globalAlpha = 1;
      }
    }

    // Stones
    for (const s of stones) {
      g.save();
      g.translate(s.x, s.y);
      g.beginPath();
      g.arc(0, 3, s.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(74,55,40,0.14)';
      g.fill();

      g.beginPath();
      g.arc(0, 0, s.r, 0, Math.PI * 2);
      g.fillStyle = s.owner.color;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#FFFFFF';
      g.stroke();

      g.font = `${Math.round(s.r * 1.05)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(s.owner.emoji, 0, 1);
      g.restore();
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
    if (phase !== 'aiming' || e.target !== canvas) return;
    const rect = canvas.getBoundingClientRect();
    drag.active = true;
    drag.sx = e.clientX - rect.left;
    drag.sy = e.clientY - rect.top;
    drag.cx = drag.sx;
    drag.cy = drag.sy;
  }
  function onMove(e) {
    if (!drag.active) return;
    const rect = canvas.getBoundingClientRect();
    drag.cx = e.clientX - rect.left;
    drag.cy = e.clientY - rect.top;
  }
  function onUp() {
    if (!drag.active || phase !== 'aiming' || !activeStone) return;
    drag.active = false;
    const dx = drag.sx - drag.cx;
    const dy = drag.sy - drag.cy;
    const len = Math.hypot(dx, dy);
    if (len > 14) {
      const power = Math.min(len, 165) * 6.3;
      activeStone.vx = (dx / len) * power;
      activeStone.vy = (dy / len) * power;
      activeStone.launched = true;
      phase = 'sliding';
      settleTimer = 0;
      ctx.sound.pop();
    }
  }

  function onCancel() { drag.active = false; }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  window.addEventListener('resize', resize);

  party.showSetup();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('resize', resize);
  };
}
