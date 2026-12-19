'use strict';
/* Lantern Skies — WebAudio synthesis. No audio files: the engine hum, ring
   chimes, gust warning and harbour bell are all oscillators, so the game
   plays offline from its own files. */
var LS = window.LS = window.LS || {};

LS.audio = {
  ctx: null, engine: null, engineGain: null, muted: false,

  wake: function () {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.engine = this.ctx.createOscillator();
    this.engine.type = 'sawtooth';
    this.engine.frequency.value = 62;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engine.connect(filter); filter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);
    this.engine.start();
  },

  engineNote: function (throttle, flying) {
    if (!this.ctx || !this.engine) return;
    const t = this.ctx.currentTime;
    const target = (flying && !this.muted) ? 0.028 + throttle * 0.03 : 0;
    this.engineGain.gain.setTargetAtTime(target, t, 0.12);
    this.engine.frequency.setTargetAtTime(54 + throttle * 58, t, 0.12);
  },

  tone: function (freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  },

  ring: function (combo) {
    const base = 660 + Math.min(combo, 8) * 55;
    this.tone(base, 0.22, 'sine', 0.14);
    this.tone(base * 1.5, 0.3, 'sine', 0.09);
  },
  cleanRing: function (combo) {
    this.ring(combo);
    this.tone(1320 + combo * 40, 0.42, 'triangle', 0.12);
  },
  miss: function () { this.tone(220, 0.28, 'triangle', 0.1, 165); },
  pickup: function () {
    this.tone(523, 0.14, 'square', 0.05);
    this.tone(784, 0.2, 'square', 0.05);
  },
  gustWarn: function () {
    this.tone(880, 0.16, 'square', 0.06);
    setTimeout(() => this.tone(880, 0.16, 'square', 0.06), 190);
  },
  thud: function () { this.tone(96, 0.34, 'sine', 0.22, 48); },
  splash: function () { this.tone(340, 0.7, 'sine', 0.14, 70); },
  bell: function () {
    this.tone(1046, 0.9, 'sine', 0.12);
    this.tone(1568, 0.7, 'sine', 0.07);
    setTimeout(() => this.tone(1046, 1.1, 'sine', 0.1), 260);
  },
  click: function () { this.tone(740, 0.07, 'triangle', 0.07); },
  unlock: function () {
    [523, 659, 784, 1046].forEach((f, i) =>
      setTimeout(() => this.tone(f, 0.32, 'triangle', 0.1), i * 110));
  }
};
