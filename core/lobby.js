// Yangame Lobby Controller — Candy Amusement Park + Fullscreen Stage
import { CATEGORIES, GAMES } from '../games/registry.js?v=76';
import { sound } from './sound.js';
import { loadJSON, saveJSON, getBestScore, setBestScore, qualifiesTop3, isBetterScore } from './storage.js';
import { triggerWinFX, triggerLoseFX, triggerFireworksFX, showScorePop } from './effects.js?v=70';
import { showLeaderboardModal, promptTop3Entry } from './leaderboard-ui.js';

const FAV_KEY = 'yangame_favorites_v1';
const RECENT_KEY = 'yangame_recent_v1';

const state = {
  category: 'all',
  search: '',
  onlyFavorites: false,
  spotlightId: 'ball-eat',
  favorites: new Set(loadJSON(FAV_KEY, [])),
  recent: loadJSON(RECENT_KEY, []),
  activeGameId: null,
  destroyActiveGame: null,
  sessionBest: null,
  sessionSaved: false,
  brawl: null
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

function renderHero() {
  const spot = GAMES.find((g) => g.id === state.spotlightId) || GAMES[0];
  if (!spot) return;

  document.getElementById('hero-title').textContent = spot.title;
  document.getElementById('hero-desc').textContent = spot.description;
  const img = document.getElementById('hero-cover-img');
  img.src = spot.coverImg || './assets/cover-ball-eat.jpg';
  img.alt = `${spot.title} 封面圖`;

  const bestLabel = formatBest(spot);
  document.getElementById('hero-record-chip').textContent = bestLabel
    ? `🏆 你的紀錄：${bestLabel}`
    : (spot.category === 'party' ? '🎉 支援 1–4 人同樂' : '✨ 本週人氣主打');

  document.querySelectorAll('.spot-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.spotId === spot.id);
  });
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
      <span><strong style="display:block;font-size:13px">${game.title}</strong></span>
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
    if (state.category !== 'all' && g.category !== state.category) return false;
    if (q) {
      const hay = `${g.title} ${g.categoryLabel} ${g.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const catObj = CATEGORIES.find((c) => c.id === state.category);
  document.getElementById('catalog-heading').textContent = state.onlyFavorites
    ? `♥ 我的收藏 · ${catObj ? catObj.label : '全部'}`
    : (catObj ? catObj.label : '全部遊樂設施');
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
    const bestLabel = formatBest(game);
    const isParty = game.category === 'party';

    const card = document.createElement('article');
    card.className = 'park-card';
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `開始遊玩 ${game.title}`);

    card.innerHTML = `
      <div class="park-art">
        <img src="${game.coverImg}" alt="${game.title} 封面插畫" loading="lazy" decoding="async" />
        <span class="park-cat-pill${isParty ? ' is-party' : ''}">${isParty ? '🎉 ' : ''}${game.categoryLabel}</span>
        <button type="button" class="park-fav-btn" data-fav-id="${game.id}" aria-label="收藏 ${game.title}">
          ${isFav ? '♥' : '♡'}
        </button>
      </div>
      <div class="park-body">
        <div class="park-title-row">
          <h3 class="park-title">${game.title}</h3>
          ${bestLabel ? `<span class="park-best-tag">${bestLabel}</span>` : ''}
        </div>
        <p class="park-desc">${game.description}</p>
      </div>
      <button type="button" class="btn btn-coral park-play-btn" data-play-id="${game.id}">
        開始玩 ▶
      </button>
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

    card.querySelector(`[data-play-id="${game.id}"]`).addEventListener('click', (e) => {
      e.stopPropagation();
      sound.click();
      launchGame(game.id);
    });

    card.addEventListener('click', () => {
      sound.click();
      launchGame(game.id);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        sound.click();
        launchGame(game.id);
      }
    });

    grid.appendChild(card);
  });
}

