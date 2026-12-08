(function (global) {
  'use strict';

  const PRESETS = {
    '25-5': { focusMin: 25, shortBreakMin: 5, longBreakMin: 15 },
    '40-10': { focusMin: 40, shortBreakMin: 10, longBreakMin: 20 },
    '50-10': { focusMin: 50, shortBreakMin: 10, longBreakMin: 20 },
    free: { focusMin: 0, shortBreakMin: 5, longBreakMin: 15 }
  };

  function createEngine(storage) {
    let prefs = storage.loadPrefs();
    let stats = storage.loadStats();

    const saved = storage.loadTimerState();
    let state = saved || {
      status: 'IDLE',
      preset: prefs.preset || '25-5',
      cycle: 1,
      goal: '',
      totalDurationMs: (prefs.focusMin || 25) * 60000,
      remainingMs: (prefs.focusMin || 25) * 60000,
      targetEndMs: null,
      startedAtMs: null,
      accumulatedFlowMs: 0,
      breakType: 'short',
      blockCreditedSec: 0
    };

    let tickInterval = null;
    let endTimeout = null;
    let lastRenderedSec = null;
    const listeners = new Set();

    function emit(eventName) {
      listeners.forEach((fn) => fn(getSnapshot(), eventName));
    }

    function persist() {
      storage.saveTimerState(state);
      storage.saveStats(stats);
    }

    function creditProtectedSeconds(totalSecNow) {
      const safeSec = Math.max(0, Math.floor(totalSecNow));
      const delta = safeSec - (state.blockCreditedSec || 0);
      if (delta > 0) {
        stats.protectedSeconds += delta;
        const today = storage.todayKey();
        stats.dailyProtected[today] = (stats.dailyProtected[today] || 0) + delta;
        state.blockCreditedSec = safeSec;
      }
    }

    function clearTimers() {
      if (tickInterval) {
        clearInterval(tickInterval);
        tickInterval = null;
      }
      if (endTimeout) {
        clearTimeout(endTimeout);
        endTimeout = null;
      }
    }

    function scheduleEndTimeout(ms) {
      if (endTimeout) clearTimeout(endTimeout);
      if (ms > 0) {
        endTimeout = setTimeout(() => sync(true), ms + 40);
      }
    }

    function startPolling() {
      clearTimers();
      if (state.status === 'RUNNING_FOCUS' || state.status === 'RUNNING_BREAK') {
        scheduleEndTimeout(Math.max(0, state.targetEndMs - Date.now()));
      }
      if (
        state.status === 'RUNNING_FOCUS' ||
        state.status === 'RUNNING_BREAK' ||
        state.status === 'RUNNING_FLOW'
      ) {
        tickInterval = setInterval(() => sync(false), 250);
      }
    }

    function getDisplayMs() {
      const now = Date.now();
      if (state.status === 'RUNNING_FOCUS' || state.status === 'RUNNING_BREAK') {
        return Math.max(0, state.targetEndMs - now);
      }
      if (state.status === 'RUNNING_FLOW') {
        return state.accumulatedFlowMs + Math.max(0, now - state.startedAtMs);
      }
      if (state.status === 'PAUSED_FLOW') {
        return state.accumulatedFlowMs;
      }
      return Math.max(0, state.remainingMs);
    }

    function sync(forceEmit) {
      const now = Date.now();
      if (state.status === 'RUNNING_FOCUS') {
        const rem = Math.max(0, state.targetEndMs - now);
        const elapsedSec = (state.totalDurationMs - rem) / 1000;
        creditProtectedSeconds(elapsedSec);
        state.remainingMs = rem;
        if (rem <= 0) {
          clearTimers();
          state.status = 'COMPLETED_FOCUS';
          state.targetEndMs = null;
          stats.sessionsCompleted += 1;
          persist();
          emit('completedFocus');
          return;
        }
      } else if (state.status === 'RUNNING_FLOW') {
        const elapsed = state.accumulatedFlowMs + Math.max(0, now - state.startedAtMs);
        creditProtectedSeconds(elapsed / 1000);
      } else if (state.status === 'RUNNING_BREAK') {
        const rem = Math.max(0, state.targetEndMs - now);
        state.remainingMs = rem;
        if (rem <= 0) {
          clearTimers();
          state.status = 'COMPLETED_BREAK';
          state.targetEndMs = null;
          stats.breaksCompleted += 1;
          persist();
          emit('completedBreak');
          return;
        }
      }

      const sec = Math.ceil(getDisplayMs() / 1000);
      if (forceEmit || sec !== lastRenderedSec) {
        lastRenderedSec = sec;
        emit('tick');
      }
    }

    function getFocusMsForPreset(presetId) {
      if (presetId === 'custom') return Math.max(5, prefs.focusMin) * 60000;
      const p = PRESETS[presetId] || PRESETS['25-5'];
      return p.focusMin * 60000;
    }

    function getBreakMs(type) {
      const p = PRESETS[state.preset];
      if (state.preset === 'free' && state.accumulatedFlowMs > 0) {
        const flowMin = Math.round(state.accumulatedFlowMs / 60000 / 5);
        return Math.max(3, Math.min(20, flowMin)) * 60000;
      }
      if (p && state.preset !== 'custom') {
        return (type === 'long' ? p.longBreakMin : p.shortBreakMin) * 60000;
      }
      return (type === 'long' ? prefs.longBreakMin : prefs.shortBreakMin) * 60000;
    }

    function setPreset(presetId) {
      if (state.status !== 'IDLE') return false;
      state.preset = presetId;
      prefs.preset = presetId;
      storage.savePrefs(prefs);
      if (presetId === 'free') {
        state.totalDurationMs = 0;
        state.remainingMs = 0;
        state.accumulatedFlowMs = 0;
      } else {
        const ms = getFocusMsForPreset(presetId);
        state.totalDurationMs = ms;
        state.remainingMs = ms;
      }
      persist();
      emit('preset');
      return true;
    }

    function setGoal(text) {
      state.goal = String(text || '').trim();
      persist();
    }

    function startFocus() {
      const now = Date.now();
      if (state.status === 'IDLE' || state.status === 'COMPLETED_BREAK') {
        if (state.status === 'COMPLETED_BREAK') {
          state.cycle = state.cycle >= prefs.cyclesPerRound ? 1 : state.cycle + 1;
        }
        stats.sessionsStarted += 1;
        state.blockCreditedSec = 0;
        if (state.preset === 'free') {
          state.status = 'RUNNING_FLOW';
          state.startedAtMs = now;
          state.accumulatedFlowMs = 0;
          state.totalDurationMs = 0;
        } else {
          const ms = getFocusMsForPreset(state.preset);
          state.status = 'RUNNING_FOCUS';
          state.totalDurationMs = ms;
          state.remainingMs = ms;
          state.targetEndMs = now + ms;
        }
        persist();
        startPolling();
        emit('startFocus');
        return;
      }
      resume();
    }

    function pause() {
      const now = Date.now();
      if (state.status === 'RUNNING_FOCUS') {
        state.remainingMs = Math.max(0, state.targetEndMs - now);
        state.targetEndMs = null;
        state.status = 'PAUSED_FOCUS';
        clearTimers();
        persist();
        emit('pause');
      } else if (state.status === 'RUNNING_FLOW') {
        state.accumulatedFlowMs += Math.max(0, now - state.startedAtMs);
        state.startedAtMs = null;
        state.status = 'PAUSED_FLOW';
        clearTimers();
        persist();
        emit('pause');
      } else if (state.status === 'RUNNING_BREAK') {
        state.remainingMs = Math.max(0, state.targetEndMs - now);
        state.targetEndMs = null;
        state.status = 'PAUSED_BREAK';
        clearTimers();
        persist();
        emit('pause');
      }
    }

    function resume() {
      const now = Date.now();
      if (state.status === 'PAUSED_FOCUS') {
        stats.resumptionsAfterPause += 1;
        state.targetEndMs = now + state.remainingMs;
        state.status = 'RUNNING_FOCUS';
        persist();
        startPolling();
        emit('resume');
      } else if (state.status === 'PAUSED_FLOW') {
        stats.resumptionsAfterPause += 1;
        state.startedAtMs = now;
        state.status = 'RUNNING_FLOW';
        persist();
        startPolling();
        emit('resume');
      } else if (state.status === 'PAUSED_BREAK') {
        state.targetEndMs = now + state.remainingMs;
        state.status = 'RUNNING_BREAK';
        persist();
        startPolling();
        emit('resume');
      }
    }

    function startBreak() {
      const now = Date.now();
      if (state.status === 'RUNNING_FLOW' || state.status === 'PAUSED_FLOW') {
        if (state.status === 'RUNNING_FLOW') {
          state.accumulatedFlowMs += Math.max(0, now - state.startedAtMs);
        }
        creditProtectedSeconds(state.accumulatedFlowMs / 1000);
        stats.sessionsCompleted += 1;
      }
      const isLong = state.cycle >= prefs.cyclesPerRound;
      state.breakType = isLong ? 'long' : 'short';
      const ms = getBreakMs(state.breakType);
      state.totalDurationMs = ms;
      state.remainingMs = ms;
      state.targetEndMs = now + ms;
      state.startedAtMs = null;
      state.status = 'RUNNING_BREAK';
      persist();
      startPolling();
      emit('startBreak');
    }

    function resetStage() {
      clearTimers();
      state.targetEndMs = null;
      state.startedAtMs = null;
      state.accumulatedFlowMs = 0;
      state.blockCreditedSec = 0;
      state.status = 'IDLE';
      const ms = state.preset === 'free' ? 0 : getFocusMsForPreset(state.preset);
      state.totalDurationMs = ms;
      state.remainingMs = ms;
      persist();
      emit('reset');
    }

    function skipStage() {
      clearTimers();
      if (
        state.status === 'RUNNING_FOCUS' ||
        state.status === 'PAUSED_FOCUS' ||
        state.status === 'RUNNING_FLOW' ||
        state.status === 'PAUSED_FLOW'
      ) {
        startBreak();
        return;
      }
      if (
        state.status === 'COMPLETED_FOCUS' ||
        state.status === 'RUNNING_BREAK' ||
        state.status === 'PAUSED_BREAK' ||
        state.status === 'COMPLETED_BREAK'
      ) {
        state.cycle = state.cycle >= prefs.cyclesPerRound ? 1 : state.cycle + 1;
      }
      state.status = 'IDLE';
      state.targetEndMs = null;
      state.startedAtMs = null;
      state.accumulatedFlowMs = 0;
      state.blockCreditedSec = 0;
      const ms = state.preset === 'free' ? 0 : getFocusMsForPreset(state.preset);
      state.totalDurationMs = ms;
      state.remainingMs = ms;
      persist();
      emit('skip');
    }

    function extendMinutes(minutes) {
      const addMs = minutes * 60000;
      const now = Date.now();
      if (state.status === 'COMPLETED_FOCUS') {
        state.status = 'RUNNING_FOCUS';
        state.totalDurationMs += addMs;
        state.remainingMs = addMs;
        state.targetEndMs = now + addMs;
        persist();
        startPolling();
        emit('extend');
      } else if (state.status === 'COMPLETED_BREAK') {
        state.status = 'RUNNING_BREAK';
        state.totalDurationMs += addMs;
        state.remainingMs = addMs;
        state.targetEndMs = now + addMs;
        persist();
        startPolling();
        emit('extend');
      } else if (state.status === 'RUNNING_BREAK') {
        state.targetEndMs += addMs;
        state.totalDurationMs += addMs;
        persist();
        startPolling();
        emit('extend');
      } else if (state.status === 'PAUSED_BREAK') {
        state.remainingMs += addMs;
        state.totalDurationMs += addMs;
        persist();
        emit('extend');
      }
    }

    function logDistraction(thoughtText) {
      stats.distractionsLogged += 1;
      const trimmed = String(thoughtText || '').trim();
      if (trimmed) {
        stats.parkedThoughts.unshift({
          id: Date.now().toString(36),
          text: trimmed,
          createdAt: new Date().toISOString(),
          resolved: false
        });
        stats.parkedThoughts = stats.parkedThoughts.slice(0, 30);
      }
      persist();
      emit('distraction');
    }

    function resolveBreakThoughts() {
      stats.parkedThoughts.forEach((item) => {
        item.resolved = true;
      });
      persist();
      emit('thoughtsResolved');
    }

    function addFatigueLog(when, level) {
      stats.fatigueLogs.unshift({
        ts: new Date().toISOString(),
        when,
        level: Number(level)
      });
      stats.fatigueLogs = stats.fatigueLogs.slice(0, 24);
      persist();
      emit('fatigue');
    }

    function reloadPrefs(newPrefs) {
      prefs = newPrefs;
      storage.savePrefs(prefs);
      if (state.status === 'IDLE') {
        state.preset = prefs.preset;
        const ms = state.preset === 'free' ? 0 : getFocusMsForPreset(state.preset);
        state.totalDurationMs = ms;
        state.remainingMs = ms;
        persist();
      }
      emit('prefs');
    }

    function reloadStats() {
      stats = storage.loadStats();
      emit('stats');
    }

    function getSnapshot() {
      const displayMs = getDisplayMs();
      return {
        ...state,
        displayMs,
        cyclesPerRound: prefs.cyclesPerRound,
        prefs: { ...prefs },
        stats: { ...stats }
      };
    }

    if (
      state.status === 'RUNNING_FOCUS' ||
      state.status === 'RUNNING_BREAK' ||
      state.status === 'RUNNING_FLOW'
    ) {
      sync(true);
      startPolling();
    }

    return {
      subscribe: (fn) => listeners.add(fn),
      getSnapshot,
      setPreset,
      setGoal,
      startFocus,
      pause,
      resume,
      startBreak,
      resetStage,
      skipStage,
      extendMinutes,
      logDistraction,
      resolveBreakThoughts,
      addFatigueLog,
      reloadPrefs,
      reloadStats,
      sync: () => sync(true)
    };
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.PRESETS = PRESETS;
  global.UFVFoco.createEngine = createEngine;
})(typeof window !== 'undefined' ? window : globalThis);
