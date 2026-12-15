// Deterministic screenshot poses (?shot=cover|play|map|complete).
// Each pose is a real game state with fixed counters, so the screenshots are
// honest renders of play, frozen at a readable moment.

import { startLevel, sceneOf } from './state.js';

function poseFound(state, ids) {
  for (const id of ids) {
    state.found.add(id);
    state.foundAt[id] = -10; // rings fully popped, no mid-animation scale
  }
}

export function applyShot(state, name) {
  state.shotMode = true;
  state.animTime = 1.25;
  state.mouse.inside = false;
  state.messageUntil = 9999;

  if (name === 'cover') {
    // Dawn Harbor mid-hunt: three ringed, six still hiding.
    startLevel(state, 0);
    poseFound(state, ['stripe', 'sail', 'lantern']);
    state.elapsed = 83;
    state.score = 450;
    state.mistakes = 1;
    state.streak = 2;
    state.bestStreak = 2;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.message = 'Three found — six still hiding in the dawn.';
    state.messageUntil = 9999;
  } else if (name === 'play') {
    // Night Market with the lens up and a hint ring burning.
    startLevel(state, 1);
    poseFound(state, ['lantern', 'awning', 'fruit', 'cat']);
    state.elapsed = 147;
    state.score = 685;
    state.mistakes = 2;
    state.streak = 3;
    state.bestStreak = 3;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.magnifier = true;
    state.mouse = { x: 958, y: 414, inside: true }; // over the noodle sign, Plate B
    state.hintPulse = { id: 'moon', until: 9999 };
    state.message = 'Hint ring: the crescent moon is not as it was.';
    state.messageUntil = 9999;
  } else if (name === 'map') {
    state.screen = 'map';
    state.progress = {
      stars: { harbor: 3, market: 2, cabin: 2, observatory: 1 },
      best: {
        harbor: { score: 1610, time: 154 },
        market: { score: 1325, time: 203 },
        cabin: { score: 1210, time: 188 },
        observatory: { score: 1040, time: 261 },
      },
      unlocked: 5,
      muted: false,
    };
    state.mouse = { x: 640, y: 760, inside: false };
  } else if (name === 'complete') {
    // Forest Cabin fully ringed under its completion panel.
    startLevel(state, 2);
    poseFound(state, sceneOf(state).diffs.map((d) => d.id));
    state.elapsed = 186;
    state.score = 1180;
    state.mistakes = 1;
    state.streak = 5;
    state.bestStreak = 5;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.lastResult = { stars: 2, timeBonus: 228, total: 1408 };
    state.screen = 'complete';
    state.message = '';
  } else if (name === 'title') {
    state.screen = 'title';
    state.progress.unlocked = 3;
    state.progress.stars = { harbor: 3, market: 2 };
  } else if (name.startsWith('level')) {
    // QA pose: any plate mid-hunt, e.g. ?shot=level5 for the reef.
    const index = Math.max(0, Math.min(5, Number(name.slice(5)) - 1 || 0));
    startLevel(state, index);
    poseFound(state, sceneOf(state).diffs.slice(0, 2).map((d) => d.id));
    state.elapsed = 96;
    state.score = 320;
    state.message = '';
  } else {
    state.shotMode = false;
  }
}
