// All rendering: backdrop, HUD, twin plates, markers, magnifier, and the
// title / atlas-map / help / pause / completion screens. Buttons are canvas
// regions rebuilt every frame into `buttons` for the input layer.

import {
  W, H, PLATE_W, PLATE_H, PANELS, INK, PAPER, PAPER_DIM, TEAL, TEAL_DEEP,
  CORAL, AMBER, MINT, CREAM, FONT_DISPLAY, FONT_UI, fmtTime, clamp,
  MAGNIFIER_ZOOM, MAGNIFIER_RADIUS,
} from './config.js';
import { rr, fillRR, circ, ell, line, sparkle } from './art.js';
import { SCENES } from './scenes.js';
import { sceneOf, remaining, accuracy, totalStars } from './state.js';

export const buttons = [];
const PLATE_SCALE = 2;
const plateCache = new Map();

// Prerender a scene plate (left = no flags, right = every difference).
export function plateCanvas(scene, variant) {
  const key = `${scene.id}:${variant ? 'twin' : 'orig'}`;
  if (plateCache.has(key)) return plateCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = PLATE_W * PLATE_SCALE;
  canvas.height = PLATE_H * PLATE_SCALE;
  const ctx = canvas.getContext('2d');
  ctx.scale(PLATE_SCALE, PLATE_SCALE);
  const flags = variant ? new Set(scene.diffs.map((d) => d.id)) : new Set();
  scene.draw(ctx, flags);
  plateCache.set(key, canvas);
  return canvas;
}

function text(ctx, str, x, y, { font, color = CREAM, align = 'left', baseline = 'alphabetic' } = {}) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

export function drawBackdrop(ctx, t) {
  const g = ctx.createRadialGradient(W / 2, H * 0.38, 120, W / 2, H / 2, 880);
  g.addColorStop(0, '#1d4a5e');
  g.addColorStop(0.55, '#12303f');
  g.addColorStop(1, '#0a1f2b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint atlas contour rings + graticule dots
  ctx.strokeStyle = 'rgba(244,234,211,0.055)';
  ctx.lineWidth = 1.4;
  for (const r of [180, 300, 430, 570, 720]) {
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.44, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(244,234,211,0.07)';
  for (let x = 40; x < W; x += 56) {
    for (let y = 36; y < H; y += 56) circ(ctx, x, y, 1.5, 'rgba(244,234,211,0.07)');
  }
  // slow drifting sparkles for life (never inside the plates)
  for (let i = 0; i < 22; i++) {
    const x = (i * 173 + 60) % W;
    const y = (i * 97 + 30 + Math.sin(t * 0.4 + i) * 6) % H;
    ctx.globalAlpha = 0.10 + 0.08 * Math.sin(t * 1.3 + i * 1.7);
    sparkle(ctx, x, y, 5, '#ffe9ae');
  }
  ctx.globalAlpha = 1;
}

function button(ctx, state, x, y, w, h, label, action, opts = {}) {
  const { primary = false, disabled = false, sub = null, fontPx = 17 } = opts;
  const hover = !disabled && state.mouse.inside
    && state.mouse.x >= x && state.mouse.x <= x + w
    && state.mouse.y >= y && state.mouse.y <= y + h;
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.45;
  fillRR(ctx, x, y + 3, w, h, h / 2, 'rgba(0,0,0,0.35)');
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (primary) {
    grad.addColorStop(0, hover ? '#ff7a5c' : '#ff5a3c');
    grad.addColorStop(1, hover ? '#e84a30' : '#d63f26');
  } else {
    grad.addColorStop(0, hover ? '#2b5a6e' : '#1d4256');
    grad.addColorStop(1, hover ? '#1d4256' : '#14303f');
  }
  ctx.fillStyle = grad;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = primary ? 'rgba(255,220,190,0.8)' : 'rgba(244,234,211,0.4)';
  ctx.lineWidth = 1.6;
  rr(ctx, x + 1, y + 1, w - 2, h - 2, h / 2 - 1);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + (sub ? -4 : 1), {
    font: `700 ${fontPx}px ${FONT_UI}`, color: '#fff8e8', align: 'center', baseline: 'middle',
  });
  if (sub) {
    text(ctx, sub, x + w / 2, y + h / 2 + 15, {
      font: `600 11.5px ${FONT_UI}`, color: 'rgba(255,248,232,0.75)', align: 'center', baseline: 'middle',
    });
  }
  ctx.restore();
  if (!disabled) buttons.push({ x, y, w, h, action });
  return hover;
}

function panelFrame(ctx, panel, label) {
  fillRR(ctx, panel.x - 9, panel.y - 9, panel.w + 18, panel.h + 18, 14, PAPER);
  fillRR(ctx, panel.x - 9, panel.y - 9, panel.w + 18, panel.h + 18, 14, 'rgba(0,0,0,0)');
  ctx.strokeStyle = 'rgba(120,90,50,0.55)';
  ctx.lineWidth = 2;
  rr(ctx, panel.x - 9, panel.y - 9, panel.w + 18, panel.h + 18, 14);
  ctx.stroke();
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 2.4;
  rr(ctx, panel.x - 3.5, panel.y - 3.5, panel.w + 7, panel.h + 7, 9);
  ctx.stroke();
  // plate label tag
  ctx.font = `700 13px ${FONT_UI}`;
  const tw = ctx.measureText(label).width + 26;
  fillRR(ctx, panel.x + 14, panel.y - 21, tw, 26, 13, TEAL_DEEP);
  ctx.strokeStyle = 'rgba(255,217,138,0.75)';
  ctx.lineWidth = 1.4;
  rr(ctx, panel.x + 14, panel.y - 21, tw, 26, 13);
  ctx.stroke();
  text(ctx, label, panel.x + 14 + tw / 2, panel.y - 7.5, {
    font: `700 13px ${FONT_UI}`, color: '#ffe9ae', align: 'center', baseline: 'middle',
  });
}

function drawPlate(ctx, scene, panel, variant) {
  ctx.save();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 6);
  ctx.clip();
  ctx.drawImage(plateCanvas(scene, variant), panel.x, panel.y, panel.w, panel.h);
  ctx.restore();
}

