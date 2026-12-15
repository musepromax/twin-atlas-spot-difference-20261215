// The six atlas plates. Each scene is one procedural illustration drawn in
// 600x560 plate space. The left panel renders with no variant flags, the
// right panel with every difference id flagged; the draw code branches only
// on those flags, so the twins are identical except for the listed changes.

import {
  rngFor, rr, fillRR, circ, ell, poly, line, skyGrad, glow, cloud, stars,
  pine, roundTree, person, cat, lantern, bunting, signBoard, windowLit,
  bird, sparkle, plateFinish,
} from './art.js';

const PW = 600;
const PH = 560;
const FLAG_COLORS = ['#ff5a3c', '#ffb340', '#3ecf9a', '#4aa8d8', '#f4ead3', '#e86aa8'];

function shadow(ctx, x, y, rx, ry = 8) {
  ell(ctx, x, y, rx, ry, 'rgba(10,20,28,0.22)');
}

function crate(ctx, x, y, s, tone = '#a9764a') {
  fillRR(ctx, x, y, s, s, 3, tone);
  ctx.strokeStyle = 'rgba(70,45,25,0.55)';
  ctx.lineWidth = 2.4;
  rr(ctx, x + 2, y + 2, s - 4, s - 4, 2);
  ctx.stroke();
  line(ctx, x + 3, y + 3, x + s - 3, y + s - 3, 'rgba(70,45,25,0.4)', 2.2);
  line(ctx, x + s - 3, y + 3, x + 3, y + s - 3, 'rgba(70,45,25,0.4)', 2.2);
}

function barrel(ctx, x, y, s, tone = '#8a5f3d') {
  ell(ctx, x, y - s, s * 0.34, s * 0.10, '#b08256');
  fillRR(ctx, x - s * 0.34, y - s, s * 0.68, s, s * 0.16, tone);
  ell(ctx, x, y - s, s * 0.34, s * 0.10, '#c49a6b');
  for (const f of [0.22, 0.55, 0.85]) {
    ctx.strokeStyle = 'rgba(50,32,18,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y - s * f, s * 0.345, s * 0.07, 0, 0, Math.PI);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- harbor
function drawHarbor(ctx, v) {
  const has = (id) => v.has(id);
  skyGrad(ctx, PW, PH, [[0, '#31597a'], [0.34, '#7d8fa8'], [0.52, '#e8906f'], [0.60, '#ffd9a0'], [0.62, '#f7c489']]);
  glow(ctx, 428, 300, 150, 'rgba(255,205,130,0.95)', 0.75);
  circ(ctx, 428, 302, 36, '#fff3cf');
  circ(ctx, 428, 302, 29, '#ffe9ae');
  cloud(ctx, 110, 78, 1.05, 'rgba(255,226,205,0.85)');
  cloud(ctx, 300, 52, 0.8, 'rgba(240,220,215,0.7)');
  cloud(ctx, 505, 96, 0.9, 'rgba(255,214,190,0.8)');
  cloud(ctx, 205, 128, 0.62, 'rgba(255,232,214,0.65)');
  // distant headland + far shore
  poly(ctx, [[0, 318], [90, 262], [185, 296], [260, 318]], '#4a6076');
  poly(ctx, [[0, 318], [90, 262], [150, 300], [0, 318]], '#5b7288');
  // gulls (one is a difference)
  bird(ctx, 120, 150, 13, '#2c4256');
  bird(ctx, 262, 104, 10, '#2c4256');
  bird(ctx, 352, 158, 12, '#33495e');
  if (!has('gull')) bird(ctx, 186, 92, 15, '#22384c');
  bird(ctx, 470, 176, 9, '#33495e');
  // water
  const wg = ctx.createLinearGradient(0, 318, 0, 478);
  wg.addColorStop(0, '#e9a878');
  wg.addColorStop(0.18, '#5d8aa3');
  wg.addColorStop(1, '#1e5a74');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 318, PW, 162);
  const wrng = rngFor(101, 5);
  for (let i = 0; i < 84; i++) {
    const y = 326 + wrng() * 146;
    const x = wrng() * PW;
    const len = 8 + wrng() * 30 * (0.4 + (y - 318) / 160);
    const nearSun = Math.abs(x - 428) < 52;
    ctx.globalAlpha = nearSun ? 0.5 : 0.2;
    line(ctx, x, y, x + len, y, nearSun ? '#ffd98a' : '#cfe6ef', 2.2);
  }
  ctx.globalAlpha = 1;
  // shore houses, left
  const houses = [
    [18, 252, 52, 66, '#c96f52', '#7a3f33'],
    [66, 238, 58, 80, '#e0b184', '#8a4a3a'],
    [120, 256, 50, 62, '#7fa3a8', '#47656e'],
    [166, 246, 44, 72, '#d98d68', '#7a4636'],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    fillRR(ctx, x, y, w, h, 2, wall);
    poly(ctx, [[x - 5, y + 2], [x + w / 2, y - 24], [x + w + 5, y + 2]], roof);
    windowLit(ctx, x + w * 0.30, y + 22, 13, 17, true);
    windowLit(ctx, x + w * 0.72, y + 22, 13, 17, x !== 66);
    fillRR(ctx, x + w / 2 - 7, y + h - 26, 14, 26, 2, '#4c3428');
  }
  // the difference window: top-right window of the tall house
  windowLit(ctx, 66 + 58 * 0.72, 238 + 22, 13, 17, !has('window'));
  fillRR(ctx, 0, 316, 224, 10, 3, '#5d4a3a');
  // lighthouse on rocks, right
  poly(ctx, [[452, 392], [486, 344], [548, 338], [584, 392], [600, 392], [600, 430], [440, 430]], '#46586a');
  poly(ctx, [[486, 344], [548, 338], [566, 392], [470, 392]], '#5a7186');
  const stripe = has('stripe') ? '#1f8a8c' : '#d84a38';
  const tx = 516;
  poly(ctx, [[tx - 27, 348], [tx + 27, 348], [tx + 20, 196], [tx - 20, 196]], '#f4ead3');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tx - 27, 348); ctx.lineTo(tx + 27, 348); ctx.lineTo(tx + 20, 196); ctx.lineTo(tx - 20, 196);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = stripe;
  ctx.fillRect(tx - 30, 318, 60, 30);
  ctx.fillRect(tx - 30, 256, 60, 30);
  ctx.fillStyle = 'rgba(20,40,55,0.18)';
  ctx.fillRect(tx + 8, 190, 22, 162);
  ctx.restore();
  windowLit(ctx, tx, 238, 12, 16, true);
  fillRR(ctx, tx - 9, 316, 18, 32, 8, '#37474f');
  fillRR(ctx, tx - 24, 182, 48, 14, 3, '#37474f');
  fillRR(ctx, tx - 15, 152, 30, 32, 3, '#ffd98a');
  glow(ctx, tx, 168, 52, 'rgba(255,220,140,0.95)', 0.65);
  line(ctx, tx, 152, tx, 184, '#37474f', 3);
  poly(ctx, [[tx - 20, 152], [tx + 20, 152], [tx, 126]], '#b03a2c');
  circ(ctx, tx, 122, 4.5, '#37474f');
  // distant steamer crossing the sun path
  ctx.fillStyle = 'rgba(44,66,86,0.85)';
  poly(ctx, [[330, 344], [398, 344], [388, 356], [340, 356]], 'rgba(44,66,86,0.85)');
  fillRR(ctx, 348, 330, 34, 14, 2, 'rgba(44,66,86,0.85)');
  fillRR(ctx, 372, 316, 9, 18, 2, 'rgba(44,66,86,0.9)');
  circ(ctx, 384, 308, 6, 'rgba(255,240,220,0.55)');
  circ(ctx, 394, 300, 8, 'rgba(255,240,220,0.4)');
  circ(ctx, 406, 291, 10, 'rgba(255,240,220,0.28)');
  ell(ctx, 364, 362, 42, 4, 'rgba(255,240,210,0.3)');
  // sailboats
  function sailboat(x, y, s, sailStripe, hull) {
    line(ctx, x, y - 88 * s, x, y, '#4c3428', 3.4 * s);
    poly(ctx, [[x + 3 * s, y - 86 * s], [x + 3 * s, y - 8 * s], [x + 44 * s, y - 8 * s]], '#fff6e2');
    poly(ctx, [[x - 3 * s, y - 78 * s], [x - 3 * s, y - 8 * s], [x - 34 * s, y - 8 * s]], '#f0dfc2');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 3 * s, y - 86 * s); ctx.lineTo(x + 3 * s, y - 8 * s); ctx.lineTo(x + 44 * s, y - 8 * s);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = sailStripe;
    ctx.fillRect(x, y - 52 * s, 48 * s, 13 * s);
    ctx.restore();
    poly(ctx, [[x - 40 * s, y], [x + 48 * s, y], [x + 34 * s, y + 17 * s], [x - 26 * s, y + 17 * s]], hull);
    ell(ctx, x + 2 * s, y + 24 * s, 44 * s, 5 * s, 'rgba(255,240,210,0.35)');
  }
  sailboat(272, 392, 1.0, has('sail') ? '#2f7fb8' : '#e8573f', '#7a4636');
  sailboat(396, 428, 0.62, '#3ecf9a', '#31597a');
  sailboat(150, 442, 0.5, '#ffb340', '#5d4a3a');
  // buoy (difference: colour)
  const buoy = has('buoy') ? '#2fae72' : '#e0452f';
  ell(ctx, 338, 462, 17, 5, 'rgba(255,240,210,0.4)');
  poly(ctx, [[326, 462], [350, 462], [344, 438], [332, 438]], buoy);
  fillRR(ctx, 330, 448, 16, 6, 2, '#fff6e2');
  circ(ctx, 338, 434, 5, buoy);
  // dock foreground
  const dg = ctx.createLinearGradient(0, 472, 0, PH);
  dg.addColorStop(0, '#8a6547');
  dg.addColorStop(1, '#66472f');
  ctx.fillStyle = dg;
  ctx.fillRect(0, 472, PW, PH - 472);
  for (let i = 0; i < 9; i++) line(ctx, 0, 484 + i * 10, PW, 484 + i * 10, 'rgba(60,40,24,0.35)', 2);
  const prng = rngFor(101, 9);
  for (let i = 0; i < 46; i++) {
    const x = prng() * PW; const y = 478 + prng() * 76;
    line(ctx, x, y, x + 14 + prng() * 30, y, 'rgba(255,225,190,0.14)', 2);
  }
  // posts + bunting (one flag recoloured)
  for (const px of [58, 546]) {
    fillRR(ctx, px - 5, 392, 10, 96, 3, '#5d4230');
    circ(ctx, px, 390, 7, '#7a5638');
  }
  bunting(ctx, 58, 398, 546, 398, 44, FLAG_COLORS, 15, -1,
    has('flag') ? { index: 6, color: '#22384c' } : null);
  // dock lantern (difference: lit or dark)
  fillRR(ctx, 66, 430, 7, 58, 3, '#37474f');
  line(ctx, 69, 432, 92, 432, '#37474f', 5);
  lantern(ctx, 96, 452, 15, has('lantern') ? '#8fa3ad' : '#ffcf7a', !has('lantern'));
  // crates, barrels, rope, sign
  shadow(ctx, 168, 538, 74, 10);
  crate(ctx, 118, 492, 46);
  crate(ctx, 162, 500, 38, '#96683f');
  crate(ctx, 132, 452, 38, '#b98a5c');
  circ(ctx, 262, 522, 21, 'none');
  ctx.strokeStyle = '#c9a876'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(262, 522, 19, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(262, 522, 11, 0, Math.PI * 2); ctx.stroke();
  shadow(ctx, 448, 540, 66, 10);
  barrel(ctx, 420, 540, 56);
  if (!has('barrel')) barrel(ctx, 466, 542, 62, '#7c5334');
  barrel(ctx, 508, 538, 50, '#96683f');
  fillRR(ctx, 492, 470, 8, 42, 3, '#5d4230');
  signBoard(ctx, 496, 458, 104, 34, '#175263', has('pier') ? 'PIER 9' : 'PIER 7', '#ffe9ae', 21);
  person(ctx, 322, 540, 62, '#2f7fb8', '#e8b48c', '#ffb340');
  cat(ctx, 222, 548, 30, '#33414d');
  plateFinish(ctx, PW, PH, 101);
}

