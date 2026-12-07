// The screenshot scenes behind ?shot=start|play|end. Each one sets the real
// world to a fixed, honest state — the same states a player reaches by
// playing — so the frame is what the game really looks like, and the same
// shot always gives the same frame. Start is the title over the airlock,
// play is mid-puzzle in the greenhouse with two objects in the inventory and
// a dialogue line showing, end is the vault opening in the core chamber.

import { LINES } from './config.js';
import { ITEM_DEW, ITEM_WRENCH, ROOM_CORE, ROOM_GREENHOUSE } from './world.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    world.state.room = ROOM_GREENHOUSE;
    world.nara.x = 560; world.nara.tx = 560; world.nara.face = 1;
    world.state.flags.wrenchTaken = true;
    world.state.flags.hatchOpen = true;
    world.state.flags.flaskTaken = true;
    world.state.flags.dewFilled = true;
    world.state.inventory = [ITEM_WRENCH, ITEM_DEW];
    world.state.selected = 1;
    world.state.elapsed = 74;
    world.state.moves = 9;
    world.state.dialogue = LINES.dewFilled;
    world.state.dialogueT = 0;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    world.state.room = ROOM_CORE;
    world.nara.x = 420; world.nara.tx = 420; world.nara.face = 1;
    world.state.flags.wrenchTaken = true;
    world.state.flags.hatchOpen = true;
    world.state.flags.flaskTaken = true;
    world.state.flags.dewFilled = true;
    world.state.flags.flowerWatered = true;
    world.state.flags.seedTaken = true;
    world.state.flags.coreOpen = true;
    world.state.flags.cellTaken = true;
    world.state.flags.socketPowered = true;
    world.state.coreGravityOff = false;
    world.state.elapsed = 196;
    world.state.moves = 21;
    world.state.won = true;
    world.state.winT = 0.5;
    world.state.dialogue = LINES.win;
    world.state.dialogueT = 0;
    return { screen: SCREEN_WIN };
  }
  world.state.dialogue = LINES.intro;
  return { screen: SCREEN_TITLE };
}
