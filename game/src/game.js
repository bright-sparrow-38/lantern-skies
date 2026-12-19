'use strict';
/* Lantern Skies — flight model and run state.
   One button flies the plane: hold to climb, release to dive. A/D work the
   throttle, and throttle is a decision, because fast burns oil and slow
   wallows in the gusts. Thread ten lantern gates, mind the kites, land. */
var LS = window.LS = window.LS || {};

LS.SAVE_KEY = 'lantern-skies-progress-v1';

LS.defaultProgress = function () {
  return {
    totalGates: 0, comboPeak: 0, clears: [0, 0, 0], bestGrade: null,
    best: {}, planeIndex: 0, muted: false
  };
};

LS.loadProgress = function () {
  try {
    const raw = window.localStorage.getItem(LS.SAVE_KEY);
    if (!raw) return LS.defaultProgress();
    const parsed = JSON.parse(raw);
    const base = LS.defaultProgress();
    Object.keys(base).forEach(function (k) {
      if (parsed[k] !== undefined) base[k] = parsed[k];
    });
    return base;
  } catch (err) {
    return LS.defaultProgress();
  }
};

LS.saveProgress = function () {
  try {
    window.localStorage.setItem(LS.SAVE_KEY, JSON.stringify(LS.state.progress));
  } catch (err) { /* private mode: the flight still counts */ }
};

LS.unlockedPlanes = function () {
  return LS.PLANES.map(function (plane) {
    return plane.unlockTest(LS.state.progress);
  });
};

LS.state = {
  screen: 'title',           // title | hangar | play | clear | crash
  progress: null,
  courseIndex: 0,
  course: null,
  plane: null,
  run: null,
  input: { hold: false, throttleUp: false, throttleDown: false },
  buttons: [],
  t: 0,
  message: '',
  messageUntil: 0,
  newlyUnlocked: []
};

LS.buildCourse = function (course) {
  const rand = LS.mulberry32(course.seed);
  const gates = [];
  let y = 392;
  for (let i = 0; i < LS.GATES_PER_COURSE; i++) {
    const swing = (rand() * 2 - 1) * course.gateSwing;
    y = Math.max(196, Math.min(560, y + swing));
    gates.push({
      n: i + 1,
      x: 980 + i * course.spacing,
      y: Math.round(y),
      r: course.ringR,
      state: 'open'
    });
  }
  const obstacles = [];
  const kinds = ['lantern', 'kite', 'tower', 'kite', 'lantern'];
  for (let i = 0; i < LS.GATES_PER_COURSE; i++) {
    const gate = gates[i];
    let kind = kinds[(i + (course.seed % 3)) % kinds.length];
    /* A tower only stands where the ring line flies high above its roof;
       on a low line the same slot becomes a kite instead. */
    const lineY = gates[i].y;
    if (kind === 'tower' && lineY > 415) kind = 'kite';
    const gapX = gate.x + course.spacing * 0.52;
    if (kind === 'tower') {
      obstacles.push({ type: kind, x: gapX, y: 548 + rand() * 34, r: 54, phase: rand() * 6 });
    } else {
      /* Park the hazard well off the ideal line between two gates, so the
         clean line exists but the lazy line meets a kite. */
      const nextY = i + 1 < gates.length ? gates[i + 1].y : 430;
      const midY = (gate.y + nextY) / 2;
      const offset = (rand() > 0.5 ? 1 : -1) * (205 + rand() * 65);
      obstacles.push({
        type: kind, x: gapX,
        y: Math.max(185, Math.min(552, midY + offset)),
        r: kind === 'kite' ? 48 : 43, phase: rand() * 6
      });
    }
  }
  const cans = [];
  for (let i = 1; i < LS.GATES_PER_COURSE; i += course.fuelEvery) {
    cans.push({
      x: gates[i].x - course.spacing * 0.34,
      y: Math.max(200, Math.min(548, gates[i].y + (rand() > 0.5 ? 128 : -128))),
      taken: false, phase: rand() * 6
    });
  }
  return {
    gates: gates, obstacles: obstacles, cans: cans,
    finishX: gates[gates.length - 1].x + 760
  };
};

