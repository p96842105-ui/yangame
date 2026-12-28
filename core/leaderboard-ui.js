// ============================================================================
// Yangame Local Top-3 Leaderboard Modal & Name Entry UI (No Cloud)
// ============================================================================
import {
  getLeaderboard,
  addLeaderboardEntry,
  predictRank,
  getLastPlayerName,
  setLastPlayerName
} from './storage.js';
import { triggerFireworksFX } from './effects.js';

const MEDALS = ['🥇', '🥈', '🥉'];

function escapeHTML(str) {
  return String(str || '').replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

function formatScore(game, score) {
  if (game && typeof game.bestFormat === 'function') return game.bestFormat(score);
  return `${score} 分`;
}

export function renderTop3ListHTML(game) {
  const list = getLeaderboard(game.id);
  if (!list.length) {
    return `<div class="lb-empty">目前還沒有紀錄，快來搶下第 1 名！✨</div>`;
  }
  return `
    <div class="lb-list">
      ${list.map((entry, i) => `
        <div class="lb-row ${i === 0 ? 'is-first' : ''}">
          <div class="lb-left">
            <span class="lb-medal">${MEDALS[i] || `#${i + 1}`}</span>
            <span class="lb-name">${escapeHTML(entry.name)}</span>
          </div>
          <span class="lb-score">${escapeHTML(formatScore(game, entry.score))}</span>
        </div>
      `).join('')}
    </div>
  `;
}

export function showLeaderboardModal(game, { sound, onClose } = {}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'lb-backdrop';
  backdrop.innerHTML = `
    <div class="lb-card" role="dialog" aria-modal="true" aria-label="本機前三名排行榜">
      <div class="lb-head">
        <div>
          <div class="lb-kicker">本機前三名排行榜</div>
          <h3 class="lb-title">${escapeHTML(game.emoji || '🏆')} ${escapeHTML(game.title)}</h3>
        </div>
        <button type="button" class="float-circle-btn lb-close" aria-label="關閉">✕</button>
      </div>
      ${renderTop3ListHTML(game)}
      <div class="lb-note">🔒 紀錄僅儲存在這台裝置的瀏覽器，不會上傳雲端。</div>
      <button type="button" class="btn btn-coral lb-ok" style="width:100%;">我知道了！</button>
    </div>
  `;
  document.body.appendChild(backdrop);

  const close = () => {
    if (sound) sound.click();
    backdrop.remove();
    if (onClose) onClose();
  };
  backdrop.querySelector('.lb-close').addEventListener('click', close);
  backdrop.querySelector('.lb-ok').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
}

export function promptTop3Entry(game, score, { sound, defaultName, onDone } = {}) {
  const rank = Math.min(3, predictRank(game.id, score));
  const initialName = (defaultName || getLastPlayerName() || '').slice(0, 12);

  triggerFireworksFX();
  if (sound && sound.firework) sound.firework();

  const backdrop = document.createElement('div');
  backdrop.className = 'lb-backdrop';
  backdrop.innerHTML = `
    <div class="lb-card lb-entry-card" role="dialog" aria-modal="true" aria-label="恭喜打進本機前三名">
      <div class="lb-celebrate">${MEDALS[rank - 1] || '🏆'}</div>
      <h3 class="lb-title" style="text-align:center;">🎆 恭喜打進第 ${rank} 名！</h3>
      <div class="lb-new-score">${escapeHTML(formatScore(game, score))}</div>
      <p class="lb-sub">留下你的名字，記在 <strong>${escapeHTML(game.title)}</strong> 的本機前三名！</p>
      <input
        type="text"
        class="lb-input"
        maxlength="12"
        placeholder="輸入暱稱（最多 12 字）"
        value="${escapeHTML(initialName)}"
      />
      <div class="lb-btn-row">
        <button type="button" class="btn btn-cream lb-skip">先跳過</button>
        <button type="button" class="btn btn-coral lb-save">登記上榜！✨</button>
      </div>
      <div class="lb-preview-head">目前本機排行榜</div>
      ${renderTop3ListHTML(game)}
      <div class="lb-note">🔒 僅儲存在這台裝置，不會上傳雲端。</div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const input = backdrop.querySelector('.lb-input');
  setTimeout(() => { try { input.focus(); input.select(); } catch {} }, 60);

  const finish = (saved) => {
    backdrop.remove();
    if (onDone) onDone(saved);
  };

  const submit = () => {
    const name = input.value.trim() || '無名小可愛';
    setLastPlayerName(name);
    addLeaderboardEntry(game.id, score, name);
    triggerFireworksFX();
    if (sound && sound.firework) sound.firework();
    else if (sound) sound.win();
    finish(true);
  };

  backdrop.querySelector('.lb-save').addEventListener('click', submit);
  backdrop.querySelector('.lb-skip').addEventListener('click', () => {
    if (sound) sound.click();
    finish(false);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submit();
  });
}