function foundRing(ctx, x, y, r, t, pop) {
  const scale = pop < 1 ? 1 + Math.sin(pop * Math.PI) * 0.35 : 1;
  const rad = r * scale * (1 + Math.sin(t * 2.6) * 0.022);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  ctx.strokeStyle = '#fff8e8';
  ctx.lineWidth = 8.5;
  ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // check badge
  const bx = x + rad * 0.74;
  const by = y - rad * 0.74;
  circ(ctx, bx, by, 13, MINT);
  ctx.strokeStyle = '#fff8e8';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#0e3d2e';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by + 0.5);
  ctx.lineTo(bx - 1.6, by + 5);
  ctx.lineTo(bx + 6.5, by - 5.5);
  ctx.stroke();
}

function hintRing(ctx, x, y, t) {
  const rad = 62 + Math.sin(t * 4.2) * 7;
  ctx.save();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 4;
  ctx.setLineDash([13, 10]);
  ctx.lineDashOffset = -t * 46;
  ctx.shadowColor = 'rgba(255,179,64,0.8)';
  ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  sparkle(ctx, x, y - rad - 12, 9 + Math.sin(t * 5) * 2.4, '#ffe9ae');
}

function drawPlayScene(ctx, state, t) {
  const scene = sceneOf(state);
  const shake = t < state.shakeUntil ? Math.sin(t * 70) * 4 : 0;
  PANELS.forEach((panel, i) => {
    const p = { ...panel, x: panel.x + shake };
    panelFrame(ctx, p, i === 0 ? 'PLATE A · ORIGINAL' : 'PLATE B · THE TWIN');
    drawPlate(ctx, scene, p, i === 1);
    ctx.save();
    rr(ctx, p.x, p.y, p.w, p.h, 6);
    ctx.clip();
    // hint region on both plates
    if (state.hintPulse && t < state.hintPulse.until) {
      const d = scene.diffs.find((dd) => dd.id === state.hintPulse.id);
      if (d) hintRing(ctx, p.x + d.x, p.y + d.y, t);
    }
    // found markers on both plates
    for (const d of scene.diffs) {
      if (!state.found.has(d.id)) continue;
      const pop = clamp((t - (state.foundAt[d.id] ?? -10)) / 0.45, 0, 1);
      foundRing(ctx, p.x + d.x, p.y + d.y, clamp(d.r * 0.8, 27, 47), t, pop);
    }
    // wrong-click ripples
    for (const rip of state.ripples) {
      if (rip.panel !== i) continue;
      const age = t - rip.at;
      if (age < 0 || age > 0.75) continue;
      const fade = 1 - age / 0.75;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#ff5a3c';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(p.x + rip.x, p.y + rip.y, 10 + age * 44, 0, Math.PI * 2); ctx.stroke();
      line(ctx, p.x + rip.x - 9, p.y + rip.y - 9, p.x + rip.x + 9, p.y + rip.y + 9, '#ff5a3c', 4.4);
      line(ctx, p.x + rip.x + 9, p.y + rip.y - 9, p.x + rip.x - 9, p.y + rip.y + 9, '#ff5a3c', 4.4);
      ctx.restore();
    }
    // celebration particles
    for (const pt of state.particles) {
      if (pt.panel !== i) continue;
      const age = t - pt.at;
      if (age < 0 || age > 0.9) continue;
      const px = p.x + pt.x + pt.vx * age;
      const py = p.y + pt.y + pt.vy * age + 190 * age * age;
      ctx.save();
      ctx.globalAlpha = 1 - age / 0.9;
      sparkle(ctx, px, py, pt.size, pt.color);
      ctx.restore();
    }
    ctx.restore();
  });
  // keyboard crosshair
  if (state.cursor.active && state.screen === 'play') {
    const p = PANELS[state.cursor.panel];
    const cx = p.x + state.cursor.x;
    const cy = p.y + state.cursor.y;
    ctx.save();
    ctx.strokeStyle = '#fff8e8';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = TEAL;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      line(ctx, cx + dx * 15, cy + dy * 15, cx + dx * 30, cy + dy * 30, '#fff8e8', 4.4);
      line(ctx, cx + dx * 15, cy + dy * 15, cx + dx * 30, cy + dy * 30, TEAL, 2.4);
    }
    circ(ctx, cx, cy, 3, CORAL);
    ctx.restore();
  }
  // magnifier lens follows the mouse (or keyboard cursor)
  if (state.magnifier && state.screen === 'play') {
    let mx = state.mouse.x;
    let my = state.mouse.y;
    let panelIndex = PANELS.findIndex((p) => mx >= p.x && mx <= p.x + p.w && my >= p.y && my <= p.y + p.h);
    if (panelIndex < 0 && state.cursor.active) {
      panelIndex = state.cursor.panel;
      mx = PANELS[panelIndex].x + state.cursor.x;
      my = PANELS[panelIndex].y + state.cursor.y;
    }
    if (panelIndex >= 0) {
      const p = PANELS[panelIndex];
      const px = mx - p.x;
      const py = my - p.y;
      const R = MAGNIFIER_RADIUS;
      const src = (2 * R / MAGNIFIER_ZOOM) * PLATE_SCALE;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 18;
      circ(ctx, mx, my, R + 5, '#8a6547');
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.arc(mx, my, R, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(
        plateCanvas(scene, panelIndex === 1),
        (px - R / MAGNIFIER_ZOOM) * PLATE_SCALE,
        (py - R / MAGNIFIER_ZOOM) * PLATE_SCALE,
        src, src, mx - R, my - R, 2 * R, 2 * R,
      );
      // rings inside the lens, magnified
      for (const d of scene.diffs) {
        if (!state.found.has(d.id)) continue;
        const lx = mx + (d.x - px) * MAGNIFIER_ZOOM;
        const ly = my + (d.y - py) * MAGNIFIER_ZOOM;
        if (Math.hypot(lx - mx, ly - my) < R + 50) {
          foundRing(ctx, lx, ly, clamp(d.r * 0.8, 27, 47) * MAGNIFIER_ZOOM, t, 1);
        }
      }
      ell(ctx, mx - R * 0.36, my - R * 0.44, R * 0.42, R * 0.20, 'rgba(255,255,255,0.20)', -0.6);
      ctx.restore();
      ctx.strokeStyle = '#c9a876';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(mx, my, R + 2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#6b4a33';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx + R * 0.72, my + R * 0.72);
      ctx.lineTo(mx + R * 1.18, my + R * 1.18);
      ctx.stroke();
      fillRR(ctx, mx - 34, my + R - 14, 68, 26, 13, TEAL_DEEP);
      text(ctx, '×1.9 LENS', mx, my + R - 0.5, {
        font: `700 13px ${FONT_UI}`, color: '#ffe9ae', align: 'center', baseline: 'middle',
      });
    }
  }
}

function chip(ctx, x, y, w, label, value, valueColor = CREAM) {
  fillRR(ctx, x, y, w, 76, 18, 'rgba(10,31,43,0.72)');
  ctx.strokeStyle = 'rgba(244,234,211,0.35)';
  ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, 76, 18);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + 24, {
    font: `700 12.5px ${FONT_UI}`, color: 'rgba(244,234,211,0.72)', align: 'center',
  });
  text(ctx, value, x + w / 2, y + 60, {
    font: `800 30px ${FONT_UI}`, color: valueColor, align: 'center',
  });
}

