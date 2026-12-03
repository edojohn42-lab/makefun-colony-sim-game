// Jobs: what happens when a colonist's work lands. One function per landing,
// every yield and cost spoken through the shared floater mapper, so any frame
// is dense with real information in a uniform vocabulary.
import { JOBS } from './config.js';

export function completeWork(c, task, state, api) {
  const { gain, say, random } = api;
  if (task.kind === 'eat') {
    state.meals -= 1; c.needs.hunger = Math.min(100, c.needs.hunger + 45);
    say(c.x, c.y - 22, '−1 MEAL · ATE', 'gain');
    return true;
  }
  if (task.kind === 'drink') {
    gain('FRESH WATER', -1, c.x, c.y - 22, 'DRANK');
    c.needs.thirst = Math.min(100, c.needs.thirst + 50);
    return true;
  }
  if (task.kind === 'rest') {
    c.needs.rest = Math.min(100, c.needs.rest + 55);
    say(c.x, c.y - 22, 'RESTED +55', 'gain');
    return true;
  }
  // Working a plot or a building.
  const p = task.plot, b = task.building;
  if (p && p.kind === 'trap') {
    const fish = 2 + Math.floor(random() * 3);
    gain('FISH', fish, p.x, p.y - 18, 'TRAPS');
    state.totals.fishCaught += fish;
    if (random() < 0.3) gain('SHELL', 1, p.x, p.y - 34, 'TRAPS');
    p.ready = false; p.cooldown = 30;
    c.carrying = 'FISH';
    return true;
  }
  if (p && p.kind === 'bed') {
    if (!p.sown) {
      if (state.resources['FRESH WATER'] <= 0) {
        say(p.x, p.y - 18, 'NO WATER — CANNOT SOW', 'warn');
        return false;
      }
      p.sown = true; p.grown = 0.05;
      gain('FRESH WATER', -1, p.x, p.y - 18, 'SOWN');
      return true;
    }
    const fish = 2 + Math.floor(random() * 2);
    gain('FISH', fish, p.x, p.y - 18, 'GARDENS');
    state.totals.fishCaught += fish;
    if (random() < 0.15) gain('SALT', 1, p.x, p.y - 34, 'GARDENS');
    state.totals.bedsHarvested = (state.totals.bedsHarvested || 0) + 1;
    p.sown = false; p.grown = 0; p.cooldown = 6;
    c.carrying = 'FISH';
    return true;
  }
  if (p && p.kind === 'drift') {
    gain('DRIFTWOOD', 2, p.x, p.y - 18, 'GATHERED');
    if (random() < 0.25) gain('SHELL', 1, p.x, p.y - 34, 'GATHERED');
    p.cooldown = 25;
    p.amount -= 1;
    if (p.amount <= 0) {
      const idx = state.plots.indexOf(p);
      if (idx >= 0) state.plots.splice(idx, 1);
      say(p.x, p.y - 34, 'PILE SPENT — more washes in with the rain', 'warn');
    }
    c.carrying = 'DRIFTWOOD';
    return true;
  }
  if (p && p.kind === 'drum') {
    if (p.full) {
      gain('FRESH WATER', 8, p.x, p.y - 18, 'DRUMS');
      state.totals.waterCaught += 8;
      p.full = false;
      c.carrying = 'FRESH WATER';
      return true;
    }
    return false;
  }
  if (b && !b.done) {
    b.progress = Math.min(1, b.progress + 0.34);
    say(b.x, b.y - 26, `${b.name} ${Math.round(b.progress * 100)}%`, 'gain');
    if (b.progress >= 1) {
      b.done = true; state.totals.built += 1;
      say(b.x, b.y - 42, `${b.name} BUILT`, 'good');
      return true;
    }
    return true;
  }
  if (b && b.id === 'sawpit') {
    if (state.resources.DRIFTWOOD < 3) return false;
    gain('DRIFTWOOD', -3, b.x, b.y - 18, 'SAWN');
    gain('PLANKS', 2, b.x, b.y - 34, 'SAWN');
    state.totals.planksSawn += 2;
    c.carrying = 'PLANKS';
    return true;
  }
  return false;
}
