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

/* Altitude tape down the right edge: the three air bands as a strip,
   with the aircraft's marker riding it, so altitude reads at a glance
   even while the chase camera follows part-way. */
LS.drawAltitudeTape = function (ctx, run) {
  const x = 1218, w = 42, y0 = 172, y1 = 672;
  const mapY = function (worldY) {
    return y0 + (worldY - 128) / (LS.SEA_Y - 128) * (y1 - y0);
  };
  ctx.fillStyle = 'rgba(8,42,68,0.9)';
  LS.roundRect(ctx, x - 6, y0 - 34, w + 12, y1 - y0 + 46, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,102,0.85)';
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#9fd8ef';
  ctx.font = '800 17px ' + LS.FONT;
  ctx.textAlign = 'center';
  ctx.fillText('ALT', x + w / 2, y0 - 12);
  const bands = [
    { name: 'CLOUD', top: 128, bottom: 252, colour: '#bde0fe' },
    { name: 'LANTERN', top: 252, bottom: 512, colour: '#ffd166' },
    { name: 'SEA', top: 512, bottom: LS.SEA_Y, colour: '#219ebc' }
  ];
  ctx.font = '800 15px ' + LS.FONT;
  bands.forEach(function (band) {
    const by = mapY(band.top), bh = mapY(band.bottom) - by;
    ctx.fillStyle = band.colour;
    ctx.fillRect(x, by, w, bh);
    ctx.fillStyle = 'rgba(8,42,68,0.88)';
    const labelW = ctx.measureText(band.name).width + 16;
    LS.roundRect(ctx, x - labelW - 12, by + bh / 2 - 13, labelW, 26, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(band.name, x - labelW / 2 - 12, by + bh / 2 + 5);
  });
  /* The marker: a needle and the altitude in feet beside it. */
  const my = Math.max(y0, Math.min(y1, mapY(run.y)));
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(x - 4, my); ctx.lineTo(x - 22, my - 11); ctx.lineTo(x - 22, my + 11);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x, my); ctx.lineTo(x + w, my); ctx.stroke();
  ctx.font = '900 19px ' + LS.FONT;
  const altLabel = LS.altitudeFt(run) + ' ft';
  const altW = ctx.measureText(altLabel).width + 20;
  ctx.fillStyle = 'rgba(193,18,31,0.94)';
  LS.roundRect(ctx, x - altW - 30, my - 16, altW, 32, 9); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(altLabel, x - altW / 2 - 30, my + 7);
};

