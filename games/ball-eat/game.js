// ============================================================================
// Q 球大吞噬 (Ball Eat) — Cute Q-Style Growth & Absorption Game
// Controls: Mouse / WASD / Arrow Keys / Mobile Touch Drag
// ============================================================================

const WORLD_SIZE = 2200;
const FOOD_COUNT = 120;
const AI_COUNT = 22;

const PASTEL_PALETTE = [
  { fill: '#FF9AA2', stroke: '#E06D78', cheek: '#FF6B7B' }, // Strawberry Pink
  { fill: '#FFB7B2', stroke: '#E3847D', cheek: '#FF758F' }, // Peach
  { fill: '#FFDAC1', stroke: '#E2A982', cheek: '#FF8C69' }, // Apricot
  { fill: '#FFE680', stroke: '#D9B63E', cheek: '#FFA94D' }, // Lemon
  { fill: '#B5EAD7', stroke: '#6EC4A7', cheek: '#FF8FAB' }, // Mint
  { fill: '#9EE6CF', stroke: '#5CBFA0', cheek: '#FF8FAB' }, // Seafoam
  { fill: '#C7CEEA', stroke: '#8E99C9', cheek: '#FF8FAB' }, // Periwinkle
  { fill: '#FFAE6B', stroke: '#D9803B', cheek: '#FF6B6B' }  // Tangerine (Giants love this!)
];

const PLAYER_COLOR = { fill: '#6CC9F7', stroke: '#3B9ED4', cheek: '#FF82A9' };

