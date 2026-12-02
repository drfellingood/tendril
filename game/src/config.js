// Every tuning number of Tendril in one place: the crops, the seasons, the soil rules,
// the shop, the screen layout and the palette.

export const FIELD = { width: 1280, height: 720 };

/** Three seasons of ten days; the year ends after the last one with the Harvest Fair. */
export const SEASONS = [
  { name: 'Spring', colour: '#7ccf6a', sky: '#dff3d0', rainDays: [2, 6, 9] },
  { name: 'Summer', colour: '#f2b33d', sky: '#fff0c8', rainDays: [4, 8] },
  { name: 'Autumn', colour: '#d9733b', sky: '#f7dfc6', rainDays: [1, 5, 7, 10] },
];
export const DAYS_PER_SEASON = 10;
export const YEAR_DAYS = SEASONS.length * DAYS_PER_SEASON;

/**
 * The crops. days: watered days from seed to ripe. regrow: days to ripen again after a
 * harvest (0 = the plant is used up). seasons: indexes into SEASONS it grows in; it wilts
 * when a season it does not grow in begins. seed: shop price; price: base sale price.
 */
export const CROPS = {
  radish: { name: 'Radish', days: 3, regrow: 0, seasons: [0], seed: 10, price: 28, colour: '#e2435f' },
  pea: { name: 'Pea', days: 5, regrow: 2, seasons: [0, 1], seed: 22, price: 20, colour: '#79c94b' },
  carrot: { name: 'Carrot', days: 5, regrow: 0, seasons: [0, 2], seed: 16, price: 52, colour: '#f28a2e' },
  tomato: { name: 'Tomato', days: 6, regrow: 2, seasons: [1], seed: 32, price: 34, colour: '#e8412f' },
  sunflower: { name: 'Sunflower', days: 8, regrow: 0, seasons: [1, 2], seed: 40, price: 150, colour: '#ffd23a' },
  pumpkin: { name: 'Pumpkin', days: 9, regrow: 0, seasons: [2], seed: 60, price: 310, colour: '#f07f1f' },
};
export const CROP_ORDER = ['radish', 'pea', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

export const SOIL = {
  /** Moisture is 0..3; a pour adds 2; a growing plant drinks 1 a night; bare soil dries 1 a night. */
  maxWater: 3,
  pour: 2,
  /** Fertility is 0..3; a harvest takes 1; compost gives 2. Fertility 3 at harvest gives a gold-star crop. */
  maxFertility: 3,
  startFertility: 2,
  compostGain: 2,
  /** Nights in a row with dry soil before a plant wilts. */
  thirstLimit: 2,
  /** Growth a watered night gives on spent soil (fertility 0); full growth is 1. */
  poorGrowth: 0.5,
  goldBonus: 0.5,
};

export const CAN = { capacity: 12 };
export const SHOP = { compost: 12, startCoins: 120, startSeeds: { radish: 6, carrot: 3 } };

/** Layout: four 4x3 beds of 62px tiles, the well and the shipping crate, the side panel. */
export const TILE = 62;
export const BED = { cols: 4, rows: 3 };
export const BEDS = [
  { x: 54, y: 120 },
  { x: 366, y: 120 },
  { x: 54, y: 398 },
  { x: 366, y: 398 },
];
export const WELL = { x: 760, y: 220, r: 44 };
export const CRATE = { x: 712, y: 470, w: 104, h: 80 };
export const PANEL = { x: 900, y: 84, w: 364, h: 620 };

export const PALETTE = {
  grass: '#8fc46a',
  grassDark: '#78ad57',
  path: '#e6d3a3',
  bedEdge: '#8a5a33',
  bedEdgeLight: '#b07c4b',
  soilDry: '#a77a4f',
  soilWet: '#5e3d24',
  ink: '#2b2118',
  paper: '#fff8e7',
  paperEdge: '#d9c59a',
  accent: '#2f8f5b',
  water: '#4aa8e8',
  gold: '#f5b51b',
  danger: '#c8442f',
};
