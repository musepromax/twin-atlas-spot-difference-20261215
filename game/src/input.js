// Mouse and keyboard input. Events are translated into action strings and
// mark requests; main.js owns what they do. Button hit regions come from
// the renderer's per-frame registry.

import { W, H, PANELS, PLATE_W, PLATE_H, clamp } from './config.js';
import { buttons } from './ui.js';

export function attachInput(canvas, state, actions) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * W,
      y: (event.clientY - rect.top) / rect.height * H,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    state.mouse.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    actions.gesture();
    const p = toLogical(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
    // Buttons win over plates; later-drawn (overlay) buttons win over earlier.
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        actions.dispatch(b.action);
        return;
      }
    }
    if (state.screen === 'play' && !state.paused && !state.helpOpen) {
      const panel = PANELS.findIndex(
        (pl) => p.x >= pl.x && p.x <= pl.x + pl.w && p.y >= pl.y && p.y <= pl.y + pl.h,
      );
      if (panel >= 0) {
        state.cursor.active = false;
        actions.mark(panel, p.x - PANELS[panel].x, p.y - PANELS[panel].y);
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    const lower = key.length === 1 ? key.toLowerCase() : key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(key)) {
      event.preventDefault();
    }
    actions.gesture();

    if (state.helpOpen) {
      if (key === 'Escape' || key === '?' || key === 'Enter') actions.dispatch('close-help');
      return;
    }
    if (lower === 'v') { actions.dispatch('sound'); return; }
    if (key === '?') { actions.dispatch('help'); return; }

    if (state.screen === 'title') {
      if (key === 'Enter' || key === ' ') actions.dispatch('continue');
      else if (lower === 'm') actions.dispatch('map');
      return;
    }
    if (state.screen === 'map') {
      if (key === 'Escape') actions.dispatch('title');
      else if (key >= '1' && key <= '6') actions.dispatch(`level:${Number(key) - 1}`);
      return;
    }
    if (state.screen === 'complete') {
      if (key === 'Enter' || key === ' ') actions.dispatch('next');
      else if (lower === 'm') actions.dispatch('map');
      return;
    }
    if (state.screen === 'campaign') {
      if (key === 'Enter' || key === ' ' || lower === 'm') actions.dispatch('map');
      return;
    }
    if (state.screen !== 'play') return;

    if (lower === 'p' || key === 'Escape') { actions.dispatch('pause'); return; }
    if (state.paused) {
      if (lower === 'r') actions.dispatch('restart');
      return;
    }
    if (lower === 'h') { actions.dispatch('hint'); return; }
    if (lower === 'm') { actions.dispatch('magnifier'); return; }
    if (lower === 'r') { actions.dispatch('restart'); return; }
    if (key >= '1' && key <= '6') { actions.dispatch(`level:${Number(key) - 1}`); return; }
    if (key === 'Tab') {
      state.cursor.active = true;
      state.cursor.panel = 1 - state.cursor.panel;
      return;
    }
    const step = event.shiftKey ? 42 : 17;
    const moves = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0],
      ArrowUp: [0, -step], ArrowDown: [0, step],
      a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
    };
    if (moves[lower] || moves[key]) {
      const [dx, dy] = moves[lower] || moves[key];
      state.cursor.active = true;
      state.cursor.x = clamp(state.cursor.x + dx, 6, PLATE_W - 6);
      state.cursor.y = clamp(state.cursor.y + dy, 6, PLATE_H - 6);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      if (!state.cursor.active) {
        state.cursor.active = true;
        return;
      }
      actions.mark(state.cursor.panel, state.cursor.x, state.cursor.y);
    }
  });
}
