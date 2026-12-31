// ============================================================================
// 棉花糖抓娃娃機 (Claw Catcher) — 1–4 Player 1-Click Swing & Drop Game!
// Tap once to stop the claw, watch it drop & scoop candy plushies!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=70';

const ITEMS_POOL = [
  { emoji: '🧸', pts: 100, r: 22, weight: 1 },
  { emoji: '🧁', pts: 65, r: 20, weight: 2 },
  { emoji: '🍩', pts: 50, r: 19, weight: 3 },
  { emoji: '🍬', pts: 35, r: 17, weight: 4 },
  { emoji: '🍓', pts: 45, r: 17, weight: 3 },
  { emoji: '💣', pts: -20, r: 18, weight: 2 }
];

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="cc-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF0F5;touch-action:none;user-select:none;">
      <canvas id="cc-canvas" style="width:100%;height:100%;display:block;"></canvas>
      <div id="cc-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🎣 棉花糖抓娃娃機
      </div>
      <div id="cc-tip" style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">
        看準黃金小熊點一下螢幕，放夾抓取！每回合 2 夾！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#cc-wrap');
  const canvas = container.querySelector('#cc-canvas');
  const g = canvas.getContext('2d');
  const hudEl = container.querySelector('#cc-hud');
  const tipEl = container.querySelector('#cc-tip');

  let W = 600, H = 700, dpr = 1;
  let box = { x: 80, y: 74, w: 360, h: 520 };

  function computeBox() {
    const padTop = 74, padBot = 58;
    const availH = Math.max(300, H - padTop - padBot);
    const availW = Math.max(260, W - 28);
    const bw = Math.min(availW, availH * 0.78, 460);
    const bh = Math.min(availH, bw / 0.72);
    box = { x: (W - bw) / 2, y: padTop + (availH - bh) / 2, w: bw, h: bh };
  }

  function resize() {
    const r = wrap.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(300, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeBox();
  }
  resize();

  let items = [];
  let claw = { x: 0.5, y: 0.14, dir: 1, speed: 0.72, grabbed: null }; // normalized inside box
  let phase = 'idle'; // idle | swing | drop | lift | done
  let grabsLeft = 2;
  let turnPts = 0;
  let floatMsg = null;
  let rafId = null, lastTime = 0, nextTimer = null;

  function pickTemplate() {
    const total = ITEMS_POOL.reduce((a, b) => a + b.weight, 0);
    let r = Math.random() * total;
    for (const it of ITEMS_POOL) { r -= it.weight; if (r <= 0) return it; }
    return ITEMS_POOL[0];
  }

  function populateItems() {
    items = [];
    for (let i = 0; i < 12; i++) {
      const tpl = i === 0 ? ITEMS_POOL[0] : pickTemplate();
      items.push({
        nx: 0.12 + (i % 6) * 0.15 + (Math.random() - 0.5) * 0.05,
        ny: (i < 6 ? 0.84 : 0.71) + (Math.random() - 0.5) * 0.06,
        emoji: tpl.emoji,
        pts: tpl.pts,
        r: tpl.r,
        taken: false
      });
    }
  }

  const party = createPartyController(wrap, ctx, {
    title: '棉花糖抓娃娃機',
    emoji: '🎣',
    description: '1～4 人輪流抓娃娃！點一下螢幕放夾，小熊 +100 分、甜點 +35～65 分、小心炸彈 -20 分！',
    defaultPlayers: 1,
    defaultRounds: 3,
    roundOptions: [2, 3, 5],
    onStartTurn(player, pState) {
      if (pState.turnIdx === 0 || items.filter((i) => !i.taken).length < 5) populateItems();
      grabsLeft = 2;
      turnPts = 0;
      claw = { x: 0.5, y: 0.14, dir: Math.random() < 0.5 ? 1 : -1, speed: 0.62 + (pState.round - 1) * 0.12, grabbed: null };
      phase = 'swing';
      hudEl.textContent = `${party.getHUDText()} · 剩 ${grabsLeft} 夾`;
      tipEl.textContent = `${player.emoji} ${player.name}：點一下放夾抓娃娃！`;
    }
  });

  function update(dt) {
    if (phase === 'swing') {
      claw.x += claw.dir * claw.speed * dt;
      if (claw.x > 0.88) { claw.x = 0.88; claw.dir = -1; }
      if (claw.x < 0.12) { claw.x = 0.12; claw.dir = 1; }
    } else if (phase === 'drop') {
      claw.y += 1.05 * dt;
      const cx = box.x + claw.x * box.w;
      const cy = box.y + claw.y * box.h;
      for (const it of items) {
        if (it.taken) continue;
        const ix = box.x + it.nx * box.w;
        const iy = box.y + it.ny * box.h;
        if (Math.hypot(cx - ix, cy + 16 - iy) < it.r + 14) {
          it.taken = true;
          claw.grabbed = it;
          phase = 'lift';
          ctx.sound.pop();
          break;
        }
      }
      if (phase === 'drop' && claw.y >= 0.86) {
        phase = 'lift';
        ctx.sound.click();
      }
    } else if (phase === 'lift') {
      claw.y -= 1.05 * dt;
      if (claw.y <= 0.14) {
        claw.y = 0.14;
        const p = party.currentPlayer();
        if (claw.grabbed) {
          const pts = claw.grabbed.pts;
          turnPts = Math.max(0, turnPts + pts);
          if (pts >= 65) ctx.sound.win();
          else if (pts < 0) ctx.sound.gameOver();
          else ctx.sound.bigEat();
          floatMsg = {
            x: box.x + claw.x * box.w,
            y: box.y + 0.24 * box.h,
            text: pts >= 0 ? `${claw.grabbed.emoji} +${pts}` : `💥 ${pts}`,
            color: pts >= 0 ? '#FF7A59' : '#555',
            life: 1.0
          };
          claw.grabbed = null;
        } else {
          floatMsg = { x: box.x + claw.x * box.w, y: box.y + 0.24 * box.h, text: '沒夾到～', color: '#8C7360', life: 0.9 };
        }
        grabsLeft -= 1;
        hudEl.textContent = `${party.getHUDText()} · 剩 ${grabsLeft} 夾`;
        if (grabsLeft <= 0) {
          phase = 'done';
          clearTimeout(nextTimer);
          nextTimer = setTimeout(() => {
            party.finishTurn(turnPts, `🎣 ${p.emoji} ${p.short} 夾回 +${turnPts} 分！`);
            hudEl.textContent = party.getHUDText();
          }, 900);
        } else {
          phase = 'swing';
        }
      }
    }

    if (floatMsg) {
      floatMsg.y -= 32 * dt;
      floatMsg.life -= dt;
      if (floatMsg.life <= 0) floatMsg = null;
    }
  }

  function render() {
    g.fillStyle = '#FFF0F5';
    g.fillRect(0, 0, W, H);

    // Cabinet frame
    g.fillStyle = '#FF9EB8';
    g.strokeStyle = '#DF6D8E';
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(box.x - 10, box.y - 10, box.w + 20, box.h + 20, 28);
    g.fill();
    g.stroke();

    // Glass inside
    g.fillStyle = '#FFFDF9';
    g.beginPath();
    g.roundRect(box.x, box.y, box.w, box.h, 20);
    g.fill();

    // Rail
    g.fillStyle = '#FFD166';
    g.fillRect(box.x + 12, box.y + 24, box.w - 24, 10);

    // Items on floor
    for (const it of items) {
      if (it.taken) continue;
      const ix = box.x + it.nx * box.w;
      const iy = box.y + it.ny * box.h;
      g.font = `${Math.round(it.r * 1.9)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(it.emoji, ix, iy);
    }

    // Claw string & arms
    const cx = box.x + claw.x * box.w;
    const cy = box.y + claw.y * box.h;
    g.strokeStyle = '#8C7360';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(cx, box.y + 29);
    g.lineTo(cx, cy);
    g.stroke();

    g.strokeStyle = '#FF7A59';
    g.lineWidth = 5;
    g.lineCap = 'round';
    const open = claw.grabbed ? 10 : 18;
    g.beginPath();
    g.moveTo(cx, cy); g.lineTo(cx - open, cy + 16); g.lineTo(cx - open + 7, cy + 28);
    g.moveTo(cx, cy); g.lineTo(cx + open, cy + 16); g.lineTo(cx + open - 7, cy + 28);
    g.stroke();

    if (claw.grabbed) {
      g.font = `${Math.round(claw.grabbed.r * 1.9)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(claw.grabbed.emoji, cx, cy + 24);
    }

    if (floatMsg) {
      g.globalAlpha = Math.max(0, floatMsg.life);
      g.font = '700 22px Fredoka, Noto Sans TC, sans-serif';
      g.textAlign = 'center';
      g.fillStyle = floatMsg.color;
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
    if (e.target !== canvas || phase !== 'swing') return;
    phase = 'drop';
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