function renderLobby() {
  document.getElementById('playable-count').textContent = GAMES.filter((g) => g.status === 'playable').length;
  renderHero();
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

let exitHintTimer = null;

function showExitHint(msg = '▲ 結束了？點這裡回大廳！') {
  const btn = document.getElementById('btn-direct-lobby');
  const bubble = document.getElementById('exit-hint-bubble');
  if (!btn || !bubble) return;
  btn.classList.add('is-exit-highlight');
  bubble.textContent = msg;
  bubble.classList.remove('hidden');
  clearTimeout(exitHintTimer);
  // Keep button highlighted, auto-hide bubble after 8s so it never blocks subsequent play
  exitHintTimer = setTimeout(() => {
    bubble.classList.add('hidden');
  }, 8000);
}

function clearExitHint() {
  clearTimeout(exitHintTimer);
  const btn = document.getElementById('btn-direct-lobby');
  const bubble = document.getElementById('exit-hint-bubble');
  if (btn) btn.classList.remove('is-exit-highlight');
  if (bubble) bubble.classList.add('hidden');
}

function finishExitToLobby() {
  clearExitHint();
  closeDrawer();
  if (state.destroyActiveGame) {
    state.destroyActiveGame();
    state.destroyActiveGame = null;
  }
  state.activeGameId = null;
  state.sessionBest = null;
  state.sessionSaved = false;
  state.brawl = null;
  const bp = document.getElementById('brawl-pill');
  if (bp) bp.remove();
  const howtoBar = document.getElementById('stage-howto-bar');
  if (howtoBar) howtoBar.classList.add('hidden');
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

function exitToLobby() {
  const game = GAMES.find((g) => g.id === state.activeGameId);
  if (
    game &&
    !state.sessionSaved &&
    state.sessionBest !== null &&
    qualifiesTop3(game.id, state.sessionBest)
  ) {
    const score = state.sessionBest;
    state.sessionSaved = true;
    promptTop3Entry(game, score, {
      sound,
      onDone: () => finishExitToLobby()
    });
    return;
  }
  finishExitToLobby();
}

function showBrawlSummary(scoresMap) {
  triggerFireworksFX();
  sound.firework();
  const ranked = Object.values(scoresMap).sort((a, b) => b.total - a.total);
  const winner = ranked[0];
  const medals = ['👑', '🥈', '🥉', '✨'];
  const backdrop = document.createElement('div');
  backdrop.className = 'lb-backdrop';
  backdrop.innerHTML = `
    <div class="lb-card lb-entry-card" role="dialog" aria-modal="true" aria-label="派對亂鬥總冠軍">
      <div class="lb-celebrate">🎆</div>
      <div class="lb-kicker">🎲 3 關派對亂鬥 · 最終結果</div>
      <h3 class="lb-title" style="text-align:center;">總冠軍：${winner.emoji} ${winner.name}！</h3>
      <div class="lb-list">
        ${ranked.map((p, i) => `
          <div class="lb-row ${i === 0 ? 'is-first' : ''}">
            <div class="lb-left">
              <span class="lb-medal">${medals[i] || ''}</span>
              <span class="lb-name">${p.emoji} ${p.name}</span>
            </div>
            <span class="lb-score">${p.total} 分</span>
          </div>
        `).join('')}
      </div>
      <div class="lb-btn-row">
        <button type="button" class="btn btn-cream brawl-home">← 回大廳</button>
        <button type="button" class="btn btn-coral brawl-again">再亂鬥一次！🎲</button>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);
  backdrop.querySelector('.brawl-home').addEventListener('click', () => {
    sound.click();
    backdrop.remove();
    finishExitToLobby();
  });
  backdrop.querySelector('.brawl-again').addEventListener('click', () => {
    sound.click();
    backdrop.remove();
    startPartyBrawl();
  });
}

function startPartyBrawl() {
  const pool = GAMES.filter((g) => g.category === 'party' && g.status === 'playable');
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
  if (!shuffled.length) return;
  state.brawl = {
    queue: shuffled.map((g) => g.id),
    step: 1,
    total: shuffled.length,
    scores: {}
  };
  showToast(`🎲 派對亂鬥：${shuffled.map((g) => g.emoji + g.title).join(' → ')}`);
  launchGame(state.brawl.queue[0], true);
}

async function launchGame(gameId, keepBrawl = false) {
  const game = GAMES.find((g) => g.id === gameId);
  if (!game || game.status !== 'playable' || (!game.module && !game.loadModule)) return;

  if (!keepBrawl) {
    state.brawl = null;
    const bp = document.getElementById('brawl-pill');
    if (bp) bp.remove();
  }

  clearExitHint();
  closeDrawer();
  if (state.destroyActiveGame) {
    state.destroyActiveGame();
    state.destroyActiveGame = null;
  }

  state.activeGameId = gameId;
  state.sessionBest = null;
  state.sessionSaved = false;
  state.recent = [gameId, ...state.recent.filter((id) => id !== gameId)].slice(0, 5);
  saveJSON(RECENT_KEY, state.recent);

  document.body.classList.add('playing-mode');
  document.getElementById('lobby-header').classList.add('hidden');
  document.getElementById('lobby-view').classList.add('hidden');
  document.getElementById('lobby-footer').classList.add('hidden');
  document.getElementById('stage-view').classList.remove('hidden');
  document.getElementById('drawer-game-title').textContent = game.title;

  const mountEl = document.getElementById('game-mount');
  mountEl.innerHTML = '';
  mountEl.classList.toggle('edge-to-edge', Boolean(game.edgeToEdge));

  let brawlPill = document.getElementById('brawl-pill');
  if (state.brawl) {
    if (!brawlPill) {
      brawlPill = document.createElement('div');
      brawlPill.id = 'brawl-pill';
      brawlPill.className = 'brawl-pill';
      document.body.appendChild(brawlPill);
    }
    brawlPill.textContent = `🎲 亂鬥第 ${state.brawl.step}/${state.brawl.total} 關`;
  } else if (brawlPill) {
    brawlPill.remove();
  }

  try {
    // Wrap sound so every win/gameOver across all games gets juicy FX automatically!
    const wrappedSound = {
      click: () => sound.click(),
      pop: () => sound.pop(),
      bigEat: () => sound.bigEat(),
      win: () => { sound.win(); triggerWinFX(); },
      firework: () => { sound.firework(); triggerFireworksFX(); },
      gameOver: () => { sound.gameOver(); triggerLoseFX(); showExitHint(); },
      toggleMute: () => sound.toggleMute(),
      isMuted: () => sound.isMuted()
    };

    const ctx = {
      game,
      sound: wrappedSound,
      showToast,
      scorePop: (text, opts) => showScorePop(text, opts),
      showExitHint,
      clearExitHint,
      brawl: state.brawl ? { step: state.brawl.step, total: state.brawl.total } : null,
      onBrawlFinish: (rankedPlayers) => {
        if (!state.brawl) return;
        for (const p of rankedPlayers) {
          const prev = state.brawl.scores[p.id] || { id: p.id, name: p.name, emoji: p.emoji, total: 0 };
          prev.total += p.score;
          state.brawl.scores[p.id] = prev;
        }
        if (state.brawl.step < state.brawl.total) {
          state.brawl.step += 1;
          launchGame(state.brawl.queue[state.brawl.step - 1], true);
        } else {
          const finalScores = state.brawl.scores;
          state.brawl = null;
          const bp = document.getElementById('brawl-pill');
          if (bp) bp.remove();
          showBrawlSummary(finalScores);
        }
      },
      getBest: (fallback = null) => getBestScore(game.id, fallback),
      setBest: (val) => {
        setBestScore(game.id, val);
        if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
          if (state.sessionBest === null || isBetterScore(game.id, val, state.sessionBest)) {
            state.sessionBest = val;
            state.sessionSaved = false;
          }
        }
      },
      markSessionSaved: () => { state.sessionSaved = true; },
      exitToLobby
    };
    let mod = game.module;
    if (!mod && game.loadModule) {
      mountEl.innerHTML = '<div style="width:100%;height:100%;display:grid;place-items:center;font-family:var(--font-display);font-size:18px;font-weight:700;color:var(--ink-muted);">⏳ 載入遊戲中…</div>';
      mod = await game.loadModule();
      game.module = mod;
    }
    if (state.activeGameId !== gameId) return;
    mountEl.innerHTML = '';
    const cleanup = mod.mount(mountEl, ctx);
    state.destroyActiveGame = typeof cleanup === 'function' ? cleanup : null;
    const howtoBar = document.getElementById('stage-howto-bar');
    if (howtoBar) {
      const hasOwnTip = Boolean(mountEl.querySelector('[id$="-tip"]'));
      if (game.id !== 'future-career' && game.id !== 'brain-focus' && game.id !== 'cog-dissonance' && !hasOwnTip && game.description) {
        howtoBar.textContent = `💡 玩法：${game.description}`;
        howtoBar.classList.remove('hidden');
      } else {
        howtoBar.classList.add('hidden');
      }
    }
    if (window.location.hash !== `#${game.id}`) {
      history.pushState({ gameId: game.id }, '', `#${game.id}`);
    }
  } catch (err) {
    console.error('Failed to mount game module:', err);
    mountEl.innerHTML = '<p class="muted-text">遊戲載入失敗，請重新整理試試。</p>';
  }
}

