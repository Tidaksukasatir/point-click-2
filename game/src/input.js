// Nara and the Drifting Seed Vault — input: the mouse and the keyboard, both
// answering at once. A click on a hotspot uses it; a click on the floor walks
// Nara there; a click on an inventory slot selects it. Arrow keys walk, Tab
// cycles the hotspots, Enter uses the focused one, G toggles gravity in the
// core chamber, R restarts, and 1-5 pick an inventory slot.

import { FIELD } from './config.js';

export function createInput(canvas, hooks) {
  const keys = new Set();
  let hover = null;
  let focusIndex = -1;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function hitHotspot(x, y) {
    const spots = hooks.hotspots();
    for (let i = spots.length - 1; i >= 0; i -= 1) {
      const h = spots[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function hitInventory(x, y) {
    if (y < FIELD.height - 64) return -1;
    const inv = hooks.inventory();
    for (let i = 0; i < inv.length; i += 1) {
      const sx = 300 + i * 170;
      if (x >= sx && x <= sx + 156 && y >= FIELD.height - 56 && y <= FIELD.height - 8) return i;
    }
    return -1;
  }

  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    if (hooks.onClickStart(p)) return;
    const slot = hitInventory(p.x, p.y);
    if (slot >= 0) { hooks.onSelectSlot(slot); return; }
    const h = hitHotspot(p.x, p.y);
    if (h) { hooks.onHotspot(h.id); return; }
    hooks.onWalk(p.x);
  });

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    hover = hitHotspot(p.x, p.y);
    canvas.style.cursor = hover || hitInventory(p.x, p.y) >= 0 ? 'pointer' : 'default';
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.key.toLowerCase());
    const spots = hooks.hotspots();
    if (event.key === 'Tab') {
      event.preventDefault();
      if (spots.length === 0) return;
      focusIndex = (focusIndex + 1) % spots.length;
      hooks.onFocus(spots[focusIndex].id);
    } else if (event.key === 'Enter') {
      if (hooks.onEnter()) return;
      if (focusIndex >= 0 && spots[focusIndex]) hooks.onHotspot(spots[focusIndex].id);
    } else if (event.key.toLowerCase() === 'g') hooks.onGravity();
    else if (event.key.toLowerCase() === 'r') hooks.onRestart();
    else if (/^[1-5]$/.test(event.key)) hooks.onSelectSlot(Number(event.key) - 1);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

  // Held arrow keys steer Nara every frame; the main loop reads this.
  function heldDirection() {
    let d = 0;
    if (keys.has('arrowleft') || keys.has('a')) d -= 1;
    if (keys.has('arrowright') || keys.has('d')) d += 1;
    return d;
  }

  return { heldDirection, get hover() { return hover; }, get focusIndex() { return focusIndex; } };
}
