// Emberfall Vale — Relight the Sky Lanterns.
// A complete original open world game: cross one continuous vale on foot or by
// lantern-cart, follow the golden route through six linked tasks, meet its
// villagers, gather ember shards, and ring the Sunken Bell to light the sky.
import { WORLD, DISTRICTS, LANDMARKS, QUESTS, NPCS, buildHouses, buildTrees, buildScatter, buildPickups, districtAt } from "./worldData.js";
import { drawGround, drawRiverAndLake, drawRoads, drawScatter, drawTree, drawHouse, drawMarketStalls, drawLandmark, drawBoatsAndDock, drawSignpost, roundRectPath } from "./terrainRender.js";
import { drawTraveller, drawVillager, drawLanternCart, drawSlime, drawPickup, drawBirdsAndPetals, drawSkyLanterns } from "./actorsRender.js";
import { planRoute, drawRouteRibbonInWorld, drawObjectiveBeacon, drawMinimap, drawFullMap } from "./minimapRoute.js";
import { ensureAudio, playPickup, playQuestComplete, playBell, playSwing, playThump, playCartBell, playDialogueBlip, updateAmbient } from "./audioSynth.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const view = { w: 1280, h: 720 };
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot") || "";

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / view.w, window.innerHeight / view.h);
  canvas.style.width = Math.floor(view.w * scale) + "px";
  canvas.style.height = Math.floor(view.h * scale) + "px";
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const houses = buildHouses();
const trees = buildTrees();
const scatter = buildScatter();

const state = {
  started: false,
  showMap: false,
  showHelp: false,
  showJournal: false,
  weather: "clear",
  weatherUntil: 0,
  questIndex: 0,
  questCount: 0,
  shards: 0,
  hearts: 5,
  stamina: 1,
  festival: false,
  windmillMended: false,
  timeOfDay: 0.38,
  banner: "",
  bannerUntil: 0,
  dialogue: null,
  toast: "",
  toastUntil: 0,
  districtName: "",
  player: { x: 1500, y: 1420, angle: -Math.PI / 2, facing: 1, moving: false, swing: 0, speed: 0 },
  cart: { x: 1600, y: 1500, angle: -0.5, wheelSpin: 0, speed: 0 },
  driving: false,
  pickups: buildPickups(),
  npcs: NPCS.map((n) => ({ ...n, phase: Math.random() * 9 })),
  slimes: [
    { x: 2420, y: 1180, hp: 3, phase: 1 }, { x: 2560, y: 1460, hp: 3, phase: 3 },
    { x: 980, y: 980, hp: 3, phase: 5 }, { x: 1860, y: 1840, hp: 3, phase: 2 },
    { x: 3080, y: 980, hp: 3, phase: 4 },
  ],
  particles: [],
  floaters: [],
  route: [],
  quest: QUESTS[0],
  keys: {},
  mouse: { x: 640, y: 360, down: false },
  cam: { x: 860, y: 1060 },
  tick: 0,
  hurtCooldown: 0,
};

function currentQuest() { return QUESTS[Math.min(state.questIndex, QUESTS.length - 1)]; }

function refreshQuestAndRoute() {
  state.quest = currentQuest();
  state.route = planRoute(state.player, state.quest);
}

function showBanner(text, seconds) {
  state.banner = text;
  state.bannerUntil = state.tick + (seconds || 3.4) * 1000;
}
function showToast(text) {
  state.toast = text;
  state.toastUntil = state.tick + 3600;
}
function sayDialogue(name, role, line) {
  state.dialogue = { name, role, line, until: state.tick + 6500 };
  if (!shotMode) playDialogueBlip();
}

// Floating feedback text: the world answers back where the player acts,
// so a pickup or a finished task reads at a glance, not only in the HUD.
function addFloater(x, y, text, color) {
  state.floaters.push({ x, y, text, color: color || "#ffe873", age: 0, life: 2.6 });
}

function burstParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      life: 0.9 + Math.random() * 0.7, age: 0, color, size: 3 + Math.random() * 5 });
  }
}

function completeQuest() {
  const done = currentQuest();
  playQuestComplete();
  burstParticles(state.player.x, state.player.y - 30, "#f6c453", 42);
  addFloater(state.player.x, state.player.y - 96, "✓ Task complete — " + done.title, "#ffe873");
  state.questIndex = Math.min(state.questIndex + 1, QUESTS.length - 1);
  state.questCount = 0;
  const next = currentQuest();
  showBanner("Task complete: " + done.title + "  ·  " + done.reward, 4.2);
  showToast("New task — " + next.title + ": " + next.objective);
  refreshQuestAndRoute();
  saveProgress();
}

function saveProgress() {
  try {
    localStorage.setItem("emberfall-vale-save", JSON.stringify({
      questIndex: state.questIndex, shards: state.shards, festival: state.festival,
      taken: state.pickups.filter((p) => p.taken).map((p) => p.id),
    }));
  } catch (err) { /* private mode: the vale simply forgets */ }
}
function loadProgress() {
  try {
    const raw = localStorage.getItem("emberfall-vale-save");
    if (!raw) return;
    const save = JSON.parse(raw);
    state.questIndex = Math.min(save.questIndex || 0, QUESTS.length - 1);
    state.shards = save.shards || 0;
    state.festival = !!save.festival;
    const taken = new Set(save.taken || []);
    for (const p of state.pickups) if (taken.has(p.id)) p.taken = true;
    if (state.questIndex >= 3) state.windmillMended = true;
  } catch (err) { /* a fresh vale */ }
}

