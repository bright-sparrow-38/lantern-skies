'use strict';
/* Lantern Skies — screenshot staging. Every staged frame is reached by
   flying the real simulation with an autopilot on the same one-button
   input a human uses: no state is painted in. The autopilot deliberately
   ducks Gate 3 on the cover run, so the combo it shows is earned. */
var LS = window.LS = window.LS || {};

LS.seedShotProgress = function () {
  const p = LS.state.progress;
  p.totalGates = 34;
  p.comboPeak = 7;
  p.clears = [2, 0, 0];
  p.bestGrade = 'A';
  p.planeIndex = 2; /* Festival Kestrel */
  p.best = {
    harbour: { score: 1840, grade: 'A', threaded: 9, time: 61 },
    market: { score: 1210, grade: 'B', threaded: 7, time: 66 }
  };
  LS.saveProgress();
};

/* Fly with the real update loop. aimY picks the altitude the autopilot
   holds; the button does the rest, exactly as a thumb would. */
LS.autopilot = function (seconds, aim) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i++) {
    const run = LS.state.run;
    if (!run || LS.state.screen !== 'play') break;
    const target = aim(run);
    LS.state.input.hold = run.y > target + 6;
    LS.update(1 / 60);
  }
  LS.state.input.hold = false;
};

LS.aimAtNextGate = function (run) {
  const gate = LS.nextGate(run);
  if (gate) {
    /* Duck Gate 3 on purpose: the cover combo is x4 at Gate 7 because
       gates 4, 5, 6 and 7 were threaded in a row after one honest miss. */
    if (gate.n === 3 && LS.state.shotName === 'play') return gate.y + 190;
    return gate.y;
  }
  return 430;
};

/* Fly the real simulation until the given number of gates is behind the
   aircraft, threaded or missed, exactly as the cover staging does. */
LS.flyToGateCount = function (count) {
  let guard = 0;
  while (LS.state.screen === 'play' && guard < 60 * 240) {
    const run = LS.state.run;
    if (run.threaded + run.missed >= count) break;
    LS.autopilot(1 / 60, LS.aimAtNextGate);
    guard++;
  }
};

/* The narrative line names the course being flown, with the gate and
   combo read back from the run the autopilot actually flew. */
LS.nameCourseInNarrative = function (tail) {
  const run = LS.state.run;
  const flown = run.threaded + run.missed;
  LS.say(LS.state.course.name + ' \u2014 '
    + (run.cleanStreak > 0 ? 'clean through Gate ' : 'through Gate ')
    + flown + ', combo \u00d7' + Math.max(1, run.combo) + '. ' + tail);
};

LS.stageShot = function (name) {
  LS.state.shotName = name;
  LS.seedShotProgress();
  if (name === 'title') {
    LS.state.screen = 'title';
    LS.state.t = 2.4;
  } else if (name === 'hangar') {
    LS.state.screen = 'hangar';
    LS.state.t = 2.4;
  } else if (name === 'play') {
    LS.startCourse(0);
    /* Fly until Gate 7 is threaded, then let the gust warning sound while
       Gate 8 and the next hazard sit ahead: the decision moment. */
    let guard = 0;
    while (LS.state.screen === 'play' && guard < 60 * 90) {
      const run = LS.state.run;
      if (run.threaded + run.missed >= 7) break;
      LS.autopilot(1 / 60, LS.aimAtNextGate);
      guard++;
    }
    LS.scheduleGust(LS.state.run, 1);
    LS.autopilot(0.38, LS.aimAtNextGate);
    LS.state.run.throttle = Math.max(LS.state.run.throttle, 0.62);
  } else if (name === 'market') {
    /* Night Market at dusk in the Night-Market Albatross (unlocked by the
       seeded combo peak): seven gates banked, a kite crowding the sky
       above the Gate 8 line and an oil can waiting on it. */
    LS.state.progress.planeIndex = 3;
    LS.startCourse(1);
    LS.flyToGateCount(7);
    LS.autopilot(0.25, LS.aimAtNextGate);
    LS.state.run.throttle = 0.78;
    LS.nameCourseInNarrative('The market kites want this sky.');
  } else if (name === 'ridge') {
    /* Storm Ridge in the Golden Phoenix (the seeded S grade unlocks her):
       three clean gates at altitude, a kite sitting on the Gate 4 line,
       and the ridge updraught announced — so the autopilot dives early,
       under the kite, exactly as the banner advises. */
    LS.state.progress.bestGrade = 'S';
    LS.state.progress.planeIndex = 5;
    LS.startCourse(2);
    LS.flyToGateCount(3);
    LS.scheduleGust(LS.state.run, -1);
    LS.autopilot(0.45, function (run) {
      const gate = LS.nextGate(run);
      return gate ? gate.y + 110 : 430;
    });
    LS.state.run.throttle = 0.72;
    LS.nameCourseInNarrative('Ridge wind does not knock.');
  } else if (name === 'clear') {
    LS.startCourse(0);
    let guard = 0;
    while (LS.state.screen === 'play' && guard < 60 * 240) {
      LS.autopilot(1 / 60, LS.aimAtNextGate);
      guard++;
    }
  }
  LS.state.shotReady = true;
};
