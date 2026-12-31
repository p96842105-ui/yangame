// ============================================================================
// 布丁彈力相撲 (Pudding Sumo) — 1–4 Player Turn-Based Elastic Plate Knockoff!
// Drag back to flick your bouncy pudding and bump rivals off the cream plate!
// ============================================================================
import { createPartyController, PLAYERS_PRESET } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="psumo-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFEFF5;touch-action:none;user-select:none;">
      <canvas id="psumo-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div id="psumo-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🍮 布丁彈力相撲
      </div>
      <div id="psumo-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        向後拖曳彈射自己的布丁，把對手撞出奶油盤！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#psumo-wrap');
  const canvas = container.querySelector('#psumo-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#psumo-hud');
  const tipEl = container.querySelector('#psumo-tip');

  let W = 600, H = 700, dpr = 1;
  let plate = { x: 300, y: 350, r: 180 };

  function computePlate() {
    plate = {
      x: W / 2,
      y: H * 0.51,
      r: Math.max(120, Math.min(W, H - 140) * 0.41)
    };
  }

  function resize() {
    const oldP = { ...plate };
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    computePlate();
    if (oldP.r > 0 && pieces.length) {
      const s = plate.r / oldP.r;
      for (const p of pieces) {
        p.x = plate.x + (p.x - oldP.x) * s;
        p.y = plate.y + (p.y - oldP.y) * s;
        p.r = Math.max(18, Math.min(28, plate.r * 0.13));
      }
    }
  }

  let pieces = [];
  let phase = 'idle'; // idle | aiming | moving
  let drag = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };
  let turnKO = 0;
  let particles = [];
  let rafId = null, lastTime = 0, settleTimer = 0;

  resize();

  function setupPlate(playerCount) {
    pieces = [];
    const list = playerCount === 1
      ? PLAYERS_PRESET.slice(0, 4) // 1P + 3 cute rival puddings!
      : PLAYERS_PRESET.slice(0, playerCount);
    const pr = Math.max(18, Math.min(28, plate.r * 0.13));
    const ringR = plate.r * 0.54;
    list.forEach((pl, i) => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / list.length;
      pieces.push({
        id: pl.id,
        name: pl.short,
        emoji: pl.emoji,
        color: pl.color,
        stroke: pl.stroke,
        x: plate.x + Math.cos(a) * ringR,
        y: plate.y + Math.sin(a) * ringR,
        vx: 0,
        vy: 0,
        r: pr,
        out: false
      });
    });
  }

  function burst(x, y, color) {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 190;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 4, color, life: 0.6 });
    }
  }

  const party = createPartyController(wrap, ctx, {
    title: '布丁彈力相撲',
    emoji: '🍮',
    description: '1～4 人在圓形奶油盤上彈射對撞！撞飛一個對手 +60 分，單人模式也能挑戰 3 顆對手布丁！',
    defaultPlayers: 1,
    defaultRounds: 3,
    roundOptions: [2, 3, 5],
    onStartMatch(pState) {
      setupPlate(pState.playerCount);
    },
    onStartTurn(player, pState) {
      // Respawn if everyone except 1 (or current player) is out
      const alive = pieces.filter((x) => !x.out);
      const mine = pieces.find((x) => x.id === player.id);
      if (!mine || mine.out || alive.length < 2) {
        setupPlate(pState.playerCount);
      }
      turnKO = 0;
      phase = 'aiming';
      settleTimer = 0;
      hudEl.textContent = party.getHUDText();
      tipEl.textContent = `${player.emoji} ${player.name}：向後拖曳彈射，把對手撞出盤外！`;
    }
  });

  function currentPiece() {
    const p = party.currentPlayer();
    return p ? pieces.find((x) => x.id === p.id && !x.out) : null;
  }

  function update(dt) {
    if (phase === 'moving') {
      const steps = 4;
      const sdt = dt / steps;
      const cur = party.currentPlayer();
      for (let s = 0; s < steps; s++) {
        for (const p of pieces) {
          if (p.out) continue;
          p.x += p.vx * sdt;
          p.y += p.vy * sdt;
        }
        // Elastic jelly collisions
        for (let i = 0; i < pieces.length; i++) {
          for (let j = i + 1; j < pieces.length; j++) {
            const a = pieces[i], b = pieces[j];
            if (a.out || b.out) continue;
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
                const imp = -1.92 * vn * 0.5;
                a.vx -= imp * nx; a.vy -= imp * ny;
                b.vx += imp * nx; b.vy += imp * ny;
                ctx.sound.bigEat();
              }
            }
          }
        }
        // Plate edge knockout!
        for (const p of pieces) {
          if (p.out) continue;
          if (Math.hypot(p.x - plate.x, p.y - plate.y) > plate.r + p.r * 0.15) {
            p.out = true;
            burst(p.x, p.y, p.color);
            ctx.sound.pop();
            if (cur && p.id !== cur.id) turnKO += 1;
          }
        }
      }

      const f = Math.pow(0.18, dt);
      let moving = false;
      for (const p of pieces) {
        if (p.out) continue;
        p.vx *= f; p.vy *= f;
        if (Math.hypot(p.vx, p.vy) > 10) moving = true;
        else { p.vx = 0; p.vy = 0; }
      }

      if (!moving) {
        settleTimer += dt;
        if (settleTimer > 0.45) {
          phase = 'idle';
          const mine = cur ? pieces.find((x) => x.id === cur.id) : null;
          let pts = turnKO * 60;
          if (mine && !mine.out) {
            const centerDist = Math.hypot(mine.x - plate.x, mine.y - plate.y) / plate.r;
            pts += centerDist < 0.35 ? 25 : 10;
          }
          if (turnKO > 0) ctx.sound.win();
          const msg = turnKO > 0
            ? `${cur.emoji} ${cur.short} 撞飛 ${turnKO} 顆對手！+${pts} 分！`
            : (mine && mine.out ? `💦 ${cur.emoji} ${cur.short} 自己滑出盤子了（+${pts} 分）` : `${cur.emoji} ${cur.short} 穩守盤面 +${pts} 分！`);
          party.finishTurn(pts, msg);
          hudEl.textContent = party.getHUDText();
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function render() {
    g.fillStyle = '#FFEFF5';
    g.fillRect(0, 0, W, H);

    // Cream plate shadow & rim
    g.beginPath();
    g.arc(plate.x, plate.y + 8, plate.r + 12, 0, Math.PI * 2);
    g.fillStyle = 'rgba(122,82,48,0.12)';
    g.fill();

    g.beginPath();
    g.arc(plate.x, plate.y, plate.r + 12, 0, Math.PI * 2);
    g.fillStyle = '#FFFFFF';
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = '#FFCCD5';
    g.stroke();

    // Inner custard ring
    g.beginPath();
    g.arc(plate.x, plate.y, plate.r, 0, Math.PI * 2);
    g.fillStyle = '#FFF7E8';
    g.fill();

    g.beginPath();
    g.arc(plate.x, plate.y, plate.r * 0.35, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 209, 102, 0.28)';
    g.fill();

    // Aim guide
    const mine = currentPiece();
    if (drag.active && phase === 'aiming' && mine) {
      const dx = drag.sx - drag.cx;
      const dy = drag.sy - drag.cy;
      const len = Math.hypot(dx, dy);
      if (len > 10) {
        const pull = Math.min(len, 150);
        const nx = dx / len, ny = dy / len;
        for (let i = 1; i <= 7; i++) {
          g.beginPath();
          g.arc(mine.x + nx * i * (pull * 0.2), mine.y + ny * i * (pull * 0.2), Math.max(2.5, 6 - i * 0.45), 0, Math.PI * 2);
          g.fillStyle = mine.color;
          g.globalAlpha = 0.85 - i * 0.1;
          g.fill();
        }
        g.globalAlpha = 1;
      }
    }

    // Pudding pieces
    for (const p of pieces) {
      if (p.out) continue;
      const isActive = mine && p.id === mine.id && phase === 'aiming';
      g.save();
      g.translate(p.x, p.y);
      if (isActive) {
        g.beginPath();
        g.arc(0, 0, p.r + 7, 0, Math.PI * 2);
        g.strokeStyle = p.color;
        g.lineWidth = 3;
        g.setLineDash([5, 4]);
        g.stroke();
        g.setLineDash([]);
      }
      g.beginPath();
      g.arc(0, 3, p.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(74,55,40,0.14)';
      g.fill();
      g.beginPath();
      g.arc(0, 0, p.r, 0, Math.PI * 2);
      g.fillStyle = p.color;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
      g.font = `${Math.round(p.r * 1.05)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(p.emoji, 0, 1);
      g.restore();
    }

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
    if (!drag.active || phase !== 'aiming') return;
    drag.active = false;
    const mine = currentPiece();
    if (!mine) return;
    const dx = drag.sx - drag.cx;
    const dy = drag.sy - drag.cy;
    const len = Math.hypot(dx, dy);
    if (len > 12) {
      const sp = (Math.min(len, 160) / 160) * plate.r * 5.4;
      mine.vx = (dx / len) * sp;
      mine.vy = (dy / len) * sp;
      phase = 'moving';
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
