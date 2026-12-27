// Yangame Lobby Controller & Dynamic Game Switcher
import { CATEGORIES, GAMES } from '../games/registry.js';
import { sound } from './sound.js';
import { loadJSON, saveJSON, getBestScore, setBestScore } from './storage.js';

const FAV_KEY = 'yangame_favorites_v1';
const RECENT_KEY = 'yangame_recent_v1';

const state = {
  category: 'all',
  search: '',
  onlyFavorites: false,
  favorites: new Set(loadJSON(FAV_KEY, [])),
  recent: loadJSON(RECENT_KEY, []),
  activeGameId: null,
  destroyActiveGame: null
};

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function updateSoundIcon() {
  document.getElementById('sound-icon').textContent = sound.isMuted() ? '🔇' : '🔊';
}

function formatBest(game) {
  if (!game.bestFormat) return null;
  const val = getBestScore(game.id, null);
  return val !== null && val !== undefined ? game.bestFormat(val) : null;
}

function renderCategories() {
  const container = document.getElementById('category-tabs');
  container.innerHTML = '';
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = cat.label;
    btn.className = `cat-pill${state.category === cat.id ? ' active' : ''}`;
    btn.addEventListener('click', () => {
      sound.click();
      state.category = cat.id;
      renderLobby();
    });
    container.appendChild(btn);
  });
}

function renderRecent() {
  const section = document.getElementById('recent-section');
  const list = document.getElementById('recent-list');
  const valid = state.recent.map((id) => GAMES.find((g) => g.id === id)).filter(Boolean);

  if (!valid.length) {
    section.classList.add('hidden');
    return;
  }
  section.classList.remove('hidden');
  list.innerHTML = '';
  valid.forEach((game) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'recent-item';
    btn.innerHTML = `
      <span style="font-size:22px;line-height:1">${game.emoji}</span>
      <span>
        <strong style="display:block;font-size:13px">${game.title}</strong>
        <span class="muted-text">繼續玩</span>
      </span>
    `;
    btn.addEventListener('click', () => {
      sound.click();
      launchGame(game.id);
    });
    list.appendChild(btn);
  });
}

function renderFeatured() {
  const featured = GAMES.find((g) => g.featured) || GAMES[0];
  const bestEl = document.getElementById('featured-best');
  const bestLabel = formatBest(featured);
  bestEl.textContent = bestLabel ? `🏆 你的紀錄：${bestLabel}` : '👆 點一下立刻開始吞噬！';
}

