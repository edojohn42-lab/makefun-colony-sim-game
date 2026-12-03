// The world: elevation bands + the tide, the state, and the fixed-step sim.
// Nothing here draws and nothing here knows about screens: step() advances
// one 1/60 s step and reports what happened, so the director, the loop and
// the playtest all drive the same rules.
import {
  BUILD_COUNT, BUILDS, CHAINS, CHAIN_COUNT, COLONISTS, COLONIST_COUNT,
  COLS, CYCLE_DAYS, DAY_SECONDS, EVENTS, EVENT_COUNT, FEATS, FEAT_COUNT,
  JOB_COUNT, JOBS, KING_TIDE_DAY, MAP, NEED_COUNT, RESOURCES, RESOURCE_COUNT,
  ROWS, STEP, TILE,
} from './config.js';
import { createRandom } from './random.js';
import { createColonists } from './colonists.js';
import { completeWork } from './jobs.js';
import { placeBuilding } from './buildings.js';
import { moonOf, tideAt, hoursToTurn, eventForDay } from './tides.js';

export const EVENT_NONE = 0;
export const EVENT_YIELD = 1;
export const EVENT_BUILT = 2;
export const EVENT_TIDE_TURN = 4;
export const EVENT_DAY = 8;
export const EVENT_KINGTIDE = 16;
export const EVENT_OVER = 32;

// ---- elevation: a knoll in the upper middle, sand rings, a lagoon bowl ----
const KNOLL = { x: 12, y: 4.5 };
const LAGOON = { x: 12, y: 15.5 };
export function elevationAt(tx, ty, random) {
  const dx = tx - KNOLL.x, dy = (ty - KNOLL.y) * 1.15;
  const dKnoll = Math.sqrt(dx * dx + dy * dy);
  let e = 2.1 - dKnoll * 0.14;
  // The lagoon bowl: a depression at the bottom that holds the water.
  const lx = tx - LAGOON.x, ly = (ty - LAGOON.y) * 1.15;
  const dLag = Math.sqrt(lx * lx + ly * ly);
  e = Math.min(e, 0.15 + dLag * 0.08);
  e += (random() - 0.5) * 0.16;
  return Math.max(0.12, Math.min(2.2, e));
}

// Water level for a tide height 0..1: low tide leaves the lagoon floor bare
// except the pool at the bowl's heart; high tide drowns everything below
// the knoll.
export function waterLevel(tide) { return 0.3 + tide * 1.2; }
export function isFlooded(elev, tide) { return elev < waterLevel(tide); }

