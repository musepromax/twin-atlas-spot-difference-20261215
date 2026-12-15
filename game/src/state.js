// Game state, campaign progress persistence and scoring rules.

import {
  HINTS_PER_LEVEL, SAVE_KEY, POINTS_PER_FIND, COMBO_STEP, MISTAKE_COST,
} from './config.js';
import { SCENES } from './scenes.js';

export function loadProgress() {
  const fresh = { stars: {}, best: {}, unlocked: 1, muted: false };
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    return {
      stars: parsed.stars || {},
      best: parsed.best || {},
      unlocked: Math.max(1, Math.min(SCENES.length, parsed.unlocked || 1)),
      muted: !!parsed.muted,
    };
  } catch {
    return fresh; // file:// or private mode: play on without saving
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Storage unavailable; progress simply lasts for this session.
  }
}

export function createState() {
  return {
    screen: 'title',          // title | map | play | complete | campaign
    helpOpen: false,
    paused: false,
    levelIndex: 0,
    found: new Set(),         // difference ids found this attempt
    foundAt: {},              // id -> animation time found (ring pop)
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    elapsed: 0,               // seconds, penalty time included
    magnifier: false,
    mouse: { x: 640, y: 400, inside: false },
    cursor: { panel: 0, x: 300, y: 280, active: false }, // keyboard crosshair, plate space
    message: '',
    messageUntil: 0,
    hintPulse: null,          // { id, until } region being hinted
    ripples: [],              // wrong-click markers { panel, x, y, at }
    particles: [],            // celebration sparks { panel, x, y, vx, vy, at, color }
    shakeUntil: 0,
    lastResult: null,         // filled on level completion
    shotMode: false,
    animTime: 0,
    progress: loadProgress(),
  };
}

export function sceneOf(state) {
  return SCENES[state.levelIndex];
}

export function remaining(state) {
  return sceneOf(state).diffs.length - state.found.size;
}

export function startLevel(state, levelIndex) {
  state.levelIndex = levelIndex;
  state.screen = 'play';
  state.paused = false;
  state.helpOpen = false;
  state.found = new Set();
  state.foundAt = {};
  state.mistakes = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.score = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintsUsed = 0;
  state.elapsed = 0;
  state.message = `Find all ${sceneOf(state).diffs.length} differences between the twin plates.`;
  state.messageUntil = state.animTime + 4;
  state.hintPulse = null;
  state.ripples = [];
  state.particles = [];
  state.cursor = { panel: 0, x: 300, y: 280, active: false };
}

export function pointsForFind(streak) {
  return POINTS_PER_FIND + Math.max(0, streak - 1) * COMBO_STEP;
}

export function applyMistake(state) {
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - MISTAKE_COST);
}

export function accuracy(state) {
  const tries = state.found.size + state.mistakes;
  return tries === 0 ? 100 : Math.round((state.found.size / tries) * 100);
}

// Stars reward a clean, quick, unaided hunt.
export function starsFor(state) {
  let stars = 1;
  if (state.mistakes <= 3 && state.hintsUsed <= 1) stars = 2;
  if (state.mistakes === 0 && state.hintsUsed === 0 && state.elapsed <= 240) stars = 3;
  return stars;
}

export function timeBonus(state) {
  return Math.max(0, 600 - Math.floor(state.elapsed) * 2);
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((sum, n) => sum + n, 0);
}
