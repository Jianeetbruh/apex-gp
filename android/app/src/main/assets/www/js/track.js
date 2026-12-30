/* Apex GP - track builder: turns a circuit definition into road segments with scenery. MIT License. */
(function () {
  'use strict';
  var GP = window.GP;
  var SEG_LEN = GP.SEG_LEN = 200;
  GP.ROAD_WIDTH = 2000;

  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  GP.hex = hex;
  GP.mix = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  GP.css = function (c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; };

  function easeInOut(t) { return (1 - Math.cos(t * Math.PI)) / 2; }

  function decorate(segs, def) {
    var th = def.theme, N = segs.length, rand = GP.rng(def.seed * 7919 + 13), kind = def.kind;
    function add(i, type, offset, v, w) {
      var img = GP.getSprite(type, th, v || 0).img;
      segs[i].sprites.push({ type: type, offset: offset, img: img, w: w || GP.SPR[type].w, v: v || 0 });
    }
    var i, k, sd, v, ok;

    /* roadside nature and buildings */
    for (i = 6; i < N - 6; i += 5 + Math.floor(rand() * 7)) {
      if (Math.abs(segs[i].curve) > 3.2) continue;
      sd = rand() < 0.5 ? 1 : -1;
      if (kind === 'city') {
        if (rand() < 0.75) { v = Math.floor(rand() * 3); add(i, 'building', sd * (2.1 + rand() * 1.6), v, 1.45 + v * 0.4); }
        else add(i, 'tree', sd * (1.7 + rand() * 1.2), Math.floor(rand() * 2));
      } else if (kind === 'desert') {
        if (rand() < 0.62) add(i, 'cactus', sd * (1.7 + rand() * 2.6), 0);
        else add(i, 'rock', sd * (1.7 + rand() * 2.6), 0);
      } else if (kind === 'park') {
        add(i, 'tree', sd * (1.7 + rand() * 2.8), Math.floor(rand() * 2));
      } else if (kind === 'forest') {
        add(i, 'pine', sd * (1.6 + rand() * 2.6), 0);
      } else {
        if (rand() < 0.72) add(i, 'pine', sd * (1.6 + rand() * 2.6), 1);
        else add(i, 'rock', sd * (1.7 + rand() * 2.4), 1);
      }
    }

    /* advertising boards */
    for (i = 14; i < N - 14; i += 20 + Math.floor(rand() * 14)) {
      if (Math.abs(segs[i].curve) > 2.6) continue;
      sd = rand() < 0.5 ? 1 : -1;
      add(i, 'board', sd * (1.3 + rand() * 0.06), Math.floor(rand() * 8));
    }

    /* grandstands on straights */
    if (kind !== 'city') {
      for (i = 40; i < N - 40; i += 150) {
        ok = true;
        for (k = -6; k <= 6; k++) if (Math.abs(segs[(i + k + N) % N].curve) > 0.6) { ok = false; break; }
        if (!ok) continue;
        add(i, 'stand', -(2.4 + rand() * 0.25), 0);
        add(i, 'stand', (2.4 + rand() * 0.25), Math.floor(rand() * 2));
      }
    }

    /* tyre stacks on the inside of sharp corners */
    for (i = 4; i < N - 4; i += 4) {
      if (Math.abs(segs[i].curve) > 2.3) add(i, 'tyres', Math.sign(segs[i].curve) * 1.22, Math.floor(rand() * 2));
    }
  }

  GP.buildTrack = function (def) {
    var segs = [], th = def.theme;
    function lastY() { return segs.length ? segs[segs.length - 1].p2.world.y : 0; }
    function addSeg(curve, y) {
      var i = segs.length;
      segs.push({
        index: i, curve: curve, sprites: [], cars: [], clip: 0,
        p1: { world: { y: lastY(), z: i * SEG_LEN }, screen: {} },
        p2: { world: { y: y, z: (i + 1) * SEG_LEN }, screen: {} }
      });
    }
    function addRoad(n, curve, dy) {
      if (n <= 0) return;
      var enter = Math.max(1, Math.round(n * 0.3)), leave = enter, hold = Math.max(0, n - enter - leave);
      var startY = lastY(), endY = startY + (dy || 0) * SEG_LEN, k = 0, i;
      for (i = 0; i < enter; i++, k++) addSeg(curve * Math.pow(i / enter, 2), startY + (endY - startY) * easeInOut(k / n));
      for (i = 0; i < hold; i++, k++) addSeg(curve, startY + (endY - startY) * easeInOut(k / n));
      for (i = 0; i < leave; i++, k++) addSeg(curve * (1 - Math.pow((i + 1) / leave, 2)), startY + (endY - startY) * easeInOut(k / n));
    }

    def.pieces.forEach(function (p) { addRoad(p.n, p.c || 0, p.y || 0); });

    var base = {
      light: { road: hex(th.road[0]), grass: hex(th.grass[0]), rumble: hex(th.rumble[0]), line: hex(th.line) },
      dark: { road: hex(th.road[1]), grass: hex(th.grass[1]), rumble: hex(th.rumble[1]), line: hex(th.line) }
    };
    segs.forEach(function (s, i) {
      s.base = Math.floor(i / 3) % 2 ? base.dark : base.light;
      s.finish = i < 2;
    });

    decorate(segs, def);

    return {
      def: def, segments: segs, length: segs.length * SEG_LEN, theme: th,
      lengthKm: segs.length * SEG_LEN / 45000,
      mountains: GP.makeMountains(th, def.seed, def.kind === 'city')
    };
  };
})();