// ------------------------------------------------------------ night market
function stringLights(ctx, x1, y1, x2, y2, sag, seed, diffIndex = -1, diffOn = false) {
  const n = 13;
  ctx.strokeStyle = 'rgba(10,16,26,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  const cols = ['#ffd98a', '#ff9d7a', '#9fe8c8', '#a8d8ff', '#ffb3d1'];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const mt = 1 - t;
    const px = mt * mt * x1 + 2 * mt * t * ((x1 + x2) / 2) + t * t * x2;
    const py = mt * mt * y1 + 2 * mt * t * (Math.max(y1, y2) + sag) + t * t * y2;
    line(ctx, px, py, px, py + 7, 'rgba(10,16,26,0.8)', 2);
    const isDiff = i === diffIndex;
    const color = isDiff && diffOn ? '#3a4a5a' : cols[(i + seed) % cols.length];
    if (!(isDiff && diffOn)) glow(ctx, px, py + 13, 17, 'rgba(255,205,120,0.9)', 0.5);
    circ(ctx, px, py + 13, 5.4, color);
  }
}

function stall(ctx, x, y, w, awningA, awningB, sign, signBoardColor) {
  // posts, counter, striped awning; y = awning top, counter near y+150.
  fillRR(ctx, x + 6, y + 34, 8, 168, 3, '#4c3428');
  fillRR(ctx, x + w - 14, y + 34, 8, 168, 3, '#4c3428');
  fillRR(ctx, x + 2, y + 62, w - 4, 92, 4, 'rgba(24,20,34,0.55)');
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 6 + (w + 12) * i / stripes;
    poly(ctx, [
      [sx, y + 38], [sx + (w + 12) / stripes, y + 38],
      [sx + (w + 12) / stripes - 7, y], [sx + 7, y],
    ], i % 2 ? awningB : awningA);
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.beginPath();
    ctx.arc(sx + (w + 12) / stripes / 2, y + 38, (w + 12) / stripes / 2 - 1, 0, Math.PI);
    ctx.fill();
  }
  signBoard(ctx, x + w / 2, y + 74, Math.min(w - 26, 128), 32, signBoardColor, sign, '#ffe9ae', 19);
  const jarCols = ['#e8a33c', '#3ecf9a', '#e86aa8', '#8fe8ff', '#ffb340'];
  for (const side of [0, 1]) {
    const shelfX = side ? x + w - 40 : x + 12;
    fillRR(ctx, shelfX, y + 128, 30, 5, 2, '#7a5638');
    for (let j = 0; j < 3; j++) {
      fillRR(ctx, shelfX + 2 + j * 10, y + 110 - (j % 2) * 5, 8, 18 + (j % 2) * 5, 3, jarCols[(j + side * 2) % jarCols.length]);
    }
  }
  for (let j = 0; j < 4; j++) {
    const bx = x + 24 + j * (w - 48) / 3;
    glow(ctx, bx, y + 52, 15, 'rgba(255,210,130,0.9)', 0.45);
    circ(ctx, bx, y + 52, 4.4, '#ffd98a');
  }
  fillRR(ctx, x - 4, y + 150, w + 8, 14, 3, '#7a5638');
  fillRR(ctx, x + 4, y + 164, w - 8, 40, 3, '#5d4230');
  for (let i = 0; i < 5; i++) line(ctx, x + 16 + i * (w - 32) / 4, y + 166, x + 16 + i * (w - 32) / 4, y + 202, 'rgba(0,0,0,0.3)', 3);
}

