// Emberfall Vale — world data: districts, landmarks, roads, quests and seeded scatter.
// The whole vale is one continuous map the player crosses on foot or by lantern-cart.

export const WORLD = { width: 3600, height: 2600, name: "Emberfall Vale" };

export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export const DISTRICTS = [
  { id: "market", name: "Ember Market", x: 1500, y: 1320, radius: 430, color: "#e8c98a", blurb: "Stalls, soup steam and the festival board" },
  { id: "pinewood", name: "Pinewood Hollow", x: 680, y: 620, radius: 460, color: "#7fb069", blurb: "Old pines where lantern cores fall" },
  { id: "windmill", name: "Windmill Hill", x: 2880, y: 590, radius: 420, color: "#f2d492", blurb: "Sails that grind star-wheat at dawn" },
  { id: "lake", name: "Crystal Lake", x: 2980, y: 1520, radius: 470, color: "#8fd0d8", blurb: "Moonpetals bloom on still water" },
  { id: "harbor", name: "Lantern Dock", x: 640, y: 2080, radius: 430, color: "#f0b27a", blurb: "Boats waiting for the festival tide" },
  { id: "temple", name: "Sunken Bell Temple", x: 2120, y: 2180, radius: 430, color: "#d9b8e6", blurb: "Ring the bell and the sky answers" },
  { id: "belltower", name: "Watchtower Ridge", x: 1960, y: 720, radius: 360, color: "#c9d6a3", blurb: "See every roof in the vale" },
  { id: "observatory", name: "Starfall Observatory", x: 1180, y: 330, radius: 330, color: "#a9b8e8", blurb: "A brass telescope tracks falling stars" },
  { id: "cove", name: "Emberglass Cove", x: 3220, y: 2320, radius: 340, color: "#f2a488", blurb: "Glassblowers shape lanterns from beach sand" },
];

export const LANDMARKS = [
  { id: "bell-tower", name: "Watchtower", x: 1960, y: 690, kind: "tower" },
  { id: "windmill", name: "Great Windmill", x: 2880, y: 560, kind: "windmill" },
  { id: "lighthouse", name: "Dock Lighthouse", x: 470, y: 1980, kind: "lighthouse" },
  { id: "temple", name: "Sunken Bell", x: 2120, y: 2140, kind: "temple" },
  { id: "shrine", name: "Moonpetal Shrine", x: 2820, y: 1430, kind: "shrine" },
  { id: "market-arch", name: "Festival Arch", x: 1500, y: 1120, kind: "arch" },
  { id: "elder-pine", name: "Elder Pine", x: 680, y: 560, kind: "elderPine" },
  { id: "stone-bridge", name: "Stone Bridge", x: 2320, y: 1320, kind: "bridgeSign" },
  { id: "observatory", name: "Starfall Observatory", x: 1180, y: 300, kind: "observatory" },
  { id: "glass-kiln", name: "Emberglass Kiln", x: 3220, y: 2280, kind: "kiln" },
];

// Road graph: each road is a polyline; junctions are shared so the route ribbon
// can thread a believable path from the player to the current objective.
export const ROADS = [
  [[640, 2080], [980, 1880], [1240, 1620], [1500, 1320]],
  [[1500, 1320], [1220, 1040], [950, 820], [680, 620]],
  [[1500, 1320], [1760, 1040], [1960, 720], [2380, 640], [2880, 590]],
  [[1500, 1320], [1900, 1300], [2320, 1320], [2680, 1420], [2980, 1520]],
  [[1500, 1320], [1720, 1680], [1920, 1960], [2120, 2180]],
  [[2120, 2180], [2620, 1980], [2980, 1520]],
  [[640, 2080], [1250, 2260], [2120, 2180]],
  [[1960, 720], [2320, 1320]],
  [[2880, 590], [2980, 1520]],
  [[680, 620], [940, 470], [1180, 330], [1600, 430], [1960, 720]],
  [[2980, 1520], [3160, 1900], [3220, 2320], [2720, 2400], [2120, 2180]],
];

export const RIVER = [
  [2050, -80], [2150, 420], [1980, 860], [2240, 1180], [2320, 1320],
  [2580, 1620], [2980, 1520], [3200, 1900], [3050, 2350], [3300, 2680],
];