function drawHud(ctx, state) {
  const scene = sceneOf(state);
  const total = scene.diffs.length;
  const found = state.found.size;
  const left = remaining(state);
  // level identity, left
  text(ctx, 'T W I N   A T L A S', 30, 32, { font: `700 15px ${FONT_UI}`, color: AMBER });
  text(ctx, `${state.levelIndex + 1}. ${scene.name}`, 28, 68, {
    font: `700 31px ${FONT_DISPLAY}`, color: CREAM,
  });
  text(ctx, scene.place, 30, 86, { font: `italic 14.5px ${FONT_DISPLAY}`, color: 'rgba(244,234,211,0.78)' });
  // the big remaining counter, centre
  const px = 404; const pw = 472;
  fillRR(ctx, px, 16, pw, 80, 40, 'rgba(10,31,43,0.82)');
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2.6;
  rr(ctx, px, 16, pw, 80, 40);
  ctx.stroke();
  text(ctx, `FOUND ${found} OF ${total}`, px + 118, 66, {
    font: `800 25px ${FONT_UI}`, color: MINT, align: 'center',
  });
  line(ctx, px + 232, 30, px + 232, 82, 'rgba(244,234,211,0.35)', 2);
  text(ctx, left === 0 ? 'ALL FOUND!' : `${left} REMAINING`, px + 352, 68, {
    font: `900 33px ${FONT_UI}`, color: left === 0 ? MINT : '#ffb340', align: 'center',
  });
  // timer + score, right
  chip(ctx, 892, 16, 168, 'TIME', fmtTime(state.elapsed));
  chip(ctx, 1072, 16, 180, 'SCORE', String(state.score), '#ffe9ae');
}

