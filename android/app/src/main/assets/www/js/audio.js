/* Apex GP - synthesized engine sound and beeps (WebAudio, no audio files). MIT License. */
(function () {
  'use strict';
  var GP = window.GP || (window.GP = {});
  var A = GP.audio = { ctx: null, master: null, eng: null, enabled: true, started: false };

  A.init = function () {
    if (A.started) return;
    A.started = true;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      A.ctx = new C();
      A.master = A.ctx.createGain();
      A.master.gain.value = 0;
      A.master.connect(A.ctx.destination);
      var o1 = A.ctx.createOscillator(); o1.type = 'sawtooth';
      var o2 = A.ctx.createOscillator(); o2.type = 'square';
      var f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 1.5;
      var g = A.ctx.createGain(); g.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(A.master);
      o1.frequency.value = 70; o2.frequency.value = 35;
      o1.start(); o2.start();
      A.eng = { o1: o1, o2: o2, f: f, g: g };
    } catch (e) { A.ctx = null; A.eng = null; }
  };

  A.resume = function () {
    if (A.ctx && A.ctx.state === 'suspended') { try { A.ctx.resume(); } catch (e) {} }
  };

  A.setEnabled = function (on) { A.enabled = !!on; if (!on) A.silence(); };

  /* rpm 0..1, load 0..1, on = engine should be heard */
  A.engine = function (rpm, load, on) {
    if (!A.ctx || !A.eng) return;
    var t = A.ctx.currentTime, e = A.eng;
    var base = 58 + rpm * 190;
    e.o1.frequency.setTargetAtTime(base, t, 0.03);
    e.o2.frequency.setTargetAtTime(base * 0.5, t, 0.03);
    e.f.frequency.setTargetAtTime(380 + rpm * 1500 * (0.5 + load * 0.5), t, 0.05);
    e.g.gain.setTargetAtTime(on && A.enabled ? 0.05 + load * 0.05 : 0, t, 0.06);
    A.master.gain.setTargetAtTime(on && A.enabled ? 0.5 : 0, t, 0.08);
  };

  A.silence = function () { if (A.ctx && A.master) A.master.gain.setTargetAtTime(0, A.ctx.currentTime, 0.05); };

  A.beep = function (freq, dur, vol) {
    if (!A.ctx || !A.enabled) return;
    try {
      var t = A.ctx.currentTime, o = A.ctx.createOscillator(), g = A.ctx.createGain();
      o.type = 'square'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.15));
      o.connect(g); g.connect(A.ctx.destination);
      o.start(t); o.stop(t + (dur || 0.15) + 0.03);
    } catch (e) {}
  };
})();
