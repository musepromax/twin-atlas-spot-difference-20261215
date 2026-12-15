// Twin Atlas — Spot the Difference.
// Entry point: canvas setup, the frame loop, and every game action
// (marking, hints, scoring, completion) that input and UI dispatch to.

import { W, H, HINT_COST, PENALTY_SECONDS, MISTAKES_PER_PENALTY } from './config.js';
import { SCENES } from './scenes.js';
import {
  createState, startLevel, sceneOf, remaining, pointsForFind, applyMistake,
  starsFor, timeBonus, saveProgress,
} from './state.js';
import { drawPlay, drawTitle, drawMap, drawComplete, drawCampaign } from './ui.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
sound.setMuted(state.progress.muted);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
// Screenshot poses render at 1x backing (exactly 1280x800); live play uses
// 2x for crisp lines on high-density displays.
const shotParam = new URLSearchParams(window.location.search).get('shot');
const RENDER_SCALE = shotParam ? 1 : 2;
canvas.width = W * RENDER_SCALE;
canvas.height = H * RENDER_SCALE;
ctx.scale(RENDER_SCALE, RENDER_SCALE);
fitCanvas();
window.addEventListener('resize', fitCanvas);

const PRAISE = [
  'Sharp eye!', 'There it is!', 'Well spotted!', 'The twin gives up another secret.',
  'Keen hunting!', 'Found it — beautifully hidden, too.', 'One more reconciled.',
];

function say(message, seconds = 3.2) {
  state.message = message;
  state.messageUntil = state.animTime + seconds;
}

function burst(panel, x, y) {
  const colors = ['#ffb340', '#3ecf9a', '#ff7a5c', '#ffe9ae', '#8fe8ff'];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + panel * 0.4;
    const speed = 55 + (i % 5) * 22;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 46,
      at: state.animTime,
      size: 4.5 + (i % 4) * 1.8,
      color: colors[i % colors.length],
    });
  }
}

function finishLevel() {
  const scene = sceneOf(state);
  const bonus = timeBonus(state);
  const total = state.score + bonus;
  const stars = starsFor(state);
  state.lastResult = { stars, timeBonus: bonus, total };
  const prevStars = state.progress.stars[scene.id] || 0;
  state.progress.stars[scene.id] = Math.max(prevStars, stars);
  const prevBest = state.progress.best[scene.id];
  if (!prevBest || total > prevBest.score) {
    state.progress.best[scene.id] = { score: total, time: Math.floor(state.elapsed) };
  }
  state.progress.unlocked = Math.max(
    state.progress.unlocked,
    Math.min(SCENES.length, state.levelIndex + 2),
  );
  saveProgress(state.progress);
  state.screen = 'complete';
  sound.fanfare();
}

function mark(panel, x, y) {
  const scene = sceneOf(state);
  let nearest = null;
  let nearestDist = Infinity;
  for (const d of scene.diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < nearestDist) {
      nearest = d;
      nearestDist = dist;
    }
  }
  if (nearest && state.found.has(nearest.id)) {
    say('That one is already ringed — keep hunting.');
    sound.click();
    return;
  }
  if (nearest) {
    state.found.add(nearest.id);
    state.foundAt[nearest.id] = state.animTime;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = pointsForFind(state.streak);
    state.score += points;
    if (state.hintPulse && state.hintPulse.id === nearest.id) state.hintPulse = null;
    burst(0, nearest.x, nearest.y);
    burst(1, nearest.x, nearest.y);
    sound.found(state.streak);
    const left = remaining(state);
    if (left === 0) {
      say('Every difference found!');
      finishLevel();
    } else {
      const praise = PRAISE[(state.found.size - 1) % PRAISE.length];
      say(`${praise} +${points} · ${left} remaining — ${nearest.label.toLowerCase()}.`);
    }
    return;
  }
  // A genuine miss.
  applyMistake(state);
  state.ripples.push({ panel, x, y, at: state.animTime });
  state.shakeUntil = state.animTime + 0.28;
  if (state.mistakes % MISTAKES_PER_PENALTY === 0) {
    state.elapsed += PENALTY_SECONDS;
    sound.penalty();
    say(`Not there. Mistake ${state.mistakes} — +${PENALTY_SECONDS} seconds on the clock.`);
  } else {
    sound.wrong();
    say(`Not there — those two match. ${remaining(state)} still hiding.`);
  }
}

