// Nara and the Drifting Seed Vault — the world: three rooms, the hotspot
// puzzle chain, the inventory and the anti-gravity core. No drawing and no
// browser in here: step() advances one fixed step and useHotspot() applies one
// click, so the caller can react without the world knowing about screens.

import { FIELD, LINES, NARA } from './config.js';

export const ROOM_AIRLOCK = 0;
export const ROOM_GREENHOUSE = 1;
export const ROOM_CORE = 2;

export const ITEM_WRENCH = 'wrench';
export const ITEM_FLASK = 'flask';
export const ITEM_DEW = 'dew';
export const ITEM_SEED = 'seed';
export const ITEM_CELL = 'cell';

export const ITEM_NAMES = {
  [ITEM_WRENCH]: 'Magnetic Wrench',
  [ITEM_FLASK]: 'Empty Flask',
  [ITEM_DEW]: 'Flask of Dew',
  [ITEM_SEED]: 'Star Seed',
  [ITEM_CELL]: 'Power Cell',
};

// Each hotspot: id, room, rect, label, and what it does. `needs` is checked
// before `apply` runs; the world answers with a dialogue line either way.
function hotspot(id, room, x, y, w, h, label, hint, needs, apply) {
  return { id, room, x, y, w, h, label, hint, needs, apply };
}

