/* Apex GP - procedural art: cars, trackside sprites, mountains. Nothing is loaded from files. MIT License. */
(function () {
  'use strict';
  var GP = window.GP || (window.GP = {});

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  GP.rng = rng;

  function rrect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  function tri(g, x1, y1, x2, y2, x3, y3) {
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill();
  }
  function makeCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------------- Formula car (rear view), design space 480 x 270 ---------------- */
  function drawCar(g, t) {
    g.fillStyle = 'rgba(0,0,0,0.38)';
    g.beginPath(); g.ellipse(240, 247, 205, 15, 0, 0, Math.PI * 2); g.fill();

    /* front tyres behind the rears */
    g.fillStyle = '#0a0a0c';
    rrect(g, 12, 150, 52, 86, 16); g.fill();
    rrect(g, 416, 150, 52, 86, 16); g.fill();

    /* suspension arms */
    g.strokeStyle = '#1b1c20'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(158, 196); g.lineTo(118, 160); g.moveTo(322, 196); g.lineTo(362, 160); g.stroke();

    /* diffuser / floor */
    g.fillStyle = '#131418';
    g.beginPath(); g.moveTo(140, 208); g.lineTo(340, 208); g.lineTo(392, 246); g.lineTo(88, 246); g.closePath(); g.fill();
    g.strokeStyle = '#2b2d34'; g.lineWidth = 3;
    for (var x = 150; x <= 330; x += 36) { g.beginPath(); g.moveTo(x, 216); g.lineTo(x - 6, 242); g.stroke(); }

    /* engine cover and sidepods */
    g.fillStyle = t.color;
    g.beginPath(); g.moveTo(204, 84); g.lineTo(276, 84); g.lineTo(320, 196); g.lineTo(160, 196); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(160, 196); g.lineTo(148, 160); g.quadraticCurveTo(160, 138, 196, 132); g.lineTo(196, 196); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(320, 196); g.lineTo(332, 160); g.quadraticCurveTo(320, 138, 284, 132); g.lineTo(284, 196); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(231, 86, 18, 108);
    g.fillStyle = t.dark;
    g.beginPath(); g.moveTo(178, 196); g.lineTo(302, 196); g.lineTo(294, 208); g.lineTo(186, 208); g.closePath(); g.fill();

    /* rain light */
    g.fillStyle = 'rgba(255,59,48,0.35)'; rrect(g, 218, 194, 44, 18, 7); g.fill();
    g.fillStyle = '#ff3b30'; rrect(g, 228, 198, 24, 10, 3); g.fill();

    /* airbox, intake and helmet */
    g.fillStyle = '#111216'; rrect(g, 210, 60, 60, 48, 16); g.fill();
    g.fillStyle = '#050506'; rrect(g, 226, 64, 28, 14, 6); g.fill();
    g.fillStyle = t.accent; g.beginPath(); g.arc(240, 107, 17, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0d0e11'; g.fillRect(224, 105, 32, 7);

    /* rear tyres */
    g.fillStyle = '#0f1013';
    rrect(g, 36, 116, 112, 122, 30); g.fill();
    rrect(g, 332, 116, 112, 122, 30); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.07)'; rrect(g, 36, 116, 112, 16, 8); g.fill(); rrect(g, 332, 116, 112, 16, 8); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(86, 144, 7, 80); g.fillRect(387, 144, 7, 80);
    g.strokeStyle = t.accent; g.lineWidth = 5;
    g.beginPath(); g.arc(92, 178, 20, 0.4, Math.PI - 0.4); g.stroke();
    g.beginPath(); g.arc(388, 178, 20, 0.4, Math.PI - 0.4); g.stroke();

    /* rear wing */
    g.fillStyle = t.dark;
    rrect(g, 44, 34, 34, 120, 8); g.fill();
    rrect(g, 402, 34, 34, 120, 8); g.fill();
    g.fillStyle = t.color; rrect(g, 62, 36, 356, 46, 10); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(70, 72, 340, 10);
    g.fillStyle = t.accent; g.fillRect(70, 61, 340, 4);
    g.fillStyle = t.text; g.font = '900 32px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(t.number), 240, 49);
  }

  var carCache = {};
  GP.carSprite = function (team) {
    if (carCache[team.id]) return carCache[team.id];
    var c = makeCanvas(960, 540), g = c.getContext('2d');
    g.scale(2, 2); drawCar(g, team);
    carCache[team.id] = c;
    return c;
  };

  /* ---------------- Trackside sprites ---------------- */
  var BOARDS = ['APEX GP', 'VORTEX', 'TURBO+', 'GRIP', 'NITRO', 'RACE FUEL', 'OPEN WHEEL', 'PIT LAB'];
  var CROWD = ['#e63946', '#ffd23f', '#2a9df4', '#f1f1f1', '#ff7a1a', '#3ddc97', '#9b5de5'];

  var SPR = {
    tree: { w: 0.74, cw: 220, ch: 300, draw: function (g, th, v) {
      g.fillStyle = '#5a3d