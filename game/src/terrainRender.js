// Emberfall Vale — terrain, roads, river, buildings and landmarks rendering.
import { WORLD, DISTRICTS, ROADS, RIVER } from "./worldData.js";

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawGround(ctx, cam, view, timeOfDay) {
  const grad = ctx.createLinearGradient(0, 0, 0, view.h);
  const dusk = timeOfDay > 0.72 || timeOfDay < 0.18;
  grad.addColorStop(0, dusk ? "#5d7a52" : "#86b06a");
  grad.addColorStop(0.55, dusk ? "#4c6b4a" : "#74a55e");
  grad.addColorStop(1, dusk ? "#3d5c42" : "#63914f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, view.w, view.h);

  // Rolling meadow patches, fixed in world space so the map feels surveyed.
  for (let i = 0; i < 46; i++) {
    const wx = (i * 613) % WORLD.width, wy = (i * 389 + 220) % WORLD.height;
    const sx = wx - cam.x, sy = wy - cam.y;
    if (sx < -420 || sy < -320 || sx > view.w + 420 || sy > view.h + 320) continue;
    ctx.fillStyle = i % 3 === 0 ? "rgba(246,196,83,0.13)" : i % 3 === 1 ? "rgba(255,255,255,0.07)" : "rgba(38,84,48,0.16)";
    ctx.beginPath();
    ctx.ellipse(sx, sy, 210 + (i % 5) * 46, 96 + (i % 4) * 30, (i % 7) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // District clearings tint the ground under each settlement.
  for (const d of DISTRICTS) {
    const sx = d.x - cam.x, sy = d.y - cam.y;
    if (sx < -560 || sy < -460 || sx > view.w + 560 || sy > view.h + 460) continue;
    const g = ctx.createRadialGradient(sx, sy, 30, sx, sy, d.radius);
    g.addColorStop(0, "rgba(243,226,194,0.34)");
    g.addColorStop(1, "rgba(243,226,194,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(sx, sy, d.radius, d.radius * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawMountains(ctx, cam, view);
}

export function drawMountains(ctx, cam, view) {
  const peaks = [[180, 180, 190], [520, 120, 240], [1250, 150, 210], [2350, 170, 260], [3300, 240, 300], [3450, 2100, 280], [240, 2420, 240]];
  for (const [wx, wy, s] of peaks) {
    const x = wx - cam.x, y = wy - cam.y;
    if (x < -s - 80 || y < -s || x > view.w + s + 80 || y > view.h + s) continue;
    ctx.fillStyle = "rgba(70,92,86,0.9)";
    ctx.beginPath(); ctx.moveTo(x - s, y + s * 0.55); ctx.lineTo(x, y - s * 0.72); ctx.lineTo(x + s, y + s * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(112,138,126,0.95)";
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.72); ctx.lineTo(x + s, y + s * 0.55); ctx.lineTo(x + s * 0.18, y + s * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f4f7f2";
    ctx.beginPath(); ctx.moveTo(x - s * 0.2, y - s * 0.42); ctx.lineTo(x, y - s * 0.72); ctx.lineTo(x + s * 0.22, y - s * 0.4);
    ctx.lineTo(x + s * 0.08, y - s * 0.3); ctx.lineTo(x - s * 0.05, y - s * 0.38); ctx.closePath(); ctx.fill();
  }
}

function strokePath(ctx, points, cam, width, style, dash) {
  ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  points.forEach(([wx, wy], i) => {
    const x = wx - cam.x, y = wy - cam.y;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke(); ctx.setLineDash([]);
}

export function drawRiverAndLake(ctx, cam, view, tick) {
  strokePath(ctx, RIVER, cam, 118, "#4f96a8");
  strokePath(ctx, RIVER, cam, 92, "#67b3c4");
  strokePath(ctx, RIVER, cam, 54, "#8fd0d8");
  // Crystal Lake basin.
  const lx = 3050 - cam.x, ly = 1560 - cam.y;
  if (lx > -560 && ly > -460 && lx < view.w + 560 && ly < view.h + 460) {
    const g = ctx.createRadialGradient(lx - 60, ly - 50, 40, lx, ly, 430);
    g.addColorStop(0, "#bfe9ec"); g.addColorStop(0.6, "#7fc4d4"); g.addColorStop(1, "#4f96a8");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(lx, ly, 430, 300, -0.18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const yy = ly - 170 + i * 52, off = Math.sin(tick * 0.0016 + i * 1.7) * 22;
      ctx.beginPath(); ctx.moveTo(lx - 260 + off, yy);
      ctx.quadraticCurveTo(lx - 90 + off, yy - 14, lx + 90 + off, yy);
      ctx.quadraticCurveTo(lx + 220 + off, yy + 12, lx + 300 + off, yy - 4); ctx.stroke();
    }
  }
  // Harbor water.
  const hx = 430 - cam.x, hy = 2260 - cam.y;
  if (hx > -620 && hy > -520 && hx < view.w + 620 && hy < view.h + 520) {
    const g = ctx.createRadialGradient(hx, hy - 60, 40, hx, hy, 520);
    g.addColorStop(0, "#9fd4dc"); g.addColorStop(1, "#3f7f96");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(hx, hy, 560, 360, 0.24, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawRoads(ctx, cam) {
  for (const road of ROADS) {
    strokePath(ctx, road, cam, 54, "rgba(120,92,58,0.55)");
    strokePath(ctx, road, cam, 42, "#d9bd8a");
    strokePath(ctx, road, cam, 30, "#e8cf9e");
    strokePath(ctx, road, cam, 3, "rgba(255,250,230,0.75)", [16, 22]);
  }
  // Stone Bridge over the river crossing.
  const bx = 2320 - cam.x, by = 1320 - cam.y;
  ctx.fillStyle = "#9aa3a0";
  roundRectPath(ctx, bx - 118, by - 34, 236, 68, 16); ctx.fill();
  ctx.fillStyle = "#b7bfba";
  roundRectPath(ctx, bx - 118, by - 34, 236, 20, 10); ctx.fill();
  ctx.fillStyle = "#7d8883";
  for (let i = -4; i <= 4; i++) ctx.fillRect(bx + i * 26 - 3, by - 40, 6, 14);
  ctx.strokeStyle = "#6d7a74"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(bx - 118, by - 40); ctx.lineTo(bx + 118, by - 40); ctx.stroke();
}

export function drawScatter(ctx, cam, view, scatter, tick) {
  for (const g of scatter.grass) {
    const x = g.x - cam.x, y = g.y - cam.y;
    if (x < -20 || y < -20 || x > view.w + 20 || y > view.h + 20) continue;
    ctx.strokeStyle = "rgba(46,102,54,0.65)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + g.lean * 8, y - g.s * 0.6, x + g.lean * 14, y - g.s); ctx.stroke();
  }
  for (const f of scatter.flowers) {
    const x = f.x - cam.x, y = f.y - cam.y;
    if (x < -16 || y < -16 || x > view.w + 16 || y > view.h + 16) continue;
    ctx.fillStyle = f.c;
    ctx.beginPath(); ctx.arc(x, y, f.s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.arc(x - 1, y - 1, f.s * 0.36, 0, Math.PI * 2); ctx.fill();
  }
  for (const r of scatter.rocks) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -60 || y < -60 || x > view.w + 60 || y > view.h + 60) continue;
    ctx.fillStyle = "#8d9791";
    ctx.beginPath(); ctx.ellipse(x, y, r.s, r.s * 0.62, r.a, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath(); ctx.ellipse(x - r.s * 0.3, y - r.s * 0.24, r.s * 0.42, r.s * 0.2, r.a, 0, Math.PI * 2); ctx.fill();
  }
  void tick;
}

export function drawTree(ctx, x, y, tree, tick) {
  const s = tree.s, sway = Math.sin(tick * 0.001 + tree.x * 0.01) * 2;
  ctx.fillStyle = "rgba(30,60,36,0.28)";
  ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 4, 30 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(x - 4 * s, y - 26 * s, 8 * s, 28 * s);
  if (tree.pine) {
    const greens = ["#2f6b45", "#35784c", "#3f8a57"];
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 10) * s, top = y - (86 - i * 22) * s, bot = y - (30 - i * 4) * s;
      ctx.fillStyle = greens[i];
      ctx.beginPath(); ctx.moveTo(x - w / 2 + sway * i * 0.4, bot); ctx.lineTo(x + sway, top); ctx.lineTo(x + w / 2 + sway * i * 0.4, bot); ctx.closePath(); ctx.fill();
    }
  } else {
    const cols = tree.hue > 0.78 ? ["#e8a13c", "#f2b84b", "#f6c453"] : ["#4f9a52", "#63b364", "#7cc47a"];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.arc(x + (i - 1) * 17 * s + sway, y - (52 + (i === 1 ? 14 : 0)) * s, (27 - i * 3) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,240,180,0.8)";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - 16 * s + i * 11 * s, y - 58 * s + (i % 2) * 12 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill(); }
  }
}

export function drawHouse(ctx, x, y, house, dusk) {
  const w = house.w, h = house.h;
  ctx.fillStyle = "rgba(60,44,28,0.3)";
  ctx.beginPath(); ctx.ellipse(x + 10, y + h * 0.52, w * 0.62, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = house.wall;
  roundRectPath(ctx, x - w / 2, y - h / 2, w, h, 7); ctx.fill();
  ctx.strokeStyle = "rgba(122,90,58,0.5)"; ctx.lineWidth = 2; ctx.stroke();
  // Timber beams.
  ctx.strokeStyle = "rgba(122,90,58,0.55)";
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - h * 0.08); ctx.lineTo(x + w / 2, y - h * 0.08); ctx.stroke();
  // Roof with ridge and overhang.
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - h * 0.34); ctx.lineTo(x, y - h * 1.02); ctx.lineTo(x + w * 0.62, y - h * 0.34);
  ctx.lineTo(x + w * 0.5, y - h * 0.18); ctx.lineTo(x - w * 0.5, y - h * 0.18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath(); ctx.moveTo(x, y - h * 1.02); ctx.lineTo(x + w * 0.62, y - h * 0.34); ctx.lineTo(x + w * 0.5, y - h * 0.18); ctx.lineTo(x, y - h * 0.72); ctx.closePath(); ctx.fill();
  if (house.chimney) { ctx.fillStyle = "#9a8d84"; ctx.fillRect(x + w * 0.24, y - h * 0.92, 14, 26); }
  // Door and glowing windows.
  ctx.fillStyle = "#6b4a2f";
  roundRectPath(ctx, x - 11, y + h * 0.08, 22, h * 0.42, 9); ctx.fill();
  ctx.fillStyle = house.lit || dusk ? "#ffd873" : "#9fc4cc";
  for (const dx of [-w * 0.32, w * 0.32]) {
    roundRectPath(ctx, x + dx - 10, y - h * 0.02, 20, 22, 4); ctx.fill();
    ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dx, y - h * 0.02); ctx.lineTo(x + dx, y - h * 0.02 + 22); ctx.stroke();
  }
  // Flower box.
  ctx.fillStyle = "#ef7aa0";
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - w * 0.32 - 8 + i * 5, y + 24, 3, 0, Math.PI * 2); ctx.fill(); }
}

export function drawMarketStalls(ctx, cam, tick) {
  const stalls = [[1390, 1240, "#c94f4f"], [1620, 1240, "#5f8dd3"], [1390, 1420, "#e0a458"], [1620, 1420, "#7fb069"], [1500, 1200, "#b565a7"]];
  for (const [wx, wy, color] of stalls) {
    const x = wx - cam.x, y = wy - cam.y;
    ctx.fillStyle = "rgba(60,44,28,0.28)";
    ctx.beginPath(); ctx.ellipse(x + 6, y + 30, 58, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8a6742"; ctx.fillRect(x - 46, y + 2, 92, 30);
    ctx.fillStyle = "#a67c4f"; ctx.fillRect(x - 46, y + 2, 92, 8);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ["#f6c453", "#ef7aa0", "#7cc47a", "#f28c5a"][i % 4];
      ctx.beginPath(); ctx.arc(x - 34 + i * 14, y - 2 + Math.sin(tick * 0.002 + i) * 1.5, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x - 58, y - 8); ctx.lineTo(x, y - 52); ctx.lineTo(x + 58, y - 8); ctx.lineTo(x + 46, y + 2); ctx.lineTo(x - 46, y + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 20 - 6, y - 14 - Math.abs(i) * -6); ctx.lineTo(x + i * 20, y - 44 + Math.abs(i) * 9); ctx.lineTo(x + i * 20 + 6, y - 14); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = "#6b4a2f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 50, y - 6); ctx.lineTo(x - 50, y + 32); ctx.moveTo(x + 50, y - 6); ctx.lineTo(x + 50, y + 32); ctx.stroke();
  }
  // Bunting across the market square.
  ctx.strokeStyle = "rgba(90,64,40,0.7)"; ctx.lineWidth = 2;
  const ax = 1360 - cam.x, ay = 1180 - cam.y, bx = 1640 - cam.x, by = 1180 - cam.y;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, ay + 64, bx, by); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const t = i / 11, x = ax + (bx - ax) * t, y = ay + Math.sin(t * Math.PI) * 52;
    ctx.fillStyle = ["#f6c453", "#ef7aa0", "#7cc47a", "#5f8dd3"][i % 4];
    ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 20); ctx.closePath(); ctx.fill();
  }
}

export function drawLandmark(ctx, x, y, landmark, tick, state) {
  const t = tick * 0.001;
  ctx.fillStyle = "rgba(40,60,44,0.3)";
  ctx.beginPath(); ctx.ellipse(x + 12, y + 12, 74, 18, 0, 0, Math.PI * 2); ctx.fill();
  if (landmark.kind === "windmill") {
    ctx.fillStyle = "#f3e2c2";
    ctx.beginPath(); ctx.moveTo(x - 44, y + 70); ctx.lineTo(x - 26, y - 92); ctx.lineTo(x + 26, y - 92); ctx.lineTo(x + 44, y + 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#b5533c";
    ctx.beginPath(); ctx.moveTo(x - 38, y - 88); ctx.lineTo(x, y - 138); ctx.lineTo(x + 38, y - 88); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6b4a2f"; roundRectPath(ctx, x - 13, y + 26, 26, 44, 11); ctx.fill();
    ctx.fillStyle = "#ffd873"; roundRectPath(ctx, x - 10, y - 52, 20, 24, 5); ctx.fill();
    const spin = state.windmillMended ? t * 0.55 : 0.6;
    ctx.save(); ctx.translate(x, y - 104); ctx.rotate(spin);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = "#fff7e0"; ctx.strokeStyle = "#8a6742"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -118); ctx.lineTo(44, -118); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#6b4a2f"; ctx.beginPath(); ctx.arc(x, y - 104, 11, 0, Math.PI * 2); ctx.fill();
  } else if (landmark.kind === "tower" || landmark.kind === "lighthouse") {
    const stripe = landmark.kind === "lighthouse";
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = stripe ? (i % 2 ? "#c94f4f" : "#f7f0dc") : (i % 2 ? "#a8b0a6" : "#c3cbc0");
      const w = 62 - i * 6;
      ctx.fillRect(x - w / 2, y + 62 - (i + 1) * 38, w, 38);
    }
    ctx.fillStyle = "#5a4a3a"; ctx.fillRect(x - 38, y - 146, 76, 18);
    const glow = 0.55 + Math.sin(t * 2.2) * 0.3;
    const g = ctx.createRadialGradient(x, y - 164, 4, x, y - 164, 92);
    g.addColorStop(0, "rgba(255,216,115," + glow + ")"); g.addColorStop(1, "rgba(255,216,115,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 164, 92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd873"; roundRectPath(ctx, x - 17, y - 182, 34, 36, 6); ctx.fill();
    ctx.fillStyle = "#b5533c";
    ctx.beginPath(); ctx.moveTo(x - 30, y - 182); ctx.lineTo(x, y - 222); ctx.lineTo(x + 30, y - 182); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c94f4f";
    ctx.beginPath(); ctx.moveTo(x, y - 222); ctx.lineTo(x + 42 + Math.sin(t * 3) * 5, y - 210); ctx.lineTo(x, y - 198); ctx.closePath(); ctx.fill();
  } else if (landmark.kind === "temple") {
    ctx.fillStyle = "#cfc4b8"; roundRectPath(ctx, x - 130, y + 34, 260, 34, 8); ctx.fill();
    ctx.fillStyle = "#e3d9cb"; roundRectPath(ctx, x - 108, y + 8, 216, 30, 8); ctx.fill();
    for (const dx of [-88, -44, 44, 88]) {
      ctx.fillStyle = "#f0e6d4"; ctx.fillRect(x + dx - 11, y - 92, 22, 104);
      ctx.fillStyle = "#c9b8a3"; ctx.fillRect(x + dx - 15, y - 100, 30, 12); ctx.fillRect(x + dx - 15, y + 2, 30, 10);
    }
    ctx.fillStyle = "#7a5a8a";
    ctx.beginPath(); ctx.moveTo(x - 128, y - 96); ctx.lineTo(x, y - 168); ctx.lineTo(x + 128, y - 96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8f6ba3";
    ctx.beginPath(); ctx.moveTo(x, y - 168); ctx.lineTo(x + 128, y - 96); ctx.lineTo(x, y - 96); ctx.closePath(); ctx.fill();
    // The Sunken Bell itself, glowing when the festival is lit.
    const ring = state.festival ? Math.sin(t * 2.4) * 0.14 : 0;
    ctx.save(); ctx.translate(x, y - 88); ctx.rotate(ring);
    ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.stroke();
    const bg = ctx.createLinearGradient(-34, 20, 34, 96);
    bg.addColorStop(0, "#ffe9a3"); bg.addColorStop(0.55, "#e8b84b"); bg.addColorStop(1, "#b57f2a");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(-16, 22); ctx.quadraticCurveTo(-38, 58, -42, 88);
    ctx.lineTo(42, 88); ctx.quadraticCurveTo(38, 58, 16, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5f1f"; ctx.fillRect(-46, 84, 92, 10);
    ctx.beginPath(); ctx.arc(0, 104, 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (state.festival) {
      const g = ctx.createRadialGradient(x, y - 40, 10, x, y - 40, 210);
      g.addColorStop(0, "rgba(255,216,115,0.5)"); g.addColorStop(1, "rgba(255,216,115,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 40, 210, 0, Math.PI * 2); ctx.fill();
    }
  } else if (landmark.kind === "shrine") {
    ctx.fillStyle = "#cfc4b8"; roundRectPath(ctx, x - 74, y + 26, 148, 26, 8); ctx.fill();
    for (const dx of [-52, 52]) { ctx.fillStyle = "#b565a7"; ctx.fillRect(x + dx - 8, y - 74, 16, 104); }
    ctx.fillStyle = "#8f4f86";
    ctx.beginPath(); ctx.moveTo(x - 86, y - 70); ctx.quadraticCurveTo(x, y - 128, x + 86, y - 70);
    ctx.lineTo(x + 64, y - 52); ctx.quadraticCurveTo(x, y - 96, x - 64, y - 52); ctx.closePath(); ctx.fill();
    const pulse = 0.6 + Math.sin(t * 2) * 0.25;
    const g = ctx.createRadialGradient(x, y - 18, 4, x, y - 18, 84);
    g.addColorStop(0, "rgba(239,183,224," + pulse + ")"); g.addColorStop(1, "rgba(239,183,224,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 18, 84, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff0f8"; ctx.beginPath(); ctx.arc(x, y - 18, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ef7aa0";
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + t * 0.4;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 26, y - 18 + Math.sin(a) * 20, 11, 6, a, 0, Math.PI * 2); ctx.fill();
    }
  } else if (landmark.kind === "arch") {
    ctx.strokeStyle = "#8a6742"; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(x - 92, y + 56); ctx.quadraticCurveTo(x, y - 118, x + 92, y + 56); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const a = Math.PI - i * Math.PI / 8;
      const lx = x + Math.cos(a) * 92, ly = y + 10 - Math.sin(a) * 96;
      const sway = Math.sin(t * 2 + i) * 4;
      ctx.fillStyle = ["#f6c453", "#ef7aa0", "#7cc47a", "#5f8dd3"][i % 4];
      ctx.beginPath(); ctx.ellipse(lx + sway, ly + 18, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath(); ctx.ellipse(lx + sway - 4, ly + 12, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#5a4028";
    ctx.font = "bold 25px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("EMBERFALL VALE", x, y - 104);
  } else if (landmark.kind === "elderPine") {
    drawTree(ctx, x, y, { x: landmark.x, y: landmark.y, s: 2.5, pine: true, hue: 0.2 }, tick);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + t * 0.5, r = 66 + Math.sin(t + i) * 16;
      ctx.fillStyle = "rgba(255,216,115,0.9)";
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y - 110 + Math.sin(a * 1.3) * 52, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (landmark.kind === "observatory") {
    // Stone drum tower with a copper dome and a brass telescope.
    ctx.fillStyle = "#b9c2cc";
    ctx.beginPath(); ctx.moveTo(x - 52, y + 64); ctx.lineTo(x - 42, y - 56); ctx.lineTo(x + 42, y - 56); ctx.lineTo(x + 52, y + 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#93a5b5";
    ctx.beginPath(); ctx.moveTo(x, y - 56); ctx.lineTo(x + 42, y - 56); ctx.lineTo(x + 52, y + 64); ctx.lineTo(x, y + 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6b4a2f"; roundRectPath(ctx, x - 13, y + 20, 26, 44, 11); ctx.fill();
    ctx.fillStyle = "#ffe9a3"; roundRectPath(ctx, x - 9, y - 34, 18, 22, 5); ctx.fill();
    const domeGrad = ctx.createLinearGradient(x - 58, y - 130, x + 58, y - 52);
    domeGrad.addColorStop(0, "#7fb0a5"); domeGrad.addColorStop(1, "#3f7a6e");
    ctx.fillStyle = domeGrad;
    ctx.beginPath(); ctx.arc(x, y - 54, 58, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2e4a44"; ctx.fillRect(x - 58, y - 60, 116, 10);
    // Telescope barrel poking through the dome slit, aimed at the stars.
    ctx.save(); ctx.translate(x + 8, y - 96); ctx.rotate(-0.62 + Math.sin(t * 0.3) * 0.05);
    ctx.fillStyle = "#c9a86a"; roundRectPath(ctx, -8, -9, 92, 18, 8); ctx.fill();
    ctx.fillStyle = "#8a6742"; roundRectPath(ctx, 66, -12, 22, 24, 6); ctx.fill();
    ctx.fillStyle = "#bfe9ec"; ctx.beginPath(); ctx.ellipse(88, 0, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 10; i++) {
      const sx = x - 90 + (i * 37) % 190, sy = y - 150 - (i * 23) % 60;
      ctx.fillStyle = "rgba(255,247,200," + (0.5 + Math.sin(t * 2 + i * 1.7) * 0.4) + ")";
      ctx.beginPath(); ctx.arc(sx, sy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (landmark.kind === "kiln") {
    // Emberglass kiln: brick dome, glowing mouth, chimney smoke, glassware.
    ctx.fillStyle = "#a85a44";
    ctx.beginPath(); ctx.moveTo(x - 78, y + 62); ctx.quadraticCurveTo(x - 84, y - 66, x, y - 84);
    ctx.quadraticCurveTo(x + 84, y - 66, x + 78, y + 62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(90,44,30,0.55)"; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(x, y + 44 - i * 34, 76 - i * 9, 15, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.fillStyle = "#8c4a38"; ctx.fillRect(x + 34, y - 138, 24, 66);
    for (let i = 0; i < 5; i++) {
      const rise = (t * 26 + i * 24) % 120;
      ctx.fillStyle = "rgba(240,240,238," + (0.5 - rise / 300) + ")";
      ctx.beginPath(); ctx.arc(x + 46 + Math.sin(t + i) * 8 + rise * 0.18, y - 146 - rise, 9 + rise * 0.12, 0, Math.PI * 2); ctx.fill();
    }
    const fire = 0.75 + Math.sin(t * 5) * 0.2;
    const fg = ctx.createRadialGradient(x, y + 26, 6, x, y + 26, 78);
    fg.addColorStop(0, "rgba(255,196,86," + fire + ")"); fg.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x, y + 26, 78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a241c";
    ctx.beginPath(); ctx.moveTo(x - 34, y + 62); ctx.quadraticCurveTo(x - 36, y - 6, x, y - 14);
    ctx.quadraticCurveTo(x + 36, y - 6, x + 34, y + 62); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath(); ctx.moveTo(x - 22, y + 62); ctx.quadraticCurveTo(x - 14, y + 8 + Math.sin(t * 6) * 5, x, y - 2);
    ctx.quadraticCurveTo(x + 14, y + 8 - Math.sin(t * 6) * 5, x + 22, y + 62); ctx.closePath(); ctx.fill();
    // Finished emberglass lanterns cooling on a bench.
    ctx.fillStyle = "#8a6742"; ctx.fillRect(x - 118, y + 44, 74, 10);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ["#ffd873", "#ef7aa0", "#8fd0d8", "#b8e986"][i];
      ctx.beginPath(); ctx.ellipse(x - 104 + i * 20, y + 30, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
}

export function drawBoatsAndDock(ctx, cam, tick) {
  ctx.fillStyle = "#8a6742";
  const dx = 640 - cam.x, dy = 2160 - cam.y;
  ctx.fillRect(dx - 190, dy, 380, 26);
  for (let i = 0; i < 9; i++) ctx.fillRect(dx - 180 + i * 45, dy + 20, 9, 30);
  ctx.strokeStyle = "rgba(90,64,40,0.6)"; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(dx - 190 + i * 48, dy); ctx.lineTo(dx - 190 + i * 48, dy + 26); ctx.stroke(); }
  const boats = [[500, 2280, "#c94f4f"], [760, 2320, "#5f8dd3"], [620, 2420, "#e0a458"]];
  for (const [wx, wy, color] of boats) {
    const x = wx - cam.x, y = wy - cam.y + Math.sin(tick * 0.0016 + wx) * 4;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x - 62, y); ctx.lineTo(x + 62, y); ctx.lineTo(x + 38, y + 30); ctx.lineTo(x - 38, y + 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#6b4a2f"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 84); ctx.stroke();
    ctx.fillStyle = "#fff7e0";
    ctx.beginPath(); ctx.moveTo(x + 4, y - 82); ctx.lineTo(x + 52, y - 8); ctx.lineTo(x + 4, y - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd873"; ctx.beginPath(); ctx.arc(x - 48, y - 14, 7, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawSignpost(ctx, x, y, label) {
  ctx.fillStyle = "#6b4a2f"; ctx.fillRect(x - 4, y - 44, 8, 48);
  ctx.fillStyle = "#a67c4f"; roundRectPath(ctx, x - 52, y - 72, 104, 30, 6); ctx.fill();
  ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#fff7e0"; ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(label, x, y - 52);
}