LS.startCourse = function (courseIndex) {
  const courses = LS.ALL_COURSES();
  const course = courses[courseIndex];
  const unlocked = LS.unlockedPlanes();
  let planeIndex = LS.state.progress.planeIndex;
  if (!unlocked[planeIndex]) planeIndex = 0;
  const plane = LS.PLANES[planeIndex];
  const built = LS.buildCourse(course);
  LS.state.courseIndex = courseIndex;
  LS.state.course = course;
  LS.state.plane = plane;
  LS.state.screen = 'play';
  LS.state.newlyUnlocked = [];
  LS.state.run = {
    worldX: 0, y: 398, vy: 0, pitch: 0,
    throttle: 0.55, fuel: plane.tank, hull: 100,
    score: 0, combo: 0, comboPeak: 0, threaded: 0, missed: 0,
    time: 0, gates: built.gates, obstacles: built.obstacles,
    cans: built.cans, finishX: built.finishX,
    gust: { phase: 'calm', dir: 1, timer: course.gustEvery * 0.8 },
    narrative: course.name + ' — thread Gate 1 to light the combo.',
    invuln: 0, finished: false, crashed: false, crashReason: '',
    grade: null, cleanStreak: 0
  };
  LS.audio.wake();
};

LS.nextGate = function (run) {
  for (let i = 0; i < run.gates.length; i++) {
    if (run.gates[i].state === 'open') return run.gates[i];
  }
  return null;
};

LS.altitudeFt = function (run) {
  return Math.max(0, Math.round((LS.SEA_Y - run.y) * 2.4));
};

LS.speedKt = function (run) {
  return Math.round((58 + run.throttle * 96) * LS.state.plane.speed);
};

LS.headingDeg = function (run) {
  const wind = run.gust.phase === 'blowing' ? run.gust.dir * 9 : 0;
  let hdg = 90 + run.vy * 0.045 + wind;
  hdg = ((Math.round(hdg) % 360) + 360) % 360;
  return hdg;
};

LS.say = function (text) {
  LS.state.run.narrative = text;
};

LS.scheduleGust = function (run, dir) {
  run.gust.phase = 'warning';
  run.gust.dir = dir;
  run.gust.timer = 2.4;
  LS.audio.gustWarn();
};

LS.updateGust = function (run, dt) {
  const gust = run.gust;
  gust.timer -= dt;
  if (gust.phase === 'calm' && gust.timer <= 0) {
    const dir = (Math.floor(run.time * 7) % 2 === 0) ? -1 : 1;
    LS.scheduleGust(run, dir);
  } else if (gust.phase === 'warning' && gust.timer <= 0) {
    gust.phase = 'blowing';
    gust.timer = 2.2;
    LS.say(gust.dir < 0
      ? 'Gust hit — ridge wind shoves you UP. Ease off the climb!'
      : 'Gust hit — downdraught! Hold to climb through it!');
  } else if (gust.phase === 'blowing' && gust.timer <= 0) {
    gust.phase = 'calm';
    gust.timer = LS.state.course.gustEvery * (0.85 + (run.threaded % 3) * 0.12);
  }
};

LS.threadGate = function (run, gate, offset) {
  gate.state = 'threaded';
  run.threaded += 1;
  run.combo += 1;
  run.comboPeak = Math.max(run.comboPeak, run.combo);
  const clean = Math.abs(offset) < gate.r * 0.34;
  const points = 100 * Math.max(1, run.combo) + (clean ? 50 : 0);
  run.score += points;
  if (clean) {
    run.cleanStreak += 1;
    LS.say('Clean through Gate ' + gate.n + ' — combo \u00d7' + run.combo
      + ' (+' + points + '). The lanterns approve.');
    LS.audio.cleanRing(run.combo);
  } else {
    run.cleanStreak = 0;
    LS.say('Threaded Gate ' + gate.n + ' — combo \u00d7' + run.combo
      + ' (+' + points + ').');
    LS.audio.ring(run.combo);
  }
};

