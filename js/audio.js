(function (global) {
  const AudioCtx = global.AudioContext || global.webkitAudioContext;
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function beep(freq, duration, volume, type) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  global.NuPogodiAudio = {
    unlock: ensure,
    setMuted(value) {
      muted = Boolean(value);
    },
    isMuted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      return muted;
    },
    click() {
      beep(880, 0.04, 0.04);
    },
    egg() {
      beep(1180, 0.028, 0.022, "triangle");
    },
    catchEgg() {
      beep(980, 0.05, 0.055);
      setTimeout(() => beep(1320, 0.05, 0.04), 45);
    },
    miss() {
      beep(220, 0.16, 0.07);
      setTimeout(() => beep(160, 0.18, 0.06), 90);
    },
    halfMiss() {
      beep(340, 0.1, 0.05);
    },
    gameOver() {
      beep(392, 0.12, 0.06);
      setTimeout(() => beep(330, 0.12, 0.06), 140);
      setTimeout(() => beep(262, 0.22, 0.07), 280);
    },
    bonus() {
      beep(660, 0.08, 0.05);
      setTimeout(() => beep(880, 0.1, 0.05), 90);
    },
    alarm() {
      beep(1480, 0.08, 0.06);
      setTimeout(() => beep(1180, 0.08, 0.05), 90);
    },
  };
})(window);
