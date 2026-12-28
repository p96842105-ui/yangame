// ============================================================================
// 搶拍大按鈕 (Corner Tap) — 1–4 Player SIMULTANEOUS Corner Buzzer Battle!
// Everyone keeps a finger near their corner — smash FIRST when it turns green!
// ============================================================================
import { createPartyController, PLAYERS_PRESET } from '../../core/party.js';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="ct-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FF9A76;touch-action:none;user-select:none;display:flex;align-items:center;justify-content:center;">
      <div id="ct-center" style="position:relative;z-index:2;text-align:center;pointer-events:none;padding:18px 26px;border-radius:26px;background:rgba(255,255,255,0.92);box-shadow:0 8px 24px rgba(46,64,46,0.14);">
        <div id="ct-emoji" style="font-size:48px;line-height:1;">👀</div>
        <div id="ct-msg" style="font-family:var(--font-display);font-size:22px;font-weight:700;color:var(--ink);margin-top:4px;">等變綠就搶按！</div>
        <div id="ct-sub" style="font-size:13px;font-weight:700;color:var(--ink-muted);margin-top:4px;">第 1 / 5 回合</div>
      </div>
      <div id="ct-pads" style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:10px;padding:62px 10px 14px;"></div>
    </div>
  `;

  const wrap = container.querySelector('#ct-wrap');
  const padsEl = container.querySelector('#ct-pads');
  const emojiEl = container.querySelector('#ct-emoji');
  const msgEl = container.querySelector('#ct-msg');
  const subEl = container.querySelector('#ct-sub');

  const TOTAL_ROUNDS = 5;
  let playerCount = 4;
  let players = [];
  let round = 1;
  let phase = 'idle'; // idle | wait | go | lock
  let goTimer = null, nextTimer = null, aiTimer = null;

  const party = createPartyController(wrap, ctx, {
    title: '搶拍大按鈕',
    emoji: '⚡',
    description: '大家把手放在自己角落的大按鈕！畫面一變綠「誰先按到誰得分」，偷跑扣 20 分！',
    defaultPlayers: 4,
    defaultRounds: TOTAL_ROUNDS,
    onStartMatch(pState) {
      playerCount = pState.playerCount;
      players = PLAYERS_PRESET.slice(0, playerCount).map((p) => ({ ...p, score: 0, bestTurn: 0, zeros: 0 }));
      round = 1;
      buildPads();
      startRound();
    },
    onStartTurn() {
      // Simultaneous game handles all turns together from onStartMatch
    }
  });

  function buildPads() {
    padsEl.innerHTML = '';
    const list = playerCount === 1 ? PLAYERS_PRESET.slice(0, 2) : PLAYERS_PRESET.slice(0, playerCount);
    padsEl.style.gridTemplateColumns = list.length === 1 ? '1fr' : '1fr 1fr';
    padsEl.style.gridTemplateRows = list.length <= 2 ? '1fr' : '1fr 1fr';

    list.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = `border-radius:26px;border:4px solid ${p.color};background:${p.bg};color:${p.stroke};font-family:var(--font-display);font-size:24px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;touch-action:none;user-select:none;opacity:0.95;box-shadow:0 6px 0 rgba(0,0,0,0.08);`;
      const isAI = playerCount === 1 && idx === 1;
      btn.innerHTML = `<span style="font-size:44px;line-height:1;">${isAI ? '🤖' : p.emoji}</span><span>${isAI ? '電腦對手' : p.name}</span><span data-sc="${idx}" style="font-size:18px;opacity:0.85;">0 分</span>`;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (isAI) return;
        handleTap(idx);
      });
      padsEl.appendChild(btn);
    });
  }

  function updatePadScores() {
    players.forEach((p, idx) => {
      const el = padsEl.querySelector(`[data-sc="${idx}"]`);
      if (el) el.textContent = `${p.score} 分`;
    });
  }

  function clearTimers() {
    clearTimeout(goTimer);
    clearTimeout(nextTimer);
    clearTimeout(aiTimer);
  }

  function startRound() {
    clearTimers();
    phase = 'wait';
    wrap.style.background = '#FF9A76';
    emojiEl.textContent = '👀';
    msgEl.textContent = '還沒喔…等變綠！';
    subEl.textContent = `第 ${round} / ${TOTAL_ROUNDS} 回合`;

    const waitMs = 1500 + Math.random() * 2600;
    goTimer = setTimeout(() => {
      phase = 'go';
      wrap.style.background = '#38C6A0';
      emojiEl.textContent = '💥';
      msgEl.textContent = '就是現在！快搶！';
      ctx.sound.pop();
      if (playerCount === 1) {
        aiTimer = setTimeout(() => {
          if (phase === 'go') {
            phase = 'lock';
            ctx.sound.gameOver();
            emojiEl.textContent = '🤖';
            msgEl.textContent = '被電腦搶先啦！';
            advanceRound();
          }
        }, 380 + Math.random() * 220);
      }
    }, waitMs);
  }

  function handleTap(idx) {
    if (phase === 'wait') {
      phase = 'lock';
      clearTimers();
      const p = players[idx];
      if (p) { p.score = Math.max(0, p.score - 20); p.zeros += 1; }
      updatePadScores();
      ctx.sound.gameOver();
      wrap.style.background = '#FFD166';
      emojiEl.textContent = '🙈';
      msgEl.textContent = `${p.emoji} ${p.short} 偷跑啦！-20 分`;
      advanceRound();
    } else if (phase === 'go') {
      phase = 'lock';
      clearTimers();
      const pts = round === TOTAL_ROUNDS ? 200 : 100;
      const p = players[idx];
      if (p) { p.score += pts; p.bestTurn = Math.max(p.bestTurn, pts); }
      updatePadScores();
      ctx.sound.win();
      emojiEl.textContent = p.emoji;
      msgEl.textContent = `${p.short} 搶拍成功！+${pts} 分！`;
      advanceRound();
    }
  }

  function advanceRound() {
    nextTimer = setTimeout(() => {
      round += 1;
      if (round > TOTAL_ROUNDS) {
        // Show final match podium directly via a simple celebratory card
        const ranked = [...players].sort((a, b) => b.score - a.score);
        const winner = ranked[0];
        if (winner.score > ctx.getBest(0)) ctx.setBest(winner.score);
        wrap.style.background = '#EAF6E6';
        padsEl.innerHTML = '';
        emojiEl.textContent = '🏆';
        msgEl.textContent = playerCount === 1 ? `挑戰完成！${winner.score} 分` : `冠軍：${winner.emoji} ${winner.name}！`;
        subEl.textContent = ranked.map((p, i) => `#${i + 1} ${p.emoji}${p.short}:${p.score}`).join(' · ');
        ctx.sound.firework();
        const doneBox = document.createElement('div');
        doneBox.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:20;display:flex;gap:10px;';
        if (ctx.brawl && ctx.onBrawlFinish) {
          doneBox.innerHTML = `<button type="button" class="btn btn-coral btn-lg" id="ct-next">${ctx.brawl.step < ctx.brawl.total ? '下一場亂鬥 ▶' : '看亂鬥總冠軍！👑'}</button>`;
          wrap.appendChild(doneBox);
          doneBox.querySelector('#ct-next').addEventListener('click', () => { ctx.sound.click(); ctx.onBrawlFinish(ranked); });
        } else {
          doneBox.innerHTML = `<button type="button" class="btn btn-cream" id="ct-home">← 回大廳</button><button type="button" class="btn btn-coral" id="ct-again">再搶一場！</button>`;
          wrap.appendChild(doneBox);
          doneBox.querySelector('#ct-home').addEventListener('click', () => { ctx.sound.click(); ctx.exitToLobby(); });
          doneBox.querySelector('#ct-again').addEventListener('click', () => {
            ctx.sound.click();
            doneBox.remove();
            players.forEach((p) => { p.score = 0; p.zeros = 0; });
            round = 1;
            buildPads();
            startRound();
          });
        }
      } else {
        startRound();
      }
    }, 1150);
  }

  party.showSetup();
  return () => clearTimers();
}