function drawMarket(ctx, v) {
  const has = (id) => v.has(id);
  skyGrad(ctx, PW, PH, [[0, '#0d1830'], [0.45, '#1d3350'], [0.72, '#33506b'], [1, '#2a2f45']]);
  stars(ctx, 202, 130, PW, 250);
  // moon (difference: crescent flips)
  glow(ctx, 512, 76, 62, 'rgba(240,240,210,0.9)', 0.5);
  circ(ctx, 512, 76, 27, '#f6efce');
  circ(ctx, 512 + (has('moon') ? -13 : 13), 68, 23, '#16263f');
  // rooftops silhouette
  ctx.fillStyle = '#141f33';
  const roofs = [[0, 250, 110], [96, 228, 90], [180, 258, 120], [300, 236, 96], [392, 256, 110], [496, 232, 104]];
  for (const [x, y, w] of roofs) {
    ctx.fillRect(x, y, w, 210);
    poly(ctx, [[x - 6, y], [x + w / 2, y - 34], [x + w + 6, y]], '#101a2c');
  }
  const wrng = rngFor(202, 4);
  for (let i = 0; i < 26; i++) {
    const x = 14 + wrng() * 572;
    const y = 252 + wrng() * 60;
    fillRR(ctx, x, y, 9, 12, 1.5, wrng() > 0.4 ? 'rgba(255,214,140,0.85)' : 'rgba(120,160,190,0.5)');
  }
  // street
  const gg = ctx.createLinearGradient(0, 438, 0, PH);
  gg.addColorStop(0, '#3d3a52');
  gg.addColorStop(1, '#262238');
  ctx.fillStyle = gg;
  ctx.fillRect(0, 438, PW, PH - 438);
  const crng = rngFor(202, 8);
  for (let i = 0; i < 70; i++) {
    ell(ctx, crng() * PW, 448 + crng() * 104, 14 + crng() * 22, 4.5, 'rgba(255,220,180,0.07)');
  }
  ell(ctx, 300, 520, 280, 34, 'rgba(255,190,110,0.10)');
  // string lights (one bulb goes dark)
  stringLights(ctx, -6, 108, 306, 84, 66, 0, 7, has('bulb'));
  stringLights(ctx, 306, 84, 606, 116, 60, 2);
  stringLights(ctx, -6, 196, 606, 182, 52, 1);
  // stalls
  stall(ctx, 26, 238, 172, has('awning') ? '#1f8a8c' : '#d84a38', '#f4ead3', 'FRUIT', '#7a3f33');
  stall(ctx, 216, 228, 180, '#e8912f', '#f7e3bc', has('sign') ? 'UDON' : 'SOBA', '#175263');
  stall(ctx, 414, 238, 164, '#7a4a9e', '#f0dcf5', 'LANTERNS', '#4a2f66');
  // hanging lanterns by the right stall + one big lantern (colour difference)
  lantern(ctx, 438, 356, 17, '#ff7a5c');
  lantern(ctx, 496, 366, 20, '#ffb340');
  lantern(ctx, 552, 354, 16, '#e86aa8');
  lantern(ctx, 118, 196, 24, has('lantern') ? '#ffb340' : '#e0452f');
  lantern(ctx, 306, 186, 18, '#ff9d5c');
  // banner with a symbol on the right stall (difference: star vs moon)
  fillRR(ctx, 470, 402, 52, 58, 4, '#f4ead3');
  ctx.strokeStyle = '#b03a2c'; ctx.lineWidth = 3;
  rr(ctx, 474, 406, 44, 50, 3); ctx.stroke();
  if (has('banner')) {
    circ(ctx, 496, 431, 14, '#e8a33c');
    circ(ctx, 503, 426, 12, '#f4ead3');
  } else {
    sparkle(ctx, 496, 431, 17, '#e8a33c');
  }
  // fruit pyramids on the left counter (difference: oranges -> apples)
  function fruitPile(x, y, color, leaf) {
    const rows = [5, 4, 3];
    rows.forEach((n, r) => {
      for (let i = 0; i < n; i++) {
        const fx = x + (i - (n - 1) / 2) * 17;
        const fy = y - r * 14;
        circ(ctx, fx, fy, 9.5, color);
        circ(ctx, fx - 3, fy - 3.5, 2.4, 'rgba(255,255,255,0.28)');
        if (r === 2) ell(ctx, fx + 4, fy - 10, 5, 2.6, leaf, -0.5);
      }
    });
  }
  crate(ctx, 44, 404, 34, '#7c5334');
  crate(ctx, 150, 404, 34, '#7c5334');
  fruitPile(84, 380, has('fruit') ? '#d84a4a' : '#f08c2e', '#3f9e5f');
  fruitPile(146, 380, '#a8c256', '#3f9e5f');
  // steaming bowls on the middle counter
  for (const bx of [252, 306, 360]) {
    poly(ctx, [[bx - 20, 386], [bx + 20, 386], [bx + 12, 402], [bx - 12, 402]], '#e8e2d2');
    ell(ctx, bx, 386, 20, 5.5, '#f2c063');
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(bx - 6, 376);
    ctx.quadraticCurveTo(bx - 12, 364, bx - 5, 352);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + 7, 376);
    ctx.quadraticCurveTo(bx + 1, 364, bx + 8, 352);
    ctx.stroke();
  }
  // shoppers (centre hat colour is a difference)
  shadow(ctx, 196, 540, 30, 7);
  person(ctx, 196, 540, 86, '#2f7fb8', '#c98a5e', '#f4ead3');
  shadow(ctx, 322, 548, 32, 7);
  person(ctx, 322, 548, 94, '#c94f6d', '#e8b48c', has('hat') ? '#3ecf9a' : '#ffb340');
  shadow(ctx, 448, 536, 28, 7);
  person(ctx, 448, 536, 80, '#4a7a4f', '#8a5a3d', null);
  fillRR(ctx, 356, 500, 26, 34, 4, '#e8a33c'); // shopping bag
  line(ctx, 362, 500, 369, 488, '#8a5a2b', 3);
  line(ctx, 376, 500, 369, 488, '#8a5a2b', 3);
  // cat on a crate (difference: present or gone)
  crate(ctx, 508, 492, 52, '#6b4a33');
  if (!has('cat')) cat(ctx, 534, 494, 44, '#1d2733');
  plateFinish(ctx, PW, PH, 202);
}

