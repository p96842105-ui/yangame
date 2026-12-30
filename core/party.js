// ============================================================================
// Yangame Shared 1–4 Player Turn-Based Party Framework (Touchscreen & Mouse!)
// ============================================================================
import { loadJSON, saveJSON, qualifiesTop3, addLeaderboardEntry, getLastPlayerName, setLastPlayerName } from './storage.js';
import { renderTop3ListHTML } from './leaderboard-ui.js';
import { triggerFireworksFX, showScorePop } from './effects.js';

export const PLAYERS_PRESET = [
  { id: 0, name: '1P 小熊', short: '1P', emoji: '🐻', color: '#FF7A59', bg: '#FFE8D6', stroke: '#DF5A3A' },
  { id: 1, name: '2P 小兔', short: '2P', emoji: '🐰', color: '#5AB9EA', bg: '#E3F4FF', stroke: '#3996C7' },
  { id: 2, name: '3P 小貓', short: '3P', emoji: '🐱', color: '#38C6A0', bg: '#E0F9F1', stroke: '#219E7D' },
  { id: 3, name: '4P 小雞', short: '4P', emoji: '🐥', color: '#F2B705', bg: '#FFF6D6', stroke: '#C9961A' }
];

const PENALTY_DARES = [
  '🐱 學貓叫「喵～」3 秒',
  '🥤 幫大家倒杯水',
  '😜 做鬼臉定格 3 秒',
  '👏 幫冠軍鼓掌歡呼 5 秒',
  '🫶 跟大家比一個超大愛心',
  '🐻 學小熊揮手說「我下次會贏！」',
  '😄 講一個超冷小笑話',
  '✨ 稱讚右手邊的人一句話'
];

