window.BTroop = window.BTroop || {};

BTroop.Audio = (function () {
  let ctx = null;
  let muted = BTroop.Storage ? BTroop.Storage.load().muted : false;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, endFreq, duration, type = 'square', volume = 0.09, delay = 0) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    if (BTroop.Storage) BTroop.Storage.setMuted(muted);
    if (!muted) click();
    return muted;
  }

  function click() {
    tone(520, 680, 0.06, 'square', 0.06);
  }

  function jump() {
    tone(220, 560, 0.14, 'square', 0.075);
  }

  function duck() {
    tone(220, 130, 0.08, 'triangle', 0.07);
  }

  function destroy() {
    tone(180, 65, 0.12, 'sawtooth', 0.09);
    tone(320, 110, 0.08, 'square', 0.05, 0.02);
  }

  function shieldSave() {
    tone(420, 840, 0.16, 'triangle', 0.1);
    tone(640, 960, 0.18, 'square', 0.07, 0.08);
  }

  function phaseUp() {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, i) => tone(n, n, 0.1, 'square', 0.065, i * 0.07));
  }

  function eventAlert() {
    tone(660, 740, 0.09, 'triangle', 0.08);
    tone(880, 660, 0.12, 'triangle', 0.07, 0.1);
  }

  function guitarRiff() {
    const notes = [196, 233, 262, 294, 392, 294];
    notes.forEach((n, i) => tone(n, n * 0.98, 0.09, 'sawtooth', 0.075, i * 0.075));
  }

  function ability(charId) {
    if (charId === 'lucao') {
      guitarRiff();
      return;
    }
    if (charId === 'bruninha') {
      tone(523, 1046, 0.2, 'square', 0.08);
      tone(659, 1318, 0.25, 'triangle', 0.08, 0.08);
      return;
    }
    if (charId === 'felipe') {
      tone(392, 220, 0.3, 'triangle', 0.08);
      return;
    }
    if (charId === 'lins') {
      tone(150, 90, 0.22, 'sawtooth', 0.11);
      tone(220, 120, 0.2, 'square', 0.08, 0.06);
      return;
    }
    tone(360, 720, 0.18, 'square', 0.08);
    tone(540, 900, 0.15, 'triangle', 0.06, 0.07);
  }

  function gameOver() {
    const notes = [330, 294, 247, 175];
    notes.forEach((n, i) => tone(n, n * 0.85, 0.18, 'sawtooth', 0.08, i * 0.12));
  }

  function newRecord() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => tone(n, n, 0.12, 'square', 0.075, i * 0.08));
  }

  return {
    isMuted,
    toggleMute,
    click,
    jump,
    duck,
    destroy,
    shieldSave,
    phaseUp,
    eventAlert,
    guitarRiff,
    ability,
    gameOver,
    newRecord
  };
})();
