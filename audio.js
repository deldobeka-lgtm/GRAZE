// Minimalist Web Audio API Synthesizer (OFF by default, zero external files)
window.GrazeAudio = (() => {
  let ctx = null;
  let enabled = false;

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

  function tone(freqStart, freqEnd, duration, type, gainPeak) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  return {
    isEnabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      if (enabled) {
        ensureContext();
        this.playClick();
      }
      return enabled;
    },
    playClick() {
      tone(680, 520, 0.032, 'triangle', 0.045);
    },
    playTab() {
      tone(520, 740, 0.042, 'sine', 0.04);
    },
    playGraze() {
      // Dry crisp tactile micro-tick
      tone(1480, 980, 0.026, 'square', 0.022);
    },
    playHit() {
      tone(180, 72, 0.09, 'triangle', 0.055);
    }
  };
})();