function drawBottomBar(ctx, state, t) {
  const scene = sceneOf(state);
  // progress pips + streak/mistakes, left of the info row
  let x = 30;
  for (const d of scene.diffs) {
    const got = state.found.has(d.id);
    circ(ctx, x + 9, 704, 9, got ? MINT : 'rgba(244,234,211,0.18)');
    if (got) {
      ctx.strokeStyle = '#0e3d2e';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 4.5, 704.5);
      ctx.lineTo(x + 7.8, 708);
      ctx.lineTo(x + 14, 700);
      ctx.stroke();
    }
    x += 26;
  }
  const streakText = state.streak >= 2 ? `Streak ×${state.streak}  ·  ` : '';
  text(ctx, `${streakText}Mistakes ${state.mistakes}  (every 3rd adds 10s)`, x + 14, 710, {
    font: `600 15.5px ${FONT_UI}`, color: 'rgba(244,234,211,0.85)',
  });
  text(ctx, 'Click either plate · Arrows + Enter · H hint · M lens · P pause', 1252, 710, {
    font: `600 14.5px ${FONT_UI}`, color: 'rgba(244,234,211,0.6)', align: 'right',
  });
  // action buttons
  const defs = [
    [`Hint × ${state.hintsLeft}`, 'hint', { disabled: state.hintsLeft <= 0 || remaining(state) === 0, sub: 'key H · −40 pts' }],
    [state.magnifier ? 'Lens: ON' : 'Magnifier', 'magnifier', { sub: 'key M' }],
    ['Restart', 'restart', { sub: 'key R' }],
    ['Pause', 'pause', { sub: 'key P' }],
    ['How to Play', 'help', { sub: 'key ?' }],
    ['Atlas Map', 'map', { sub: 'keys 1–6 jump' }],
    [state.progress.muted ? 'Sound: OFF' : 'Sound: ON', 'sound', { sub: 'key V' }],
  ];
  const bw = 164; const gap = 12;
  let bx = 28;
  for (const [label, action, opts] of defs) {
    button(ctx, state, bx, 726, bw, 54, label, action, { ...opts, fontPx: 17.5 });
    bx += bw + gap;
  }
  // toast message over the plates' lower edge
  if (state.message && t < state.messageUntil) {
    ctx.font = `700 19px ${FONT_UI}`;
    const tw = Math.min(920, ctx.measureText(state.message).width + 52);
    fillRR(ctx, W / 2 - tw / 2, 640, tw, 42, 21, 'rgba(10,31,43,0.88)');
    ctx.strokeStyle = 'rgba(255,179,64,0.8)';
    ctx.lineWidth = 1.8;
    rr(ctx, W / 2 - tw / 2, 640, tw, 42, 21);
    ctx.stroke();
    text(ctx, state.message, W / 2, 662, {
      font: `700 19px ${FONT_UI}`, color: '#ffe9ae', align: 'center', baseline: 'middle',
    });
  }
}