// ---- Deterministic screenshot scenes: real gameplay states, posed by query. ----
function applyShotMode() {
  if (!shotMode) { loadProgress(); refreshQuestAndRoute(); return; }
  state.started = true;
  const poses = {
    cover: () => {
      state.questIndex = 1; state.questCount = 2; state.shards = 10; state.timeOfDay = 0.34;
      state.weather = "clear";
      // Hero and cart in the market square, enlarged so both read clearly.
      // The pose catches the second lantern core being gathered: feedback
      // text and sparks in the world, no banner or dialogue repeating the
      // tracker — the frame belongs to the vale and the act.
      state.player.x = 1515; state.player.y = 1395; state.player.angle = -0.7; state.player.facing = 1;
      state.cart.x = 1675; state.cart.y = 1425; state.cart.angle = -0.3;
      burstParticles(state.player.x + 26, state.player.y - 34, "#ffd873", 30);
      addFloater(state.player.x + 10, state.player.y - 118, "◆ Lantern Core gathered · 2 of 3", "#ffe873");
    },
    map: () => {
      state.questIndex = 2; state.shards = 11; state.timeOfDay = 0.42; state.showMap = true;
      state.player.x = 1500; state.player.y = 1320; state.player.angle = -0.6;
      state.cart.x = 1600; state.cart.y = 1400; state.cart.angle = -0.6;
      state.windmillMended = false;
    },
    drive: () => {
      state.questIndex = 2; state.shards = 15; state.timeOfDay = 0.55; state.driving = true;
      state.weather = "rain";
      state.cart.x = 2140; state.cart.y = 1310; state.cart.angle = -0.05; state.cart.speed = 260;
      state.player.x = 2140; state.player.y = 1310; state.player.angle = -0.05; state.player.facing = 1;
      for (const p of state.pickups) if (p.id === "shard-bridge") p.taken = true;
      showBanner("Stone Bridge — driving to Windmill Hill", 99);
      addFloater(state.cart.x, state.cart.y - 104, "+1 ◆ Ember Shard · 15/30", "#ffd873");
    },
    festival: () => {
      state.questIndex = 6; state.shards = 26; state.timeOfDay = 0.82; state.festival = true;
      state.weather = "fog";
      state.windmillMended = true;
      state.player.x = 2275; state.player.y = 2370; state.player.angle = -Math.PI / 2; state.player.facing = 1;
      state.cart.x = 1990; state.cart.y = 2430; state.cart.angle = 0.35;
      showBanner("Festival of Sky Lanterns!", 99);
      addFloater(state.player.x, state.player.y - 118, "✓ Task complete — Ring the Sunken Bell", "#ffe873");
    },
  };
  (poses[shotMode] || poses.cover)();
  refreshQuestAndRoute();
  updateCamera(1);
}

// ---- Input: keyboard and mouse, as the brief asks. ----
window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  state.keys[key] = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();
  ensureAudio();
  if (!state.started && (key === "enter" || key === " ")) startGame();
  if (key === "m") state.showMap = !state.showMap;
  if (key === "h") state.showHelp = !state.showHelp;
  if (key === "j") state.showJournal = !state.showJournal;
  if (key === "e") interact();
  if (key === "f" || key === " ") swingLantern();
  if (key === "r" && state.started) { state.player.x = 1500; state.player.y = 1420; showToast("Back at Ember Market. The roads remember you."); }
});
window.addEventListener("keyup", (e) => { state.keys[e.key.toLowerCase()] = false; });
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  state.mouse.x = (e.clientX - rect.left) / rect.width * view.w;
  state.mouse.y = (e.clientY - rect.top) / rect.height * view.h;
});
canvas.addEventListener("mousedown", () => {
  ensureAudio();
  if (!state.started) { startGame(); return; }
  state.mouse.down = true;
  swingLantern();
});
window.addEventListener("mouseup", () => { state.mouse.down = false; });

function startGame() {
  state.started = true;
  ensureAudio();
  showBanner("Emberfall Vale — relight the sky lanterns", 4);
  sayDialogue("Mara", "Lantern-Keeper", currentQuest().id === "meet-mara"
    ? "The sky lanterns went dark, Wren. Talk to me by the festival board — press E."
    : "Welcome back, Wren. Follow the golden route; the vale kept your place.");
}

function swingLantern() {
  if (!state.started || state.driving || state.player.swing > 0) return;
  state.player.swing = 1;
  playSwing();
  for (const slime of state.slimes) {
    if (slime.hp <= 0) continue;
    if (Math.hypot(slime.x - state.player.x, slime.y - state.player.y) < 108) {
      slime.hp -= 1;
      burstParticles(slime.x, slime.y - 12, "#b8e986", 16);
      playThump();
      if (slime.hp <= 0) {
        burstParticles(slime.x, slime.y - 12, "#f6c453", 30);
        showToast("Slime scattered into fireflies. The road is clear.");
        setTimeout(() => { slime.hp = 3; }, 45000);
      }
    }
  }
}

function nearestNpc(maxDist) {
  let best = null, bestD = maxDist;
  for (const npc of state.npcs) {
    const d = Math.hypot(npc.x - state.player.x, npc.y - state.player.y);
    if (d < bestD) { bestD = d; best = npc; }
  }
  return best;
}

