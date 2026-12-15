// Synthesized WebAudio sound: no audio files, everything is oscillators.
// The context is created lazily on the first user gesture; screenshot poses
// and muted play never touch it.

export const sound = {
  ctx: null,
  master: null,
  muted: false,
  ambientNodes: null,

  ensure() {
    if (this.ctx || typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
  },

  resume() {
    this.ensure();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  },

  tone(freq, { at = 0, dur = 0.22, type = 'sine', gain = 0.22, slideTo = null } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  click() {
    this.tone(660, { dur: 0.07, type: 'triangle', gain: 0.10 });
  },

  found(streak = 1) {
    // Rising arpeggio; longer streaks climb a little higher.
    const base = 523.25 * Math.pow(2, Math.min(streak - 1, 6) / 12);
    [1, 1.25, 1.5, 2].forEach((ratio, i) => {
      this.tone(base * ratio, { at: i * 0.07, dur: 0.34, type: 'triangle', gain: 0.20 });
    });
    this.tone(base * 3, { at: 0.21, dur: 0.4, gain: 0.07 });
  },

  wrong() {
    this.tone(150, { dur: 0.24, type: 'sine', gain: 0.26, slideTo: 82 });
    this.tone(98, { at: 0.02, dur: 0.26, type: 'triangle', gain: 0.16, slideTo: 64 });
  },

  hint() {
    this.tone(880, { dur: 0.5, gain: 0.10, slideTo: 1318 });
    this.tone(1760, { at: 0.12, dur: 0.42, gain: 0.05 });
  },

  penalty() {
    this.tone(220, { dur: 0.3, type: 'square', gain: 0.07, slideTo: 165 });
    this.tone(165, { at: 0.16, dur: 0.36, type: 'square', gain: 0.07, slideTo: 110 });
  },

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.tone(freq, { at: i * 0.13, dur: 0.5, type: 'triangle', gain: 0.20 });
      this.tone(freq / 2, { at: i * 0.13, dur: 0.5, gain: 0.08 });
    });
    this.tone(1318.5, { at: 0.8, dur: 0.9, type: 'triangle', gain: 0.16 });
  },

  startAmbient() {
    this.ensure();
    if (!this.ctx || this.ambientNodes) return;
    // A soft two-oscillator pad through a slow filter sweep.
    const gain = this.ctx.createGain();
    gain.gain.value = 0.0;
    gain.gain.linearRampToValueAtTime(0.035, this.ctx.currentTime + 2.5);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 190;
    lfo.connect(lfoGain).connect(filter.frequency);
    const oscs = [130.81, 196.0, 261.63].map((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
      return osc;
    });
    filter.connect(gain).connect(this.master);
    lfo.start();
    this.ambientNodes = { gain, oscs, lfo };
  },

  stopAmbient() {
    if (!this.ambientNodes || !this.ctx) return;
    const { gain, oscs, lfo } = this.ambientNodes;
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.6);
    const stopAt = this.ctx.currentTime + 0.7;
    oscs.forEach((osc) => osc.stop(stopAt));
    lfo.stop(stopAt);
    this.ambientNodes = null;
  },
};
