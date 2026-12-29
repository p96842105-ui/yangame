// ============================================================================
// 搖搖鬆餅疊疊樂 (Pancake Stack) — 1–4 Player Pure 1-Click Timing Judgment!
// Click anywhere when the swinging pancake lines up with the stack!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=44';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="ps-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4E6;touch-action:none;user-select:none;">
      <canvas id="ps-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <div id="ps-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🥞 搖搖鬆餅疊疊樂
      </div>

      <div id="ps-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        抓準時機「點一下螢幕」放下鬆餅，越對準越高分！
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
    dpr = Math.min(window.devicePixelRatio || 1, 2);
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
  resize();

  const PANCAKE_H = 26;
  let stack = [];
  let swing = { x: 300, w: 150, dir: 1, speed: 240 };
  let dropping = null;
  let phase = 'idle'; // idle | swinging | dropping | done
  let camY = 0;
  let particles = [];
  let rafId = null, lastTime = 0, nextTimer = null;

  function plateY() { return H - 72; }

  function initStack() {
    stack = [{ x: W / 2, w: Math.min(180, W * 0.44), y: plateY() - PANCAKE_H, color: '#F6B966', owner: null }];
    camY = 0;
  }

  function spawnSwing(player) {
    const top = stack[stack.length - 1];
    const level = stack.length;
    swing = {
      x: W / 2,
      w: Math.max(76, top.w),
      dir: Math.random() < 0.5 ? 1 : -1,
      speed: Math.min(460, 210 + level * 22),
      color: player.color
    };
    dropping = null;
    phase = 'swinging';
  }

  const party = createPartyController(wrap, ctx, {
    title: '搖搖鬆餅疊疊樂',
    emoji: '🥞',
    description: '純「單點一下」時機判斷！大家輪流把鬆餅疊成高塔，越對準分數越高，放歪會變窄、掉下去直接 0 分！',
    defaultPlayers: 4,
    defaultRounds: 5,
    roundOptions: [3, 5],
    onStartMatch() {
      initStack();
    },
    onStartTurn(player) {
      if (stack.length === 0) initStack();
      spawnSwing(player);
      hudEl.textContent = `${party.getHUDText()} · 疊高 ${stack.length - 1}層`;
      tipEl.textContent = `${player.emoji} ${player.name}：對準下方鬆餅，點一下放下！`;
    }
  });

  function burst(x, y, color) {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 150;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3.5 + Math.random() * 4, color, life: 0.5 });
    }
  }

  function update(dt) {
    const top = stack[stack.length - 1];
    const targetCamY = top ? Math.max(0, (H * 0.58) - top.y) : 0;
    camY += (targetCamY - camY) * Math.min(1, dt * 6);

    if (phase === 'swinging') {
      const limit = Math.min(W * 0.36, 175);
      swing.x += swing.dir * swing.speed * dt;
      if (swing.x > W / 2 + limit) { swing.x = W / 2 + limit; swing.dir = -1; }
      if (swing.x < W / 2 - limit) { swing.x = W / 2 - limit; swing.dir = 1; }
    } else if (phase === 'dropping' && dropping) {
      dropping.vy += 1400 * dt;
      dropping.y += dropping.vy * dt;

      const landY = top.y - PANCAKE_H;
      if (dropping.y >= landY) {
        const diff = Math.abs(dropping.x - top.x);
        const maxAllowed = (top.w + dropping.w) * 0.48;
        const p = party.currentPlayer();

        if (diff > maxAllowed) {
          // Missed the stack!
          phase = 'done';
          ctx.sound.gameOver();
          burst(dropping.x, landY, '#FF7A59');
          tipEl.textContent = `💥 哎呀放偏掉下去啦！${p.short} 本回合 0 分！`;
          clearTimeout(nextTimer);
          nextTimer = setTimeout(() => {
            // Reset stack base slightly if needed so next player can keep playing
            party.finishTurn(0, `🥞 ${p.emoji} ${p.short} 鬆餅滑下去了（0 分）！`);
            hudEl.textContent = party.getHUDText();
          }, 950);
        } else {
          // Landed!
          phase = 'done';
          const isPerfect = diff < 12;
          const newW = isPerfect ? top.w : Math.max(54, top.w - diff * 0.65);
          const newX = isPerfect ? top.x : (dropping.x + top.x) / 2;
          stack.push({ x: newX, w: newW, y: landY, color: isPerfect ? '#FFD166' : '#FCC875', owner: p });

          const pts = isPerfect ? 100 : Math.max(20, Math.round(90 - diff * 0.8));
          if (isPerfect) {
            ctx.sound.win();
            burst(newX, landY, '#FFD166');
            tipEl.textContent = `✨ 完美重疊！${p.short} +100 分！`;
          } else {
            ctx.sound.pop();
            burst(newX, landY, p.color);
            tipEl.textContent = `🥞 疊上去啦！${p.short} +${pts} 分！`;
          }
          clearTimeout(nextTimer);
          nextTimer = setTimeout(() => {
            party.finishTurn(pts, `🥞 ${p.emoji} ${p.short} 疊出 +${pts} 分${isPerfect ? '（完美！）' : ''}！`);
            hudEl.textContent = party.getHUDText();
          }, 800);
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function drawPancake(x, y, w, color, emoji = null) {
    g.fillStyle = color;
    g.strokeStyle = '#C98332';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(x - w / 2, y, w, PANCAKE_H, 13);
    g.fill();
    g.stroke();

    // Cute syrup drizzle line
    g.fillStyle = 'rgba(255, 143, 171, 0.55)';
    g.beginPath();
    g.roundRect(x - w * 0.42, y + 3, w * 0.84, 7, 4);
    g.fill();

    if (emoji) {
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

    g.save();
    g.translate(0, camY);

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

    // Swinging pancake at top of screen
    const top = stack[stack.length - 1];
    const hangY = (top ? top.y : plateY()) - 150;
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
      g.globalAlpha = Math.max(0, pt.life / 0.5);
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
    const hangY = (top ? top.y : plateY()) - 150;
    const p = party.currentPlayer();
    dropping = { x: swing.x, y: hangY, w: swing.w, vy: 80, emoji: p ? p.emoji : null };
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
