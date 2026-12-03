// BORROWED SHORE — boot and the one loop. Input is read every frame, the
// world advances in fixed 1/60 s steps, and the renderer paints what is
// there. The game moves between five screens: title, play, ledger, year and
// paused. ?shot=cover|ledger|kingtide|year (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady.
import { CANONICAL_SEED, stageShot } from './shots.js';
import { createWorld, selfCheck, tideNow } from './world.js';
import { createRenderer, SCREEN_LEDGER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_YEAR } from './render.js';
import { createInput } from './input.js';
import { assignWork } from './colonists.js';
import { STEP } from './config.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : CANONICAL_SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);

// Boot self-check: every counted number the title and HUD promise, asserted
// before the first frame so the manifest can never lie.
const checkErrors = selfCheck(world.state);
if (checkErrors.length > 0) {
  console.error(`BORROWED SHORE self-check failed: ${checkErrors.join('; ')}`);
  document.getElementById('status').textContent = `Self-check failed: ${checkErrors.join('; ')}`;
} else {
  console.log('BORROWED SHORE self-check passed: 9 colonists · 12 builds · 6 resources · 3 chains · 5 jobs · 3 needs · 3 events · 12 feats');
}

// A handle for the human-style playtest: state, and the actions a player takes.
window.__borrowedShore = {
  state: world.state,
  world,
  selfCheck: () => selfCheck(world.state),
  tide: () => tideNow(world.state),
  version: 'BORROWED SHORE v1',
};

function announce(message) { status.textContent = message; }

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  window.__borrowedShore.screen = () => screen;
  let accumulator = 0;
  let last = performance.now();
  let idleTimer = 0;

  const input = createInput(canvas, world, {
    onConfirm() {
      if (screen === SCREEN_TITLE) {
        screen = SCREEN_PLAY;
        announce('Playing. The tide is out — send them to work.');
      } else if (screen === SCREEN_YEAR) {
        world.reset();
        screen = SCREEN_PLAY;
        announce('A new moon begins.');
      }
    },
    onPause() {
      if (screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; world.state.paused = true; announce('Paused.'); }
      else if (screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; world.state.paused = false; announce('Playing.'); }
    },
    onLedger() {
      if (screen === SCREEN_PLAY) { screen = SCREEN_LEDGER; announce('Tide Ledger open.'); }
      else if (screen === SCREEN_LEDGER) { screen = SCREEN_PLAY; announce('Ledger closed.'); }
    },
    onNextTide() {
      if (screen !== SCREEN_PLAY) return;
      // Skip to the next tide turn, through the real sim, fast.
      const start = tideNow(world.state) > 0.6;
      for (let i = 0; i < 60 * 60 * 6; i += 1) {
        for (const c of world.state.colonists) assignWork(c, world.state);
        world.step(STEP);
        if ((tideNow(world.state) > 0.6) !== start) break;
        if (world.state.over) break;
      }
      announce('The tide has turned.');
    },
    onSpeed(n) { world.state.speed = n; announce(`Time ×${n}.`); },
    onChoice(key) {
      const choice = world.state.choice;
      if (!choice) return;
      if (choice.key === 'DRIFTWOOD') {
        if (key === 'T') {
          world.state.resources.DRIFTWOOD = Math.max(0, world.state.resources.DRIFTWOOD - 2);
          const site = world.state.buildings.find((b) => !b.done);
          if (site) site.progress = Math.min(1, site.progress + 0.34);
          announce('Driftwood raised the stilts.');
        } else {
          world.state.resources.DRIFTWOOD = Math.max(0, world.state.resources.DRIFTWOOD - 2);
          world.state.meals += 3;
          announce('Driftwood burned for the cookfire. +3 meals.');
        }
      } else if (choice.key === 'FRESH WATER') {
        if (key === 'T') {
          world.state.resources['FRESH WATER'] = Math.max(0, world.state.resources['FRESH WATER'] - 2);
          for (const p of world.state.plots) if (p.kind === 'bed' && p.sown) p.grown = Math.min(1, p.grown + 0.4);
          announce('The high gardens drank first.');
        } else {
          announce('The water stays for 9 mouths.');
        }
      }
      world.state.choice = null;
    },
    onDeny(reason, x, y) {
      world.state.floaters.push({ x, y, text: reason, kind: 'warn', age: 0, life: 2 });
      announce(reason);
    },
    onClick() {
      if (screen === SCREEN_TITLE) {
        screen = SCREEN_PLAY;
        announce('Playing. The tide is out — send them to work.');
      }
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_PLAY && !world.state.paused) {
      // Idle hands take the work their job names, so the colony never stalls.
      idleTimer += accumulator;
      if (idleTimer > 0.5) {
        idleTimer = 0;
        for (const c of world.state.colonists) assignWork(c, world.state);
      }
      while (accumulator >= STEP) {
        const ev = world.step(STEP);
        accumulator -= STEP;
        if (ev & 32) { screen = SCREEN_YEAR; announce(`The cycle ends — grade ${world.state.grade}.`); break; }
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, 0);
  }

  announce('Borrowed Shore. Click or press Enter to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