// ------------------------------------------------------------- forest cabin
function drawCabin(ctx, v) {
  const has = (id) => v.has(id);
  skyGrad(ctx, PW, PH, [[0, '#8fc3dd'], [0.4, '#cfe3d8'], [0.62, '#f7e3b0'], [1, '#e8d9ae']]);
  glow(ctx, 96, 84, 84, 'rgba(255,240,190,0.95)', 0.7);
  circ(ctx, 96, 84, 30, '#fff3cf');
  cloud(ctx, 300, 70, 0.95, 'rgba(255,255,255,0.9)');
  cloud(ctx, 500, 110, 0.75, 'rgba(255,255,255,0.8)');
  cloud(ctx, 180, 138, 0.6, 'rgba(255,255,255,0.7)');
  // mountains with snow
  poly(ctx, [[-10, 330], [130, 170], [270, 330]], '#7d97a8');
  poly(ctx, [[130, 170], [168, 214], [146, 226], [130, 208], [112, 224], [94, 212]], '#f4f8fa');
  poly(ctx, [[210, 330], [390, 150], [560, 330]], '#6d8a9c');
  poly(ctx, [[390, 150], [434, 200], [408, 214], [390, 194], [370, 212], [348, 198]], '#f4f8fa');
  poly(ctx, [[430, 330], [540, 210], [620, 330]], '#7d97a8');
  // back pine forest
  const frng = rngFor(303, 3);
  for (let x = -14; x < 620; x += 34) {
    pine(ctx, x + frng() * 12, 356 + frng() * 16, 92 + frng() * 46, '#2e5d4b', '#3c7460');
  }
  // meadow
  const mg = ctx.createLinearGradient(0, 356, 0, PH);
  mg.addColorStop(0, '#7fb069');
  mg.addColorStop(1, '#4e7d46');
  ctx.fillStyle = mg;
  ctx.fillRect(0, 356, PW, PH - 356);
  ell(ctx, 300, 392, 330, 40, 'rgba(255,246,200,0.20)');
  // winding path from the cabin door
  ctx.fillStyle = '#e3cf9f';
  ctx.beginPath();
  ctx.moveTo(288, 448);
  ctx.quadraticCurveTo(300, 500, 262, 560);
  ctx.lineTo(352, 560);
  ctx.quadraticCurveTo(330, 500, 322, 448);
  ctx.closePath();
  ctx.fill();
  const srng = rngFor(303, 6);
  for (let i = 0; i < 16; i++) {
    ell(ctx, 282 + srng() * 52, 458 + srng() * 96, 7 + srng() * 8, 3.6, 'rgba(160,135,95,0.55)');
  }
  // cabin
  shadow(ctx, 272, 456, 132, 13);
  fillRR(ctx, 172, 318, 200, 132, 4, '#96683f');
  for (let i = 0; i < 7; i++) {
    line(ctx, 174, 336 + i * 17, 370, 336 + i * 17, 'rgba(80,52,30,0.5)', 3);
    circ(ctx, 182, 336 + i * 17, 3.4, '#7c5334');
    circ(ctx, 362, 336 + i * 17, 3.4, '#7c5334');
  }
  poly(ctx, [[156, 324], [272, 238], [388, 324]], '#6b4230');
  poly(ctx, [[172, 318], [272, 248], [372, 318]], '#7d4e38');
  for (let i = 0; i < 5; i++) {
    line(ctx, 196 + i * 8, 306 - i * 13, 348 - i * 8, 306 - i * 13, 'rgba(50,30,20,0.35)', 3);
  }
  // chimney + smoke (difference: one puff fewer)
  fillRR(ctx, 322, 232, 30, 56, 3, '#8a7a72');
  fillRR(ctx, 317, 226, 40, 12, 3, '#6e6058');
  const puffs = has('smoke') ? 3 : 4;
  for (let i = 0; i < puffs; i++) {
    const px = 338 + i * 17;
    const py = 208 - i * 26;
    ctx.globalAlpha = 0.85 - i * 0.16;
    circ(ctx, px, py, 11 + i * 4.5, '#ffffff');
    circ(ctx, px + 10, py + 4, 8 + i * 3, '#f2f6f8');
  }
  ctx.globalAlpha = 1;
  // window with curtains (difference: curtain colour)
  const curtain = has('curtain') ? '#7a4a9e' : '#d84a5c';
  fillRR(ctx, 196, 344, 56, 56, 4, '#5d4230');
  fillRR(ctx, 201, 349, 46, 46, 3, '#ffe2a0');
  glow(ctx, 224, 372, 44, 'rgba(255,215,140,0.9)', 0.4);
  poly(ctx, [[201, 349], [220, 349], [210, 395], [201, 395]], curtain);
  poly(ctx, [[247, 349], [228, 349], [238, 395], [247, 395]], curtain);
  line(ctx, 224, 349, 224, 395, '#5d4230', 3);
  fillRR(ctx, 192, 400, 64, 9, 3, '#5d4230');
  for (const fx of [204, 224, 244]) {
    circ(ctx, fx, 398, 5.5, '#e86aa8');
    circ(ctx, fx, 398, 2.2, '#ffd98a');
  }
  // door + wreath (difference: wreath gone)
  fillRR(ctx, 282, 356, 48, 94, 6, '#5d7a4a');
  line(ctx, 306, 358, 306, 448, 'rgba(30,50,30,0.4)', 3);
  circ(ctx, 320, 406, 4.5, '#e8c96a');
  if (!has('wreath')) {
    ctx.strokeStyle = '#2e6b3e';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(306, 384, 15, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      circ(ctx, 306 + Math.cos(a) * 15, 384 + Math.sin(a) * 15, 3.4, '#e0452f');
    }
    poly(ctx, [[300, 398], [312, 398], [306, 410]], '#e8a33c');
  }
  // woodpile + axe stump
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 4 - (r === 2 ? 1 : 0); i++) {
      const lx = 392 + i * 17 + r * 8;
      const ly = 436 - r * 15;
      circ(ctx, lx, ly, 8.5, '#c49a6b');
      ctx.strokeStyle = '#8a6547'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // fence, left
  for (let i = 0; i < 5; i++) {
    const fx = 26 + i * 30;
    fillRR(ctx, fx, 404 + i * 3, 9, 52, 3, '#8a6a4a');
    poly(ctx, [[fx, 404 + i * 3], [fx + 9, 404 + i * 3], [fx + 4.5, 394 + i * 3]], '#8a6a4a');
  }
  line(ctx, 20, 424, 158, 436, '#7c5c3e', 6);
  line(ctx, 20, 446, 158, 458, '#7c5c3e', 6);
  // signpost (difference: destination word)
  fillRR(ctx, 146, 438, 8, 62, 3, '#6b4a33');
  signBoard(ctx, 150, 434, 96, 30, '#7c5334', has('sign') ? 'PINE →' : 'LAKE →', '#ffe9ae', 17);
  // big pine right + bird (difference: bird gone)
  pine(ctx, 520, 470, 240, '#26503f', '#35705a');
  pine(ctx, 452, 452, 150, '#2e5d4b', '#3c7460');
  if (!has('bird')) {
    ell(ctx, 478, 318, 13, 9.5, '#4aa8d8', -0.35);
    circ(ctx, 489, 309, 7.5, '#4aa8d8');
    poly(ctx, [[496, 309], [506, 312], [496, 315]], '#e8a33c');
    circ(ctx, 491, 307, 1.9, '#16262f');
    ell(ctx, 474, 316, 8, 4.6, '#2f7fb8', -0.5);
    poly(ctx, [[466, 324], [452, 334], [468, 332]], '#2f7fb8');
  }
  // fox in the clearing (difference: present or gone)
  if (!has('fox')) {
    shadow(ctx, 448, 506, 40, 7);
    ell(ctx, 448, 486, 34, 17, '#e07a35');
    circ(ctx, 482, 474, 14, '#e07a35');
    poly(ctx, [[472, 464], [470, 448], [482, 458]], '#e07a35');
    poly(ctx, [[486, 460], [492, 446], [496, 462]], '#e07a35');
    poly(ctx, [[494, 478], [508, 484], [493, 488]], '#f4ead3');
    circ(ctx, 486, 471, 2.4, '#16262f');
    ell(ctx, 452, 494, 24, 10, '#f7e3c8');
    ctx.strokeStyle = '#e07a35'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(418, 484);
    ctx.quadraticCurveTo(392, 478, 386, 458);
    ctx.stroke();
    circ(ctx, 386, 456, 8, '#f4ead3');
    for (const lx of [430, 444, 464, 476]) line(ctx, lx, 498, lx, 514, '#8a4a26', 5.5);
  }
  // mushrooms (difference: cap colour)
  function mushroom(x, y, s, cap) {
    fillRR(ctx, x - s * 0.16, y - s * 0.5, s * 0.32, s * 0.5, 3, '#f4ead3');
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(x, y - s * 0.48, s * 0.52, Math.PI, Math.PI * 2);
    ctx.fill();
    circ(ctx, x - s * 0.2, y - s * 0.72, s * 0.09, '#fff6e2');
    circ(ctx, x + s * 0.16, y - s * 0.62, s * 0.07, '#fff6e2');
  }
  mushroom(84, 522, 40, has('shroom') ? '#7a4a9e' : '#d84a38');
  mushroom(122, 532, 28, has('shroom') ? '#8a5ab0' : '#e8573f');
  mushroom(54, 536, 24, '#e8912f');
  // flowers, grass, butterfly (difference: wing colour)
  const flrng = rngFor(303, 11);
  const petalCols = ['#e86aa8', '#ffd98a', '#ffffff', '#b490e0'];
  for (let i = 0; i < 60; i++) {
    const x = flrng() * PW;
    const y = 420 + flrng() * 134;
    if (x > 250 && x < 360 && y > 440) continue;
    circ(ctx, x, y, 3.2, petalCols[i % 4]);
    circ(ctx, x, y, 1.4, '#e8a33c');
  }
  const grng = rngFor(303, 13);
  ctx.strokeStyle = 'rgba(40,90,50,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x = grng() * PW;
    const y = 400 + grng() * 156;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 3, y - 9, x + 7, y - 13);
    ctx.stroke();
  }
  const wing = has('butterfly') ? '#4aa8d8' : '#e86aa8';
  ell(ctx, 516, 372, 11, 7, wing, -0.6);
  ell(ctx, 534, 372, 11, 7, wing, 0.6);
  ell(ctx, 518, 382, 8, 5.4, wing, 0.5);
  ell(ctx, 532, 382, 8, 5.4, wing, -0.5);
  ell(ctx, 525, 378, 3, 9, '#33414d');
  plateFinish(ctx, PW, PH, 303);
}