function interact() {
  if (!state.started) return;
  ensureAudio();
  // Enter or leave the lantern-cart.
  const cartDist = Math.hypot(state.cart.x - state.player.x, state.cart.y - state.player.y);
  if (state.driving) {
    state.driving = false;
    state.player.x = state.cart.x + 54; state.player.y = state.cart.y + 30;
    showToast("Parked the lantern-cart. Press E beside it to drive again.");
    refreshQuestAndRoute();
    return;
  }
  if (cartDist < 104) {
    state.driving = true;
    playCartBell();
    showToast("Driving the lantern-cart — W A S D to steer, E to park. Roads are fastest.");
    return;
  }
  const quest = currentQuest();
  // Light a dock lantern.
  for (const p of state.pickups) {
    if (p.kind === "dockLantern" && !p.taken && Math.hypot(p.x - state.player.x, p.y - state.player.y) < 96) {
      p.taken = true;
      playPickup("core");
      burstParticles(p.x + 30, p.y - 30, "#ffd873", 26);
      if (quest.id === "harbor") {
        state.questCount += 1;
        showToast("Dock lantern lit (" + state.questCount + " of 4). The tide is listening.");
        if (state.questCount >= 4) completeQuest();
      } else showToast("A dock lantern blooms with light.");
      saveProgress();
      return;
    }
  }
  // Mend the windmill.
  if (quest.id === "windmill" && Math.hypot(2880 - state.player.x, 590 - state.player.y) < 190) {
    state.windmillMended = true;
    burstParticles(2880, 480, "#fff7e0", 40);
    sayDialogue("Old Fen", "Miller", "Listen to her turn! Star-wheat flour for the festival, and my thanks with it.");
    completeQuest();
    return;
  }
  // Ring the Sunken Bell.
  if (quest.id === "bell" && Math.hypot(2120 - state.player.x, 2140 - state.player.y) < 220) {
    state.festival = true;
    state.timeOfDay = 0.82;
    playBell();
    burstParticles(2120, 2050, "#ffd873", 90);
    completeQuest();
    showBanner("The Sunken Bell rings — Festival of Sky Lanterns!", 6);
    return;
  }
  // Talk to a villager.
  const npc = nearestNpc(112);
  if (npc) {
    sayDialogue(npc.name, npc.role, npc.line);
    if (quest.id === "meet-mara" && npc.name === "Mara") completeQuest();
    return;
  }
  showToast("Nothing here but grass and weather. Follow the golden route.");
}

function collectPickups() {
  const quest = currentQuest();
  for (const p of state.pickups) {
    if (p.taken || p.kind === "dockLantern") continue;
    if (Math.hypot(p.x - state.player.x, p.y - state.player.y) > 52) continue;
    p.taken = true;
    playPickup(p.kind);
    burstParticles(p.x, p.y - 10, p.kind === "petal" ? "#ef7aa0" : "#ffd873", 24);
    if (p.kind === "shard") {
      state.shards += 1;
      addFloater(p.x, p.y - 58, "+1 ◆ Ember Shard · " + state.shards + "/30", "#ffd873");
      showToast("Ember shard found (" + state.shards + " of 30). Pip is somewhere applauding.");
    } else if (p.kind === "core" && quest.id === "cores") {
      state.questCount += 1;
      addFloater(p.x, p.y - 58, "◆ Lantern Core gathered · " + state.questCount + " of 3", "#ffe873");
      showToast("Lantern core gathered (" + state.questCount + " of 3).");
      if (state.questCount >= 3) completeQuest();
    } else if (p.kind === "petal" && quest.id === "petals") {
      state.questCount += 1;
      addFloater(p.x, p.y - 58, "✿ Moonpetal gathered · " + state.questCount + " of 3", "#ffb3c8");
      showToast("Moonpetal gathered (" + state.questCount + " of 3).");
      if (state.questCount >= 3) completeQuest();
    } else {
      showToast(p.kind === "core" ? "A lantern core, warm as a held hand." : "A moonpetal, cool as lake light.");
    }
    saveProgress();
  }
}

function updatePlayer(dt) {
  const k = state.keys;
  let dx = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  let dy = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1;
  dx /= len; dy /= len;
  const wantsMove = dx !== 0 || dy !== 0;
  if (state.driving) {
    const accel = wantsMove ? 340 : 0;
    if (wantsMove) {
      const target = Math.atan2(dy, dx);
      let turn = target - state.cart.angle;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      state.cart.angle += turn * Math.min(1, dt * 3.4);
    }
    state.cart.speed += (accel - state.cart.speed) * Math.min(1, dt * (wantsMove ? 1.5 : 2.4));
    state.cart.x += Math.cos(state.cart.angle) * state.cart.speed * dt;
    state.cart.y += Math.sin(state.cart.angle) * state.cart.speed * dt;
    state.cart.wheelSpin += state.cart.speed * dt * 0.045;
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.player.angle = state.cart.angle;
    state.player.facing = Math.cos(state.cart.angle) >= 0 ? 1 : -1;
    state.player.moving = state.cart.speed > 24;
    if (state.cart.speed > 150 && Math.random() > 0.55) {
      state.particles.push({ x: state.cart.x - Math.cos(state.cart.angle) * 56, y: state.cart.y + 22,
        vx: -Math.cos(state.cart.angle) * 40, vy: -26, life: 0.8, age: 0, color: "rgba(217,189,138,0.8)", size: 6 });
    }
  } else {
    const sprint = (k.shift) && state.stamina > 0.04 && wantsMove;
    state.stamina = Math.max(0, Math.min(1, state.stamina + (sprint ? -dt * 0.34 : dt * 0.22)));
    const speed = sprint ? 356 : 238;
    state.player.x += dx * speed * dt;
    state.player.y += dy * speed * dt;
    state.player.moving = wantsMove;
    state.player.speed = wantsMove ? speed : 0;
    if (wantsMove) {
      state.player.angle = Math.atan2(dy, dx);
      if (dx !== 0) state.player.facing = dx > 0 ? 1 : -1;
    }
  }
  state.player.x = Math.max(50, Math.min(WORLD.width - 50, state.player.x));
  state.player.y = Math.max(50, Math.min(WORLD.height - 50, state.player.y));
  state.cart.x = Math.max(60, Math.min(WORLD.width - 60, state.cart.x));
  state.cart.y = Math.max(60, Math.min(WORLD.height - 60, state.cart.y));
  if (state.player.swing > 0) state.player.swing = Math.max(0, state.player.swing - dt * 3.2);
  // District banner when crossing into a new place.
  const district = districtAt(state.player.x, state.player.y);
  if (district.name !== state.districtName) {
    if (state.districtName && state.started && !shotMode) showBanner(district.name + " — " + district.blurb, 3);
    state.districtName = district.name;
  }
}