function openPenaltyWheel(loser, sound) {
  const backdrop = document.createElement('div');
  backdrop.className = 'lb-backdrop';
  backdrop.innerHTML = `
    <div class="lb-card lb-entry-card" role="dialog" aria-modal="true" aria-label="小懲罰轉盤">
      <div class="lb-celebrate">🎡</div>
      <h3 class="lb-title" style="text-align:center;">輪到 ${loser.emoji} ${loser.name} 抽任務！</h3>
      <div id="pw-result" class="pw-wheel-box">點下面開始轉動！</div>
      <div class="lb-btn-row">
        <button type="button" class="btn btn-cream pw-close">完成關閉</button>
        <button type="button" class="btn btn-coral pw-spin">轉動轉盤！🎲</button>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const resEl = backdrop.querySelector('#pw-result');
  const spinBtn = backdrop.querySelector('.pw-spin');
  let timer = null;

  const spin = () => {
    clearInterval(timer);
    spinBtn.disabled = true;
    let ticks = 0;
    timer = setInterval(() => {
      resEl.textContent = PENALTY_DARES[Math.floor(Math.random() * PENALTY_DARES.length)];
      if (sound) sound.click();
      ticks += 1;
      if (ticks >= 14) {
        clearInterval(timer);
        const pick = PENALTY_DARES[Math.floor(Math.random() * PENALTY_DARES.length)];
        resEl.textContent = pick;
        if (sound) sound.bigEat();
        spinBtn.disabled = false;
        spinBtn.textContent = '再轉一次 ↻';
      }
    }, 85);
  };

  spinBtn.addEventListener('click', spin);
  const close = () => { clearInterval(timer); backdrop.remove(); };
  backdrop.querySelector('.pw-close').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
}

export function createPartyController(hostEl, ctx, opts) {
  const {
    title,
    emoji = '🎉',
    description = '',
    defaultPlayers = 4,
    defaultRounds = 3,
    onStartMatch,
    onStartTurn
  } = opts;

  const savedPlayers = loadJSON('yangame_party_players', null);
  let playerCount = [1, 2, 3, 4].includes(savedPlayers) ? savedPlayers : defaultPlayers;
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



  let partyFinishTimer = null;

  function showSetup() {
    clearTimeout(partyFinishTimer);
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

        <div style="padding:7px 16px;border-radius:999px;background:var(--surface-soft);border:2px solid var(--border);font-size:13px;font-weight:700;color:var(--ink);">
          🏁 固定共 <span style="color:var(--coral-shadow);">${totalRounds}</span> 回合（最終回合 ×2 雙倍！）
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
    overlay.querySelector('#pt-back').addEventListener('click', () => {
      ctx.sound.click();
      ctx.exitToLobby();
    });
    overlay.querySelector('#pt-go').addEventListener('click', () => {
      ctx.sound.click();
      startMatch();
    });
  }

  function isFinaleRound() {
    return totalRounds >= 2 && round === totalRounds;
  }

  function getLeader() {
    if (!players.length) return null;
    const sorted = [...players].sort((a, b) => b.score - a.score);
    if (sorted[0].score === 0) return null;
    return sorted[0];
  }

  function startMatch() {
    clearTimeout(partyFinishTimer);
    players = PLAYERS_PRESET.slice(0, playerCount).map((p) => ({ ...p, score: 0, bestTurn: 0, zeros: 0 }));
    round = 1;
    turnIdx = 0;
    if (onStartMatch) onStartMatch(getState());
    overlay.style.display = 'none';
    if (onStartTurn) onStartTurn(currentPlayer(), getState());
  }

  function renderScoreRow() {
    const leader = getLeader();
    const topScore = leader ? leader.score : 0;
    const sorted = [...players].sort((a, b) => b.score - a.score);
    let rIdx = 0;
    return `
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:100%;">
        ${sorted.map((p, i) => {
          if (i > 0 && p.score < sorted[i - 1].score) rIdx = i;
          const isLeader = topScore > 0 && p.score === topScore;
          const isCurrent = p.id === currentPlayer().id;
          return `
          <div style="padding:6px 11px;border-radius:14px;background:${p.bg};border:2.5px solid ${isCurrent ? p.color : 'rgba(122,82,48,0.12)'};font-size:13px;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:5px;box-shadow:${isCurrent ? '0 3px 0 rgba(74,55,40,0.12)' : 'none'};">
            <span>${isLeader ? '👑' : `#${rIdx + 1}`}</span>
            <span>${p.emoji} ${p.short}</span>
            <span style="font-family:var(--font-display);color:${p.stroke};">${p.score}</span>
          </div>
        `;
        }).join('')}
      </div>
    `;
  }

  function showTurnPrompt(lastResultText = '', dramaBadge = '') {
    const p = currentPlayer();
    const leader = getLeader();
    const finale = isFinaleRound();
    const gap = leader && leader.id !== p.id ? leader.score - p.score : 0;
    const rivalryText = !leader
      ? '第一波搶分開始！'
      : leader.id === p.id
        ? '👑 你目前領先中，守住寶座！'
        : `落後第 1 名 ${gap} 分${gap <= (finale ? 160 : 80) ? '，有機會一舉逆轉！' : '，放手一搏追回來！'}`;
    const nextIdx = (turnIdx + 1) % players.length;
    const nextP = players[nextIdx];

    overlay.style.display = 'flex';
    overlay.innerHTML = `
      <div style="width:100%;max-width:430px;background:#FFFFFF;border:3.5px solid ${finale ? '#FF5E78' : p.color};border-radius:28px;padding:22px 20px;box-shadow:0 14px 34px rgba(122,82,48,0.16);display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;">
        ${dramaBadge ? `<div style="padding:6px 14px;border-radius:999px;background:#FFF0B8;border:2px solid #F2B705;font-size:13px;font-weight:800;color:#8A5A00;">${dramaBadge}</div>` : ''}
        ${lastResultText ? `<div style="padding:6px 14px;border-radius:999px;background:var(--surface-soft);font-size:13px;font-weight:700;color:var(--coral-shadow);">${lastResultText}</div>` : ''}
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;">
          <span style="font-size:13px;font-weight:700;color:var(--ink-muted);">第 ${round} / ${totalRounds} 回合</span>
          ${finale ? `<span style="padding:3px 10px;border-radius:999px;background:#FF5E78;color:#FFFFFF;font-size:12px;font-weight:800;">🔥 最終回合 ×2 雙倍！</span>` : ''}
        </div>
        <div style="width:74px;height:74px;border-radius:999px;background:${p.bg};border:3px solid ${p.color};display:grid;place-items:center;font-size:40px;">${p.emoji}</div>
        <div>
          <h3 style="margin:0;font-family:var(--font-display);font-size:25px;color:var(--ink);">輪到 ${p.name} 上場！</h3>
          <div style="margin-top:4px;font-size:13px;font-weight:700;color:${leader && leader.id === p.id ? '#1B8265' : 'var(--coral-shadow)'};">${rivalryText}</div>
        </div>
        ${renderScoreRow()}
        <button id="pt-ready" type="button" class="btn btn-coral btn-lg" style="width:100%;margin-top:4px;">${finale ? '雙倍決戰！開始 ▶' : '準備好了！開始 ▶'}</button>
        ${playerCount > 1 && nextP && nextP.id !== p.id ? `<div style="font-size:12px;color:var(--ink-muted);">下一位準備：${nextP.emoji} ${nextP.name}</div>` : ''}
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

    const closeDiff = playerCount > 1 && ranked.length >= 2 ? ranked[0].score - ranked[1].score : 999;
    const hypeSub = closeDiff === 0
      ? '😱 同分平手！要不要立刻再加賽一場！'
      : closeDiff <= 30
        ? `😱 只差 ${closeDiff} 分！超刺激對決！`
        : '';

    const maxBestTurn = Math.max(...players.map((p) => p.bestTurn || 0));
    const maxZeros = Math.max(...players.map((p) => p.zeros || 0));
    const getTag = (p) => {
      if (playerCount <= 1) return '';
      if (p.bestTurn > 0 && p.bestTurn === maxBestTurn) return '🔥 單局爆發王';
      if (p.zeros > 0 && p.zeros === maxZeros) return '💥 翻車擔當';
      if (p.zeros === 0 && p.score > 0) return '🛡️ 穩健零失誤';
      return '';
    };

    const gameMeta = ctx.game || { id: '', title, emoji, bestFormat: (v) => `最高 ${v} 分` };
    const madeTop3 = Boolean(gameMeta.id) && qualifiesTop3(gameMeta.id, winner.score);
    const defaultNick = (playerCount === 1 ? getLastPlayerName() : `${winner.name}`) || winner.name;
    const isBrawl = Boolean(ctx.brawl);

    if (madeTop3) {
      triggerFireworksFX();
      if (ctx.sound && ctx.sound.firework) ctx.sound.firework();
    }

    let rankIdx = 0;
    overlay.style.display = 'flex';
    overlay.innerHTML = `
      <div style="width:100%;max-width:440px;background:#FFFFFF;border:3.5px solid #FFD166;border-radius:28px;padding:22px 20px;box-shadow:0 14px 34px rgba(122,82,48,0.18);display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;">
        <div style="font-size:48px;line-height:1;">${madeTop3 ? '🎆' : '🏆'}</div>
        <div>
          <h3 style="margin:0;font-family:var(--font-display);font-size:25px;color:var(--ink);">${headline}</h3>
          ${hypeSub ? `<div style="margin-top:4px;font-size:13px;font-weight:800;color:var(--coral-shadow);">${hypeSub}</div>` : ''}
        </div>
        <div style="width:100%;display:flex;flex-direction:column;gap:7px;">
          ${ranked.map((p, i) => {
            if (i > 0 && p.score < ranked[i - 1].score) rankIdx = i;
            const isTop = p.score === topScore;
            const tag = getTag(p);
            return `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:15px;background:${p.bg};border:2px solid ${isTop ? '#FFD166' : 'rgba(122,82,48,0.12)'};gap:8px;">
              <div style="display:flex;align-items:center;gap:7px;font-weight:700;font-size:13.5px;text-align:left;min-width:0;">
                <span style="white-space:nowrap;">${medals[rankIdx] || ''}</span>
                <span style="white-space:nowrap;">${p.emoji} ${p.name}</span>
                ${tag ? `<span style="padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.85);font-size:11px;font-weight:800;color:#8A5A00;white-space:nowrap;">${tag}</span>` : ''}
              </div>
              <div style="font-family:var(--font-display);font-size:17px;font-weight:700;color:${p.stroke};white-space:nowrap;">${p.score} 分</div>
            </div>
          `;
          }).join('')}
        </div>
        ${madeTop3 ? `
          <div id="pt-top3-save-box" style="width:100%;background:#FFF8EE;border:2px solid #F4B9A5;border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:8px;">
            <div style="font-size:12.5px;font-weight:800;color:var(--coral-shadow);">🎆 打進本機前三名！留下你的大名吧：</div>
            <div style="display:flex;gap:6px;">
              <input id="pt-top3-name" type="text" maxlength="12" class="lb-input" style="flex:1;padding:8px 10px;font-size:14px;" placeholder="輸入暱稱" value="${defaultNick}" />
              <button id="pt-top3-btn" type="button" class="btn btn-coral" style="white-space:nowrap;padding:8px 12px;">登記 ✨</button>
            </div>
          </div>
        ` : ''}
        ${gameMeta.id ? `
          <div id="pt-top3-wrap" style="width:100%;text-align:left;">
            <div class="lb-preview-head" style="text-align:center;margin-bottom:6px;">🏆 本機前三名（僅存此裝置）</div>
            <div id="pt-top3-list">${renderTop3ListHTML(gameMeta)}</div>
          </div>
        ` : ''}
        ${playerCount > 1 ? `
          <button id="pt-penalty-btn" type="button" class="btn btn-sunny" style="width:100%;">🎡 最後一名抽小懲罰轉盤</button>
        ` : ''}
        ${isBrawl ? `
          <button id="pt-brawl-next" type="button" class="btn btn-coral btn-lg" style="width:100%;">
            ${ctx.brawl.step < ctx.brawl.total ? `下一場亂鬥 (${ctx.brawl.step + 1}/${ctx.brawl.total}) ▶` : '看亂鬥總冠軍！👑'}
          </button>
        ` : `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;margin-top:2px;">
            <button id="pt-rematch" type="button" class="btn btn-coral btn-lg">再戰一場！</button>
            <button id="pt-reconfig" type="button" class="btn btn-sunny btn-lg">改人數設定</button>
          </div>
        `}
        <button id="pt-podium-lobby" type="button" class="btn btn-lg" style="width:100%;background:#FFFFFF;border:2.5px solid #FF8A6B;color:#C94A2F;box-shadow:0 4px 0 rgba(232,93,63,0.22);font-weight:900;">🏠 回大廳選別款</button>
      </div>
    `;

    if (madeTop3) {
      const nameInput = overlay.querySelector('#pt-top3-name');
      const saveBtn = overlay.querySelector('#pt-top3-btn');
      const saveBox = overlay.querySelector('#pt-top3-save-box');
      const listBox = overlay.querySelector('#pt-top3-list');
      const doSave = () => {
        const nick = nameInput.value.trim() || winner.name;
        setLastPlayerName(nick);
        addLeaderboardEntry(gameMeta.id, winner.score, nick);
        if (ctx.markSessionSaved) ctx.markSessionSaved();
        triggerFireworksFX();
        if (ctx.sound && ctx.sound.firework) ctx.sound.firework();
        else ctx.sound.win();
        const safeNick = nick.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        if (saveBox) saveBox.innerHTML = `<div style="font-size:13px;font-weight:800;color:var(--mint-ink);">✅ 已幫「${safeNick}」登記上本機前三名！</div>`;
        if (listBox) listBox.innerHTML = renderTop3ListHTML(gameMeta);
      };
      saveBtn.addEventListener('click', doSave);
      nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSave(); });
    }

    const penaltyBtn = overlay.querySelector('#pt-penalty-btn');
    if (penaltyBtn) {
      penaltyBtn.addEventListener('click', () => {
        ctx.sound.click();
        openPenaltyWheel(ranked[ranked.length - 1], ctx.sound);
      });
    }

    const brawlBtn = overlay.querySelector('#pt-brawl-next');
    if (brawlBtn && ctx.onBrawlFinish) {
      brawlBtn.addEventListener('click', () => { ctx.sound.click(); ctx.onBrawlFinish(ranked); });
    }
    if (ctx.showExitHint && !ctx.brawl) ctx.showExitHint('▲ 結束了？點這裡回大廳！');
    const rematchBtn = overlay.querySelector('#pt-rematch');
    if (rematchBtn) rematchBtn.addEventListener('click', () => { ctx.sound.click(); ctx.clearExitHint?.(); startMatch(); });
    const reconfigBtn = overlay.querySelector('#pt-reconfig');
    if (reconfigBtn) reconfigBtn.addEventListener('click', () => { ctx.sound.click(); ctx.clearExitHint?.(); showSetup(); });
    overlay.querySelector('#pt-podium-lobby').addEventListener('click', () => { ctx.sound.click(); ctx.exitToLobby(); });
  }

  function finishTurn(pointsEarned, summaryText = '') {
    const p = currentPlayer();
    const prevLeader = getLeader();
    const mult = isFinaleRound() ? 2 : 1;
    const finalPts = pointsEarned * mult;
    p.score += finalPts;
    if (finalPts > (p.bestTurn || 0)) p.bestTurn = finalPts;
    if (pointsEarned <= 0) p.zeros = (p.zeros || 0) + 1;
    const newLeader = getLeader();

    let dramaBadge = '';
    if (playerCount > 1 && newLeader && prevLeader && newLeader.id !== prevLeader.id) {
      dramaBadge = `🚨 霸主換人！${newLeader.emoji} ${newLeader.short} 搶下第 1 名！`;
    } else if (pointsEarned <= 0) {
      dramaBadge = `😅 哎呀 ${p.emoji} ${p.short} 翻車啦！全場笑翻！`;
    } else if (pointsEarned >= 100) {
      dramaBadge = `🔥 全場尖叫！${p.emoji} ${p.short} 超大爆分！`;
    }

    const baseMsg = summaryText || `${p.emoji} ${p.short} 本回合 +${pointsEarned} 分！`;
    const msg = mult === 2 && pointsEarned > 0 ? `${baseMsg}（最終回合 ×2 → +${finalPts} 分！）` : baseMsg;

    // Big unmistakable score pop right over the action!
    const popText = finalPts > 0 ? `+${finalPts} 分！` : '0 分 😅';
    const popSub = mult === 2 && pointsEarned > 0
      ? `🔥 最終回合 ×2！`
      : finalPts >= 100
        ? `🎉 超讚高分！`
        : '';
    const popTheme = finalPts <= 0 ? 'zero' : (finalPts >= 100 || mult === 2 ? 'gold' : 'coral');
    showScorePop(popText, { sub: popSub, theme: popTheme });

    turnIdx += 1;
    if (turnIdx >= players.length) {
      turnIdx = 0;
      round += 1;
    }

    // Brief beat so everyone sees the score pop over the board before handoff
    clearTimeout(partyFinishTimer);
    partyFinishTimer = setTimeout(() => {
      if (!hostEl.isConnected) return;
      if (round > totalRounds) {
        showPodium();
      } else if (playerCount === 1) {
        if (onStartTurn) onStartTurn(currentPlayer(), getState());
      } else {
        showTurnPrompt(msg, dramaBadge);
      }
    }, 680);
  }

  function getState() {
    return { playerCount, totalRounds, round, turnIdx, players, current: currentPlayer(), isFinale: isFinaleRound() };
  }

  function getHUDText() {
    const p = currentPlayer();
    if (!p) return '';
    return `${p.emoji} ${p.short} (${p.score}分) · 第${round}/${totalRounds}輪${isFinaleRound() ? ' 🔥×2' : ''}`;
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
