// Input: mouse orders, build placement, keyboard time controls. The map
// answers a click: a colonist goes where told, a plot takes an order, a
// build lands where the ghost stands.
import { BUILDS, FIELD, MAP, PANEL, TILE } from './config.js';
import { buildDef, orderBuild } from './buildings.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_LEDGER = 4;
export const ACTION_NEXT_TIDE = 8;

export function createInput(canvas, world, hooks) {
  const state = world.state;
  let mouse = { x: 0, y: 0 };
  state.mouse = mouse;

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * FIELD.width,
      y: ((e.clientY - r.top) / r.height) * FIELD.height,
    };
  }

  function pickColonist(x, y) {
    let best = null, bd = 28;
    for (const c of state.colonists) {
      const d = Math.hypot(c.x - x, c.y - y);
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }

  function pickPlot(x, y) {
    let best = null, bd = 26;
    for (const p of state.plots) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  function pickBuilding(x, y) {
    let best = null, bd = 26;
    for (const b of state.buildings) {
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toLogical(e);
    mouse.x = p.x; mouse.y = p.y;
  });

  canvas.addEventListener('click', (e) => {
    const p = toLogical(e);
    mouse.x = p.x; mouse.y = p.y;
    if (hooks.onClick) hooks.onClick(p);
    // Build menu cards (right panel, 2 columns x 6 rows).
    if (p.x >= PANEL.x && p.x <= PANEL.x + PANEL.w && p.y >= PANEL.y + 38 && p.y <= PANEL.y + 38 + 6 * 56) {
      const col = Math.floor((p.x - PANEL.x - 10) / 172);
      const row = Math.floor((p.y - PANEL.y - 38) / 56);
      const idx = row * 2 + col;
      if (idx >= 0 && idx < BUILDS.length) {
        state.ghost = state.ghost === BUILDS[idx].id ? null : BUILDS[idx].id;
        return;
      }
    }
    // Ghost placement on the map.
    if (state.ghost && p.x >= MAP.x && p.x < MAP.x + MAP.w && p.y >= MAP.y && p.y < MAP.y + MAP.h) {
      const tx = Math.floor((p.x - MAP.x) / TILE);
      const ty = Math.floor((p.y - MAP.y) / TILE);
      const res = orderBuild(state, state.ghost, tx, ty);
      if (res.ok) state.ghost = null;
      else if (hooks.onDeny) hooks.onDeny(res.reason, p.x, p.y);
      return;
    }
    // Select a colonist, or order the selected one to a plot/building.
    const c = pickColonist(p.x, p.y);
    if (c) {
      state.selected = state.colonists.indexOf(c);
      return;
    }
    const sel = state.selected !== null && state.selected !== undefined ? state.colonists[state.selected] : null;
    const plot = pickPlot(p.x, p.y);
    const b = pickBuilding(p.x, p.y);
    if (sel && (plot || b)) {
      const target = plot || b;
      const tx = plot ? plot.x : b.x;
      const ty = plot ? plot.y : b.y + 30;
      sel.task = { kind: 'work', plot: plot || undefined, building: b || undefined, x: tx, y: ty, progress: 0, duration: plot ? 2.5 : 3 };
      state.selected = state.colonists.indexOf(sel);
      return;
    }
    if (sel) {
      // A plain move order: the colonist visibly goes where told.
      sel.task = { kind: 'move', x: p.x, y: p.y, progress: 0, duration: 0 };
      // A move task completes on arrival; give it a tiny duration so the
      // work landing path clears it.
      sel.task.duration = 0.01;
      return;
    }
    state.selected = null;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') { e.preventDefault(); if (hooks.onPause) hooks.onPause(); }
    else if (e.key === 'l' || e.key === 'L') { if (hooks.onLedger) hooks.onLedger(); }
    else if (e.key === 'n' || e.key === 'N') { if (hooks.onNextTide) hooks.onNextTide(); }
    else if (e.key === 'Enter') { if (hooks.onConfirm) hooks.onConfirm(); }
    else if (e.key === '1') { if (hooks.onSpeed) hooks.onSpeed(1); }
    else if (e.key === '2') { if (hooks.onSpeed) hooks.onSpeed(2); }
    else if (e.key === '3') { if (hooks.onSpeed) hooks.onSpeed(4); }
    else if (e.key === 't' || e.key === 'T') { if (hooks.onChoice) hooks.onChoice('T'); }
    else if (e.key === 'b' || e.key === 'B') { if (hooks.onChoice) hooks.onChoice('B'); }
    else if (e.key === 'Escape') { state.ghost = null; state.selected = null; }
  });

  return { mouse };
}
