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
      g.fillStyle = '#5a3d24'; g.fillRect(98, 196, 24, 100);
      g.fillStyle = v ? '#256a37' : '#2b7536';
      g.beginPath(); g.arc(66, 176, 52, 0, 6.3); g.arc(154, 174, 54, 0, 6.3); g.fill();
      g.fillStyle = v ? '#2c7a3f' : '#34883f'; g.beginPath(); g.arc(110, 150, 74, 0, 6.3); g.fill();
      g.fillStyle = v ? '#3a8f4c' : '#43994f'; g.beginPath(); g.arc(108, 96, 58, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.arc(90, 86, 26, 0, 6.3); g.fill();
    } },
    pine: { w: 0.78, cw: 200, ch: 340, draw: function (g, th, v) {
      g.fillStyle = '#4a3423'; g.fillRect(92, 286, 16, 54);
      g.fillStyle = v ? '#1f4a3c' : '#1f5a35'; tri(g, 100, 8, 170, 128, 30, 128);
      g.fillStyle = v ? '#2a5f4c' : '#27703f'; tri(g, 100, 84, 180, 212, 20, 212);
      g.fillStyle = v ? '#1f4a3c' : '#1f5a35'; tri(g, 100, 164, 190, 296, 10, 296);
      if (v) { g.fillStyle = '#f4f8fb'; tri(g, 100, 8, 130, 62, 70, 62); tri(g, 100, 84, 128, 132, 72, 132); tri(g, 100, 164, 128, 208, 72, 208); }
    } },
    cactus: { w: 0.34, cw: 180, ch: 260, draw: function (g) {
      g.fillStyle = '#3d8f5c';
      rrect(g, 68, 56, 44, 200, 20); g.fill();
      rrect(g, 28, 120, 26, 70, 13); g.fill(); rrect(g, 28, 120, 60, 24, 12); g.fill();
      rrect(g, 126, 96, 26, 70, 13); g.fill(); rrect(g, 92, 96, 60, 24, 12); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(86, 70, 6, 170);
    } },
    rock: { w: 0.5, cw: 220, ch: 140, draw: function (g, th, v) {
      g.fillStyle = '#7d7468'; g.beginPath(); g.moveTo(20, 140); g.lineTo(50, 70); g.lineTo(110, 40); g.lineTo(170, 66); g.lineTo(200, 140); g.closePath(); g.fill();
      g.fillStyle = '#958b7d'; g.beginPath(); g.moveTo(50, 70); g.lineTo(110, 40); g.lineTo(150, 60); g.lineTo(120, 86); g.lineTo(70, 92); g.closePath(); g.fill();
      if (v) { g.fillStyle = '#f4f8fb'; g.beginPath(); g.moveTo(60, 66); g.lineTo(110, 40); g.lineTo(146, 58); g.lineTo(112, 66); g.closePath(); g.fill(); }
    } },
    stand: { w: 3.3, cw: 640, ch: 300, draw: function (g, th, v) {
      g.fillStyle = '#8d939c'; g.fillRect(40, 40, 14, 210); g.fillRect(586, 40, 14, 210);
      g.fillStyle = th.standRoof; g.beginPath(); g.moveTo(6, 44); g.lineTo(634, 44); g.lineTo(600, 12); g.lineTo(40, 12); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(6, 40, 628, 8);
      g.fillStyle = '#b9bec6'; g.beginPath(); g.moveTo(60, 110); g.lineTo(580, 110); g.lineTo(614, 290); g.lineTo(26, 290); g.closePath(); g.fill();
      var r2 = rng(v * 131 + 7);
      for (var row = 0; row < 6; row++) {
        var y = 128 + row * 26;
        for (var x = 74 - row * 4; x < 570 + row * 4; x += 16) {
          g.fillStyle = CROWD[Math.floor(r2() * CROWD.length)];
          g.beginPath(); g.arc(x + (row % 2) * 6, y + (r2() - 0.5) * 4, 5.5, 0, 6.3); g.fill();
        }
      }
      g.fillStyle = '#6f7680'; g.fillRect(26, 270, 588, 26);
      g.fillStyle = th.standRoof; g.fillRect(26, 270, 588, 8);
    } },
    board: { w: 0.95, cw: 320, ch: 100, draw: function (g, th, v) {
      g.fillStyle = '#f4f4f4'; rrect(g, 0, 6, 320, 88, 8); g.fill();
      g.fillStyle = th.board[v % th.board.length]; rrect(g, 6, 12, 308, 76, 5); g.fill();
      if (th.night) { g.shadowColor = '#ffffff'; g.shadowBlur = 14; }
      g.fillStyle = '#ffffff'; g.font = 'italic 900 46px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(BOARDS[v % BOARDS.length], 160, 53, 282);
      g.shadowBlur = 0;
      g.fillStyle = '#5d636c'; g.fillRect(28, 92, 8, 8); g.fillRect(284, 92, 8, 8);
    } },
    tyres: { w: 0.3, cw: 120, ch: 110, draw: function (g, th, v) {
      var stripe = v ? '#e63946' : '#f1f1f1';
      var spots = [[34, 58], [86, 58], [60, 78]];
      for (var i = 0; i < spots.length; i++) {
        g.fillStyle = '#141518'; g.beginPath(); g.arc(spots[i][0], spots[i][1], 29, 0, 6.3); g.fill();
        g.strokeStyle = stripe; g.lineWidth = 4; g.beginPath(); g.arc(spots[i][0], spots[i][1], 28, 0, 6.3); g.stroke();
        g.fillStyle = '#0b0c0e'; g.beginPath(); g.arc(spots[i][0], spots[i][1], 13, 0, 6.3); g.fill();
      }
    } },
    building: { w: 1.9, cw: 280, ch: 440, draw: function (g, th, v) {
      var top = [150, 60, 210][v % 3], r2 = rng(v * 77 + 3);
      g.fillStyle = '#1a2136'; g.fillRect(20, top, 240, 440 - top);
      g.fillStyle = '#232c47'; g.fillRect(20, top, 56, 440 - top);
      g.fillStyle = th.standRoof; g.fillRect(20, top - 14, 240, 16);
      for (var yy = top + 22; yy < 414; yy += 32) {
        for (var xx = 36; xx < 244; xx += 30) {
          g.fillStyle = r2() < (th.night ? 0.55 : 0.25) ? (th.night ? '#ffd66b' : '#5b6c9c') : '#2c3554';
          g.fillRect(xx, yy, 18, 18);
        }
      }
    } }
  };
  GP.SPR = SPR;

  var spriteCache = {};
  GP.getSprite = function (type, th, v) {
    var key = type + '|' + th.id + '|' + v;
    if (spriteCache[key]) return spriteCache[key];
    var def = SPR[type];
    var c = makeCanvas(def.cw * 2, def.ch * 2), g = c.getContext('2d');
    g.scale(2, 2);
    def.draw(g, th, v);
    var out = { img: c, w: def.w, aspect: def.cw / def.ch };
    spriteCache[key] = out;
    return out;
  };

  /* ---------------- Mountain / skyline backdrop ---------------- */
  GP.makeMountains = function (th, seed, city) {
    var c = makeCanvas(2048, 320), g = c.getContext('2d'), rand = rng(seed);
    if (city) {
      function skyline(color, minH, maxH, lit) {
        g.fillStyle = color; var x = 0;
        while (x < 2048) {
          var w = 60 + rand() * 110, h = minH + rand() * (maxH - minH);
          g.fillRect(x, 320 - h, w, h);
          if (lit) {
            g.fillStyle = '#ffd66b';
            for (var yy = 320 - h + 14; yy < 310; yy += 22) for (var xx = x + 10; xx < x + w - 10; xx += 16) if (rand() < 0.32) g.fillRect(xx, yy, 7, 10);
            g.fillStyle = color;
          }
          x += w + rand() * 12;
        }
      }
      skyline(th.mountainFar, 70, 190, false);
      skyline(th.mountain, 40, 140, true);
    } else {
      function ridge(baseY, amp, color, step) {
        g.fillStyle = color; g.beginPath(); g.moveTo(0, 320);
        var x = 0, y = baseY; g.lineTo(0, y);
        while (x < 2048) {
          var w = step * (0.5 + rand()), peak = baseY - rand() * amp;
          g.lineTo(x + w * 0.5, peak); g.lineTo(x + w, baseY - rand() * amp * 0.35); x += w;
        }
        g.lineTo(2048, 320); g.closePath(); g.fill();
      }
      ridge(205, 125, th.mountainFar, 170);
      ridge(252, 95, th.mountain, 130);
    }
    return c;
  };
})();
