// Emberfall Vale — minimap, full vale map and the golden route ribbon.
import { WORLD, DISTRICTS, LANDMARKS, ROADS, RIVER } from "./worldData.js";
import { roundRectPath } from "./terrainRender.js";

// Thread a route along the road network: player -> nearest road -> district
// junctions in road order -> objective. Simple, readable, and it matches the
// roads the player actually drives.
export function planRoute(player, objective) {
  const junctions = [
    [640, 2080], [1500, 1320], [680, 620], [1960, 720], [2880, 590],
    [2320, 1320], [2980, 1520], [2120, 2180],
  ];
  const nearestJunction = (p) => junctions.reduce((best, j) =>
    Math.hypot(j[0] - p.x, j[1] - p.y) < Math.hypot(best[0] - p.x, best[1] - p.y) ? j : best, junctions[0]);
  const start = nearestJunction(player), end = nearestJunction(objective);
  const hub = [1500, 1320];
  const points = [[player.x, player.y], start];
  if (start !== end) {
    if (start !== hub && end !== hub) points.push(hub);
    points.push(end);
  }
  points.push([objective.x, objective.y]);
  // Drop near-duplicates so the ribbon does not kink.
  return points.filter((p, i) => i === 0 || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 90);
}

export function drawRouteRibbonInWorld(ctx, cam, route, tick) {
  if (route.length < 2) return;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const [width, style] of [[13, "rgba(138,95,31,0.55)"], [8, "rgba(246,196,83,0.92)"]]) {
    ctx.strokeStyle = style; ctx.lineWidth = width;
    ctx.setLineDash([4, 30]); ctx.lineDashOffset = -tick * 0.045;
    ctx.beginPath();
    route.forEach(([wx, wy], i) => {
      const x = wx - cam.x, y = wy - cam.y;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Chevron markers march toward the objective.
  for (let i = 0; i < route.length - 1; i++) {
    const [ax, ay] = route[i], [bx, by] = route[i + 1];
    const len = Math.hypot(bx - ax, by - ay), steps = Math.floor(len / 150);
    for (let s = 1; s <= steps; s++) {
      const t = s / (steps + 1);
      const x = ax + (bx - ax) * t - cam.x, y = ay + (by - ay) * t - cam.y;
      const ang = Math.atan2(by - ay, bx - ax);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = "#fff3cf"; ctx.strokeStyle = "#8a5f1f"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -11); ctx.lineTo(-3, 0); ctx.lineTo(-8, 11);
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
}

export function drawObjectiveBeacon(ctx, x, y, tick, label) {
  const pulse = 1 + Math.sin(tick * 0.005) * 0.16;
  const g = ctx.createRadialGradient(x, y, 4, x, y, 96 * pulse);
  g.addColorStop(0, "rgba(255,216,115,0.85)"); g.addColorStop(1, "rgba(255,216,115,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 96 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#f6c453"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y + 16, 44 * pulse, 15 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  const bounce = Math.abs(Math.sin(tick * 0.005)) * 12;
  ctx.fillStyle = "#f6c453"; ctx.strokeStyle = "#8a5f1f"; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 66 - bounce); ctx.lineTo(x + 19, y - 102 - bounce); ctx.lineTo(x - 19, y - 102 - bounce);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#5a4028"; ctx.font = "bold 26px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("!", x, y - 76 - bounce);
  if (label) {
    ctx.font = "bold 16px Georgia, serif";
    const w = ctx.measureText(label).width + 22;
    ctx.fillStyle = "rgba(28,38,32,0.85)";
    roundRectPath(ctx, x - w / 2, y - 142 - bounce, w, 27, 13); ctx.fill();
    ctx.fillStyle = "#ffe9a3"; ctx.fillText(label, x, y - 123 - bounce);
  }
}

function mapTransform(box) {
  return {
    x: (wx) => box.x + (wx / WORLD.width) * box.w,
    y: (wy) => box.y + (wy / WORLD.height) * box.h,
    sx: box.w / WORLD.width, sy: box.h / WORLD.height,
  };
}

export function drawValeMap(ctx, box, state, opts) {
  const m = mapTransform(box);
  // Parchment.
  const g = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.h);
  g.addColorStop(0, "#f3e2c2"); g.addColorStop(1, "#e2cda3");
  ctx.fillStyle = g; roundRectPath(ctx, box.x, box.y, box.w, box.h, 18); ctx.fill();
  ctx.save();
  roundRectPath(ctx, box.x, box.y, box.w, box.h, 18); ctx.clip();
  const landGrad = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
  landGrad.addColorStop(0, "#b5d69a"); landGrad.addColorStop(0.5, "#93c47c"); landGrad.addColorStop(1, "#7cab66");
  ctx.fillStyle = landGrad; ctx.fillRect(box.x, box.y, box.w, box.h);
  // Meadow texture: surveyed patches, pine groves and flower fields.
  for (let i = 0; i < 130; i++) {
    const wx = (i * 613 + 180) % WORLD.width, wy = (i * 389 + 140) % WORLD.height;
    ctx.fillStyle = i % 3 === 0 ? "rgba(246,196,83,0.20)" : i % 3 === 1 ? "rgba(255,255,255,0.10)" : "rgba(38,96,52,0.18)";
    ctx.beginPath(); ctx.ellipse(m.x(wx), m.y(wy), box.w * 0.045, box.h * 0.05, i * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.color + "66";
    ctx.beginPath(); ctx.ellipse(m.x(d.x), m.y(d.y), d.radius * m.sx, d.radius * m.sy, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = d.color + "aa"; ctx.lineWidth = Math.max(1.4, box.w * 0.003);
    ctx.beginPath(); ctx.ellipse(m.x(d.x), m.y(d.y), d.radius * m.sx, d.radius * m.sy, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Pine groves as little tree glyphs, denser in the north-west woods.
  const groves = [[680, 620, 460], [1100, 500, 380], [400, 1300, 380], [3200, 900, 340], [1200, 2000, 420]];
  ctx.fillStyle = "rgba(47,107,69,0.85)";
  for (const [gx, gy, gr] of groves) {
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399, d = gr * Math.sqrt((i % 13) / 13);
      const tx = m.x(gx + Math.cos(a) * d), ty = m.y(gy + Math.sin(a) * d * 0.78);
      const s = Math.max(4, box.w * 0.009);
      ctx.beginPath(); ctx.moveTo(tx - s * 0.6, ty + s * 0.5); ctx.lineTo(tx, ty - s); ctx.lineTo(tx + s * 0.6, ty + s * 0.5); ctx.closePath(); ctx.fill();
    }
  }
  // Snow-capped peaks along the vale rim.
  const peaks = [[180, 180], [520, 120], [1250, 150], [2350, 170], [3300, 240], [3450, 2100], [240, 2420]];
  for (const [wx, wy] of peaks) {
    const px = m.x(wx), py = m.y(wy), s = Math.max(11, box.w * 0.028);
    ctx.fillStyle = "#6d8578";
    ctx.beginPath(); ctx.moveTo(px - s, py + s * 0.6); ctx.lineTo(px, py - s * 0.8); ctx.lineTo(px + s, py + s * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f4f7f2";
    ctx.beginPath(); ctx.moveTo(px - s * 0.3, py - s * 0.38); ctx.lineTo(px, py - s * 0.8); ctx.lineTo(px + s * 0.3, py - s * 0.36); ctx.closePath(); ctx.fill();
  }
  // River and lake.
  ctx.strokeStyle = "#67b3c4"; ctx.lineWidth = Math.max(3, box.w * 0.012); ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  RIVER.forEach(([wx, wy], i) => { if (i === 0) ctx.moveTo(m.x(wx), m.y(wy)); else ctx.lineTo(m.x(wx), m.y(wy)); });
  ctx.stroke();
  ctx.fillStyle = "#8fd0d8";
  ctx.beginPath(); ctx.ellipse(m.x(3050), m.y(1560), 430 * m.sx, 300 * m.sy, -0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(m.x(430), m.y(2260), 560 * m.sx, 360 * m.sy, 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = Math.max(1.4, box.w * 0.003);
  for (const [lx, ly, lr] of [[3050, 1560, 300], [430, 2260, 380]]) {
    for (let i = 0; i < 4; i++) {
      const wy = m.y(ly - lr * 0.45 + i * lr * 0.3);
      ctx.beginPath(); ctx.moveTo(m.x(lx - lr * 0.75), wy);
      ctx.quadraticCurveTo(m.x(lx - lr * 0.3), wy - box.h * 0.018, m.x(lx), wy);
      ctx.quadraticCurveTo(m.x(lx + lr * 0.35), wy + box.h * 0.018, m.x(lx + lr * 0.75), wy); ctx.stroke();
    }
  }
  // Roads.
  for (const road of ROADS) {
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = Math.max(2.4, box.w * 0.008);
    ctx.beginPath();
    road.forEach(([wx, wy], i) => { if (i === 0) ctx.moveTo(m.x(wx), m.y(wy)); else ctx.lineTo(m.x(wx), m.y(wy)); });
    ctx.stroke();
  }
  // Golden route.
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = "#e8a13c"; ctx.lineWidth = Math.max(3, box.w * 0.01);
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    state.route.forEach(([wx, wy], i) => { if (i === 0) ctx.moveTo(m.x(wx), m.y(wy)); else ctx.lineTo(m.x(wx), m.y(wy)); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  // Landmark icons: tiny houses, towers and domes instead of plain pins.
  for (const lm of LANDMARKS) {
    const lx = m.x(lm.x), ly = m.y(lm.y), s = Math.max(6, box.w * 0.013);
    ctx.fillStyle = "#fff7e0"; ctx.strokeStyle = "#5a4028"; ctx.lineWidth = Math.max(1.2, box.w * 0.002);
    ctx.beginPath(); ctx.arc(lx, ly, s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#b5533c";
    ctx.beginPath(); ctx.moveTo(lx - s * 0.62, ly + s * 0.1); ctx.lineTo(lx, ly - s * 0.68); ctx.lineTo(lx + s * 0.62, ly + s * 0.1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6b4a2f"; ctx.fillRect(lx - s * 0.3, ly + s * 0.1, s * 0.6, s * 0.52);
  }
  if (opts.labels) {
    // Hand-placed label offsets keep names clear of stars, arrows and roads.
    const offsets = {
      market: [0, -0.085], pinewood: [-0.015, 0.06], windmill: [-0.02, -0.095],
      lake: [0, 0.045], harbor: [0.03, -0.03], temple: [0, 0.05],
      belltower: [0.01, -0.055], observatory: [0, -0.08], cove: [-0.035, -0.085],
    };
    ctx.textAlign = "center";
    for (const d of DISTRICTS) {
      const [ox, oy] = offsets[d.id] || [0, 0];
      const lx = m.x(d.x) + ox * box.w, ly = m.y(d.y) + oy * box.h;
      ctx.font = "bold " + Math.round(box.w * 0.022) + "px Georgia, serif";
      const label = d.name.toUpperCase();
      const w = ctx.measureText(label).width + 16;
      ctx.fillStyle = "rgba(255,247,224,0.92)";
      roundRectPath(ctx, lx - w / 2, ly - box.h * 0.04, w, box.h * 0.05, 9); ctx.fill();
      ctx.strokeStyle = "rgba(138,103,66,0.6)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = "#4a3826"; ctx.fillText(label, lx, ly - box.h * 0.006);
    }
  }
  // Objective star.
  const q = state.quest;
  if (q) {
    const ox = m.x(q.x), oy = m.y(q.y) + box.h * 0.045, r = Math.max(9, box.w * 0.024);
    ctx.fillStyle = "#f6c453"; ctx.strokeStyle = "#8a5f1f"; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      const px = ox + Math.cos(a) * rad, py = oy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Player arrow.
  const px = m.x(state.player.x), py = m.y(state.player.y);
  ctx.save(); ctx.translate(px, py); ctx.rotate(state.player.angle || 0);
  ctx.fillStyle = "#c94f4f"; ctx.strokeStyle = "#fff7e0"; ctx.lineWidth = 2.4;
  const r = Math.max(13, box.w * 0.03);
  ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(-r * 0.75, -r * 0.62); ctx.lineTo(-r * 0.35, 0); ctx.lineTo(-r * 0.75, r * 0.62);
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "#fff7e0"; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#8a6742"; ctx.lineWidth = 3;
  roundRectPath(ctx, box.x, box.y, box.w, box.h, 18); ctx.stroke();
}

export function drawMinimap(ctx, view, state) {
  const box = { x: view.w - 292, y: 18, w: 274, h: 198 };
  ctx.fillStyle = "rgba(24,36,30,0.72)";
  roundRectPath(ctx, box.x - 8, box.y - 8, box.w + 16, box.h + 42, 20); ctx.fill();
  ctx.strokeStyle = "rgba(246,196,83,0.65)"; ctx.lineWidth = 2; ctx.stroke();
  drawValeMap(ctx, box, state, { labels: false });
  ctx.fillStyle = "#ffe9a3"; ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("VALE MAP", box.x + 2, box.y + box.h + 24);
  ctx.fillStyle = "#fff7e0"; ctx.font = "14px Georgia, serif"; ctx.textAlign = "right";
  ctx.fillText("M — full map", box.x + box.w - 2, box.y + box.h + 24);
  // Compass rose.
  const cx = box.x + 30, cy = box.y + 30;
  ctx.fillStyle = "rgba(255,247,224,0.92)";
  ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c94f4f";
  ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 6, cy); ctx.lineTo(cx - 6, cy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4a3826"; ctx.font = "bold 13px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("N", cx, cy + 15);
}

export function drawFullMap(ctx, view, state) {
  ctx.fillStyle = "rgba(16,26,22,0.78)";
  ctx.fillRect(0, 0, view.w, view.h);
  const box = { x: 90, y: 78, w: view.w - 180, h: view.h - 168 };
  ctx.fillStyle = "rgba(243,226,194,0.16)";
  roundRectPath(ctx, box.x - 18, box.y - 18, box.w + 36, box.h + 36, 26); ctx.fill();
  drawValeMap(ctx, box, state, { labels: true });
  ctx.fillStyle = "#ffe9a3"; ctx.font = "bold 34px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("Map of Emberfall Vale", view.w / 2, 52);
  ctx.font = "18px Georgia, serif"; ctx.fillStyle = "#fff7e0";
  const q = state.quest;
  ctx.fillText(q ? "Golden route to: " + q.objective + "   ·   ★ objective   ·   red arrow is Wren   ·   M to close" : "M to close",
    view.w / 2, view.h - 34);
}
