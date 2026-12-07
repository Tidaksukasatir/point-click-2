// Nara and the Drifting Seed Vault — the renderer: every pixel is painted here
// with canvas gradients and shapes, no image files, no network. A painted
// scene, a character, glowing hotspots, a dialogue line and an inventory
// strip, all drawn from the world state each frame.

import { FIELD, FONT, NARA, PALETTE, UI_FONT } from './config.js';
import { ITEM_CELL, ITEM_DEW, ITEM_FLASK, ITEM_NAMES, ITEM_SEED, ITEM_WRENCH, ROOM_AIRLOCK, ROOM_CORE, ROOM_GREENHOUSE } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_WIN = 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grain(ctx, seed, w, h, n, color) {
  ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = color;
  let s = seed;
  for (let i = 0; i < n; i += 1) {
    s = (s * 16807) % 2147483647;
    ctx.fillRect((s % w), ((s >> 8) % h), 2, 2);
  }
  ctx.restore();
}

function paintSky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function paintStars(ctx, t) {
  ctx.save();
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 173) % FIELD.width, y = (i * 97) % 260;
    ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t + i);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y, i % 3 === 0 ? 2.5 : 1.4, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function paintFloor(ctx, color, y) {
  ctx.fillStyle = color; ctx.fillRect(0, y, FIELD.width, FIELD.height - y);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, y + 8, 46, 4);
}

// Nara: a young seed-keeper in a teal suit, orange scarf, round helmet with a
// warm visor glow, and a seed satchel on her back. She bobs while she walks.
function drawNara(ctx, x, y, face, walking, t, floating) {
  const bob = walking ? Math.sin(t * 12) * 3 : Math.sin(t * 2) * 1.5;
  const lift = floating ? 14 + Math.sin(t * 1.6) * 8 : 0;
  const top = y - NARA.height + bob - lift;
  ctx.save();
  ctx.translate(x, top);
  if (face < 0) ctx.scale(-1, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, NARA.height - bob + lift, 26, 7, 0, 0, 7); ctx.fill();
  // legs
  ctx.fillStyle = '#2b6f6a';
  ctx.fillRect(-13, 62, 11, 32); ctx.fillRect(3, 62, 11, 32);
  ctx.fillStyle = '#1d4a46';
  ctx.fillRect(-14, 90, 14, 6); ctx.fillRect(2, 90, 14, 6);
  // torso + satchel
  ctx.fillStyle = '#3fa08f'; rr(ctx, -17, 28, 34, 38, 10); ctx.fill();
  ctx.fillStyle = '#c98a3d'; rr(ctx, -26, 34, 12, 24, 5); ctx.fill();
  ctx.fillStyle = '#7fe0a8'; ctx.fillRect(-8, 40, 16, 5);
  // scarf
  ctx.fillStyle = '#ff8c42';
  ctx.fillRect(-16, 24, 32, 9);
  ctx.beginPath(); ctx.moveTo(-12, 33); ctx.lineTo(-20, 52); ctx.lineTo(-6, 50); ctx.closePath(); ctx.fill();
  // arms
  ctx.fillStyle = '#2b6f6a';
  ctx.fillRect(-23, 30, 8, 28); ctx.fillRect(15, 30, 8, 28);
  // helmet
  ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.arc(0, 12, 19, 0, 7); ctx.fill();
  ctx.fillStyle = '#274a5e'; ctx.beginPath(); ctx.arc(4, 12, 13, -1.2, 1.2); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(8, 8, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff8c42'; ctx.fillRect(-19, -4, 38, 4);
  ctx.restore();
}

function drawHotspot(ctx, h, t, done) {
  const pulse = 0.55 + 0.35 * Math.sin(t * 3);
  ctx.save();
  ctx.strokeStyle = done ? 'rgba(127,224,168,0.9)' : `rgba(255,179,71,${pulse})`;
  ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.lineDashOffset = -t * 22;
  rr(ctx, h.x, h.y, h.w, h.h, 14); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(20,26,46,0.85)';
  const label = h.label + (done ? ' ✓' : '');
  ctx.font = `600 15px ${UI_FONT}`;
  const w = ctx.measureText(label).width + 20;
  rr(ctx, h.x + h.w / 2 - w / 2, h.y - 34, w, 26, 13); ctx.fill();
  ctx.fillStyle = done ? '#7fe0a8' : '#ffb347';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, h.x + h.w / 2, h.y - 20);
  ctx.restore();
}

