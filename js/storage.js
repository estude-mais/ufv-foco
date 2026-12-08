(function (global) {
  'use strict';

  const KEY_SESSIONS = 'ufv_foco_sessions_v1';
  const KEY_SETTINGS = 'ufv_foco_settings_v1';

  const DEFAULT_SETTINGS = {
    cyclesBeforeLong: 4,
    longBreakMin: 15,
    soundEnabled: true,
    autoStartBreak: false,
    showTips: true
  };

  function getSettings() {
    try {
      const raw = localStorage.getItem(KEY_SETTINGS);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch (_) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(next) {
    try {
      localStorage.setItem(KEY_SETTINGS, JSON.stringify(next));
    } catch (_) {}
  }

  function getSessions() {
    try {
      const raw = localStorage.getItem(KEY_SESSIONS);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function addSession(entry) {
    const list = getSessions();
    list.unshift({
      id: Date.now().toString(36),
      dateISO: new Date().toISOString(),
      ...entry
    });
    try {
      localStorage.setItem(KEY_SESSIONS, JSON.stringify(list.slice(0, 300)));
    } catch (_) {}
  }

  function clearSessions() {
    try {
      localStorage.removeItem(KEY_SESSIONS);
    } catch (_) {}
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.storage = {
    getSettings,
    saveSettings,
    getSessions,
    addSession,
    clearSessions
  };
})(typeof window !== 'undefined' ? window : globalThis);
