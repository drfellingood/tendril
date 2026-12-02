// The year's calendar: which season and day a given day number is, and the rain forecast.
import { DAYS_PER_SEASON, SEASONS, YEAR_DAYS } from './config.js';

/** Season index (0..2) of `day` (1-based day of the year). */
export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** Day within its season, 1..DAYS_PER_SEASON. */
export function dayOfSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Whether it rains on `day`: every bed is watered for free that morning. */
export function isRainDay(day) {
  return SEASONS[seasonOf(day)].rainDays.includes(dayOfSeason(day));
}

/** Whether `day` is the first day of a new season (not the first of the year). */
export function startsSeason(day) {
  return day > 1 && dayOfSeason(day) === 1;
}

export function isLastDay(day) {
  return day >= YEAR_DAYS;
}

/** "Summer 4" */
export function dateLabel(day) {
  return `${SEASONS[seasonOf(day)].name} ${dayOfSeason(day)}`;
}
