// A simple gardener that plays a day by the real rules: picks what is ripe, clears what
// wilted, composts tired soil, buys seeds the season rewards, plants every free tile,
// waters what is dry, and sells when prices are good. The screenshot scenes use it.
import { CAN, CROPS, SOIL } from './config.js';
import { isRainDay, seasonOf } from './calendar.js';
import {
  buyCompost, buySeed, compostTile, endDay, harvestTile, isRipe, plant, refill, sellHarvest, water,
} from './garden.js';
import { priceOf } from './market.js';

/** What the gardener plants in each season, in order of preference. */
const PLAN = [
  ['radish', 'carrot', 'pea'],
  ['tomato', 'sunflower', 'pea'],
  ['pumpkin', 'carrot', 'sunflower'],
];

function seedFor(garden, index) {
  const plan = PLAN[seasonOf(garden.day)];
  return plan[index % plan.length];
}

/** Coins the gardener keeps back when buying seeds ahead. */
const RESERVE = 60;

/**
 * Play out one day's chores (no sleep). Options: `limit` caps how many tiles it plants;
 * `sell` false keeps the harvest in the basket; `pick` false leaves ripe crops standing.
 */
export function doChores(garden, { limit = Infinity, sell = true, pick = true } = {}) {
  for (const tile of garden.tiles) {
    if (tile.crop === null) continue;
    if (tile.crop.wilted || (pick && isRipe(tile.crop))) harvestTile(garden, tile);
  }
  for (const tile of garden.tiles) {
    if (tile.fertility === 0 && tile.crop === null) {
      if (garden.compost === 0) buyCompost(garden);
      compostTile(garden, tile);
    }
  }
  let planted = 0;
  garden.tiles.forEach((tile, i) => {
    if (tile.crop !== null || planted >= limit) return;
    const kind = seedFor(garden, i + tile.bed);
    if (!CROPS[kind].seasons.includes(seasonOf(garden.day))) return;
    // Avoid planting what cannot ripen before its season ends.
    if (garden.seeds[kind] === 0) buySeed(garden, kind);
    garden.seed = kind;
    if (plant(garden, tile).ok) planted += 1;
  });
  if (!isRainDay(garden.day)) {
    for (const tile of garden.tiles) {
      if (tile.crop === null || tile.crop.wilted || tile.water >= SOIL.pour) continue;
      if (garden.can === 0) refill(garden);
      water(garden, tile);
    }
  }
  if (garden.can < CAN.capacity / 2) refill(garden);
  if (sell) {
    for (const [kind, h] of Object.entries(garden.harvest)) {
      if (h.n > 0 && priceOf(kind, garden.day) >= CROPS[kind].price) sellHarvest(garden, kind);
    }
  }
  // Keep a few seeds of this season's crops in the pouch, and some coins in hand.
  for (const kind of PLAN[seasonOf(garden.day)]) {
    while (garden.seeds[kind] < 3 && garden.coins - CROPS[kind].seed >= RESERVE) buySeed(garden, kind);
  }
}

/** Run whole days (chores, then sleep) until `day` begins, or the year ends. */
export function playUntil(garden, day, sell = true) {
  while (garden.day < day && !garden.over) {
    doChores(garden, { sell });
    endDay(garden);
  }
}

/** Keep only the latest floating texts and water drops, as a moment of play would show them. */
export function settleEffects(garden, floats = 2) {
  garden.floats = floats > 0 ? garden.floats.slice(-floats) : [];
  garden.drops = garden.drops.slice(-10);
}