// ---------------------------------------------------------- observatory hill
function drawObservatory(ctx, v) {
  const has = (id) => v.has(id);
  skyGrad(ctx, PW, PH, [[0, '#131c3f'], [0.42, '#2c2a5e'], [0.68, '#7a4470'], [0.84, '#d97a5c'], [1, '#e8a06a']]);
  stars(ctx, 404, 220, PW, 360);
  // crescent moon
  glow(ctx, 88, 82, 58, 'rgba(240,240,210,0.9)', 0.5);
  circ(ctx, 88, 82, 26, '#f6efce');
  circ(ctx, 101, 74, 22, '#1a2450');
  // ringed planet (difference: ring gone)
  glow(ctx, 508, 104, 56, 'rgba(255,200,150,0.8)', 0.4);
  circ(ctx, 508, 104, 21, '#e8b48c');
  ell(ctx, 508, 98, 21, 6, 'rgba(200,130,90,0.55)');
  ell(ctx, 508, 112, 19, 5, 'rgba(200,130,90,0.45)');
  if (!has('ring')) {
    ctx.strokeStyle = '#f0d9a8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(508, 104, 38, 11, -0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,217,168,0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(508, 104, 45, 13.5, -0.28, 0, Math.PI * 2);
    ctx.stroke();
  }
  // comet (difference: present or gone)
  if (!has('comet')) {
    const cg = ctx.createLinearGradient(268, 66, 372, 30);
    cg.addColorStop(0, 'rgba(190,230,255,0.95)');
    cg.addColorStop(1, 'rgba(190,230,255,0)');
    ctx.strokeStyle = cg;
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(272, 64); ctx.lineTo(368, 32); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(272, 70); ctx.lineTo(356, 48); ctx.stroke();
    glow(ctx, 268, 66, 30, 'rgba(200,235,255,0.95)', 0.8);
    circ(ctx, 268, 66, 6.5, '#eaf7ff');
  }
  // constellation (difference: one extra star joins it)
  const cons = [[168, 118], [198, 96], [228, 116], [252, 88], [282, 104]];
  ctx.strokeStyle = 'rgba(190,220,255,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  cons.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  if (has('star')) {
    line(ctx, 228, 116, 216, 152, 'rgba(190,220,255,0.55)', 1.8);
    sparkle(ctx, 216, 156, 10, '#ffe9ae');
  }
  for (const [x, y] of cons) sparkle(ctx, x, y, 8, '#d8ecff');
  // hills
  poly(ctx, [[0, 420], [140, 356], [300, 402], [460, 352], [600, 404], [600, 560], [0, 560]], '#2c3a5e');
  poly(ctx, [[0, 478], [180, 420], [380, 466], [600, 428], [600, 560], [0, 560]], '#22304e');
  poly(ctx, [[0, 560], [0, 512], [220, 478], [440, 508], [600, 486], [600, 560]], '#1a2742');
  // winding path with lamps (one lamp colour is a difference)
  ctx.strokeStyle = 'rgba(232,217,174,0.5)';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(330, 442);
  ctx.quadraticCurveTo(400, 486, 372, 560);
  ctx.stroke();
  function pathLamp(x, y, color) {
    fillRR(ctx, x - 2.5, y - 30, 5, 32, 2, '#141f33');
    glow(ctx, x, y - 36, 26, 'rgba(255,210,130,0.9)', 0.55);
    circ(ctx, x, y - 36, 6.5, color);
    poly(ctx, [[x - 9, y - 40], [x + 9, y - 40], [x, y - 52]], '#141f33');
  }
  pathLamp(372, 478, '#ffd98a');
  pathLamp(404, 518, has('lamp') ? '#8fe8ff' : '#ffd98a');
  pathLamp(352, 548, '#ffd98a');
  // village houses at the foot of the hill
  function cottage(x, y, w, wall) {
    fillRR(ctx, x, y, w, 44, 3, wall);
    poly(ctx, [[x - 6, y + 2], [x + w / 2, y - 26], [x + w + 6, y + 2]], '#3a2c40');
    windowLit(ctx, x + w * 0.3, y + 20, 12, 15, true, '#2c2033');
    windowLit(ctx, x + w * 0.72, y + 20, 12, 15, true, '#2c2033');
  }
  cottage(36, 486, 74, '#5e4a66');
  cottage(128, 506, 62, '#4a5a72');
  cottage(478, 498, 70, '#66506a');
  // pines on the slopes
  pine(ctx, 96, 452, 104, '#16263f', '#1f3552');
  pine(ctx, 160, 470, 78, '#16263f', '#1f3552');
  pine(ctx, 512, 448, 116, '#16263f', '#1f3552');
  pine(ctx, 562, 478, 84, '#16263f', '#1f3552');
  pine(ctx, 448, 472, 66, '#16263f', '#1f3552');
  // observatory drum + dome (band colour is a difference)
  shadow(ctx, 322, 448, 118, 12);
  fillRR(ctx, 238, 332, 168, 112, 6, '#8d99b5');
  fillRR(ctx, 238, 332, 168, 112, 6, 'rgba(0,0,0,0)');
  for (let i = 0; i < 4; i++) line(ctx, 240, 360 + i * 24, 404, 360 + i * 24, 'rgba(40,55,85,0.35)', 3);
  ctx.fillStyle = 'rgba(30,45,75,0.25)';
  ctx.fillRect(362, 332, 44, 112);
  windowLit(ctx, 282, 378, 17, 23, !has('window'), '#2c3a55');
  windowLit(ctx, 330, 378, 17, 23, true, '#2c3a55');
  fillRR(ctx, 312, 404, 26, 40, 10, '#37474f');
  circ(ctx, 331, 426, 3.4, '#e8c96a');
  fillRR(ctx, 228, 318, 188, 17, 5, has('dome') ? '#c94f6d' : '#2f7fb8');
  ctx.fillStyle = '#c8d2e4';
  ctx.beginPath();
  ctx.arc(322, 318, 88, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(70,90,130,0.35)';
  ctx.beginPath();
  ctx.arc(322, 318, 88, -Math.PI / 2.6, 0);
  ctx.lineTo(322, 318);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,90,130,0.5)';
  ctx.lineWidth = 2.4;
  for (const f of [0.35, 0.62, 0.85]) {
    ctx.beginPath();
    ctx.ellipse(322, 318, 88 * f, 88, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // dome slit + telescope (angle is a difference)
  ctx.save();
  ctx.translate(322, 318);
  ctx.rotate(has('scope') ? -0.52 : -0.95);
  fillRR(ctx, -13, -96, 26, 96, 6, '#26344e');
  fillRR(ctx, -7.5, -150, 15, 74, 6, '#d8dee8');
  fillRR(ctx, -10, -158, 20, 16, 4, '#e8a33c');
  circ(ctx, 0, -150, 5, '#8fe8ff');
  fillRR(ctx, -5, -84, 10, 22, 3, '#8d99b5');
  ctx.restore();
  // flag on the dome (colour is a difference)
  line(ctx, 252, 262, 252, 216, '#d8dee8', 3);
  poly(ctx, [[252, 216], [282, 224], [252, 234]], has('flag') ? '#3ecf9a' : '#e8573f');
  // astronomer + tripod scope on the grass
  person(ctx, 196, 500, 58, '#7a4a9e', '#e8b48c', '#2c2a5e');
  line(ctx, 228, 500, 238, 462, '#8d99b5', 4);
  line(ctx, 252, 500, 242, 462, '#8d99b5', 4);
  ctx.save();
  ctx.translate(240, 458);
  ctx.rotate(-0.7);
  fillRR(ctx, -6, -34, 12, 40, 4, '#d8dee8');
  fillRR(ctx, -8, -40, 16, 10, 3, '#e8a33c');
  ctx.restore();
  plateFinish(ctx, PW, PH, 404);
}

// ------------------------------------------------------------ bakery street
function drawBakery(ctx, v) {
  const has = (id) => v.has(id);
  skyGrad(ctx, PW, PH, [[0, '#7fb8d8'], [0.5, '#cfe4e2'], [0.78, '#f7e3b0'], [1, '#f2d8a4']]);
  cloud(ctx, 96, 64, 0.9, 'rgba(255,255,255,0.92)');
  cloud(ctx, 470, 52, 0.8, 'rgba(255,255,255,0.85)');
  cloud(ctx, 300, 104, 0.55, 'rgba(255,255,255,0.7)');
  bird(ctx, 150, 120, 10, '#3c5a72');
  bird(ctx, 430, 132, 9, '#3c5a72');
  // clock tower behind (hand positions are a difference)
  fillRR(ctx, 272, 128, 56, 210, 4, '#c98a6a');
  poly(ctx, [[264, 132], [300, 84], [336, 132]], '#5e7a8a');
  circ(ctx, 300, 80, 5, '#e8a33c');
  circ(ctx, 300, 172, 25, '#fff6e2');
  ctx.strokeStyle = '#5d4230'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(300, 172, 25, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    circ(ctx, 300 + Math.sin(a) * 19.5, 172 - Math.cos(a) * 19.5, 1.8, '#5d4230');
  }
  const hourA = (has('clock') ? 10.15 : 8.05) / 12 * Math.PI * 2;
  const minA = (has('clock') ? 9 : 3) / 60 * Math.PI * 2;
  line(ctx, 300, 172, 300 + Math.sin(hourA) * 12, 172 - Math.cos(hourA) * 12, '#33414d', 4.4);
  line(ctx, 300, 172, 300 + Math.sin(minA) * 18, 172 - Math.cos(minA) * 18, '#33414d', 3.2);
  circ(ctx, 300, 172, 3.2, '#b03a2c');
  windowLit(ctx, 300, 240, 15, 24, false, '#7a4a3a');
  // street
  const sg = ctx.createLinearGradient(0, 452, 0, PH);
  sg.addColorStop(0, '#9a8a7a');
  sg.addColorStop(1, '#77685c');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 452, PW, PH - 452);
  const crng = rngFor(505, 7);
  for (let i = 0; i < 80; i++) {
    ell(ctx, crng() * PW, 460 + crng() * 94, 16 + crng() * 20, 5, 'rgba(60,48,40,0.16)');
  }
  fillRR(ctx, 0, 446, PW, 12, 2, '#b8a894');
  // left teal house
  fillRR(ctx, 24, 238, 128, 214, 4, '#5e9aa8');
  poly(ctx, [[14, 242], [88, 186], [162, 242]], '#47656e');
  fillRR(ctx, 120, 196, 20, 34, 2, '#8a6a5a');
  windowLit(ctx, 58, 288, 26, 36, true, '#37525c');
  windowLit(ctx, 118, 288, 26, 36, false, '#37525c');
  windowLit(ctx, 58, 362, 26, 36, false, '#37525c');
  fillRR(ctx, 102, 376, 34, 76, 8, '#37525c');
  circ(ctx, 128, 416, 3.6, '#e8c96a');
  // right brick house
  fillRR(ctx, 448, 226, 130, 226, 4, '#c4785c');
  poly(ctx, [[438, 230], [513, 172], [588, 230]], '#6e4636');
  const brng = rngFor(505, 3);
  ctx.fillStyle = 'rgba(110,60,45,0.35)';
  for (let i = 0; i < 42; i++) ctx.fillRect(456 + brng() * 112, 240 + brng() * 200, 16, 5);
  windowLit(ctx, 486, 282, 26, 36, true, '#6e4636');
  windowLit(ctx, 540, 282, 26, 36, true, '#6e4636');
  windowLit(ctx, 540, 360, 26, 36, false, '#6e4636');
  fillRR(ctx, 466, 378, 34, 74, 8, '#5d4230');
  circ(ctx, 492, 416, 3.6, '#e8c96a');
  // bakery centre
  shadow(ctx, 300, 458, 128, 10);
  fillRR(ctx, 182, 262, 236, 190, 4, '#f2ddba');
  poly(ctx, [[172, 266], [300, 204], [428, 266]], '#b03a2c');
  poly(ctx, [[188, 262], [300, 212], [412, 262]], '#c94f3d');
  signBoard(ctx, 300, 286, 176, 40, '#7a3f33', 'BAKERY', '#ffe9ae', 27);
  circ(ctx, 238, 286, 11, '#f2c063');
  ctx.strokeStyle = '#b97f35'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(238, 286, 6.5, 0.4, Math.PI * 1.7); ctx.stroke();
  // awning (colour is a difference)
  const awnA = has('awning') ? '#1f8a8c' : '#d84a38';
  for (let i = 0; i < 8; i++) {
    const ax = 196 + i * 26;
    poly(ctx, [[ax, 348], [ax + 26, 348], [ax + 21, 318], [ax + 5, 318]], i % 2 ? '#fff6e2' : awnA);
    ctx.fillStyle = i % 2 ? '#fff6e2' : awnA;
    ctx.beginPath();
    ctx.arc(ax + 13, 348, 12.4, 0, Math.PI);
    ctx.fill();
  }
  // display window with bread (one loaf changes)
  fillRR(ctx, 204, 362, 118, 78, 4, '#7a4a3a');
  fillRR(ctx, 210, 368, 106, 66, 3, '#ffe9c4');
  glow(ctx, 263, 400, 62, 'rgba(255,215,140,0.9)', 0.35);
  line(ctx, 210, 402, 316, 402, '#b98a5c', 4);
  function loaf(x, y, s, color) {
    ell(ctx, x, y, 17 * s, 10 * s, color);
    for (const f of [-0.45, 0, 0.45]) {
      line(ctx, x + f * 20 * s - 3, y - 7 * s, x + f * 20 * s + 3, y - 2 * s, 'rgba(120,70,30,0.6)', 2.2);
    }
  }
  loaf(236, 392, 1, '#d99a4e');
  loaf(272, 392, 1, has('bread') ? '#8a5a8e' : '#e8b264');
  loaf(304, 392, 0.9, '#c9853f');
  loaf(244, 424, 0.95, '#e8b264');
  loaf(284, 424, 0.95, '#d99a4e');
  // bakery door + price board (number is a difference)
  fillRR(ctx, 342, 362, 52, 90, 8, '#7a3f33');
  windowLit(ctx, 368, 388, 30, 34, true, '#5d2f26');
  circ(ctx, 384, 424, 3.8, '#e8c96a');
  fillRR(ctx, 404, 410, 7, 44, 2, '#5d4230');
  signBoard(ctx, 408, 392, 46, 52, '#2c4256', has('price') ? '5' : '3', '#ffe9ae', 30);
  ctx.fillStyle = '#ffe9ae';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COINS', 408, 410);
  // bunting across the street (one flag missing)
  bunting(ctx, 88, 196, 300, 216, 40, FLAG_COLORS, 14, has('flag') ? 3 : -1);
  bunting(ctx, 300, 216, 513, 186, 40, FLAG_COLORS, 14);
  // tree + bicycle with flower basket (flowers are a difference)
  roundTree(ctx, 66, 452, 128, '#5e9e52', '#4a8444');
  shadow(ctx, 138, 512, 52, 7);
  ctx.strokeStyle = '#33414d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(106, 492, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(172, 492, 21, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 106, 492, 136, 462, '#c94f3d', 4.4);
  line(ctx, 136, 462, 166, 466, '#c94f3d', 4.4);
  line(ctx, 166, 466, 172, 492, '#c94f3d', 4.4);
  line(ctx, 136, 462, 140, 492, '#c94f3d', 4.4);
  line(ctx, 106, 492, 140, 492, '#c94f3d', 4.4);
  line(ctx, 166, 466, 162, 450, '#33414d', 4);
  line(ctx, 150, 448, 174, 448, '#33414d', 4.4);
  fillRR(ctx, 124, 452, 26, 8, 4, '#5d4230');
  fillRR(ctx, 176, 452, 30, 24, 3, '#a9764a');
  if (!has('bike')) {
    for (const [fx, fy, fc] of [[184, 448, '#e86aa8'], [194, 443, '#ffd98a'], [202, 449, '#ff7a5c'], [190, 452, '#ffffff']]) {
      circ(ctx, fx, fy, 6, fc);
      circ(ctx, fx, fy, 2.2, '#e8a33c');
    }
    ell(ctx, 196, 456, 9, 4, '#4a8444', 0.4);
  }
  // street lamp (lit or dark)
  fillRR(ctx, 522, 356, 7, 98, 3, '#33414d');
  line(ctx, 525, 358, 500, 358, '#33414d', 5);
  lantern(ctx, 496, 378, 14, has('lamp') ? '#8fa3ad' : '#ffcf7a', !has('lamp'));
  // cat on the bakery step (present or gone), pigeons (one fewer), shopper
  if (!has('cat')) cat(ctx, 352, 460, 34, '#e8912f');
  function pigeon(x, y, flip) {
    ell(ctx, x, y, 13, 9, '#8d99b5', flip * 0.25);
    circ(ctx, x + flip * 12, y - 8, 6, '#6d7d99');
    poly(ctx, [[x + flip * 17, y - 8], [x + flip * 24, y - 6], [x + flip * 17, y - 4]], '#e8a33c');
    poly(ctx, [[x - flip * 12, y - 2], [x - flip * 24, y - 8], [x - flip * 22, y + 2]], '#6d7d99');
    circ(ctx, x + flip * 13, y - 9, 1.6, '#16262f');
  }
  pigeon(452, 514, 1);
  pigeon(492, 528, -1);
  if (!has('pigeon')) pigeon(424, 534, 1);
  shadow(ctx, 262, 540, 26, 6);
  person(ctx, 262, 540, 78, '#2f7fb8', '#8a5a3d', '#f4ead3');
  fillRR(ctx, 288, 506, 22, 28, 4, '#e8a33c');
  plateFinish(ctx, PW, PH, 505);
}

