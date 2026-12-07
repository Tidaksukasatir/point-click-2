# Nara and the Drifting Seed Vault

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Tidaksukasatir/point-click-2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Tidaksukasatir/point-click-2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point-and-click adventure that runs in a desktop browser from
static files, with no network. Nara, a young seed-keeper, boards the derelict
orbital seed vault **Arka** to wake it up before its thousand sleeping seeds
are lost. Three painted rooms, a logical puzzle chain, a wilted starflower,
and a zero-gravity core chamber where everything floats.

## How to play

- **Mouse:** click a glowing hotspot to use it, click the floor to walk there,
  click an inventory slot to select it.
- **Keyboard:** arrow keys / A D walk, **Tab** cycles hotspots, **Enter** uses
  the focused one, **G** toggles gravity in the core chamber, **1–5** pick an
  inventory slot, **R** restarts.
- **Goal:** wake the vault. Open the jammed hatch, water the starflower,
  catch the drifting power cell in zero gravity, seat it in the core, and pull
  the vault lever.

## The rooms & the puzzle chain

1. **Airlock — Docking Bay.** Take the **Magnetic Wrench** from the rusty
   locker, use it on the jammed hatch to open the way to the greenhouse.
2. **Greenhouse Dome.** Take the **Empty Flask** from the workbench, fill it
   at the drip pipe (**Flask of Dew**), water the starflower — it blooms and
   gives a **Star Seed**, which opens the core door.
3. **Zero-G Core Chamber (anti-gravity).** The chamber is weightless when you
   enter: seed pods, tools and the **Power Cell** drift and bob. Press **G**
   (or the Gravity Switch) to toggle gravity. Catch the cell while gravity is
   **OFF**, then switch gravity **ON** so the cell seats in the core socket,
   power the core, and pull the vault lever to win.

## Anti-gravity mechanic

The core chamber starts in zero-G: the power cell and loose objects float with
a slow bob, Nara herself hovers, and the cell cannot be grabbed while gravity
holds it out of reach on its cradle — nor seated while everything floats.
The puzzle forces both states: gravity **OFF** to catch the drifting cell,
gravity **ON** to seat it. The gravity indicator, the floating objects and
Nara's hover all show the current state on screen.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

Screenshot scenes: `?shot=start`, `?shot=play`, `?shot=end`.

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot + loop
- `game/src/config.js` — tuning, palette, dialogue
- `game/src/world.js` — rooms, hotspots, puzzle chain, inventory, gravity
- `game/src/render.js` — all painted canvas art (no image files)
- `game/src/input.js` — mouse + keyboard
- `game/src/shots.js` — the `?shot=` screenshot scenes
- `game/src/sound.js` — synthesized WebAudio blips, no audio files
- `main.ts` — hands the game in; `vendor/makefun-game.ts` — the kit library
