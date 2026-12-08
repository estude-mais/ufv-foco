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

  function playNote(c, freq, startTime, duration, peakGain) {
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
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.025);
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
      const sequence = [
        { freq: 523.25, offset: 0.00, dur: 0.55, gain: 0.72 },
        { freq: 659.25, offset: 0.16, dur: 0.65, gain: 0.76 },
        { freq: 783.99, offset: 0.32, dur: 0.75, gain: 0.80 },
        { freq: 523.25, offset: 1.00, dur: 0.55, gain: 0.75 },
        { freq: 659.25, offset: 1.16, dur: 0.65, gain: 0.78 },
        { freq: 1046.50, offset: 1.32, dur: 0.90, gain: 0.85 }
      ];

      sequence.forEach((n) => {
        playNote(c, n.freq, now + n.offset, n.dur, n.gain);
      });
    } catch (_) {}
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.audio = { unlock, playChime };
})(typeof window !== 'undefined' ? window : globalThis);