function drawItemIcon(ctx, kind, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  if (kind === ITEM_WRENCH) {
    ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.35); ctx.lineTo(s * 0.25, -s * 0.2); ctx.stroke();
    ctx.fillStyle = '#c9ced6';
    ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.28, s * 0.22, 0, 7); ctx.fill();
    ctx.fillStyle = '#141a2e'; ctx.beginPath(); ctx.arc(s * 0.36, -s * 0.34, s * 0.12, 0, 7); ctx.fill();
  } else if (kind === ITEM_FLASK || kind === ITEM_DEW) {
    ctx.fillStyle = kind === ITEM_DEW ? '#7fe0a8' : 'rgba(200,220,255,0.35)';
    ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.4); ctx.lineTo(s * 0.12, -s * 0.4);
    ctx.lineTo(s * 0.3, s * 0.1); ctx.lineTo(s * 0.22, s * 0.4); ctx.lineTo(-s * 0.22, s * 0.4);
    ctx.lineTo(-s * 0.3, s * 0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8e2d2'; ctx.lineWidth = 2; ctx.stroke();
  } else if (kind === ITEM_SEED) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.42);
    ctx.quadraticCurveTo(s * 0.34, 0, 0, s * 0.42);
    ctx.quadraticCurveTo(-s * 0.34, 0, 0, -s * 0.42); ctx.fill();
    ctx.fillStyle = '#ff8c42'; ctx.beginPath(); ctx.arc(0, 0, s * 0.1, 0, 7); ctx.fill();
  } else if (kind === ITEM_CELL) {
    ctx.fillStyle = '#4fc3f7'; rr(ctx, -s * 0.22, -s * 0.4, s * 0.44, s * 0.8, 6); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-s * 0.22, -s * 0.08, s * 0.44, s * 0.16);
    ctx.fillStyle = '#ffb347'; ctx.fillRect(-s * 0.1, -s * 0.52, s * 0.2, s * 0.14);
  }
  ctx.restore();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = []; let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawAirlock(ctx, world, t) {
  paintSky(ctx, '#2c1e1c', PALETTE.airlockWall, '#1c1210');
  paintStars(ctx, t);
  // Earth through the big round window
  ctx.save();
  ctx.beginPath(); ctx.arc(640, 260, 80, 0, 7); ctx.clip();
  const eg = ctx.createRadialGradient(610, 230, 10, 640, 260, 85);
  eg.addColorStop(0, '#7ec8f7'); eg.addColorStop(0.6, '#2b6cb0'); eg.addColorStop(1, '#123a5e');
  ctx.fillStyle = eg; ctx.fillRect(540, 160, 200, 200);
  ctx.fillStyle = '#7fe0a8'; ctx.beginPath(); ctx.ellipse(620, 240, 34, 12, 0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(670, 285, 26, 9, -0.3, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(640, 260, 84, 0, 7); ctx.stroke();
  // locker
  ctx.fillStyle = '#6b4a3a'; rr(ctx, 96, 300, 150, 200, 8); ctx.fill();
  ctx.fillStyle = '#4a3226'; ctx.fillRect(96, 390, 150, 6);
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(226, 400, 7, 0, 7); ctx.fill();
  // hatch door
  ctx.fillStyle = world.state.flags.hatchOpen ? '#1a2a1a' : '#7a5a3a';
  rr(ctx, 1010, 250, 170, 310, 16); ctx.fill();
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 4; rr(ctx, 1022, 262, 146, 286, 12); ctx.stroke();
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(1150, 405, 12, 0, 7); ctx.fill();
  if (world.state.flags.hatchOpen) { ctx.fillStyle = '#7fe0a8'; ctx.font = `600 20px ${UI_FONT}`; ctx.textAlign = 'center'; ctx.fillText('OPEN', 1095, 410); }
  // control panel
  ctx.fillStyle = '#22304a'; rr(ctx, 330, 330, 130, 110, 8); ctx.fill();
  ctx.fillStyle = '#7fe0a8'; ctx.fillRect(348, 350, 22, 12); ctx.fillStyle = '#e5534b'; ctx.fillRect(378, 350, 22, 12); ctx.fillStyle = '#ffb347'; ctx.fillRect(408, 350, 22, 12);
  ctx.fillStyle = '#a8a28e'; ctx.font = `12px ${UI_FONT}`; ctx.textAlign = 'left'; ctx.fillText('CORE: NO POWER', 348, 395); ctx.fillText('VAULT: SEALED', 348, 414);
  paintFloor(ctx, PALETTE.airlockFloor, FIELD.floorY);
  grain(ctx, 7, FIELD.width, FIELD.height, 260, '#fff');
}

function drawGreenhouse(ctx, world, t) {
  paintSky(ctx, '#16301f', PALETTE.greenWall, '#0f2416');
  // dome ribs
  ctx.strokeStyle = 'rgba(255,233,168,0.25)'; ctx.lineWidth = 5;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath(); ctx.arc(640, FIELD.floorY, 220 + i * 110, Math.PI, 0); ctx.stroke();
  }
  paintStars(ctx, t);
  // workbench + flask
  ctx.fillStyle = '#5a4632'; rr(ctx, 90, 440, 190, 70, 8); ctx.fill();
  ctx.fillStyle = '#7a6248'; ctx.fillRect(90, 440, 190, 10);
  if (!world.state.flags.flaskTaken) drawItemIcon(ctx, ITEM_FLASK, 160, 415, 44);
  // drip pipe
  ctx.strokeStyle = '#8a94a6'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(680, 150); ctx.lineTo(680, 300); ctx.stroke();
  ctx.fillStyle = '#7fe0a8';
  const drip = (t * 40) % 60;
  ctx.beginPath(); ctx.arc(680, 306 + drip, 5, 0, 7); ctx.fill();
  // starflower
  const fx = 985, fy = 520;
  ctx.strokeStyle = world.state.flags.flowerWatered ? '#7fe0a8' : '#5a7a5a'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 10, fy - 80, fx, fy - 130); ctx.stroke();
  ctx.fillStyle = world.state.flags.flowerWatered ? '#7fe0a8' : '#6a8a6a';
  ctx.beginPath(); ctx.ellipse(fx - 24, fy - 30, 26, 10, -0.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + 26, fy - 60, 26, 10, 0.5, 0, 7); ctx.fill();
  const glow = world.state.flags.flowerWatered ? 1 : 0.45;
  ctx.save(); ctx.globalAlpha = glow;
  ctx.fillStyle = '#ffe9a8';
  for (let p = 0; p < 6; p += 1) {
    const a = (p / 6) * Math.PI * 2 + t * 0.3;
    ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 22, fy - 140 + Math.sin(a) * 22, 12, 7, a, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ff8c42'; ctx.beginPath(); ctx.arc(fx, fy - 140, 11, 0, 7); ctx.fill();
  ctx.restore();
  // core door
  ctx.fillStyle = world.state.flags.coreOpen ? '#1a2a1a' : '#2c4a3a';
  rr(ctx, 1120, 240, 130, 320, 16); ctx.fill();
  ctx.strokeStyle = '#7fe0a8'; ctx.lineWidth = 4; rr(ctx, 1132, 252, 106, 296, 12); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(1185, 400, 10, 0, 7); ctx.fill();
  if (world.state.flags.coreOpen) { ctx.fillStyle = '#7fe0a8'; ctx.font = `600 20px ${UI_FONT}`; ctx.textAlign = 'center'; ctx.fillText('OPEN', 1185, 410); }
  paintFloor(ctx, PALETTE.greenFloor, FIELD.floorY);
  grain(ctx, 21, FIELD.width, FIELD.height, 260, '#fff');
}

function drawCore(ctx, world, t) {
  paintSky(ctx, '#10142a', PALETTE.coreWall, '#0a0d1e');
  paintStars(ctx, t);
  const off = world.state.coreGravityOff;
  // floating seed pods and tools when weightless
  const floaters = [
    { x: 420, y: 190, s: 16, ph: 0 }, { x: 820, y: 130, s: 13, ph: 2 },
    { x: 560, y: 300, s: 12, ph: 4 }, { x: 980, y: 210, s: 15, ph: 1 },
  ];
  for (const f of floaters) {
    const fy = off ? f.y + Math.sin(t * 1.2 + f.ph) * 22 : FIELD.floorY - 14;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.moveTo(f.x, fy - f.s); ctx.quadraticCurveTo(f.x + f.s, fy, f.x, fy + f.s);
    ctx.quadraticCurveTo(f.x - f.s, fy, f.x, fy - f.s); ctx.fill();
  }
  // gravity switch (its label is hidden once the vault is open: the win
  // title sits over this part of the room)
  ctx.fillStyle = '#22304a'; rr(ctx, 330, 200, 120, 100, 10); ctx.fill();
  if (!world.state.won) {
    ctx.fillStyle = off ? '#e5534b' : '#7fe0a8';
    ctx.font = `700 17px ${UI_FONT}`; ctx.textAlign = 'center';
    ctx.fillText(off ? 'GRAVITY: OFF' : 'GRAVITY: ON', 390, 235);
    ctx.fillStyle = '#a8a28e'; ctx.font = `12px ${UI_FONT}`; ctx.fillText('press G', 390, 262);
    ctx.fillText('— floating —', 390, 282);
  }
  // power cell (drifts while weightless, rests on a cradle when gravity is on)
  if (!world.state.flags.cellTaken) {
    const cy = off ? 205 + Math.sin(t * 1.4) * 26 : FIELD.floorY - 60;
    ctx.save(); ctx.shadowColor = '#4fc3f7'; ctx.shadowBlur = 18;
    drawItemIcon(ctx, ITEM_CELL, 695, cy, 64); ctx.restore();
  }
  // core socket
  ctx.fillStyle = '#22304a'; rr(ctx, 1010, 330, 150, 130, 10); ctx.fill();
  ctx.strokeStyle = world.state.flags.socketPowered ? '#7fe0a8' : '#4a5468'; ctx.lineWidth = 4;
  rr(ctx, 1026, 346, 118, 98, 8); ctx.stroke();
  if (world.state.flags.socketPowered) {
    ctx.save(); ctx.shadowColor = '#7fe0a8'; ctx.shadowBlur = 16;
    drawItemIcon(ctx, ITEM_CELL, 1085, 395, 52); ctx.restore();
    ctx.fillStyle = '#7fe0a8'; ctx.font = `700 15px ${UI_FONT}`; ctx.textAlign = 'center'; ctx.fillText('POWERED', 1085, 478);
  } else {
    ctx.fillStyle = '#a8a28e'; ctx.font = `13px ${UI_FONT}`; ctx.textAlign = 'center'; ctx.fillText('NO POWER', 1085, 400);
  }
  // vault lever
  ctx.fillStyle = '#5a3b34'; rr(ctx, 120, 380, 110, 80, 8); ctx.fill();
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(175, 380); ctx.lineTo(world.state.flags.socketPowered ? 210 : 140, 300); ctx.stroke();
  ctx.fillStyle = '#e5534b'; ctx.beginPath(); ctx.arc(world.state.flags.socketPowered ? 210 : 140, 300, 12, 0, 7); ctx.fill();
  // vault door glow when powered
  if (world.state.flags.socketPowered) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, 'rgba(127,224,168,0)'); g.addColorStop(1, 'rgba(127,224,168,0.18)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  paintFloor(ctx, PALETTE.coreFloor, FIELD.floorY);
  grain(ctx, 42, FIELD.width, FIELD.height, 260, '#fff');
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = 'rgba(13,18,32,0.88)'; rr(ctx, 24, 12, FIELD.width - 48, 74, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,179,71,0.5)'; ctx.lineWidth = 2; rr(ctx, 24, 12, FIELD.width - 48, 74, 12); ctx.stroke();
  ctx.fillStyle = PALETTE.text; ctx.font = `italic 20px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const lines = wrapText(ctx, world.state.dialogue, FIELD.width - 110);
  lines.forEach((l, i) => ctx.fillText(l, 44, 42 + i * 24));
}

function drawInventory(ctx, world) {
  const y = FIELD.height - 64;
  ctx.fillStyle = 'rgba(13,18,32,0.92)'; ctx.fillRect(0, y, FIELD.width, 64);
  ctx.fillStyle = '#ffb347'; ctx.font = `700 14px ${UI_FONT}`; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, y + 26);
  ctx.fillStyle = PALETTE.muted; ctx.font = `12px ${UI_FONT}`;
  ctx.fillText('click an item to select it', 24, y + 48);
  world.state.inventory.forEach((item, i) => {
    const x = 300 + i * 170;
    ctx.fillStyle = world.state.selected === i ? 'rgba(255,179,71,0.35)' : 'rgba(255,255,255,0.08)';
    rr(ctx, x, y + 8, 156, 48, 10); ctx.fill();
    ctx.strokeStyle = world.state.selected === i ? '#ffb347' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2; rr(ctx, x, y + 8, 156, 48, 10); ctx.stroke();
    drawItemIcon(ctx, item, x + 28, y + 32, 34);
    ctx.fillStyle = PALETTE.text; ctx.font = `600 14px ${UI_FONT}`; ctx.textAlign = 'left';
    ctx.fillText(ITEM_NAMES[item], x + 52, y + 37);
  });
  if (world.state.inventory.length === 0) {
    ctx.fillStyle = PALETTE.muted; ctx.font = `italic 14px ${UI_FONT}`;
    ctx.fillText(world.state.won ? '(the vault is open — every seed safe)' : '(empty — explore the room and take what you need)', 300, y + 37);
  }
}

function drawChrome(ctx, world, t) {
  ctx.fillStyle = PALETTE.text; ctx.font = `700 15px ${UI_FONT}`; ctx.textAlign = 'left';
  ctx.fillText(world.roomName(world.state.room), 28, 116);
  if (world.state.room === ROOM_CORE && !world.state.won) {
    ctx.fillStyle = world.state.coreGravityOff ? '#ff9d9d' : '#7fe0a8';
    ctx.font = `700 15px ${UI_FONT}`; ctx.textAlign = 'right';
    ctx.fillText(world.state.coreGravityOff ? '◉ ZERO-G — things float (press G)' : '◉ GRAVITY ON', FIELD.width - 28, 116);
  }
  ctx.fillStyle = PALETTE.muted; ctx.font = `12px ${UI_FONT}`; ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(world.state.elapsed)}s · ${world.state.moves} moves`, FIELD.width - 28, 138);
}

