// The director: named ?shot= scenes over ONE canonical run (seed 7). Each
// scene builds its run with the game's own functions, plays the real
// simulation ~1.5 s, lets a real action land, freezes floater ages mid-flight,
// then draws ONE frame and never starts the loop. Nothing is painted on
// afterwards; the only director's hands are the ones the principles allow:
// pinning strained stores through real state, and choosing the tide and the
// hour the frame is taken at.
import { FONT, JOBS, STEP } from './config.js';
import { SCREEN_LEDGER, SCREEN_PLAY, SCREEN_YEAR } from './render.js';
import { assignWork } from './colonists.js';

export const CANONICAL_SEED = 7;
const PLAY_SECONDS = 1.5;

// One autopilot pass: idle hands take the work their job names.
function autopilot(state) {
  for (const c of state.colonists) assignWork(c, state);
}

// Step the real sim until `until(state)` is true (or the cycle ends).
function runUntil(world, until, maxSeconds = 3600) {
  const steps = Math.round(maxSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    autopilot(world.state);
    const ev = world.step(STEP);
    if (ev & 32) return; // EVENT_OVER
    if (until(world.state)) return;
  }
}

// The final 1.5 s of real play, then freeze every floater mid-flight.
// Floaters left over from the fast-forward are cleared first: they belong
// to days the pinned frame no longer shows, and their numbers would lie
// against the pinned stores.
function lastBreath(world) {
  world.state.floaters = [];
  const steps = Math.round(PLAY_SECONDS / STEP);
  for (let i = 0; i < steps; i += 1) {
    autopilot(world.state);
    world.step(STEP);
  }
  for (const f of world.state.floaters) f.age = Math.min(f.age, 0.9);
  declutter(world.state);
}

// Strained numbers, pinned through real state (the DUSKLINE trick): a calm
// 100/100/100 reads as zero stakes. The cover's stores are set by spending
// through the same counters the HUD reads.
function pinStrained(state, stores, meals) {
  Object.assign(state.resources, stores);
  if (meals !== undefined) state.meals = meals;
}

// Rest the nine, then put each colonist at the ground their job names,
// mid-task with a progress arc showing. Sites are dealt out one per
// colonist, so no two name tags or floaters ever stack on one tile. The sim
// then plays its last 1.5 s for real from those stations — the frame is a
// working moment, not a crowd at the kitchen door.
function placeAtWork(state, progress) {
  const used = new Set();
  const usedCount = new Map();
  const take = (list) => {
    const p = list.find((x) => !used.has(x));
    if (p) used.add(p);
    return p;
  };
  // A second colonist at the same station stands a step aside, so no two
  // name tags ever stack exactly. The step is 64 px: a verb line
  // ("BUILD · IDLE") is ~60 px wide, and the old 26 px step let two
  // carpenters at one sawpit print "BRAMWREN" (v1.1).
  const station = (target, x, y) => {
    const n = (usedCount.get(target) || 0) + 1;
    usedCount.set(target, n);
    return { x: x + (n - 1) * 64, y };
  };
  for (const c of state.colonists) {
    c.needs = { hunger: 72 + (c.id * 3) % 18, thirst: 70 + (c.id * 5) % 20, rest: 74 + (c.id * 7) % 16 };
    c.task = null;
    let site = null;
    // Staggered landings (v1.1): TRAP and RAIN work lands in the breath,
    // GARDEN and HAUL work stays mid-task (arc only). Nine tasks landing
    // at once packed six floaters into one 500×150 px corner and no nudge
    // could clear them; five floaters still fill the frame.
    const prog = (c.job === 'HAUL' || c.job === 'GARDEN') ? 0.2 : progress;
    if (c.job === 'TRAP') site = take(state.plots.filter((p) => p.kind === 'trap' && p.ready)) || take(state.plots.filter((p) => p.kind === 'trap'));
    else if (c.job === 'GARDEN') site = take(state.plots.filter((p) => p.kind === 'bed' && p.sown && p.grown >= 0.4)) || take(state.plots.filter((p) => p.kind === 'bed'));
    else if (c.job === 'HAUL') site = take(state.plots.filter((p) => p.kind === 'drift' && p.cooldown <= 0)) || take(state.plots.filter((p) => p.kind === 'drift')) || take(state.plots.filter((p) => p.kind === 'trap'));
    else if (c.job === 'RAIN') site = take(state.plots.filter((p) => p.kind === 'drum' && p.full)) || take(state.plots.filter((p) => p.kind === 'drum'));
    if (site) {
      const s = station(site, site.x, site.y);
      c.x = s.x; c.y = s.y;
      c.task = { kind: 'work', plot: site, x: s.x, y: s.y, progress: prog, duration: 3 };
      continue;
    }
    const b = state.buildings.find((x) => !x.done && !used.has(x)) || state.buildings.find((x) => x.id === 'sawpit' && x.done);
    if (b) {
      used.add(b);
      // A carpenter at an unfinished building stands clear of its
      // construction bar (% text above, bar below the tag's band); at a
      // finished building the old +30 stands, clear of its name label.
      // Construction never lands inside the staged breath (progress 0.3):
      // the hut stays rising, arc only, so no completion floater crowds
      // the frame. A sawpit task still lands (0.55), keeping its pair.
      const s = station(b, b.x, b.y + (b.done ? 30 : 48));
      c.x = s.x; c.y = s.y;
      c.task = { kind: 'work', building: b, x: s.x, y: s.y, progress: b.done ? progress : 0.3, duration: 3 };
    }
  }
}

