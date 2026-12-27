// Yangame Lobby Controller — Style 08 Collectible Cards + Fullscreen Stage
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

function updateSoundLabels() {
  const muted = sound.isMuted();
  document.getElementById('sound-icon').textContent = muted ? '🔇' : '🔊';
  const drawerBtn = document.getElementById('btn-drawer-sound');
  if (drawerBtn) drawerBtn.textContent = muted ? '音效：關 🔇' : '音效：開 🔊';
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
      <span style="font-size:20px;line-height:1">${game.emoji}</span>
      <span><strong style="display:block;font-size:12px">${game.title}</strong></span>
    `;
    btn.addEventListener('click', () => {
      sound.click();
      launchGame(game.id);
    });
    list.appendChild(btn);
  });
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
      const hay = `${g.title} ${g.categoryLabel} ${g.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const catObj = CATEGORIES.find((c) => c.id === state.category);
  document.getElementById('catalog-heading').textContent = state.onlyFavorites
    ? `♥ 我的收藏 · ${catObj ? catObj.label : '全部'}`
    : (catObj ? catObj.label : '全部遊戲卡牌');
  document.getElementById('result-count').textContent = `${filtered.length} 張卡`;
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
    card.className = `tcg-card${isPlayable ? '' : ' is-upcoming'}`;
    card.style.setProperty('--card-accent', game.borderColor || '#FFD166');
    card.style.setProperty('--card-star', game.footerColor || '#E0AC36');
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${game.title}（${isPlayable ? '開始遊玩' : '籌備中'}）`);

    const footerText = isPlayable
      ? (bestLabel ? `🏆 ${bestLabel}` : '▶ 開始遊玩')
      : '籌備中 · 許願製作';

    card.innerHTML = `
      <div class="tcg-top">
        <span class="tcg-type">${game.categoryLabel}</span>
        <span class="tcg-stars" aria-hidden="true">${game.stars || '★★☆'}</span>
      </div>
      <div class="tcg-art" style="background:${game.bgColor}">
        ${game.coverImg
          ? `<img src="${game.coverImg}" alt="${game.title} 封面" loading="lazy" />`
          : `<span class="tcg-art-emoji">${game.emoji}</span>`}
        ${game.featured ? '<span class="tcg-badge hot">主打</span>' : (!isPlayable ? '<span class="tcg-badge">NEW</span>' : '')}
        <button type="button" class="tcg-fav-btn" data-fav-id="${game.id}" aria-label="收藏 ${game.title}">
          ${isFav ? '♥' : '♡'}
        </button>
      </div>
      <div class="tcg-body">
        <h3 class="tcg-title">${game.title}</h3>
        <p class="tcg-desc">${game.description}</p>
      </div>
      <div class="tcg-footer" style="background:${game.footerBg || '#FFF3D1'};color:${game.footerColor || '#9A6700'};">
        ${footerText}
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

    const openCard = () => {
      sound.click();
      if (isPlayable) launchGame(game.id);
      else showToast(`「${game.title}」籌備中！跟我說一聲就能馬上做這張卡～`);
    };
    card.addEventListener('click', openCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCard();
      }
    });

    grid.appendChild(card);
  });
}

function renderLobby() {
  document.getElementById('playable-count').textContent = GAMES.filter((g) => g.status === 'playable').length;
  document.getElementById('upcoming-count').textContent = GAMES.filter((g) => g.status === 'upcoming').length;
  renderCategories();
  renderRecent();
  renderGrid();
}

// Drawer helpers
function openDrawer() {
  sound.click();
  const list = document.getElementById('drawer-game-list');
  list.innerHTML = '';
  GAMES.filter((g) => g.status === 'playable').forEach((g) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `drawer-game-btn${g.id === state.activeGameId ? ' active' : ''}`;
    btn.innerHTML = `<span style="font-size:18px;line-height:1">${g.emoji}</span><span>${g.title}</span>`;
    btn.addEventListener('click', () => {
      sound.click();
      closeDrawer();
      launchGame(g.id);
    });
    list.appendChild(btn);
  });
  updateSoundLabels();
  document.getElementById('stage-drawer-backdrop').classList.remove('hidden');
}