export function createWorld(seed) {
  const random = createRandom(seed);
  // Elevation is fixed per seed so the canonical run is the same every time.
  const elev = [];
  for (let ty = 0; ty < ROWS; ty += 1) {
    elev.push([]);
    for (let tx = 0; tx < COLS; tx += 1) elev[ty].push(elevationAt(tx, ty, random));
  }
  const state = {
    seed,
    day: 1, dayFrac: 0.25, time: 0, speed: 1, paused: false,
    resources: { FISH: 24, SHELL: 9, DRIFTWOOD: 14, PLANKS: 6, 'FRESH WATER': 9, SALT: 4 },
    meals: 6,
    colonists: createColonists(random),
    plots: [], buildings: [], floaters: [], labels: [], log: [],
    totals: { fishCaught: 0, smoked: 0, planksSawn: 0, waterCaught: 0, built: 0, traded: 0, bedsHarvested: 0 },
    feats: {}, eventsSeen: {}, choice: null, canoeOpen: false,
    screen: 'play', selected: null, ghost: null, grade: null, over: false,
    tideWasHigh: false, rainToday: false, surgeHeld: false,
  };
  seedSettlement(state, random);
  return { state, elev, random, step, reset, fastForward };

  function seedSettlement(s, rnd) {
    // The designed starting village: stilt huts on the knoll, walkways down,
    // traps and beds on the lagoon floor, drums and a lantern by the hall.
    const put = (id, tx, ty, done = true) => {
      const b = placeBuilding(s, id, tx, ty, rnd);
      if (b) { b.progress = done ? 1 : 0.35; b.done = done; }
      return b;
    };
    put('hut', 11, 3); put('hut', 13, 3);
    put('rainhall', 12, 4);
    put('walkway', 12, 5);
    put('kitchen', 10, 4); put('smokehouse', 14, 4);
    put('sawpit', 10, 6); put('storehouse', 14, 6);
    put('lantern', 11, 4);
    put('bell', 12, 3);
    // Three sites mid-construction: the colony is still raising itself.
    put('hut', 9, 7, false); put('hut', 12, 2, false);
    put('walkway', 11, 5, false); put('walkway', 13, 5, false);
    put('lantern', 13, 4, false);
    // Lagoon-floor plots: traps and tidal beds, driftwood piles to gather.
    const plot = (kind, tx, ty) => s.plots.push({ kind, tx, ty, x: MAP.x + tx * TILE + 20, y: MAP.y + ty * TILE + 20, ready: kind !== 'bed', grown: kind === 'bed' ? 0.4 : 0, cooldown: 0, amount: kind === 'drift' ? 3 : 0 });
    plot('trap', 6, 12); plot('trap', 9, 14); plot('trap', 14, 13); plot('trap', 17, 11);
    plot('bed', 7, 13); plot('bed', 10, 15); plot('bed', 12, 14); plot('bed', 15, 15); plot('bed', 17, 13); plot('bed', 5, 15);
    plot('drift', 4, 11); plot('drift', 19, 14); plot('drift', 20, 10); plot('drift', 3, 14);
    plot('drum', 10, 2); plot('drum', 11, 2); plot('drum', 13, 2); plot('drum', 12, 6);
    s.plots.find((p) => p.kind === 'drum').full = true;
  }

  function reset() {
    const fresh = createWorld(seed);
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, fresh.state);
    state.screen = 'play';
  }

  // ---- the one event→words mapper: nothing happens silently ----
  function say(x, y, text, kind = 'gain') {
    state.floaters.push({ x, y, text, kind, age: 0, life: 2.2 });
    if (state.floaters.length > 40) state.floaters.shift();
  }

  function addLog(text) {
    state.log.push({ day: state.day, text });
    if (state.log.length > 60) state.log.shift();
  }

  function gain(res, n, x, y, why) {
    state.resources[res] = Math.max(0, (state.resources[res] || 0) + n);
    if (n !== 0) say(x, y, `${n > 0 ? '+' : ''}${n} ${res}${why ? ' · ' + why : ''}`, n > 0 ? 'gain' : 'cost');
  }

  function checkFeats() {
    const t = state.totals, f = state.feats;
    const set = (id) => { if (!f[id]) { f[id] = true; addLog(`FEAT — ${FEATS.find((x) => x.id === id).name}`); } };
    if (t.fishCaught >= 1) set('first-trap');
    if (t.smoked >= 1) set('first-smoke');
    if (t.planksSawn >= 1) set('first-plank');
    if (t.waterCaught >= 1) set('first-rain');
    if (t.fishCaught >= 100) set('catch-100');
    if ((state.totals.bedsHarvested || 0) >= 6) set('beds-6');
    if (state.totals.built >= 7) set('stilts-7');
    if (state.buildings.filter((b) => b.id === 'lantern' && b.done).length >= 4) set('lanterns-4');
    if (t.traded >= 1) set('canoe-trade');
    if (state.surgeHeld) set('surge-held');
    if (state.resources['FRESH WATER'] >= 50) set('water-50');
    if (state.day >= KING_TIDE_DAY && state.resources['FRESH WATER'] >= 20 && state.meals >= 20) set('kingtide-ready');
  }

  function telegraph(text, kind = 'warn') {
    // Label budget: max 3 world labels, fixed priority slots, never overlapping.
    const slot = state.labels.findIndex((l) => l.kind === kind);
    const label = { text, kind, age: 0, life: 6 };
    if (slot >= 0) state.labels[slot] = label;
    else if (state.labels.length < 3) state.labels.push(label);
    else state.labels[2] = label;
  }

  function startDay() {
    const ev = eventForDay(state.day);
    // Nine mouths eat at dawn: meals first, then fish smoked in a hurry, then hunger.
    let fed = 0;
    while (fed < 9 && state.meals > 0) { state.meals -= 1; fed += 1; }
    while (fed < 9 && state.resources.FISH >= 2) { state.resources.FISH -= 2; fed += 1; }
    if (fed < 9) {
      for (const c of state.colonists) c.needs.hunger = Math.max(0, c.needs.hunger - 20);
      telegraph(`HUNGER — only ${fed} of 9 mouths fed at dawn · smoke more fish or fish harder`, 'warn');
      addLog(`DAY ${state.day} — hunger: only ${fed}/9 fed`);
    } else {
      addLog(`DAY ${state.day} — 9 mouths fed`);
    }
    // The catch spoils: unsmoked fish keeps only 85% to the next dawn.
    if (state.resources.FISH > 20) {
      const lost = Math.floor(state.resources.FISH * 0.15);
      state.resources.FISH -= lost;
      const smoke = state.buildings.find((b) => b.id === 'smokehouse');
      say(smoke ? smoke.x : 480, smoke ? smoke.y - 30 : 300, `−${lost} FISH SPOILED`, 'cost');
    }
    state.rainToday = state.day % 2 === 0;
    if (state.rainToday) {
      // Rain fills the drums and washes new driftwood onto the shore.
      for (const p of state.plots) if (p.kind === 'drum' && !p.full) { p.full = true; }
      addLog(`DAY ${state.day} — rain filled the drums`);
      for (let i = 0; i < 2; i += 1) {
        const tx = 3 + Math.floor(random() * 18), ty = 11 + Math.floor(random() * 6);
        if (elev[ty][tx] < 0.6 && !state.plots.some((p) => p.tx === tx && p.ty === ty)) {
          state.plots.push({ kind: 'drift', tx, ty, x: MAP.x + tx * TILE + 20, y: MAP.y + ty * TILE + 20, ready: false, grown: 0, cooldown: 0, amount: 3 });
        }
      }
    }
    if (ev) {
      state.eventsSeen[ev.id] = true;
      if (ev.id === 'canoe') {
        state.canoeOpen = true;
        telegraph('TRADE CANOE — high tide only · sell 10 SHELL → +8 WATER  [T] trade · [B] keep', 'event');
        addLog('DAY 14 — the trade canoe is in the lagoon');
      } else if (ev.id === 'surge') {
        const walkways = state.buildings.filter((b) => b.id === 'walkway' && b.done);
        if (walkways.length > 0 && state.resources.DRIFTWOOD < 6) {
          const lost = walkways[walkways.length - 1];
          lost.done = false; lost.progress = 0.3; // torn, must be repaired
          gain('DRIFTWOOD', -4, lost.x, lost.y, 'SURGE');
          telegraph('STORM SURGE — a walkway tore loose · repair it before the King Tide', 'warn');
          addLog('DAY 21 — storm surge tore a walkway loose');
        } else {
          state.surgeHeld = true;
          telegraph('STORM SURGE — lashed down tight · the shore held ✔', 'good');
          addLog('DAY 21 — storm surge held off');
        }
      } else if (ev.id === 'kingtide') {
        telegraph('KING TIDE — everything below the high line is the sea’s tonight · low stores moved up ✔ · 2 garden beds still out ✖', 'warn');
        addLog('DAY 29 — the King Tide is here');
      }
    }
    // Needs bite at dawn — but the night itself was a rest.
    for (const c of state.colonists) {
      c.needs.hunger = Math.max(0, c.needs.hunger - 12);
      c.needs.thirst = Math.max(0, c.needs.thirst - 14);
      c.needs.rest = Math.min(100, c.needs.rest + 25);
    }
  }

  function endCycle() {
    state.over = true;
    const feats = Object.keys(state.feats).length;
    const score = state.meals * 4 + Math.min(state.resources.FISH, 200) + state.resources['FRESH WATER'] * 3 + feats * 10 + state.totals.built * 5;
    state.grade = score >= 300 ? 'S' : score >= 220 ? 'A' : score >= 150 ? 'B' : score >= 80 ? 'C' : 'D';
    addLog(`CYCLE END — grade ${state.grade} · ${feats}/12 feats`);
  }

  // ---- one fixed step ----
  function step(dt, api) {
    if (state.over || state.paused || state.speed === 0) return EVENT_NONE;
    let events = EVENT_NONE;
    const scaled = dt * state.speed;
    state.time += scaled;
    const prevFrac = state.dayFrac;
    state.dayFrac += scaled / DAY_SECONDS;
    if (state.dayFrac >= 1) {
      state.dayFrac -= 1;
      state.day += 1;
      events |= EVENT_DAY;
      if (state.day > CYCLE_DAYS) { endCycle(); return events | EVENT_OVER; }
      startDay();
    }
    const tide = tideAt(state.dayFrac);
    const high = tide > 0.6;
    if (high !== state.tideWasHigh) { state.tideWasHigh = high; events |= EVENT_TIDE_TURN; }
    // Colonists: move, work, eat, drink, rest — through their own module.
    for (const c of state.colonists) {
      const done = c.step(scaled, state, { gain, say, telegraph, completeWork, random: () => random() });
      if (done) events |= EVENT_YIELD;
    }
    // Smokehouse: fish becomes meals while anyone tends it.
    const smoke = state.buildings.find((b) => b.id === 'smokehouse' && b.done);
    if (smoke && state.resources.FISH >= 5 && state.meals < 40) {
      smoke.timer = (smoke.timer || 0) + scaled;
      if (smoke.timer > 25) {
        smoke.timer = 0;
        state.resources.FISH -= 5; state.meals += 3; state.totals.smoked += 3;
        say(smoke.x, smoke.y - 20, '−5 FISH · +3 MEALS · SMOKED', 'gain');
        events |= EVENT_YIELD;
      }
    }
    // Beds grow at low tide, drown at high tide if unharvested; traps reset.
    for (const p of state.plots) {
      if (p.kind === 'trap' && !p.ready && p.cooldown <= 0) p.ready = true;
      if (p.kind === 'bed' && p.sown && p.grown < 1) {
        if (!isFlooded(elev[p.ty][p.tx], tide)) p.grown = Math.min(1, p.grown + scaled / 40);
        else if (tide > 0.85) { p.sown = false; p.grown = 0; say(p.x, p.y - 44, 'BED DROWNED — the tide took it', 'warn'); }
      }
      if (p.cooldown > 0) p.cooldown -= scaled;
    }
    // Floaters age; labels age out.
    for (const f of state.floaters) f.age += scaled;
    state.floaters = state.floaters.filter((f) => f.age < f.life);
    for (const l of state.labels) l.age += scaled;
    state.labels = state.labels.filter((l) => l.age < l.life);
    // Choice slips: driftwood at scarcity, water at scarcity.
    if (!state.choice) {
      if (state.resources.DRIFTWOOD <= 3 && state.buildings.some((b) => !b.done)) {
        state.choice = { key: 'DRIFTWOOD', text: 'DRIFTWOOD 3 — [T] raise the storehouse stilts · [B] burn it: cookfire tonight' };
      } else if (state.resources['FRESH WATER'] <= 6) {
        state.choice = { key: 'FRESH WATER', text: 'FRESH WATER LOW — [T] water the high gardens · [B] keep it: 9 mouths drink first' };
      }
    }
    checkFeats();
    return events;
  }

  // Fast-forward the real sim (used by the director and the "to next tide" skip).
  function fastForward(seconds, autopilot) {
    const steps = Math.round(seconds / STEP);
    for (let i = 0; i < steps; i += 1) {
      if (autopilot) autopilot(state);
      if (step(STEP) & EVENT_OVER) break;
    }
  }
}

