// Procedural illustration helpers shared by every scene plate.
// All scatter (stars, leaves, stones) uses seeded RNG streams so the two
// twin panels render byte-for-byte the same base picture; only the flagged
// differences change between them.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A named sub-stream: variant branches can never shift another group's scatter.
export function rngFor(seed, salt) {
  return mulberry32((seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0);
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circ(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ell(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function poly(ctx, pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function skyGrad(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function cloud(ctx, x, y, s, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ell(ctx, x, y, 46 * s, 17 * s, color);
  ell(ctx, x - 30 * s, y + 5 * s, 30 * s, 13 * s, color);
  ell(ctx, x + 32 * s, y + 5 * s, 34 * s, 14 * s, color);
  ell(ctx, x + 2 * s, y - 11 * s, 30 * s, 15 * s, color);
  ctx.restore();
}

export function stars(ctx, seed, count, w, hMax, color = '#ffffff', alpha = 0.9) {
  const rng = rngFor(seed, 77);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rng() * w;
    const y = rng() * hMax;
    const r = 0.8 + rng() * 1.7;
    ctx.globalAlpha = alpha * (0.35 + rng() * 0.65);
    circ(ctx, x, y, r, color);
    if (rng() > 0.93) {
      line(ctx, x - r * 3.4, y, x + r * 3.4, y, color, 1);
      line(ctx, x, y - r * 3.4, x, y + r * 3.4, color, 1);
    }
  }
  ctx.restore();
}

export function pine(ctx, x, y, s, dark, mid) {
  // y is the ground line; s ~ height in px.
  fillRR(ctx, x - 3 * s / 60, y - 16 * s / 60, 6 * s / 60, 16 * s / 60, 2, '#5a4030');
  const tiers = [[0.52, 0.30], [0.40, 0.52], [0.27, 0.74]];
  for (const [halfW, top] of tiers) {
    poly(ctx, [
      [x - halfW * s, y - (top - 0.34) * s],
      [x + halfW * s, y - (top - 0.34) * s],
      [x, y - top * s - 0.26 * s],
    ], dark);
    poly(ctx, [
      [x, y - top * s - 0.26 * s],
      [x + halfW * s, y - (top - 0.34) * s],
      [x, y - (top - 0.34) * s],
    ], mid);
  }
}

export function roundTree(ctx, x, y, s, leaf, leafDark, trunk = '#6b4a33') {
  fillRR(ctx, x - 4, y - s * 0.42, 8, s * 0.42, 3, trunk);
  line(ctx, x, y - s * 0.34, x - s * 0.22, y - s * 0.52, trunk, 5);
  line(ctx, x, y - s * 0.36, x + s * 0.24, y - s * 0.55, trunk, 5);
  circ(ctx, x, y - s * 0.72, s * 0.34, leaf);
  circ(ctx, x - s * 0.26, y - s * 0.56, s * 0.24, leafDark);
  circ(ctx, x + s * 0.27, y - s * 0.58, s * 0.25, leaf);
  circ(ctx, x + s * 0.05, y - s * 0.88, s * 0.22, leaf);
  circ(ctx, x - s * 0.12, y - s * 0.78, s * 0.10, 'rgba(255,255,255,0.16)');
}

export function person(ctx, x, y, s, coat, skin = '#e8b48c', hat = null) {
  // Simple storybook figure; y = feet, s = height.
  line(ctx, x - 3 * s / 50, y, x - 2 * s / 50, y - s * 0.42, '#33414d', 5 * s / 50);
  line(ctx, x + 4 * s / 50, y, x + 2 * s / 50, y - s * 0.42, '#33414d', 5 * s / 50);
  fillRR(ctx, x - s * 0.17, y - s * 0.78, s * 0.34, s * 0.40, s * 0.10, coat);
  line(ctx, x - s * 0.16, y - s * 0.70, x - s * 0.30, y - s * 0.44, coat, 6 * s / 50);
  line(ctx, x + s * 0.16, y - s * 0.70, x + s * 0.30, y - s * 0.48, coat, 6 * s / 50);
  circ(ctx, x, y - s * 0.88, s * 0.13, skin);
  if (hat) {
    ell(ctx, x, y - s * 0.97, s * 0.20, s * 0.05, hat);
    fillRR(ctx, x - s * 0.12, y - s * 1.10, s * 0.24, s * 0.14, s * 0.05, hat);
  } else {
    ctx.fillStyle = '#4a3428';
    ctx.beginPath();
    ctx.arc(x, y - s * 0.90, s * 0.13, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

export function cat(ctx, x, y, s, color, flip = 1) {
  // Sitting cat silhouette; y = ground, s = height.
  ell(ctx, x, y - s * 0.30, s * 0.30, s * 0.32, color);
  circ(ctx, x + flip * s * 0.05, y - s * 0.72, s * 0.22, color);
  poly(ctx, [[x - s * 0.14, y - s * 0.86], [x - s * 0.10, y - s * 1.04], [x + s * 0.02, y - s * 0.90]], color);
  poly(ctx, [[x + s * 0.10, y - s * 0.90], [x + s * 0.22, y - s * 1.04], [x + s * 0.24, y - s * 0.84]], color);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - flip * s * 0.24, y - s * 0.10);
  ctx.quadraticCurveTo(x - flip * s * 0.55, y - s * 0.06, x - flip * s * 0.52, y - s * 0.42);
  ctx.stroke();
  circ(ctx, x + flip * s * 0.12, y - s * 0.72, s * 0.035, '#ffe9a8');
}

export function lantern(ctx, x, y, r, body, lit = true) {
  if (lit) glow(ctx, x, y, r * 3.1, 'rgba(255,190,90,0.85)', 0.5);
  line(ctx, x, y - r * 1.55, x, y - r * 0.92, 'rgba(20,30,40,0.7)', 2);
  ell(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = 'rgba(90,40,20,0.35)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 0.82 + 1.5, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRR(ctx, x - r * 0.34, y - r * 1.06, r * 0.68, r * 0.18, 2, '#7a4a26');
  fillRR(ctx, x - r * 0.34, y + r * 0.90, r * 0.68, r * 0.18, 2, '#7a4a26');
  line(ctx, x, y + r * 1.08, x, y + r * 1.5, '#c94f38', 2.4);
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors, flag = 13, skipIndex = -1, recolor = null) {
  const n = Math.max(5, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 34));
  ctx.strokeStyle = 'rgba(30,40,50,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / n;
    const mt = 1 - t;
    const px = mt * mt * x1 + 2 * mt * t * ((x1 + x2) / 2) + t * t * x2;
    const py = mt * mt * y1 + 2 * mt * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const color = recolor && recolor.index === i ? recolor.color : colors[i % colors.length];
    poly(ctx, [[px - flag / 2, py], [px + flag / 2, py], [px, py + flag * 1.25]], color);
  }
}

export function signBoard(ctx, x, y, w, h, board, text, textColor, fontPx) {
  fillRR(ctx, x - w / 2 + 3, y - h / 2 + 4, w, h, 6, 'rgba(0,0,0,0.25)');
  fillRR(ctx, x - w / 2, y - h / 2, w, h, 6, board);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.6;
  rr(ctx, x - w / 2 + 3.5, y - h / 2 + 3.5, w - 7, h - 7, 4);
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = `700 ${fontPx}px Georgia, "Palatino Linotype", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

export function windowLit(ctx, x, y, w, h, lit, frame = '#3c2e24') {
  fillRR(ctx, x - w / 2 - 2.5, y - h / 2 - 2.5, w + 5, h + 5, 3, frame);
  fillRR(ctx, x - w / 2, y - h / 2, w, h, 2, lit ? '#ffd98a' : '#274b5e');
  if (lit) glow(ctx, x, y, w * 1.5, 'rgba(255,205,110,0.8)', 0.35);
  line(ctx, x, y - h / 2, x, y + h / 2, frame, 2.4);
  line(ctx, x - w / 2, y, x + w / 2, y, frame, 2.4);
}

export function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.8, s * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.62, x, y);
  ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.62, x + s, y);
  ctx.stroke();
}

export function sparkle(ctx, x, y, r, color) {
  poly(ctx, [
    [x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22],
    [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22],
  ], color);
}

// Paper grain + vignette baked into each plate for an atlas-print feel.
export function plateFinish(ctx, w, h, seed) {
  const rng = rngFor(seed, 913);
  ctx.save();
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#ffffff' : '#1a2a33';
    ctx.fillRect(rng() * w, rng() * h, 1.4, 1.4);
  }
  ctx.restore();
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.86);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,20,28,0.20)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