function rand(min, max) {
  return min + Math.random() * (max - min);
}
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function mount(container, ctx) {
  let bestSize = ctx.getBest(22);

  container.innerHTML = `
    <div id="be-stage-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFFDF7;touch-action:none;user-select:none;">
      <canvas id="be-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <!-- Ultra-compact Floating Pill HUD (fits neatly between ☰ and ↻) -->
      <div style="position:fixed;top:max(12px, env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.95);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(74,55,40,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        <span>🫧 <span id="be-size">22</span></span>
        <span style="opacity:0.35">·</span>
        <span>吞 <span id="be-eaten">0</span></span>
        <span style="opacity:0.35">·</span>
        <span id="be-rank">#--</span>
        <span style="opacity:0.35">·</span>
        <span style="color:var(--coral-shadow)">🏆 <span id="be-best">${bestSize}</span></span>
      </div>
      <div id="be-tip" style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.96);border:2px solid var(--border);font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;">
        👆 移動滑鼠或拖曳螢幕吃小球、閃大球！
      </div>

      <!-- Start / Game Over Overlay -->
      <div id="be-overlay" style="position:absolute;inset:0;background:rgba(255,249,240,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;">
        <div id="be-ov-emoji" style="font-size:50px;line-height:1;">🫧</div>
        <h3 id="be-ov-title" style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">Q 球大吞噬</h3>
        <p id="be-ov-desc" style="margin:0;max-width:320px;font-size:13px;color:var(--ink-muted);">
          撞到比你小的球就會吸收長大！一開始要閃開橘紅色的超大球，長大後再反吃它們！
        </p>
        <p style="margin:0;font-size:12px;color:var(--ink-muted);">
          🖱️ 滑鼠移動 / 觸控拖曳即可暢玩
        </p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button id="be-start-btn" type="button" class="btn btn-coral btn-lg">開始吞噬！</button>
          <button id="be-exit-btn" type="button" class="btn btn-lg" style="background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#be-stage-wrap');
  const canvas = container.querySelector('#be-canvas');
  const g = canvas.getContext('2d');

  const sizeEl = container.querySelector('#be-size');
  const eatenEl = container.querySelector('#be-eaten');
  const rankEl = container.querySelector('#be-rank');
  const bestEl = container.querySelector('#be-best');

  const overlayEl = container.querySelector('#be-overlay');
  const ovEmoji = container.querySelector('#be-ov-emoji');
  const ovTitle = container.querySelector('#be-ov-title');
  const ovDesc = container.querySelector('#be-ov-desc');
  const startBtn = container.querySelector('#be-start-btn');

  let width = 800;
  let height = 500;
  let dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);

  function resize() {
    const rect = wrap.getBoundingClientRect();
    width = Math.max(300, rect.width);
    height = Math.max(300, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  // Game state
  let running = false;
  let rafId = null;
  let lastTime = 0;

  let player = null;
  let foods = [];
  let aiBalls = [];
  let particles = [];
  let floatTexts = [];
  let bgBubbles = [];
  let camera = { x: WORLD_SIZE / 2, y: WORLD_SIZE / 2, zoom: 1.0 };

  // Input state
  const keys = new Set();
  const pointer = { active: false, mode: 'none', x: 0, y: 0, originX: 0, originY: 0, dx: 0, dy: 0 };

  function initBgBubbles() {
    bgBubbles = [];
    for (let i = 0; i < 48; i++) {
      bgBubbles.push({
        x: rand(80, WORLD_SIZE - 80),
        y: rand(80, WORLD_SIZE - 80),
        r: rand(26, 84),
        alpha: rand(0.06, 0.14),
        color: i % 2 === 0 ? '#FFD8B8' : '#C8EFE3'
      });
    }
  }

  function spawnFood(awayFromPlayer = false) {
    let x = rand(60, WORLD_SIZE - 60);
    let y = rand(60, WORLD_SIZE - 60);
    if (awayFromPlayer && player && dist(x, y, player.x, player.y) < player.r + 120) {
      x = clamp(x + 280, 60, WORLD_SIZE - 60);
    }
    const palette = PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)];
    return {
      x,
      y,
      r: rand(6.5, 10.5),
      color: palette.fill,
      stroke: palette.stroke,
      phase: rand(0, Math.PI * 2)
    };
  }

  function spawnAI(tier = 'mixed', safeFromPlayer = true) {
    let r;
    if (tier === 'small') r = rand(12, 19);
    else if (tier === 'medium') r = rand(24, 46);
    else if (tier === 'giant') r = rand(64, 96);
    else {
      const roll = Math.random();
      if (roll < 0.45) r = rand(12, 20);
      else if (roll < 0.82) r = rand(23, 48);
      else r = rand(60, 92);
    }

    let x = rand(r + 60, WORLD_SIZE - r - 60);
    let y = rand(r + 60, WORLD_SIZE - r - 60);
    if (safeFromPlayer && player) {
      for (let tries = 0; tries < 15; tries++) {
        if (dist(x, y, player.x, player.y) > player.r + r + 240) break;
        x = rand(r + 60, WORLD_SIZE - r - 60);
        y = rand(r + 60, WORLD_SIZE - r - 60);
      }
    }

    const palette = tier === 'giant'
      ? PASTEL_PALETTE[7]
      : PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)];

    const angle = rand(0, Math.PI * 2);
    return {
      x,
      y,
      r,
      vx: Math.cos(angle) * 60,
      vy: Math.sin(angle) * 60,
      dirX: Math.cos(angle),
      dirY: Math.sin(angle),
      wanderTimer: rand(0.6, 2.2),
      color: palette,
      squish: 0
    };
  }

  function addPopEffects(x, y, color, count = 10, label = null) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(45, 165);
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: rand(3, 6.5),
        color,
        life: 0.45,
        maxLife: 0.45
      });
    }
    if (label) {
      floatTexts.push({ x, y: y - 10, text: label, life: 0.85, maxLife: 0.85 });
    }
  }

  function resetGame() {
    initBgBubbles();
    player = {
      x: WORLD_SIZE / 2,
      y: WORLD_SIZE / 2,
      r: 22,
      vx: 0,
      vy: 0,
      dirX: 1,
      dirY: 0,
      eaten: 0,
      squish: 0,
      nervous: false,
      happyTimer: 0
    };
    camera.x = player.x;
    camera.y = player.y;
    camera.zoom = 1.08;

    foods = [];
    for (let i = 0; i < FOOD_COUNT; i++) foods.push(spawnFood(false));

    aiBalls = [];
    // Balanced ecosystem: lots of small balls to start eating + medium + 4 giant bosses to dodge!
    for (let i = 0; i < 10; i++) aiBalls.push(spawnAI('small', true));
    for (let i = 0; i < 8; i++) aiBalls.push(spawnAI('medium', true));
    for (let i = 0; i < 4; i++) aiBalls.push(spawnAI('giant', true));

    particles = [];
    floatTexts = [];
    updateHUD();
  }

  function updateHUD() {
    if (!player) return;
    const sz = Math.round(player.r);
    sizeEl.textContent = sz;
    eatenEl.textContent = player.eaten;
    if (sz > bestSize) {
      bestSize = sz;
      ctx.setBest(bestSize);
      bestEl.textContent = bestSize;
    }
    const biggerCount = aiBalls.filter((b) => b.r > player.r).length;
    rankEl.textContent = `#${biggerCount + 1}`;
  }

  function startGame() {
    ctx.sound.click();
    ctx.clearExitHint?.();
    resetGame();
    running = true;
    overlayEl.style.display = 'none';
    lastTime = performance.now();
  }
  container.querySelector('#be-exit-btn')?.addEventListener('click', () => { ctx.sound.click(); ctx.exitToLobby?.(); });

  function endGame(eaterRadius) {
    running = false;
    ctx.sound.gameOver();
    const finalSize = Math.round(player.r);
    ovEmoji.textContent = finalSize >= 80 ? '👑' : '💫';
    ovTitle.textContent = finalSize >= 80 ? '差一點就稱霸全場！' : '被大球球吃掉啦～';
    ovDesc.textContent = `你長到了尺寸 ${finalSize}，總共吸收了 ${player.eaten} 顆球球！（吃掉你的大球尺寸：${Math.round(eaterRadius)}）`;
    startBtn.textContent = '再玩一次！';
    overlayEl.style.display = 'flex';
  }

  function speedForRadius(r) {
    // Smaller balls are zippy so they can dodge giant balls!
    return clamp(270 - r * 1.15, 115, 255);
  }

  function update(dt, now) {
    if (!running || !player) return;

    // 1. Player movement vector
    let ix = 0;
    let iy = 0;
    if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) iy -= 1;
    if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) iy += 1;
    if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) ix -= 1;
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) ix += 1;

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
    } else if (pointer.active && pointer.mode === 'touch') {
      const len = Math.hypot(pointer.dx, pointer.dy);
      if (len > 8) {
        const mag = clamp(len / 55, 0.2, 1);
        ix = (pointer.dx / len) * mag;
        iy = (pointer.dy / len) * mag;
      }
    } else if (pointer.active && pointer.mode === 'mouse') {
      const worldMouseX = camera.x + (pointer.x - width / 2) / camera.zoom;
      const worldMouseY = camera.y + (pointer.y - height / 2) / camera.zoom;
      const dx = worldMouseX - player.x;
      const dy = worldMouseY - player.y;
      const d = Math.hypot(dx, dy);
      if (d > 10) {
        const mag = clamp(d / 90, 0.15, 1);
        ix = (dx / d) * mag;
        iy = (dy / d) * mag;
      }
    }

    const pSpeed = speedForRadius(player.r);
    const targetVx = ix * pSpeed;
    const targetVy = iy * pSpeed;
    player.vx += (targetVx - player.vx) * Math.min(1, dt * 8.5);
    player.vy += (targetVy - player.vy) * Math.min(1, dt * 8.5);

    player.x = clamp(player.x + player.vx * dt, player.r, WORLD_SIZE - player.r);
    player.y = clamp(player.y + player.vy * dt, player.r, WORLD_SIZE - player.r);

    const pSp = Math.hypot(player.vx, player.vy);
    if (pSp > 8) {
      player.dirX = player.vx / pSp;
      player.dirY = player.vy / pSp;
    }
    player.squish = Math.max(0, player.squish - dt * 4);
    player.happyTimer = Math.max(0, player.happyTimer - dt);

    // 2. Player eats food candies
    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      if (dist(player.x, player.y, f.x, f.y) < player.r + f.r * 0.5) {
        player.r = Math.min(175, Math.sqrt(player.r * player.r + f.r * f.r * 0.34));
        player.eaten += 1;
        player.squish = 0.22;
        player.happyTimer = 0.35;
        ctx.sound.pop();
        addPopEffects(f.x, f.y, f.color, 6);
        foods.splice(i, 1);
        foods.push(spawnFood(true));
      }
    }

    // 3. AI steering & interactions
    let dangerNearby = false;

    for (let i = 0; i < aiBalls.length; i++) {
      const b = aiBalls[i];
      b.squish = Math.max(0, b.squish - dt * 4);
      b.wanderTimer -= dt;

      // Simple smart behavior: flee bigger nearby, chase smaller nearby, otherwise wander
      let steerX = b.dirX;
      let steerY = b.dirY;
      let react = false;

      // Check reaction to player
      const dToPlayer = dist(b.x, b.y, player.x, player.y);
      if (b.r > player.r * 1.06 && dToPlayer < b.r + player.r + 220) {
        dangerNearby = true;
        // Giant gently chases player if close
        steerX = (player.x - b.x) / (dToPlayer || 1);
        steerY = (player.y - b.y) / (dToPlayer || 1);
        react = true;
      } else if (player.r > b.r * 1.06 && dToPlayer < player.r + b.r + 190) {
        // Smaller ball flees player!
        steerX = (b.x - player.x) / (dToPlayer || 1);
        steerY = (b.y - player.y) / (dToPlayer || 1);
        react = true;
      }

      if (!react && b.wanderTimer <= 0) {
        b.wanderTimer = rand(1.0, 2.8);
        const a = Math.atan2(b.dirY, b.dirX) + rand(-1.3, 1.3);
        steerX = Math.cos(a);
        steerY = Math.sin(a);
      }

      // Soft boundary turn-back
      const margin = b.r + 90;
      if (b.x < margin) steerX += 0.8;
      if (b.x > WORLD_SIZE - margin) steerX -= 0.8;
      if (b.y < margin) steerY += 0.8;
      if (b.y > WORLD_SIZE - margin) steerY -= 0.8;

      const sLen = Math.hypot(steerX, steerY) || 1;
      steerX /= sLen;
      steerY /= sLen;

      const bSpeed = speedForRadius(b.r) * 0.78;
      b.vx += (steerX * bSpeed - b.vx) * Math.min(1, dt * 4);
      b.vy += (steerY * bSpeed - b.vy) * Math.min(1, dt * 4);

      b.x = clamp(b.x + b.vx * dt, b.r, WORLD_SIZE - b.r);
      b.y = clamp(b.y + b.vy * dt, b.r, WORLD_SIZE - b.r);

      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 5) {
        b.dirX = b.vx / sp;
        b.dirY = b.vy / sp;
      }

      // AI eats food candies slowly
      for (let fi = foods.length - 1; fi >= 0; fi--) {
        const f = foods[fi];
        if (dist(b.x, b.y, f.x, f.y) < b.r + f.r * 0.4) {
          b.r = Math.min(130, Math.sqrt(b.r * b.r + f.r * f.r * 0.2));
          foods.splice(fi, 1);
          foods.push(spawnFood(true));
          break;
        }
      }
    }

    player.nervous = dangerNearby;

    // 4. Player vs AI absorption
    for (let i = aiBalls.length - 1; i >= 0; i--) {
      const b = aiBalls[i];
      const d = dist(player.x, player.y, b.x, b.y);
      if (player.r > b.r * 1.04 && d < player.r + b.r * 0.35) {
        // Player absorbs AI!
        const gained = Math.round(b.r * 0.5);
        player.r = Math.min(175, Math.sqrt(player.r * player.r + b.r * b.r * 0.42));
        player.eaten += 1;
        player.squish = 0.35;
        player.happyTimer = 0.7;
        ctx.sound.bigEat();
        addPopEffects(b.x, b.y, b.color.fill, 16, `+${gained}`);
        aiBalls.splice(i, 1);
        // Respawn a balanced ball so arena stays lively
        const spawnTier = Math.random() < 0.5 ? 'small' : (Math.random() < 0.75 ? 'medium' : 'giant');
        aiBalls.push(spawnAI(spawnTier, true));
      } else if (b.r > player.r * 1.06 && d < b.r + player.r * 0.3) {
        // Giant absorbs player!
        addPopEffects(player.x, player.y, PLAYER_COLOR.fill, 20);
        endGame(b.r);
        return;
      }
    }

    // 5. AI vs AI occasional absorption (keeps giants dynamic)
    for (let i = aiBalls.length - 1; i >= 0; i--) {
      for (let j = i - 1; j >= 0; j--) {
        const a = aiBalls[i];
        const b = aiBalls[j];
        if (!a || !b) continue;
        const d = dist(a.x, a.y, b.x, b.y);
        if (a.r > b.r * 1.15 && d < a.r + b.r * 0.25) {
          a.r = Math.min(125, Math.sqrt(a.r * a.r + b.r * b.r * 0.3));
          a.squish = 0.25;
          aiBalls.splice(j, 1);
          aiBalls.push(spawnAI('small', true));
          break;
        } else if (b.r > a.r * 1.15 && d < b.r + a.r * 0.25) {
          b.r = Math.min(125, Math.sqrt(b.r * b.r + a.r * a.r * 0.3));
          b.squish = 0.25;
          aiBalls.splice(i, 1);
          aiBalls.push(spawnAI('small', true));
          break;
        }
      }
    }

    // 6. Particles & floating text
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 38 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    // 7. Smooth camera follow & zoom-out as player grows
    const targetZoom = clamp(1.15 - (player.r - 22) * 0.0052, 0.45, 1.15);
    camera.zoom += (targetZoom - camera.zoom) * Math.min(1, dt * 3.5);
    camera.x += (player.x - camera.x) * Math.min(1, dt * 7);
    camera.y += (player.y - camera.y) * Math.min(1, dt * 7);

    updateHUD();
  }

  function drawCuteBall(ball, isPlayer, isBiggest, now) {
    const { x, y, r, dirX, dirY, squish } = ball;
    const color = isPlayer ? PLAYER_COLOR : ball.color;

    g.save();
    g.translate(x, y);

    // Subtle squishy bounce scale
    const sx = 1 + squish * 0.35;
    const sy = 1 - squish * 0.25;
    g.scale(sx, sy);

    // Soft drop shadow
    g.beginPath();
    g.arc(0, r * 0.12, r * 0.98, 0, Math.PI * 2);
    g.fillStyle = 'rgba(122, 82, 48, 0.12)';
    g.fill();

    // Danger / Edible ring hint for AI balls
    if (!isPlayer && player) {
      if (r > player.r * 1.06) {
        g.beginPath();
        g.arc(0, 0, r + 5, 0, Math.PI * 2);
        g.strokeStyle = 'rgba(255, 107, 107, 0.45)';
        g.lineWidth = 3;
        g.setLineDash([7, 6]);
        g.stroke();
        g.setLineDash([]);
      } else if (player.r > r * 1.04) {
        g.beginPath();
        g.arc(0, 0, r + 4, 0, Math.PI * 2);
        g.strokeStyle = 'rgba(56, 198, 160, 0.35)';
        g.lineWidth = 2.5;
        g.stroke();
      }
    }

    // Main body
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fillStyle = color.fill;
    g.fill();
    g.lineWidth = Math.max(2.5, r * 0.08);
    g.strokeStyle = color.stroke;
    g.stroke();

    // Cute glossy highlight
    g.beginPath();
    g.ellipse(-r * 0.32, -r * 0.35, r * 0.24, r * 0.13, -0.5, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.55)';
    g.fill();

    // Face offset toward movement direction
    const lookX = (dirX || 0) * r * 0.14;
    const lookY = (dirY || 0) * r * 0.14;
    const eyeSpan = r * 0.3;
    const eyeR = Math.max(2.2, r * 0.12);

    // Rosy cheeks
    g.fillStyle = color.cheek;
    g.globalAlpha = 0.5;
    g.beginPath();
    g.ellipse(lookX - eyeSpan * 1.25, lookY + r * 0.12, r * 0.14, r * 0.08, 0, 0, Math.PI * 2);
    g.ellipse(lookX + eyeSpan * 1.25, lookY + r * 0.12, r * 0.14, r * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;

    // Eyes
    g.fillStyle = '#4A3728';
    const isDangerGiant = !isPlayer && player && r > player.r * 1.06;

    if (isPlayer && player.nervous) {
      // Cute nervous > < eyes
      g.strokeStyle = '#4A3728';
      g.lineWidth = Math.max(2, r * 0.07);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(lookX - eyeSpan - eyeR, lookY - eyeR);
      g.lineTo(lookX - eyeSpan + eyeR * 0.6, lookY);
      g.lineTo(lookX - eyeSpan - eyeR, lookY + eyeR);
      g.moveTo(lookX + eyeSpan + eyeR, lookY - eyeR);
      g.lineTo(lookX + eyeSpan - eyeR * 0.6, lookY);
      g.lineTo(lookX + eyeSpan + eyeR, lookY + eyeR);
      g.stroke();
    } else {
      // Sparkling round kawaii eyes
      g.beginPath();
      g.arc(lookX - eyeSpan, lookY - r * 0.04, eyeR, 0, Math.PI * 2);
      g.arc(lookX + eyeSpan, lookY - r * 0.04, eyeR, 0, Math.PI * 2);
      g.fill();

      // White eye sparkles
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(lookX - eyeSpan - eyeR * 0.3, lookY - r * 0.04 - eyeR * 0.3, eyeR * 0.38, 0, Math.PI * 2);
      g.arc(lookX + eyeSpan - eyeR * 0.3, lookY - r * 0.04 - eyeR * 0.3, eyeR * 0.38, 0, Math.PI * 2);
      g.fill();

      // Playful eyebrows on giant danger balls
      if (isDangerGiant) {
        g.strokeStyle = '#4A3728';
        g.lineWidth = Math.max(2, r * 0.06);
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(lookX - eyeSpan - eyeR, lookY - eyeR * 2.1);
        g.lineTo(lookX - eyeSpan + eyeR, lookY - eyeR * 1.3);
        g.moveTo(lookX + eyeSpan + eyeR, lookY - eyeR * 2.1);
        g.lineTo(lookX + eyeSpan - eyeR, lookY - eyeR * 1.3);
        g.stroke();
      }
    }

    // Mouth
    g.strokeStyle = '#4A3728';
    g.lineWidth = Math.max(1.8, r * 0.06);
    g.lineCap = 'round';
    if (isPlayer && player.happyTimer > 0) {
      g.beginPath();
      g.arc(lookX, lookY + r * 0.14, r * 0.16, 0, Math.PI);
      g.fillStyle = '#FF6B8B';
      g.fill();
      g.stroke();
    } else if (isPlayer && player.nervous) {
      g.beginPath();
      g.arc(lookX, lookY + r * 0.22, r * 0.1, 0, Math.PI * 2);
      g.stroke();
    } else {
      g.beginPath();
      g.arc(lookX, lookY + r * 0.1, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
    }

    // Cute Crown on the #1 biggest ball in the arena!
    if (isBiggest) {
      const cw = r * 0.65;
      const ch = r * 0.42;
      const cy = -r - ch * 0.15 + Math.sin(now * 0.005) * 2;
      g.beginPath();
      g.moveTo(-cw / 2, cy);
      g.lineTo(-cw * 0.4, cy - ch);
      g.lineTo(-cw * 0.12, cy - ch * 0.45);
      g.lineTo(0, cy - ch * 1.15);
      g.lineTo(cw * 0.12, cy - ch * 0.45);
      g.lineTo(cw * 0.4, cy - ch);
      g.lineTo(cw / 2, cy);
      g.closePath();
      g.fillStyle = '#FFD166';
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = '#D99B26';
      g.stroke();
    }

    g.restore();
  }

  function drawMinimap() {
    if (!player) return;
    const mapSize = 86;
    const pad = 12;
    const mx = width - mapSize - pad;
    const my = height - mapSize - pad;
    const scale = mapSize / WORLD_SIZE;

    g.save();
    g.fillStyle = 'rgba(255, 255, 255, 0.82)';
    g.strokeStyle = '#E4C9A8';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(mx, my, mapSize, mapSize, 14);
    g.fill();
    g.stroke();

    // AI dots
    for (const b of aiBalls) {
      g.beginPath();
      const dotR = clamp(b.r * scale * 1.4, 2, 5.5);
      g.arc(mx + b.x * scale, my + b.y * scale, dotR, 0, Math.PI * 2);
      g.fillStyle = b.r > player.r * 1.06 ? '#FF7A59' : '#B5EAD7';
      g.fill();
    }

    // Player dot
    g.beginPath();
    g.arc(mx + player.x * scale, my + player.y * scale, 4, 0, Math.PI * 2);
    g.fillStyle = '#3B9ED4';
    g.fill();
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 1.5;
    g.stroke();

    g.restore();
  }

  function render(now) {
    g.clearRect(0, 0, width, height);
    g.fillStyle = '#FFFDF7';
    g.fillRect(0, 0, width, height);

    g.save();
    g.translate(width / 2, height / 2);
    g.scale(camera.zoom, camera.zoom);
    g.translate(-camera.x, -camera.y);

    // Arena soft border & backdrop
    g.fillStyle = '#FFF9EE';
    g.beginPath();
    g.roundRect(0, 0, WORLD_SIZE, WORLD_SIZE, 64);
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = '#F2DFC6';
    g.stroke();

    // Soft pastel decorative background bubbles
    for (const bb of bgBubbles) {
      g.beginPath();
      g.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
      g.fillStyle = bb.color;
      g.globalAlpha = bb.alpha;
      g.fill();
    }
    g.globalAlpha = 1;

    // Food candy balls
    for (const f of foods) {
      const bob = Math.sin(now * 0.004 + f.phase) * 1.2;
      g.beginPath();
      g.arc(f.x, f.y + bob, f.r, 0, Math.PI * 2);
      g.fillStyle = f.color;
      g.fill();
      g.lineWidth = 1.8;
      g.strokeStyle = f.stroke;
      g.stroke();
    }

    // Determine #1 biggest ball for the crown
    let biggestRef = player;
    for (const b of aiBalls) {
      if (!biggestRef || b.r > biggestRef.r) biggestRef = b;
    }

    // Draw all balls sorted by size (smaller underneath bigger)
    const allBalls = [...aiBalls.map((b) => ({ b, isPlayer: false }))];
    if (player && running) allBalls.push({ b: player, isPlayer: true });
    allBalls.sort((a, b) => a.b.r - b.b.r);

    for (const item of allBalls) {
      drawCuteBall(item.b, item.isPlayer, item.b === biggestRef, now);
    }

    // Confetti particles
    for (const p of particles) {
      g.globalAlpha = Math.max(0, p.life / p.maxLife);
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fillStyle = p.color;
      g.fill();
    }
    g.globalAlpha = 1;

    // Floating +SIZE pop texts
    g.font = '700 18px Fredoka, sans-serif';
    g.textAlign = 'center';
    for (const ft of floatTexts) {
      g.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      g.fillStyle = '#FF7A59';
      g.fillText(ft.text, ft.x, ft.y);
    }
    g.globalAlpha = 1;

    g.restore();

    // Draw virtual touch joystick if dragging on mobile
    if (running && pointer.active && pointer.mode === 'touch') {
      g.save();
      g.beginPath();
      g.arc(pointer.originX, pointer.originY, 44, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255, 122, 89, 0.14)';
      g.strokeStyle = 'rgba(255, 122, 89, 0.45)';
      g.lineWidth = 2;
      g.fill();
      g.stroke();

      const len = Math.hypot(pointer.dx, pointer.dy);
      const clamped = Math.min(len, 38);
      const kx = pointer.originX + (len > 0 ? (pointer.dx / len) * clamped : 0);
      const ky = pointer.originY + (len > 0 ? (pointer.dy / len) * clamped : 0);
      g.beginPath();
      g.arc(kx, ky, 18, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255, 122, 89, 0.7)';
      g.fill();
      g.restore();
    }

    if (running) drawMinimap();
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt, now);
    render(now);
    rafId = requestAnimationFrame(loop);
  }

  // Event listeners
  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      if (running) e.preventDefault();
    }
    keys.add(e.key);
  }
  function onKeyUp(e) {
    keys.delete(e.key);
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.active = true;
    pointer.mode = 'mouse';
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  }
  function onMouseLeave() {
    if (pointer.mode === 'mouse') pointer.active = false;
  }

  function onTouchStart(e) {
    if (!running || !e.touches.length) return;
    const rect = canvas.getBoundingClientRect();
    const t = e.touches[0];
    pointer.active = true;
    pointer.mode = 'touch';
    pointer.originX = t.clientX - rect.left;
    pointer.originY = t.clientY - rect.top;
    pointer.dx = 0;
    pointer.dy = 0;
  }
  function onTouchMove(e) {
    if (!running || !e.touches.length || pointer.mode !== 'touch') return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const t = e.touches[0];
    pointer.dx = (t.clientX - rect.left) - pointer.originX;
    pointer.dy = (t.clientY - rect.top) - pointer.originY;
  }
  function onTouchEnd() {
    if (pointer.mode === 'touch') {
      pointer.active = false;
      pointer.dx = 0;
      pointer.dy = 0;
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mouseleave', onMouseLeave);
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd, { passive: true });
  canvas.addEventListener('touchcancel', onTouchEnd, { passive: true });
  startBtn.addEventListener('click', startGame);

  resetGame();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return function destroy() {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
