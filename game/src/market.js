// The village market: each crop's sale price moves day to day on its own slow wave, and is
// best in the crop's own season, so when to sell is a choice as well as what to plant.
import { CROPS } from './config.js';
import { seasonOf } from './calendar.js';

const PHASE = { radish: 0.3, pea: 1.9, carrot: 3.1, tomato: 4.4, sunflower: 5.2, pumpkin: 0.9 };

/** Today's price of one `kind` on `day`, whole coins. */
export function priceOf(kind, day) {
  const crop = CROPS[kind];
  const wave = 1 + 0.22 * Math.sin(day * 0.9 + PHASE[kind]);
  const inSeason = crop.seasons.includes(seasonOf(day)) ? 1 : 1.25;
  return Math.round(crop.price * wave * inSeason);
}

/** -1, 0 or 1: whether the price is falling, steady or rising toward tomorrow. */
export function trendOf(kind, day) {
  const now = priceOf(kind, day);
  const next = priceOf(kind, day + 1);
  return next > now ? 1 : next < now ? -1 : 0;
}
