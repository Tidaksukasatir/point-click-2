// Nara and the Drifting Seed Vault — every tuning number, colour and line of
// dialogue in one place. The playfield is a fixed 1280x720 logical area; the
// renderer scales it to the window, so no rule below depends on screen size.
// The scene is a derelict orbital seed vault: a rust-red airlock, a green
// greenhouse dome, and a zero-gravity core chamber where things float.

export const FIELD = { width: 1280, height: 720, floorY: 560 };

export const STEP = 1 / 60;

export const NARA = { width: 46, height: 96, speed: 260 };

export const PALETTE = {
  backdrop: '#0d1220',
  airlockWall: '#5a3b34',
  airlockFloor: '#3a2a28',
  greenWall: '#274a33',
  greenFloor: '#1d3325',
  coreWall: '#232a4a',
  coreFloor: '#181d33',
  panel: '#141a2e',
  text: '#f4ead8',
  muted: '#a8a28e',
  accent: '#ffb347',
  glow: '#7fe0a8',
  star: '#ffe9a8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const BEST_KEY = 'seed-vault.best-seconds';

// All of Nara's spoken lines, in one place so the dialogue stays consistent.
export const LINES = {
  intro: 'Nara: "The vault Arka has drifted silent for years. My seeds are inside — I have to wake her up."',
  lockerEmpty: 'Nara: "Just dust and old ration bars. Wait — a magnetic wrench!"',
  needWrench: 'Nara: "The hatch is jammed solid. I need a tool — something magnetic, maybe."',
  hatchOpen: 'Nara: "There! The wrench bites — the hatch sighs open. The greenhouse smells of rain."',
  porthole: 'Nara: "Earth turns below, blue and patient. One day these seeds will go home."',
  panel: 'Nara: "The panel blinks: GREENHOUSE — OK. CORE — NO POWER. VAULT — SEALED."',
  flaskTaken: 'Nara: "An empty flask. The drip pipe over there still weeps dew."',
  needFlask: 'Nara: "The pipe drips, but I have nothing to catch it in."',
  dewFilled: 'Nara: "Dew, cool as morning. The starflower will drink well."',
  flowerThirsty: 'Nara: "The starflower droops, petals grey. It needs water — real water."',
  flowerBlooms: 'Nara: "Look! It drinks, it glows — and opens a star seed, warm as a coal."',
  seedTaken: 'Nara: "A star seed! The core door only opens for one of these."',
  coreDoorLocked: 'Nara: "The core door wants a star seed. The flower must hold one."',
  coreDoorOpen: 'Nara: "The seed fits! The door spirals open — and everything inside is floating."',
  coreIntro: 'Nara: "Zero gravity! The power cell drifts just out of reach. I need the gravity OFF to catch it… then ON to seat it."',
  gravityOff: 'Nara: "Gravity OFF — everything floats! Now I can reach the drifting cell."',
  gravityOn: 'Nara: "Gravity ON — things settle. The socket will hold the cell now."',
  cellTaken: 'Nara: "Got it! The power cell hums in my hand."',
  cellFloatsAway: 'Nara: "It slips away in the float — I have to switch the gravity off first."',
  socketNeedsCell: 'Nara: "The socket is dark. It needs a power cell, seated while gravity holds."',
  socketNeedsGravity: 'Nara: "The cell will not seat while everything floats. Gravity ON, then slot it in."',
  socketPowered: 'Nara: "Power flows! The core wakes, lights blooming down the hall."',
  leverReady: 'Nara: "One pull of the big lever and the vault opens. Here we go!"',
  leverEarly: 'Nara: "The lever is dead. The core has no power yet."',
  win: 'Nara: "The vault opens — a thousand seeds, safe and sleeping. Arka lives again. We did it!"',
  walkHint: 'Click a glowing hotspot to use it. Arrow keys walk, G toggles gravity, Tab picks a hotspot.',
};