function updateVillagersAndSlimes(dt) {
  for (const npc of state.npcs) {
    const wander = Math.sin(state.tick * 0.00035 + npc.phase);
    npc.x = npc.home[0] + wander * 56;
    npc.y = npc.home[1] + Math.cos(state.tick * 0.00028 + npc.phase) * 30;
  }
  state.hurtCooldown = Math.max(0, state.hurtCooldown - dt);
  for (const slime of state.slimes) {
    if (slime.hp <= 0) continue;
    const d = Math.hypot(state.player.x - slime.x, state.player.y - slime.y);
    if (d < 340 && d > 46 && !state.driving) {
      slime.x += (state.player.x - slime.x) / d * 74 * dt;
      slime.y += (state.player.y - slime.y) / d * 74 * dt;
    }
    if (d < 52 && !state.driving && state.hurtCooldown <= 0) {
      state.hurtCooldown = 1.1;
      state.hearts = Math.max(1, state.hearts - 1);
      playThump();
      burstParticles(state.player.x, state.player.y - 24, "#ef7aa0", 18);
      showToast(state.hearts <= 1 ? "Wren is winded — lantern light keeps her standing. Swing with F or click." : "A slime bumps Wren. Swing your lantern with F or click.");
      if (state.hearts <= 1) setTimeout(() => { state.hearts = 5; }, 6000);
    }
  }
}

function updateParticles(dt) {
  if (shotMode) return; // posed scenes hold their feedback moment still
  for (const p of state.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const f of state.floaters) { f.age += dt; f.y -= 34 * dt; }
  state.floaters = state.floaters.filter((f) => f.age < f.life);
}

function updateCamera(snap) {
  const tx = state.player.x - view.w / 2, ty = state.player.y - view.h / 2 - 30;
  const ease = snap ? 1 : 0.085;
  state.cam.x += (tx - state.cam.x) * ease;
  state.cam.y += (ty - state.cam.y) * ease;
  state.cam.x = Math.max(-120, Math.min(WORLD.width - view.w + 120, state.cam.x));
  state.cam.y = Math.max(-120, Math.min(WORLD.height - view.h + 120, state.cam.y));
}

function isDusk() { return state.timeOfDay > 0.72 || state.timeOfDay < 0.18; }

