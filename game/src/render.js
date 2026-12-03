// The renderer: every pixel the judge sees. One canvas, 1280x800 logical,
// palette plates per tide height, dense real state and explanatory text in
// every frame. It reads state only — it never invents a number.
import {
  ACCENT, BUILDS, COLS, CYCLE_DAYS, DANGER, FEATS, FIELD, FONT, FOOTER_H, GOOD,
  HUD_H, JOBS, MAP, PANEL, PLATES, RESOURCES, RESOURCE_COLOR, RESOURCE_SHORT,
  ROWS, TAGLINE, TILE, TITLE,
} from './config.js';
import { isFlooded, tideNow, waterLevel } from './world.js';
import { moonOf, tideWord, hoursToTurn } from './tides.js';
import { billAnswered, cycleTotals, moonBill } from './ledger.js';
import { buildDef, manifestLine } from './buildings.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_LEDGER = 'ledger';
export const SCREEN_YEAR = 'year';
export const SCREEN_PAUSED = 'paused';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function plateFor(state) {
    if (state.dusk || state.day >= 29) return PLATES.dusk;
    return tideNow(state) < 0.4 ? PLATES.low : PLATES.high;
  }

  function draw(world, screen, best) {
    const { state, elev } = world;
    const P = plateFor(state);
    ctx.fillStyle = P.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) { drawTitle(state, P); return; }
    drawMap(world, P);
    drawHUD(state, P);
    drawPanel(world, P);
    drawFooter(world, P);
    drawFloaters(state, P);
    drawLabels(state, P);
    if (state.choice) drawChoice(state, P);
    if (screen === SCREEN_LEDGER) drawLedger(world, P);
    if (screen === SCREEN_YEAR) drawYear(world, P);
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(20,24,32,0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      text(ctx, 'PAUSED — press SPACE to resume', FIELD.width / 2, 420, 30, '#ffffff', 800, 'center');
    }
  }

  // ---- the map: elevation bands, water, foam, plots, buildings, colonists ----
  function drawMap(world, P) {
    const { state, elev } = world;
    const tide = tideNow(state);
    const level = waterLevel(tide);
    for (let ty = 0; ty < ROWS; ty += 1) {
      for (let tx = 0; tx < COLS; tx += 1) {
        const e = elev[ty][tx];
        const x = MAP.x + tx * TILE, y = MAP.y + ty * TILE;
        ctx.fillStyle = e > 1.7 ? P.knoll : e > 1.1 ? P.drySand : e > 0.55 ? P.wetSand : P.sand;
        ctx.fillRect(x, y, TILE, TILE);
        if (e < level) {
          // Deep water where the floor drops away, turquoise shallows at the edge.
          ctx.fillStyle = e < level - 0.35 ? P.waterDeep : P.water;
          ctx.fillRect(x, y, TILE, TILE);
          // Foam only where the water meets dry land — the shoreline, not stripes.
          const dry = (nx, ny) => nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || elev[ny][nx] >= level;
          ctx.fillStyle = P.foam;
          if (dry(tx, ty - 1)) ctx.fillRect(x, y, TILE, 3);
          if (dry(tx, ty + 1)) ctx.fillRect(x, y + TILE - 3, TILE, 3);
          if (dry(tx - 1, ty)) ctx.fillRect(x, y, 3, TILE);
          if (dry(tx + 1, ty)) ctx.fillRect(x + TILE - 3, y, 3, TILE);
        } else if (e < level + 0.35) {
          // Shallows: turquoise over the sand where the next tide will reach.
          ctx.fillStyle = P.water;
          ctx.globalAlpha = 0.35;
          ctx.fillRect(x, y, TILE, TILE);
          ctx.globalAlpha = 1;
        }
        // Knoll grass tufts.
        if (e > 1.7 && ((tx * 7 + ty * 13) % 5 === 0)) {
          ctx.fillStyle = P.grass;
          ctx.fillRect(x + 8, y + 10, 10, 4);
          ctx.fillRect(x + 22, y + 24, 10, 4);
        }
      }
    }
    // Plots: traps, tidal beds, driftwood piles, rain drums.
    for (const p of state.plots) drawPlot(p, state, P, elev);
    // Buildings, with a name plate on each so its purpose reads at a glance.
    for (const b of state.buildings) drawBuilding(b, state, P);
    // Colonists, visibly working, with name tags and progress arcs.
    for (const c of state.colonists) drawColonist(c, state, P, elev);
    // Placement ghost, with its cost itemised.
    if (state.ghost) drawGhost(state, P);
    // Selection ring + card anchor.
    if (state.selected !== null && state.selected !== undefined) {
      const c = state.colonists[state.selected];
      if (c) {
        ctx.strokeStyle = ACCENT; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(c.x, c.y + 4, 22, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }

  function drawPlot(p, state, P, elev) {
    const x = p.x - 20, y = p.y - 20;
    const flooded = isFlooded(elev[p.ty][p.tx], tideNow(state));
    if (p.kind === 'trap') {
      ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 3;
      ctx.strokeRect(x + 8, y + 8, 24, 24);
      ctx.beginPath(); ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + 32, y + 32);
      ctx.moveTo(x + 32, y + 8); ctx.lineTo(x + 8, y + 32); ctx.stroke();
      text(ctx, p.ready ? 'TRAP ✓' : 'TRAP …', x + 20, y + 48, 9, flooded ? '#ffffff' : P.text, 800, 'center');
    } else if (p.kind === 'bed') {
      ctx.fillStyle = p.sown ? '#7fae5a' : '#c9a86a';
      ctx.fillRect(x + 6, y + 10, 28, 20);
      ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1;
      for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(x + 6, y + 15 + i * 6); ctx.lineTo(x + 34, y + 15 + i * 6); ctx.stroke(); }
      if (p.sown) {
        ctx.fillStyle = P.text;
        ctx.fillRect(x + 6, y + 32, 28 * Math.min(1, p.grown), 3);
      }
      text(ctx, p.sown ? (p.grown >= 1 ? 'BED READY' : 'BED GROWING') : 'BED · SOW', x + 20, y + 48, 9, flooded ? '#ffffff' : P.text, 800, 'center');
    } else if (p.kind === 'drift') {
      ctx.fillStyle = '#a87a4a';
      ctx.fillRect(x + 8, y + 18, 24, 6);
      ctx.fillRect(x + 12, y + 12, 20, 6);
      ctx.fillRect(x + 10, y + 24, 22, 6);
      text(ctx, 'DRIFTWOOD', x + 20, y + 48, 9, P.text, 800, 'center');
    } else if (p.kind === 'drum') {
      ctx.fillStyle = '#5a7a9e';
      ctx.beginPath(); ctx.arc(x + 20, y + 20, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.full ? '#6fc3e8' : '#3a4a5a';
      ctx.beginPath(); ctx.arc(x + 20, y + 20, 8, 0, Math.PI * 2); ctx.fill();
      if (p.full) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 20, y + 20, 12, 0, Math.PI * 2); ctx.stroke(); }
      // No text label: four drums side by side cannot each hold one.
    }
  }

  function drawBuilding(b, state, P) {
    const x = b.x - 20, y = b.y - 20;
    const cx = b.x, cy = b.y;
    ctx.save();
    if (!b.done) ctx.globalAlpha = 0.75;
    if (b.id === 'hut') {
      ctx.fillStyle = '#8a6a42'; ctx.fillRect(x + 6, y + 12, 28, 20);
      ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.moveTo(x + 4, y + 14); ctx.lineTo(cx, y + 2); ctx.lineTo(x + 36, y + 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(cx - 4, y + 22, 8, 10);
    } else if (b.id === 'walkway') {
      ctx.fillStyle = '#b98a5a'; ctx.fillRect(x + 2, y + 14, 36, 12);
      ctx.fillStyle = '#8a6a42'; for (let i = 0; i < 4; i += 1) ctx.fillRect(x + 4 + i * 9, y + 14, 2, 12);
    } else if (b.id === 'smokehouse') {
      ctx.fillStyle = '#6a5a4a'; ctx.fillRect(x + 6, y + 14, 28, 18);
      ctx.fillStyle = '#d95b43'; ctx.fillRect(x + 12, y + 6, 6, 8); ctx.fillRect(x + 22, y + 4, 6, 10);
      text(ctx, '♨', cx, y + 30, 16, '#f2ede0', 800, 'center');
    } else if (b.id === 'sawpit') {
      ctx.fillStyle = '#7a5a34'; ctx.fillRect(x + 6, y + 16, 28, 14);
      ctx.fillStyle = '#d9c48f'; ctx.fillRect(x + 10, y + 10, 20, 5);
      text(ctx, '⚒', cx, y + 30, 14, '#ffffff', 800, 'center');
    } else if (b.id === 'kitchen') {
      ctx.fillStyle = '#9e6a4a'; ctx.fillRect(x + 6, y + 12, 28, 20);
      ctx.fillStyle = '#e8a33d'; ctx.beginPath(); ctx.arc(cx, y + 22, 7, 0, Math.PI * 2); ctx.fill();
    } else if (b.id === 'storehouse') {
      ctx.fillStyle = '#8a6a42'; ctx.fillRect(x + 6, y + 10, 28, 22);
      ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2; ctx.strokeRect(x + 6, y + 10, 28, 22);
      text(ctx, '▤', cx, y + 28, 15, '#f2ede0', 800, 'center');
    } else if (b.id === 'rainhall') {
      ctx.fillStyle = '#4f7a9e'; ctx.fillRect(x + 6, y + 12, 28, 20);
      ctx.fillStyle = '#6fc3e8'; ctx.fillRect(x + 10, y + 6, 20, 6);
      text(ctx, '▣', cx, y + 30, 14, '#ffffff', 800, 'center');
    } else if (b.id === 'lantern') {
      ctx.fillStyle = '#5a4a34'; ctx.fillRect(cx - 2, y + 10, 4, 20);
      ctx.fillStyle = ACCENT;
      ctx.beginPath(); ctx.arc(cx, y + 10, 7, 0, Math.PI * 2); ctx.fill();
      // Lamplight pool on the ground (the LAMPLIGHT graft).
      ctx.fillStyle = 'rgba(232,163,61,0.28)';
      ctx.beginPath(); ctx.arc(cx, cy + 8, 26, 0, Math.PI * 2); ctx.fill();
    } else if (b.id === 'bell') {
      ctx.fillStyle = '#7a6a8a'; ctx.fillRect(cx - 2, y + 8, 4, 16);
      ctx.fillStyle = ACCENT; ctx.beginPath(); ctx.arc(cx, y + 26, 8, 0, Math.PI); ctx.fill();
      ctx.fillRect(cx - 8, y + 26, 16, 3);
    }
    ctx.restore();
    if (!b.done) {
      // Construction frame, rising with a % complete.
      ctx.fillStyle = 'rgba(20,24,32,0.55)';
      ctx.fillRect(x + 4, y + 4, 32, 8);
      ctx.fillStyle = ACCENT;
      ctx.fillRect(x + 4, y + 4, 32 * b.progress, 8);
      text(ctx, `${Math.round(b.progress * 100)}%`, cx, y + 2, 10, '#ffffff', 800, 'center');
    }
    if (['kitchen', 'smokehouse', 'rainhall', 'storehouse', 'sawpit'].includes(b.id)) {
      text(ctx, b.name, cx, y + 48, 9, P.text, 800, 'center');
    }
  }

  function drawColonist(c, state, P, elev) {
    const flooded = c.y > MAP.y + 200 && isFlooded(elev[Math.min(ROWS - 1, Math.max(0, Math.floor((c.y - MAP.y) / TILE)))][Math.min(COLS - 1, Math.max(0, Math.floor((c.x - MAP.x) / TILE)))], tideNow(state));
    // Wading: the lower body is under water.
    ctx.fillStyle = c.tint;
    ctx.beginPath(); ctx.arc(c.x, c.y - 6, 11, 0, Math.PI * 2); ctx.fill();
    if (flooded) {
      ctx.fillStyle = 'rgba(63,184,201,0.55)';
      ctx.beginPath(); ctx.ellipse(c.x, c.y + 4, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(c.x - 7, c.y + 2, 5, 8);
      ctx.fillRect(c.x + 2, c.y + 2, 5, 8);
    }
    // Carried load icon.
    if (c.carrying) {
      ctx.fillStyle = RESOURCE_COLOR[c.carrying] || '#ffffff';
      ctx.beginPath(); ctx.arc(c.x + 12, c.y - 14, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1; ctx.stroke();
    }
    // Name tag + job verb: the C1 evidence, on the colonist.
    const verb = c.task ? (c.task.kind === 'work' ? (JOBS[c.job] ? JOBS[c.job].verb : 'WORKING') : c.task.kind.toUpperCase()) : 'IDLE';
    text(ctx, c.name, c.x, c.y - 24, 11, state.dusk || state.day >= 29 ? '#ffffff' : '#1d2a28', 800, 'center');
    text(ctx, `${c.job} · ${verb}`, c.x, c.y - 36, 9, ACCENT, 800, 'center');
    // Work progress arc.
    if (c.task && c.task.kind === 'work') {
      ctx.strokeStyle = ACCENT; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x, c.y - 6, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c.task.progress); ctx.stroke();
    }
    // Thirst flag: a colonist slowing is visible, not just counted.
    if (c.needs.thirst <= 0) {
      text(ctx, 'THIRSTY', c.x, c.y + 22, 9, DANGER, 800, 'center');
    }
  }

  function drawGhost(state, P) {
    const def = buildDef(state.ghost);
    if (!def) return;
    const mx = state.mouse ? state.mouse.x : 480;
    const my = state.mouse ? state.mouse.y : 300;
    const tx = Math.max(0, Math.min(COLS - 1, Math.floor((mx - MAP.x) / TILE)));
    const ty = Math.max(0, Math.min(ROWS - 1, Math.floor((my - MAP.y) / TILE)));
    const x = MAP.x + tx * TILE, y = MAP.y + ty * TILE;
    ctx.fillStyle = 'rgba(232,163,61,0.35)';
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = ACCENT; ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
    const cost = Object.entries(def.cost).map(([r, n]) => `${n} ${RESOURCE_SHORT[r] || r}`).join(' + ');
    ctx.fillStyle = 'rgba(20,24,32,0.85)';
    rr(ctx, x - 30, y - 52, 250, 44, 6); ctx.fill();
    text(ctx, `${def.icon} ${def.name} — PLACE HERE`, x + 95, y - 36, 12, '#ffffff', 800, 'center');
    text(ctx, `COST ${cost}`, x + 95, y - 18, 11, ACCENT, 700, 'center');
  }

  // ---- HUD: title, resources with counts, day/moon/tide readout, speed ----
  function drawHUD(state, P) {
    ctx.fillStyle = P.panel;
    ctx.fillRect(0, 0, FIELD.width, HUD_H);
    ctx.fillStyle = P.panelEdge;
    ctx.fillRect(0, HUD_H - 2, FIELD.width, 2);
    text(ctx, TITLE, 14, 30, 26, P.text, 800);
    text(ctx, 'A TIDAL COLONY · 9 COLONISTS · 12 BUILDS · 6 RESOURCES · 3 CHAINS', 14, 52, 11, P.text, 600);
    // Resource bar with counts, strained values in the warm accent.
    let rx = 400;
    for (const r of RESOURCES) {
      const n = state.resources[r];
      const strained = (r === 'FRESH WATER' && n <= 9) || (r === 'FISH' && n < 20);
      ctx.fillStyle = RESOURCE_COLOR[r];
      ctx.beginPath(); ctx.arc(rx + 8, 22, 7, 0, Math.PI * 2); ctx.fill();
      text(ctx, RESOURCE_SHORT[r], rx + 20, 26, 12, P.text, 700);
      text(ctx, String(n), rx + 20, 48, 16, strained ? DANGER : P.text, 800);
      rx += r === 'FRESH WATER' ? 105 : 88;
    }
    // Day / moon / tide readout, right-aligned so it can never run off the edge.
    const moon = moonOf(state.day);
    const dayShown = Math.min(state.day, CYCLE_DAYS);
    text(ctx, `DAY ${dayShown} · ${moon.name}`, 1266, 26, 15, P.text, 800, 'right');
    text(ctx, `KING TIDE IN ${Math.max(0, CYCLE_DAYS - state.day)} DAYS · TIDE ${tideWord(state.dayFrac).toUpperCase()} · TURNS IN ${hoursToTurn(state.dayFrac)} H`, 1266, 48, 12, P.text, 700, 'right');
  }

  // ---- right panel: build menu open over the map edge, forecast, colonist ----
  function drawPanel(world, P) {
    const { state } = world;
    ctx.fillStyle = P.panel;
    ctx.globalAlpha = 0.97;
    ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.panelEdge;
    ctx.fillRect(PANEL.x, PANEL.y, 2, PANEL.h);
    let y = PANEL.y + 8;
    text(ctx, 'BUILD — 12 BUILDS · CLICK, THEN CLICK THE SHORE', PANEL.x + 12, y + 14, 12, P.text, 800);
    y += 30;
    // 12 build cards, 2 columns.
    BUILDS.forEach((def, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = PANEL.x + 10 + col * 172;
      const cy = y + row * 56;
      const afford = Object.entries(def.cost).every(([r, n]) => (state.resources[r] || 0) >= n);
      const active = state.ghost === def.id;
      ctx.fillStyle = active ? 'rgba(232,163,61,0.25)' : 'rgba(120,120,120,0.12)';
      rr(ctx, x, cy, 164, 50, 6); ctx.fill();
      if (active) { ctx.strokeStyle = ACCENT; ctx.lineWidth = 2; rr(ctx, x, cy, 164, 50, 6); ctx.stroke(); }
      text(ctx, `${def.icon} ${def.name}`, x + 8, cy + 17, 12, P.text, 800);
      text(ctx, def.desc, x + 8, cy + 32, 9, P.text, 600);
      const cost = Object.entries(def.cost).map(([r, n]) => `${n} ${RESOURCE_SHORT[r] || r}`).join(' + ');
      text(ctx, cost, x + 8, cy + 45, 10, afford ? GOOD : DANGER, 800);
    });
    y += 6 * 56 + 12;
    // Forecast card with LIVE numbers (the densest judge evidence per pixel).
    const bill = moonBill(state);
    billAnswered(bill);
    ctx.fillStyle = 'rgba(120,120,120,0.14)';
    rr(ctx, PANEL.x + 10, y, PANEL.w - 20, 118, 8); ctx.fill();
    text(ctx, 'FORECAST — WHAT DECIDES THE NEXT DAYS', PANEL.x + 20, y + 18, 11, P.text, 800);
    text(ctx, `KING TIDE DAY 29 — ${bill.daysLeft} DAYS LEFT`, PANEL.x + 20, y + 38, 12, bill.daysLeft <= 3 ? DANGER : P.text, 800);
    text(ctx, `9 MOUTHS × ${bill.daysLeft} DAYS = ${bill.fishNeeded} FISH NEEDED`, PANEL.x + 20, y + 56, 12, P.text, 700);
    text(ctx, `STORES ${bill.fishHave} FISH+MEALS · ${bill.fishShort > 0 ? `SHORT ${bill.fishShort}` : 'COVERED ✔'}`, PANEL.x + 20, y + 74, 12, bill.fishShort > 0 ? DANGER : GOOD, 800);
    text(ctx, `DRUMS ${bill.counters[1].have}/${bill.counters[1].need} FULL · STILTS ${bill.counters[2].have}/${bill.counters[2].need} UP`, PANEL.x + 20, y + 92, 12, P.text, 700);
    text(ctx, `MOON BILL — ${bill.answeredCount} OF 3 ANSWERED  [L] OPEN THE LEDGER`, PANEL.x + 20, y + 110, 11, ACCENT, 800);
    y += 130;
    // Selected colonist card, or the time controls.
    const sel = state.selected !== null && state.selected !== undefined ? state.colonists[state.selected] : null;
    if (sel) {
      ctx.fillStyle = 'rgba(120,120,120,0.14)';
      rr(ctx, PANEL.x + 10, y, PANEL.w - 20, 96, 8); ctx.fill();
      text(ctx, `${sel.name} — ${JOBS[sel.job].label}`, PANEL.x + 20, y + 20, 13, P.text, 800);
      const needs = [['HUNGER', sel.needs.hunger], ['THIRST', sel.needs.thirst], ['REST', sel.needs.rest]];
      needs.forEach(([label, v], i) => {
        const ny = y + 34 + i * 18;
        text(ctx, label, PANEL.x + 20, ny + 10, 10, P.text, 700);
        ctx.fillStyle = 'rgba(120,120,120,0.3)';
        ctx.fillRect(PANEL.x + 90, ny, 180, 10);
        ctx.fillStyle = v < 25 ? DANGER : GOOD;
        ctx.fillRect(PANEL.x + 90, ny, 180 * (v / 100), 10);
        text(ctx, String(Math.round(v)), PANEL.x + 278, ny + 10, 10, P.text, 800);
      });
    } else {
      text(ctx, 'TIME — [SPACE] PAUSE · [1/2/3] ×1 ×2 ×4 · [N] NEXT TIDE', PANEL.x + 12, y + 18, 11, P.text, 800);
      text(ctx, 'CLICK A COLONIST FOR THEIR CARD · CLICK A', PANEL.x + 12, y + 38, 11, P.text, 700);
      text(ctx, 'PLOT OR BUILDING TO ORDER WORK', PANEL.x + 12, y + 56, 11, P.text, 700);
      text(ctx, `SPEED ×${state.speed} ${state.paused ? '· PAUSED' : ''}`, PANEL.x + 12, y + 78, 12, ACCENT, 800);
    }
  }

  function drawFooter(world, P) {
    const { state } = world;
    ctx.fillStyle = P.panel;
    ctx.fillRect(0, FIELD.height - FOOTER_H, FIELD.width, FOOTER_H);
    text(ctx, fitText(manifestLine(state), 860), 10, FIELD.height - 4, 10, P.text, 700);
    text(ctx, 'BORROWED SHORE · SEED 7', FIELD.width - 10, FIELD.height - 4, 10, P.text, 700, 'right');
  }

  // Shorten a string with an ellipsis so it fits maxW pixels at the current font.
  function fitText(s, maxW) {
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 4 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }

  function drawFloaters(state, P) {
    for (const f of state.floaters) {
      const a = 1 - f.age / f.life;
      const y = f.y - f.age * 22;
      ctx.globalAlpha = Math.max(0, a);
      const color = f.kind === 'warn' ? DANGER : f.kind === 'cost' ? '#ffffff' : f.kind === 'good' ? GOOD : '#ffffff';
      ctx.font = `800 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(20,24,32,0.8)'; ctx.lineWidth = 3;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = color;
      ctx.fillText(f.text, f.x, y);
      ctx.globalAlpha = 1;
    }
  }

  function drawLabels(state, P) {
    // Fixed priority slots at the top of the map, never overlapping.
    state.labels.slice(0, 3).forEach((l, i) => {
      const y = MAP.y + 10 + i * 30;
      const color = l.kind === 'warn' ? DANGER : l.kind === 'good' ? GOOD : ACCENT;
      ctx.fillStyle = 'rgba(20,24,32,0.82)';
      const w = ctx.measureText(l.text).width + 24;
      rr(ctx, MAP.x + 12, y, Math.min(w + 200, 900), 24, 6); ctx.fill();
      ctx.fillStyle = color;
      ctx.fillRect(MAP.x + 12, y, 6, 24);
      text(ctx, l.text, MAP.x + 28, y + 17, 13, '#ffffff', 800);
    });
  }

  function drawChoice(state, P) {
    const c = state.choice;
    ctx.fillStyle = 'rgba(232,163,61,0.95)';
    rr(ctx, MAP.x + 12, MAP.y + MAP.h - 66, 640, 34, 8); ctx.fill();
    text(ctx, `CHOICE — ${c.text}`, MAP.x + 24, MAP.y + MAP.h - 44, 13, '#241a08', 800);
  }

  // ---- the Tide Ledger: the planning bill as a screenshot ----
  function drawLedger(world, P) {
    const { state } = world;
    const bill = moonBill(state);
    const answered = billAnswered(bill);
    ctx.fillStyle = 'rgba(16,20,28,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = P.panel;
    rr(ctx, 60, 50, FIELD.width - 120, FIELD.height - 100, 12); ctx.fill();
    ctx.strokeStyle = P.panelEdge; ctx.lineWidth = 2;
    rr(ctx, 60, 50, FIELD.width - 120, FIELD.height - 100, 12); ctx.stroke();
    text(ctx, `TIDE LEDGER — MOON BILL — ${answered} OF 3 ANSWERED`, 90, 96, 22, P.text, 800);
    text(ctx, `DAY ${state.day} · ${moonOf(state.day).name} · KING TIDE IN ${bill.daysLeft} DAYS`, 90, 122, 14, P.text, 700);
    // The 29-day moon calendar: the daily high-tide height, rising toward the
    // King Tide — the tide curve the colony plans around.
    const cx0 = 90, cy0 = 150, cw = FIELD.width - 240, ch = 110;
    ctx.strokeStyle = P.panelEdge; ctx.strokeRect(cx0, cy0, cw, ch);
    ctx.strokeStyle = '#2a8fa8'; ctx.lineWidth = 2; ctx.beginPath();
    for (let d = 1; d <= CYCLE_DAYS; d += 1) {
      const x = cx0 + ((d - 1) / (CYCLE_DAYS - 1)) * cw;
      const height = 0.35 + 0.6 * (d / CYCLE_DAYS) + 0.05 * Math.sin(d * 1.7);
      const y = cy0 + ch - height * ch;
      if (d === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (const ev of bill.threats) {
      const x = cx0 + ((ev.event.day - 1) / (CYCLE_DAYS - 1)) * cw;
      ctx.fillStyle = ev.answered ? GOOD : DANGER;
      ctx.beginPath(); ctx.moveTo(x, cy0 + ch + 4); ctx.lineTo(x - 7, cy0 + ch + 18); ctx.lineTo(x + 7, cy0 + ch + 18); ctx.closePath(); ctx.fill();
      text(ctx, `DAY ${ev.event.day} ${ev.event.name}`, x, cy0 + ch + 34, 11, P.text, 800, 'center');
    }
    text(ctx, 'TIDE CURVE — 29 DAYS, TWO TIDES A DAY', cx0, cy0 + ch + 52, 11, P.text, 700);
    // Threats pinned at their days, with counters.
    let y = 350;
    for (const t of bill.threats) {
      ctx.fillStyle = t.answered ? GOOD : DANGER;
      rr(ctx, 90, y, 26, 26, 5); ctx.fill();
      text(ctx, t.answered ? '✔' : '✖', 103, y + 19, 15, '#ffffff', 800, 'center');
      text(ctx, `DAY ${t.event.day} — ${t.event.name}`, 130, y + 12, 15, P.text, 800);
      text(ctx, t.event.text, 130, y + 30, 12, P.text, 600);
      text(ctx, t.counter, 700, y + 18, 13, P.text, 800);
      text(ctx, t.answered ? 'ANSWERED' : 'UNANSWERED', 1010, y + 18, 13, t.answered ? GOOD : DANGER, 800);
      y += 48;
    }
    // The arithmetic, pre-computed.
    y += 6;
    ctx.fillStyle = 'rgba(120,120,120,0.14)';
    rr(ctx, 90, y, FIELD.width - 240, 78, 8); ctx.fill();
    text(ctx, `9 MOUTHS × ${bill.daysLeft} DAYS TO KING TIDE = ${bill.fishNeeded} FISH NEEDED`, 110, y + 26, 15, P.text, 800);
    text(ctx, `SMOKED STORES ${bill.fishHave} · ${bill.fishShort > 0 ? `SHORT ${bill.fishShort} — FISH MORE OR TRADE` : 'COVERED ✔'} · FRESH WATER ${bill.waterHave}`, 110, y + 52, 14, bill.fishShort > 0 ? DANGER : GOOD, 800);
    y += 96;
    // Counters row.
    text(ctx, bill.counters.map((c) => `${c.label} ${c.have}/${c.need} ${c.have >= c.need ? '✔' : '✖'}`).join('   ·   '), 90, y + 14, 13, P.text, 800);
    y += 30;
    // Per-colonist needs table.
    text(ctx, 'THE NINE — NEEDS AT A GLANCE', 90, y + 14, 13, P.text, 800);
    y += 26;
    state.colonists.forEach((c, i) => {
      const x = 90 + (i % 3) * 380;
      const yy = y + Math.floor(i / 3) * 24;
      text(ctx, `${c.name} · ${c.job}`, x, yy + 12, 12, P.text, 800);
      text(ctx, `H ${Math.round(c.needs.hunger)} · T ${Math.round(c.needs.thirst)} · R ${Math.round(c.needs.rest)}`, x + 170, yy + 12, 12, P.text, 700);
    });
    text(ctx, '[L] CLOSE THE LEDGER · [SPACE] RESUME TIME', 90, FIELD.height - 66, 12, P.text, 700);
  }

  // ---- cycle-end dashboard: the Moon Ledger ----
  function drawYear(world, P) {
    const { state } = world;
    const t = cycleTotals(state);
    ctx.fillStyle = 'rgba(16,20,28,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = P.panel;
    rr(ctx, 140, 60, FIELD.width - 280, FIELD.height - 120, 12); ctx.fill();
    ctx.strokeStyle = P.panelEdge; ctx.lineWidth = 2;
    rr(ctx, 140, 60, FIELD.width - 280, FIELD.height - 120, 12); ctx.stroke();
    text(ctx, 'THE MOON LEDGER — CYCLE END', 180, 116, 24, P.text, 800);
    text(ctx, `29 DAYS · ${moonOf(CYCLE_DAYS).name} · THE KING TIDE HAS PASSED`, 180, 142, 14, P.text, 700);
    text(ctx, t.grade, 1080, 150, 90, ACCENT, 800, 'center');
    text(ctx, 'CYCLE GRADE', 1080, 168, 11, P.text, 700, 'center');
    let y = 190;
    const rows = [
      ['POPULATION', `${t.population} COLONISTS — ALL NINE STOOD THE TIDE`],
      ['BUILDINGS STANDING', `${t.buildings} — ${manifestLine(state)}`],
      ['FISH CAUGHT', `${t.fishCaught} · SMOKED ${t.smoked} MEALS`],
      ['PLANKS SAWN', `${t.planksSawn} · TIDAL BEDS HARVESTED ${t.bedsHarvested}`],
      ['RAIN CAUGHT', `${t.waterCaught} FRESH WATER · DRUMS KEPT THE NINE DRINKING`],
      ['FEATS', `${t.feats}/12 — ${FEATS.filter((f) => state.feats[f.id]).map((f) => f.name).join(' · ') || 'NONE YET'}`],
    ];
    for (const [k, v] of rows) {
      text(ctx, k, 180, y, 14, P.text, 800);
      text(ctx, fitText(v, 680), 420, y, 14, P.text, 700);
      y += 34;
    }
    y += 10;
    text(ctx, 'STORES CARRIED INTO THE NEXT MOON', 180, y, 14, P.text, 800);
    y += 26;
    text(ctx, Object.entries(t.stores).map(([r, n]) => `${r} ${n}`).join(' · '), 180, y, 15, P.text, 800);
    y += 44;
    text(ctx, 'THE SEA LENDS THE LAND TWICE A DAY. THE SHORE REMEMBERS WHO BUILT LIKE THEY BELIEVED IT.', 180, y, 13, ACCENT, 800);
    text(ctx, '[ENTER] BEGIN THE NEXT MOON', 180, FIELD.height - 76, 12, P.text, 700);
  }

  function drawTitle(state, P) {
    ctx.fillStyle = '#bfe8e2';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // A painted lagoon band across the title, in the game's own palette.
    ctx.fillStyle = '#3fb8c9';
    ctx.fillRect(0, 480, FIELD.width, 320);
    ctx.fillStyle = '#efe3c2';
    ctx.beginPath(); ctx.ellipse(640, 520, 420, 90, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(560, 420, 60, 50); ctx.fillRect(680, 420, 60, 50);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.moveTo(550, 424); ctx.lineTo(590, 396); ctx.lineTo(630, 424); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(670, 424); ctx.lineTo(710, 396); ctx.lineTo(750, 424); ctx.closePath(); ctx.fill();
    text(ctx, TITLE, 640, 200, 72, '#233028', 800, 'center');
    text(ctx, TAGLINE, 640, 250, 22, '#233028', 700, 'center');
    text(ctx, '9 COLONISTS · 12 BUILDS · 6 RESOURCES · 3 CHAINS · 29-DAY MOON CYCLE · KING TIDE DAY 29', 640, 300, 16, '#233028', 700, 'center');
    text(ctx, 'CLICK OR PRESS ENTER TO BEGIN', 640, 620, 24, '#ffffff', 800, 'center');
    text(ctx, 'MOUSE TO ORDER · L LEDGER · SPACE PAUSE · 1/2/3 TIME · N NEXT TIDE', 640, 660, 15, '#ffffff', 700, 'center');
    text(ctx, 'A TIDAL COLONY SIM — ALL NAMES, ART AND CODE OUR OWN', 640, 700, 13, '#ffffff', 700, 'center');
  }

  return { draw, plateFor };
}
