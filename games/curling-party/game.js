// ============================================================================
// 桌上 Q 版冰壺 (Curling Party) — 1–4 Player Turn-Based Elastic Ice Curling!
// Upgraded Nordic Candy Rink: longer precision lane, 5 scored house rings,
// glossy 3D stones with handles, ice trails, collision sparks, and themed arena!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="cp-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#CFEAF9;touch-action:none;user-select:none;">
      <canvas id="cp-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div id="cp-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🥌 桌上 Q 版冰壺
      </div>

      <div id="cp-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        向後拉遠蓄力瞄準！滑道加長、5 圈計分，把對手撞出去吧！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#cp-wrap');
  const canvas = container.querySelector('#cp-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#cp-hud');
  const tipEl = container.querySelector('#cp-tip');

  let W = 600, H = 700, dpr = 1;
  let rink = { x: 40, y: 92, w: 320, h: 560 };
  let target = { x: 200, y: 200, r: 105 };
  let snowflakes = [];

  function initSnowflakes() {
    snowflakes = Array.from({ length: 22 }, (_, i) => ({
      x: (i * 97) % Math.max(320, W),
      y: (i * 137) % Math.max(400, H),
      r: 4 + (i % 4) * 2.5,
      a: 0.28 + (i % 3) * 0.16,
      rot: i * 0.7
    }));
  }

  function computeRink() {
    const padTop = H < 680 ? 96 : 102;
    const padBot = 24;
    const availH = Math.max(320, H - padTop - padBot);
    const availW = Math.max(250, W - 36);
    // Sleeker, taller proportions so players slide farther for precision control!
    const rw = Math.min(availW, availH * 0.56, 390);
    const rh = Math.min(availH, rw / 0.5);
    rink = { x: (W - rw) / 2, y: padTop + (availH - rh) / 2, w: rw, h: rh };
    target = { x: rink.x + rink.w / 2, y: rink.y + rink.h * 0.21, r: Math.min(rink.w * 0.42, 118) };
    initSnowflakes();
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
  let sparks = [];
  let trails = [];
  let activeStone = null;
  let phase = 'idle'; // idle | aiming | sliding
  let drag = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };
  let rafId = null, lastTime = 0, settleTimer = 0;

  // 5 crisp concentric house rings (outer -> inner)
  const RING_DEFS = [
    { frac: 1.0,  pts: 20,  fill: '#DCEBFF', stroke: '#8ABBF2', labelCol: '#356BA6' },
    { frac: 0.78, pts: 40,  fill: '#CBEFFF', stroke: '#69BCEB', labelCol: '#1F6D99' },
    { frac: 0.56, pts: 60,  fill: '#E5FAF2', stroke: '#5FC9A4', labelCol: '#1A7A59' },
    { frac: 0.35, pts: 80,  fill: '#FFF6DE', stroke: '#F0BA49', labelCol: '#9E6800' },
    { frac: 0.17, pts: 100, fill: '#FF758F', stroke: '#D94262', labelCol: '#FFFFFF' }
  ];

  const party = createPartyController(wrap, ctx, {
    title: '桌上 Q 版冰壺',
    emoji: '🥌',
    description: '滑道加長更考驗控力！5 圈計分，後推可以直接把對手冰壺撞出去！',
    defaultPlayers: 1,
    defaultRounds: 3,
    roundOptions: [2, 3, 5],
    onStartMatch() {
      stones = [];
      sparks = [];
      trails = [];
    },
    onStartTurn(player, pState) {
      if (pState.turnIdx === 0) {
        stones = [];
        trails = [];
      }
      spawnStone(player);
      hudEl.textContent = party.getHUDText();
      tipEl.textContent = `${player.emoji} ${player.name}：向後拖曳控力，滑道更長需要更精準喔！`;
    }
  });

  function spawnStone(player) {
    const r = Math.max(14, Math.min(18, rink.w * 0.052));
    activeStone = {
      owner: player,
      x: rink.x + rink.w / 2,
      y: rink.y + rink.h * 0.89,
      vx: 0,
      vy: 0,
      r,
      spin: 0,
      angle: 0,
      launched: false
    };
    stones.push(activeStone);
    phase = 'aiming';
  }

  function scoreForStone(s) {
    const d = Math.hypot(s.x - target.x, s.y - target.y);
    if (d <= target.r * 0.17) return 100;
    if (d <= target.r * 0.35) return 80;
    if (d <= target.r * 0.56) return 60;
    if (d <= target.r * 0.78) return 40;
    if (d <= target.r * 1.0) return 20;
    return 5;
  }

  function spawnSparks(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 110;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 0.35 + Math.random() * 0.2, r: 2.5 + Math.random() * 2.5, color });
    }
  }

  function update(dt) {
    // Update ice puff sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= dt;
      if (p.life <= 0) sparks.splice(i, 1);
    }
    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].life -= dt;
      if (trails[i].life <= 0) trails.splice(i, 1);
    }

    if (phase !== 'sliding') return;

    const steps = 3;
    const sdt = dt / steps;
    for (let k = 0; k < steps; k++) {
      for (const s of stones) {
        s.x += s.vx * sdt;
        s.y += s.vy * sdt;
        s.angle += s.spin * sdt;
        if (s.x - s.r < rink.x) { s.x = rink.x + s.r; s.vx = Math.abs(s.vx) * 0.58; ctx.sound.click(); spawnSparks(rink.x, s.y, '#BFE7FF', 5); }
        if (s.x + s.r > rink.x + rink.w) { s.x = rink.x + rink.w - s.r; s.vx = -Math.abs(s.vx) * 0.58; ctx.sound.click(); spawnSparks(rink.x + rink.w, s.y, '#BFE7FF', 5); }
        if (s.y - s.r < rink.y) { s.y = rink.y + s.r; s.vy = Math.abs(s.vy) * 0.58; ctx.sound.click(); spawnSparks(s.x, rink.y, '#BFE7FF', 5); }
        if (s.y + s.r > rink.y + rink.h) { s.y = rink.y + rink.h - s.r; s.vy = -Math.abs(s.vy) * 0.58; ctx.sound.click(); spawnSparks(s.x, rink.y + rink.h, '#BFE7FF', 5); }
      }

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
              const imp = -1.9 * vn * 0.5;
              a.vx -= imp * nx; a.vy -= imp * ny;
              b.vx += imp * nx; b.vy += imp * ny;
              a.spin += (Math.random() - 0.5) * 4;
              b.spin += (Math.random() - 0.5) * 4;
              ctx.sound.bigEat();
              spawnSparks((a.x + b.x) / 2, (a.y + b.y) / 2, '#FFFFFF', 10);
            }
          }
        }
      }
    }

    // Smooth ice glide friction (tuned for longer lane)
    const f = Math.pow(0.27, dt);
    let moving = false;
    for (const s of stones) {
      const spd = Math.hypot(s.vx, s.vy);
      if (spd > 35 && Math.random() < 0.45) {
        trails.push({ x: s.x, y: s.y, r: s.r * 0.55, life: 0.45, color: s.owner.color });
      }
      s.vx *= f;
      s.vy *= f;
      s.spin *= f;
      if (spd > 9) moving = true;
      else { s.vx = 0; s.vy = 0; s.spin = 0; }
    }

    if (!moving) {
      settleTimer += dt;
      if (settleTimer > 0.45) {
        phase = 'idle';
        settleTimer = 0;
        const pts = activeStone ? scoreForStone(activeStone) : 0;
        const p = party.currentPlayer();
        if (pts >= 80) ctx.sound.win();
        else ctx.sound.pop();
        if (pts === 100) spawnSparks(activeStone.x, activeStone.y, '#FFD166', 16);
        party.finishTurn(pts, `${p.emoji} ${p.short} 滑出 ${pts} 分！${pts === 100 ? '🎯 正中紅心！' : pts === 80 ? '✨ 超準！' : ''}`);
        hudEl.textContent = party.getHUDText();
      }
    }
  }

  function drawSnowflake(x, y, r, rot, alpha) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.strokeStyle = `rgba(255,255,255,${alpha})`;
    g.lineWidth = 2;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -r);
      g.stroke();
    }
    g.restore();
  }

  function drawStone(s) {
    const r = s.r;
    g.save();
    g.translate(s.x, s.y);

    // Grounded contact shadow
    g.beginPath();
    g.ellipse(0, r * 0.22, r * 1.04, r * 0.96, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(26, 65, 98, 0.22)';
    g.fill();

    // Brushed granite outer ring
    const rimGrad = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.2, 0, 0, r);
    rimGrad.addColorStop(0, '#F5F9FC');
    rimGrad.addColorStop(0.75, '#B7C8D6');
    rimGrad.addColorStop(1, '#6E8596');
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fillStyle = rimGrad;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#FFFFFF';
    g.stroke();

    // Colored player top band
    g.beginPath();
    g.arc(0, -0.5, r * 0.78, 0, Math.PI * 2);
    g.fillStyle = s.owner.color;
    g.fill();
    g.lineWidth = 1.8;
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.stroke();

    // Curved handle silhouette bar (rotated slightly with spin)
    g.save();
    g.rotate(s.angle);
    g.beginPath();
    g.roundRect(-r * 0.16, -r * 0.56, r * 0.32, r * 1.12, r * 0.14);
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fill();
    g.restore();

    // Specular glossy highlight arc
    g.beginPath();
    g.arc(0, 0, r * 0.72, -Math.PI * 0.85, -Math.PI * 0.28);
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.stroke();

    // Player cute emoji emblem
    g.font = `${Math.round(r * 0.96)}px sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(s.owner.emoji, 0, 1);

    g.restore();
  }

  function render() {
    g.clearRect(0, 0, W, H);

    // Nordic pastel winter arena background
    const bgGrad = g.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#BDE3FA');
    bgGrad.addColorStop(0.5, '#DDF1FC');
    bgGrad.addColorStop(1, '#F2FAFE');
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, W, H);

    // Decorative background snow stripes & flakes
    g.save();
    g.fillStyle = 'rgba(255,255,255,0.22)';
    for (let x = -H; x < W + H; x += 90) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 36, 0);
      g.lineTo(x + 36 + H * 0.35, H);
      g.lineTo(x + H * 0.35, H);
      g.closePath();
      g.fill();
    }
    g.restore();
    for (const sf of snowflakes) drawSnowflake(sf.x, sf.y, sf.r, sf.rot, sf.a);

    // Outer cushioned wooden/frost arena bumper rail
    g.save();
    g.fillStyle = 'rgba(36, 86, 128, 0.16)';
    g.beginPath();
    g.roundRect(rink.x - 10, rink.y - 6, rink.w + 20, rink.h + 20, 30);
    g.fill();

    const railGrad = g.createLinearGradient(rink.x, rink.y, rink.x + rink.w, rink.y + rink.h);
    railGrad.addColorStop(0, '#59A6D9');
    railGrad.addColorStop(0.5, '#82C8EE');
    railGrad.addColorStop(1, '#4A91C4');
    g.fillStyle = railGrad;
    g.beginPath();
    g.roundRect(rink.x - 9, rink.y - 9, rink.w + 18, rink.h + 18, 28);
    g.fill();

    // Ice sheet surface
    const iceGrad = g.createLinearGradient(rink.x, rink.y, rink.x, rink.y + rink.h);
    iceGrad.addColorStop(0, '#F7FCFF');
    iceGrad.addColorStop(0.5, '#FFFFFF');
    iceGrad.addColorStop(1, '#EDF8FF');
    g.fillStyle = iceGrad;
    g.beginPath();
    g.roundRect(rink.x, rink.y, rink.w, rink.h, 21);
    g.fill();

    // Clip decorative rink markings inside ice sheet
    g.clip();
    // Subtle diagonal ice sheen glare
    g.fillStyle = 'rgba(186, 230, 255, 0.18)';
    g.beginPath();
    g.moveTo(rink.x - 40, rink.y + rink.h * 0.45);
    g.lineTo(rink.x + rink.w + 40, rink.y + rink.h * 0.25);
    g.lineTo(rink.x + rink.w + 40, rink.y + rink.h * 0.36);
    g.lineTo(rink.x - 40, rink.y + rink.h * 0.56);
    g.closePath();
    g.fill();

    // Center line & tee line
    g.strokeStyle = 'rgba(89, 166, 217, 0.25)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(target.x, rink.y);
    g.lineTo(target.x, rink.y + rink.h);
    g.moveTo(rink.x, target.y);
    g.lineTo(rink.x + rink.w, target.y);
    g.stroke();

    // 5 glossy concentric target rings (House) with score labels!
    for (const rg of RING_DEFS) {
      const rr = target.r * rg.frac;
      g.beginPath();
      g.arc(target.x, target.y, rr, 0, Math.PI * 2);
      g.fillStyle = rg.fill;
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = rg.stroke;
      g.stroke();
    }

    // Score labels along vertical axis of rings
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 11px Fredoka, sans-serif';
    for (let i = 0; i < RING_DEFS.length; i++) {
      const cur = RING_DEFS[i];
      const next = RING_DEFS[i + 1];
      if (!next) {
        g.fillStyle = cur.labelCol;
        g.font = '700 12px Fredoka, sans-serif';
        g.fillText('100', target.x, target.y);
      } else {
        const midR = target.r * ((cur.frac + next.frac) / 2);
        g.fillStyle = cur.labelCol;
        g.fillText(`${cur.pts}`, target.x, target.y + midR);
      }
    }

    // Mid-lane hog line & distance markers
    const hogY = rink.y + rink.h * 0.58;
    g.strokeStyle = 'rgba(238, 90, 64, 0.32)';
    g.lineWidth = 2.5;
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(rink.x + 8, hogY);
    g.lineTo(rink.x + rink.w - 8, hogY);
    g.stroke();

    // Launch line & cute hack foot-block
    const launchY = rink.y + rink.h * 0.89;
    g.strokeStyle = 'rgba(89, 166, 217, 0.35)';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(rink.x + 12, launchY);
    g.lineTo(rink.x + rink.w - 12, launchY);
    g.stroke();
    g.setLineDash([]);

    g.fillStyle = '#59A6D9';
    g.beginPath();
    g.roundRect(target.x - 16, launchY + 20, 32, 9, 4);
    g.fill();

    // Sliding ice trails
    for (const t of trails) {
      g.globalAlpha = (t.life / 0.45) * 0.28;
      g.fillStyle = t.color;
      g.beginPath();
      g.arc(t.x, t.y, t.r * (t.life / 0.45), 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();

    // Inner white crisp rim on rink
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(rink.x, rink.y, rink.w, rink.h, 21);
    g.stroke();

    // Aim guide & power meter
    if (drag.active && phase === 'aiming' && activeStone) {
      const dx = drag.sx - drag.cx;
      const dy = drag.sy - drag.cy;
      const len = Math.hypot(dx, dy);
      if (len > 10) {
        const maxPull = 200;
        const pull = Math.min(len, maxPull);
        const pct = pull / maxPull;
        const nx = dx / len, ny = dy / len;

        // Slingshot band line behind stone
        g.strokeStyle = 'rgba(255, 114, 86, 0.55)';
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(activeStone.x, activeStone.y);
        g.lineTo(activeStone.x - nx * pull * 0.35, activeStone.y - ny * pull * 0.35);
        g.stroke();

        // Forward dotted trajectory preview
        for (let i = 1; i <= 10; i++) {
          const dist = i * (18 + pull * 0.2);
          g.beginPath();
          g.arc(activeStone.x + nx * dist, activeStone.y + ny * dist, Math.max(2.6, 6.2 - i * 0.38), 0, Math.PI * 2);
          g.fillStyle = pct > 0.8 ? '#EE5A40' : activeStone.owner.color;
          g.globalAlpha = 0.9 - i * 0.08;
          g.fill();
        }
        g.globalAlpha = 1;

        // Compact power badge near stone
        const barW = 54, barH = 8;
        const bx = activeStone.x - barW / 2;
        const by = activeStone.y + activeStone.r + 12;
        g.fillStyle = 'rgba(255,255,255,0.95)';
        g.beginPath();
        g.roundRect(bx - 2, by - 2, barW + 4, barH + 4, 6);
        g.fill();
        g.fillStyle = pct > 0.8 ? '#EE5A40' : pct > 0.45 ? '#F2B705' : '#38C6A0';
        g.beginPath();
        g.roundRect(bx, by, barW * pct, barH, 4);
        g.fill();
      }
    }

    // Stones
    for (const s of stones) drawStone(s);

    // Collision / bullseye sparks
    for (const p of sparks) {
      g.globalAlpha = Math.max(0, p.life / 0.5);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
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
    if (!drag.active || phase !== 'aiming' || !activeStone) return;
    drag.active = false;
    const dx = drag.sx - drag.cx;
    const dy = drag.sy - drag.cy;
    const len = Math.hypot(dx, dy);
    if (len > 14) {
      const pull = Math.min(len, 200);
      const power = pull * 5.85;
      activeStone.vx = (dx / len) * power;
      activeStone.vy = (dy / len) * power;
      activeStone.spin = (Math.random() - 0.5) * 3.5;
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

  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('resize', resize);
    party.destroy();
  };
}
