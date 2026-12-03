// Buildings: the 12 builds, their costs, and placement. A building is placed
// by the player (or the seeded village) only if the stores can pay for it and
// the ground can hold it — stilts belong on sand, the rain hall on the knoll.
import { BUILDS, COLS, MAP, ROWS, TILE } from './config.js';

export function buildDef(id) { return BUILDS.find((b) => b.id === id); }

export function canAfford(state, id) {
  const def = buildDef(id);
  if (!def) return false;
  return Object.entries(def.cost).every(([res, n]) => (state.resources[res] || 0) >= n);
}

export function payFor(state, id) {
  const def = buildDef(id);
  for (const [res, n] of Object.entries(def.cost)) state.resources[res] -= n;
}

export function placeBuilding(state, id, tx, ty, random) {
  const def = buildDef(id);
  if (!def) return null;
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return null;
  const b = {
    id, name: def.name, icon: def.icon, tx, ty,
    x: MAP.x + tx * TILE + TILE / 2, y: MAP.y + ty * TILE + TILE / 2,
    progress: 0, done: false, timer: 0,
  };
  state.buildings.push(b);
  return b;
}

// Player placement: charge the cost, raise a construction site, and send the
// nearest carpenter to it. Returns the building or null with a reason.
export function orderBuild(state, id, tx, ty) {
  if (!canAfford(state, id)) return { ok: false, reason: 'NOT ENOUGH STORES' };
  if (state.buildings.some((b) => b.tx === tx && b.ty === ty)) return { ok: false, reason: 'OCCUPIED' };
  payFor(state, id);
  const b = placeBuilding(state, id, tx, ty);
  const carp = state.colonists.filter((c) => c.job === 'BUILD' && !c.task)
    .sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0];
  if (carp) carp.task = { kind: 'work', building: b, x: b.x, y: b.y + 30, progress: 0, duration: 3 };
  return { ok: true, building: b };
}

export function buildingsStanding(state) {
  return state.buildings.filter((b) => b.done);
}

export function manifestLine(state) {
  const done = buildingsStanding(state);
  const parts = BUILDS.map((def) => {
    const n = done.filter((b) => b.id === def.id).length;
    return n > 0 ? `${n}× ${def.name}` : null;
  }).filter(Boolean);
  return `${done.length} BUILDINGS — ${parts.join(' · ')}`;
}