export function createWorld() {
  const nara = { x: 180, y: FIELD.floorY - NARA.height, tx: 180, walking: false, face: 1 };
  const state = {
    room: ROOM_AIRLOCK,
    inventory: [],
    selected: -1,
    dialogue: LINES.intro,
    dialogueT: 0,
    coreGravityOff: false,
    won: false,
    winT: 0,
    elapsed: 0,
    moves: 0,
    floatT: 0,
    flags: {
      wrenchTaken: false, hatchOpen: false,
      flaskTaken: false, dewFilled: false, flowerWatered: false, seedTaken: false,
      coreOpen: false, cellTaken: false, socketPowered: false,
    },
  };

  const spots = [
    hotspot('locker', ROOM_AIRLOCK, 96, 300, 150, 200, 'Rusty Locker', 'Something rattles inside', null, (s) => {
      if (s.flags.wrenchTaken) return 'Nara: "Empty now — just my footprints in the dust."';
      s.flags.wrenchTaken = true; s.inventory.push(ITEM_WRENCH);
      return LINES.lockerEmpty;
    }),
    hotspot('hatch', ROOM_AIRLOCK, 1010, 250, 170, 310, 'Jammed Hatch', 'Leads to the greenhouse', null, (s) => {
      if (s.flags.hatchOpen) { s.room = ROOM_GREENHOUSE; nara.x = 180; nara.tx = 180; return 'Nara: "Into the greenhouse — it smells of rain and green things."'; }
      if (!s.inventory.includes(ITEM_WRENCH)) return LINES.needWrench;
      s.flags.hatchOpen = true;
      return LINES.hatchOpen;
    }),
    hotspot('porthole', ROOM_AIRLOCK, 560, 180, 160, 160, 'Porthole', 'Earth turns below', null, () => LINES.porthole),
    hotspot('panel', ROOM_AIRLOCK, 330, 330, 130, 110, 'Control Panel', 'Blinking status lights', null, () => LINES.panel),
    hotspot('workbench', ROOM_GREENHOUSE, 90, 380, 190, 130, 'Workbench', 'An empty flask waits here', null, (s) => {
      if (s.flags.flaskTaken) return 'Nara: "The bench is tidy now. Tools hung, seeds counted."';
      s.flags.flaskTaken = true; s.inventory.push(ITEM_FLASK);
      return LINES.flaskTaken;
    }),
    hotspot('pipe', ROOM_GREENHOUSE, 620, 150, 120, 180, 'Drip Pipe', 'It weeps cold dew', null, (s) => {
      if (s.flags.dewFilled) return 'Nara: "Still dripping, patient as rain."';
      if (!s.inventory.includes(ITEM_FLASK)) return LINES.needFlask;
      s.flags.dewFilled = true;
      s.inventory.splice(s.inventory.indexOf(ITEM_FLASK), 1, ITEM_DEW);
      return LINES.dewFilled;
    }),
    hotspot('flower', ROOM_GREENHOUSE, 900, 330, 170, 190, 'Starflower', 'Drooping, petals grey', null, (s) => {
      if (s.flags.flowerWatered) {
        if (s.flags.seedTaken) return 'Nara: "It glows softly, happy at last."';
        s.flags.seedTaken = true; s.inventory.push(ITEM_SEED);
        return LINES.seedTaken;
      }
      if (!s.inventory.includes(ITEM_DEW)) return LINES.flowerThirsty;
      s.flags.flowerWatered = true;
      s.inventory.splice(s.inventory.indexOf(ITEM_DEW), 1);
      return LINES.flowerBlooms;
    }),
    hotspot('coredoor', ROOM_GREENHOUSE, 1120, 240, 130, 320, 'Core Door', 'Sealed — wants a star seed', null, (s) => {
      if (s.flags.coreOpen) {
        s.room = ROOM_CORE; nara.x = 180; nara.tx = 180;
        s.dialogue = LINES.coreIntro; s.dialogueT = 0;
        return LINES.coreIntro;
      }
      if (!s.inventory.includes(ITEM_SEED)) return LINES.coreDoorLocked;
      s.flags.coreOpen = true;
      s.inventory.splice(s.inventory.indexOf(ITEM_SEED), 1);
      return LINES.coreDoorOpen;
    }),
    hotspot('cell', ROOM_CORE, 640, 150, 110, 110, 'Power Cell', 'Drifting just out of reach', null, (s) => {
      if (s.flags.cellTaken) return 'Nara: "The cell cradle is empty — the cell is with me now."';
      if (!s.coreGravityOff) return LINES.cellFloatsAway;
      s.flags.cellTaken = true; s.inventory.push(ITEM_CELL);
      return LINES.cellTaken;
    }),
    hotspot('socket', ROOM_CORE, 1010, 330, 150, 130, 'Core Socket', 'Dark — needs a power cell', null, (s) => {
      if (s.flags.socketPowered) return 'Nara: "The core hums, warm and steady."';
      if (!s.inventory.includes(ITEM_CELL)) return LINES.socketNeedsCell;
      if (s.coreGravityOff) return LINES.socketNeedsGravity;
      s.flags.socketPowered = true;
      s.inventory.splice(s.inventory.indexOf(ITEM_CELL), 1);
      return LINES.socketPowered;
    }),
    hotspot('lever', ROOM_CORE, 120, 300, 110, 160, 'Vault Lever', 'Opens the seed vault', null, (s) => {
      if (!s.flags.socketPowered) return LINES.leverEarly;
      s.won = true; s.winT = 0;
      return LINES.win;
    }),
    hotspot('gravswitch', ROOM_CORE, 330, 200, 120, 100, 'Gravity Switch', 'Toggles the chamber gravity', null, (s) => {
      s.coreGravityOff = !s.coreGravityOff;
      return s.coreGravityOff ? LINES.gravityOff : LINES.gravityOn;
    }),
  ];

  function hotspotsInRoom(room) { return spots.filter((h) => h.room === room); }

  function reset() {
    nara.x = 180; nara.tx = 180; nara.walking = false;
    state.room = ROOM_AIRLOCK; state.inventory = []; state.selected = -1;
    state.dialogue = LINES.intro; state.dialogueT = 0;
    state.won = false; state.winT = 0; state.elapsed = 0; state.moves = 0; state.floatT = 0;
    state.coreGravityOff = true; // the core chamber is weightless when you enter it
    for (const k of Object.keys(state.flags)) state.flags[k] = false;
  }

  // One fixed step: walk Nara toward her target, bob the floating objects.
  function step(dt) {
    state.elapsed += dt; state.floatT += dt;
    if (state.dialogueT < 8) state.dialogueT += dt;
    if (state.won) { state.winT += dt; return; }
    const dx = nara.tx - nara.x;
    if (Math.abs(dx) > 4) {
      nara.walking = true; nara.face = dx > 0 ? 1 : -1;
      nara.x += Math.sign(dx) * Math.min(Math.abs(dx), NARA.speed * dt);
    } else nara.walking = false;
  }

  function walkTo(x) { nara.tx = Math.max(60, Math.min(FIELD.width - 60, x)); state.moves += 1; }

  function say(line) { state.dialogue = line; state.dialogueT = 0; }

  // Click a hotspot: Nara walks to it first, then the world answers.
  function useHotspot(id) {
    const h = spots.find((s) => s.id === id && s.room === state.room);
    if (!h || state.won) return;
    walkTo(h.x + h.w / 2);
    say(h.apply(state));
    if (state.inventory.length > 0 && state.selected >= state.inventory.length) state.selected = 0;
  }

  function toggleGravity() {
    if (state.room !== ROOM_CORE || state.won) return;
    state.coreGravityOff = !state.coreGravityOff;
    say(state.coreGravityOff ? LINES.gravityOff : LINES.gravityOn);
  }

  function selectSlot(i) { state.selected = state.inventory[i] ? i : -1; }

  function roomName(room) {
    return room === ROOM_AIRLOCK ? 'Airlock — Docking Bay' : room === ROOM_GREENHOUSE ? 'Greenhouse Dome' : 'Zero-G Core Chamber';
  }

  reset();
  return { state, nara, spots, hotspotsInRoom, reset, step, walkTo, say, useHotspot, toggleGravity, selectSlot, roomName };
}
