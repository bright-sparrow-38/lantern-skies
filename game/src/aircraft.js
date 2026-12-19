'use strict';
/* Lantern Skies — aircraft art. Each of the six hangar planes is drawn from
   its own colours and proportions: racers sit long and low, freighters deep
   in the belly, the Phoenix wears a crest. The pilot is always in frame. */
var LS = window.LS = window.LS || {};

LS.drawPlane = function (ctx, plane, x, y, pitch, scale, t, invuln) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pitch);
  ctx.scale(scale, scale);
  if (invuln && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.45;

  const long = plane.id === 'comet' ? 1.16 : plane.id === 'albatross' ? 0.94 : 1;
  const deep = plane.id === 'albatross' ? 1.3 : plane.id === 'mackerel' ? 1.18 : 1;

  /* Tail fin and rudder, striped in the trim colour. */
  ctx.fillStyle = plane.trim;
  ctx.beginPath();
  ctx.moveTo(-92 * long, -6);
  ctx.lineTo(-122 * long, -58);
  ctx.quadraticCurveTo(-96 * long, -66, -76 * long, -34);
  ctx.lineTo(-62 * long, -8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(-104 * long, -34); ctx.lineTo(-118 * long, -56);
  ctx.lineTo(-100 * long, -58); ctx.lineTo(-88 * long, -36);
  ctx.closePath(); ctx.fill();
  /* Tailplane. */
  ctx.fillStyle = plane.wing;
  ctx.beginPath();
  ctx.ellipse(-96 * long, 12, 38, 11, -0.18, 0, Math.PI * 2); ctx.fill();

  /* Fuselage: a rounded festival body with a painted belly stripe. */
  const bodyGrad = ctx.createLinearGradient(0, -34 * deep, 0, 34 * deep);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.35, plane.body);
  bodyGrad.addColorStop(1, plane.trim);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-108 * long, 4);
  ctx.quadraticCurveTo(-70 * long, -30 * deep, 6, -32 * deep);
  ctx.quadraticCurveTo(84 * long, -28 * deep, 112 * long, -4);
  ctx.quadraticCurveTo(118 * long, 16 * deep, 66 * long, 27 * deep);
  ctx.quadraticCurveTo(-30, 38 * deep, -88 * long, 22 * deep);
  ctx.quadraticCurveTo(-112 * long, 14, -108 * long, 4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,60,0.35)';
  ctx.lineWidth = 2.5; ctx.stroke();

  /* Portholes along the cabin. */
  ctx.fillStyle = '#123a5c';
  [-52, -26, 34, 58].forEach(function (px) {
    ctx.beginPath(); ctx.arc(px * long, -8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(px * long - 3, -11, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#123a5c';
  });

  /* Main wing, swept and tipped with a festival lantern. */
  ctx.fillStyle = plane.wing;
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.quadraticCurveTo(28, 52, 96, 66);
  ctx.quadraticCurveTo(104, 54, 66, 26);
  ctx.quadraticCurveTo(24, 2, -16, 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,60,0.3)'; ctx.stroke();
  ctx.fillStyle = plane.trim;
  ctx.beginPath();
  ctx.moveTo(62, 42); ctx.quadraticCurveTo(84, 56, 96, 66);
  ctx.quadraticCurveTo(100, 56, 76, 34); ctx.closePath(); ctx.fill();
  LS.drawLantern(ctx, 98, 76, 12, '#ffd166');

  /* Cockpit canopy and the pilot, scarf streaming. */
  ctx.fillStyle = 'rgba(140,220,255,0.9)';
  ctx.beginPath();
  ctx.ellipse(10, -30 * deep, 34, 19, -0.08, Math.PI, Math.PI * 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = plane.trim; ctx.lineWidth = 3; ctx.stroke();
  const flutter = Math.sin(t * 11) * 6;
  ctx.fillStyle = plane.scarf;
  ctx.beginPath();
  ctx.moveTo(-4, -38 * deep);
  ctx.quadraticCurveTo(-44, -46 * deep + flutter, -78, -34 * deep + flutter * 1.6);
  ctx.quadraticCurveTo(-44, -28 * deep + flutter, -6, -28 * deep);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffcf9f';
  ctx.beginPath(); ctx.arc(12, -40 * deep, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath(); ctx.arc(12, -46 * deep, 14, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.fillStyle = plane.trim;
  ctx.fillRect(-2, -52 * deep, 29, 7);
  ctx.fillStyle = '#123a5c';
  ctx.beginPath(); ctx.arc(18, -40 * deep, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#123a5c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(17, -34 * deep, 6, 0.15, Math.PI * 0.62); ctx.stroke();
  /* Goggles strap. */
  ctx.strokeStyle = '#123a5c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -43 * deep); ctx.lineTo(26, -43 * deep); ctx.stroke();

  if (plane.id === 'phoenix') {
    ctx.fillStyle = '#ffb703';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-8 + i * 9, -54 * deep);
      ctx.lineTo(-2 + i * 9, -76 * deep - i * 4);
      ctx.lineTo(4 + i * 9, -54 * deep);
      ctx.closePath(); ctx.fill();
    }
  }

  /* Nose cone and spinning propeller disc. */
  ctx.fillStyle = plane.trim;
  ctx.beginPath();
  ctx.ellipse(112 * long, 2, 17, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(128 * long, 2);
  ctx.fillStyle = 'rgba(240,248,255,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 58, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(t * 34);
  ctx.fillStyle = 'rgba(70,45,20,0.85)';
  ctx.beginPath(); ctx.ellipse(0, -34, 7, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 34, 7, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(128 * long, 2, 8, 0, Math.PI * 2); ctx.fill();

  /* Fixed gear with festival spats. */
  ctx.strokeStyle = '#264653'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(38, 30 * deep); ctx.lineTo(46, 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-38, 30 * deep); ctx.lineTo(-32, 50); ctx.stroke();
  ctx.fillStyle = '#1d3557';
  ctx.beginPath(); ctx.arc(48, 56, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-30, 54, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(48, 56, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-30, 54, 4, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

/* A lantern gate: the target ring, numbered, with its thread state. */
LS.drawGate = function (ctx, gate, x, t, isNext) {
  const r = gate.r;
  ctx.save();
  ctx.translate(x, gate.y);
  if (gate.state === 'threaded') ctx.globalAlpha = 0.55;
  const ringColour = gate.state === 'threaded' ? '#06d6a0'
    : gate.state === 'missed' ? '#9aa5b1' : isNext ? '#ffb703' : '#ef476f';
  if (isNext && gate.state === 'open') {
    const pulse = 1 + Math.sin(t * 5) * 0.045;
    ctx.strokeStyle = 'rgba(255,183,3,0.4)';
    ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(0, 0, r * pulse, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = ringColour;
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, r - 9, 0, Math.PI * 2); ctx.stroke();
  /* Lanterns studded around the ring. */
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + t * 0.12;
    LS.drawLantern(ctx, Math.cos(a) * r, Math.sin(a) * r, 13,
      ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'][i % 4]);
  }
  /* Centre boss carries the gate number; threaded gates earn a tick. */
  ctx.fillStyle = 'rgba(10,47,74,0.88)';
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = ringColour; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  if (gate.state === 'threaded') {
    ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-15, 1); ctx.lineTo(-4, 13); ctx.lineTo(17, -13);
    ctx.stroke();
  } else if (gate.state === 'missed') {
    ctx.font = '900 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('\u00d7', 0, 12);
  } else {
    ctx.font = '900 36px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(String(gate.n), 0, 13);
  }
  ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(10,47,74,0.9)';
  const label = 'GATE ' + gate.n;
  const w = ctx.measureText(label).width + 24;
  LS.roundRect(ctx, -w / 2, -r - 48, w, 32, 10); ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.fillText(label, 0, -r - 25);
  ctx.restore();
};

LS.drawObstacle = function (ctx, ob, x, t) {
  ctx.save();
  ctx.translate(x, ob.y);
  if (ob.type === 'lantern') {
    /* A runaway sky lantern, big enough to respect. */
    LS.drawLantern(ctx, 0, Math.sin(t * 1.8 + ob.phase) * 7, 42, '#ff8fa3');
    ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,47,74,0.85)';
    LS.roundRect(ctx, -62, 52, 124, 27, 9); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('SKY LANTERN', 0, 71);
  } else if (ob.type === 'kite') {
    const sway = Math.sin(t * 2.2 + ob.phase) * 10;
    ctx.translate(sway, Math.cos(t * 1.7 + ob.phase) * 8);
    ctx.rotate(Math.sin(t * 1.4 + ob.phase) * 0.22);
    ctx.fillStyle = '#c9184a';
    ctx.beginPath();
    ctx.moveTo(0, -58); ctx.lineTo(44, 0); ctx.lineTo(0, 66); ctx.lineTo(-44, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(0, -58); ctx.lineTo(44, 0); ctx.lineTo(0, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#118ab2';
    ctx.beginPath();
    ctx.moveTo(0, 66); ctx.lineTo(-44, 0); ctx.lineTo(0, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, 66); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(44, 0); ctx.stroke();
    /* Ribbon tail. */
    ctx.strokeStyle = '#5a189a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 66);
    ctx.quadraticCurveTo(-24, 104, 8, 138); ctx.stroke();
    ['#ef476f', '#ffd166', '#06d6a0'].forEach(function (c, i) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(-8 + i * 7, 92 + i * 22, 13, 7, 0.6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,47,74,0.85)';
    LS.roundRect(ctx, -40, -96, 80, 27, 9); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('KITE', 0, -77);
  } else {
    /* Harbour watch-tower rising from the sea. */
    const top = ob.y - LS.SEA_Y;
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath();
    ctx.moveTo(-40, -top); ctx.lineTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(40, -top);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a1887f';
    for (let y = -top + 26; y < -8; y += 34) ctx.fillRect(-34, y, 68, 5);
    ctx.fillStyle = '#264653';
    ctx.fillRect(-52, -top - 16, 104, 20);
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.moveTo(-60, -top - 14); ctx.lineTo(0, -top - 62); ctx.lineTo(60, -top - 14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe66d';
    ctx.fillRect(-15, -top + 8, 30, 34);
    LS.drawLantern(ctx, -58, -top + 6, 13, '#ffd166');
    LS.drawLantern(ctx, 58, -top + 6, 13, '#ef476f');
    ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,47,74,0.85)';
    LS.roundRect(ctx, -48, -top - 98, 96, 27, 9); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('TOWER', 0, -top - 79);
  }
  ctx.restore();
};

LS.drawFuelCan = function (ctx, can, x, t) {
  if (can.taken) return;
  const bob = Math.sin(t * 2.6 + can.phase) * 6;
  ctx.save();
  ctx.translate(x, can.y + bob);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
  glow.addColorStop(0, 'rgba(255,209,102,0.75)');
  glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e63946';
  LS.roundRect(ctx, -24, -30, 48, 62, 9); ctx.fill();
  ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-24, -8, 48, 15);
  ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-14, -30); ctx.lineTo(-14, -42); ctx.lineTo(14, -42); ctx.lineTo(14, -30); ctx.stroke();
  ctx.fillStyle = '#7f1d1d';
  ctx.font = '900 21px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, 4);
  ctx.fillStyle = 'rgba(10,47,74,0.88)';
  LS.roundRect(ctx, -52, 40, 104, 28, 9); ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.font = '800 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('+ FUEL', 0, 60);
  ctx.restore();
};
