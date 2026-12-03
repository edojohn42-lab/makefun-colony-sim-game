// The 9 named colonists: where they are, what they are doing, what they need.
// A colonist is a small state machine — walk to a site, work it, then look
// for the next job. Movement is real: wading is slower than dry walking.
import { COLONISTS, JOBS, MAP, TILE } from './config.js';

const WALK_SPEED = 95; // px per sim-second on dry ground
const WADE_SPEED = 46; // px per sim-second in the shallows

export function createColonists(random) {
  // Start each colonist near the ground their job names, spread across the
  // shore — never in one clump the name tags cannot survive.
  const HOME = {
    TRAP: [200, 500, 500, 150],
    GARDEN: [200, 520, 550, 160],
    HAUL: [120, 480, 680, 160],
    BUILD: [380, 150, 180, 130],
    RAIN: [400, 120, 160, 100],
  };
  return COLONISTS.map((def, i) => {
    const h = HOME[def.job];
    const c = {
      id: i, name: def.name, job: def.job, tint: def.tint,
      x: h[0] + random() * h[2],
      y: h[1] + random() * h[3],
      tx: 0, ty: 0, // walk target, px
      task: null, // {kind, plot|building, progress, duration}
      carrying: null, // resource icon shown while hauling
      needs: { hunger: 62 + random() * 25, thirst: 58 + random() * 25, rest: 66 + random() * 22 },
      slow: false, facing: 1,
    };
    c.step = function step(dt, state, api) {
      return stepColonist(c, dt, state, api);
    };
    return c;
  });
}

function at(c, x, y) { return Math.hypot(c.x - x, c.y - y) < 8; }

function stepColonist(c, dt, state, api) {
  // Needs: thirst empty slows the colonist and says so, once, in words.
  const speedMul = c.needs.thirst <= 0 ? 0.5 : 1;
  if (c.needs.thirst <= 0 && !c.thirstWarned) {
    c.thirstWarned = true;
    api.telegraph(`THIRST — ${c.name} is slowing · open the drum reserve or trade at the next high tide`, 'warn');
  }
  if (c.needs.thirst > 20) c.thirstWarned = false;
  c.needs.hunger = Math.max(0, c.needs.hunger - dt * 0.35);
  c.needs.thirst = Math.max(0, c.needs.thirst - dt * 0.25);
  c.needs.rest = Math.max(0, c.needs.rest - dt * 0.22);

  // Eat, drink, rest: the needs that pull against each other.
  if (c.task === null) {
    if (c.needs.hunger < 25 && state.meals > 0) {
      const k = state.buildings.find((b) => b.id === 'kitchen' && b.done);
      if (k) { c.task = { kind: 'eat', x: k.x, y: k.y + 30, progress: 0, duration: 2 }; return 0; }
    }
    if (c.needs.thirst < 25 && state.resources['FRESH WATER'] > 0) {
      const d = state.plots.find((p) => p.kind === 'drum' && p.full);
      if (d) { c.task = { kind: 'drink', x: d.x, y: d.y + 26, progress: 0, duration: 2 }; return 0; }
    }
    if (c.needs.rest < 20) {
      const h = state.buildings.find((b) => b.id === 'hut' && b.done);
      if (h) { c.task = { kind: 'rest', x: h.x, y: h.y + 28, progress: 0, duration: 4 }; return 0; }
    }
  }

  if (!c.task) return 0;
  const t = c.task;
  if (!at(c, t.x, t.y)) {
    // Walk there; wading through risen water is slow and visible.
    const dx = t.x - c.x, dy = t.y - c.y, d = Math.hypot(dx, dy);
    const inWater = t.y > MAP.y + MAP.h * 0.55 && state.dayFrac > 0.1 && state.dayFrac < 0.4;
    const sp = (inWater ? WADE_SPEED : WALK_SPEED) * speedMul * dt;
    c.x += (dx / d) * Math.min(sp, d);
    c.y += (dy / d) * Math.min(sp, d);
    c.facing = dx >= 0 ? 1 : -1;
    return 0;
  }
  t.progress += dt / t.duration;
  if (t.progress < 1 - 1e-9) return 0;
  // The task lands: one call, one floater, through the shared mapper.
  const done = api.completeWork(c, t, state, api);
  c.task = null;
  c.carrying = null;
  return done ? 1 : 0;
}

// The autopilot: what an idle colonist does next, by job. The director and
// the "to next tide" skip use the same function the game uses for idle hands.
export function assignWork(c, state) {
  if (c.task) return;
  const job = JOBS[c.job];
  const near = (list) => {
    let best = null, bd = Infinity;
    for (const p of list) {
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  };
  if (c.job === 'TRAP') {
    const p = near(state.plots.filter((x) => x.kind === 'trap' && x.ready && x.cooldown <= 0));
    if (p) { c.task = { kind: 'work', plot: p, x: p.x, y: p.y, progress: 0, duration: 3 }; }
  } else if (c.job === 'GARDEN') {
    const ready = near(state.plots.filter((x) => x.kind === 'bed' && x.sown && x.grown >= 1));
    if (ready) { c.task = { kind: 'work', plot: ready, x: ready.x, y: ready.y, progress: 0, duration: 2.5 }; return; }
    const unsown = near(state.plots.filter((x) => x.kind === 'bed' && !x.sown));
    if (unsown) { c.task = { kind: 'work', plot: unsown, x: unsown.x, y: unsown.y, progress: 0, duration: 2 }; }
  } else if (c.job === 'HAUL') {
    const p = near(state.plots.filter((x) => x.kind === 'drift' && x.cooldown <= 0));
    if (p) { c.task = { kind: 'work', plot: p, x: p.x, y: p.y, progress: 0, duration: 2.5 }; }
  } else if (c.job === 'BUILD') {
    const site = state.buildings.find((b) => !b.done);
    if (site) { c.task = { kind: 'work', building: site, x: site.x, y: site.y + 30, progress: 0, duration: 3 }; return; }
    const saw = state.buildings.find((b) => b.id === 'sawpit' && b.done);
    if (saw && state.resources.DRIFTWOOD >= 3 && state.resources.PLANKS < 12) { c.task = { kind: 'work', building: saw, x: saw.x, y: saw.y + 30, progress: 0, duration: 6 }; }
  } else if (c.job === 'RAIN') {
    const p = near(state.plots.filter((x) => x.kind === 'drum' && x.full));
    if (p) { c.task = { kind: 'work', plot: p, x: p.x, y: p.y, progress: 0, duration: 2 }; }
  }
}
