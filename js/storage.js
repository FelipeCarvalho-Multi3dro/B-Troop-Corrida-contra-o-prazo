window.BTroop = window.BTroop || {};

BTroop.Storage = (function () {
  const KEY = 'btroop_runner_save_v1';

  function defaultState() {
    return {
      globalBest: 0,
      totalGames: 0,
      muted: false,
      lastCharacter: 'morgan',
      characters: {}
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        globalBest: Number(parsed.globalBest) || 0,
        totalGames: Number(parsed.totalGames) || 0,
        muted: Boolean(parsed.muted),
        lastCharacter: parsed.lastCharacter || 'morgan',
        characters: parsed.characters && typeof parsed.characters === 'object' ? parsed.characters : {}
      };
    } catch (e) {
      return defaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // ignora se localStorage estiver bloqueado
    }
  }

  function getCharStats(id) {
    const state = load();
    const entry = state.characters[id] || { best: 0, plays: 0 };
    return {
      best: Number(entry.best) || 0,
      plays: Number(entry.plays) || 0
    };
  }

  function recordRun(charId, score) {
    const state = load();
    const cleanScore = Math.max(0, Math.floor(score));
    const entry = state.characters[charId] || { best: 0, plays: 0 };

    const isNewPersonal = cleanScore > (entry.best || 0);
    const isNewGlobal = cleanScore > (state.globalBest || 0);

    entry.plays = (Number(entry.plays) || 0) + 1;
    if (isNewPersonal) entry.best = cleanScore;

    state.characters[charId] = entry;
    state.totalGames = (Number(state.totalGames) || 0) + 1;
    state.lastCharacter = charId;
    if (isNewGlobal) state.globalBest = cleanScore;

    save(state);

    return {
      isNewPersonal,
      isNewGlobal,
      personalBest: entry.best,
      globalBest: state.globalBest
    };
  }

  function getMostPlayedId() {
    const state = load();
    let bestId = null;
    let bestPlays = 0;
    for (const [id, info] of Object.entries(state.characters)) {
      const plays = Number(info && info.plays) || 0;
      if (plays > bestPlays) {
        bestPlays = plays;
        bestId = id;
      }
    }
    return bestId;
  }

  function setMuted(muted) {
    const state = load();
    state.muted = Boolean(muted);
    save(state);
  }

  function setLastCharacter(id) {
    const state = load();
    state.lastCharacter = id;
    save(state);
  }

  function clearRecords() {
    const state = load();
    const fresh = defaultState();
    fresh.muted = state.muted;
    fresh.lastCharacter = state.lastCharacter;
    save(fresh);
  }

  return {
    load,
    getCharStats,
    recordRun,
    getMostPlayedId,
    setMuted,
    setLastCharacter,
    clearRecords
  };
})();
