// WebAudio synth: card snaps, flips, trick wins, fanfare, tavern ambience. M mutes.
'use strict';
const AudioSys = {
  ctx: null, muted: false, master: null,
  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.ambience();
    } catch (e) { /* no audio */ }
  },
  tone(freq, dur, type = 'sine', vol = 0.3, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.2, freq = 1800, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t);
  },
  snap() { this.noise(0.07, 0.35, 2600); this.tone(320, 0.06, 'triangle', 0.12, 180); },
  flip() { this.noise(0.12, 0.18, 1200); },
  deal() { this.noise(0.09, 0.22, 2000); },
  win(combo = 1) {
    const base = 523 * Math.pow(1.059, Math.min(combo, 8));
    [0, 4, 7, 12].forEach((s, i) => this.tone(base * Math.pow(2, s / 12), 0.22, 'triangle', 0.25, null, i * 0.06));
  },
  lose() { this.tone(220, 0.3, 'sawtooth', 0.12, 130); this.noise(0.15, 0.1, 500); },
  power() { this.tone(880, 0.25, 'sine', 0.25, 1760); this.noise(0.2, 0.12, 3200); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.3, null, i * 0.13)); },
  dirge() { [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.45, 'sine', 0.25, null, i * 0.22)); },
  ambience() {
    // Soft tavern murmur: filtered noise swell + occasional mug clink.
    const loop = () => {
      if (!this.ctx) return;
      this.noise(2.4, 0.025, 420);
      if (Math.random() < 0.5) this.tone(2100 + Math.random() * 900, 0.08, 'sine', 0.03);
      setTimeout(loop, 2600 + Math.random() * 2000);
    };
    loop();
  },
};
