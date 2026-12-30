/* Apex GP - race simulation, physics, AI and main loop. MIT License. */
(function () {
  'use strict';
  var GP = window.GP;
  var SEG_LEN = GP.SEG_LEN, CAM = GP.CAM;

  var MAX_SPEED = GP.MAX_SPEED = 12000;          /* track units per second */
  var ACCEL = MAX_SPEED / 4.2, BRAKE = -MAX_SPEED / 1.1, DECEL = -MAX_SPEED / 6;
  var OFF_DECEL = -MAX_SPEED / 1.8, OFF_LIMIT = MAX_SPEED * 0.3;
  var STEER_RATE = 2.4, CENT = 0.42, KMH = 340;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  var app = GP.app = {
    state: 'menu', race: null, track: null, paused: false,
    input: { left: false, right: false, gas: false, brake: false },
    settings: { sound: true, autoGas: true, quality: 2 },
    onFinish: null, onLap: null, onPauseKey: null, onTick: null,
    attract: { pos: 0, playerX: 0, steerVis: 0, speed: MAX_SPEED * 0.6, skyX: 0, t: 0 }
  };

  function segAtTrack(track, z) {
    var L = track.length, N = track.segments.length;
    z = ((z % L) + L) % L;
    return track.segments[Math.floor(z / SEG_LEN) % N];
  }
  GP.segAtTrack = segAtTrack;

  app.setQuality = function () {
    GP.Renderer.resize(app.settings.quality >= 2 ? 1.75 : 1.0);
  };

  app.init = function (canvas) {
    GP.Renderer.init(canvas);
    app.track = GP.buildTrack(GP.TRACKS[0]);
    GP.TEAMS.forEach(function (t) { GP.carSprite(t); });
    app.setQuality();
    window.addEventListener('resize', function () { app.setQuality(); });
    window.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') app.input.left = true;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') app.input.right = true;
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') app.input.gas = true;
      else if (k === 'ArrowDown' || k === 's' || k === 'S') app.input.brake = true;
      else if ((k === 'Escape' || k === 'p' || k === 'P') && app.state === 'race') { if (app.onPauseKey) app.onPauseKey(); }
      if (app.state === 'race' && (k === ' ' || k.indexOf('Arrow') === 0)) e.preventDefault();
    });
    window.addEventListener('keyup', function (e) {
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') app.input.left = false;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') app.input.right = false;
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') app.input.gas = false;
      else if (k === 'ArrowDown' || k === 's' || k === 'S') app.input.brake = false;
    });
    window.addEventListener('blur', function () { app.clearInput(); });
    requestAnimationFrame(frame);
  };

  app.clearInput = function () { var i = app.input; i.left = i.right = i.gas = i.brake = false; };

  /* ---------------- race setup ---------------- */
  app.startRace = function (opts) {
    var def = GP.findTrack(opts.trackId), track = GP.buildTrack(def), team = GP.findTeam(opts.teamId);
    var rivals = [], gridBase = Math.floor(CAM.PLAYER_Z) + 520, i;
    if (opts.mode !== 'trial') {
      var order = GP.TEAMS.filter(function (t) { return t.id !== team.id; });
      for (i = 0; i < order.length; i++) {
        rivals.push({
          team: order[i], img: GP.carSprite(order[i]),
          dist: gridBase + (i + 1) * 430, z: 0, speed: 0,
          offset: i % 2 ? 0.3 : -0.3, phase: i * 1.7 + 0.5,
          baseSpeed: MAX_SPEED * (0.66 + i * 0.02),
          finished: false, finishTime: 0
        });
      }
    }
    app.race = {
      mode: opts.mode, def: def, track: track, team: team, totalLaps: opts.laps || def.laps || 3,
      rivals: rivals, playerImg: GP.carSprite(team), marked: [],
      phase: 'countdown', countdown: 3.4, lastBeep: 4,
      pos: 0, playerX: 0, steerVis: 0, speed: 0, lapsDone: 0, raceTime: 0, lastLapTime: 0,
      lapTimes: [], bestLap: 0, collideCd: 0, shake: 0, camBounce: 0, skyX: 0, t: 0,
      offRoad: false, finished: false, result: null, posNow: rivals.length + 1
    };
    app.paused = false;
    app.state = 'race';
    app.clearInput();
    GP.audio.init(); GP.audio.resume();
  };

  app.quitRace = function () {
    app.state = 'menu'; app.race = null; app.paused = false;
    app.clearInput();
    GP.audio.silence();
  };

  /* ---------------- simulation ---------------- */
  function finishRace(R) {
    var L = R.track.length, target = R.totalLaps * L;
    var entries = [{ team: R.team, isPlayer: true, time: R.raceTime, best: R.bestLap }];
    R.rivals.forEach(function (r) {
      entries.push({
        team: r.team, isPlayer: false, best: 0,
        time: r.finished ? r.finishTime : R.raceTime + Math.max(0, target - r.dist) / Math.max(1, r.speed)
      });
    });
    entries.sort(function (a, b) { return a.time - b.time; });
    var pos = 1;
    entries.forEach(function (e, i) { e.pos = i + 1; if (e.isPlayer) pos = i + 1; });
    R.phase = 'finished'; R.finished = true;
    R.result = {
      entries: entries, laps: R.lapTimes.slice(), best: R.bestLap, time: R.raceTime, position: pos,
      mode: R.mode, trackId: R.def.id, teamId: R.team.id, totalLaps: R.totalLaps
    };
    GP.audio.engine(0.15, 0, false);
    if (app.onFinish) app.onFinish(R);
  }

  function updateRace(R, dt) {
    var L = R.track.length, i, r, seg, sp, inp = app.input;
    R.t += dt;

    if (R.phase === 'countdown') {
      R.countdown -= dt;
      var n = Math.ceil(R.countdown);
      if (n !== R.lastBeep) { R.lastBeep = n; if (n >= 1 && n <= 3) GP.audio.beep(440, 0.13, 0.1); }
      if (R.countdown <= 0) { R.phase = 'racing'; GP.audio.beep(880, 0.4, 0.12); }
      GP.audio.engine(0.1 + 0.04 * Math.sin(R.t * 7), 0.2, !app.paused);
      return;
    }

    if (R.phase === 'finished') {
      R.speed = Math.max(0, R.speed + BRAKE * 0.35 * dt);
      R.pos += R.speed * dt; if (R.pos >= L) R.pos -= L;
      R.shake = Math.max(0, R.shake - dt * 2.2);
      return;
    }

    seg = segAtTrack(R.track, R.pos + CAM.PLAYER_Z);
    sp = R.speed / MAX_SPEED;

    /* steering */
    var target = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    R.steerVis += (target - R.steerVis) * Math.min(1, dt * 9);
    R.playerX += R.steerVis * STEER_RATE * Math.min(1, sp * 2.4) * dt;
    if (Math.abs(R.playerX) < 1) R.playerX -= seg.curve * CENT * sp * sp * dt;
    R.playerX = clamp(R.playerX, -2.4, 2.4);

    /* throttle and brake */
    var gas = inp.gas || (app.settings.autoGas && !inp.brake);
    if (inp.brake) R.speed += BRAKE * dt;
    else if (gas) R.speed += ACCEL * dt * (1 - 0.8 * Math.pow(sp, 3));
    else R.speed += DECEL * dt;
    R.offRoad = Math.abs(R.playerX) > 1;
    if (R.offRoad && R.speed > OFF_LIMIT) R.speed += OFF_DECEL * dt;
    R.speed = clamp(R.speed, 0, MAX_SPEED);
    sp = R.speed / MAX_SPEED;

    /* progress and laps */
    var pzBefore = (R.pos + CAM.PLAYER_Z) % L;
    R.pos += R.speed * dt; if (R.pos >= L) R.pos -= L;
    var pzAfter = (R.pos + CAM.PLAYER_Z) % L;
    R.raceTime += dt;
    if (pzAfter < pzBefore && pzBefore - pzAfter > L * 0.5) {
      var lapT = R.raceTime - R.lastLapTime;
      R.lastLapTime = R.raceTime;
      R.lapTimes.push(lapT);
      if (!R.bestLap || lapT < R.bestLap) R.bestLap = lapT;
      R.lapsDone++;
      if (app.onLap) app.onLap(R, lapT, R.lapsDone);
      if (R.lapsDone >= R.totalLaps) { finishRace(R); return; }
    }

    /* rivals */
    var pdist = R.lapsDone * L + pzAfter, targetDist = R.totalLaps * L;
    for (i = 0; i < R.rivals.length; i++) {
      r = R.rivals[i];
      if (r.finished) continue;
      r.z = r.dist % L;
      var rs = segAtTrack(R.track, r.z);
      var want = r.baseSpeed * (1 - Math.min(0.28, Math.abs(rs.curve) * 0.035));
      want *= 1 + clamp((pdist - r.dist) / (L * 0.6), -0.05, 0.06);
      r.speed += clamp(want - r.speed, -MAX_SPEED * 1.1 * dt, MAX_SPEED * 0.2 * dt);
      var apex = (rs.curve > 0 ? 1 : rs.curve < 0 ? -1 : 0) * Math.min(0.5, Math.abs(rs.curve) * 0.12);
      var tx = clamp(Math.sin(r.dist * 0.0013 + r.phase) * 0.22 + apex, -0.72, 0.72);
      r.offset += clamp(tx - r.offset, -0.8 * dt, 0.8 * dt);
      r.dist += r.speed * dt;
      if (r.dist >= targetDist) {
        r.finishTime = R.raceTime - (r.dist - targetDist) / Math.max(1, r.speed);
        r.dist = targetDist; r.z = r.dist % L; r.finished = true; r.speed = 0;
      }
    }

    /* car-to-car contacts */
    R.collideCd -= dt;
    for (i = 0; i < R.rivals.length; i++) {
      r = R.rivals[i];
      if (r.finished) continue;
      var d = pzAfter - r.z;
      if (d > L / 2) d -= L; else if (d < -L / 2) d += L;
      if (R.collideCd <= 0 && Math.abs(d) < 430 && Math.abs(R.playerX - r.offset) < 0.25) {
        var side = R.playerX >= r.offset ? 1 : -1;
        R.playerX = clamp(r.offset + side * 0.28, -2.4, 2.4);
        if (R.speed > r.speed) R.speed = Math.max(r.speed * 0.92, MAX_SPEED * 0.22);
        r.speed *= 0.94;
        R.collideCd = 0.3; R.shake = Math.max(R.shake, 0.6);
        GP.audio.beep(85, 0.12, 0.13);
      }
    }

    /* trackside objects */
    if (Math.abs(R.playerX) > 1) {
      for (i = 0; i < seg.sprites.length; i++) {
        var o = seg.sprites[i];
        if (Math.abs(R.playerX - o.offset) < o.w * 0.32 + 0.12) {
          var dir = R.playerX >= o.offset ? 1 : -1;
          R.playerX = clamp(o.offset + dir * (o.w * 0.32 + 0.15), -2.4, 2.4);
          R.speed = Math.min(R.speed, MAX_SPEED * 0.12);
          R.shake = Math.max(R.shake, 0.85);
          GP.audio.beep(70, 0.16, 0.14);
          break;
        }
      }
    }

    /* camera feel */
    R.skyX -= seg.curve * sp * dt * 950;
    R.shake = Math.max(0, R.shake - dt * 2.2);
    R.camBounce = (Math.sin(R.t * 52) * 4 + Math.sin(R.t * 33) * 2.5) * sp +
      (R.offRoad ? Math.sin(R.t * 70) * 10 * sp : 0) + (R.shake > 0 ? Math.sin(R.t * 90) * R.shake * 18 : 0);

    /* live position */
    var rank = 1;
    for (i = 0; i < R.rivals.length; i++) if (R.rivals[i].dist > pdist) rank++;
    R.posNow = rank;

    /* engine sound */
    var gear = Math.min(6, Math.floor(sp * 6) + 1), frac = sp >= 1 ? 1 : (sp * 6) % 1;
    GP.audio.engine(0.26 + 0.74 * frac, inp.brake ? 0.15 : 1, !app.paused);
  }

  function drawRace(R) {
    var segs = R.track.segments, N = segs.length, i, r, s;
    for (i = 0; i < R.marked.length; i++) R.marked[i].cars.length = 0;
    R.marked.length = 0;
    for (i = 0; i < R.rivals.length; i++) {
      r = R.rivals[i]; r.z = r.dist % R.track.length;
      s = segs[Math.floor(r.z / SEG_LEN) % N];
      s.cars.push(r); R.marked.push(s);
    }
    GP.Renderer.draw(R.track, {
      pos: R.pos, playerX: R.playerX, steerVis: R.steerVis, speedPct: R.speed / MAX_SPEED,
      t: R.t, skyX: R.skyX, camBounce: R.camBounce, shake: R.shake, offRoad: R.offRoad, playerImg: R.playerImg
    });
  }

  function updateAttract(dt) {
    var A = app.attract, tr = app.track, L = tr.length;
    A.t += dt;
    var seg = segAtTrack(tr, A.pos + CAM.PLAYER_Z + 2500);
    var tx = clamp(seg.curve * 0.11 + Math.sin(A.t * 0.35) * 0.22, -0.6, 0.6);
    A.playerX += (tx - A.playerX) * Math.min(1, dt * 1.2);
    var want = MAX_SPEED * (0.6 - Math.min(0.18, Math.abs(seg.curve) * 0.03));
    A.speed += (want - A.speed) * Math.min(1, dt * 1.5);
    A.pos += A.speed * dt; if (A.pos >= L) A.pos -= L;
    A.skyX -= seg.curve * 0.6 * dt * 950;
    if (!app.attractImg) app.attractImg = GP.carSprite(GP.TEAMS[0]);
    GP.Renderer.draw(tr, {
      pos: A.pos, playerX: A.playerX, steerVis: clamp(seg.curve * 0.3, -1, 1) * 0.7,
      speedPct: A.speed / MAX_SPEED, t: A.t, skyX: A.skyX, camBounce: Math.sin(A.t * 50) * 3,
      shake: 0, offRoad: false, playerImg: app.attractImg
    });
  }

  var last = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!last) last = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - last) / 1000)); last = ts;
    if (app.state === 'race' && app.race) {
      if (!app.paused) updateRace(app.race, dt);
      drawRace(app.race);
      if (app.onTick) app.onTick(app.race);
    } else {
      updateAttract(dt);
    }
  }
})();
