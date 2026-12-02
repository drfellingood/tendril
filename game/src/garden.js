// The rules of Tendril: the garden state and every action a player can take on it
// (plant, water, refill, harvest, compost, buy, sell) and what happens overnight.
// Each action returns { ok, text, sound } so the UI and audio can answer at once.
import { BED, BEDS, CAN, CROPS, SHOP, SOIL, TILE, YEAR_DAYS } from './config.js';
import { dateLabel, isRainDay, seasonOf, startsSeason } from './calendar.js';
import { priceOf } from './market.js';

/** A new year: day 1 of Spring, starter coins and seeds, every tile bare. */
export function createGarden() {
  const tiles = [];
  BEDS.forEach((bed, b) => {
    for (let row = 0; row < BED.rows; row += 1) {
      for (let col = 0; col < BED.cols; col += 1) {
        tiles.push({ bed: b, col, row, x: bed.x + col * TILE, y: bed.y + row * TILE, water: 0, fertility: SOIL.startFertility, crop: null });
      }
    }
  });
  const seeds = {};
  const harvest = {};
  for (const kind of Object.keys(CROPS)) {
    seeds[kind] = SHOP.startSeeds[kind] ?? 0;
    harvest[kind] = { n: 0, gold: 0 };
  }
  return {
    day: 1,
    coins: SHOP.startCoins,
    earned: 0,
    tool: 'seed',
    seed: 'radish',
    can: CAN.capacity,
    compost: 2,
    seeds,
    harvest,
    tiles,
    shipped: {},
    floats: [],
    drops: [],
    pour: 0,
    news: 'A fresh year. Plant radishes, water them, sleep.',
    over: false,
  };
}

/** The tile under field point (x, y), or null. */
export function tileAt(garden, x, y) {
  for (const t of garden.tiles) if (x >= t.x && x < t.x + TILE && y >= t.y && y < t.y + TILE) return t;
  return null;
}

/** Growth stage 0..4 of a crop: 0 seed, 1 sprout, 2 leafy, 3 budding, 4 ripe. */
export function stageOf(crop) {
  const spec = CROPS[crop.kind];
  if (crop.growth >= spec.days) return 4;
  return Math.min(3, Math.floor((crop.growth / spec.days) * 4));
}

export function isRipe(crop) {
  return crop !== null && !crop.wilted && crop.growth >= CROPS[crop.kind].days;
}

function floatText(garden, x, y, text, colour) {
  garden.floats.push({ x, y, text, colour, life: 1.2 });
}

const ok = (text, sound) => ({ ok: true, text, sound });
const no = (text) => ({ ok: false, text, sound: 'nope' });

export function plant(garden, tile) {
  const kind = garden.seed;
  const spec = CROPS[kind];
  if (tile.crop !== null) return no('That spot is taken.');
  if (garden.seeds[kind] <= 0) return no(`No ${spec.name} seeds. Buy some in the panel.`);
  if (!spec.seasons.includes(seasonOf(garden.day))) return no(`${spec.name} will not grow in this season.`);
  garden.seeds[kind] -= 1;
  tile.crop = { kind, growth: 0, thirst: 0, wilted: false, harvests: 0 };
  floatText(garden, tile.x + TILE / 2, tile.y + 8, spec.name, '#3d2a1a');
  return ok(`Planted ${spec.name}.`, 'plant');
}

export function water(garden, tile) {
  if (garden.can <= 0) return no('The can is empty. Click the well to refill.');
  if (tile.water >= SOIL.maxWater) return no('That soil is soaked already.');
  garden.can -= 1;
  tile.water = Math.min(SOIL.maxWater, tile.water + SOIL.pour);
  garden.pour = 0.45;
  for (let i = 0; i < 10; i += 1) {
    garden.drops.push({ x: tile.x + 10 + ((i * 37) % 44), y: tile.y + 6 + ((i * 23) % 30), vy: 60 + i * 9, life: 0.5 + (i % 4) * 0.08 });
  }
  return ok('Watered.', 'water');
}

export function refill(garden) {
  if (garden.can === CAN.capacity) return no('The can is full.');
  garden.can = CAN.capacity;
  return ok('Filled the can at the well.', 'refill');
}

export function harvestTile(garden, tile) {
  const crop = tile.crop;
  if (crop === null) return no('Nothing to harvest here.');
  if (crop.wilted) {
    tile.crop = null;
    return ok('Cleared a wilted plant.', 'clear');
  }
  const spec = CROPS[crop.kind];
  if (!isRipe(crop)) return no(`${spec.name} needs ${Math.ceil(spec.days - crop.growth)} more watered night(s).`);
  const gold = tile.fertility >= SOIL.maxFertility;
  garden.harvest[crop.kind].n += 1;
  if (gold) garden.harvest[crop.kind].gold += 1;
  tile.fertility = Math.max(0, tile.fertility - 1);
  crop.harvests += 1;
  if (spec.regrow > 0) crop.growth = spec.days - spec.regrow;
  else tile.crop = null;
  floatText(garden, tile.x + TILE / 2, tile.y + 6, gold ? `★ ${spec.name}` : `+1 ${spec.name}`, gold ? '#b37a00' : '#2f6b2a');
  return ok(`Harvested ${spec.name}${gold ? ' (gold star!)' : ''}.`, 'harvest');
}

