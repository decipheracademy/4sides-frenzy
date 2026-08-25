// src/core/AudioManager.js
// Synthesized Web Audio sound effects — zero external audio files.
// Covers spec section 39's minimum set: correct catch, wrong catch,
// miss, button press, level complete, game over, level unlock.

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.soundOn = true;
  }

  _ctx() {
    if (this.ctx) return this.ctx;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
    } catch (e) { this.ctx = null; }
    return this.ctx;
  }

  unlock() {
    const ctx = this._ctx();
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  setSound(on) { this.soundOn = on; }

  _tone({ freq = 440, duration = 0.15, type = "sine", gain = 0.14, sweepTo = null, delay = 0 }) {
    if (!this.soundOn) return;
    const ctx = this._ctx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, t0 + duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  click() { this._tone({ freq: 500, duration: 0.06, type: "square", gain: 0.08 }); }
  correctCatch() { this._tone({ freq: 700, duration: 0.1, type: "sine", sweepTo: 1000, gain: 0.13 }); }
  wrongCatch() { this._tone({ freq: 260, duration: 0.16, type: "sawtooth", sweepTo: 160, gain: 0.11 }); }
  miss() { this._tone({ freq: 220, duration: 0.12, type: "triangle", sweepTo: 150, gain: 0.08 }); }
  levelUnlock() { this._tone({ freq: 500, duration: 0.25, type: "triangle", sweepTo: 900, gain: 0.12 }); }
  levelComplete() {
    [523, 659, 784, 1046].forEach((f, i) => this._tone({ freq: f, duration: 0.2, type: "sine", gain: 0.13, delay: i * 0.1 }));
  }
  gameOver() {
    [400, 320, 240].forEach((f, i) => this._tone({ freq: f, duration: 0.3, type: "sawtooth", gain: 0.1, delay: i * 0.18 }));
  }
}
