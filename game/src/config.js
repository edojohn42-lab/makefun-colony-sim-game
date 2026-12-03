// BORROWED SHORE — every tuning number, name and colour in one place.
// The playfield is a fixed 1280x800 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

// ---- the counted manifest (the boot self-check asserts every one) ----
export const COLONIST_COUNT = 9;
export const BUILD_COUNT = 12;
export const RESOURCE_COUNT = 6;
export const CHAIN_COUNT = 3;
export const JOB_COUNT = 5;
export const NEED_COUNT = 3;
export const EVENT_COUNT = 3;
export const FEAT_COUNT = 12;
export const CYCLE_DAYS = 29; // one moon cycle, ending in the King Tide
export const KING_TIDE_DAY = 29;

export const FIELD = { width: 1280, height: 800 };
export const HUD_H = 64; // top resource + readout bar
export const MAP = { x: 0, y: 64, w: 960, h: 720 }; // 24 x 18 tiles of 40
export const TILE = 40;
export const COLS = 24;
export const ROWS = 18;
export const PANEL = { x: 928, y: 64, w: 352, h: 736 }; // build menu, open over the map edge
export const FOOTER_H = 16;

export const STEP = 1 / 60; // fixed simulation step, seconds
export const DAY_SECONDS = 90; // one game day at x1 speed
export const TIDES_PER_DAY = 2;
export const SPEEDS = [0, 1, 2, 4]; // pause, x1, x2, x4

// ---- colonists: 9 named, 5 jobs ----
export const COLONISTS = [
  { name: 'MARA', job: 'TRAP', tint: '#e2725b' },
  { name: 'ILO', job: 'GARDEN', tint: '#5ba87a' },
  { name: 'SENNA', job: 'HAUL', tint: '#d9a441' },
  { name: 'BRAM', job: 'BUILD', tint: '#7a6a8a' },
  { name: 'TOVE', job: 'RAIN', tint: '#4f8fb0' },
  { name: 'KESS', job: 'TRAP', tint: '#c96a8a' },
  { name: 'ORIN', job: 'GARDEN', tint: '#8a9a4b' },
  { name: 'WREN', job: 'BUILD', tint: '#b07a4f' },
  { name: 'JUNA', job: 'HAUL', tint: '#5b7a9e' },
];

// The five jobs: what each does, where it works, what it yields.
export const JOBS = {
  TRAP: { label: 'TRAP-TENDER', verb: 'CHECKING', site: 'trap', yields: 'FISH' },
  GARDEN: { label: 'GARDENER', verb: 'TENDING', site: 'bed', yields: 'FISH' },
  HAUL: { label: 'HAULER', verb: 'HAULING', site: 'drift', yields: 'DRIFTWOOD' },
  BUILD: { label: 'CARPENTER', verb: 'BUILDING', site: 'site', yields: 'PLANKS' },
  RAIN: { label: 'RAIN-KEEPER', verb: 'KEEPING', site: 'drum', yields: 'FRESH WATER' },
};

// ---- resources: 6, every gain and loss floats off the worker who caused it ----
export const RESOURCES = ['FISH', 'SHELL', 'DRIFTWOOD', 'PLANKS', 'FRESH WATER', 'SALT'];
export const RESOURCE_SHORT = { FISH: 'FISH', SHELL: 'SHELL', DRIFTWOOD: 'WOOD', PLANKS: 'PLANKS', 'FRESH WATER': 'WATER', SALT: 'SALT' };
export const RESOURCE_COLOR = {
  FISH: '#5fb8c9', SHELL: '#e8c8d8', DRIFTWOOD: '#b98a5a', PLANKS: '#d9a441',
  'FRESH WATER': '#6fc3e8', SALT: '#f2ede0',
};

// ---- the 3 production chains ----
export const CHAINS = [
  { name: 'TRAPS → FISH → SMOKEHOUSE → MEALS', steps: ['trap', 'smokehouse', 'kitchen'] },
  { name: 'DRIFTWOOD → SAWPIT → PLANKS → STILTS', steps: ['drift', 'sawpit', 'hut'] },
  { name: 'RAIN DRUMS → FRESH WATER → KITCHEN + HIGH GARDENS', steps: ['drum', 'rainhall', 'kitchen'] },
];