// ---- the declutter pass (v1.1): the director's own zero-overlap check ----
// A frozen frame catches floaters mid-flight exactly where a worker's name
// tag and a building's label also live. The pass runs after the last breath,
// in the browser, with the renderer's own fonts measured on a canvas: it
// drops exact-duplicate floaters, then nudges each remaining floater — age
// first (it only rises, life extended so it never fades below 70%), then
// sideways, then its origin — until its ink box clears every tag, label,
// floater and panel. It never invents a word or a number: text, counts and
// ages stay real; only positions move. Deterministic (fixed order, fixed
// candidates), so the capture is the same every run. The live game loop
// never runs it, and the dossier gate never executes this file.
let _measureCtx = null;
function measureWidth(text, size, weight) {
  if (typeof document === 'undefined') return text.length * size * 0.62;
  if (!_measureCtx) _measureCtx = document.createElement('canvas').getContext('2d');
  _measureCtx.font = `${weight} ${size}px ${FONT}`;
  return _measureCtx.measureText(text).width;
}

// Ink boxes: cap height above the baseline, a descender sliver below — the
// same model the probe (probe.mjs) checks the captured frame with.
function ink(cx, baseline, size, w, pad) {
  return { x0: cx - w / 2 - pad, y0: baseline - 0.74 * size - pad, x1: cx + w / 2 + pad, y1: baseline + 0.24 * size + pad };
}
function inkLeft(x, baseline, size, w, pad) {
  return { x0: x - pad, y0: baseline - 0.74 * size - pad, x1: x + w + pad, y1: baseline + 0.24 * size + pad };
}
function hits(a, b, m) {
  return a.x0 - m < b.x1 + m && b.x0 - m < a.x1 + m && a.y0 - m < b.y1 + m && b.y0 - m < a.y1 + m;
}