function drawWorld() {
  const cam = state.cam;
  drawGround(ctx, cam, view, state.timeOfDay);
  drawRiverAndLake(ctx, cam, view, state.tick);
  drawRoads(ctx, cam);
  drawScatter(ctx, cam, view, scatter, state.tick);
  drawRouteRibbonInWorld(ctx, cam, state.route, state.tick);
  drawBoatsAndDock(ctx, cam, state.tick);
  drawMarketStalls(ctx, cam, state.tick);

  // Depth-sorted scenery and actors share one painter's order.
  const drawables = [];
  for (const house of houses) drawables.push({ y: house.y + 30, draw: () => drawHouse(ctx, house.x - cam.x, house.y - cam.y, house, isDusk()) });
  for (const tree of trees) {
    const sx = tree.x - cam.x, sy = tree.y - cam.y;
    if (sx < -90 || sy < -140 || sx > view.w + 90 || sy > view.h + 90) continue;
    drawables.push({ y: tree.y, draw: () => drawTree(ctx, sx, sy, tree, state.tick) });
  }
  for (const lm of LANDMARKS) {
    const sx = lm.x - cam.x, sy = lm.y - cam.y;
    if (sx < -260 || sy < -300 || sx > view.w + 260 || sy > view.h + 260) continue;
    drawables.push({ y: lm.y + 40, draw: () => drawLandmark(ctx, sx, sy, lm, state.tick, state) });
  }
  for (const p of state.pickups) {
    if (p.taken && p.kind !== "dockLantern") continue;
    const sx = p.x - cam.x, sy = p.y - cam.y;
    if (sx < -90 || sy < -130 || sx > view.w + 90 || sy > view.h + 90) continue;
    const nearPlayer = Math.hypot(p.x - state.player.x, p.y - state.player.y) < 300;
    drawables.push({ y: p.y, draw: () => drawPickup(ctx, sx, sy, p, state.tick, nearPlayer) });
  }
  const quest = currentQuest();
  const objectiveNpc = state.npcs.find((n) => quest.id === "meet-mara" && n.name === "Mara");
  for (const npc of state.npcs) {
    const sx = npc.x - cam.x, sy = npc.y - cam.y;
    if (sx < -160 || sy < -160 || sx > view.w + 160 || sy > view.h + 160) continue;
    const npcNear = Math.hypot(npc.x - state.player.x, npc.y - state.player.y) < 340;
    drawables.push({ y: npc.y, draw: () => drawVillager(ctx, sx, sy, npc, state.tick, npc === objectiveNpc, npcNear) });
  }
  for (const slime of state.slimes) {
    if (slime.hp <= 0) continue;
    const sx = slime.x - cam.x, sy = slime.y - cam.y;
    if (sx < -80 || sy < -80 || sx > view.w + 80 || sy > view.h + 80) continue;
    drawables.push({ y: slime.y, draw: () => drawSlime(ctx, sx, sy, slime, state.tick) });
  }
  // Hero and cart draw larger than villagers: they must read at thumbnail size.
  drawables.push({ y: state.cart.y + 18, draw: () => {
    ctx.save(); ctx.translate(state.cart.x - cam.x, state.cart.y - cam.y); ctx.scale(1.28, 1.28);
    drawLanternCart(ctx, 0, 0, state.cart, state.tick, state.driving); ctx.restore();
  } });
  if (!state.driving) {
    drawables.push({ y: state.player.y + 22, draw: () => {
      ctx.save(); ctx.translate(state.player.x - cam.x, state.player.y - cam.y); ctx.scale(1.38, 1.38);
      drawTraveller(ctx, 0, 0, state.player, state.tick); ctx.restore();
    } });
  } else {
    drawables.push({ y: state.cart.y + 30, draw: () => {
      const seat = { ...state.player, moving: false, swing: 0 };
      ctx.save(); ctx.translate(state.cart.x - cam.x + 34, state.cart.y - cam.y - 34); ctx.scale(1.3, 1.3);
      drawTraveller(ctx, 0, 0, seat, state.tick); ctx.restore();
    } });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // Signposts at the great junctions.
  const signs = [[1500, 1240, "Market"], [1960, 800, "Ridge"], [2320, 1230, "Bridge"], [2120, 2060, "Temple"], [700, 1960, "Dock"]];
  for (const [wx, wy, label] of signs) {
    const sx = wx - cam.x, sy = wy - cam.y;
    if (sx > -90 && sy > -90 && sx < view.w + 90 && sy < view.h + 90) drawSignpost(ctx, sx, sy, label);
  }

  // Objective beacon, unless an NPC marker already tells the story.
  if (!objectiveNpc) {
    const ox = quest.x - cam.x, oy = quest.y - cam.y;
    if (ox > -160 && oy > -200 && ox < view.w + 160 && oy < view.h + 160) {
      drawObjectiveBeacon(ctx, ox, oy, state.tick, quest.title);
    } else if (state.questIndex < QUESTS.length - 1) {
      drawOffscreenObjectiveArrow(quest);
    }
  }

  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x - cam.x, p.y - cam.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Floating feedback, drawn last in world space so it sits above the action.
  ctx.textAlign = "center"; ctx.font = "bold 21px Georgia, serif";
  for (const f of state.floaters) {
    const a = Math.max(0, Math.min(1, (f.life - f.age) / 0.7));
    const fx = f.x - cam.x, fy = f.y - cam.y;
    ctx.globalAlpha = a;
    const w = ctx.measureText(f.text).width + 30;
    ctx.fillStyle = "rgba(40,30,14,0.82)";
    roundRectPath(ctx, fx - w / 2, fy - 25, w, 36, 16); ctx.fill();
    ctx.strokeStyle = "rgba(246,196,83,0.85)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, fx, fy);
  }
  ctx.globalAlpha = 1;

  drawDaylightAndWeather();
}

function drawOffscreenObjectiveArrow(quest) {
  const dx = quest.x - state.player.x, dy = quest.y - state.player.y;
  const ang = Math.atan2(dy, dx);
  const x = view.w / 2 + Math.cos(ang) * (view.w / 2 - 120);
  const y = view.h / 2 + Math.sin(ang) * (view.h / 2 - 110);
  const dist = Math.round(Math.hypot(dx, dy) / 10);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = "#f6c453"; ctx.strokeStyle = "#8a5f1f"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-16, -17); ctx.lineTo(-7, 0); ctx.lineTo(-16, 17);
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center";
  const label = quest.title + " · " + dist + "m";
  const w = ctx.measureText(label).width + 22;
  const labelX = Math.max(w / 2 + 12, Math.min(view.w - w / 2 - 12, x));
  ctx.fillStyle = "rgba(28,38,32,0.85)";
  roundRectPath(ctx, labelX - w / 2, y + 26, w, 27, 13); ctx.fill();
  ctx.fillStyle = "#ffe9a3"; ctx.fillText(label, labelX, y + 45);
}

