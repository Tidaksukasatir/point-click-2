// Nara and the Drifting Seed Vault — the entry point: boots the canvas, runs
// the fixed-step loop, wires input to the world, and draws every frame. The
// game is plain static files a desktop browser loads offline (game/index.html
// and its ES modules, no library and no network request).
//
// ?shot=start|play|end stages a fixed scene for screenshots; without it the
// game starts at the title screen and plays from the beginning.

import { BEST_KEY, FIELD, LINES, STEP } from './config.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { drawWorld, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';
import { sound } from './sound.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const world = createWorld();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let screen = SCREEN_TITLE;
if (shot) screen = stageShot(shot, world).screen;

let last = performance.now();
let acc = 0;
let best = null;
try { best = Number(localStorage.getItem(BEST_KEY)); } catch { best = null; }
if (!Number.isFinite(best)) best = null;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
}

function say(line) {
  world.say(line);
  if (status) status.textContent = line;
}

function beginPlay() {
  if (screen === SCREEN_TITLE) {
    screen = SCREEN_PLAY;
    say(LINES.walkHint);
    sound.click();
  }
}

function useHotspot(id) {
  if (screen !== SCREEN_PLAY) { beginPlay(); return; }
  const before = world.state.inventory.length;
  const wasWon = world.state.won;
  world.useHotspot(id);
  const line = world.state.dialogue;
  if (status) status.textContent = line;
  if (world.state.won && !wasWon) {
    screen = SCREEN_WIN;
    sound.win();
    const secs = Math.floor(world.state.elapsed);
    if (best === null || secs < best) {
      best = secs;
      try { localStorage.setItem(BEST_KEY, String(secs)); } catch { /* private mode */ }
    }
  } else if (world.state.inventory.length > before) sound.take();
  else if (/open|power|bloom|fits/i.test(line)) sound.unlock();
  else sound.click();
}

const input = createInput(canvas, {
  hotspots: () => (screen === SCREEN_PLAY ? world.hotspotsInRoom(world.state.room) : []),
  inventory: () => world.state.inventory,
  onClickStart: () => {
    if (screen === SCREEN_TITLE) { beginPlay(); return true; }
    if (screen === SCREEN_WIN) return true;
    return false;
  },
  onHotspot: (id) => useHotspot(id),
  onWalk: (x) => { if (screen === SCREEN_PLAY) world.walkTo(x); },
  onSelectSlot: (i) => { world.selectSlot(i); sound.click(); },
  onFocus: (id) => { if (status) status.textContent = `Hotspot: ${id}. Press Enter to use it.`; },
  onEnter: () => {
    if (screen === SCREEN_TITLE) { beginPlay(); return true; }
    return false;
  },
  onGravity: () => {
    if (screen !== SCREEN_PLAY) return;
    world.toggleGravity();
    if (status) status.textContent = world.state.dialogue;
    sound.gravity();
  },
  onRestart: () => {
    world.reset();
    screen = SCREEN_TITLE;
    say(LINES.intro);
  },
});

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    world.step(STEP);
    acc -= STEP;
  }
  if (screen === SCREEN_PLAY) {
    const d = input.heldDirection();
    if (d !== 0) {
      // Steer by setting the walk target directly: walkTo() counts a move,
      // and holding a key must not inflate the move counter every frame.
      world.nara.tx = Math.max(60, Math.min(FIELD.width - 60, world.nara.x + d * 5));
    }
  }
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  drawWorld(ctx, world, screen, now / 1000);
  // Signal for screenshot tooling: the first painted frame is ready.
  window.__shotReady = true;
  requestAnimationFrame(frame);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
if (status) status.textContent = world.state.dialogue;
requestAnimationFrame(frame);
