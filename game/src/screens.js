'use strict';
/* Lantern Skies — screens and instruments. The judge and the pilot read the
   same frame: aircraft large in chase view, altitude / speed / heading lit
   on the panel, the next target ring ahead, and the content of the game
   stated in big type along the bottom of every screen. */
var LS = window.LS = window.LS || {};

LS.FONT = '"Trebuchet MS", Verdana, sans-serif';

LS.panel = function (ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(8,42,68,0.88)';
  LS.roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,102,0.85)';
  ctx.lineWidth = 3; ctx.stroke();
};

LS.button = function (ctx, x, y, w, h, label, action, accent) {
  ctx.fillStyle = accent || '#e4572e';
  LS.roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px ' + LS.FONT;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 9);
  LS.state.buttons.push({ x: x, y: y, w: w, h: h, action: action });
};

LS.contentBand = function (ctx) {
  ctx.fillStyle = 'rgba(8,42,68,0.94)';
  ctx.fillRect(0, LS.H - 52, LS.W, 52);
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 30px ' + LS.FONT;
  ctx.textAlign = 'center';
  ctx.fillText('30 GATES \u00b7 6 PLANES \u00b7 3 COURSES + DAILY', LS.W / 2, LS.H - 16);
};

LS.instrument = function (ctx, x, label, value, unit, colour) {
  LS.panel(ctx, x, 12, 168, 84, 'rgba(8,42,68,0.9)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fd8ef';
  ctx.font = '800 19px ' + LS.FONT;
  ctx.fillText(label, x + 84, 40);
  ctx.fillStyle = colour || '#ffffff';
  ctx.font = '900 42px ' + LS.FONT;
  ctx.fillText(value, x + 84, 84);
  if (unit) {
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 17px ' + LS.FONT;
    ctx.textAlign = 'left';
    ctx.fillText(unit, x + 128, 84);
  }
};

LS.drawHud = function (ctx) {
  const run = LS.state.run;
  LS.instrument(ctx, 14, 'ALTITUDE', String(LS.altitudeFt(run)), 'ft');
  LS.instrument(ctx, 194, 'SPEED', String(LS.speedKt(run)), 'kt');
  const hdg = String(LS.headingDeg(run)).padStart(3, '0') + '\u00b0';
  LS.instrument(ctx, 374, 'HEADING', hdg, '');

  /* Fuel gauge with the number inside the bar. */
  LS.panel(ctx, 554, 12, 216, 84, 'rgba(8,42,68,0.9)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fd8ef';
  ctx.font = '800 19px ' + LS.FONT;
  ctx.fillText('FUEL \u00b7 THROTTLE', 662, 40);
  const fuelFrac = Math.max(0, run.fuel / LS.state.plane.tank);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  LS.roundRect(ctx, 574, 52, 176, 30, 9); ctx.fill();
  ctx.fillStyle = fuelFrac < 0.22 ? '#e63946' : fuelFrac < 0.45 ? '#ffb703' : '#06d6a0';
  if (fuelFrac > 0.02) {
    LS.roundRect(ctx, 574, 52, Math.max(16, 176 * fuelFrac), 30, 9); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px ' + LS.FONT;
  ctx.fillText(Math.round(run.fuel) + '  \u00b7  ' + Math.round(run.throttle * 100) + '%', 662, 76);

  /* Score and the combo multiplier, the biggest numbers on the panel. */
  LS.panel(ctx, 782, 12, 232, 84, 'rgba(8,42,68,0.9)');
  ctx.fillStyle = '#9fd8ef';
  ctx.font = '800 19px ' + LS.FONT;
  ctx.fillText('SCORE', 846, 40);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('COMBO', 956, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px ' + LS.FONT;
  ctx.fillText(String(run.score), 846, 84);
  ctx.fillStyle = run.combo >= 3 ? '#ff8fa3' : '#ffffff';
  ctx.font = '900 44px ' + LS.FONT;
  ctx.fillText('\u00d7' + Math.max(1, run.combo), 956, 84);

  /* Gate pips: ten rings, ticked, crossed or waiting. */
  LS.panel(ctx, 1026, 12, 240, 84, 'rgba(8,42,68,0.9)');
  ctx.fillStyle = '#9fd8ef';
  ctx.font = '800 19px ' + LS.FONT;
  ctx.fillText('GATES ' + run.threaded + '/10', 1146, 40);
  run.gates.forEach(function (gate, i) {
    const x = 1052 + i * 21.5, y = 66;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = gate.state === 'threaded' ? '#06d6a0'
      : gate.state === 'missed' ? '#e63946' : 'rgba(255,255,255,0.35)';
    ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  });

  /* Hull hearts under the score panel. */
  ctx.textAlign = 'left';
  ctx.font = '900 23px ' + LS.FONT;
  ctx.fillStyle = 'rgba(8,42,68,0.85)';
  LS.roundRect(ctx, 1026, 104, 240, 38, 11); ctx.fill();
  ctx.fillStyle = run.hull <= 34 ? '#ff8fa3' : '#ffffff';
  ctx.fillText('HULL ' + Math.max(0, run.hull) + '%', 1044, 131);
  const hearts = Math.ceil(Math.max(0, run.hull) / 34);
  ctx.fillStyle = '#ef476f';
  ctx.font = '900 27px ' + LS.FONT;
  ctx.fillText('\u2665'.repeat(hearts) + '\u2661'.repeat(Math.max(0, 3 - hearts)), 1162, 132);
};

LS.drawGustBanner = function (ctx) {
  const run = LS.state.run;
  if (run.gust.phase === 'calm') return;
  const warning = run.gust.phase === 'warning';
  const up = run.gust.dir < 0;
  const w = 640, x = (LS.W - w) / 2, y = 108;
  ctx.fillStyle = warning ? 'rgba(193,18,31,0.94)' : 'rgba(90,24,154,0.94)';
  LS.roundRect(ctx, x, y, w, 62, 16); ctx.fill();
  ctx.strokeStyle = '#ffe66d'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '900 31px ' + LS.FONT;
  const arrow = up ? '\u25b2\u25b2' : '\u25bc\u25bc';
  const text = warning
    ? arrow + ' GUST ' + (up ? 'UPDRAUGHT' : 'DOWNDRAUGHT') + ' IN '
      + Math.max(0, run.gust.timer).toFixed(1) + 's ' + arrow
    : arrow + ' GUST ' + (up ? 'LIFTING YOU' : 'PUSHING YOU DOWN') + ' ' + arrow;
  ctx.fillText(text, LS.W / 2, y + 34);
  ctx.font = '800 20px ' + LS.FONT;
  ctx.fillStyle = '#ffe66d';
  ctx.fillText(up ? 'Decision: dive early, or ride it through the ring'
    : 'Decision: climb early, or drop under the kite line', LS.W / 2, y + 56);
};

LS.drawNarrative = function (ctx) {
  const run = LS.state.run;
  ctx.font = '800 26px ' + LS.FONT;
  const w = Math.min(1120, ctx.measureText(run.narrative).width + 56);
  const x = (LS.W - w) / 2, y = 694;
  ctx.fillStyle = 'rgba(8,42,68,0.9)';
  LS.roundRect(ctx, x, y, w, 44, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,102,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(run.narrative, LS.W / 2, y + 31);
};

LS.drawPlay = function (ctx) {
  const state = LS.state;
  const run = state.run;
  LS.drawSky(ctx, state.course, run.worldX, state.t);

  const runwayX = run.finishX - run.worldX + LS.PLANE_X;
  if (runwayX > -620 && runwayX < LS.W + 80) LS.drawRunway(ctx, runwayX);

  const next = LS.nextGate(run);
  run.cans.forEach(function (can) {
    const x = can.x - run.worldX + LS.PLANE_X;
    if (x > -90 && x < LS.W + 90) LS.drawFuelCan(ctx, can, x, state.t);
  });
  run.obstacles.forEach(function (ob) {
    const x = ob.x - run.worldX + LS.PLANE_X;
    if (x > -130 && x < LS.W + 130) LS.drawObstacle(ctx, ob, x, state.t);
  });
  run.gates.forEach(function (gate) {
    const x = gate.x - run.worldX + LS.PLANE_X;
    if (x > -170 && x < LS.W + 170) {
      LS.drawGate(ctx, gate, x, state.t, gate === next);
    }
  });

  /* Dotted ideal line from the nose to the next ring. */
  if (next) {
    const gx = next.x - run.worldX + LS.PLANE_X;
    if (gx > LS.PLANE_X + 150 && gx < LS.W + 60) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,230,109,0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([4, 16]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(LS.PLANE_X + 140, run.y);
      ctx.quadraticCurveTo((LS.PLANE_X + gx) / 2, (run.y + next.y) / 2 - 26, gx - next.r - 8, next.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  LS.drawPlane(ctx, state.plane, LS.PLANE_X, run.y, run.pitch, 1.06, state.t, run.invuln > 0);
  LS.drawHud(ctx);
  LS.drawGustBanner(ctx);
  LS.drawNarrative(ctx);
  LS.contentBand(ctx);
};

LS.drawTitle = function (ctx) {
  const state = LS.state;
  const course = LS.COURSES[0];
  LS.drawSky(ctx, course, state.t * 46, state.t, false);
  const plane = LS.PLANES[state.progress.planeIndex] || LS.PLANES[0];
  LS.drawPlane(ctx, plane, 918, 300 + Math.sin(state.t * 1.3) * 10,
    Math.sin(state.t * 1.3) * 0.05, 1.22, state.t, false);
  const gate = { n: 7, y: 300, r: 80, state: 'open' };
  LS.drawGate(ctx, gate, 1168, state.t, true);

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(8,42,68,0.9)';
  LS.roundRect(ctx, 44, 40, 700, 218, 22); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffe66d';
  ctx.font = '900 92px ' + LS.FONT;
  ctx.fillText('LANTERN', 74, 138);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SKIES', 74, 232);
  ctx.font = '800 25px ' + LS.FONT;
  ctx.fillStyle = '#9fd8ef';
  ctx.fillText('Thread rings. Dodge kites.', 428, 228);

  /* Pilot portrait line: who is flying and what she thinks of the sky. */
  LS.panel(ctx, 44, 276, 700, 86);
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 25px ' + LS.FONT;
  ctx.fillText('PILOT MEI \u00b7 ' + plane.name.toUpperCase(), 70, 312);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 23px ' + LS.FONT;
  ctx.fillText('\u201cDawn, rings lit, tea still warm. Easy does it.\u201d', 70, 346);

  ctx.font = '800 21px ' + LS.FONT;
  ctx.fillStyle = 'rgba(8,42,68,0.88)';
  LS.roundRect(ctx, 44, 378, 700, 52, 14); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText('HOLD Space / mouse = climb \u00b7 release = dive \u00b7 A/D throttle \u00b7 M mute', 66, 412);

  LS.button(ctx, 44, 448, 330, 62, 'HANGAR \u00b7 6 PLANES', function () {
    state.screen = 'hangar';
  }, '#5a189a');
  const unlockedCount = LS.unlockedPlanes().filter(Boolean).length;
  ctx.font = '800 24px ' + LS.FONT;
  ctx.fillStyle = 'rgba(8,42,68,0.88)';
  LS.roundRect(ctx, 394, 448, 350, 62, 14); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(unlockedCount + '/6 planes \u00b7 '
    + state.progress.totalGates + ' gates threaded', 569, 487);
  ctx.textAlign = 'left';

  /* Course cards: three courses plus the daily, all flyable from here. */
  const courses = LS.ALL_COURSES();
  courses.forEach(function (c, i) {
    const x = 44 + i * 306, y = 534, w = 286, h = 196;
    const best = state.progress.best[c.id];
    LS.panel(ctx, x, y, w, h, i === 3 ? 'rgba(90,24,154,0.92)' : 'rgba(8,42,68,0.92)');
    ctx.fillStyle = '#ffe66d';
    ctx.font = '900 ' + (i === 3 ? 26 : 31) + 'px ' + LS.FONT;
    ctx.fillText(c.name, x + 20, y + 44);
    ctx.fillStyle = '#9fd8ef';
    ctx.font = '700 18px ' + LS.FONT;
    ctx.fillText(c.sub, x + 20, y + 74);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 23px ' + LS.FONT;
    ctx.fillText('10 gates \u00b7 ring ' + c.ringR + 'px', x + 20, y + 108);
    const stars = i === 3 ? 2 : i + 1;
    ctx.fillStyle = '#ffb703';
    ctx.font = '900 28px ' + LS.FONT;
    ctx.fillText('\u2605'.repeat(stars) + '\u2606'.repeat(3 - stars)
      + '  gusts /' + c.gustEvery + 's', x + 20, y + 142);
    ctx.fillStyle = best ? '#06d6a0' : '#cbd5e1';
    ctx.font = '800 22px ' + LS.FONT;
    ctx.fillText(best ? 'Best ' + best.grade + ' \u00b7 ' + best.score + ' pts'
      : 'No landing yet — be first', x + 20, y + 176);
    state.buttons.push({
      x: x, y: y, w: w, h: h,
      action: (function (index) {
        return function () { LS.startCourse(index); };
      })(i)
    });
  });
  LS.contentBand(ctx);
};

LS.statBar = function (ctx, x, y, label, value, max, colour) {
  ctx.fillStyle = '#9fd8ef';
  ctx.font = '800 18px ' + LS.FONT;
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 6);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  LS.roundRect(ctx, x + 52, y - 11, 128, 18, 7); ctx.fill();
  ctx.fillStyle = colour;
  LS.roundRect(ctx, x + 52, y - 11, Math.max(14, 128 * value / max), 18, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px ' + LS.FONT;
  ctx.fillText(String(value), x + 190, y + 6);
};

LS.drawHangar = function (ctx) {
  const state = LS.state;
  LS.drawSky(ctx, LS.COURSES[1], 420, state.t, false);
  ctx.fillStyle = 'rgba(8,30,52,0.45)';
  ctx.fillRect(0, 0, LS.W, LS.H - 52);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px ' + LS.FONT;
  ctx.fillText('THE HANGAR', 44, 70);
  ctx.fillStyle = '#ffe66d';
  ctx.font = '800 25px ' + LS.FONT;
  ctx.fillText('Six aircraft \u00b7 speed, agility and tank differ \u00b7 click an unlocked plane to fly her', 44, 106);
  LS.button(ctx, 1056, 26, 180, 56, '\u2190 TITLE', function () {
    state.screen = 'title';
  }, '#264653');

  const unlocked = LS.unlockedPlanes();
  LS.PLANES.forEach(function (plane, i) {
    const x = 44 + (i % 3) * 408, y = 128 + Math.floor(i / 3) * 298;
    const w = 388, h = 282;
    const selected = state.progress.planeIndex === i;
    LS.panel(ctx, x, y, w, h, selected ? 'rgba(20,83,45,0.94)' : 'rgba(8,42,68,0.94)');
    if (selected) {
      ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 6;
      LS.roundRect(ctx, x, y, w, h, 16); ctx.stroke();
    }
    ctx.globalAlpha = unlocked[i] ? 1 : 0.72;
    LS.drawPlane(ctx, plane, x + 188, y + 84, 0, 0.78, state.t, false);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe66d';
    ctx.font = '900 29px ' + LS.FONT;
    ctx.fillText(plane.name, x + 22, y + 166);
    ctx.fillStyle = '#9fd8ef';
    ctx.font = '800 20px ' + LS.FONT;
    ctx.fillText(plane.role.toUpperCase(), x + 22, y + 194);
    LS.statBar(ctx, x + 22, y + 216, 'SPD', Math.round(plane.speed * 100), 130, '#4cc9f0');
    LS.statBar(ctx, x + 22, y + 240, 'AGI', Math.round(plane.agility * 100), 130, '#06d6a0');
    /* Tank sits beside the speed bar; unlock state owns the last row. */
    ctx.fillStyle = '#9fd8ef';
    ctx.font = '800 18px ' + LS.FONT;
    ctx.fillText('TANK', x + 252, y + 222);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px ' + LS.FONT;
    ctx.fillText(String(plane.tank), x + 322, y + 224);
    ctx.font = '800 19px ' + LS.FONT;
    ctx.fillStyle = selected ? '#06d6a0' : unlocked[i] ? '#ffd166' : '#ff8fa3';
    const status = selected ? '\u2713 FLYING THIS ONE'
      : unlocked[i] ? 'UNLOCKED \u00b7 CLICK TO SELECT'
      : '\u{1F512} ' + plane.unlockText;
    ctx.fillText(status, x + 22, y + 272);
    if (unlocked[i]) {
      state.buttons.push({
        x: x, y: y, w: w, h: h,
        action: (function (index) {
          return function () {
            state.progress.planeIndex = index;
            LS.saveProgress();
          };
        })(i)
      });
    }
  });
  LS.contentBand(ctx);
};

LS.drawResult = function (ctx, cleared) {
  const state = LS.state;
  const run = state.run;
  LS.drawSky(ctx, state.course, run.worldX, state.t);
  if (cleared) LS.drawRunway(ctx, 26);
  LS.drawPlane(ctx, state.plane, 300, cleared ? LS.SEA_Y - 66 : LS.SEA_Y - 18,
    cleared ? 0 : 0.16, 1.05, state.t, false);
  if (!cleared) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 5;
    [0, 1, 2].forEach(function (i) {
      ctx.beginPath();
      ctx.ellipse(300, LS.SEA_Y + 16 + i * 16, 150 + i * 52, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  const x = 520, y = 58, w = 716, h = 612;
  LS.panel(ctx, x, y, w, h, 'rgba(8,42,68,0.95)');
  ctx.textAlign = 'left';
  ctx.fillStyle = cleared ? '#06d6a0' : '#ff8fa3';
  ctx.font = '900 58px ' + LS.FONT;
  ctx.fillText(cleared ? 'LANDED! \u2713' : 'DITCHED \u2717', x + 36, y + 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 25px ' + LS.FONT;
  ctx.fillText(state.course.name + ' \u00b7 ' + state.plane.name, x + 36, y + 110);
  if (!cleared) {
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 23px ' + LS.FONT;
    ctx.fillText(run.crashReason, x + 36, y + 144);
  }

  /* Grade medallion. */
  const gx = x + w - 104, gy = y + 92;
  ctx.fillStyle = run.grade === 'S' ? '#ffb703' : run.grade === 'A' ? '#06d6a0' : '#4cc9f0';
  ctx.beginPath(); ctx.arc(gx, gy, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#08304a';
  ctx.textAlign = 'center';
  ctx.font = '900 72px ' + LS.FONT;
  ctx.fillText(run.grade, gx, gy + 26);
  ctx.font = '800 18px ' + LS.FONT;
  ctx.fillText('GRADE', gx, gy + 52);

  const stats = [
    ['GATES THREADED', run.threaded + ' / 10'],
    ['COMBO PEAK', '\u00d7' + Math.max(1, run.comboPeak)],
    ['SCORE', String(run.score)],
    ['FLIGHT TIME', run.time.toFixed(1) + 's'],
    ['HULL LEFT', Math.max(0, run.hull) + '%'],
    ['FUEL LEFT', Math.max(0, Math.round(run.fuel))]
  ];
  stats.forEach(function (pair, i) {
    const sx = x + 36 + (i % 3) * 222;
    const sy = y + 176 + Math.floor(i / 3) * 112;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    LS.roundRect(ctx, sx, sy, 204, 94, 14); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9fd8ef';
    ctx.font = '800 18px ' + LS.FONT;
    ctx.fillText(pair[0], sx + 102, sy + 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 42px ' + LS.FONT;
    ctx.fillText(pair[1], sx + 102, sy + 78);
  });

  /* Win and lose, side by side: the sortie loop in one strip. */
  const stripY = y + 404;
  ctx.fillStyle = 'rgba(6,214,160,0.22)';
  LS.roundRect(ctx, x + 36, stripY, 316, 96, 14); ctx.fill();
  ctx.fillStyle = 'rgba(230,57,70,0.22)';
  LS.roundRect(ctx, x + 368, stripY, 312, 96, 14); ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#06d6a0';
  ctx.font = '900 23px ' + LS.FONT;
  ctx.fillText('\u2713 LAND: hull + fuel bonus', x + 54, stripY + 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 21px ' + LS.FONT;
  ctx.fillText('grade S/A/B/C recorded,', x + 54, stripY + 66);
  ctx.fillText('new planes unlock', x + 54, stripY + 90);
  ctx.fillStyle = '#ff8fa3';
  ctx.font = '900 23px ' + LS.FONT;
  ctx.fillText('\u2717 CRASH: hull 0 \u00b7 fuel 0', x + 386, stripY + 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 21px ' + LS.FONT;
  ctx.fillText('rescue boat, combo lost,', x + 386, stripY + 66);
  ctx.fillText('same seed \u2014 fly it again', x + 386, stripY + 90);

  if (state.newlyUnlocked.length) {
    ctx.fillStyle = '#ffe66d';
    ctx.font = '900 26px ' + LS.FONT;
    ctx.textAlign = 'center';
    ctx.fillText('\u2605 NEW PLANE UNLOCKED: ' + state.newlyUnlocked.join(', ') + ' \u2605',
      x + w / 2, stripY + 128);
  }

  LS.button(ctx, x + 36, y + h - 62, 300, 54, 'FLY AGAIN', function () {
    LS.startCourse(state.courseIndex);
  });
  LS.button(ctx, x + 356, y + h - 62, 150, 54, 'HANGAR', function () {
    state.screen = 'hangar';
  }, '#5a189a');
  LS.button(ctx, x + 522, y + h - 62, 158, 54, 'TITLE', function () {
    state.screen = 'title';
  }, '#264653');
  LS.contentBand(ctx);
};

LS.render = function (ctx) {
  LS.state.buttons = [];
  const screen = LS.state.screen;
  if (screen === 'play') LS.drawPlay(ctx);
  else if (screen === 'hangar') LS.drawHangar(ctx);
  else if (screen === 'clear') LS.drawResult(ctx, true);
  else if (screen === 'crash') LS.drawResult(ctx, false);
  else LS.drawTitle(ctx);
};
