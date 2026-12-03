// The Tide Ledger: the planning bill. The 29-day moon calendar with the tide
// curve, threats pinned at their days with counters marked ANSWERED /
// UNANSWERED, and the food/water arithmetic pre-computed. Pure layout over
// data the game already has.
import { CYCLE_DAYS, EVENTS, KING_TIDE_DAY } from './config.js';
import { daysToKingTide } from './world.js';

// Each threat, with its live counter and whether the colony has answered it.
export function moonBill(state) {
  const drums = state.plots.filter((p) => p.kind === 'drum');
  const drumsFull = drums.filter((p) => p.full).length;
  const beds = state.plots.filter((p) => p.kind === 'bed');
  const bedsDone = (state.totals.bedsHarvested || 0) + beds.filter((p) => p.sown && p.grown >= 1).length;
  const stilts = state.buildings.filter((b) => b.done).length;
  const daysLeft = Math.max(0, daysToKingTide(state));
  const fishNeeded = 9 * daysLeft;
  const fishHave = state.resources.FISH + state.meals;
  return {
    daysLeft,
    fishNeeded, fishHave, fishShort: Math.max(0, fishNeeded - fishHave),
    waterHave: state.resources['FRESH WATER'],
    threats: [
      {
        event: EVENTS.find((e) => e.id === 'canoe'), counter: `SHELL ${state.resources.SHELL} · WATER ${state.resources['FRESH WATER']}`,
        answered: (state.totals.traded || 0) >= 1 || state.resources['FRESH WATER'] >= 12,
      },
      {
        event: EVENTS.find((e) => e.id === 'surge'), counter: `WALKWAYS ${state.buildings.filter((b) => b.id === 'walkway' && b.done).length} LASHED · DRIFTWOOD ${state.resources.DRIFTWOOD}`,
        answered: state.surgeHeld || state.day > 21,
      },
      {
        event: EVENTS.find((e) => e.id === 'kingtide'), counter: `WATER ${state.resources['FRESH WATER']}/20 · MEALS ${state.meals}/20`,
        answered: state.resources['FRESH WATER'] >= 20 && state.meals >= 20,
      },
    ],
    counters: [
      { label: 'HIGH BEDS HARVESTED', have: Math.min(bedsDone, 8), need: 8 },      { label: 'DRUMS FULL', have: drumsFull, need: Math.max(1, drums.length) },
      { label: 'STILTS RAISED', have: Math.min(stilts, 12), need: 12 },
    ],
    answeredCount: 0, // filled below
  };
}

export function billAnswered(bill) {
  const n = bill.threats.filter((t) => t.answered).length;
  bill.answeredCount = n;
  return n;
}

// Cycle-end totals for the Moon Ledger dashboard, from the same canonical run.
export function cycleTotals(state) {
  return {
    population: state.colonists.length,
    buildings: state.buildings.filter((b) => b.done).length,
    fishCaught: state.totals.fishCaught,
    smoked: state.totals.smoked,
    planksSawn: state.totals.planksSawn,
    waterCaught: state.totals.waterCaught,
    bedsHarvested: state.totals.bedsHarvested || 0,
    built: state.totals.built,
    feats: Object.keys(state.feats).length,
    grade: state.grade || '—',
    stores: { ...state.resources, MEALS: state.meals },
  };
}
