// ============================================================================
// 搖搖鬆餅疊疊樂 (Pancake Stack) — 1–4 Player Infinite Stack Survival!
// Each player stacks continuously until they miss or the pancake gets too thin!
// Pure mouse / touch 1-click timing judgment.
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="ps-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4E6;touch-action:none;user-select:none;">
      <canvas id="ps-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div id="ps-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🥞 搖搖鬆餅疊疊樂
      </div>

      <div id="ps-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        無限往上疊！偏掉會切細，太細或掉下去就換下一位！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#ps-wrap');
  const canvas = container.querySelector('#ps-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#ps-hud');
  const tipEl = container.querySelector('#ps-tip');

  let W = 600, H = 700, dpr = 1;
  function resize() {
    const oldW = W, oldH = H;
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (stack && stack.length) {
      const dx = (W - oldW) / 2;
      const dy = H - oldH;
      for (const s of stack) { s.x += dx; s.y += dy; }
      swing.x += dx;
      if (dropping) { dropping.x += dx; dropping.y += dy; }
    }
  }

  const PANCAKE_H = 26;
  const MIN_PLAYABLE_W = 14; // When narrower than this, the sliver snaps off and ends the run!
  const PERFECT_TOL = 6;     // Strict sweet-spot so slight misses gradually shrink the tower

  let stack = [];
  let slices = [];           // Falling trimmed pieces for juicy visual feedback
  let swing = { x: 300, w: 160, dir: 1, speed: 220 };
  let dropping = null;
  let phase = 'idle';        // idle | swinging | dropping | over
  let camY = 0;
  let layers = 0;
  let perfects = 0;
  let baseWidth = 170;
  let particles = [];
  let rafId = null, lastTime = 0, nextTimer = null;

  resize();

  function plateY() { return H - 72; }

  function updateHUD() {
    const p = party.currentPlayer();
    const top = stack[stack.length - 1];
    const pct = top ? Math.max(0, Math.round((top.w / baseWidth) * 100)) : 100;
    const warn = pct <= 25 ? ' ⚠️' : '';
    if (p) {
      hudEl.textContent = `${p.emoji} ${p.short} · 第 ${layers} 層 · 剩 ${pct}% 寬${warn}`;
    } else {
      hudEl.textContent = `🥞 搖搖鬆餅疊疊樂 · 第 ${layers} 層`;
    }
  }

  function initRunStack() {
    baseWidth = Math.min(180, W * 0.44);
    stack = [{ x: W / 2, w: baseWidth, y: plateY() - PANCAKE_H, color: '#F6B966', owner: null }];
    slices = [];
    camY = 0;
    layers = 0;
    perfects = 0;
  }

  function spawnSwing(player) {
    const top = stack[stack.length - 1];
    // Speed scales gently with height so endless runs stay tense and always conclude!
    const speed = Math.min(560, 210 + layers * 15 + (top.w < 40 ? 45 : 0));
    const startSide = Math.random() < 0.5 ? -1 : 1;
    const limit = Math.min(W * 0.38, 190);
    swing = {
      x: W / 2 + startSide * (limit * 0.6),
      w: top.w,
      dir: -startSide,
      speed,
      color: player ? player.color : '#FFD485'
    };
    dropping = null;
    phase = 'swinging';
  }

  const party = createPartyController(wrap, ctx, {
    title: '搖搖鬆餅疊疊樂',
    emoji: '🥞',
    description: '一人一口氣無限往上疊！偏掉一點就會越切越細，只剩一點點或掉下去就換下一位！看誰疊最高！',
    defaultPlayers: 1,
    defaultRounds: 1,
    onStartMatch() {
      initRunStack();
    },
    onStartTurn(player) {
      initRunStack();
      spawnSwing(player);
      updateHUD();
      tipEl.textContent = `${player.emoji} ${player.name}：點一下放下鬆餅，越對準越不會變細！`;
    }
  });

  function burst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 55 + Math.random() * 170;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, r: 3.5 + Math.random() * 4, color, life: 0.55 });
    }
  }

  function spawnFallingSlice(x, y, w, dir, color) {
    if (w < 2) return;
    slices.push({
      x,
      y,
      w,
      vx: dir * (70 + Math.random() * 60),
      vy: -80,
      rot: 0,
      vrot: dir * (2.5 + Math.random() * 2.5),
      color,
      life: 1.4
    });
  }

  function endPlayerRun(reasonText) {
    phase = 'over';
    const p = party.currentPlayer();
    const score = layers * 10 + perfects * 5;
    tipEl.textContent = reasonText;
    clearTimeout(nextTimer);
    nextTimer = setTimeout(() => {
      party.finishTurn(score, `🥞 ${p.emoji} ${p.short} 疊了 ${layers} 層（${score} 分）！`);
      hudEl.textContent = party.getHUDText();
    }, 950);
  }

  function update(dt) {
    const top = stack[stack.length - 1];
    const targetCamY = top ? Math.max(0, (H * 0.62) - top.y) : 0;
    camY += (targetCamY - camY) * Math.min(1, dt * 7);

    if (phase === 'swinging') {
      const limit = Math.min(W * 0.38, 190);
      swing.x += swing.dir * swing.speed * dt;
      if (swing.x > W / 2 + limit) { swing.x = W / 2 + limit; swing.dir = -1; }
      if (swing.x < W / 2 - limit) { swing.x = W / 2 - limit; swing.dir = 1; }
    } else if (phase === 'dropping' && dropping) {
      dropping.vy += 1550 * dt;
      dropping.y += dropping.vy * dt;

      const landY = top.y - PANCAKE_H;
      if (dropping.y >= landY) {
        const p = party.currentPlayer();
        const diff = Math.abs(dropping.x - top.x);
        const topLeft = top.x - top.w / 2;
        const topRight = top.x + top.w / 2;
        const dropLeft = dropping.x - dropping.w / 2;
        const dropRight = dropping.x + dropping.w / 2;

        const overlapLeft = Math.max(topLeft, dropLeft);
        const overlapRight = Math.min(topRight, dropRight);
        const overlapW = overlapRight - overlapLeft;

        // 1. Complete miss!
        if (overlapW <= 0) {
          ctx.sound.gameOver();
          const dir = dropping.x >= top.x ? 1 : -1;
          spawnFallingSlice(dropping.x, landY, dropping.w, dir, '#FFD485');
          burst(dropping.x, landY + PANCAKE_H / 2, '#FF7A59', 18);
          endPlayerRun(`💥 放偏掉下去啦！${p.short} 共疊了 ${layers} 層！`);
          return;
        }

        // 2. Perfect snap! No shrinkage + bonus!
        if (diff <= PERFECT_TOL) {
          layers += 1;
          perfects += 1;
          stack.push({ x: top.x, w: top.w, y: landY, color: '#FFD166', owner: p });
          ctx.sound.win();
          burst(top.x, landY, '#FFD166', 18);
          ctx.scorePop?.('✨ 完美！', { sub: `第 ${layers} 層`, theme: 'gold', duration: 600 });
          updateHUD();
          tipEl.textContent = `✨ 完美對準！連疊 ${layers} 層，繼續往上疊！`;
          spawnSwing(p);
          return;
        }

        // 3. Partial overlap -> slice off the overhang!
        const cutDir = dropping.x > top.x ? 1 : -1;
        const cutW = dropping.w - overlapW;
        const cutX = cutDir > 0 ? (overlapRight + cutW / 2) : (overlapLeft - cutW / 2);
        spawnFallingSlice(cutX, landY, cutW, cutDir, '#F4A261');

        // Too thin to keep balancing -> guaranteed exciting end!
        if (overlapW < MIN_PLAYABLE_W) {
          ctx.sound.gameOver();
          spawnFallingSlice((overlapLeft + overlapRight) / 2, landY, overlapW, -cutDir, '#FFD485');
          burst((overlapLeft + overlapRight) / 2, landY, '#FF7A59', 16);
          endPlayerRun(`💥 只剩一點點撐不住塌掉啦！${p.short} 共疊了 ${layers} 層！`);
          return;
        }

        const newX = (overlapLeft + overlapRight) / 2;
        layers += 1;
        const palette = ['#FCC875', '#F9B97E', '#FFE099', '#F7C1A6'];
        stack.push({ x: newX, w: overlapW, y: landY, color: palette[layers % palette.length], owner: p });
        ctx.sound.pop();
        burst(newX, landY, p.color, 10);

        if (overlapW < 34) {
          ctx.scorePop?.('好險！', { sub: `剩超細！第 ${layers} 層`, theme: 'coral', duration: 550 });
          tipEl.textContent = `😱 剩超細一片啦！穩住第 ${layers} 層！`;
        } else {
          tipEl.textContent = `🥞 第 ${layers} 層成功！偏掉一點會變細，繼續疊！`;
        }
        updateHUD();
        spawnSwing(p);
      }
    }

    for (let i = slices.length - 1; i >= 0; i--) {
      const s = slices[i];
      s.vy += 1200 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.vrot * dt;
      s.life -= dt;
      if (s.life <= 0) slices.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 380 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function drawPancake(x, y, w, color, emoji = null) {
    const r = Math.min(13, w / 2);
    g.fillStyle = color;
    g.strokeStyle = '#C98332';
    g.lineWidth = Math.min(3, Math.max(1.5, w * 0.12));
    g.beginPath();
    g.roundRect(x - w / 2, y, w, PANCAKE_H, r);
    g.fill();
    g.stroke();

    // Cute syrup drizzle line (skip if super thin)
    if (w >= 20) {
      g.fillStyle = 'rgba(255, 143, 171, 0.55)';
      g.beginPath();
      g.roundRect(x - w * 0.42, y + 3, w * 0.84, 7, Math.min(4, w * 0.2));
      g.fill();
    }

    if (emoji && w >= 32) {
      g.font = '15px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(emoji, x, y + PANCAKE_H / 2 + 1);
    }
  }

  function render() {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFF4DC');
    bg.addColorStop(1, '#FFE8F0');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Subtle height indicator lines in background
    g.save();
    g.translate(0, camY);

    g.strokeStyle = 'rgba(201, 131, 50, 0.12)';
    g.lineWidth = 1.5;
    g.setLineDash([6, 8]);
    const minLayer = Math.max(1, Math.floor((layers - 2) / 5) * 5);
    for (let lv = minLayer; lv <= layers + 12; lv += 5) {
      const ly = plateY() - PANCAKE_H - lv * PANCAKE_H;
      g.beginPath();
      g.moveTo(20, ly);
      g.lineTo(W - 20, ly);
      g.stroke();
      g.fillStyle = 'rgba(180, 110, 40, 0.4)';
      g.font = 'bold 12px sans-serif';
      g.textAlign = 'left';
      g.fillText(`${lv}層`, 22, ly - 5);
    }
    g.setLineDash([]);

    // Plate
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#E4C9A8';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(W / 2, plateY() + 4, Math.min(130, W * 0.34), 18, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Stack
    for (const s of stack) {
      drawPancake(s.x, s.y, s.w, s.color, s.owner ? s.owner.emoji : null);
    }

    // Falling cut-off slices
    for (const s of slices) {
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, s.life / 0.8));
      g.translate(s.x, s.y + PANCAKE_H / 2);
      g.rotate(s.rot);
      drawPancake(0, -PANCAKE_H / 2, s.w, s.color, null);
      g.restore();
    }

    // Swinging pancake at top of screen
    const top = stack[stack.length - 1];
    const hangY = (top ? top.y : plateY()) - 140;
    if (phase === 'swinging') {
      g.strokeStyle = '#D4A574';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(swing.x, hangY - 90);
      g.lineTo(swing.x, hangY);
      g.stroke();
      const p = party.currentPlayer();
      drawPancake(swing.x, hangY, swing.w, '#FFD485', p ? p.emoji : null);
    } else if (phase === 'dropping' && dropping) {
      drawPancake(dropping.x, dropping.y, dropping.w, '#FFD485', dropping.emoji);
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
    if (e.target !== canvas || phase !== 'swinging') return;
    const top = stack[stack.length - 1];
    const hangY = (top ? top.y : plateY()) - 140;
    const p = party.currentPlayer();
    dropping = { x: swing.x, y: hangY, w: swing.w, vy: 110, emoji: p ? p.emoji : null };
    phase = 'dropping';
    ctx.sound.click();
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
