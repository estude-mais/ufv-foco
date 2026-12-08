(function (global) {
  'use strict';

  const KEYS = {
    state: 'ufvFoco.state.v2',
    prefs: 'ufvFoco.prefs.v2',
    stats: 'ufvFoco.stats.v2'
  };

  function defaultPrefs() {
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    return {
      preset: '25-5',
      focusMin: 25,
      shortBreakMin: 5,
      longBreakMin: 15,
      cyclesPerRound: 4,
      dailyGoalMin: 0,
      soundEnabled: true,
      notificationsEnabled: false,
      theme: prefersDark ? 'dark' : 'light',
      reducedMotion: prefersReduced,
      shortcutsEnabled: true,
      hideBreakTips: false,
      showPreFocusHint: true,
      showRankingTab: false,
      ifThenPlan: ''
    };
  }

  function defaultStats() {
    return {
      protectedSeconds: 0,
      sessionsStarted: 0,
      sessionsCompleted: 0,
      resumptionsAfterPause: 0,
      breaksCompleted: 0,
      distractionsLogged: 0,
      dailyProtected: {},
      fatigueLogs: [],
      parkedThoughts: []
    };
  }

  function readJson(key, fallbackFactory) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallbackFactory();
      const parsed = JSON.parse(raw);
      return Object.assign(fallbackFactory(), parsed);
    } catch (_) {
      return fallbackFactory();
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.storage = {
    KEYS,
    defaultPrefs,
    defaultStats,
    todayKey,
    loadPrefs: () => readJson(KEYS.prefs, defaultPrefs),
    savePrefs: (prefs) => writeJson(KEYS.prefs, prefs),
    loadStats: () => readJson(KEYS.stats, defaultStats),
    saveStats: (stats) => writeJson(KEYS.stats, stats),
    loadTimerState: () => {
      try {
        const raw = localStorage.getItem(KEYS.state);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    },
    saveTimerState: (st) => writeJson(KEYS.state, st),
    clearAll: () => {
      try {
        localStorage.removeItem(KEYS.state);
        localStorage.removeItem(KEYS.stats);
      } catch (_) {}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