export function drawPlay(ctx, state, t) {
  buttons.length = 0;
  drawBackdrop(ctx, t);
  drawHud(ctx, state);
  drawPlayScene(ctx, state, t);
  drawBottomBar(ctx, state, t);
  if (state.paused) drawPause(ctx, state);
  if (state.helpOpen) drawHelp(ctx, state);
}

function starRow(ctx, cx, cy, earned, r = 17) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (r * 2.5);
    ctx.save();
    if (i < earned) {
      ctx.shadowColor = 'rgba(255,179,64,0.85)';
      ctx.shadowBlur = 13;
    }
    ctx.fillStyle = i < earned ? '#ffb340' : 'rgba(244,234,211,0.22)';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const rad = k % 2 ? r * 0.46 : r;
      const px = x + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function overlayPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6,18,26,0.46)';
  ctx.fillRect(0, 0, W, H);
  fillRR(ctx, x, y + 6, w, h, 24, 'rgba(0,0,0,0.4)');
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#fdf6e0');
  g.addColorStop(1, '#f0dfba');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 3;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 20);
  ctx.stroke();
}

export function drawComplete(ctx, state, t) {
  buttons.length = 0;
  drawBackdrop(ctx, t);
  drawHud(ctx, state);
  drawPlayScene(ctx, state, t);
  drawBottomBar(ctx, state, t);
  const r = state.lastResult || { stars: 3, timeBonus: 0, total: state.score };
  const scene = sceneOf(state);
  const isLast = state.levelIndex === SCENES.length - 1;
  const x = 390; const y = 196; const w = 500; const h = 408;
  overlayPanel(ctx, x, y, w, h);
  text(ctx, 'PLATE COMPLETE', W / 2, y + 56, {
    font: `700 16px ${FONT_UI}`, color: TEAL, align: 'center',
  });
  text(ctx, scene.name, W / 2, y + 102, {
    font: `700 40px ${FONT_DISPLAY}`, color: INK, align: 'center',
  });
  starRow(ctx, W / 2, y + 148, r.stars, 24);
  const rows = [
    ['Time', fmtTime(state.elapsed)],
    ['Accuracy', `${accuracy(state)}%  (${state.mistakes} mistake${state.mistakes === 1 ? '' : 's'})`],
    ['Best streak', `×${state.bestStreak}`],
    ['Time bonus', `+${r.timeBonus}`],
    ['Plate score', String(r.total)],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 196 + i * 33;
    text(ctx, label, x + 74, ry, { font: `600 17px ${FONT_UI}`, color: '#5a6a72' });
    text(ctx, value, x + w - 74, ry, {
      font: `800 18px ${FONT_UI}`, color: INK, align: 'right',
    });
    if (i < rows.length - 1) line(ctx, x + 74, ry + 11, x + w - 74, ry + 11, 'rgba(23,97,122,0.18)', 1.6);
  });
  const by = y + h - 72;
  button(ctx, state, x + 36, by, 196, 52, 'Atlas Map', 'map', { fontPx: 17 });
  button(ctx, state, x + w - 232, by, 196, 52, isLast ? 'Finish Atlas' : 'Next Plate →', 'next', {
    primary: true, fontPx: 17,
  });
}

