# tendril

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/drfellingood/tendril/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/drfellingood/tendril/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**TENDRIL** is an original, cosy gardening game for the desktop browser: four raised beds, three seasons of ten days, and a Harvest Fair at the end of the year.

- **Plant, water, sleep.** Watered plants grow overnight. Wet soil stays moist for nights (the blue drops on each tile); two dry nights and a plant wilts.
- **Six crops on different schedules:** radish (3 days), pea (5, then regrows every 2), carrot (5), tomato (6, regrows every 2), sunflower (8) and pumpkin (9). Each grows only in its own seasons, and fades when a new season it does not like begins.
- **Soil that remembers:** every harvest uses up a little fertility (the brown pips); compost restores it, and crops picked from the richest soil earn a gold star and sell for half again.
- **A market that moves:** prices rise and fall day to day; the basket keeps until you choose to sell.
- **The calendar** shows the season, today and the rain forecast; rain waters every bed for free.

Controls: click a tile to use the tool in hand. **1** plant, **2** water, **3** pick, **4** compost; **Q/E** change seed; click the **well** (or **R**) to refill the can; **S** sells the basket; **N** sleeps to the next day; **M** mutes.

Everything is drawn and sounded in code (canvas and Web Audio) under `game/src/`: no libraries, no asset files.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

The screenshots come from the game itself: with `serve.ts` running, `node shoot.ts` renders the staged scenes in `shots.json` in headless Chrome.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