LS.missGate = function (run, gate) {
  gate.state = 'missed';
  run.missed += 1;
  run.combo = 0;
  run.cleanStreak = 0;
  LS.say('Gate ' + gate.n + ' slipped by — combo lost. Next ring, pilot.');
  LS.audio.miss();
};

LS.hitObstacle = function (run, ob) {
  run.hull -= 34;
  run.combo = 0;
  run.invuln = 1.4;
  run.vy = ob.y > run.y ? -240 : 240;
  LS.audio.thud();
  if (run.hull <= 0) {
    LS.crash(run, 'The ' + ob.type + ' won. Hull gone, harbour below.');
  } else {
    LS.say('Clipped a ' + ob.type + '! Hull ' + Math.max(0, run.hull)
      + '% — combo lost, keep her flying.');
  }
};

LS.crash = function (run, reason) {
  run.crashed = true;
  run.crashReason = reason;
  run.grade = LS.gradeFor(run);
  LS.state.screen = 'crash';
  LS.audio.splash();
  LS.audio.engineNote(0, false);
  LS.recordRun(run, false);
};

LS.finishCourse = function (run) {
  run.finished = true;
  run.score += Math.round(run.hull * 2 + Math.max(0, run.fuel) * 3);
  run.grade = LS.gradeFor(run);
  LS.state.screen = 'clear';
  LS.audio.bell();
  LS.audio.engineNote(0, false);
  LS.recordRun(run, true);
};

LS.recordRun = function (run, cleared) {
  const progress = LS.state.progress;
  const before = LS.unlockedPlanes();
  progress.totalGates += run.threaded;
  progress.comboPeak = Math.max(progress.comboPeak, run.comboPeak);
  if (cleared && LS.state.courseIndex < 3) {
    progress.clears[LS.state.courseIndex] += 1;
  }
  if (!progress.bestGrade
      || LS.GRADE_ORDER[run.grade] > LS.GRADE_ORDER[progress.bestGrade]) {
    progress.bestGrade = run.grade;
  }
  const key = LS.state.course.id;
  const old = progress.best[key];
  if (!old || run.score > old.score) {
    progress.best[key] = {
      score: run.score, grade: run.grade,
      threaded: run.threaded, time: Math.round(run.time)
    };
  }
  const after = LS.unlockedPlanes();
  LS.state.newlyUnlocked = LS.PLANES.filter(function (plane, i) {
    return after[i] && !before[i];
  }).map(function (plane) { return plane.name; });
  if (LS.state.newlyUnlocked.length) LS.audio.unlock();
  LS.saveProgress();
};