export function drawTitle(ctx, state, t) {
  buttons.length = 0;
  drawBackdrop(ctx, t);
  text(ctx, 'T H E   A T L A S   O F', W / 2, 84, {
    font: `700 19px ${FONT_UI}`, color: AMBER, align: 'center',
  });
  text(ctx, 'Twin Atlas', W / 2, 158, {
    font: `700 92px ${FONT_DISPLAY}`, color: CREAM, align: 'center',
  });
  text(ctx, 'S P O T   T H E   D I F F E R E N C E', W / 2, 202, {
    font: `800 24px ${FONT_UI}`, color: MINT, align: 'center',
  });
  text(ctx, 'Six illustrated plates, each printed twice — with a handful of quiet changes.', W / 2, 238, {
    font: `italic 19px ${FONT_DISPLAY}`, color: 'rgba(244,234,211,0.85)', align: 'center',
  });
  // twin preview plates with two rings already found
  const scene = SCENES[0];
  const preview = [
    { x: 212, y: 272, w: 400, h: 374 },
    { x: 668, y: 272, w: 400, h: 374 },
  ];
  preview.forEach((p, i) => {
    panelFrame(ctx, p, i === 0 ? 'PLATE A' : 'PLATE B');
    ctx.save();
    rr(ctx, p.x, p.y, p.w, p.h, 6);
    ctx.clip();
    ctx.drawImage(plateCanvas(scene, i === 1), p.x, p.y, p.w, p.h);
    ctx.restore();
    for (const id of ['stripe', 'sail']) {
      const d = scene.diffs.find((dd) => dd.id === id);
      foundRing(ctx, p.x + d.x * p.w / PLATE_W, p.y + d.y * p.h / PLATE_H, 30, t, 1);
    }
  });
  text(ctx, 'FOUND 2 OF 9 · 7 REMAINING', W / 2, 688, {
    font: `900 25px ${FONT_UI}`, color: AMBER, align: 'center',
  });
  const stars = totalStars(state.progress);
  const started = stars > 0 || state.progress.unlocked > 1;
  button(ctx, state, 352, 712, 264, 58, started ? 'Continue the Hunt' : 'Start the Hunt', 'continue', {
    primary: true, fontPx: 20,
  });
  button(ctx, state, 632, 712, 180, 58, 'Atlas Map', 'map', { fontPx: 18 });
  button(ctx, state, 828, 712, 180, 58, 'How to Play', 'help', { fontPx: 18 });
  if (started) {
    text(ctx, `Atlas progress: ${stars} of 18 stars`, 30, 748, {
      font: `700 16px ${FONT_UI}`, color: 'rgba(244,234,211,0.8)',
    });
  }
  if (state.helpOpen) drawHelp(ctx, state);
}

