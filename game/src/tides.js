// Tides: the 29-day moon cycle, the twice-daily tide curve, and the three
// telegraphed events pinned to their days. The tide is a number, not an engine.
import { CYCLE_DAYS, EVENTS, KING_TIDE_DAY, MOONS, TIDES_PER_DAY } from './config.js';

// Tide height 0..1 for a day fraction: low at dawn and midday, high between.
export function tideAt(dayFrac) {
  return 0.5 - 0.5 * Math.cos(2 * Math.PI * dayFrac * TIDES_PER_DAY);
}

// Hours (of a 24 h day) until the tide turns again.
export function hoursToTurn(dayFrac) {
  const quarter = 0.25; // a tide turns every quarter-day
  const into = (dayFrac % quarter) / quarter;
  return Math.max(0, Math.round((1 - into) * 6));
}

export function tideWord(dayFrac) {
  const t = tideAt(dayFrac);
  if (t < 0.25) return 'LOW';
  if (t < 0.6) return 'RISING';
  if (t < 0.85) return 'HIGH';
  return 'FALLING';
}

export function moonOf(day) {
  for (const m of MOONS) if (day >= m.days[0] && day <= m.days[1]) return m;
  return MOONS[MOONS.length - 1];
}

export function eventForDay(day) {
  return EVENTS.find((e) => e.day === day) || null;
}

export function isKingTideDay(day) { return day === KING_TIDE_DAY; }
export function cycleProgress(day) { return Math.min(1, day / CYCLE_DAYS); }