export const QUESTS = [
  { id: "meet-mara", title: "The Festival Board", giver: "Mara the Lantern-Keeper",
    objective: "Talk to Mara in Ember Market", x: 1460, y: 1260, reward: "A warm lantern" },
  { id: "cores", title: "Cores in the Pines", giver: "Mara",
    objective: "Gather 3 lantern cores in Pinewood Hollow", x: 680, y: 620, need: 3, reward: "Pinewood blessing" },
  { id: "windmill", title: "Sails at a Standstill", giver: "Old Fen",
    objective: "Drive the cart to Windmill Hill and mend the sails", x: 2880, y: 590, reward: "Star-wheat flour" },
  { id: "petals", title: "Moonpetals on Still Water", giver: "Sister Lume",
    objective: "Collect 3 moonpetals at Crystal Lake shrine", x: 2820, y: 1430, need: 3, reward: "Lake blessing" },
  { id: "harbor", title: "Four Lights for the Tide", giver: "Captain Rho",
    objective: "Light 4 dock lanterns at Lantern Dock", x: 640, y: 2080, need: 4, reward: "Harbor blessing" },
  { id: "bell", title: "Ring the Sunken Bell", giver: "The Vale itself",
    objective: "Carry every blessing to the Sunken Bell Temple", x: 2120, y: 2140, reward: "The Sky Lantern Festival" },
  { id: "festival", title: "Festival of Sky Lanterns", giver: "Everyone",
    objective: "Free roam: find every ember shard in the vale", x: 1500, y: 1320, reward: "A vale that remembers you" },
];

export const NPCS = [
  { name: "Mara", role: "Lantern-Keeper", x: 1460, y: 1260, home: [1460, 1260], coat: "#c94f4f", line: "The sky lanterns went dark, Wren. Walk the vale, gather its blessings, and ring the Sunken Bell." },
  { name: "Old Fen", role: "Miller", x: 2810, y: 660, home: [2810, 660], coat: "#7a6a3f", line: "Sails stopped at dawn. A cart, a climb and a brave pair of hands — that is all she needs." },
  { name: "Sister Lume", role: "Lake Shrine", x: 2760, y: 1490, home: [2760, 1490], coat: "#5f8dd3", line: "Moonpetals only open for travellers who arrived by road, not by wishing." },
  { name: "Captain Rho", role: "Lantern Dock", x: 700, y: 2020, home: [700, 2020], coat: "#3f7a6a", line: "Four lanterns lit and the tide will carry our wishes out past the lighthouse." },
  { name: "Pip", role: "Market Runner", x: 1580, y: 1400, home: [1580, 1400], coat: "#e0a458", line: "I hid ember shards all over the vale. Thirty! Bet you cannot find them all." },
  { name: "Bram", role: "Bridge Warden", x: 2320, y: 1260, home: [2320, 1260], coat: "#6a5acd", line: "Stone Bridge holds. Mind the slimes past the river — swing your lantern, they hate the light." },
  { name: "Tova", role: "Pinewood Forager", x: 760, y: 700, home: [760, 700], coat: "#4f7942", line: "Lantern cores glow amber under the pines. Follow the fireflies." },
  { name: "Jun", role: "Temple Gardener", x: 2040, y: 2220, home: [2040, 2220], coat: "#b565a7", line: "The bell is sunken, not lost. It rings for a vale that helped itself first." },
  { name: "Noor", role: "Star Astronomer", x: 1100, y: 400, home: [1100, 400], coat: "#46548c", line: "Three stars fell over Pinewood last night. The telescope never lies, Wren." },
  { name: "Sable", role: "Glassblower", x: 3140, y: 2380, home: [3140, 2380], coat: "#c46a3a", line: "Emberglass holds light the way the lake holds the moon. Mind the kiln, it bites." },
];

const HOUSE_SPOTS = [
  [1320, 1180], [1680, 1180], [1300, 1460], [1700, 1480], [1500, 1520], [1380, 1320],
  [560, 1960], [820, 2160], [760, 1920], [520, 2200],
  [2720, 720], [3040, 700], [2760, 470],
  [1980, 2280], [2280, 2280], [2120, 1980],
  [780, 520], [560, 760],
  [3120, 1360], [3180, 1680],
  [1880, 820], [2060, 620],
  [1020, 420], [1340, 430], [3080, 2180], [3340, 2420],
];
const ROOFS = ["#b5533c", "#8c5a3b", "#5f7a8a", "#7a4f6d", "#a67c3f", "#4f7942"];