// ---------------------------------------------------------------- coral reef
function fish(ctx, x, y, s, color, flip = 1) {
  ell(ctx, x, y, 17 * s, 9.5 * s, color);
  poly(ctx, [
    [x - flip * 15 * s, y], [x - flip * 27 * s, y - 10 * s], [x - flip * 27 * s, y + 10 * s],
  ], color);
  ell(ctx, x + flip * 2 * s, y - 2 * s, 8 * s, 4.6 * s, 'rgba(255,255,255,0.28)', flip * 0.4);
  circ(ctx, x + flip * 10 * s, y - 2 * s, 2.3 * s, '#12303f');
  ctx.strokeStyle = 'rgba(18,48,63,0.35)';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.arc(x + flip * 5 * s, y, 7 * s, -1.1, 1.1);
  ctx.stroke();
}

function coralBranch(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const limbs = [[0, 0, -6, -52], [-4, -30, -30, -62], [-2, -40, 20, -74], [0, -18, 30, -40], [-6, -52, -16, -84], [20, -74, 30, -96]];
  for (const [x1, y1, x2, y2] of limbs) {
    ctx.lineWidth = 9 * s;
    ctx.beginPath();
    ctx.moveTo(x + x1 * s, y + y1 * s);
    ctx.quadraticCurveTo(x + (x1 + x2) / 2 * s + 4 * s, y + (y1 + y2) / 2 * s, x + x2 * s, y + y2 * s);
    ctx.stroke();
    circ(ctx, x + x2 * s, y + y2 * s, 5.4 * s, color);
  }
}

function seaweed(ctx, x, y, h, color, seed) {
  const rng = rngFor(seed, Math.floor(x));
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const bx = x + (i - 1.5) * 11;
    const sway = (rng() - 0.5) * 34;
    ctx.lineWidth = 7 - i;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.quadraticCurveTo(bx - sway, y - h * 0.55, bx + sway, y - h * (0.8 + rng() * 0.3));
    ctx.stroke();
  }
}

