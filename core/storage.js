// Yangame Unified LocalStorage Helper + Local Top-3 Leaderboards (No Cloud)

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

// Games where a LOWER numeric value is better (strokes, ms, moves)
const LOWER_BETTER_IDS = new Set([
  'mini-golf',
  'candy-billiards',
  'game-reaction',
  'game-memory'
]);

export function isLowerBetter(gameId) {
  return LOWER_BETTER_IDS.has(gameId);
}

function sortEntries(gameId, entries) {
  const lower = isLowerBetter(gameId);
  return [...entries].sort((a, b) => (lower ? a.score - b.score : b.score - a.score));
}

export function getLeaderboard(gameId) {
  const key = `yangame_top3_${gameId}`;
  const raw = loadJSON(key, null);
  if (Array.isArray(raw)) {
    return sortEntries(gameId, raw).slice(0, 3);
  }
  // Auto-migrate existing single best record as #1 so nothing is lost
  const legacyBest = getBestScore(gameId, null);
  if (typeof legacyBest === 'number' && Number.isFinite(legacyBest) && legacyBest > 0) {
    const migrated = [{ name: '歷史紀錄', score: legacyBest, at: Date.now() }];
    saveJSON(key, migrated);
    return migrated;
  }
  return [];
}

export function isBetterScore(gameId, newScore, refScore) {
  if (typeof newScore !== 'number' || !Number.isFinite(newScore)) return false;
  if (refScore === null || refScore === undefined) return true;
  return isLowerBetter(gameId) ? newScore < refScore : newScore > refScore;
}

export function qualifiesTop3(gameId, score) {
  if (typeof score !== 'number' || !Number.isFinite(score) || score <= 0) return false;
  const list = getLeaderboard(gameId);
  if (list.length < 3) return true;
  const worst = list[list.length - 1];
  return isBetterScore(gameId, score, worst.score);
}

export function predictRank(gameId, score) {
  const list = getLeaderboard(gameId);
  const lower = isLowerBetter(gameId);
  let rank = 1;
  for (const entry of list) {
    if (lower ? score >= entry.score : score <= entry.score) rank++;
  }
  return rank;
}

export function addLeaderboardEntry(gameId, score, name) {
  if (typeof score !== 'number' || !Number.isFinite(score) || score <= 0) {
    return getLeaderboard(gameId);
  }
  const cleanName = String(name || '').trim().slice(0, 12) || '無名小可愛';
  const list = getLeaderboard(gameId);
  list.push({ name: cleanName, score, at: Date.now() });
  const top3 = sortEntries(gameId, list).slice(0, 3);
  saveJSON(`yangame_top3_${gameId}`, top3);
  // Keep legacy single best in sync
  if (top3.length > 0) {
    setBestScore(gameId, top3[0].score);
  }
  return top3;
}

export function getLastPlayerName() {
  const v = loadJSON('yangame_last_name', '');
  return typeof v === 'string' ? v : '';
}

export function setLastPlayerName(name) {
  const clean = String(name || '').trim().slice(0, 12);
  if (clean) saveJSON('yangame_last_name', clean);
}