export function compostTile(garden, tile) {
  if (garden.compost <= 0) return no('No compost left. Buy a sack in the panel.');
  if (tile.fertility >= SOIL.maxFertility) return no('That soil is as rich as it gets.');
  garden.compost -= 1;
  tile.fertility = Math.min(SOIL.maxFertility, tile.fertility + SOIL.compostGain);
  floatText(garden, tile.x + TILE / 2, tile.y + 8, 'rich soil', '#5a3a1a');
  return ok('Worked compost into the soil.', 'compost');
}

export function buySeed(garden, kind) {
  const spec = CROPS[kind];
  if (garden.coins < spec.seed) return no(`${spec.name} seeds cost ${spec.seed}c.`);
  garden.coins -= spec.seed;
  garden.seeds[kind] += 1;
  return ok(`Bought a ${spec.name} seed.`, 'coin');
}

export function buyCompost(garden) {
  if (garden.coins < SHOP.compost) return no(`Compost costs ${SHOP.compost}c.`);
  garden.coins -= SHOP.compost;
  garden.compost += 1;
  return ok('Bought a sack of compost.', 'coin');
}

/** The value of everything in the harvest basket at today's prices (gold stars pay half again). */
export function basketValue(garden) {
  let total = 0;
  for (const [kind, h] of Object.entries(garden.harvest)) {
    const p = priceOf(kind, garden.day);
    total += h.n * p + Math.round(h.gold * p * SOIL.goldBonus);
  }
  return total;
}

/** Sell the whole basket (or just `kind`) at today's prices. */
export function sellHarvest(garden, kind = null) {
  let total = 0;
  for (const [k, h] of Object.entries(garden.harvest)) {
    if (kind !== null && k !== kind) continue;
    if (h.n === 0) continue;
    const p = priceOf(k, garden.day);
    total += h.n * p + Math.round(h.gold * p * SOIL.goldBonus);
    garden.shipped[k] = (garden.shipped[k] ?? 0) + h.n;
    h.n = 0;
    h.gold = 0;
  }
  if (total === 0) return no('The basket is empty.');
  garden.coins += total;
  garden.earned += total;
  return ok(`Sold for ${total}c.`, 'sell');
}

/**
 * Night falls: watered plants grow and drink, dry ones grow thirsty and may wilt, bare soil
 * dries, then morning brings the next day (rain, a new season, or the Harvest Fair).
 * Returns the morning news line.
 */
export function endDay(garden) {
  let grew = 0;
  let wilted = 0;
  for (const tile of garden.tiles) {
    const crop = tile.crop;
    if (crop !== null && !crop.wilted) {
      if (tile.water > 0) {
        if (!isRipe(crop)) {
          crop.growth += tile.fertility > 0 ? 1 : SOIL.poorGrowth;
          grew += 1;
        }
        tile.water -= 1;
        crop.thirst = 0;
      } else {
        crop.thirst += 1;
        if (crop.thirst >= SOIL.thirstLimit) {
          crop.wilted = true;
          wilted += 1;
        }
      }
    } else {
      tile.water = Math.max(0, tile.water - 1);
    }
  }
  garden.day += 1;
  if (garden.day > YEAR_DAYS) {
    garden.over = true;
    garden.day = YEAR_DAYS;
    const fair = sellHarvest(garden);
    garden.news = fair.ok ? `The Harvest Fair! Your basket ${fair.text.toLowerCase()}` : 'The Harvest Fair! The year is done.';
    return garden.news;
  }
  const parts = [`${dateLabel(garden.day)}.`];
  if (grew > 0) parts.push(`${grew} plant${grew === 1 ? '' : 's'} grew.`);
  if (wilted > 0) parts.push(`${wilted} wilted from thirst.`);
  if (startsSeason(garden.day)) {
    let lost = 0;
    for (const tile of garden.tiles) {
      if (tile.crop !== null && !tile.crop.wilted && !CROPS[tile.crop.kind].seasons.includes(seasonOf(garden.day))) {
        tile.crop.wilted = true;
        lost += 1;
      }
    }
    parts.push(lost > 0 ? `A new season: ${lost} out-of-season plant${lost === 1 ? '' : 's'} faded.` : 'A new season begins.');
  }
  if (isRainDay(garden.day)) {
    for (const tile of garden.tiles) tile.water = SOIL.maxWater;
    parts.push('Rain soaked every bed.');
  }
  garden.news = parts.join(' ');
  return garden.news;
}

/** Age the floating texts, water drops and the pour animation by dt seconds. */
export function stepEffects(garden, dt) {
  garden.pour = Math.max(0, garden.pour - dt);
  garden.floats = garden.floats.filter((f) => (f.life -= dt) > 0);
  for (const f of garden.floats) f.y -= 30 * dt;
  garden.drops = garden.drops.filter((d) => (d.life -= dt) > 0);
  for (const d of garden.drops) d.y += d.vy * dt;
}
