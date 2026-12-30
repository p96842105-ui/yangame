// ============================================================================
// 打地鼠搶兔兔 (Mole Pop) — 1–4 Player Instant-Fun Tap-Fast Party Game!
// 10-second rapid-fire bunny bopping per turn! Golden bunny = +30, Bomb = -15!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=66';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="mp-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#EAF6E6;touch-action:none;user-select:none;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:64px 14px 52px;">
      <div id="mp-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(46,64,46,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🐰 打地鼠搶兔兔
      </div>

      <div id="mp-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:100%;max-width:440px;aspect-ratio:1/1;"></div>

      <div id="mp-tip" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12.5px;font-weight:700;color:var(--ink);white-space:nowrap;">
        看到小兔子就點爆！👑金兔 +30 · 💣炸彈 -15
      </div>
    </div>
  `;

  const wrap = container.querySelector('#mp-wrap');
  const gridEl = container.querySelector('#mp-grid');
  const hudEl = container.querySelector('#mp-hud');
  const tipEl = container.querySelector('#mp-tip');

  const HOLES = 9;
  const TURN_TIME = 10; // seconds — snappy & super exciting!
  let cells = [];
  let holeState = Array(HOLES).fill(null); // null | 'bunny' | 'gold' | 'bomb'
  let phase = 'idle'; // idle | play | done
  let timeLeft = TURN_TIME;
  let turnPts = 0;
  let spawnTimer = null;
  let tickTimer = null;
  let endTimer = null;

  for (let i = 0; i < HOLES; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText = 'border-radius:24px;border:3px solid #A8CBA4;background:#FFFDF7;box-shadow:inset 0 -8px 0 #DCEFD6,0 5px 12px rgba(46,64,46,0.1);font-size:44px;display:grid;place-items:center;cursor:pointer;touch-action:none;user-select:none;transition:transform 0.08s,background 0.1s;';
    btn.textContent = '🌱';
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (phase !== 'play') return;
      const st = holeState[i];
      if (!st) return;
      holeState[i] = null;
      if (st === 'bunny') {
        turnPts += 10;
        ctx.sound.pop();
      } else if (st === 'gold') {
        turnPts += 30;
        ctx.sound.bigEat();
      } else if (st === 'bomb') {
        turnPts = Math.max(0, turnPts - 15);
        ctx.sound.gameOver();
      }
      renderHole(i);
      updateHud();
      btn.style.transform = 'scale(0.88)';
      setTimeout(() => { btn.style.transform = ''; }, 90);
    });
    gridEl.appendChild(btn);
    cells.push(btn);
  }

  function renderHole(i) {
    const st = holeState[i];
    const btn = cells[i];
    if (!st) {
      btn.textContent = '🌱';
      btn.style.background = '#FFFDF7';
      btn.style.borderColor = '#C4DDC0';
    } else if (st === 'bunny') {
      btn.textContent = '🐰';
      btn.style.background = '#FFE8D6';
      btn.style.borderColor = '#FF9F7A';
    } else if (st === 'gold') {
      btn.textContent = '👑';
      btn.style.background = '#FFF4B8';
      btn.style.borderColor = '#F2B705';
    } else {
      btn.textContent = '💣';
      btn.style.background = '#FFE0E6';
      btn.style.borderColor = '#FF5E78';
    }
  }

  function updateHud() {
    hudEl.textContent = `${party.getHUDText()} · ⏱${Math.ceil(timeLeft)}s · +${turnPts}`;
  }

  function clearTimers() {
    clearInterval(spawnTimer);
    clearInterval(tickTimer);
    clearTimeout(endTimer);
  }

  function spawnOne() {
    const empties = [];
    for (let i = 0; i < HOLES; i++) if (!holeState[i]) empties.push(i);
    if (!empties.length) return;
    const idx = empties[Math.floor(Math.random() * empties.length)];
    const r = Math.random();
    holeState[idx] = r < 0.18 ? 'bomb' : r < 0.36 ? 'gold' : 'bunny';
    renderHole(idx);
    const stayMs = 680 + Math.random() * 480;
    setTimeout(() => {
      if (phase === 'play' && holeState[idx]) {
        holeState[idx] = null;
        renderHole(idx);
      }
    }, stayMs);
  }

  const party = createPartyController(wrap, ctx, {
    title: '打地鼠搶兔兔',
    emoji: '🐰',
    description: '10 秒內看到小兔子就點爆！🐰+10 分、👑金兔 +30 分、別點到 💣炸彈（-15 分）！',
    defaultPlayers: 4,
    defaultRounds: 3,
    onStartTurn(player) {
      clearTimers();
      holeState = Array(HOLES).fill(null);
      for (let i = 0; i < HOLES; i++) renderHole(i);
      turnPts = 0;
      timeLeft = TURN_TIME;
      phase = 'play';
      updateHud();
      tipEl.textContent = `${player.emoji} ${player.name}：快點搶兔兔！剩 10 秒！`;

      spawnOne();
      spawnTimer = setInterval(() => {
        if (phase !== 'play') return;
        spawnOne();
        if (Math.random() < 0.45) spawnOne();
      }, 460);

      tickTimer = setInterval(() => {
        if (phase !== 'play') return;
        timeLeft -= 0.25;
        if (timeLeft <= 0) {
          timeLeft = 0;
          phase = 'done';
          clearTimers();
          holeState = Array(HOLES).fill(null);
          for (let i = 0; i < HOLES; i++) renderHole(i);
          if (turnPts >= 100) ctx.sound.win();
          else ctx.sound.pop();
          tipEl.textContent = `⏰ 時間到！${player.short} 搶到 +${turnPts} 分！`;
          endTimer = setTimeout(() => {
            party.finishTurn(turnPts, `🐰 ${player.emoji} ${player.short} 10 秒狂敲 +${turnPts} 分！`);
          }, 800);
        } else {
          updateHud();
        }
      }, 250);
    }
  });

  party.showSetup();
  return () => clearTimers();
}