function drawDaylightAndWeather() {
  const t = state.timeOfDay;
  let tint = null;
  if (t > 0.68 && t <= 0.86) tint = "rgba(232,120,64," + ((t - 0.68) / 0.18 * 0.2) + ")";
  else if (t > 0.86 || t < 0.14) tint = "rgba(24,32,72,0.34)";
  else if (t < 0.26) tint = "rgba(255,190,120,0.13)";
  if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, view.w, view.h); }
  // Sun or moon disc with a soft halo, travelling the top of the frame.
  const sunX = 120 + t * (view.w - 240), sunY = 92 - Math.sin(t * Math.PI) * 34;
  const night = t > 0.86 || t < 0.14;
  const g = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 110);
  g.addColorStop(0, night ? "rgba(220,230,255,0.8)" : "rgba(255,224,138,0.95)");
  g.addColorStop(1, "rgba(255,224,138,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sunX, sunY, 110, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = night ? "#e8eefc" : "#ffd873";
  ctx.beginPath(); ctx.arc(sunX, sunY, night ? 24 : 31, 0, Math.PI * 2); ctx.fill();
  if (night || state.festival) {
    for (let i = 0; i < 70; i++) {
      const x = (i * 197) % view.w, y = (i * 89) % 300;
      ctx.fillStyle = "rgba(255,255,255," + (0.35 + (i % 5) * 0.13) + ")";
      ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2.4 : 1.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.festival) drawSkyLanterns(ctx, view, state.tick);
  drawBirdsAndPetals(ctx, view, state.tick, state.festival);
  drawWeather();
  // Speed streaks while the cart flies down the road.
  if (state.driving && state.cart.speed > 170) {
    ctx.strokeStyle = "rgba(255,247,224,0.5)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    const back = state.cart.angle + Math.PI;
    for (let i = 0; i < 16; i++) {
      const lane = (i - 8) * 34 + Math.sin(i * 7.3) * 12;
      const travel = (state.tick * 0.9 + i * 173) % 520;
      const cx = view.w / 2 + Math.cos(back) * (travel - 60) + Math.cos(back + Math.PI / 2) * lane;
      const cy = view.h / 2 + Math.sin(back) * (travel - 60) * 0.62 + Math.sin(back + Math.PI / 2) * lane * 0.62;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(back) * 64, cy + Math.sin(back) * 40); ctx.stroke();
    }
  }
  // Gentle vignette keeps the eye on the traveller.
  const v = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(12,22,18,0.3)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, view.w, view.h);
}

