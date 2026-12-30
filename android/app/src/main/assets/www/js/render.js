/* Apex GP - pseudo-3D road renderer (behind-the-car view). MIT License. */
(function () {
  'use strict';
  var GP = window.GP;
  var SEG_LEN = GP.SEG_LEN, ROAD_WIDTH = GP.ROAD_WIDTH;
  var DRAW_DIST = 150, FOV = 100;
  var CAM_HEIGHT = 1000, CAM_DEPTH = 1 / Math.tan((FOV / 2) * Math.PI / 180);
  var PLAYER_Z = CAM_HEIGHT * CAM_DEPTH;
  GP.CAM = { DRAW_DIST: DRAW_DIST, CAM_HEIGHT: CAM_HEIGHT, CAM_DEPTH: CAM_DEPTH, PLAYER_Z: PLAYER_Z };

  var cv, ctx, W = 0, H = 0, dpr = 1;
  var skyCache = {}, fogBuf = [0, 0, 0];

  function resize(maxDpr) {
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 1.5);
    W = cv.clientWidth || window.innerWidth;
    H = cv.clientHeight || window.innerHeight;
    cv.width = Math.max(1, Math.round(W * dpr));
    cv.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function skyGrad(th) {
    var key = th.id + '|' + Math.round(H);
    if (!skyCache[key]) {
      var g = ctx.createLinearGradient(0, 0, 0, H * 0.6);
      g.addColorStop(0, th.sky[0]); g.addColorStop(0.62, th.sky[1]); g.addColorStop(1, th.sky[2]);
      skyCache[key] = g;
    }
    return skyCache[key];
  }

  function quad(color, x1, y1, x2, y2, x3, y3, x4, y4) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
    ctx.closePath(); ctx.fill();
  }

  function draw(track, s) {
    var th = track.theme, segs = track.segments, N = segs.length, L = track.length;
    var pos = s.pos, i, n;

    /* camera height follows the road under the player */
    var pz = (pos + PLAYER_Z) % L; if (pz < 0) pz += L;
    var pi = Math.floor(pz / SEG_LEN) % N, pf = (pz - Math.floor(pz / SEG_LEN) * SEG_LEN) / SEG_LEN;
    var ps = segs[pi];
    var camY = CAM_HEIGHT + ps.p1.world.y + (ps.p2.world.y - ps.p1.world.y) * pf + (s.camBounce || 0);
    var camX = s.playerX * ROAD_WIDTH;

    /* sky, sun and backdrop */
    ctx.fillStyle = skyGrad(th); ctx.fillRect(0, 0, W, H);
    var sunR = Math.min(W, H) * 0.1;
    ctx.fillStyle = th.sun; ctx.globalAlpha = th.night ? 0.8 : 0.95;
    ctx.beginPath(); ctx.arc(W * 0.5 + s.skyX * 0.4, H * 0.3, sunR, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 1;

    var mImg = track.mountains, k = (H * 0.42) / mImg.height, mw = mImg.width * k;
    var mx = -(((s.skyX % mw) + mw) % mw), my = H / 2 - mImg.height * k + 3;
    for (i = mx - mw; i < W + mw; i += mw) ctx.drawImage(mImg, i, my, mw, mImg.height * k);

    /* road segments, near to far */
    var baseIdx = Math.floor(pos / SEG_LEN) % N;
    var frac = pos - Math.floor(pos / SEG_LEN) * SEG_LEN;
    var x = 0, dx = 0, maxy = H;
    var fog = GP.hex(th.fog), density = th.fogDensity;
    var seg, idx, dz1, dz2, scale, sx1, sy1, sw1, sx2, sy2, sw2, yb, r1, r2, f, base, road, grass, rum, line, clipY;

    for (n = 1; n < DRAW_DIST; n++) {
      idx = (baseIdx + n) % N;
      seg = segs[idx];
      x += dx; dx += seg.curve;
      dz1 = n * SEG_LEN - frac;
      if (dz1 < 1) continue;
      scale = CAM_DEPTH / dz1;
      sx1 = W / 2 + scale * (x - camX) * W / 2;
      sy1 = H / 2 - scale * (seg.p1.world.y - camY) * H / 2;
      sw1 = scale * ROAD_WIDTH * W / 2;
      dz2 = dz1 + SEG_LEN;
      scale = CAM_DEPTH / dz2;
      sx2 = W / 2 + scale * (x + dx - camX) * W / 2;
      sy2 = H / 2 - scale * (seg.p2.world.y - camY) * H / 2;
      sw2 = scale * ROAD_WIDTH * W / 2;
      clipY = maxy;
      if (sy2 >= maxy || sy2 >= sy1) continue;

      f = 1 - Math.exp(-(n / DRAW_DIST) * (n / DRAW_DIST) * density);
      base = seg.base;
      grass = GP.css(GP.mix(base.grass, fog, f));
      road = GP.css(GP.mix(base.road, fog, f));
      rum = GP.css(GP.mix(base.rumble, fog, f));
      line = GP.css(GP.mix(base.line, fog, f));
      yb = Math.min(sy1, H + 2);

      ctx.fillStyle = grass; ctx.fillRect(0, sy2, W, yb - sy2);

      r1 = sw1 * 0.1; r2 = sw2 * 0.1;
      quad(rum, sx1 - sw1 - r1, yb, sx1 - sw1, yb, sx2 - sw2, sy2, sx2 - sw2 - r2, sy2);
      quad(rum, sx1 + sw1 + r1, yb, sx1 + sw1, yb, sx2 + sw2, sy2, sx2 + sw2 + r2, sy2);
      quad(road, sx1 - sw1, yb, sx1 + sw1, yb, sx2 + sw2, sy2, sx2 - sw2, sy2);

      if (n < 55) {
        quad(line, sx1 - sw1 * 0.94, yb, sx1 - sw1 * 0.905, yb, sx2 - sw2 * 0.905, sy2, sx2 - sw2 * 0.94, sy2);
        quad(line, sx1 + sw1 * 0.905, yb, sx1 + sw1 * 0.94, yb, sx2 + sw2 * 0.94, sy2, sx2 + sw2 * 0.905, sy2);
      }

      /* start / finish checker */
      if (seg.finish) {
        for (var c = 0; c < 8; c++) {
          var a1 = -1 + c * 0.25, b1 = a1 + 0.25;
          if ((c + idx) % 2 === 0) quad(f >= 0.5 ? road : '#101114', sx1 + a1 * sw1, yb, sx1 + b1 * sw1, yb, sx2 + b1 * sw2, sy2, sx2 + a1 * sw2, sy2);
        }
      }

      /* trackside sprites */
      for (i = 0; i < seg.sprites.length; i++) {
        var sp = seg.sprites[i];
        var dW = sp.w * sw1, dH = dW * sp.img.height / sp.img.width;
        var dX = sx1 + sw1 * sp.offset - dW / 2, dY = sy1 - dH;
        var clipH = dY + dH - clipY; if (clipH < 0) clipH = 0;
        if (clipH >= dH) continue;
        ctx.globalAlpha = Math.max(0.08, 1 - f);
        ctx.drawImage(sp.img, 0, 0, sp.img.width, sp.img.height * (1 - clipH / dH), dX, dY, dW, dH - clipH);
      }
      ctx.globalAlpha = 1;

      /* rival cars on this segment */
      for (i = 0; i < seg.cars.length; i++) {
        var r = seg.cars[i];
        var cw = 0.27 * sw1, ch = cw * 0.5625;
        var cx = sx1 + sw1 * r.offset - cw / 2, cy = sy1 - ch;
        ctx.globalAlpha = Math.max(0.1, 1 - f * 0.85);
        ctx.drawImage(r.img, cx, cy, cw, ch);
      }
      ctx.globalAlpha = 1;

      maxy = sy1;
    }

    /* player car */
    if (s.playerImg) {
      var carW = Math.min(W * 0.24, H * 0.52), carH = carW * 0.5625;
      var sp01 = s.speedPct || 0;
      var bounce = (Math.sin(s.t * 46) * 1.6 + Math.sin(s.t * 29) * 1.0) * sp01 * (H / 600);
      var rough = (s.offRoad ? Math.sin(s.t * 77) * 3.5 * sp01 : 0) * (H / 600);
      var shX = s.shake > 0 ? Math.sin(s.t * 95) * s.shake * 7 * (H / 600) : 0;
      var px = W / 2 + s.steerVis * W * 0.022 + shX;
      var py = H - carH * 0.98 - H * 0.012 + bounce + rough;
      ctx.save();
      ctx.translate(px, py + carH / 2);
      ctx.rotate(s.steerVis * 0.045);
      ctx.drawImage(s.playerImg, -carW / 2, -carH / 2, carW, carH);
      ctx.restore();
    }
  }

  GP.Renderer = {
    init: function (canvas) { cv = canvas; ctx = canvas.getContext('2d', { alpha: false }); },
    resize: resize,
    draw: draw,
    size: function () { return { w: W, h: H }; }
  };
})();