function fixedBoxes(state) {
  const boxes = [
    { x0: 0, y0: 0, x1: 1280, y1: 64, who: 'hud' }, // HUD
    { x0: 928, y0: 64, x1: 1280, y1: 800, who: 'panel' }, // build panel
    { x0: 0, y0: 784, x1: 1280, y1: 800, who: 'footer' }, // footer
  ];
  if (state.choice) boxes.push({ x0: 12, y0: 718, x1: 652, y1: 752, who: 'choice' }); // choice slip
  for (const c of state.colonists) {
    // Name and verb as SEPARATE boxes: the verb line is up to 3× wider
    // than the name, and one merged box invented false collisions (v1.1:
    // ILO's name grazed a trap label by 1 px only in the merged model).
    boxes.push({ ...ink(c.x, c.y - 24, 11, measureWidth(c.name, 11, 800), 0), who: 'tag:' + c.name });
    boxes.push({ ...ink(c.x, c.y - 36, 9, measureWidth(`${c.job} · ${colonistVerb(c)}`, 9, 800), 0), who: 'tag:' + c.name });
    if (c.needs.thirst <= 0) boxes.push({ ...ink(c.x, c.y + 22, 9, measureWidth('THIRSTY', 9, 800), 0), who: 'thirsty:' + c.name });
  }
  for (const b of state.buildings) {
    if (['kitchen', 'smokehouse', 'rainhall', 'storehouse', 'sawpit'].includes(b.id)) {
      boxes.push({ ...ink(b.x, b.y + 28, 9, measureWidth(b.name, 9, 800), 0), who: 'bld:' + b.name });
    }
    if (!b.done) {
      const t = `${Math.round(b.progress * 100)}%`;
      boxes.push({ ...ink(b.x, b.y - 18, 10, measureWidth(t, 10, 800), 0), who: 'pct:' + b.name });
    }
  }
  for (const p of state.plots) {
    let t = null;
    if (p.kind === 'trap') t = p.ready ? 'TRAP ✓' : 'TRAP …';
    else if (p.kind === 'bed') t = p.sown ? (p.grown >= 1 ? 'BED READY' : 'BED GROWING') : 'BED · SOW';
    else if (p.kind === 'drift') t = 'DRIFTWOOD';
    if (t) boxes.push({ ...ink(p.x, p.y + 28, 9, measureWidth(t, 9, 800), 0), who: 'plt:' + p.kind + p.tx + ',' + p.ty });
  }
  if (state.ghost) {
    const mx = state.mouse ? state.mouse.x : 480;
    const my = state.mouse ? state.mouse.y : 300;
    const tx = Math.max(0, Math.min(23, Math.floor(mx / 40)));
    const ty = Math.max(0, Math.min(17, Math.floor((my - 64) / 40)));
    const gx = tx * 40, gy = 64 + ty * 40;
    boxes.push({ x0: gx - 30, y0: gy - 52, x1: gx + 220, y1: gy - 8, who: 'ghost' }); // ghost plate
  }
  state.labels.slice(0, 3).forEach((l, i) => {
    const y = 64 + 10 + i * 30;
    boxes.push({ ...inkLeft(28, y + 17, 13, measureWidth(l.text, 13, 800), 0), who: 'label' + i });
  });
  return boxes;
}

function colonistVerb(c) {
  if (!c.task) return 'IDLE';
  if (c.task.kind === 'work') return JOBS[c.job] ? JOBS[c.job].verb : 'WORKING';
  return c.task.kind.toUpperCase();
}

function floaterBoxes(group) {
  return group.members.map((f) => {
    const w = measureWidth(f.text, 13, 800);
    const by = f.y - f.age * 22;
    return ink(f.x, by, 13, w, 2); // +2: the floater's dark outline stroke
  });
}

