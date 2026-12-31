// ============================================================================
// 搶拍大按鈕 (Corner Tap) — 1–4 Player SIMULTANEOUS Corner Buzzer Battle!
// Everyone keeps a finger near their corner — smash FIRST when it turns green!
// ============================================================================
import { createPartyController, PLAYERS_PRESET } from '../../core/party.js?v=70';

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="ct-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4E6;touch-action:none;user-select:none;display:flex;flex-direction:column;padding:58px 10px 14px;gap:10px;">
      <div id="ct-center" style="flex-shrink:0;text-align:center;pointer-events:none;padding:12px 18px;border-radius:20px;background:#FFECE6;border:3px solid #FF9A76;box-shadow:0 4px 14px rgba(46,64,46,0.1);display:flex;align-items:center;justify-content:center;gap:10px;transition:background 0.12s,border-color 0.12s;">
        <span id="ct-emoji" style="font-size:32px;line-height:1;">👀</span>
        <div style="text-align:left;">
          <div id="ct-msg" style="font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--ink);line-height:1.15;">等變綠就搶按！</div>
          <div id="ct-sub" style="font-size:12.5px;font-weight:700;color:var(--ink-muted);margin-top:2px;">第 1 / 5 回合</div>
        </div>
      </div>
      <div id="ct-pads" style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:10px;"></div>
    </div>
  `;

  const wrap = container.querySelector('#ct-wrap');
  const centerEl = container.querySelector('#ct-center');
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
    description: '大家把手放在自己角落的大按鈕！整個按鈕一變綠「誰先按到誰得分」，偷跑扣 20 分！',
    defaultPlayers: 1,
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
      btn.dataset.pad = idx;
      btn.style.cssText = `border-radius:26px;border:4px solid ${p.color};background:${p.bg};color:${p.stroke};font-family:var(--font-display);font-size:22px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;touch-action:none;user-select:none;box-shadow:0 6px 0 rgba(0,0,0,0.08);transition:background 0.08s,transform 0.08s;padding:12px;`;
      const isAI = playerCount === 1 && idx === 1;
      btn.innerHTML = `<span style="font-size:44px;line-height:1;">${isAI ? '🤖' : p.emoji}</span><span>${isAI ? '電腦對手' : p.name}</span><span data-act="${idx}" style="font-size:15px;opacity:0.9;">等待變綠…</span><span data-sc="${idx}" style="font-size:18px;opacity:0.85;">0 分</span>`;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (isAI) return;
        handleTap(idx);
      });
      padsEl.appendChild(btn);
    });
  }

  function paintPads(mode) {
    const list = playerCount === 1 ? PLAYERS_PRESET.slice(0, 2) : PLAYERS_PRESET.slice(0, playerCount);
    list.forEach((p, idx) => {
      const btn = padsEl.querySelector(`[data-pad="${idx}"]`);
      const act = padsEl.querySelector(`[data-act="${idx}"]`);
      if (!btn) return;
      if (mode === 'go') {
        btn.style.background = '#38C6A0';
        btn.style.borderColor = '#1B7A60';
        btn.style.color = '#FFFFFF';
        if (act) act.textContent = '💥 快按！！';
      } else if (mode === 'early') {
        btn.style.background = '#FFF0B8';
        btn.style.borderColor = '#D9A42E';
        btn.style.color = '#7A5400';
        if (act) act.textContent = '偷跑啦！';
      } else {
        btn.style.background = p.bg;
        btn.style.borderColor = p.color;
        btn.style.color = p.stroke;
        if (act) act.textContent = '等待變綠…';
      }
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
    wrap.style.background = '#FFF4E6';
    centerEl.style.background = '#FFECE6';
    centerEl.style.borderColor = '#FF9A76';
    msgEl.style.color = 'var(--ink)';
    emojiEl.textContent = '👀';
    msgEl.textContent = '還沒喔…等全部變綠！';
    subEl.textContent = `第 ${round} / ${TOTAL_ROUNDS} 回合${round === TOTAL_ROUNDS ? ' · 最終雙倍！' : ''}`;
    paintPads('wait');

    const waitMs = 1500 + Math.random() * 2600;
    goTimer = setTimeout(() => {
      phase = 'go';
      wrap.style.background = '#D0F5E8';
      centerEl.style.background = '#38C6A0';
      centerEl.style.borderColor = '#1B7A60';
      msgEl.style.color = '#FFFFFF';
      emojiEl.textContent = '💥';
      msgEl.textContent = '就是現在！快搶按！';
      paintPads('go');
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
      wrap.style.background = '#FFF6D6';
      centerEl.style.background = '#FFD166';
      centerEl.style.borderColor = '#D9A42E';
      msgEl.style.color = 'var(--ink)';
      paintPads('early');
      emojiEl.textContent = '🙈';
      msgEl.textContent = `${p.emoji} ${p.short} 偷跑啦！-20 分`;
      ctx.scorePop?.('-20 偷跑！', { sub: `${p.emoji} ${p.short}`, theme: 'zero', duration: 900 });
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
      ctx.scorePop?.(`+${pts} 分！`, { sub: `${p.emoji} ${p.short} 搶拍成功`, theme: 'gold', duration: 950 });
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