function drawReef(ctx, v) {
  const has = (id) => v.has(id);
  skyGrad(ctx, PW, PH, [[0, '#2e8aa8'], [0.4, '#1d6a8c'], [0.75, '#144e6e'], [1, '#0f3d5c']]);
  // sun rays through the water
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#cfeeff';
  for (const [x, w] of [[70, 64], [210, 44], [330, 78], [480, 52]]) {
    poly(ctx, [[x, 0], [x + w, 0], [x + w - 90, 470], [x - 90, 470]], '#cfeeff');
  }
  ctx.restore();
  ell(ctx, 300, 6, 320, 26, 'rgba(220,245,255,0.35)');
  // distant reef silhouettes
  poly(ctx, [[0, 470], [60, 380], [130, 430], [200, 470]], 'rgba(16,70,96,0.7)');
  poly(ctx, [[400, 470], [480, 372], [560, 428], [600, 402], [600, 470]], 'rgba(16,70,96,0.7)');
  // sand floor
  const sand = ctx.createLinearGradient(0, 466, 0, PH);
  sand.addColorStop(0, '#e8d9ae');
  sand.addColorStop(1, '#c9ae7c');
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.quadraticCurveTo(160, 462, 320, 482);
  ctx.quadraticCurveTo(480, 500, 600, 478);
  ctx.lineTo(600, 560); ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  const srng = rngFor(606, 4);
  for (let i = 0; i < 70; i++) {
    ell(ctx, srng() * PW, 492 + srng() * 62, 3 + srng() * 7, 2, 'rgba(150,120,80,0.35)');
  }
  // rocks + corals (one coral changes colour)
  ell(ctx, 66, 492, 74, 34, '#4a6a7a');
  ell(ctx, 540, 496, 80, 38, '#446274');
  ell(ctx, 300, 508, 58, 22, '#527486');
  coralBranch(ctx, 58, 486, 1.05, '#ff7a8c');
  coralBranch(ctx, 116, 500, 0.8, '#ffb340');
  coralBranch(ctx, 540, 492, 1.1, has('coral') ? '#3ecf9a' : '#b490e0');
  coralBranch(ctx, 478, 506, 0.75, '#ff9d5c');
  // anemone + tube sponges
  for (let i = 0; i < 12; i++) {
    const a = (i / 12 - 0.5) * 2.2;
    line(ctx, 196, 506, 196 + Math.sin(a) * 26, 506 - Math.cos(a) * 24, '#e86aa8', 5);
    circ(ctx, 196 + Math.sin(a) * 26, 506 - Math.cos(a) * 24, 4, '#ffb3d1');
  }
  for (const [x, h, c] of [[392, 52, '#e8a33c'], [412, 38, '#d97a5c'], [374, 34, '#e8c96a']]) {
    fillRR(ctx, x - 9, 512 - h, 18, h, 7, c);
    ell(ctx, x, 512 - h, 9, 4.6, 'rgba(90,50,20,0.55)');
  }
  seaweed(ctx, 156, 512, 128, '#2e8a5e', 606);
  seaweed(ctx, 446, 516, 104, '#357a52', 607);
  seaweed(ctx, 24, 520, 92, '#2e8a5e', 608);
  // turtle cruising top-left
  ell(ctx, 150, 118, 52, 30, '#4a8a62', -0.12);
  ell(ctx, 150, 112, 42, 23, '#5e9e72', -0.12);
  for (const [hx, hy, hr] of [[132, 104, 11], [156, 98, 9], [168, 116, 10], [140, 122, 8]]) {
    poly(ctx, [[hx - hr, hy], [hx - hr / 2, hy - hr * 0.85], [hx + hr / 2, hy - hr * 0.85], [hx + hr, hy], [hx + hr / 2, hy + hr * 0.85], [hx - hr / 2, hy + hr * 0.85]], 'rgba(30,80,55,0.5)');
  }
  circ(ctx, 208, 108, 13, '#6aa87e');
  circ(ctx, 212, 104, 2.6, '#12303f');
  ell(ctx, 196, 136, 20, 8, '#4a8a62', 0.7);
  ell(ctx, 104, 140, 18, 7.4, '#4a8a62', -0.6);
  ell(ctx, 112, 92, 17, 7, '#5e9e72', 0.5);
  // fish school (one fish changes colour)
  const school = [
    [300, 150, 0.95], [344, 128, 0.85], [388, 148, 1.0], [322, 186, 0.8],
    [368, 182, 0.9], [414, 116, 0.75], [276, 116, 0.7], [430, 166, 0.8],
  ];
  school.forEach(([x, y, s], i) => {
    const color = i === 2 && has('fish') ? '#4aa8d8' : '#ffb340';
    fish(ctx, x, y, s, color, 1);
  });
  fish(ctx, 96, 268, 1.15, '#ff7a5c', 1);
  fish(ctx, 520, 262, 1.05, '#3ecf9a', -1);
  fish(ctx, 470, 316, 0.8, '#e86aa8', -1);
  // jellyfish (a third appears)
  function jelly(x, y, s, color) {
    glow(ctx, x, y, 44 * s, 'rgba(255,190,220,0.8)', 0.35);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 24 * s, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(x + 12 * s, y + 8 * s, x, y + 3 * s);
    ctx.quadraticCurveTo(x - 12 * s, y + 8 * s, x - 24 * s, y);
    ctx.fill();
    ell(ctx, x - 8 * s, y - 12 * s, 8 * s, 5 * s, 'rgba(255,255,255,0.4)', -0.5);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.4 * s;
    ctx.lineCap = 'round';
    for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) {
      ctx.beginPath();
      ctx.moveTo(x + f * 24 * s, y + 4 * s);
      ctx.quadraticCurveTo(x + f * 30 * s, y + 30 * s, x + f * 20 * s, y + 54 * s);
      ctx.stroke();
    }
  }
  jelly(508, 92, 1.0, 'rgba(240,160,205,0.85)');
  jelly(66, 196, 0.72, 'rgba(160,205,255,0.85)');
  if (has('jelly')) jelly(352, 262, 0.82, 'rgba(200,170,255,0.85)');
  // seahorse by the left coral (present or gone)
  if (!has('seahorse')) {
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(150, 318);
    ctx.quadraticCurveTo(128, 348, 146, 374);
    ctx.quadraticCurveTo(162, 396, 142, 404);
    ctx.stroke();
    circ(ctx, 152, 312, 12, '#e8c96a');
    poly(ctx, [[160, 306], [180, 312], [160, 318]], '#e8c96a');
    poly(ctx, [[144, 302], [138, 286], [152, 298]], '#d9a83c');
    circ(ctx, 154, 309, 2.6, '#12303f');
    ell(ctx, 132, 344, 13, 6, 'rgba(255,230,160,0.75)', -0.7);
    for (let i = 0; i < 4; i++) line(ctx, 136 + i * 2, 332 + i * 15, 152 + i * 2, 336 + i * 15, 'rgba(150,105,30,0.55)', 3);
  }
  // bubble column (present or gone)
  if (!has('bubbles')) {
    const brng = rngFor(606, 21);
    for (let i = 0; i < 15; i++) {
      const bx = 238 + (brng() - 0.5) * 26;
      const by = 452 - i * 15 - brng() * 8;
      const br = 3.4 + brng() * 5.4;
      ctx.strokeStyle = 'rgba(220,245,255,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
      circ(ctx, bx - br * 0.34, by - br * 0.34, br * 0.26, 'rgba(255,255,255,0.8)');
    }
  }
  // anchor half-buried, left
  ctx.save();
  ctx.translate(252, 470);
  ctx.rotate(0.5);
  line(ctx, 0, -52, 0, 26, '#3c4a56', 9);
  line(ctx, -22, -40, 22, -40, '#3c4a56', 7);
  ctx.strokeStyle = '#3c4a56'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 2, 34, 0.25, Math.PI - 0.25); ctx.stroke();
  poly(ctx, [[-40, 14], [-24, 2], [-20, 22]], '#3c4a56');
  poly(ctx, [[40, 14], [24, 2], [20, 22]], '#3c4a56');
  ctx.strokeStyle = '#5a6a76'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -62, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // clam with pearl (open or shut)
  shadow(ctx, 118, 532, 52, 8);
  if (has('clam')) {
    ell(ctx, 118, 520, 46, 20, '#b490e0');
    ctx.strokeStyle = 'rgba(90,60,140,0.5)'; ctx.lineWidth = 3;
    for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(118, 534);
      ctx.lineTo(118 + f * 62, 506);
      ctx.stroke();
    }
  } else {
    ell(ctx, 118, 526, 46, 17, '#9a78cc');
    ctx.save();
    ctx.translate(78, 522);
    ctx.rotate(-0.62);
    ell(ctx, 40, 0, 46, 18, '#b490e0');
    ctx.strokeStyle = 'rgba(90,60,140,0.5)'; ctx.lineWidth = 3;
    for (const f of [-0.4, 0, 0.4]) {
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(80, f * 26); ctx.stroke();
    }
    ctx.restore();
    ell(ctx, 118, 522, 34, 11, '#f0dcf5');
    glow(ctx, 118, 514, 30, 'rgba(255,240,255,0.95)', 0.6);
    circ(ctx, 118, 513, 11, '#fff6ff');
    circ(ctx, 114, 509, 3.6, '#ffffff');
  }
  // starfish (colour change) + shells
  function starfish(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? r * 0.48 : r;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad * 0.82;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    circ(ctx, x, y, 3.4, 'rgba(255,255,255,0.55)');
  }
  starfish(316, 528, 24, has('star') ? '#3ecf9a' : '#ff8c42');
  starfish(210, 540, 15, '#e86aa8');
  ell(ctx, 372, 540, 13, 8, '#f4d9c8', 0.4);
  ell(ctx, 52, 544, 11, 7, '#f0c8d8', -0.3);
  // octopus peeking from the right rock (present or gone)
  if (!has('octopus')) {
    ell(ctx, 430, 452, 26, 24, '#e86a8c');
    circ(ctx, 420, 446, 4.6, '#ffffff');
    circ(ctx, 440, 446, 4.6, '#ffffff');
    circ(ctx, 420, 447, 2.4, '#12303f');
    circ(ctx, 440, 447, 2.4, '#12303f');
    ctx.strokeStyle = '#e86a8c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const f of [-1, -0.4, 0.4, 1]) {
      ctx.beginPath();
      ctx.moveTo(430 + f * 16, 470);
      ctx.quadraticCurveTo(430 + f * 30, 482, 430 + f * 22, 492);
      ctx.stroke();
    }
    circ(ctx, 418, 432, 4, 'rgba(255,255,255,0.4)');
  }
  // treasure chest (open with coins, or shut)
  shadow(ctx, 512, 536, 56, 9);
  fillRR(ctx, 468, 494, 88, 42, 5, '#7c5334');
  for (const fx of [480, 512, 544]) fillRR(ctx, fx - 4, 494, 8, 42, 2, '#5a6a76');
  if (has('chest')) {
    ctx.fillStyle = '#8a6547';
    ctx.beginPath();
    ctx.arc(512, 494, 44, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a6a76'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(512, 494, 40, Math.PI, Math.PI * 2); ctx.stroke();
  } else {
    ctx.save();
    ctx.translate(468, 494);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#8a6547';
    ctx.beginPath();
    ctx.arc(44, 0, 44, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a6a76'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(44, 0, 40, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.restore();
    const crng2 = rngFor(606, 31);
    for (let i = 0; i < 26; i++) {
      const cx = 478 + crng2() * 68;
      const cy = 488 - Math.sin((cx - 478) / 68 * Math.PI) * 16 + crng2() * 7;
      circ(ctx, cx, cy, 6.4, '#f2c94c');
      circ(ctx, cx - 1.8, cy - 1.8, 2, '#ffe9ae');
    }
    sparkle(ctx, 496, 462, 9, '#fff3cf');
    sparkle(ctx, 534, 474, 7, '#fff3cf');
  }
  fillRR(ctx, 502, 492, 20, 24, 4, '#e8c96a');
  circ(ctx, 512, 502, 4, '#7c5c1e');
  plateFinish(ctx, PW, PH, 606);
}

// ------------------------------------------------------------------- roster
export const SCENES = [
  {
    id: 'harbor', name: 'Dawn Harbor', place: 'Plate I · the fishing pier at first light',
    draw: drawHarbor,
    diffs: [
      { id: 'gull', x: 186, y: 92, r: 40, label: 'A gull has flown off' },
      { id: 'window', x: 108, y: 260, r: 34, label: 'A shore-house window went dark' },
      { id: 'stripe', x: 516, y: 302, r: 58, label: 'The lighthouse stripes changed colour' },
      { id: 'sail', x: 292, y: 352, r: 46, label: 'The sail stripe changed colour' },
      { id: 'flag', x: 302, y: 424, r: 40, label: 'One bunting flag turned ink-dark' },
      { id: 'lantern', x: 96, y: 452, r: 40, label: 'The dock lantern went out' },
      { id: 'buoy', x: 338, y: 450, r: 38, label: 'The buoy changed colour' },
      { id: 'pier', x: 496, y: 458, r: 52, label: 'The pier number changed' },
      { id: 'barrel', x: 466, y: 512, r: 46, label: 'A barrel is missing' },
    ],
  },
  {
    id: 'market', name: 'Night Market', place: 'Plate II · lanterns, steam and string lights',
    draw: drawMarket,
    diffs: [
      { id: 'moon', x: 512, y: 76, r: 44, label: 'The crescent moon flipped' },
      { id: 'bulb', x: 152, y: 138, r: 38, label: 'One string-light bulb went dark' },
      { id: 'lantern', x: 118, y: 196, r: 46, label: 'The big lantern changed colour' },
      { id: 'awning', x: 112, y: 258, r: 56, label: 'The fruit-stall awning changed colour' },
      { id: 'sign', x: 306, y: 302, r: 54, label: 'The noodle sign reads differently' },
      { id: 'banner', x: 496, y: 431, r: 44, label: 'The banner symbol changed' },
      { id: 'fruit', x: 84, y: 368, r: 46, label: 'Oranges became apples' },
      { id: 'hat', x: 322, y: 452, r: 40, label: 'A shopper changed hats' },
      { id: 'cat', x: 534, y: 472, r: 46, label: 'The cat left its crate' },
    ],
  },
  {
    id: 'cabin', name: 'Forest Cabin', place: 'Plate III · a clearing under the pines',
    draw: drawCabin,
    diffs: [
      { id: 'smoke', x: 366, y: 160, r: 52, label: 'A smoke puff is missing' },
      { id: 'curtain', x: 224, y: 372, r: 46, label: 'The curtains changed colour' },
      { id: 'wreath', x: 306, y: 384, r: 42, label: 'The door wreath is gone' },
      { id: 'bird', x: 482, y: 316, r: 42, label: 'The bluebird flew away' },
      { id: 'sign', x: 150, y: 434, r: 52, label: 'The signpost points elsewhere' },
      { id: 'butterfly', x: 525, y: 378, r: 38, label: 'The butterfly changed colour' },
      { id: 'fox', x: 448, y: 480, r: 56, label: 'The fox slipped away' },
      { id: 'shroom', x: 92, y: 504, r: 46, label: 'The toadstools changed colour' },
    ],
  },
  {
    id: 'observatory', name: 'Observatory Hill', place: 'Plate IV · dusk over the star dome',
    draw: drawObservatory,
    diffs: [
      { id: 'comet', x: 300, y: 52, r: 56, label: 'The comet vanished' },
      { id: 'star', x: 216, y: 140, r: 42, label: 'A new star joined the constellation' },
      { id: 'ring', x: 508, y: 104, r: 52, label: 'The planet lost its ring' },
      { id: 'scope', x: 232, y: 212, r: 62, label: 'The telescope swung to a new star' },
      { id: 'flag', x: 266, y: 224, r: 40, label: 'The dome flag changed colour' },
      { id: 'dome', x: 322, y: 326, r: 54, label: 'The dome band changed colour' },
      { id: 'window', x: 282, y: 378, r: 40, label: 'An observatory window went dark' },
      { id: 'lamp', x: 404, y: 482, r: 42, label: 'A path lamp burns blue' },
    ],
  },
  {
    id: 'bakery', name: 'Bakery Street', place: 'Plate V · morning buns and bicycles',
    draw: drawBakery,
    diffs: [
      { id: 'clock', x: 300, y: 172, r: 44, label: 'The clock tower tells another time' },
      { id: 'flag', x: 211, y: 238, r: 42, label: 'A bunting flag is missing' },
      { id: 'awning', x: 300, y: 334, r: 58, label: 'The bakery awning changed colour' },
      { id: 'lamp', x: 496, y: 378, r: 42, label: 'The street lamp went out' },
      { id: 'bread', x: 272, y: 392, r: 42, label: 'One loaf turned plum-purple' },
      { id: 'price', x: 408, y: 392, r: 44, label: 'The price board changed' },
      { id: 'bike', x: 192, y: 450, r: 44, label: 'The bicycle basket lost its flowers' },
      { id: 'cat', x: 352, y: 444, r: 42, label: 'The step cat wandered off' },
      { id: 'pigeon', x: 424, y: 528, r: 42, label: 'A pigeon flew away' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', place: 'Plate VI · under the lagoon light',
    draw: drawReef,
    diffs: [
      { id: 'jelly', x: 352, y: 276, r: 50, label: 'A third jellyfish drifted in' },
      { id: 'fish', x: 388, y: 148, r: 44, label: 'One fish changed colour' },
      { id: 'bubbles', x: 238, y: 360, r: 52, label: 'The bubble column stopped' },
      { id: 'seahorse', x: 148, y: 356, r: 50, label: 'The seahorse swam off' },
      { id: 'coral', x: 540, y: 420, r: 56, label: 'The tall coral changed colour' },
      { id: 'octopus', x: 430, y: 462, r: 46, label: 'The octopus hid away' },
      { id: 'clam', x: 118, y: 512, r: 52, label: 'The clam shut on its pearl' },
      { id: 'star', x: 316, y: 528, r: 42, label: 'The starfish changed colour' },
      { id: 'chest', x: 512, y: 482, r: 56, label: 'The treasure chest slammed shut' },
    ],
  },
];
