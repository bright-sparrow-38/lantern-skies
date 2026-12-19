'use strict';
/* Lantern Skies — course and aircraft data. Everything the hangar and the
   course cards show is read from these tables, so the numbers on screen are
   the numbers the flight model actually flies with. */
var LS = window.LS = window.LS || {};

LS.W = 1280;
LS.H = 800;
LS.SEA_Y = 664;          // harbour waterline in screen pixels
LS.PLANE_X = 348;        // chase-view anchor: the aircraft stays here
LS.GATES_PER_COURSE = 10;

LS.PLANES = [
  {
    id: 'sparrow', name: 'Paper Sparrow', role: 'Trainer',
    speed: 0.92, agility: 1.00, tank: 100,
    body: '#f4f1e6', trim: '#e4572e', wing: '#f2a03d', scarf: '#2a9d8f',
    unlockText: 'In your hangar from the start',
    unlockTest: function () { return true; },
    blurb: 'Slow, honest, forgiving. Learn the rings in her.'
  },
  {
    id: 'mackerel', name: 'Harbour Mackerel', role: 'Fisher',
    speed: 1.00, agility: 0.94, tank: 128,
    body: '#bfe3dd', trim: '#16697a', wing: '#489fb5', scarf: '#f4d35e',
    unlockText: 'Thread 10 gates in total',
    unlockTest: function (p) { return p.totalGates >= 10; },
    blurb: 'A fisherman\u2019s runabout with a deep belly tank.'
  },
  {
    id: 'kestrel', name: 'Festival Kestrel', role: 'Show plane',
    speed: 1.08, agility: 1.14, tank: 96,
    body: '#ffe8d6', trim: '#c9184a', wing: '#ff758f', scarf: '#ffb703',
    unlockText: 'Clear Harbour Dawn',
    unlockTest: function (p) { return p.clears[0] > 0; },
    blurb: 'Painted for the festival. Darts where you point her.'
  },
  {
    id: 'albatross', name: 'Night-Market Albatross', role: 'Freighter',
    speed: 0.97, agility: 0.88, tank: 160,
    body: '#e0c3fc', trim: '#5a189a', wing: '#9d4edd', scarf: '#ffcf56',
    unlockText: 'Reach a combo of \u00d76',
    unlockTest: function (p) { return p.comboPeak >= 6; },
    blurb: 'Hauls lantern oil all night and never asks for more.'
  },
  {
    id: 'comet', name: 'Storm Comet', role: 'Racer',
    speed: 1.22, agility: 1.08, tank: 88,
    body: '#caf0f8', trim: '#023e8a', wing: '#00b4d8', scarf: '#ef476f',
    unlockText: 'Clear Night Market',
    unlockTest: function (p) { return p.clears[1] > 0; },
    blurb: 'Built for the ridge line. Thirsty, loud, glorious.'
  },
  {
    id: 'phoenix', name: 'Golden Phoenix', role: 'Legend',
    speed: 1.16, agility: 1.24, tank: 132,
    body: '#fff3b0', trim: '#bc6c25', wing: '#dda15e', scarf: '#c9184a',
    unlockText: 'Earn an S grade on any course',
    unlockTest: function (p) { return p.bestGrade === 'S'; },
    blurb: 'The old harbourmaster\u2019s own. She chooses her pilot.'
  }
];

LS.COURSES = [
  {
    id: 'harbour', name: 'Harbour Dawn', sub: 'Course 1 \u00b7 learn the rings',
    seed: 20261219, ringR: 84, spacing: 640, gateSwing: 150,
    gustEvery: 13, obstacleEvery: 1, fuelEvery: 2,
    sky: ['#8ecae6', '#caf0f8', '#fff3d6'], sea: '#219ebc', seaDeep: '#126782',
    hill: '#7fb069', town: '#e76f51', sun: '#ffb703', band: 'rgba(255,255,255,0.55)',
    pilotLine: 'Dawn over the harbour, rings lit, tea still warm. Easy does it.'
  },
  {
    id: 'market', name: 'Night Market', sub: 'Course 2 \u00b7 kites and crowds',
    seed: 771203, ringR: 74, spacing: 610, gateSwing: 205,
    gustEvery: 11, obstacleEvery: 1, fuelEvery: 2,
    sky: ['#5e60ce', '#9d4edd', '#ff9e7d'], sea: '#3a0ca3', seaDeep: '#240046',
    hill: '#4361ee', town: '#f72585', sun: '#ffd60a', band: 'rgba(255,214,255,0.5)',
    pilotLine: 'The market is awake and every kite in town wants my sky.'
  },
  {
    id: 'ridge', name: 'Storm Ridge', sub: 'Course 3 \u00b7 gust country',
    seed: 445501, ringR: 66, spacing: 585, gateSwing: 250,
    gustEvery: 8.5, obstacleEvery: 1, fuelEvery: 3,
    sky: ['#90e0c0', '#caf0f8', '#fef9c3'], sea: '#2a9d8f', seaDeep: '#14532d',
    hill: '#40916c', town: '#e4572e', sun: '#ffcf56', band: 'rgba(255,255,255,0.55)',
    pilotLine: 'Ridge wind does not knock. Watch the banner, fly the gap.'
  }
];

/* The daily course is generated from the calendar date, so every pilot who
   opens the game on the same day threads the same ten rings. */
LS.dailyCourse = function (date) {
  const d = date || new Date();
  const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  return {
    id: 'daily', name: 'Daily Lantern Run',
    sub: 'Seed ' + seed + ' \u00b7 daily sky',
    seed: seed, ringR: 76, spacing: 615, gateSwing: 215,
    gustEvery: 10.5, obstacleEvery: 1, fuelEvery: 2,
    sky: ['#a2d2ff', '#ffc8dd', '#fff1d6'], sea: '#4361ee', seaDeep: '#1d3557',
    hill: '#74c69d', town: '#ff758f', sun: '#ffb703', band: 'rgba(255,255,255,0.55)',
    pilotLine: 'Today\u2019s rings, today\u2019s wind. No excuses, pilot.'
  };
};

LS.ALL_COURSES = function () { return LS.COURSES.concat([LS.dailyCourse()]); };

/* Deterministic RNG so a course seed always builds the same sky. */
LS.mulberry32 = function (seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

LS.GRADE_ORDER = { S: 5, A: 4, B: 3, C: 2, D: 1 };
LS.gradeFor = function (run) {
  const points = run.threaded * 10 + run.comboPeak * 4 + run.hull * 0.35
    + Math.max(0, run.fuel) * 0.25 - Math.max(0, run.time - 55) * 0.6;
  if (run.threaded >= 9 && points >= 150) return 'S';
  if (points >= 122) return 'A';
  if (points >= 92) return 'B';
  if (points >= 58) return 'C';
  return 'D';
};