export function drawWorld(ctx, world, screen, t) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (screen === SCREEN_TITLE) {
    drawAirlock(ctx, world, t);
    drawNara(ctx, world.nara.x, FIELD.floorY, 1, false, t, false);
    ctx.fillStyle = 'rgba(13,18,32,0.72)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffe9a8'; ctx.font = `700 54px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('Nara and the', FIELD.width / 2, 210);
    ctx.fillText('Drifting Seed Vault', FIELD.width / 2, 272);
    ctx.fillStyle = PALETTE.text; ctx.font = `italic 22px ${FONT}`;
    ctx.fillText('A point-and-click adventure in zero gravity', FIELD.width / 2, 322);
    ctx.fillStyle = '#ffb347'; ctx.font = `600 19px ${UI_FONT}`;
    ctx.fillText('Click anywhere — or press Enter — to begin', FIELD.width / 2, 462);
    ctx.fillStyle = PALETTE.muted; ctx.font = `15px ${UI_FONT}`;
    ctx.fillText('Three rooms · a wilted starflower · a floating power cell · one big lever', FIELD.width / 2, 500);
    drawDialogue(ctx, world);
    return;
  }
  if (world.state.room === ROOM_AIRLOCK) drawAirlock(ctx, world, t);
  else if (world.state.room === ROOM_GREENHOUSE) drawGreenhouse(ctx, world, t);
  else drawCore(ctx, world, t);
  const floating = world.state.room === ROOM_CORE && world.state.coreGravityOff;
  drawNara(ctx, world.nara.x, FIELD.floorY, world.nara.face, world.nara.walking, t, floating);
  const doneFor = (h) => {
    if (h.id === 'locker') return world.state.flags.wrenchTaken;
    if (h.id === 'hatch') return world.state.flags.hatchOpen;
    if (h.id === 'workbench') return world.state.flags.flaskTaken;
    if (h.id === 'pipe') return world.state.flags.dewFilled;
    if (h.id === 'flower') return world.state.flags.flowerWatered;
    if (h.id === 'coredoor') return world.state.flags.coreOpen;
    if (h.id === 'cell') return world.state.flags.cellTaken;
    if (h.id === 'socket') return world.state.flags.socketPowered;
    if (h.id === 'lever') return world.state.won;
    return false;
  };
  // Hotspot outlines are hidden once the vault is open: the win panel owns
  // the frame then, and the labels would collide with its big title.
  if (!world.state.won) {
    for (const h of world.hotspotsInRoom(world.state.room)) drawHotspot(ctx, h, t, doneFor(h));
  }
  drawChrome(ctx, world, t);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (screen === SCREEN_WIN || world.state.won) {
    ctx.fillStyle = 'rgba(13,18,32,0.78)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (let i = 0; i < 60; i += 1) {
      const x = (i * 211) % FIELD.width, y = ((i * 137 + t * 30) % 300);
      ctx.fillStyle = i % 3 === 0 ? '#ffe9a8' : i % 3 === 1 ? '#7fe0a8' : '#ffb347';
      ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8'; ctx.font = `700 52px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('The Vault Opens!', FIELD.width / 2, 280);
    ctx.fillStyle = PALETTE.text; ctx.font = `italic 22px ${FONT}`;
    ctx.fillText('A thousand seeds, safe and sleeping. Arka lives again.', FIELD.width / 2, 330);
    ctx.fillStyle = '#7fe0a8'; ctx.font = `600 20px ${UI_FONT}`;
    ctx.fillText(`Finished in ${Math.floor(world.state.elapsed)} seconds · ${world.state.moves} moves — press R to play again`, FIELD.width / 2, 380);
    drawDialogue(ctx, world);
  }
}