function declutter(state) {
  const log = [];
  // Exact duplicates: two workers landing the same yield at the same pixel
  // draw one floater, not two — the visible words are identical either way.
  const seen = new Set();
  state.floaters = state.floaters.filter((f) => {
    const k = `${f.text}|${Math.round(f.x)}|${Math.round(f.y)}`;
    if (seen.has(k)) { log.push(`drop duplicate "${f.text}" at (${Math.round(f.x)},${Math.round(f.y)})`); return false; }
    seen.add(k);
    return true;
  });
  let fixed = fixedBoxes(state);
  // Groups share an origin (the cost + gain of one landing): they move together.
  const groups = [];
  for (const f of state.floaters) {
    const g = groups.find((g) => Math.abs(g.x - f.x) < 3 && Math.abs(g.y - f.y) < 24);
    if (g) g.members.push(f);
    else groups.push({ x: f.x, y: f.y, members: [f] });
  }
  const othersFor = (g) => [...fixed, ...groups.filter((o) => o !== g).flatMap(floaterBoxes)];
  const inBounds = (bs) => bs.every((b) => b.x0 >= 4 && b.x1 <= 920 && b.y0 >= 68 && b.y1 <= 712);
  const snap = (g) => g.members.map((f) => ({ f, x: f.x, y: f.y, age: f.age, life: f.life }));
  const restore = (s) => s.forEach(({ f, x, y, age, life }) => { f.x = x; f.y = y; f.age = age; f.life = life; });
  const apply = (g, c) => {
    for (const f of g.members) {
      if (c.dx) f.x += c.dx;
      if (c.dy) f.y += c.dy;
      if (c.dAge) { f.age += c.dAge; f.life = Math.max(f.life, f.age / 0.3); }
    }
  };
  const candidates = [
    { dAge: 0.5 }, { dAge: 1.0 }, { dAge: 1.5 },
    { dx: -40 }, { dx: 40 }, { dx: -80 }, { dx: 80 },
    { dy: 8 }, { dy: -8 }, { dx: -120 }, { dx: 120 }, { dy: 16 },
  ];
  const countLeft = () => {
    const all = [...fixed, ...groups.flatMap(floaterBoxes)];
    let n = 0;
    for (let i = 0; i < all.length; i += 1) {
      for (let j = i + 1; j < all.length; j += 1) if (hits(all[i], all[j], 1)) n += 1;
    }
    return n;
  };
  // Anti-oscillation (v1.1): a floater boxed in on all sides flips between
  // two equal-bad positions forever (the DRIFTWOOD floater did 10 passes of
  // dy +8 / -8). Only passes that strictly reduce the total overlap count
  // are kept, and the best configuration seen is restored at the end.
  const snapAll = () => groups.map((g) => snap(g));
  const restoreAll = (ss) => ss.forEach((s) => restore(s));
  let bestLeft = countLeft(); let bestSnap = snapAll(); let bestLog = []; let passLeft = bestLeft;
  for (let pass = 0; pass < 10; pass += 1) {
    const passSnap = snapAll();
    const logLen = log.length;
    let anyHit = false;
    for (const g of groups) {
      const others = othersFor(g);
      if (!floaterBoxes(g).some((b) => others.some((o) => hits(b, o, 1)))) continue;
      anyHit = true;
      const s0 = snap(g);
      let best = null;
      for (const c of candidates) {
        restore(s0);
        apply(g, c);
        const bs = floaterBoxes(g);
        if (!inBounds(bs)) continue;
        const bad = bs.reduce((n, b) => n + others.filter((o) => hits(b, o, 1)).length, 0);
        if (bad === 0) { best = c; break; }
        if (!best || bad < best.bad) best = { ...c, bad };
      }
      if (best && best.bad === undefined) {
        log.push(`move "${g.members[0].text}" ${JSON.stringify(best)}`);
      } else if (best) {
        restore(s0);
        apply(g, best);
        log.push(`move "${g.members[0].text}" ${JSON.stringify(best)} (still ${best.bad} hits)`);
      } else {
        restore(s0);
        log.push(`STUCK "${g.members[0].text}" — no candidate clears it`);
      }
    }
    const left = countLeft();
    if (left < bestLeft) { bestLeft = left; bestSnap = snapAll(); bestLog = [...log]; }
    if (!anyHit || left === 0) break;
    if (left >= passLeft) { restoreAll(passSnap); log.length = logLen; break; }
    passLeft = left;
  }
  restoreAll(bestSnap);
  // The log must describe the state that survived: moves from a reverted
  // pass never happened.
  log.length = 0; log.push(...bestLog);
  // 2b. A group's own members can touch each other: the sawpit's ± pair is
  // spawned 16 px apart but each box is ~16.7 px tall, so they graze by
  // <1 px. Age the upper member a little — it rises, the pair opens, and
  // both stay above 70% alpha.
  for (const g of groups) {
    if (g.members.length < 2) continue;
    for (let i = 0; i < 3; i += 1) {
      const bs = floaterBoxes(g);
      let touching = false;
      for (let a = 0; a < bs.length; a += 1) for (let b = a + 1; b < bs.length; b += 1) if (hits(bs[a], bs[b], 1)) touching = true;
      if (!touching) break;
      const upper = g.members.reduce((u, f) => (f.y < u.y ? f : u));
      upper.age += 0.2; upper.life = Math.max(upper.life, upper.age + 2.2);
      log.push(`spread pair "${upper.text}" +0.2 age`);
    }
  }
  // 3. Colonist nudges: a name tag grazing a fixed plot label (a colonist
  // mid-walk past a trap, or walking to a rising hut past its % text) is
  // fixed by moving the colonist a few px — they are frozen mid-stride in
  // a staged frame, and the tag stays beside their real station.
  // Fine steps first: a thirsty worker's tag only needs ~3 px to clear
  // their own plot's label, and 12 px jumps land on a neighbour's tag.
  const nudges = [[0, -6], [0, 6], [-8, 0], [8, 0], [-8, -8], [8, -8], [-8, 8], [8, 8], [0, -12], [0, 12], [-16, 0], [16, 0], [0, -18], [0, 18], [-16, -12], [16, -12], [0, -24], [-24, 0], [24, 0], [0, 24]];
  for (const c of state.colonists) {
    const tagBs = () => {
      const bs = [
        ink(c.x, c.y - 24, 11, measureWidth(c.name, 11, 800), 0),
        ink(c.x, c.y - 36, 9, measureWidth(`${c.job} · ${colonistVerb(c)}`, 9, 800), 0),
      ];
      // The THIRSTY tag hangs below the colonist (c.y+22) — exactly where
      // their own plot's label sits (p.y+28). It is part of the tag unit
      // for this check, or every thirsty worker in the year shot collides
      // with the ground they stand on (v1.1).
      if (c.needs.thirst <= 0) bs.push(ink(c.x, c.y + 22, 9, measureWidth('THIRSTY', 9, 800), 0));
      return bs;
    };
    const others = () => [...fixedBoxes(state).filter((o) => o.who !== 'tag:' + c.name && o.who !== 'thirsty:' + c.name), ...groups.flatMap(floaterBoxes)];
    if (!tagBs().some((b) => others().some((o) => hits(b, o, 1)))) continue;
    const ox = c.x, oy = c.y; let moved = false;
    for (const [dx, dy] of nudges) {
      c.x = ox + dx; c.y = oy + dy;
      if (c.x < 12 || c.x > 916 || c.y < 84 || c.y > 776) continue;
      if (!tagBs().some((b) => others().some((o) => hits(b, o, 1)))) { log.push(`nudge colonist ${c.name} ${dx},${dy}`); moved = true; break; }
    }
    if (!moved) { c.x = ox; c.y = oy; }
  }
  fixed = fixedBoxes(state);
  const left = countLeft();
  // The cover runs declutter twice (last breath, then after the freeze);
  // accumulate the log so the probe shows the whole history.
  if (typeof window !== 'undefined') {
    const prev = window.__declutterLog;
    window.__declutterLog = { moves: [...(prev ? prev.moves : []), ...log], remaining: left };
  }
  return left;
}