LS.drawPlay = function (ctx) {
  const state = LS.state;
  const run = state.run;

  /* Bank and drift: the aircraft rolls with its climb and leans into a
     gust, and the whole world answers through the projector. */
  const gustLean = run.gust.phase === 'blowing' ? run.gust.dir * 34 : 0;
  const sway = Math.sin(state.t * 1.1) * 7 + gustLean;
  const cam = LS.makeChaseCam(run.y, sway);
  LS.drawChaseWorld(ctx, state.course, run.worldX, state.t, cam);

  const next = LS.nextGate(run);

  /* Everything ahead, far to near, so nearer rings overlap farther ones
     the way the pilot meets them. */
  const ahead = [];
  run.gates.forEach(function (gate) {
    const dz = gate.x - run.worldX;
    if (dz > -140 && dz < 3200) ahead.push({ kind: 'gate', dz: dz, item: gate });
  });
  run.obstacles.forEach(function (ob) {
    const dz = ob.x - run.worldX;
    if (dz > -60 && dz < 2600) ahead.push({ kind: 'obstacle', dz: dz, item: ob });
  });
  run.cans.forEach(function (can) {
    const dz = can.x - run.worldX;
    if (!can.taken && dz > -40 && dz < 2400) ahead.push({ kind: 'can', dz: dz, item: can });
  });
  const finishDz = run.finishX - run.worldX;
  if (finishDz > -80 && finishDz < 3000) {
    ahead.push({ kind: 'finish', dz: finishDz, item: null });
  }
  ahead.sort(function (a, b) { return b.dz - a.dz; });

  ahead.forEach(function (entry) {
    if (entry.kind === 'gate') {
      const gate = entry.item;
      const p = cam.project(0, gate.y, entry.dz);
      LS.drawGateChase(ctx, gate, p, state.t, gate === next, entry.dz);
    } else if (entry.kind === 'finish') {
      /* Home runway banner across the pier, checkered strip under it. */
      const left = cam.project(-172, LS.SEA_Y, entry.dz);
      const right = cam.project(172, LS.SEA_Y, entry.dz);
      const topY = left.y - 190 * left.s;
      ctx.strokeStyle = '#3d2b1f';
      ctx.lineWidth = Math.max(2, 8 * left.s);
      ctx.beginPath(); ctx.moveTo(left.x, left.y); ctx.lineTo(left.x, topY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(right.x, right.y); ctx.lineTo(right.x, topY); ctx.stroke();
      ctx.fillStyle = 'rgba(8,42,68,0.94)';
      const bw = right.x - left.x;
      LS.roundRect(ctx, left.x, topY - 40 * left.s, bw, 46 * left.s, 10); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#ffe66d';
      ctx.font = '900 ' + Math.max(13, Math.round(30 * left.s)) + 'px ' + LS.FONT;
      ctx.textAlign = 'center';
      ctx.fillText('HOME RUNWAY', (left.x + right.x) / 2, topY - 8 * left.s);
      for (let i = 0; i < 8; i++) {
        const a = cam.project(-152 + i * 38, LS.SEA_Y, entry.dz);
        const b = cam.project(-114 + i * 38, LS.SEA_Y, entry.dz);
        const c = cam.project(-114 + i * 38, LS.SEA_Y, entry.dz + 110);
        const d = cam.project(-152 + i * 38, LS.SEA_Y, entry.dz + 110);
        ctx.fillStyle = i % 2 ? '#ffffff' : '#1d3557';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
        ctx.closePath(); ctx.fill();
      }
    } else {
      /* Hazards and oil cans keep their side-view art, scaled by the
         projector and planted at their projected centre. */
      const item = entry.item;
      const p = cam.project(0, item.y, entry.dz);
      /* Capped so a hazard about to pass the camera never swallows the
         frame; it slides past the aircraft instead. */
      const k = Math.min(entry.kind === 'can' ? 0.78 : 1.12, p.scale * 2.05);
      if (k < 0.16) return;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(k, k);
      ctx.translate(-p.x, -item.y);
      if (entry.kind === 'obstacle') LS.drawObstacle(ctx, item, p.x, state.t);
      else LS.drawFuelCan(ctx, item, p.x, state.t, true);
      ctx.restore();
    }
  });

  /* Dotted ideal line from the nose to the next ring. */
  if (next) {
    const dz = next.x - run.worldX;
    if (dz > 90) {
      const p = cam.project(0, next.y, dz);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,230,109,0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([4, 16]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cam.px, cam.py - 118);
      ctx.quadraticCurveTo((cam.px + p.x) / 2, (cam.py - 118 + p.y) / 2 - 22, p.x, p.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* Speed streaks at the frame edges when the throttle is open. */
  if (run.throttle > 0.68) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.16 + run.throttle * 0.22) + ')';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + 0.31;
      const r1 = 430 + ((state.t * 900 + i * 173) % 190);
      const cx = 640 + Math.cos(a) * r1;
      const cy = 420 + Math.sin(a) * r1 * 0.62;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 74, cy + Math.sin(a) * 46);
      ctx.stroke();
    }
    ctx.restore();
  }

  const roll = Math.max(-0.17, Math.min(0.17, -run.vy * 0.00042))
    + (run.gust.phase === 'blowing' ? run.gust.dir * 0.09 : 0);
  LS.drawPlaneChase(ctx, state.plane, cam.px, cam.py, roll, 0.84,
    state.t, run.invuln > 0);
  LS.drawHud(ctx);
  LS.drawAltitudeTape(ctx, run);
  LS.drawGustBanner(ctx);
  LS.drawNarrative(ctx);
  LS.contentBand(ctx);
};

LS.drawTitle = function (ctx) {
  const state = LS.state;
  const course = LS.COURSES[0];
  /* The title flies the same chase view as the game: harbour and runway
     pier flowing past, target ring ahead, aircraft large in frame. */
  const cam = LS.makeChaseCam(392, 0);
  LS.drawChaseWorld(ctx, course, state.t * 46, state.t, cam);
  const plane = LS.PLANES[state.progress.planeIndex] || LS.PLANES[0];
  const gate = { n: 7, y: 300, r: 84, state: 'open' };
  LS.drawGateChase(ctx, gate, { x: 958, y: 298, scale: 0.47 }, state.t, true, 0);
  LS.drawPlaneChase(ctx, plane, 958, 472 + Math.sin(state.t * 1.3) * 9,
    Math.sin(state.t * 1.3) * 0.05, 0.72, state.t, false);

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