function closeDrawer() {
  document.getElementById('stage-drawer-backdrop').classList.add('hidden');
}

function exitToLobby() {
  closeDrawer();
  if (state.destroyActiveGame) {
    state.destroyActiveGame();
    state.destroyActiveGame = null;
  }
  state.activeGameId = null;
  document.body.classList.remove('playing-mode');
  document.getElementById('stage-view').classList.add('hidden');
  document.getElementById('lobby-header').classList.remove('hidden');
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

  closeDrawer();
  if (state.destroyActiveGame) {
    state.destroyActiveGame();
    state.destroyActiveGame = null;
  }

  state.activeGameId = gameId;
  state.recent = [gameId, ...state.recent.filter((id) => id !== gameId)].slice(0, 5);
  saveJSON(RECENT_KEY, state.recent);

  // Enter fullscreen play mode: hide lobby header, view, and footer
  document.body.classList.add('playing-mode');
  document.getElementById('lobby-header').classList.add('hidden');
  document.getElementById('lobby-view').classList.add('hidden');
  document.getElementById('lobby-footer').classList.add('hidden');
  document.getElementById('stage-view').classList.remove('hidden');
  document.getElementById('drawer-game-title').textContent = game.title;

  const mountEl = document.getElementById('game-mount');
  mountEl.innerHTML = '';
  mountEl.classList.toggle('edge-to-edge', Boolean(game.edgeToEdge));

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
    if (window.location.hash !== `#${game.id}`) {
      history.pushState({ gameId: game.id }, '', `#${game.id}`);
    }
  } catch (err) {
    console.error('Failed to mount game module:', err);
    mountEl.innerHTML = '<p class="muted-text">遊戲載入失敗，請重新整理試試。</p>';
  }
}

// Event Wiring
document.getElementById('btn-sound-toggle').addEventListener('click', () => {
  sound.toggleMute();
  updateSoundLabels();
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

// Fullscreen stage floating buttons & drawer
document.getElementById('btn-direct-lobby').addEventListener('click', () => {
  sound.click();
  exitToLobby();
});
document.getElementById('btn-open-drawer').addEventListener('click', openDrawer);
document.getElementById('btn-close-drawer').addEventListener('click', () => {
  sound.click();
  closeDrawer();
});
document.getElementById('stage-drawer-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'stage-drawer-backdrop') closeDrawer();
});
document.getElementById('btn-drawer-resume').addEventListener('click', () => {
  sound.click();
  closeDrawer();
});
document.getElementById('btn-drawer-restart').addEventListener('click', () => {
  sound.click();
  closeDrawer();
  if (state.activeGameId) launchGame(state.activeGameId);
});
document.getElementById('btn-drawer-sound').addEventListener('click', () => {
  sound.toggleMute();
  updateSoundLabels();
});
document.getElementById('btn-drawer-lobby').addEventListener('click', () => {
  sound.click();
  exitToLobby();
});
document.getElementById('btn-stage-restart').addEventListener('click', () => {
  sound.click();
  if (state.activeGameId) launchGame(state.activeGameId);
});

// Browser Back / Mobile Edge Swipe returns straight to Lobby!
window.addEventListener('popstate', () => {
  const hash = window.location.hash.replace('#', '');
  if (!hash) {
    if (state.activeGameId) exitToLobby();
  } else if (GAMES.some((g) => g.id === hash && g.status === 'playable')) {
    if (state.activeGameId !== hash) launchGame(hash);
  }
});

// Boot
updateSoundLabels();
renderLobby();

const initialHash = window.location.hash.replace('#', '');
if (initialHash && GAMES.some((g) => g.id === initialHash && g.status === 'playable')) {
  launchGame(initialHash);
}