function useHint() {
  if (state.screen !== 'play' || state.paused || state.helpOpen) return;
  const unfound = sceneOf(state).diffs.filter((d) => !state.found.has(d.id));
  if (state.hintsLeft <= 0 || unfound.length === 0) return;
  const pool = unfound.filter((d) => !state.hintPulse || d.id !== state.hintPulse.id);
  const pick = pool[Math.floor(Math.random() * pool.length)] || unfound[0];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintPulse = { id: pick.id, until: state.animTime + 4.5 };
  say('The amber ring circles one unfound change, on both plates.');
  sound.hint();
}

function nextUnfinished() {
  for (let i = 0; i < state.progress.unlocked; i++) {
    if (!state.progress.stars[SCENES[i].id]) return i;
  }
  return Math.min(state.progress.unlocked - 1, SCENES.length - 1);
}

function dispatch(action) {
  if (action.startsWith('level:')) {
    const index = Number(action.slice(6));
    if (index >= 0 && index < state.progress.unlocked) {
      startLevel(state, index);
      sound.click();
    }
    return;
  }
  switch (action) {
    case 'continue':
      startLevel(state, nextUnfinished());
      sound.click();
      break;
    case 'map':
      state.screen = 'map';
      state.paused = false;
      sound.click();
      break;
    case 'title':
      state.screen = 'title';
      state.paused = false;
      sound.click();
      break;
    case 'help':
      state.helpOpen = true;
      sound.click();
      break;
    case 'close-help':
      state.helpOpen = false;
      sound.click();
      break;
    case 'pause':
      if (state.screen === 'play') state.paused = !state.paused;
      sound.click();
      break;
    case 'resume':
      state.paused = false;
      sound.click();
      break;
    case 'restart':
      startLevel(state, state.levelIndex);
      sound.click();
      break;
    case 'magnifier':
      state.magnifier = !state.magnifier;
      say(state.magnifier ? 'Lens up — sweep the plates at ×1.9.' : 'Lens down.');
      sound.click();
      break;
    case 'hint':
      useHint();
      break;
    case 'sound':
      state.progress.muted = !state.progress.muted;
      sound.setMuted(state.progress.muted);
      saveProgress(state.progress);
      if (!state.progress.muted) {
        sound.resume();
        sound.startAmbient();
        sound.click();
      }
      break;
    case 'next':
      if (state.levelIndex >= SCENES.length - 1) {
        state.screen = 'campaign';
      } else {
        startLevel(state, state.levelIndex + 1);
      }
      sound.click();
      break;
    default:
      break;
  }
}

let gestured = false;
attachInput(canvas, state, {
  dispatch,
  mark,
  gesture() {
    if (gestured || state.shotMode) return;
    gestured = true;
    sound.resume();
    if (!state.progress.muted) sound.startAmbient();
  },
});

// Screenshot pose, if requested: ?shot=cover|play|map|complete
if (shotParam) applyShot(state, shotParam);

let lastStamp = null;
function frame(stamp) {
  const dt = lastStamp === null ? 0 : Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!state.shotMode) {
    state.animTime += dt;
    if (state.screen === 'play' && !state.paused && !state.helpOpen) {
      state.elapsed += dt;
    }
    state.ripples = state.ripples.filter((r) => state.animTime - r.at < 0.8);
    state.particles = state.particles.filter((p) => state.animTime - p.at < 0.95);
  }
  const t = state.animTime;
  if (state.screen === 'title') drawTitle(ctx, state, t);
  else if (state.screen === 'map') drawMap(ctx, state, t);
  else if (state.screen === 'complete') drawComplete(ctx, state, t);
  else if (state.screen === 'campaign') drawCampaign(ctx, state, t);
  else drawPlay(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
