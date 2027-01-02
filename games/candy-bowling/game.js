// ============================================================================
// 糖果保齡球 (Candy Bowling) — 1–4 Player Turn-Based Elastic Pin Bowling!
// Pure mouse / touch drag-back to roll the candy ball down the lane!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="bw-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4E6;touch-action:none;user-select:none;">
      <canvas id="bw-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div id="bw-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🍬 糖果保齡球
      </div>
      <div id="bw-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        向後拖曳糖果球放開，把餅乾瓶通通撞倒！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#bw-wrap');
  const canvas = container.querySelector('#bw-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#bw-hud');
  const tipEl = container.querySelector('#bw-tip');

  let W = 600, H = 700, dpr = 1;
  let lane = { x: 100, y: 74, w: 300, h: 520 };

  function computeLane() {
    const padTop = 74, padBot = 58;
    const availH = Math.max(300, H - padTop - padBot);
    const availW = Math.max(240, W - 28);
    const lw = Math.min(availW, availH * 0.56, 390);
    const lh = Math.min(availH, lw / 0.52);
    lane = { x: (W - lw) / 2, y: padTop + (availH - lh) / 2, w: lw, h: lh };
  }

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeLane();
  }
  resize();

  let pins = [];
  let ball = null;
  let rollNum = 1; // 1 or 2
  let turnKnocked = 0;
  let phase = 'idle'; // idle | aiming | rolling | settling
  let drag = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };
  let particles = [];
  let rafId = null, lastTime = 0, settleTimer = 0, nextTimer = null;

  function setupPins() {
    pins = [];
    const cx = lane.x + lane.w / 2;
    const topY = lane.y + lane.h * 0.14;
    const pr = Math.max(10, Math.min(14, lane.w * 0.04));
    const gapX = pr * 3.1;
    const gapY = pr * 2.55;
    // 4 rows: 4, 3, 2, 1 (top to bottom)
    for (let row = 0; row < 4; row++) {
      const count = 4 - row;
      const y = topY + row * gapY;
      for (let i = 0; i < count; i++) {
        const x = cx + (i - (count - 1) / 2) * gapX;
        pins.push({ x, y, vx: 0, vy: 0, r: pr, down: false, rot: 0 });
      }
    }
  }

  function spawnBall(player) {
    const r = Math.max(16, Math.min(22, lane.w * 0.062));
    ball = {
      x: lane.x + lane.w / 2,
      y: lane.y + lane.h * 0.85,
      vx: 0,
      vy: 0,
      r,
      color: player ? player.color : '#FF7A59',
      stroke: player ? player.stroke : '#DF5A3A',
      emoji: player ? player.emoji : '🍬',
      launched: false
    };
    phase = 'aiming';
    settleTimer = 0;
  }

  function burst(x, y, color) {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 180;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3.5 + Math.random() * 4, color, life: 0.55 });
    }
  }

  const party = createPartyController(wrap, ctx, {
    title: '糖果保齡球',
    emoji: '🍬',
    description: '1～4 人輪流擲糖果球！每回合 2 球，全倒（Strike）加碼 +50 分，補中（Spare）加碼 +25 分！',
    defaultPlayers: 1,
    defaultRounds: 3,
    roundOptions: [2, 3, 5],
    onStartTurn(player) {
      rollNum = 1;
      turnKnocked = 0;
      setupPins();
      spawnBall(player);
      hudEl.textContent = `${party.getHUDText()} · 第 1 球`;
      tipEl.textContent = `${player.emoji} ${player.name}：向後拖曳瞄準，放開擲球！`;
    }
  });

  function countDownPins() {
    return pins.filter((p) => p.down).length;
  }

  function update(dt) {
    if (phase === 'rolling' && ball) {
      const steps = 4;
      const sdt = dt / steps;
      for (let s = 0; s < steps; s++) {
        ball.x += ball.vx * sdt;
        ball.y += ball.vy * sdt;

        // Gutters act as soft bouncy rails so it stays fun & cute
        if (ball.x - ball.r < lane.x + 8) { ball.x = lane.x + 8 + ball.r; ball.vx = Math.abs(ball.vx) * 0.45; }
        if (ball.x + ball.r > lane.x + lane.w - 8) { ball.x = lane.x + lane.w - 8 - ball.r; ball.vx = -Math.abs(ball.vx) * 0.45; }

        // Ball-pin collisions
        for (const p of pins) {
          if (p.down) continue;
          const dx = p.x - ball.x, dy = p.y - ball.y;
          const d = Math.hypot(dx, dy);
          const minD = ball.r + p.r;
          if (d < minD && d > 0.001) {
            const nx = dx / d, ny = dy / d;
            p.x += nx * (minD - d) * 0.7;
            p.y += ny * (minD - d) * 0.7;
            const speed = Math.hypot(ball.vx, ball.vy);
            p.vx += nx * Math.max(180, speed * 0.95);
            p.vy += ny * Math.max(180, speed * 0.95);
            ball.vx *= 0.88;
            ball.vy *= 0.88;
            p.down = true;
            ctx.sound.pop();
            burst(p.x, p.y, '#FFD166');
          }
        }

        // Flying knocked pins can knock standing pins!
        for (const p of pins) {
          if (!p.down) continue;
          p.x += p.vx * sdt;
          p.y += p.vy * sdt;
          p.rot += (p.vx * 0.015) * sdt;
          for (const q of pins) {
            if (q.down || q === p) continue;
            const dx = q.x - p.x, dy = q.y - p.y;
            const d = Math.hypot(dx, dy);
            if (d < p.r + q.r + 3 && d > 0.001) {
              const nx = dx / d, ny = dy / d;
              q.vx += nx * Math.max(140, Math.hypot(p.vx, p.vy) * 0.8);
              q.vy += ny * Math.max(140, Math.hypot(p.vx, p.vy) * 0.8);
              q.down = true;
              ctx.sound.click();
              burst(q.x, q.y, '#FF9EB8');
            }
          }
        }
      }

      // Friction
      const pf = Math.pow(0.18, dt);
      for (const p of pins) { p.vx *= pf; p.vy *= pf; }
      ball.vx *= Math.pow(0.75, dt);
      ball.vy *= Math.pow(0.75, dt);

      const ballDone = ball.y < lane.y - 30 || ball.y > lane.y + lane.h + 40 || Math.hypot(ball.vx, ball.vy) < 40;
      if (ballDone) {
        settleTimer += dt;
        if (settleTimer > 0.65) {
          phase = 'settling';
          const downTotal = countDownPins();
          const p = party.currentPlayer();
          if (downTotal === 10 && rollNum === 1) {
            // STRIKE!
            ctx.sound.win();
            burst(lane.x + lane.w / 2, lane.y + lane.h * 0.25, '#FFD166');
            tipEl.textContent = `🎉 全倒 STRIKE！！${p.short} +150 分！`;
            clearTimeout(nextTimer);
            nextTimer = setTimeout(() => {
              party.finishTurn(150, `🍬 ${p.emoji} ${p.short} 全倒 STRIKE！+150 分！`);
              hudEl.textContent = party.getHUDText();
            }, 1050);
          } else if (downTotal === 10 && rollNum === 2) {
            ctx.sound.win();
            burst(lane.x + lane.w / 2, lane.y + lane.h * 0.25, '#38C6A0');
            tipEl.textContent = `✨ 補中 SPARE！！${p.short} +125 分！`;
            clearTimeout(nextTimer);
            nextTimer = setTimeout(() => {
              party.finishTurn(125, `🍬 ${p.emoji} ${p.short} 補中 SPARE！+125 分！`);
              hudEl.textContent = party.getHUDText();
            }, 1050);
          } else if (rollNum === 1) {
            turnKnocked = downTotal;
            rollNum = 2;
            pins = pins.filter((pin) => !pin.down);
            spawnBall(p);
            hudEl.textContent = `${party.getHUDText()} · 第 2 球`;
            tipEl.textContent = `倒了 ${turnKnocked} 瓶！剩 ${10 - turnKnocked} 瓶，再擲一球！`;
          } else {
            const pts = downTotal * 10;
            ctx.sound.pop();
            tipEl.textContent = `${p.short} 本回合共倒 ${downTotal} 瓶，+${pts} 分！`;
            clearTimeout(nextTimer);
            nextTimer = setTimeout(() => {
              party.finishTurn(pts, `🍬 ${p.emoji} ${p.short} 撞倒 ${downTotal} 瓶（+${pts} 分）！`);
              hudEl.textContent = party.getHUDText();
            }, 900);
          }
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
    // Retro pastel candy bowling alley background
    const bgGrad = g.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#FFE8D8');
    bgGrad.addColorStop(0.5, '#FFF5EA');
    bgGrad.addColorStop(1, '#FCE7F0');
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, W, H);

    // Subtle diagonal alley wall stripes
    g.save();
    g.fillStyle = 'rgba(255, 255, 255, 0.32)';
    for (let x = -H; x < W + H; x += 84) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 30, 0);
      g.lineTo(x + 30 + H * 0.28, H);
      g.lineTo(x + H * 0.28, H);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Soft outer alley frame shadow & gutter rails
    g.fillStyle = 'rgba(122, 82, 48, 0.16)';
    g.beginPath();
    g.roundRect(lane.x - 16, lane.y - 6, lane.w + 32, lane.h + 22, 28);
    g.fill();

    // Outer bumper rails
    const railGrad = g.createLinearGradient(lane.x - 14, 0, lane.x + lane.w + 14, 0);
    railGrad.addColorStop(0, '#FF9EB8');
    railGrad.addColorStop(0.15, '#FFD3DE');
    railGrad.addColorStop(0.5, '#FFF4E8');
    railGrad.addColorStop(0.85, '#FFD3DE');
    railGrad.addColorStop(1, '#FF9EB8');
    g.fillStyle = railGrad;
    g.beginPath();
    g.roundRect(lane.x - 14, lane.y - 10, lane.w + 28, lane.h + 20, 26);
    g.fill();

    // Side gutters
    g.fillStyle = '#E8D1BE';
    g.beginPath();
    g.roundRect(lane.x - 4, lane.y - 2, lane.w + 8, lane.h + 4, 20);
    g.fill();

    // Varnished maple bowling lane surface
    const laneGrad = g.createLinearGradient(lane.x, lane.y, lane.x, lane.y + lane.h);
    laneGrad.addColorStop(0, '#FFE4BE');
    laneGrad.addColorStop(0.5, '#FFF4E0');
    laneGrad.addColorStop(1, '#FDE3BE');
    g.fillStyle = laneGrad;
    g.beginPath();
    g.roundRect(lane.x, lane.y, lane.w, lane.h, 18);
    g.fill();

    // Clip lane planks & chevrons
    g.save();
    g.beginPath();
    g.roundRect(lane.x, lane.y, lane.w, lane.h, 18);
    g.clip();

    // Pin deck soft backdrop
    g.fillStyle = 'rgba(255, 158, 184, 0.16)';
    g.fillRect(lane.x, lane.y, lane.w, lane.h * 0.28);

    // Subtle wooden plank lines
    g.strokeStyle = 'rgba(196, 146, 94, 0.18)';
    g.lineWidth = 1.4;
    const planks = 7;
    for (let i = 1; i < planks; i++) {
      const px = lane.x + (lane.w / planks) * i;
      g.beginPath();
      g.moveTo(px, lane.y);
      g.lineTo(px, lane.y + lane.h);
      g.stroke();
    }

    // Center pastel runner stripe
    g.fillStyle = 'rgba(255, 255, 255, 0.34)';
    g.fillRect(lane.x + lane.w * 0.36, lane.y, lane.w * 0.28, lane.h);

    // Aiming chevron arrows on lane
    const arrY = lane.y + lane.h * 0.56;
    g.strokeStyle = 'rgba(232, 93, 63, 0.32)';
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const off of [-2, -1, 0, 1, 2]) {
      const ax = lane.x + lane.w / 2 + off * (lane.w * 0.14);
      const ay = arrY + Math.abs(off) * 14;
      g.beginPath();
      g.moveTo(ax - 7, ay + 6);
      g.lineTo(ax, ay - 6);
      g.lineTo(ax + 7, ay + 6);
      g.stroke();
    }

    // Foul line
    g.strokeStyle = 'rgba(232, 93, 63, 0.55)';
    g.lineWidth = 3;
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(lane.x + 8, lane.y + lane.h * 0.74);
    g.lineTo(lane.x + lane.w - 8, lane.y + lane.h * 0.74);
    g.stroke();
    g.setLineDash([]);
    g.restore();

    // Pins with shadows & red collar accent
    for (const p of pins) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.globalAlpha = p.down ? 0.42 : 1;

      // Shadow
      g.beginPath();
      g.ellipse(0, p.r * 0.26, p.r * 0.98, p.r * 0.85, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(110, 74, 48, 0.18)';
      g.fill();

      // Glossy pin body
      const pg = g.createRadialGradient(-p.r * 0.3, -p.r * 0.35, 2, 0, 0, p.r);
      pg.addColorStop(0, '#FFFFFF');
      pg.addColorStop(0.8, '#FFF4E8');
      pg.addColorStop(1, '#F2C9D6');
      g.beginPath();
      g.arc(0, 0, p.r, 0, Math.PI * 2);
      g.fillStyle = pg;
      g.fill();
      g.lineWidth = 2.6;
      g.strokeStyle = '#FF7E9F';
      g.stroke();

      // Inner red ring
      g.beginPath();
      g.arc(0, 0, p.r * 0.68, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(255, 94, 120, 0.35)';
      g.lineWidth = 2;
      g.stroke();

      // Cute eyes & rosy cheeks
      g.fillStyle = '#4A3728';
      g.beginPath();
      g.arc(-p.r * 0.26, -p.r * 0.08, 1.9, 0, Math.PI * 2);
      g.arc(p.r * 0.26, -p.r * 0.08, 1.9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255, 130, 155, 0.5)';
      g.beginPath();
      g.arc(-p.r * 0.42, p.r * 0.16, 2.5, 0, Math.PI * 2);
      g.arc(p.r * 0.42, p.r * 0.16, 2.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // Aim guide
    if (drag.active && phase === 'aiming' && ball) {
      const dx = drag.sx - drag.cx;
      const dy = drag.sy - drag.cy;
      const len = Math.hypot(dx, dy);
      if (len > 12 && dy < -6) {
        const pull = Math.min(len, 150);
        const nx = dx / len, ny = dy / len;
        for (let i = 1; i <= 8; i++) {
          g.beginPath();
          g.arc(ball.x + nx * i * (pull * 0.2), ball.y + ny * i * (pull * 0.2), Math.max(2.5, 6 - i * 0.4), 0, Math.PI * 2);
          g.fillStyle = ball.color;
          g.globalAlpha = 0.85 - i * 0.09;
          g.fill();
        }
        g.globalAlpha = 1;
      }
    }

    // Ball
    if (ball) {
      g.save();
      g.translate(ball.x, ball.y);
      g.beginPath();
      g.arc(0, 3, ball.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(74,55,40,0.16)';
      g.fill();
      g.beginPath();
      g.arc(0, 0, ball.r, 0, Math.PI * 2);
      g.fillStyle = ball.color;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#FFFFFF';
      g.stroke();
      g.font = `${Math.round(ball.r * 1.05)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(ball.emoji, 0, 1);
      g.restore();
    }

    for (const pt of particles) {
      g.globalAlpha = Math.max(0, pt.life / 0.55);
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
    if (!drag.active || phase !== 'aiming' || !ball) return;
    drag.active = false;
    const dx = drag.sx - drag.cx;
    const dy = drag.sy - drag.cy;
    const len = Math.hypot(dx, dy);
    if (len > 14 && dy < -6) {
      const sp = 420 + (Math.min(len, 160) / 160) * 580;
      ball.vx = (dx / len) * sp;
      ball.vy = (dy / len) * sp;
      ball.launched = true;
      phase = 'rolling';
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
    clearTimeout(nextTimer);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('resize', resize);
  };
}