function drawWeather() {
  if (state.weather === "rain") {
    ctx.fillStyle = "rgba(70,96,120,0.10)"; ctx.fillRect(0, 0, view.w, view.h);
    ctx.strokeStyle = "rgba(200,228,245,0.5)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let i = 0; i < 150; i++) {
      const x = (i * 137 + state.tick * 0.24) % (view.w + 80) - 40;
      const y = (i * 89 + state.tick * 0.85) % (view.h + 60) - 30;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(220,240,250,0.4)"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 26; i++) {
      const x = (i * 211 + 60) % view.w, y = (i * 131 + 90) % view.h;
      const r = 4 + (state.tick * 0.02 + i * 3) % 13;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (state.weather === "fog") {
    for (let i = 0; i < 9; i++) {
      const y = 70 + i * 78 + Math.sin(state.tick * 0.0004 + i * 1.8) * 16;
      const drift = Math.sin(state.tick * 0.00022 + i * 2.4) * 130;
      const g = ctx.createRadialGradient(view.w / 2 + drift, y, 30, view.w / 2 + drift, y, 560);
      g.addColorStop(0, "rgba(238,242,240,0.19)"); g.addColorStop(1, "rgba(238,242,240,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(view.w / 2 + drift, y, 620, 74, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function cycleWeather() {
  if (shotMode) return;
  if (state.tick < state.weatherUntil) return;
  const roll = Math.random();
  state.weather = roll < 0.55 ? "clear" : roll < 0.8 ? "rain" : "fog";
  state.weatherUntil = state.tick + 55000 + Math.random() * 50000;
  if (state.started) showToast(state.weather === "rain" ? "Rain over the vale — lanterns burn brighter." :
    state.weather === "fog" ? "Fog rolls in from Crystal Lake." : "The sky clears over Emberfall Vale.");
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(" ");
  let line = "", lines = 0;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++; line = word;
      if (lines >= maxLines) return lines;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y + lines * lineHeight);
  return lines + 1;
}

function drawHud() {
  const quest = currentQuest();
  // Quest tracker, top-left: compact, so the world owns the frame.
  ctx.fillStyle = "rgba(24,36,30,0.78)";
  roundRectPath(ctx, 16, 16, 330, 104, 16); ctx.fill();
  ctx.strokeStyle = "rgba(246,196,83,0.7)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#f6c453"; ctx.font = "bold 12px Georgia, serif";
  ctx.fillText("◆ TASK " + (state.questIndex + 1) + "/" + QUESTS.length, 30, 38);
  ctx.fillStyle = "#fff7e0"; ctx.font = "bold 21px Georgia, serif";
  ctx.fillText(quest.title, 30, 63);
  ctx.font = "14px Georgia, serif"; ctx.fillStyle = "#ffe9a3";
  const progress = quest.need ? "  (" + state.questCount + " of " + quest.need + ")" : "";
  wrapText(quest.objective + progress, 30, 84, 304, 18, 1);
  const dist = Math.round(Math.hypot(quest.x - state.player.x, quest.y - state.player.y) / 10);
  ctx.font = "bold 13px Georgia, serif"; ctx.fillStyle = "#bfe9ec";
  ctx.fillText("Golden route · " + dist + "m" + (state.driving ? " · driving" : " · on foot"), 30, 108);

  // Hearts, stamina and shards in one slim strip under the tracker.
  ctx.fillStyle = "rgba(24,36,30,0.7)";
  roundRectPath(ctx, 16, 126, 330, 34, 13); ctx.fill();
  ctx.strokeStyle = "rgba(246,196,83,0.45)"; ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 26, y = 143;
    ctx.fillStyle = i < state.hearts ? "#ef5a7a" : "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.bezierCurveTo(x - 15, y - 4, x - 8, y - 15, x, y - 6);
    ctx.bezierCurveTo(x + 8, y - 15, x + 15, y - 4, x, y + 10);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  roundRectPath(ctx, 182, 138, 70, 10, 5); ctx.fill();
  ctx.fillStyle = "#7cc47a";
  roundRectPath(ctx, 182, 138, 70 * state.stamina, 10, 5); ctx.fill();
  ctx.fillStyle = "#ffe873"; ctx.font = "bold 14px Georgia, serif";
  ctx.fillText("◆ " + state.shards + "/30", 262, 149);

  drawMinimap(ctx, view, state);

  // Location only, bottom-left; controls live on the help screen (H), so the
  // world — not a manual — fills the frame during play.
  ctx.font = "bold 16px Georgia, serif";
  const locW = ctx.measureText("📍 " + state.districtName).width + 34;
  ctx.fillStyle = "rgba(24,36,30,0.72)";
  roundRectPath(ctx, 18, view.h - 50, locW, 34, 13); ctx.fill();
  ctx.strokeStyle = "rgba(246,196,83,0.4)"; ctx.stroke();
  ctx.fillStyle = "#ffe9a3"; ctx.textAlign = "left";
  ctx.fillText("📍 " + state.districtName, 34, view.h - 28);
  ctx.fillStyle = "rgba(255,247,224,0.75)"; ctx.font = "13px Georgia, serif"; ctx.textAlign = "right";
  ctx.fillText("WASD · E · M map · H help", view.w - 26, view.h - 28);

  if (state.banner && state.tick < state.bannerUntil) {
    ctx.font = "bold 19px Georgia, serif"; ctx.textAlign = "center";
    const w = Math.min(460, ctx.measureText(state.banner).width + 44);
    ctx.fillStyle = "rgba(24,36,30,0.82)";
    roundRectPath(ctx, view.w / 2 - w / 2, 16, w, 40, 16); ctx.fill();
    ctx.strokeStyle = "rgba(246,196,83,0.8)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffe9a3";
    ctx.fillText(state.banner, view.w / 2, 42, w - 32);
  }
  if (state.toast && state.tick < state.toastUntil) {
    ctx.font = "bold 18px Georgia, serif"; ctx.textAlign = "center";
    const w = Math.min(view.w - 220, ctx.measureText(state.toast).width + 48);
    ctx.fillStyle = "rgba(58,42,24,0.9)";
    roundRectPath(ctx, view.w / 2 - w / 2, view.h - 198, w, 40, 15); ctx.fill();
    ctx.fillStyle = "#fff7e0"; ctx.fillText(state.toast, view.w / 2, view.h - 172, w - 32);
  }
  if (state.dialogue && state.tick < state.dialogue.until) {
    const boxY = view.h - 150, boxX = 340, boxW = view.w - 680;
    ctx.fillStyle = "rgba(28,38,32,0.88)";
    roundRectPath(ctx, boxX, boxY, boxW, 78, 16); ctx.fill();
    ctx.strokeStyle = "#f6c453"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#f6c453"; ctx.beginPath(); ctx.arc(boxX + 42, boxY + 38, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5a4028"; ctx.font = "bold 23px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(state.dialogue.name[0], boxX + 42, boxY + 46);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffe9a3"; ctx.font = "bold 18px Georgia, serif";
    ctx.fillText(state.dialogue.name + " · " + state.dialogue.role, boxX + 80, boxY + 29);
    ctx.fillStyle = "#fff7e0"; ctx.font = "16px Georgia, serif";
    wrapText(state.dialogue.line, boxX + 80, boxY + 52, boxW - 104, 20, 2);
  }
  // Context prompt near whatever E would do.
  if (state.started && !state.showMap) {
    let prompt = "";
    if (state.driving) prompt = "E — park the lantern-cart";
    else if (Math.hypot(state.cart.x - state.player.x, state.cart.y - state.player.y) < 104) prompt = "E — drive the lantern-cart";
    else if (nearestNpc(112)) prompt = "E — talk to " + nearestNpc(112).name;
    if (prompt && !shotMode) {
      ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
      const w = ctx.measureText(prompt).width + 40;
      ctx.fillStyle = "rgba(24,36,30,0.88)";
      roundRectPath(ctx, view.w / 2 - w / 2, view.h - 166, w, 38, 14); ctx.fill();
      ctx.fillStyle = "#ffe9a3"; ctx.fillText(prompt, view.w / 2, view.h - 141);
    }
  }
}

function drawTitleScreen() {
  drawWorld();
  ctx.fillStyle = "rgba(14,24,20,0.55)";
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f6c453"; ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("A N   O P E N   W O R L D   I N   O N E   V A L E", view.w / 2, 128);
  ctx.fillStyle = "#fff7e0"; ctx.font = "bold 86px Georgia, serif";
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  ctx.fillText("Emberfall Vale", view.w / 2, 216);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = "#ffe9a3"; ctx.font = "italic 30px Georgia, serif";
  ctx.fillText("Relight the Sky Lanterns", view.w / 2, 262);
  ctx.fillStyle = "rgba(24,36,30,0.88)";
  roundRectPath(ctx, view.w / 2 - 430, 302, 860, 196, 24); ctx.fill();
  ctx.strokeStyle = "#f6c453"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#fff7e0"; ctx.font = "20px Georgia, serif";
  const lines = [
    "Cross a living vale on foot or by lantern-cart: nine districts, one golden route,",
    "six linked tasks, villagers who remember you, and a bell that lights the sky.",
    "",
    "WASD walk & drive · Shift sprint · E talk, drive and light · F swing lantern · M map",
  ];
  lines.forEach((line, i) => ctx.fillText(line, view.w / 2, 348 + i * 34));
  const pulse = 1 + Math.sin(state.tick * 0.004) * 0.03;
  ctx.save(); ctx.translate(view.w / 2, 574); ctx.scale(pulse, pulse);
  ctx.fillStyle = "#c94f4f";
  roundRectPath(ctx, -190, -34, 380, 68, 34); ctx.fill();
  ctx.strokeStyle = "#ffe9a3"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#fff7e0"; ctx.font = "bold 27px Georgia, serif";
  ctx.fillText("▶  Begin the Journey", 0, 10);
  ctx.restore();
  ctx.fillStyle = "rgba(255,247,224,0.85)"; ctx.font = "16px Georgia, serif";
  ctx.fillText("Click or press Enter · sound on for lantern chimes · progress saves in your browser", view.w / 2, 648);
}

function drawHelp() {
  ctx.fillStyle = "rgba(14,24,20,0.82)";
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = "rgba(243,226,194,0.97)";
  roundRectPath(ctx, 290, 92, 700, 536, 26); ctx.fill();
  ctx.strokeStyle = "#8a6742"; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = "center"; ctx.fillStyle = "#4a3826";
  ctx.font = "bold 38px Georgia, serif";
  ctx.fillText("Traveller's Handbook", view.w / 2, 152);
  ctx.textAlign = "left"; ctx.font = "21px Georgia, serif";
  const rows = [
    ["W A S D / Arrows", "Walk, or steer the lantern-cart"],
    ["Shift", "Sprint (watch the green stamina bar)"],
    ["E", "Talk · drive or park · light dock lanterns · mend · ring"],
    ["F or Mouse click", "Swing your lantern at slimes"],
    ["M", "Full map of Emberfall Vale with the golden route"],
    ["R", "Return to Ember Market if you lose the road"],
    ["H", "This handbook"],
  ];
  rows.forEach(([key, what], i) => {
    const y = 212 + i * 46;
    ctx.font = "bold 21px Georgia, serif"; ctx.fillStyle = "#8a4a2a";
    ctx.fillText(key, 350, y);
    ctx.font = "21px Georgia, serif"; ctx.fillStyle = "#4a3826";
    ctx.fillText(what, 590, y);
  });
  ctx.textAlign = "center"; ctx.font = "italic 19px Georgia, serif"; ctx.fillStyle = "#6a5138";
  ctx.fillText("Follow the golden route, help each district, then ring the Sunken Bell.", view.w / 2, 580);
}

function drawJournal() {
  ctx.fillStyle = "rgba(14,24,20,0.8)";
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = "rgba(243,226,194,0.97)";
  roundRectPath(ctx, 320, 64, 640, 592, 24); ctx.fill();
  ctx.strokeStyle = "#8a6742"; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = "center"; ctx.fillStyle = "#4a3826";
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("Quest Journal", view.w / 2, 118);
  ctx.font = "italic 17px Georgia, serif"; ctx.fillStyle = "#6a5138";
  ctx.fillText("Nine districts · ◆ " + state.shards + "/30 ember shards · weather: " + state.weather, view.w / 2, 146);
  ctx.textAlign = "left";
  QUESTS.forEach((quest, i) => {
    const y = 196 + i * 62;
    const done = i < state.questIndex, current = i === state.questIndex;
    ctx.fillStyle = current ? "rgba(246,196,83,0.4)" : "rgba(255,255,255,0.35)";
    roundRectPath(ctx, 356, y - 30, 568, 52, 12); ctx.fill();
    ctx.font = "bold 21px Georgia, serif";
    ctx.fillStyle = done ? "#4f7942" : current ? "#8a4a2a" : "#8d8574";
    ctx.fillText(done ? "✓" : current ? "◆" : "○", 376, y + 3);
    ctx.fillStyle = done || current ? "#4a3826" : "#8d8574";
    ctx.fillText(quest.title, 408, y - 2);
    ctx.font = "15px Georgia, serif"; ctx.fillStyle = "#6a5138";
    ctx.fillText(quest.objective + "  ·  " + quest.reward, 408, y + 18);
  });
  ctx.textAlign = "center"; ctx.font = "italic 17px Georgia, serif"; ctx.fillStyle = "#6a5138";
  ctx.fillText("Press J to close · the golden route always knows the way", view.w / 2, 632);
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  state.tick = now;
  if (state.started && !state.showMap && !state.showHelp && !state.showJournal) {
    updatePlayer(dt);
    updateVillagersAndSlimes(dt);
    collectPickups();
    cycleWeather();
    if (!shotMode) state.timeOfDay = (state.timeOfDay + dt / 420) % 1;
    refreshQuestAndRoute();
    updateAmbient(dt, state.timeOfDay, state.festival);
  }
  updateParticles(dt);
  updateCamera(false);
  if (!state.started) drawTitleScreen();
  else {
    drawWorld();
    if (state.showMap) drawFullMap(ctx, view, state);
    else if (state.showHelp) drawHelp();
    else if (state.showJournal) drawJournal();
    else drawHud();
  }
  requestAnimationFrame(frame);
}

applyShotMode();
if (!shotMode) refreshQuestAndRoute();
updateCamera(true);
requestAnimationFrame(frame);

// Exposed for play-testing in a desktop browser console.
window.emberfallVale = { state, interact, swingLantern, startGame, DISTRICTS, QUESTS };