function renderGrid() {
  const grid = document.getElementById('game-grid');
  const empty = document.getElementById('empty-state');
  const q = state.search.trim().toLowerCase();

  const filtered = GAMES.filter((g) => {
    if (state.onlyFavorites && !state.favorites.has(g.id)) return false;
    if (state.category === 'upcoming') {
      if (g.status !== 'upcoming') return false;
    } else if (state.category !== 'all') {
      if (g.category !== state.category) return false;
    }
    if (q) {
      const hay = `${g.title} ${g.categoryLabel} ${g.description} ${g.tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const catObj = CATEGORIES.find((c) => c.id === state.category);
  document.getElementById('catalog-heading').textContent = state.onlyFavorites
    ? `♥ 我的收藏 · ${catObj ? catObj.label : '全部'}`
    : (catObj ? catObj.label : '全部小遊戲');
  document.getElementById('result-count').textContent = `共 ${filtered.length} 款`;
  document.getElementById('fav-count').textContent = state.favorites.size;

  const favBtn = document.getElementById('btn-toggle-fav-filter');
  favBtn.setAttribute('aria-pressed', String(state.onlyFavorites));
  document.getElementById('fav-filter-icon').textContent = state.onlyFavorites ? '♥' : '♡';

  grid.innerHTML = '';
  if (!filtered.length) {
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  filtered.forEach((game) => {
    const isFav = state.favorites.has(game.id);
    const isPlayable = game.status === 'playable';
    const bestLabel = formatBest(game);

    const card = document.createElement('article');
    card.className = 'game-card';
    card.innerHTML = `
      <div class="card-cover" style="background:${game.bgColor}">
        ${game.coverImg
          ? `<img src="${game.coverImg}" alt="${game.title} 封面" loading="lazy" />`
          : `<span class="card-cover-emoji">${game.emoji}</span>`}
        <span class="card-status-badge ${isPlayable ? 'playable' : ''}">
          ${isPlayable ? '● 可遊玩' : '籌備中'}
        </span>
        <button type="button" class="card-fav-float" data-fav-id="${game.id}" aria-label="收藏 ${game.title}">
          ${isFav ? '♥' : '♡'}
        </button>
      </div>
      <div class="card-content">
        <div class="card-title-row">
          <h3 class="game-title">${game.title}</h3>
          <span class="game-cat">${game.categoryLabel}</span>
        </div>
        <p class="card-desc">${game.description}</p>
        <div class="tag-row">
          <div class="tags">${game.tags.map((t) => `<span class="tag">${t}</span>`).join('')}</div>
          ${bestLabel ? `<span class="best-chip">${bestLabel}</span>` : ''}
        </div>
        <button type="button" data-launch-id="${game.id}" class="btn launch-btn ${isPlayable ? 'btn-coral' : 'btn-soft'}">
          ${isPlayable ? '開始遊玩 ▶' : '即將登場 · 敬請期待'}
        </button>
      </div>
    `;

    card.querySelector(`[data-fav-id="${game.id}"]`).addEventListener('click', (e) => {
      e.stopPropagation();
      sound.click();
      if (state.favorites.has(game.id)) {
        state.favorites.delete(game.id);
        showToast(`已取消收藏「${game.title}」`);
      } else {
        state.favorites.add(game.id);
        showToast(`已收藏「${game.title}」♥`);
      }
      saveJSON(FAV_KEY, Array.from(state.favorites));
      renderGrid();
    });

    card.querySelector(`[data-launch-id="${game.id}"]`).addEventListener('click', () => {
      sound.click();
      if (isPlayable) {
        launchGame(game.id);
      } else {
        showToast(`「${game.title}」籌備中！在對話裡跟我說就能馬上做出來～`);
      }
    });

    grid.appendChild(card);
  });
}

function renderLobby() {
  document.getElementById('playable-count').textContent = GAMES.filter((g) => g.status === 'playable').length;
  document.getElementById('upcoming-count').textContent = GAMES.filter((g) => g.status === 'upcoming').length;
  renderFeatured();
  renderCategories();
  renderRecent();
  renderGrid();
}

function populateQuickSwitcher(currentId) {
  const select = document.getElementById('quick-switcher');
  select.innerHTML = '';
  GAMES.filter((g) => g.status === 'playable').forEach((g) => {
    const opt = document.createElement('option');
    opt.value = g.id;
    opt.textContent = `切換：${g.title}`;
    if (g.id === currentId) opt.selected = true;
    select.appendChild(opt);
  });
}

function exitToLobby() {
  if (state.destroyActiveGame) {
    state.destroyActiveGame();
    state.destroyActiveGame = null;
  }
  state.activeGameId = null;
  document.getElementById('stage-view').classList.add('hidden');
  document.getElementById('lobby-view').classList.remove('hidden');
  document.getElementById('lobby-footer').classList.remove('hidden');
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  renderLobby();
}

function launchGame(gameId) {
  const game = GAMES.find((g) => g.id === gameId);
  if (!game || game.status !== 'playable' || !game.module) return;

  if (state.destroyActiveGame) {
    state.destroyActiveGame();
    state.destroyActiveGame = null;
  }

  state.activeGameId = gameId;
  state.recent = [gameId, ...state.recent.filter((id) => id !== gameId)].slice(0, 5);
  saveJSON(RECENT_KEY, state.recent);

  document.getElementById('lobby-view').classList.add('hidden');
  document.getElementById('lobby-footer').classList.add('hidden');
  document.getElementById('stage-view').classList.remove('hidden');
  document.getElementById('stage-title').textContent = game.title;
  populateQuickSwitcher(gameId);

  const mountEl = document.getElementById('game-mount');
  mountEl.innerHTML = '';

  try {
    const ctx = {
      sound,
      showToast,
      getBest: (fallback = null) => getBestScore(game.id, fallback),
      setBest: (val) => setBestScore(game.id, val),
      exitToLobby
    };
    const cleanup = game.module.mount(mountEl, ctx);
    state.destroyActiveGame = typeof cleanup === 'function' ? cleanup : null;
    history.replaceState(null, '', `#${game.id}`);
  } catch (err) {
    console.error('Failed to mount game module:', err);
    mountEl.innerHTML = '<p class="muted-text">遊戲載入失敗，請重新整理試試。</p>';
  }
}

// Event Wiring
document.getElementById('btn-sound-toggle').addEventListener('click', () => {
  sound.toggleMute();
  updateSoundIcon();
});

document.getElementById('search-input').addEventListener('input', (e) => {
  state.search = e.target.value;
  renderGrid();
});

document.getElementById('btn-toggle-fav-filter').addEventListener('click', () => {
  sound.click();
  state.onlyFavorites = !state.onlyFavorites;
  renderGrid();
});

document.getElementById('btn-reset-filters').addEventListener('click', () => {
  sound.click();
  state.category = 'all';
  state.search = '';
  state.onlyFavorites = false;
  document.getElementById('search-input').value = '';
  renderLobby();
});

document.getElementById('btn-clear-recent').addEventListener('click', () => {
  sound.click();
  state.recent = [];
  saveJSON(RECENT_KEY, []);
  renderRecent();
});

document.getElementById('btn-play-featured').addEventListener('click', () => {
  sound.click();
  const featured = GAMES.find((g) => g.featured) || GAMES[0];
  launchGame(featured.id);
});

document.getElementById('btn-random-game').addEventListener('click', () => {
  sound.click();
  const playable = GAMES.filter((g) => g.status === 'playable');
  const pick = playable[Math.floor(Math.random() * playable.length)];
  if (pick) launchGame(pick.id);
});

document.getElementById('btn-home-logo').addEventListener('click', () => {
  sound.click();
  if (state.activeGameId) exitToLobby();
});

document.getElementById('btn-back-lobby').addEventListener('click', () => {
  sound.click();
  exitToLobby();
});

document.getElementById('quick-switcher').addEventListener('change', (e) => {
  sound.click();
  launchGame(e.target.value);
});

document.getElementById('btn-stage-restart').addEventListener('click', () => {
  sound.click();
  if (state.activeGameId) launchGame(state.activeGameId);
});

// Boot
updateSoundIcon();
renderLobby();

// Support deep link directly into a game via #ball-eat etc.
const initialHash = window.location.hash.replace('#', '');
if (initialHash && GAMES.some((g) => g.id === initialHash && g.status === 'playable')) {
  launchGame(initialHash);
}