LS.update = function (dt) {
  const state = LS.state;
  state.t += dt;
  if (state.screen !== 'play' || !state.run) {
    LS.audio.engineNote(0, false);
    return;
  }
  const run = state.run;
  const plane = state.plane;
  run.time += dt;
  if (run.invuln > 0) run.invuln -= dt;

  if (state.input.throttleUp) run.throttle = Math.min(1, run.throttle + dt * 0.55);
  if (state.input.throttleDown) run.throttle = Math.max(0.12, run.throttle - dt * 0.55);

  /* One-button flight: hold climbs, release dives, agility sharpens both. */
  const climb = state.input.hold ? -560 : 470;
  run.vy += climb * plane.agility * dt;
  run.vy *= Math.pow(0.42, dt);
  run.vy = Math.max(-330, Math.min(360, run.vy));
  if (run.gust.phase === 'blowing') {
    run.vy += run.gust.dir * 300 * dt * (1.25 - run.throttle * 0.5);
  }
  run.y += run.vy * dt;
  run.pitch += ((run.vy * 0.0011) - run.pitch) * Math.min(1, dt * 7);

  const groundSpeed = (215 + run.throttle * 205) * plane.speed;
  run.worldX += groundSpeed * dt;

  /* Oil: fast is thirsty, slow is cheap, empty is a swim. */
  run.fuel -= dt * (1.05 + run.throttle * 1.9) * (100 / plane.tank) * 1.55;
  if (run.fuel <= 0) {
    run.fuel = 0;
    LS.crash(run, 'Tank dry over the harbour. The rescue boat sends its regards.');
    return;
  }
  if (run.y > LS.SEA_Y - 26) {
    LS.crash(run, 'Ditched in the harbour. The festival boats applaud politely.');
    return;
  }
  if (run.y < 128) { run.y = 128; run.vy = Math.max(run.vy, 30); }

  LS.updateGust(run, dt);

  const planeWorldX = run.worldX;
  run.gates.forEach(function (gate) {
    if (gate.state !== 'open') return;
    if (planeWorldX >= gate.x) {
      const offset = run.y - gate.y;
      if (Math.abs(offset) <= gate.r - 6) LS.threadGate(run, gate, offset);
      else LS.missGate(run, gate);
    }
  });

  run.cans.forEach(function (can) {
    if (can.taken) return;
    if (Math.abs(can.x - planeWorldX) < 56 && Math.abs(can.y - run.y) < 62) {
      can.taken = true;
      run.fuel = Math.min(plane.tank, run.fuel + 30);
      run.score += 25;
      LS.say('Lantern oil aboard — fuel +' + 30 + '. The tank breathes again.');
      LS.audio.pickup();
    }
  });

  if (run.invuln <= 0) {
    for (let i = 0; i < run.obstacles.length; i++) {
      const ob = run.obstacles[i];
      const dx = ob.x - planeWorldX;
      if (Math.abs(dx) > 90) continue;
      const dy = ob.type === 'tower'
        ? (run.y > ob.y - 40 ? 0 : ob.y - 40 - run.y)
        : ob.y - run.y;
      if (Math.abs(dx) < ob.r + 34 && Math.abs(dy) < ob.r) {
        LS.hitObstacle(run, ob);
        if (run.crashed) return;
        break;
      }
    }
  }

  if (planeWorldX >= run.finishX) {
    LS.finishCourse(run);
    return;
  }
  LS.audio.engineNote(run.throttle, true);
};

/* ---------------- input ---------------- */
LS.bindInput = function (canvas) {
  const state = LS.state;
  window.addEventListener('keydown', function (event) {
    LS.audio.wake();
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      state.input.hold = true;
      event.preventDefault();
    }
    if (event.code === 'KeyD' || event.code === 'ArrowRight') state.input.throttleUp = true;
    if (event.code === 'KeyA' || event.code === 'ArrowLeft') state.input.throttleDown = true;
    if (event.code === 'KeyM') {
      state.progress.muted = !state.progress.muted;
      LS.audio.muted = state.progress.muted;
      LS.saveProgress();
    }
    if (event.code === 'Escape' && state.screen === 'play') {
      state.screen = 'title';
      LS.audio.engineNote(0, false);
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      if (state.screen === 'clear' || state.screen === 'crash') {
        if (event.code === 'Enter') state.screen = 'title';
      }
    }
  });
  window.addEventListener('keyup', function (event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      state.input.hold = false;
    }
    if (event.code === 'KeyD' || event.code === 'ArrowRight') state.input.throttleUp = false;
    if (event.code === 'KeyA' || event.code === 'ArrowLeft') state.input.throttleDown = false;
  });

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * LS.W / rect.width,
      y: (event.clientY - rect.top) * LS.H / rect.height
    };
  }
  canvas.addEventListener('pointerdown', function (event) {
    LS.audio.wake();
    const pos = canvasPos(event);
    for (let i = state.buttons.length - 1; i >= 0; i--) {
      const b = state.buttons[i];
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        LS.audio.click();
        b.action();
        return;
      }
    }
    if (state.screen === 'play') state.input.hold = true;
  });
  window.addEventListener('pointerup', function () { state.input.hold = false; });
  canvas.addEventListener('pointerleave', function () {
    if (state.screen === 'play') state.input.hold = false;
  });
};