export function drawMap(ctx, state, t) {
  buttons.length = 0;
  drawBackdrop(ctx, t);
  text(ctx, 'THE ATLAS', W / 2, 74, {
    font: `700 52px ${FONT_DISPLAY}`, color: CREAM, align: 'center',
  });
  text(ctx, `Six twin plates · ${totalStars(state.progress)} of 18 stars gathered`, W / 2, 110, {
    font: `italic 19px ${FONT_DISPLAY}`, color: 'rgba(244,234,211,0.85)', align: 'center',
  });
  const cardW = 392; const cardH = 272; const gap = 24;
  const x0 = (W - cardW * 3 - gap * 2) / 2;
  SCENES.forEach((scene, i) => {
    const cx = x0 + (i % 3) * (cardW + gap);
    const cy = 140 + Math.floor(i / 3) * (cardH + 22);
    const locked = i >= state.progress.unlocked;
    const hover = !locked && state.mouse.inside
      && state.mouse.x >= cx && state.mouse.x <= cx + cardW
      && state.mouse.y >= cy && state.mouse.y <= cy + cardH;
    fillRR(ctx, cx, cy + 5, cardW, cardH, 18, 'rgba(0,0,0,0.4)');
    fillRR(ctx, cx, cy, cardW, cardH, 18, PAPER);
    ctx.strokeStyle = hover ? AMBER : 'rgba(120,90,50,0.6)';
    ctx.lineWidth = hover ? 3.4 : 2;
    rr(ctx, cx, cy, cardW, cardH, 18);
    ctx.stroke();
    // thumbnail
    ctx.save();
    rr(ctx, cx + 14, cy + 14, cardW - 28, 168, 10);
    ctx.clip();
    ctx.drawImage(plateCanvas(scene, false), 0, 180, 1200, 554, cx + 14, cy + 14, cardW - 28, 168);
    if (locked) {
      ctx.fillStyle = 'rgba(10,31,43,0.66)';
      ctx.fillRect(cx + 14, cy + 14, cardW - 28, 168);
    }
    ctx.restore();
    if (locked) {
      circ(ctx, cx + cardW / 2, cy + 92, 27, 'rgba(244,234,211,0.92)');
      fillRR(ctx, cx + cardW / 2 - 13, cy + 92, 26, 22, 5, TEAL_DEEP);
      ctx.strokeStyle = TEAL_DEEP;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx + cardW / 2, cy + 92, 10, Math.PI, Math.PI * 2);
      ctx.stroke();
      circ(ctx, cx + cardW / 2, cy + 102, 3.6, '#ffe9ae');
      text(ctx, 'Finish the plate before to unlock', cx + cardW / 2, cy + 152, {
        font: `700 15px ${FONT_UI}`, color: CREAM, align: 'center',
      });
    }
    text(ctx, `${i + 1}. ${scene.name}`, cx + 20, cy + 216, {
      font: `700 24px ${FONT_DISPLAY}`, color: INK,
    });
    starRow(ctx, cx + cardW - 62, cy + 208, state.progress.stars[scene.id] || 0, 13);
    const best = state.progress.best[scene.id];
    const sub = locked
      ? `${scene.diffs.length} differences hidden`
      : best
        ? `${scene.diffs.length} differences · best ${best.score} pts in ${fmtTime(best.time)}`
        : `${scene.diffs.length} differences · not yet hunted`;
    text(ctx, sub, cx + 20, cy + 246, { font: `600 15.5px ${FONT_UI}`, color: '#5a6a72' });
    if (!locked) buttons.push({ x: cx, y: cy, w: cardW, h: cardH, action: `level:${i}` });
  });
  button(ctx, state, 28, 726, 180, 54, '← Title', 'title', { fontPx: 17 });
  text(ctx, 'Pick a plate to hunt its twin. Stars reward a clean, quick, unaided eye.', W / 2, 760, {
    font: `italic 17px ${FONT_DISPLAY}`, color: 'rgba(244,234,211,0.75)', align: 'center',
  });
  if (state.helpOpen) drawHelp(ctx, state);
}

