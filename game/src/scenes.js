// The screenshot scenes behind ?shot=<name>: each plays the real rules forward with the
// gardener to a given day, then stages the moment (the tool in hand, the cursor, a pour),
// so the same scene always gives the same frame.
import { TILE } from './config.js';
import { doChores, playUntil, settleEffects } from './gardener.js';
import { createGarden, harvestTile, isRipe, sellHarvest, water } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_FAIR = 'fair';

/** Find a tile matching `test`, else the first tile. */
function find(garden, test) {
  return garden.tiles.find(test) ?? garden.tiles[0];
}

const SCENES = {
  // Late summer, watering: beds at every stage with ripe tomatoes, a full basket, the can pouring.
  summer: () => {
    const garden = createGarden();
    playUntil(garden, 17);
    playUntil(garden, 19, false);
    doChores(garden, { sell: false, pick: false });
    const target = find(garden, (t) => t.crop !== null && !isRipe(t.crop) && t.bed === 1 && t.row === 1);
    target.water = 0;
    water(garden, target);
    garden.tool = 'water';
    settleEffects(garden, 0);
    return { garden, screen: SCREEN_PLAY, cursor: { x: target.x + TILE / 2 + 22, y: target.y + 6 }, time: 0.25 };
  },
  // Spring's first harvest: radishes ripe, two already picked into the basket.
  spring: () => {
    const garden = createGarden();
    playUntil(garden, 4);
    doChores(garden, { sell: false, pick: false });
    const ripe = garden.tiles.filter((t) => isRipe(t.crop));
    for (const tile of ripe.slice(0, 2)) harvestTile(garden, tile);
    garden.tool = 'harvest';
    const next = ripe[2] ?? garden.tiles[0];
    settleEffects(garden, 2);
    return { garden, screen: SCREEN_PLAY, cursor: { x: next.x + TILE / 2, y: next.y + TILE / 2 }, time: 0.6 };
  },
  // Autumn: carrots and sunflowers ripe, pumpkins coming, a pumpkin seed in hand.
  autumn: () => {
    const garden = createGarden();
    playUntil(garden, 26);
    playUntil(garden, 28, false);
    doChores(garden, { sell: false, pick: false });
    garden.tool = 'seed';
    garden.seed = 'pumpkin';
    const spot = find(garden, (t) => t.crop === null);
    settleEffects(garden, 0);
    return { garden, screen: SCREEN_PLAY, cursor: { x: spot.x + TILE / 2, y: spot.y + TILE / 2 }, time: 1.4 };
  },
  title: () => {
    const garden = createGarden();
    playUntil(garden, 14);
    settleEffects(garden, 0);
    return { garden, screen: SCREEN_TITLE, cursor: null, time: 2 };
  },
  fair: () => {
    const garden = createGarden();
    playUntil(garden, 99);
    sellHarvest(garden);
    settleEffects(garden, 0);
    return { garden, screen: SCREEN_FAIR, cursor: null, time: 3 };
  },
};

/** The staged garden, screen, cursor and clock for scene `name` (unknown names give the title). */
export function stageScene(name) {
  return (SCENES[name] ?? SCENES.title)();
}