// Prevent long-press right-click menu on desktop touchscreens while playing
document.getElementById('game-mount').addEventListener('contextmenu', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  e.preventDefault();
});

// Event Wiring
document.getElementById('btn-stage-top3').addEventListener('click', () => {
  const game = GAMES.find((g) => g.id === state.activeGameId);
  if (!game) return;
  sound.click();
  if (!state.sessionSaved && state.sessionBest !== null && qualifiesTop3(game.id, state.sessionBest)) {
    const score = state.sessionBest;
    state.sessionSaved = true;
    promptTop3Entry(game, score, { sound });
  } else {
    showLeaderboardModal(game, { sound });
  }
});
document.getElementById('btn-hero-play').addEventListener('click', () => {
  sound.click();
  launchGame(state.spotlightId);
});
document.getElementById('btn-hero-brawl').addEventListener('click', () => {
  sound.click();
  startPartyBrawl();
});
document.getElementById('hero-visual-btn').addEventListener('click', () => {
  sound.click();
  launchGame(state.spotlightId);
});
document.getElementById('btn-hero-party').addEventListener('click', () => {
  sound.click();
  state.category = 'party';
  state.onlyFavorites = false;
  renderLobby();
  document.getElementById('category-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.querySelectorAll('.spot-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    sound.click();
    state.spotlightId = tab.dataset.spotId;
    renderHero();
  });
});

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