export function drawCampaign(ctx, state, t) {
  buttons.length = 0;
  drawBackdrop(ctx, t);
  text(ctx, 'THE ATLAS IS COMPLETE', W / 2, 170, {
    font: `700 58px ${FONT_DISPLAY}`, color: CREAM, align: 'center',
  });
  text(ctx, 'Every twin plate has been reconciled, difference by difference.', W / 2, 218, {
    font: `italic 21px ${FONT_DISPLAY}`, color: 'rgba(244,234,211,0.88)', align: 'center',
  });
  starRow(ctx, W / 2, 300, 3, 34);
  text(ctx, `${totalStars(state.progress)} of 18 stars`, W / 2, 372, {
    font: `900 34px ${FONT_UI}`, color: AMBER, align: 'center',
  });
  // six thumbnails in a row
  SCENES.forEach((scene, i) => {
    const x = 128 + i * 176;
    fillRR(ctx, x - 5, 425, 166, 156, 12, PAPER);
    ctx.save();
    rr(ctx, x, 430, 156, 146, 8);
    ctx.clip();
    ctx.drawImage(plateCanvas(scene, i % 2 === 1), x, 430, 156, 146);
    ctx.restore();
    starRow(ctx, x + 78, 606, state.progress.stars[scene.id] || 0, 11);
  });
  button(ctx, state, 452, 660, 180, 58, 'Atlas Map', 'map', { fontPx: 18 });
  button(ctx, state, 648, 660, 180, 58, 'Hunt Again', 'continue', { primary: true, fontPx: 18 });
  if (state.helpOpen) drawHelp(ctx, state);
}

function drawPause(ctx, state) {
  const x = 440; const y = 240; const w = 400; const h = 330;
  overlayPanel(ctx, x, y, w, h);
  text(ctx, 'PAUSED', W / 2, y + 74, {
    font: `700 42px ${FONT_DISPLAY}`, color: INK, align: 'center',
  });
  text(ctx, 'The twins wait, patiently identical-ish.', W / 2, y + 112, {
    font: `italic 17px ${FONT_DISPLAY}`, color: '#5a6a72', align: 'center',
  });
  button(ctx, state, x + 70, y + 140, w - 140, 54, 'Resume', 'resume', { primary: true, fontPx: 19 });
  button(ctx, state, x + 70, y + 208, w - 140, 54, 'Restart Plate', 'restart', { fontPx: 18 });
  button(ctx, state, x + 70, y + 276, w - 140, 54, 'Atlas Map', 'map', { fontPx: 18 });
}

function drawHelp(ctx, state) {
  const x = 290; const y = 92; const w = 700; const h = 616;
  overlayPanel(ctx, x, y, w, h);
  text(ctx, 'HOW TO PLAY', W / 2, y + 58, {
    font: `700 38px ${FONT_DISPLAY}`, color: INK, align: 'center',
  });
  const lines = [
    ['The hunt', 'Each plate is printed twice. The twin (Plate B) hides 8–9 quiet'],
    ['', 'changes: a colour swapped, an object gone, a sign reworded.'],
    ['Marking', 'Click the change on EITHER plate. A ring marks it on both,'],
    ['', 'and the counter shows how many remain.'],
    ['Mistakes', 'A wrong click costs 25 points and breaks your streak.'],
    ['', 'Every third mistake adds 10 seconds. No instant failure.'],
    ['Scoring', '100 points per find, +25 more for each streak step.'],
    ['', 'Finish fast for a time bonus; stars reward clean hunts.'],
    ['Hint (H)', 'Three per plate. A pulsing ring circles one unfound change.'],
    ['Lens (M)', 'A magnifying lens follows your mouse at ×1.9 zoom.'],
    ['Keyboard', 'Arrows or WASD move the crosshair, Enter/Space marks,'],
    ['', 'Tab swaps plates, 1–6 jump to a plate, R restart, P pause, V sound.'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 108 + i * 34;
    if (head) {
      text(ctx, head, x + 52, ly, { font: `800 17.5px ${FONT_UI}`, color: TEAL });
    }
    text(ctx, body, x + 196, ly, { font: `500 17.5px ${FONT_UI}`, color: INK });
  });
  button(ctx, state, W / 2 - 110, y + h - 76, 220, 54, 'Back to the Hunt', 'close-help', {
    primary: true, fontPx: 18,
  });
}
