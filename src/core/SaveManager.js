// src/core/SaveManager.js
// localStorage persistence, versioned key per spec section 33
// ("4sidesFrenzy_v1"). Falls back to in-memory storage so the game never
// gets stuck if localStorage is unavailable (spec section 49).

const SAVE_KEY = "4sidesFrenzy_v1";

function storageAvailable() {
  try {
    const t = "__4sf_test__";
    window.localStorage.setItem(t, "1");
    window.localStorage.removeItem(t);
    return true;
  } catch (e) {
    return false;
  }
}

function defaultData() {
  return {
    unlockedLevels: [1],
    completedLevels: [],
    bestScores: {},     // levelId -> best score
    bestAccuracy: {},   // levelId -> best accuracy (number, 0-100)
    soundEnabled: true,
    musicEnabled: true,
    lastSelectedLevel: 1,
  };
}

export class SaveManager {
  constructor() {
    this.available = storageAvailable();
    this._memory = null;
    this.data = this._loadRaw() || defaultData();
    // Guard against corrupted/partial saved data (spec section 49).
    this.data = { ...defaultData(), ...this.data };
  }

  _loadRaw() {
    let raw = null;
    if (this.available) {
      try { raw = window.localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
    }
    if (!raw) raw = this._memory;
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return typeof parsed === "object" && parsed !== null ? parsed : null;
    } catch (e) {
      console.warn("[SaveManager] corrupt save data, resetting", e);
      return null;
    }
  }

  persist() {
    const payload = JSON.stringify(this.data);
    if (this.available) {
      try { window.localStorage.setItem(SAVE_KEY, payload); return; } catch (e) { this.available = false; }
    }
    this._memory = payload;
  }

  isUnlocked(levelId) { return this.data.unlockedLevels.includes(levelId); }
  isCompleted(levelId) { return this.data.completedLevels.includes(levelId); }

  unlock(levelId) {
    if (!this.isUnlocked(levelId)) {
      this.data.unlockedLevels.push(levelId);
      this.persist();
    }
  }

  completeLevel(levelId, score, accuracy) {
    if (!this.isCompleted(levelId)) this.data.completedLevels.push(levelId);
    const prevScore = this.data.bestScores[levelId] || 0;
    if (score > prevScore) this.data.bestScores[levelId] = score;
    const prevAcc = this.data.bestAccuracy[levelId] || 0;
    if (accuracy > prevAcc) this.data.bestAccuracy[levelId] = accuracy;
    this.data.lastSelectedLevel = levelId;
    this.persist();
  }

  getBestScore(levelId) { return this.data.bestScores[levelId] || 0; }
  getBestAccuracy(levelId) { return this.data.bestAccuracy[levelId] || 0; }

  setSound(on) { this.data.soundEnabled = on; this.persist(); }
  setMusic(on) { this.data.musicEnabled = on; this.persist(); }
  soundEnabled() { return this.data.soundEnabled !== false; }
  musicEnabled() { return this.data.musicEnabled !== false; }

  resetAll() {
    this.data = defaultData();
    this.persist();
  }
}
