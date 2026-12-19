'use strict';
/* Lantern Skies — the festival sky. Three altitude bands are painted into
   every course so a pilot can read the air at a glance: cloud layer high,
   lantern lane in the middle, harbour sea below. */
var LS = window.LS = window.LS || {};

LS.BANDS = [
  { name: 'CLOUD LAYER', top: 104, bottom: 252 },
  { name: 'LANTERN LANE', top: 252, bottom: 512 },
  { name: 'HARBOUR SEA', top: 512, bottom: LS.SEA_Y }
];

LS.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

LS.drawSky = function (ctx, course, worldX, t, showBands) {
  const grad = ctx.createLinearGradient(0, 0, 0, LS.SEA_Y);
  grad.addColorStop(0, course.sky[0]);
  grad.addColorStop(0.55, course.sky[1]);
  grad.addColorStop(1, course.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LS.W, LS.SEA_Y);

  /* Sun with a soft halo, parked over the harbour mouth. */
  const sunX = 1090 - (worldX * 0.02 % 60), sunY = 168;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255,214,90,0.85)');
  halo.addColorStop(1, 'rgba(255,214,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = course.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.arc(sunX - 13, sunY - 13, 15, 0, Math.PI * 2); ctx.fill();

  LS.drawClouds(ctx, worldX, t);
  LS.drawRidge(ctx, course, worldX);
  LS.drawLanternStrings(ctx, worldX, t);
  LS.drawTown(ctx, course, worldX);
  LS.drawSea(ctx, course, worldX, t);
  if (showBands !== false) LS.drawBandGuides(ctx, course);
};

LS.drawClouds = function (ctx, worldX, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 9; i++) {
    const span = 1560;
    let x = ((i * 397 + 90 - worldX * 0.16) % span + span) % span - 140;
    const y = 128 + (i % 3) * 46 + Math.sin(t * 0.4 + i) * 4;
    const s = 0.75 + (i % 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(x, y, 74 * s, 25 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 46 * s, y + 8 * s, 48 * s, 19 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 50 * s, y + 7 * s, 54 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
};

LS.drawRidge = function (ctx, course, worldX) {
  ctx.fillStyle = course.hill;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, LS.SEA_Y);
  for (let x = 0; x <= LS.W; x += 32) {
    const wx = x + worldX * 0.3;
    const y = 520 - Math.abs(Math.sin(wx * 0.0016)) * 190 - Math.sin(wx * 0.006) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(LS.W, LS.SEA_Y);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  /* Snow-bright ridge caps so the terrain reads as land, not fog. */
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 0; x <= LS.W; x += 32) {
    const wx = x + worldX * 0.3;
    const y = 520 - Math.abs(Math.sin(wx * 0.0016)) * 190 - Math.sin(wx * 0.006) * 26;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
};

LS.drawBandGuides = function (ctx, course) {
  ctx.save();
  ctx.strokeStyle = course.band;
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 12]);
  [252, 512].forEach(function (y) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(LS.W, y); ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.font = '700 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  LS.BANDS.forEach(function (band) {
    const label = band.name;
    const w = ctx.measureText(label).width + 22;
    const labelY = Math.min(band.top + 12, LS.SEA_Y - 46);
    ctx.fillStyle = 'rgba(10,47,74,0.62)';
    LS.roundRect(ctx, 14, labelY, w, 30, 9); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, 25, labelY + 22);
  });
  ctx.restore();
};

/* Festival lantern strings sagging across the middle band. */
LS.drawLanternStrings = function (ctx, worldX, t) {
  const span = 520;
  const offset = -((worldX * 0.55) % span);
  const colours = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ff8fa3'];
  for (let base = offset - span; base < LS.W + span; base += span) {
    ctx.strokeStyle = 'rgba(60,40,20,0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(base, 286);
    ctx.quadraticCurveTo(base + span / 2, 386, base + span, 286);
    ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const f = i / 8;
      const x = base + span * f;
      const y = (1 - f) * (1 - f) * 286 + 2 * (1 - f) * f * 386 + f * f * 286;
      const sway = Math.sin(t * 1.6 + i * 1.3 + base * 0.01) * 3;
      LS.drawLantern(ctx, x + sway, y + 17, 13, colours[i % colours.length]);
    }
  }
};