export function buildHouses() {
  const rand = seededRandom(20261224);
  return HOUSE_SPOTS.map(([x, y], i) => ({
    x, y, w: 92 + rand() * 46, h: 74 + rand() * 34,
    roof: ROOFS[i % ROOFS.length], wall: ["#f3e2c2", "#ecd7b8", "#e8dcc8", "#f0dfc8"][i % 4],
    lit: rand() > 0.35, chimney: rand() > 0.45,
  }));
}

export function buildTrees() {
  const rand = seededRandom(777001);
  const trees = [];
  const groves = [
    { x: 680, y: 620, r: 520, n: 150, pine: 0.9 },
    { x: 1100, y: 500, r: 420, n: 70, pine: 0.6 },
    { x: 2500, y: 900, r: 460, n: 70, pine: 0.4 },
    { x: 1200, y: 2000, r: 480, n: 60, pine: 0.3 },
    { x: 3200, y: 900, r: 380, n: 55, pine: 0.7 },
    { x: 400, y: 1300, r: 420, n: 65, pine: 0.5 },
    { x: 1800, y: 1750, r: 400, n: 45, pine: 0.25 },
  ];
  for (const g of groves) {
    for (let i = 0; i < g.n; i++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * g.r;
      const x = g.x + Math.cos(a) * d, y = g.y + Math.sin(a) * d * 0.78;
      if (x < 60 || y < 60 || x > WORLD.width - 60 || y > WORLD.height - 60) continue;
      trees.push({ x, y, s: 0.75 + rand() * 0.85, pine: rand() < g.pine, hue: rand() });
    }
  }
  return trees.sort((a, b) => a.y - b.y);
}

export function buildScatter() {
  const rand = seededRandom(424242);
  const flowers = [], rocks = [], grass = [];
  for (let i = 0; i < 900; i++) flowers.push({ x: rand() * WORLD.width, y: rand() * WORLD.height, c: ["#f6c453", "#ef7aa0", "#ffffff", "#b8a9e8"][i % 4], s: 2 + rand() * 3 });
  for (let i = 0; i < 130; i++) rocks.push({ x: rand() * WORLD.width, y: rand() * WORLD.height, s: 8 + rand() * 26, a: rand() * 3 });
  for (let i = 0; i < 1100; i++) grass.push({ x: rand() * WORLD.width, y: rand() * WORLD.height, s: 6 + rand() * 10, lean: rand() - 0.5 });
  return { flowers, rocks, grass };
}

export function buildPickups() {
  const cores = [[600, 540], [760, 660], [660, 760], [820, 540], [540, 680]]
    .map(([x, y], i) => ({ id: "core" + i, kind: "core", x, y, taken: false }));
  const petals = [[2760, 1380], [2900, 1500], [2700, 1560], [2980, 1400]]
    .map(([x, y], i) => ({ id: "petal" + i, kind: "petal", x, y, taken: false }));
  const dockLanterns = [[540, 2020], [700, 2140], [820, 2040], [620, 2240]]
    .map(([x, y], i) => ({ id: "dock" + i, kind: "dockLantern", x, y, taken: false }));
  const rand = seededRandom(90210);
  const shards = [];
  for (const d of DISTRICTS) {
    for (let i = 0; i < 3; i++) {
      shards.push({ id: "shard-" + d.id + "-" + i, kind: "shard",
        x: d.x + (rand() - 0.5) * d.radius * 1.5, y: d.y + (rand() - 0.5) * d.radius * 1.1, taken: false });
    }
  }
  shards.push(
    { id: "shard-bridge", kind: "shard", x: 2320, y: 1320, taken: false },
    { id: "shard-ridge", kind: "shard", x: 1960, y: 640, taken: false },
    { id: "shard-lighthouse", kind: "shard", x: 470, y: 1920, taken: false },
  );
  return [...cores, ...petals, ...dockLanterns, ...shards];
}

export function districtAt(x, y) {
  let best = null, bestD = 1e9;
  for (const d of DISTRICTS) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < bestD) { bestD = dist; best = d; }
  }
  return bestD < best.radius + 160 ? best : { name: "The Open Vale", blurb: "Roads, grass and weather" };
}

export function nearestRoadPoint(x, y) {
  let best = [x, y], bestD = 1e18;
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
      const px = ax + dx * t, py = ay + dy * t, d = (x - px) ** 2 + (y - py) ** 2;
      if (d < bestD) { bestD = d; best = [px, py]; }
    }
  }
  return best;
}