export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  state.speed = 1;
  state.paused = false;

  if (name === 'ledger') {
    runUntil(world, (s) => s.day >= 12 && s.dayFrac < 0.1);
    pinStrained(state, { FISH: 41, 'FRESH WATER': 9, DRIFTWOOD: 11, PLANKS: 8, SHELL: 12, SALT: 6 }, 5);
    placeAtWork(state, 0.55);
    lastBreath(world);
    return { screen: SCREEN_LEDGER, best: 0 };
  }

  if (name === 'kingtide') {
    state.dusk = true;
    runUntil(world, (s) => s.day >= 29 && s.dayFrac >= 0.2 && s.dayFrac < 0.3);
    pinStrained(state, { FISH: 30, 'FRESH WATER': 6, DRIFTWOOD: 3, PLANKS: 4, SHELL: 8, SALT: 5 }, 4);
    // The day-29 start already telegraphed the King Tide; the label aged out
    // on the long fast-forward, so the director holds the same words the sim
    // itself produced, in frame, for this one shot.
    state.labels = [{ text: 'KING TIDE — everything below the high line is the sea’s tonight · low stores moved up ✔ · 2 garden beds still out ✖', kind: 'warn', age: 0, life: 6 }];
    placeAtWork(state, 0.55);
    lastBreath(world);
    return { screen: SCREEN_PLAY, best: 0 };
  }

  if (name === 'year') {
    runUntil(world, (s) => s.over, 3600);
    // The run ends with the nine piled at the same few tiles (SENNA and
    // JUNA at one pixel), so their tags stack. Spread them to their work
    // stations like the other shots — but keep the run's own end-state
    // needs, so the THIRSTY tags stay honest.
    const needs = state.colonists.map((c) => ({ ...c.needs }));
    placeAtWork(state, 0.55);
    state.colonists.forEach((c, i) => { c.needs = needs[i]; });
    // The Moon Ledger overlay dims the map, but the floaters at its edges
    // still print — declutter them the same way.
    declutter(state);
    return { screen: SCREEN_YEAR, best: 0 };
  }

  // Cover (default): Day 12, Moon of Nets, morning low tide — the borrowed
  // land exposed, all nine out working, the build menu open, a lantern-post
  // ghost mid-placement and one stilt hut rising at 62%.
  runUntil(world, (s) => s.day >= 12 && s.dayFrac < 0.1);
  pinStrained(state, { FISH: 41, 'FRESH WATER': 9, DRIFTWOOD: 11, PLANKS: 8, SHELL: 12, SALT: 6 }, 5);
  // The fast-forward finishes every construction site, so the v1 cover
  // showed no rising hut at all. Stage one: hut (9,7) stood unfinished
  // earlier in this same run, so re-opening it at 45% pins a real state,
  // not a painted one — and it gives the two carpenters different stations.
  let rising = state.buildings.find((b) => !b.done);
  if (!rising) rising = state.buildings.find((b) => b.id === 'hut' && b.tx === 9 && b.ty === 7);
  if (rising) { rising.done = false; rising.progress = 0.45; }
  state.ghost = 'lantern';
  // Put the mouse where the ghost is staged, on open sand clear of the beds.
  state.mouse = { x: 700, y: 430 };
  placeAtWork(state, 0.55);
  // One real action lands in the last breath: a trap check finishing. The
  // trap is made ready by the director, so the landing is guaranteed.
  const trapper = state.colonists.find((c) => c.job === 'TRAP');
  const trap = state.plots.find((p) => p.kind === 'trap' && p.ready) || state.plots.find((p) => p.kind === 'trap');
  if (trapper && trap) {
    trap.ready = true; trap.cooldown = 0;
    trapper.x = trap.x; trapper.y = trap.y;
    trapper.task = { kind: 'work', plot: trap, x: trap.x, y: trap.y, progress: 0.85, duration: 3 };
  }
  lastBreath(world);
  // Freeze one haul floater mid-flight at the top of its arc.
  const floater = state.floaters[state.floaters.length - 1];
  if (floater) floater.age = 0.9;
  // The freeze moved one floater after the declutter ran: run it again.
  declutter(state);
  return { screen: SCREEN_PLAY, best: 0 };
}
