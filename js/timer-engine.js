(function (global) {
  'use strict';

  const RHYTHMS = {
    classic: { id: 'classic', label: '25/5 · Clássico', focusMin: 25, breakMin: 5, free: false },
    reading: { id: 'reading', label: '40/10 · Leitura', focusMin: 40, breakMin: 10, free: false },
    deep: { id: 'deep', label: '50/10 · Longo', focusMin: 50, breakMin: 10, free: false },
    free: { id: 'free', label: 'Livre · Contínuo', focusMin: 0, breakMin: 5, free: true }
  };

  function createEngine(callbacks) {
    const state = {
      rhythmId: 'classic',
      phase: 'idle',
      running: false,
      remainingSec: 25 * 60,
      totalSec: 25 * 60,
      elapsedFreeSec: 0,
      cycle: 1,
      distractions: 0,
      endTimestamp: null,
      startTimestamp: null
    };

    let intervalId = null;

    function getRhythm() {
      return RHYTHMS[state.rhythmId] || RHYTHMS.classic;
    }

    function emit() {
      if (callbacks && typeof callbacks.onTick === 'function') {
        callbacks.onTick({ ...state, rhythm: getRhythm() });
      }
    }

    function stopTicker() {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    function setRhythm(rhythmId) {
      if (!RHYTHMS[rhythmId]) return;
      stopTicker();
      state.rhythmId = rhythmId;
      state.phase = 'idle';
      state.running = false;
      state.distractions = 0;
      const r = getRhythm();
      state.totalSec = r.focusMin * 60;
      state.remainingSec = state.totalSec;
      state.elapsedFreeSec = 0;
      emit();
    }

    function startFocus() {
      const r = getRhythm();
      if (state.phase === 'idle' || state.phase === 'completed') {
        state.phase = 'focus';
        state.distractions = 0;
        if (r.free) {
          state.elapsedFreeSec = 0;
          state.startTimestamp = Date.now();
        } else {
          state.totalSec = r.focusMin * 60;
          state.remainingSec = state.totalSec;
          state.endTimestamp = Date.now() + state.remainingSec * 1000;
        }
      } else if (state.phase === 'focus' && !state.running) {
        if (r.free) {
          state.startTimestamp = Date.now() - state.elapsedFreeSec * 1000;
        } else {
          state.endTimestamp = Date.now() + state.remainingSec * 1000;
        }
      }
      state.running = true;
      startTicker();
      emit();
    }

    function startBreak(longBreakMin, cyclesBeforeLong) {
      const r = getRhythm();
      const isLong = state.cycle >= cyclesBeforeLong;
      const mins = isLong ? longBreakMin : r.breakMin;
      state.phase = 'break';
      state.running = true;
      state.totalSec = mins * 60;
      state.remainingSec = state.totalSec;
      state.endTimestamp = Date.now() + state.remainingSec * 1000;
      startTicker();
      emit();
    }

    function pause() {
      if (!state.running) return;
      tick();
      state.running = false;
      stopTicker();
      emit();
    }

    function reset(cyclesBeforeLong) {
      stopTicker();
      const r = getRhythm();
      state.phase = 'idle';
      state.running = false;
      state.distractions = 0;
      state.elapsedFreeSec = 0;
      state.totalSec = r.focusMin * 60;
      state.remainingSec = state.totalSec;
      if (cyclesBeforeLong && state.cycle > cyclesBeforeLong) {
        state.cycle = 1;
      }
      emit();
    }

    function extendFiveMinutes() {
      if (state.phase !== 'focus' && state.phase !== 'break') return;
      const r = getRhythm();
      if (r.free) return;
      state.totalSec += 300;
      state.remainingSec += 300;
      if (state.running) {
        state.endTimestamp += 300 * 1000;
      }
      emit();
    }

    function logDistraction() {
      if (state.phase === 'focus') {
        state.distractions += 1;
        emit();
      }
    }

    function finishFreeSession(cyclesBeforeLong) {
      const r = getRhythm();
      if (!r.free || state.phase !== 'focus') return;
      stopTicker();
      state.running = false;
      const mins = Math.max(1, Math.round(state.elapsedFreeSec / 60));
      state.phase = 'completed';
      if (callbacks && typeof callbacks.onFocusComplete === 'function') {
        callbacks.onFocusComplete({
          minutes: mins,
          rhythmLabel: r.label,
          distractions: state.distractions,
          cycle: state.cycle
        });
      }
      if (state.cycle >= cyclesBeforeLong) {
        state.cycle = 1;
      } else {
        state.cycle += 1;
      }
      emit();
    }

    function skipBreak(cyclesBeforeLong) {
      if (state.phase !== 'break' && state.phase !== 'completed') return;
      stopTicker();
      if (state.phase === 'break') {
        if (state.cycle >= cyclesBeforeLong) {
          state.cycle = 1;
        } else {
          state.cycle += 1;
        }
      }
      const r = getRhythm();
      state.phase = 'idle';
      state.running = false;
      state.totalSec = r.focusMin * 60;
      state.remainingSec = state.totalSec;
      emit();
    }

    function tick() {
      if (!state.running) return;
      const r = getRhythm();

      if (r.free && state.phase === 'focus') {
        state.elapsedFreeSec = Math.max(0, Math.floor((Date.now() - state.startTimestamp) / 1000));
        emit();
        return;
      }

      const left = Math.max(0, Math.ceil((state.endTimestamp - Date.now()) / 1000));
      state.remainingSec = left;

      if (left <= 0) {
        stopTicker();
        state.running = false;

        if (state.phase === 'focus') {
          state.phase = 'completed';
          if (callbacks && typeof callbacks.onFocusComplete === 'function') {
            callbacks.onFocusComplete({
              minutes: Math.round(state.totalSec / 60),
              rhythmLabel: r.label,
              distractions: state.distractions,
              cycle: state.cycle
            });
          }
        } else if (state.phase === 'break') {
          if (callbacks && typeof callbacks.onBreakComplete === 'function') {
            callbacks.onBreakComplete();
          }
          state.phase = 'idle';
          state.totalSec = r.focusMin * 60;
          state.remainingSec = state.totalSec;
        }
      }

      emit();
    }

    function startTicker() {
      stopTicker();
      intervalId = setInterval(tick, 250);
    }

    return {
      state,
      getRhythm,
      setRhythm,
      startFocus,
      startBreak,
      pause,
      reset,
      extendFiveMinutes,
      logDistraction,
      finishFreeSession,
      skipBreak
    };
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.engine = { createEngine, RHYTHMS };
})(typeof window !== 'undefined' ? window : globalThis);