LS.drawLantern = function (ctx, x, y, r, colour) {
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 2.4);
  glow.addColorStop(0, 'rgba(255,209,102,0.55)');
  glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,10,0.5)';
  ctx.lineWidth = 1.4;
  [-0.45, 0, 0.45].forEach(function (f) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * 0.82 * (1 - Math.abs(f))), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(x - r * 0.34, y - r - 4, r * 0.68, 5);
  ctx.fillRect(x - r * 0.34, y + r - 1, r * 0.68, 5);
  ctx.restore();
};

LS.drawTown = function (ctx, course, worldX) {
  const span = 1480;
  const offset = -((worldX * 0.72) % span);
  const roofs = ['#e4572e', '#c9184a', '#f2a03d', '#2a9d8f', '#5a189a', '#e76f51'];
  for (let base = offset - span; base < LS.W + span; base += span) {
    for (let i = 0; i < 11; i++) {
      const x = base + i * 134 + ((i * 37) % 23);
      const h = 62 + ((i * 53) % 74);
      const w = 86 + ((i * 29) % 30);
      const y = LS.SEA_Y - h;
      ctx.fillStyle = i % 2 ? '#fff7e8' : '#ffe8d6';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = roofs[i % roofs.length];
      ctx.beginPath();
      ctx.moveTo(x - 8, y + 2); ctx.lineTo(x + w / 2, y - 34); ctx.lineTo(x + w + 8, y + 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd60a';
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
        if ((i + r + c) % 3 !== 0) ctx.fillRect(x + 12 + c * (w / 3), y + 16 + r * 30, 15, 19);
      }
      if (i % 3 === 0) LS.drawLantern(ctx, x + w + 16, y - 6, 11, roofs[(i + 2) % roofs.length]);
    }
    /* Lighthouse on the point, striped and lit. */
    const lx = base + 1230;
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = s % 2 ? '#ffffff' : '#e63946';
      ctx.fillRect(lx, LS.SEA_Y - 176 + s * 32, 46, 32);
    }
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(lx - 5, LS.SEA_Y - 196, 56, 22);
    ctx.fillStyle = '#ffe66d';
    ctx.beginPath(); ctx.arc(lx + 23, LS.SEA_Y - 185, 10, 0, Math.PI * 2); ctx.fill();
  }
};

LS.drawSea = function (ctx, course, worldX, t) {
  const grad = ctx.createLinearGradient(0, LS.SEA_Y, 0, LS.H);
  grad.addColorStop(0, course.sea);
  grad.addColorStop(1, course.seaDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, LS.SEA_Y, LS.W, LS.H - LS.SEA_Y);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const span = 1420;
    const x = ((i * 173 - worldX * 0.9) % span + span) % span - 70;
    const y = LS.SEA_Y + 22 + (i % 4) * 27 + Math.sin(t * 2 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 26, y - 7, x + 54, y);
    ctx.stroke();
  }
  /* Festival boats bobbing under the flight path. */
  for (let i = 0; i < 4; i++) {
    const span = 1500;
    const x = ((i * 430 + 180 - worldX * 0.85) % span + span) % span - 110;
    const y = LS.SEA_Y + 44 + (i % 2) * 38 + Math.sin(t * 1.4 + i * 2) * 3;
    ctx.fillStyle = ['#e4572e', '#2a9d8f', '#c9184a', '#f2a03d'][i];
    ctx.beginPath();
    ctx.moveTo(x - 52, y); ctx.lineTo(x + 52, y); ctx.lineTo(x + 34, y + 22); ctx.lineTo(x - 34, y + 22);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 58); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 56); ctx.lineTo(x + 3, y - 6); ctx.lineTo(x + 40, y - 6);
    ctx.closePath(); ctx.fill();
    LS.drawLantern(ctx, x - 30, y - 26, 10, '#ffd166');
    LS.drawLantern(ctx, x + 30, y - 26, 10, '#ef476f');
  }
};

/* The home runway: a lantern-lit strip on the harbour pier. */
LS.drawRunway = function (ctx, x) {
  const y = LS.SEA_Y - 14;
  ctx.fillStyle = '#264653';
  LS.roundRect(ctx, x - 40, y, 560, 30, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i++) ctx.fillRect(x + 6 + i * 76, y + 12, 42, 6);
  for (let i = 0; i < 8; i++) {
    LS.drawLantern(ctx, x - 24 + i * 78, y - 16, 11, i % 2 ? '#ffd166' : '#ef476f');
  }
  ctx.font = '800 25px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('HOME RUNWAY', x + 118, y - 34);
};