// ---- the 12 builds (the build menu; costs printed on every card) ----
export const BUILDS = [
  { id: 'hut', name: 'STILT HUT', cost: { PLANKS: 4 }, desc: 'Sleep above the tide · +2 rest', icon: '⌂' },
  { id: 'walkway', name: 'WALKWAY', cost: { PLANKS: 2 }, desc: 'Dry feet at high tide', icon: '═' },
  { id: 'trap', name: 'FISH TRAP', cost: { DRIFTWOOD: 2 }, desc: 'Catches fish on the ebb', icon: '◊' },
  { id: 'bed', name: 'TIDAL BED', cost: { DRIFTWOOD: 1 }, desc: 'Garden on the lagoon floor', icon: '≋' },
  { id: 'smokehouse', name: 'SMOKEHOUSE', cost: { PLANKS: 3, DRIFTWOOD: 2 }, desc: 'Fish → smoked meals', icon: '♨' },
  { id: 'sawpit', name: 'SAWPIT', cost: { DRIFTWOOD: 3 }, desc: 'Driftwood → planks', icon: '⚒' },
  { id: 'drum', name: 'RAIN DRUM', cost: { DRIFTWOOD: 1, SHELL: 1 }, desc: 'Catches rain → fresh water', icon: '◯' },
  { id: 'rainhall', name: 'RAIN HALL', cost: { PLANKS: 4, SHELL: 2 }, desc: 'Stores water · needs the knoll', icon: '▣' },
  { id: 'kitchen', name: 'KITCHEN', cost: { PLANKS: 3, SHELL: 1 }, desc: 'Cooks meals · needs water', icon: '♥' },
  { id: 'storehouse', name: 'STOREHOUSE', cost: { PLANKS: 5 }, desc: 'Stores raised above the line', icon: '▤' },
  { id: 'lantern', name: 'LANTERN POST', cost: { DRIFTWOOD: 1, SALT: 1 }, desc: 'Lamplight to work the dusk', icon: '✦' },
  { id: 'bell', name: 'TIDE BELL', cost: { SHELL: 2 }, desc: 'Rings the turn of the tide', icon: '♪' },
];

// ---- the moon cycle: 4 phase-weeks, 29 days, King Tide at the end ----
export const MOONS = [
  { name: 'MOON OF SEEDS', days: [1, 7] },
  { name: 'MOON OF NETS', days: [8, 14] },
  { name: 'MOON OF STORMS', days: [15, 21] },
  { name: 'MOON OF THE KING TIDE', days: [22, 29] },
];

// ---- the 3 telegraphed events (name + day + the answer, in plain words) ----
export const EVENTS = [
  { id: 'canoe', name: 'TRADE CANOE', day: 14, text: 'Arrives only at high tide — sell SHELL / SALT, or buy FRESH WATER' },
  { id: 'surge', name: 'STORM SURGE', day: 21, text: 'Wind takes unlashed driftwood and one walkway if un-repaired' },
  { id: 'kingtide', name: 'KING TIDE', day: 29, text: 'Everything below the high line is the sea’s tonight' },
];

// ---- the 12 feats ----
export const FEATS = [
  { id: 'first-trap', name: 'FIRST TRAP SET' },
  { id: 'first-smoke', name: 'FIRST FISH SMOKED' },
  { id: 'first-plank', name: 'FIRST PLANK SAWN' },
  { id: 'first-rain', name: 'FIRST DRUM FILLED' },
  { id: 'catch-100', name: '100 FISH CAUGHT' },
  { id: 'beds-6', name: '6 TIDAL BEDS SOWN' },
  { id: 'stilts-7', name: '7 STILTS RAISED' },
  { id: 'lanterns-4', name: '4 LANTERNS LIT' },
  { id: 'canoe-trade', name: 'TRADED WITH THE CANOE' },
  { id: 'surge-held', name: 'HELD THE STORM SURGE' },
  { id: 'water-50', name: '50 FRESH WATER STORED' },
  { id: 'kingtide-ready', name: 'READY FOR THE KING TIDE' },
];

// ---- palette plates per tide height (luminous, never black) ----
export const PLATES = {
  low: { // pearl sand + turquoise shallows
    water: '#3fb8c9', waterDeep: '#2a8fa8', sand: '#efe3c2', wetSand: '#dcc99a',
    drySand: '#e8d9ae', knoll: '#d9c48f', grass: '#a8c98a', sky: '#bfe8e2',
    foam: '#eafaf6', text: '#233028', panel: '#f6efdc', panelEdge: '#b09a6a',
  },
  high: { // deep lagoon blue-green, foam edges
    water: '#2a7f8f', waterDeep: '#1f5f74', sand: '#d9c99a', wetSand: '#c9b57e',
    drySand: '#e0d0a0', knoll: '#d9c48f', grass: '#8fb87a', sky: '#9fd4d4',
    foam: '#d8f2ec', text: '#1d2a28', panel: '#eef0da', panelEdge: '#7a8a6a',
  },
  dusk: { // King Tide dusk: indigo water + amber lantern light
    water: '#3a4a8a', waterDeep: '#2c3568', sand: '#8a7a9a', wetSand: '#6f5f85',
    drySand: '#9a86a0', knoll: '#7a6a8a', grass: '#5a6a7a', sky: '#4a4a7a',
    foam: '#c9c9e8', text: '#f2ead8', panel: '#3a3550', panelEdge: '#d9a441',
  },
};

export const ACCENT = '#e8a33d'; // one warm accent: lantern light and warnings
export const DANGER = '#d95b43';
export const GOOD = '#4f9a6a';

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const TITLE = 'BORROWED SHORE';
export const TAGLINE = 'The sea lends you this land twice a day. Build like you believe it.';
