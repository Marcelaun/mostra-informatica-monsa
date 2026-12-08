window.Parkour = window.Parkour || {};

window.Parkour.Audio = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, endFreq, duration, type = 'sine', gainVal = 0.12) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;

    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playNoise(duration, filterFreq, gainVal = 0.08) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;

    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.2;

    const gain = c.createGain();
    const now = c.currentTime;
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start(now);
  }

  return {
    init: ensureCtx,
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    step: () => playNoise(0.045, 500 + Math.random() * 250, 0.055),
    jump: () => playTone(190, 420, 0.14, 'triangle', 0.1),
    doubleJump: () => playTone(320, 680, 0.15, 'sine', 0.1),
    wallJump: () => {
      playTone(260, 580, 0.16, 'triangle', 0.12);
      playNoise(0.07, 1200, 0.06);
    },
    dash: () => {
      playNoise(0.18, 1600, 0.14);
      playTone(460, 140, 0.18, 'sawtooth', 0.07);
    },
    slide: () => playNoise(0.22, 750, 0.09),
    grab: () => {
      playNoise(0.08, 420, 0.12);
      playTone(150, 210, 0.09, 'triangle', 0.1);
    },
    vault: () => playTone(240, 500, 0.12, 'sine', 0.1),
    boost: () => playTone(220, 960, 0.28, 'sawtooth', 0.11),
    checkpoint: () => {
      playTone(523.25, 523.25, 0.1, 'sine', 0.11);
      setTimeout(() => playTone(659.25, 659.25, 0.12, 'sine', 0.11), 70);
      setTimeout(() => playTone(783.99, 783.99, 0.18, 'sine', 0.12), 140);
    },
    fall: () => playTone(260, 75, 0.3, 'sawtooth', 0.11),
    win: () => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => playTone(n, n, 0.22, 'triangle', 0.13), idx * 95);
      });
    },
  };
})();

