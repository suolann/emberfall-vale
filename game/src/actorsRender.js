// Emberfall Vale — the traveller Wren, the lantern-cart, villagers and slimes.
import { roundRectPath } from "./terrainRender.js";

export function drawShadow(ctx, x, y, rx) {
  ctx.fillStyle = "rgba(30,52,36,0.32)";
  ctx.beginPath(); ctx.ellipse(x + 4, y + 3, rx, rx * 0.34, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawTraveller(ctx, x, y, actor, tick) {
  const step = actor.moving ? Math.sin(tick * 0.016) : 0;
  const bob = actor.moving ? Math.abs(Math.sin(tick * 0.016)) * 3 : Math.sin(tick * 0.002) * 1.2;
  drawShadow(ctx, x, y + 22, 24);
  // Legs and boots.
  ctx.strokeStyle = "#4a3a5a"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 6, y + 6 - bob); ctx.lineTo(x - 8 + step * 11, y + 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y + 6 - bob); ctx.lineTo(x + 8 - step * 11, y + 22); ctx.stroke();
  // Teal travelling coat with a festival sash.
  ctx.fillStyle = "#2e7d74";
  ctx.beginPath();
  ctx.moveTo(x - 17, y + 12 - bob); ctx.quadraticCurveTo(x - 20, y - 22 - bob, x, y - 26 - bob);
  ctx.quadraticCurveTo(x + 20, y - 22 - bob, x + 17, y + 12 - bob);
  ctx.quadraticCurveTo(x, y + 19 - bob, x - 17, y + 12 - bob); ctx.fill();
  ctx.strokeStyle = "#f6c453"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 14, y - 18 - bob); ctx.lineTo(x + 14, y + 8 - bob); ctx.stroke();
  // Arms; the right hand carries the lit lantern.
  ctx.strokeStyle = "#2e7d74"; ctx.lineWidth = 9;
  const swing = actor.swing > 0 ? Math.sin(actor.swing * Math.PI) * 34 : 0;
  ctx.beginPath(); ctx.moveTo(x - 15, y - 16 - bob); ctx.lineTo(x - 25 - step * 8, y + 2 - bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 15, y - 16 - bob); ctx.lineTo(x + 27 + swing * 0.5, y - 2 - bob - swing * 0.4); ctx.stroke();
  drawLantern(ctx, x + 31 + swing * 0.5, y + 4 - bob - swing * 0.4, tick, true);
  // Head, pink hair and festival cap — Wren is unmistakable in every screenshot.
  ctx.fillStyle = "#f2c9a4";
  ctx.beginPath(); ctx.arc(x, y - 40 - bob, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e88bb0";
  ctx.beginPath(); ctx.arc(x, y - 46 - bob, 17, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(x - 18, y - 48 - bob, 8, 30); ctx.fillRect(x + 10, y - 48 - bob, 8, 30);
  ctx.fillStyle = "#c94f4f";
  ctx.beginPath(); ctx.ellipse(x, y - 56 - bob, 19, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd873"; ctx.beginPath(); ctx.arc(x, y - 64 - bob, 5, 0, Math.PI * 2); ctx.fill();
  // Eyes look toward travel direction.
  const look = actor.facing || 1;
  ctx.fillStyle = "#2b2118";
  ctx.beginPath(); ctx.arc(x - 5 + look * 3, y - 40 - bob, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 6 + look * 3, y - 40 - bob, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#a85a4a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + look * 3, y - 33 - bob, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Backpack roll.
  ctx.fillStyle = "#b5533c"; roundRectPath(ctx, x - 24, y - 26 - bob, 12, 30, 6); ctx.fill();
  ctx.fillStyle = "#f6c453"; ctx.fillRect(x - 24, y - 16 - bob, 12, 5);
}

export function drawLantern(ctx, x, y, tick, lit) {
  if (lit) {
    const g = ctx.createRadialGradient(x, y, 3, x, y, 58);
    g.addColorStop(0, "rgba(255,216,115,0.75)"); g.addColorStop(1, "rgba(255,216,115,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 58, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#5a4028"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 8); ctx.stroke();
  ctx.fillStyle = lit ? "#ffd873" : "#8d9791";
  ctx.beginPath(); ctx.ellipse(x, y + 4, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b57f2a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 4, 6, 14, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#8a5f1f"; ctx.fillRect(x - 8, y - 11, 16, 5); ctx.fillRect(x - 8, y + 15, 16, 5);
  void tick;
}

export function drawVillager(ctx, x, y, npc, tick, isObjective, showLabel) {
  const bob = Math.sin(tick * 0.003 + npc.x) * 2;
  drawShadow(ctx, x, y + 20, 20);
  ctx.fillStyle = npc.coat;
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 16); ctx.quadraticCurveTo(x - 17, y - 18 - bob, x, y - 22 - bob);
  ctx.quadraticCurveTo(x + 17, y - 18 - bob, x + 15, y + 16);
  ctx.quadraticCurveTo(x, y + 21, x - 15, y + 16); ctx.fill();
  ctx.fillStyle = "#f2c9a4";
  ctx.beginPath(); ctx.arc(x, y - 36 - bob, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a4028";
  ctx.beginPath(); ctx.arc(x, y - 42 - bob, 14.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.beginPath(); ctx.arc(x - 4.5, y - 36 - bob, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4.5, y - 36 - bob, 2, 0, Math.PI * 2); ctx.fill();
  // Name plate only near the traveller, so crowds never bury the hero.
  if (showLabel !== false) {
    ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center";
    const label = npc.name + " · " + npc.role;
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = "rgba(28,38,32,0.78)";
    roundRectPath(ctx, x - w / 2, y - 80 - bob, w, 23, 11); ctx.fill();
    ctx.fillStyle = "#fff7e0"; ctx.fillText(label, x, y - 64 - bob);
  }
  if (isObjective) {
    const bounce = Math.abs(Math.sin(tick * 0.005)) * 9;
    ctx.fillStyle = "#f6c453";
    ctx.strokeStyle = "#8a5f1f"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 92 - bounce); ctx.lineTo(x + 13, y - 116 - bounce); ctx.lineTo(x - 13, y - 116 - bounce);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5a4028"; ctx.font = "bold 19px Georgia, serif";
    ctx.fillText("!", x, y - 99 - bounce);
  }
}

export function drawLanternCart(ctx, x, y, cart, tick, occupied) {
  const a = cart.angle || 0;
  drawShadow(ctx, x, y + 26, 62);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  // Wheels with spokes, turning with travel.
  for (const [wx, wy] of [[-38, 24], [38, 24], [-38, -24], [38, -24]]) {
    ctx.fillStyle = "#4a3421";
    ctx.beginPath(); ctx.arc(wx, wy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const s = cart.wheelSpin + i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(s) * 12, wy + Math.sin(s) * 12); ctx.stroke();
    }
    ctx.fillStyle = "#e8cf9e"; ctx.beginPath(); ctx.arc(wx, wy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // Wooden bed, festival canopy and cargo of glowing cores.
  ctx.fillStyle = "#8a6742"; roundRectPath(ctx, -58, -30, 116, 60, 12); ctx.fill();
  ctx.fillStyle = "#a67c4f"; roundRectPath(ctx, -58, -30, 116, 18, 9); ctx.fill();
  ctx.strokeStyle = "rgba(90,64,40,0.7)"; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 22, -28); ctx.lineTo(i * 22, 28); ctx.stroke(); }
  ctx.fillStyle = "#c94f4f";
  ctx.beginPath(); ctx.moveTo(-48, -26); ctx.quadraticCurveTo(0, -72, 48, -26); ctx.lineTo(38, -14); ctx.quadraticCurveTo(0, -48, -38, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 19 - 7, -24); ctx.lineTo(i * 19, -58 + Math.abs(i) * 8); ctx.lineTo(i * 19 + 7, -24); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = "#ffd873";
    ctx.beginPath(); ctx.arc(-34 + i * 17, 14 + (i % 2) * 7, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b57f2a"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // Driver bench and reins post.
  ctx.fillStyle = "#6b4a2f"; roundRectPath(ctx, 34, -20, 20, 40, 6); ctx.fill();
  ctx.restore();
  drawLantern(ctx, x + Math.cos(a) * 66, y + Math.sin(a) * 66 - 18, tick, true);
  drawLantern(ctx, x - Math.cos(a) * 62, y - Math.sin(a) * 62 - 14, tick, true);
  if (!occupied) {
    ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "center";
    const label = "Lantern-Cart — press E to drive";
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = "rgba(28,38,32,0.8)";
    roundRectPath(ctx, x - w / 2, y - 104, w, 26, 13); ctx.fill();
    ctx.fillStyle = "#ffe9a3"; ctx.fillText(label, x, y - 86);
  }
}

export function drawSlime(ctx, x, y, slime, tick) {
  const squash = 1 + Math.sin(tick * 0.01 + slime.phase) * 0.14;
  drawShadow(ctx, x, y + 14, 24);
  const g = ctx.createRadialGradient(x - 8, y - 16, 4, x, y, 34);
  g.addColorStop(0, "#b8e986"); g.addColorStop(1, "#4f9a52");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, 27 * squash, 24 / squash, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(x + 27 * squash, y + 14, x, y + 15);
  ctx.quadraticCurveTo(x - 27 * squash, y + 14, x - 27 * squash, y); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath(); ctx.ellipse(x - 11, y - 14, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#21351f";
  ctx.beginPath(); ctx.arc(x - 8, y - 4, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 8, y - 4, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#21351f"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y + 3, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  if (slime.hp < 3) {
    ctx.fillStyle = "rgba(28,38,32,0.7)"; roundRectPath(ctx, x - 24, y - 42, 48, 8, 4); ctx.fill();
    ctx.fillStyle = "#f6c453"; roundRectPath(ctx, x - 22, y - 40, 44 * slime.hp / 3, 4, 2); ctx.fill();
  }
}

export function drawPickup(ctx, x, y, pickup, tick, showLabel) {
  const bob = Math.sin(tick * 0.004 + pickup.x * 0.02) * 5;
  if (pickup.kind === "dockLantern") {
    ctx.fillStyle = "#5a4028"; ctx.fillRect(x - 4, y - 58, 8, 62);
    ctx.strokeStyle = "#5a4028"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y - 58); ctx.quadraticCurveTo(x + 26, y - 64, x + 30, y - 44); ctx.stroke();
    drawLantern(ctx, x + 30, y - 30, tick, pickup.taken);
    if (!pickup.taken) {
      ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(28,38,32,0.78)";
      roundRectPath(ctx, x - 52, y - 102, 104, 23, 11); ctx.fill();
      ctx.fillStyle = "#ffe9a3"; ctx.fillText("Light me · E", x, y - 86);
    }
    return;
  }
  const colors = { core: "#f6a83c", petal: "#ef7aa0", shard: "#ffe873" };
  const g = ctx.createRadialGradient(x, y + bob, 2, x, y + bob, 44);
  g.addColorStop(0, "rgba(255,216,115,0.85)"); g.addColorStop(1, "rgba(255,216,115,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + bob, 44, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(tick * 0.003 + pickup.y) * 0.35);
  ctx.fillStyle = colors[pickup.kind] || "#ffd873";
  if (pickup.kind === "petal") {
    for (let i = 0; i < 5; i++) {
      ctx.rotate(Math.PI * 2 / 5);
      ctx.beginPath(); ctx.ellipse(0, -13, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#fff0f8"; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -22); ctx.lineTo(13, -4); ctx.lineTo(7, 20); ctx.lineTo(-7, 20); ctx.lineTo(-13, -4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(7, -2); ctx.lineTo(0, 8); ctx.lineTo(-6, -4); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (showLabel === false) return;
  const label = pickup.kind === "core" ? "Lantern Core" : pickup.kind === "petal" ? "Moonpetal" : "Ember Shard";
  ctx.font = "bold 13px Georgia, serif"; ctx.textAlign = "center";
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = "rgba(28,38,32,0.72)";
  roundRectPath(ctx, x - w / 2, y + bob - 52, w, 21, 10); ctx.fill();
  ctx.fillStyle = "#fff7e0"; ctx.fillText(label, x, y + bob - 37);
}

export function drawBirdsAndPetals(ctx, view, tick, festival) {
  ctx.strokeStyle = "rgba(43,58,52,0.75)"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const x = ((tick * 0.035 + i * 211) % (view.w + 240)) - 120;
    const y = 74 + i * 34 + Math.sin(tick * 0.002 + i * 2) * 14;
    const flap = Math.sin(tick * 0.012 + i * 1.7) * 7;
    ctx.beginPath();
    ctx.moveTo(x - 15, y + flap); ctx.quadraticCurveTo(x - 5, y - 6, x, y);
    ctx.quadraticCurveTo(x + 5, y - 6, x + 15, y + flap); ctx.stroke();
  }
  for (let i = 0; i < (festival ? 90 : 42); i++) {
    const x = (i * 173 + tick * 0.018 * (1 + (i % 3) * 0.3)) % view.w;
    const y = (i * 97 + tick * 0.012) % view.h;
    ctx.fillStyle = festival ? "rgba(255,216,115,0.85)" : "rgba(255,214,224,0.72)";
    ctx.save(); ctx.translate(x, y); ctx.rotate(tick * 0.001 + i);
    ctx.beginPath(); ctx.ellipse(0, 0, festival ? 5 : 6, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawSkyLanterns(ctx, view, tick) {
  for (let i = 0; i < 34; i++) {
    const drift = tick * 0.008 * (1 + (i % 4) * 0.22);
    const x = (i * 149 + drift) % (view.w + 160) - 80;
    const y = view.h - ((i * 83 + tick * 0.014 * (1 + (i % 3) * 0.3)) % (view.h + 140)) + 40;
    const s = 0.55 + (i % 5) * 0.16;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 44 * s);
    g.addColorStop(0, "rgba(255,196,86,0.9)"); g.addColorStop(1, "rgba(255,150,60,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 44 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ["#f6a83c", "#ef7aa0", "#ffd873", "#f28c5a"][i % 4];
    ctx.beginPath(); ctx.ellipse(x, y, 15 * s, 19 * s, Math.sin(tick * 0.001 + i) * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.ellipse(x - 5 * s, y - 6 * s, 4 * s, 8 * s, -0.3, 0, Math.PI * 2); ctx.fill();
  }
}
