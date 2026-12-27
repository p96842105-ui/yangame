// Yangame Unified LocalStorage Helper

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function getBestScore(gameId, fallback = null) {
  return loadJSON(`yangame_best_${gameId}`, fallback);
}

export function setBestScore(gameId, value) {
  saveJSON(`yangame_best_${gameId}`, value);
}
