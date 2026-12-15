// Twin Atlas — shared layout, palette and tuning constants.
// The whole game renders on one 1280x800 logical canvas; each twin picture
// is drawn in its own 600x560 "plate" coordinate space.

export const W = 1280;
export const H = 800;
export const PLATE_W = 600;
export const PLATE_H = 560;

export const PANEL_L = { x: 28, y: 112, w: PLATE_W, h: PLATE_H };
export const PANEL_R = { x: 652, y: 112, w: PLATE_W, h: PLATE_H };
export const PANELS = [PANEL_L, PANEL_R];

export const INK = '#16262f';
export const INK_SOFT = '#2b4250';
export const PAPER = '#f4ead3';
export const PAPER_DIM = '#e7d9ba';
export const TEAL = '#17617a';
export const TEAL_DEEP = '#0e3d4f';
export const CORAL = '#ff5a3c';
export const AMBER = '#ffb340';
export const MINT = '#3ecf9a';
export const CREAM = '#fff8e8';

export const FONT_DISPLAY = 'Georgia, "Palatino Linotype", "Book Antiqua", serif';
export const FONT_UI = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';

// Gameplay tuning.
export const HINTS_PER_LEVEL = 3;
export const MISTAKES_PER_PENALTY = 3;   // every 3rd mistake adds time
export const PENALTY_SECONDS = 10;
export const POINTS_PER_FIND = 100;
export const COMBO_STEP = 25;            // extra points per streak step
export const MISTAKE_COST = 25;
export const HINT_COST = 40;
export const MAGNIFIER_ZOOM = 1.9;
export const MAGNIFIER_RADIUS = 112;

export const SAVE_KEY = 'twin-atlas-spot-difference-v1';

export function fmtTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
