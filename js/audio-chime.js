(function (global) {
  'use strict';

  let ctx = null;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    return ctx;
  }

  function unlock() {
    try {
      const c = ensureContext();
      if (c && c.state === 'suspended') {
        c.resume().catch(() => {});
      }
    } catch (_) {}
  }

  function playTone(c, freq, startTime, duration, peakGain) {
    const oscMain = c.createOscillator();
    const oscHarm = c.createOscillator();
    const gain = c.createGain();
    const harmGain = c.createGain();

    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, startTime);

    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(freq * 2, startTime);
    harmGain.gain.setValueAtTime(0.35, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscMain.connect(gain);
    oscHarm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(c.destination);

    oscMain.start(startTime);
    oscHarm.start(startTime);
    oscMain.stop(startTime + duration + 0.04);
    oscHarm.stop(startTime + duration + 0.04);
  }

  function playChime() {
    try {
      const c = ensureContext();
      if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});

      const now = c.currentTime;
      const notes = [
        { freq: 523.25, offset: 0.00, dur: 0.50, gain: 0.72 },
        { freq: 659.25, offset: 0.18, dur: 0.50, gain: 0.72 },
        { freq: 783.99, offset: 0.36, dur: 0.75, gain: 0.78 },
        { freq: 523.25, offset: 1.05, dur: 0.50, gain: 0.75 },
        { freq: 659.25, offset: 1.23, dur: 0.50, gain: 0.75 },
        { freq: 1046.50, offset: 1.41, dur: 0.95, gain: 0.82 }
      ];

      notes.forEach((n) => {
        playTone(c, n.freq, now + n.offset, n.dur, n.gain);
      });
    } catch (_) {}
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.audio = { unlock, playChime };
})(typeof window !== 'undefined' ? window : globalThis);