// ---- read-only views the renderer and ledger share ----
export function tideNow(state) { return tideAt(state.dayFrac); }
export function moonNow(state) { return moonOf(state.day); }
export function daysToKingTide(state) { return KING_TIDE_DAY - state.day; }
export function counts(state) {
  return {
    colonists: state.colonists.length,
    builds: BUILDS.length,
    resources: RESOURCES.length,
    chains: CHAINS.length,
    jobs: Object.keys(JOBS).length,
    needs: NEED_COUNT,
    events: EVENTS.length,
    feats: FEATS.length,
  };
}

// Boot self-check: every counted number the title and HUD promise.
export function selfCheck(state) {
  const c = counts(state);
  const bad = [];
  if (c.colonists !== COLONIST_COUNT) bad.push(`colonists ${c.colonists} != ${COLONIST_COUNT}`);
  if (c.builds !== BUILD_COUNT) bad.push(`builds ${c.builds} != ${BUILD_COUNT}`);
  if (c.resources !== RESOURCE_COUNT) bad.push(`resources ${c.resources} != ${RESOURCE_COUNT}`);
  if (c.chains !== CHAIN_COUNT) bad.push(`chains ${c.chains} != ${CHAIN_COUNT}`);
  if (c.jobs !== JOB_COUNT) bad.push(`jobs ${c.jobs} != ${JOB_COUNT}`);
  if (c.needs !== NEED_COUNT) bad.push(`needs ${c.needs} != ${NEED_COUNT}`);
  if (c.events !== EVENT_COUNT) bad.push(`events ${c.events} != ${EVENT_COUNT}`);
  if (c.feats !== FEAT_COUNT) bad.push(`feats ${c.feats} != ${FEAT_COUNT}`);
  for (const r of RESOURCES) if (!(r in state.resources)) bad.push(`resource ${r} missing`);
  for (const c2 of state.colonists) if (!c2.name || !c2.job) bad.push('colonist missing name/job');
  return bad;
}
