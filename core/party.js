// ============================================================================
// Yangame Shared 1–4 Player Turn-Based Party Framework (Touchscreen & Mouse!)
// ============================================================================

export const PLAYERS_PRESET = [
  { id: 0, name: '1P 小熊', short: '1P', emoji: '🐻', color: '#FF7A59', bg: '#FFE8D6', stroke: '#DF5A3A' },
  { id: 1, name: '2P 小兔', short: '2P', emoji: '🐰', color: '#5AB9EA', bg: '#E3F4FF', stroke: '#3996C7' },
  { id: 2, name: '3P 小貓', short: '3P', emoji: '🐱', color: '#38C6A0', bg: '#E0F9F1', stroke: '#219E7D' },
  { id: 3, name: '4P 小雞', short: '4P', emoji: '🐥', color: '#F2B705', bg: '#FFF6D6', stroke: '#C9961A' }
];

export function createPartyController(hostEl, ctx, opts) {
  const {
    title,
    emoji = '🎉',
    description = '',
    defaultPlayers = 4,
    defaultRounds = 3,
    roundOptions = [3, 5],
    onStartMatch,
    onStartTurn
  } = opts;

  let playerCount = defaultPlayers;
  let totalRounds = defaultRounds;
  let players = [];
  let round = 1;
  let turnIdx = 0;

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:absolute;inset:0;z-index:55;background:rgba(255,249,240,0.92);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;overflow-y:auto;';
  hostEl.appendChild(overlay);

  function currentPlayer() {
    return players[turnIdx] || players[0];
  }

  function renderScoreRow() {
    return `
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:100%;">
        ${players.map((p, idx) => `
          <div style="padding:6px 11px;border-radius:14px;background:${p.bg};border:2.5px solid ${idx === turnIdx ? p.color : 'rgba(122,82,48,0.12)'};font-size:13px;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:5px;">
            <span>${p.emoji} ${p.short}</span>
            <span style="font-family:var(--font-display);color:${p.stroke};">${p.score}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  function showSetup() {
    overlay.style.display = 'flex';
    overlay.innerHTML = `
      <div style="width:100%;max-width:440px;background:#FFFFFF;border:3px solid var(--border);border-radius:28px;padding:22px 20px;box-shadow:0 14px 34px rgba(122,82,48,0.14);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;">
        <div style="font-size:48px;line-height:1;">${emoji}</div>
        <div>
          <h3 style="margin:0;font-family:var(--font-display);font-size:24px;color:var(--ink);">${title}</h3>
          <p style="margin:6px 0 0;font-size:13px;color:var(--ink-muted);">${description}</p>
        </div>

        <div style="width:100%;text-align:left;">
          <div style="font-size:12px;font-weight:700;color:var(--ink-muted);margin-bottom:6px;text-align:center;">選擇遊玩人數（輪流上場）</div>
          <div id="pt-player-btns" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
            ${[1, 2, 3, 4].map((n) => `
              <button type="button" data-p="${n}" class="btn ${n === playerCount ? 'btn-coral' : 'btn-cream'}" style="padding:11px 4px;font-size:14px;">
                ${n} 人
              </button>
            `).join('')}
          </div>
        </div>

        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          ${PLAYERS_PRESET.slice(0, playerCount).map((p) => `
            <span style="padding:5px 10px;border-radius:999px;background:${p.bg};border:2px solid ${p.color};font-size:12px;font-weight:700;color:var(--ink);">${p.emoji} ${p.name}</span>
          `).join('')}
        </div>

        <div style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;">
          <span style="font-size:12px;font-weight:700;color:var(--ink-muted);">總回合數：</span>
          ${roundOptions.map((r) => `
            <button type="button" data-r="${r}" class="btn ${r === totalRounds ? 'btn-sunny' : 'btn-cream'}" style="padding:7px 14px;">
              ${r} 回合
            </button>
          `).join('')}
        </div>

        <div style="display:flex;gap:10px;width:100%;margin-top:4px;">
          <button id="pt-back" type="button" class="btn btn-cream" style="flex:1;padding:12px;">← 回大廳</button>
          <button id="pt-go" type="button" class="btn btn-coral btn-lg" style="flex:2;">開始派對！▶</button>
        </div>
      </div>
    `;

    overlay.querySelectorAll('[data-p]').forEach((b) => {
      b.addEventListener('click', () => {
        ctx.sound.click();
        playerCount = Number(b.dataset.p);
        showSetup();
      });
    });
    overlay.querySelectorAll('[data-r]').forEach((b) => {
      b.addEventListener('click', () => {
        ctx.sound.click();
        totalRounds = Number(b.dataset.r);
        showSetup();
      });
    });
    overlay.querySelector('#pt-back').addEventListener('click', () => {
      ctx.sound.click();
      ctx.exitToLobby();
    });
    overlay.querySelector('#pt-go').addEventListener('click', () => {
      ctx.sound.click();
      startMatch();
    });
  }

  function startMatch() {
    players = PLAYERS_PRESET.slice(0, playerCount).map((p) => ({ ...p, score: 0 }));
    round = 1;
    turnIdx = 0;
    if (onStartMatch) onStartMatch(getState());
    if (playerCount === 1) {
      overlay.style.display = 'none';
      if (onStartTurn) onStartTurn(currentPlayer(), getState());
    } else {
      showTurnPrompt('');
    }
  }

  function showTurnPrompt(lastResultText = '') {
    const p = currentPlayer();
    overlay.style.display = 'flex';
    overlay.innerHTML = `
      <div style="width:100%;max-width:420px;background:#FFFFFF;border:3.5px solid ${p.color};border-radius:28px;padding:24px 20px;box-shadow:0 14px 34px rgba(122,82,48,0.16);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;">
        ${lastResultText ? `<div style="padding:6px 14px;border-radius:999px;background:var(--surface-soft);font-size:13px;font-weight:700;color:var(--coral-shadow);">${lastResultText}</div>` : ''}
        <div style="font-size:13px;font-weight:700;color:var(--ink-muted);">第 ${round} / ${totalRounds} 回合</div>
        <div style="width:76px;height:76px;border-radius:999px;background:${p.bg};border:3px solid ${p.color};display:grid;place-items:center;font-size:42px;">${p.emoji}</div>
        <h3 style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">輪到 ${p.name} 上場！</h3>
        ${renderScoreRow()}
        <button id="pt-ready" type="button" class="btn btn-coral btn-lg" style="width:100%;margin-top:4px;">準備好了！開始 ▶</button>
      </div>
    `;
    overlay.querySelector('#pt-ready').addEventListener('click', () => {
      ctx.sound.click();
      overlay.style.display = 'none';
      if (onStartTurn) onStartTurn(currentPlayer(), getState());
    });
  }

  function showPodium() {
    ctx.sound.win();
    const ranked = [...players].sort((a, b) => b.score - a.score);
    const winner = ranked[0];
    const bestPrev = ctx.getBest(0);
    if (winner.score > bestPrev) ctx.setBest(winner.score);

    const medals = ['👑 第 1 名', '🥈 第 2 名', '🥉 第 3 名', '✨ 第 4 名'];
    const topScore = winner.score;
    const winners = ranked.filter((p) => p.score === topScore);
    const headline = playerCount === 1
      ? `挑戰完成！總分 ${winner.score}`
      : winners.length > 1
        ? `平手冠軍：${winners.map((p) => `${p.emoji} ${p.short}`).join('、')}！`
        : `冠軍：${winner.emoji} ${winner.name}！`;
    let rankIdx = 0;
    overlay.style.display = 'flex';
    overlay.innerHTML = `
      <div style="width:100%;max-width:440px;background:#FFFFFF;border:3.5px solid #FFD166;border-radius:28px;padding:24px 20px;box-shadow:0 14px 34px rgba(122,82,48,0.18);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;">
        <div style="font-size:52px;line-height:1;">🏆</div>
        <h3 style="margin:0;font-family:var(--font-display);font-size:26px;color:var(--ink);">
          ${headline}
        </h3>
        <div style="width:100%;display:flex;flex-direction:column;gap:8px;">
          ${ranked.map((p, i) => {
            if (i > 0 && p.score < ranked[i - 1].score) rankIdx = i;
            const isTop = p.score === topScore;
            return `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:16px;background:${p.bg};border:2px solid ${isTop ? '#FFD166' : 'rgba(122,82,48,0.12)'};">
              <div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;">
                <span>${medals[rankIdx] || ''}</span>
                <span>${p.emoji} ${p.name}</span>
              </div>
              <div style="font-family:var(--font-display);font-size:18px;font-weight:700;color:${p.stroke};">${p.score} 分</div>
            </div>
          `;
          }).join('')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;margin-top:4px;">
          <button id="pt-rematch" type="button" class="btn btn-coral btn-lg">再玩一場！</button>
          <button id="pt-reconfig" type="button" class="btn btn-sunny btn-lg">改人數設定</button>
        </div>
        <button id="pt-podium-lobby" type="button" class="btn btn-cream" style="width:100%;">← 返回大廳</button>
      </div>
    `;
    overlay.querySelector('#pt-rematch').addEventListener('click', () => { ctx.sound.click(); startMatch(); });
    overlay.querySelector('#pt-reconfig').addEventListener('click', () => { ctx.sound.click(); showSetup(); });
    overlay.querySelector('#pt-podium-lobby').addEventListener('click', () => { ctx.sound.click(); ctx.exitToLobby(); });
  }

  function finishTurn(pointsEarned, summaryText = '') {
    const p = currentPlayer();
    p.score += pointsEarned;
    const msg = summaryText || `${p.emoji} ${p.short} 本回合 +${pointsEarned} 分！`;

    turnIdx += 1;
    if (turnIdx >= players.length) {
      turnIdx = 0;
      round += 1;
    }

    if (round > totalRounds) {
      showPodium();
    } else if (playerCount === 1) {
      // For solo mode, briefly show turn result or jump right in
      if (onStartTurn) onStartTurn(currentPlayer(), getState());
    } else {
      showTurnPrompt(msg);
    }
  }

  function getState() {
    return { playerCount, totalRounds, round, turnIdx, players, current: currentPlayer() };
  }

  function getHUDText() {
    const p = currentPlayer();
    if (!p) return '';
    return `${p.emoji} ${p.short} (${p.score}分) · 第${round}/${totalRounds}輪`;
  }

  return {
    showSetup,
    showTurnPrompt,
    showPodium,
    finishTurn,
    getState,
    getHUDText,
    currentPlayer
  };
}
