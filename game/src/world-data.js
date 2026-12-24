// Ember Cypress Vale — world geography: one hand-placed valley, crossed on foot,
// by reed boat on the river, or by pony cart on the ring road.
export const WORLD = { w: 3600, h: 2600 };

export const LANDMARKS = [
  { id: 'village',   name: 'Lantern Village',   x: 900,  y: 1500, kind: 'village', icon: '⌂' },
  { id: 'market',    name: 'Ember Market',      x: 1180, y: 1280, kind: 'market',  icon: '⚖' },
  { id: 'bridge',    name: 'Cypress Bridge',    x: 1750, y: 1330, kind: 'bridge',  icon: '≋' },
  { id: 'dock',      name: 'Reed-Boat Dock',    x: 1620, y: 1760, kind: 'dock',    icon: '⚓' },
  { id: 'lighthouse',name: 'Vale Lighthouse',   x: 3050, y: 520,  kind: 'lighthouse', icon: '✦' },
  { id: 'windmill',  name: 'Wheatwind Mill',    x: 620,  y: 620,  kind: 'windmill', icon: '✿' },
  { id: 'shrine',    name: 'Summit Shrine',     x: 2900, y: 2050, kind: 'shrine',  icon: '⛩' },
  { id: 'lake',      name: 'Mirror Lake',       x: 2350, y: 760,  kind: 'lake',    icon: '◉' },
  { id: 'grove',     name: 'Ember Cypress Grove', x: 1500, y: 620, kind: 'grove', icon: '♣' },
  { id: 'falls',     name: 'Singing Falls',     x: 3250, y: 1400, kind: 'falls',   icon: '♪' },
];

// The river every route must reckon with; the boat travels it, the bridge crosses it.
export const RIVER = [
  [3400, 180], [3150, 620], [2900, 980], [2620, 1180], [2250, 1260],
  [1900, 1320], [1700, 1450], [1620, 1760], [1500, 2100], [1250, 2420], [1100, 2620],
];
export const LAKE = { x: 2350, y: 760, rx: 430, ry: 260 };

// Ring road + spurs: the dotted quest route follows these waypoints.
export const ROADS = [
  [[620, 620], [760, 1050], [900, 1500], [1180, 1280], [1500, 1300], [1750, 1330], [2150, 1400], [2620, 1500], [2900, 2050]],
  [[900, 1500], [1100, 1950], [1620, 1760], [2150, 1900], [2900, 2050]],
  [[1180, 1280], [1500, 620], [2050, 560], [2620, 520], [3050, 520]],
  [[2620, 1500], [3050, 1400], [3250, 1400]],
  [[1500, 1300], [1620, 1760]],
];

export const HOUSES = [
  [820, 1420, '#b5533c'], [980, 1440, '#c96f3b'], [860, 1600, '#a34a3a'], [1010, 1600, '#bf6a45'],
  [900, 1340, '#b5533c'], [1120, 1200, '#c96f3b'], [1240, 1220, '#a34a3a'], [1180, 1380, '#bf6a45'],
  [700, 700, '#b5533c'], [2620, 620, '#c96f3b'], [2780, 1960, '#a34a3a'], [3080, 1980, '#bf6a45'],
];

// Deterministic scatter so every visit (and every screenshot) shows the same vale.
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const distToSeg = (px, py, [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};
export const distToPolyline = (x, y, line) => Math.min(...line.slice(1).map((p, i) => distToSeg(x, y, line[i], p)));
export const inLake = (x, y) => ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 < 1;
export const inWater = (x, y) => inLake(x, y) || distToPolyline(x, y, RIVER) < 78;

function scatter(seed, count, accept) {
  const rnd = mulberry(seed), out = [];
  for (let i = 0; i < count * 30 && out.length < count; i++) {
    const x = 80 + rnd() * (WORLD.w - 160), y = 80 + rnd() * (WORLD.h - 160);
    if (accept(x, y, rnd)) out.push({ x, y, s: 0.75 + rnd() * 0.7, r: rnd() });
  }
  return out;
}
const clearOfRoads = (x, y) => ROADS.every((r) => distToPolyline(x, y, r) > 70);
const clearOfHomes = (x, y) => HOUSES.every(([hx, hy]) => Math.hypot(x - hx, y - hy) > 120)
  && LANDMARKS.every((l) => Math.hypot(x - l.x, y - l.y) > 110);

export const CYPRESSES = scatter(20261224, 340, (x, y, rnd) =>
  !inWater(x, y) && clearOfRoads(x, y) && clearOfHomes(x, y)
  && (Math.hypot(x - 1500, y - 620) < 620 || distToPolyline(x, y, RIVER) < 260 || rnd() < 0.35));
export const PINES = scatter(777, 220, (x, y) => !inWater(x, y) && clearOfRoads(x, y) && clearOfHomes(x, y) && (x > 2400 || y < 700));
export const FLOWERS = scatter(4242, 420, (x, y) => !inWater(x, y));
export const ROCKS = scatter(99, 90, (x, y) => !inWater(x, y) && clearOfRoads(x, y));

// Ember seeds: the collectible the whole quest chain is built around.
export const SEEDS = [
  [1500, 620], [620, 760], [2350, 560], [3250, 1520], [2900, 1900], [1180, 1150], [1750, 1180], [3050, 700],
].map(([x, y], i) => ({ id: i, x, y, taken: false }));

export const NPCS = [
  { name: 'Elder Wren', x: 930, y: 1490, color: '#7a4a8c', line: 'The vale lanterns have gone dark, traveller. Light them, and the road home appears.' },
  { name: 'Boatkeeper Tam', x: 1660, y: 1720, color: '#2e6f8e', line: 'My reed boat rides the river both ways. Press E at the dock and mind the bridge shadow.' },
  { name: 'Miller June', x: 660, y: 660, color: '#b5533c', line: 'Wheatwind Mill turns when the vale breathes. Ember seeds glow near old cypress roots.' },
  { name: 'Keeper Sol', x: 3010, y: 580, color: '#c9932b', line: 'From the lighthouse you can see every landmark in the vale. Press M — the map is honest.' },
  { name: 'Shrine Cat Miso', x: 2860, y: 2010, color: '#e8e3d8', line: 'Mrrp. (Miso guards the Summit Shrine bell. Ring it when the beacons burn.)' },
];
