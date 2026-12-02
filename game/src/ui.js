// The interface around the beds: the top bar (name, coins, news), and the side panel with
// the season calendar, the tools, the seed pouch, the harvest basket with today's prices,
// and the Sell, Compost and Sleep buttons. drawPanel returns the click regions it drew.
// Also the title screen, the night fade and the Harvest Fair results.
import { CAN, CROPS, CROP_ORDER, DAYS_PER_SEASON, FIELD, PALETTE, PANEL, SEASONS, SHOP } from './config.js';
import { dayOfSeason, isRainDay, seasonOf } from './calendar.js';
import { basketValue } from './garden.js';
import { priceOf, trendOf } from './market.js';
import { drawProduceIcon } from './plants.js';
import { drawWateringCan } from './render.js';

const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

function text(ctx, value, x, y, size, colour = PALETTE.ink, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillStyle = colour;
  ctx.fillText(value, x, y);
}

function card(ctx, x, y, w, h, fill = PALETTE.paper) {
  ctx.fillStyle = 'rgba(60,40,20,0.18)';
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 4, w, h, 12);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

function button(ctx, regions, x, y, w, h, label, action, opts = {}) {
  const fill = opts.active ? '#2f8f5b' : opts.fill ?? '#f4e6c4';
  card(ctx, x, y, w, h, fill);
  text(ctx, label, x + w / 2, y + h / 2 + 6, opts.size ?? 16, opts.active || opts.light ? '#ffffff' : PALETTE.ink, 'center', 800);
  regions.push({ x, y, w, h, action });
}

function sun(ctx, x, y, r) {
  ctx.fillStyle = '#f5b51b';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function cloud(ctx, x, y) {
  ctx.fillStyle = '#9fb3c8';
  for (const [dx, dy, r] of [[-5, 1, 5], [1, -2, 6], [6, 1, 5]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#3f8fd1';
  ctx.lineWidth = 1.5;
  for (const dx of [-4, 1, 6]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y + 6);
    ctx.lineTo(x + dx - 2, y + 10);
    ctx.stroke();
  }
}

/** The top bar: game name, coins, the morning news. */
export function drawTopBar(ctx, garden) {
  ctx.fillStyle = '#3c6b3a';
  ctx.fillRect(0, 0, FIELD.width, 76);
  ctx.fillStyle = '#2f5a2e';
  ctx.fillRect(0, 70, FIELD.width, 6);
  text(ctx, 'TENDRIL', 24, 46, 34, '#fff3c8', 'left', 900);
  text(ctx, 'a three-season garden', 26, 64, 13, '#cfe6b8', 'left', 600);
  card(ctx, 214, 14, 170, 48, '#fff8e7');
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(238, 38, 12, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'c', 238, 43, 14, '#7a5200', 'center', 900);
  text(ctx, `${garden.coins}`, 258, 46, 26, PALETTE.ink, 'left', 900);
  text(ctx, `earned ${garden.earned}`, 376, 56, 11, '#7a6a55', 'right', 700);
  text(ctx, garden.news, 400, 46, 17, '#fff8e7', 'left', 700);
}

/** The season calendar card: season, day, ten days with rain marks, today ringed. */
function drawCalendar(ctx, garden, x, y) {
  const season = seasonOf(garden.day);
  const spec = SEASONS[season];
  card(ctx, x, y, PANEL.w, 128);
  ctx.fillStyle = spec.colour;
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL.w, 34, [12, 12, 0, 0]);
  ctx.fill();
  text(ctx, `${spec.name.toUpperCase()}  ·  DAY ${dayOfSeason(garden.day)} / ${DAYS_PER_SEASON}`, x + 14, y + 24, 18, '#ffffff', 'left', 900);
  const next = SEASONS[season + 1];
  text(ctx, next ? `next: ${next.name}` : 'then: Harvest Fair', x + PANEL.w - 12, y + 23, 12, '#ffffff', 'right', 700);
  const first = season * DAYS_PER_SEASON + 1;
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    const day = first + i;
    const cx = x + 14 + (i % 5) * 68;
    const cy = y + 42 + Math.floor(i / 5) * 42;
    const past = day < garden.day;
    ctx.fillStyle = past ? '#e9dcc0' : '#fffdf6';
    ctx.strokeStyle = day === garden.day ? '#c8442f' : '#d9c59a';
    ctx.lineWidth = day === garden.day ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(cx, cy, 62, 36, 6);
    ctx.fill();
    ctx.stroke();
    text(ctx, `${i + 1}`, cx + 7, cy + 16, 14, past ? '#a8977a' : PALETTE.ink, 'left', 800);
    if (isRainDay(day)) cloud(ctx, cx + 44, cy + 14);
    else sun(ctx, cx + 46, cy + 14, 6);
    if (past) {
      ctx.strokeStyle = 'rgba(120,90,50,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 6, cy + 30);
      ctx.lineTo(cx + 56, cy + 6);
      ctx.stroke();
    }
  }
}

const TOOLS = [
  ['seed', '1 Plant'],
  ['water', '2 Water'],
  ['harvest', '3 Pick'],
  ['compost', '4 Compost'],
];

/** The side panel; returns the click regions it drew. */
export function drawPanel(ctx, garden) {
  const regions = [];
  const x = PANEL.x;
  let y = PANEL.y + 4;
  drawCalendar(ctx, garden, x, y);
  y += 138;
  // Tools.
  TOOLS.forEach(([tool, label], i) => {
    button(ctx, regions, x + i * 92, y, 86, 38, label, { type: 'tool', tool }, { active: garden.tool === tool, size: 14 });
  });
  y += 46;
  text(ctx, `Can ${garden.can}/${CAN.capacity}`, x + 4, y + 14, 13, PALETTE.ink, 'left', 800);
  ctx.fillStyle = '#d7eefc';
  ctx.fillRect(x + 84, y + 4, 140, 12);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(x + 84, y + 4, (140 * garden.can) / CAN.capacity, 12);
  text(ctx, `Compost ${garden.compost}`, x + PANEL.w - 4, y + 14, 13, PALETTE.ink, 'right', 800);
  y += 24;
  // Seeds.
  card(ctx, x, y, PANEL.w, 150);
  text(ctx, 'SEED POUCH', x + 12, y + 20, 14, PALETTE.accent, 'left', 900);
  text(ctx, 'click to choose · + buys', x + PANEL.w - 12, y + 20, 11, '#8a7a60', 'right', 700);
  CROP_ORDER.forEach((kind, i) => {
    const spec = CROPS[kind];
    const cx = x + 8 + (i % 2) * 176;
    const cy = y + 28 + Math.floor(i / 2) * 40;
    const chosen = garden.seed === kind;
    const inSeason = spec.seasons.includes(seasonOf(garden.day));
    ctx.fillStyle = chosen ? '#dff0cf' : 'rgba(0,0,0,0)';
    ctx.strokeStyle = chosen ? PALETTE.accent : 'rgba(0,0,0,0)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, 170, 36, 8);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = inSeason ? 1 : 0.4;
    drawProduceIcon(ctx, kind, cx + 18, cy + 20, 0.45);
    text(ctx, spec.name, cx + 36, cy + 16, 13, PALETTE.ink, 'left', 800);
    text(ctx, `×${garden.seeds[kind]}  ${spec.days}d${spec.regrow ? ` +${spec.regrow}` : ''}`, cx + 36, cy + 31, 11, '#6b5a40', 'left', 700);
    ctx.globalAlpha = 1;
    regions.push({ x: cx, y: cy, w: 126, h: 36, action: { type: 'seed', kind } });
    button(ctx, regions, cx + 128, cy + 4, 38, 28, `+${spec.seed}`, { type: 'buy', kind }, { size: 11 });
  });
  y += 158;
  // Harvest basket.
  card(ctx, x, y, PANEL.w, 134);
  text(ctx, 'HARVEST BASKET', x + 12, y + 20, 14, '#b35a1f', 'left', 900);
  text(ctx, "today's price", x + PANEL.w - 12, y + 20, 11, '#8a7a60', 'right', 700);
  CROP_ORDER.forEach((kind, i) => {
    const h = garden.harvest[kind];
    const cx = x + 10 + (i % 2) * 176;
    const cy = y + 30 + Math.floor(i / 2) * 34;
    drawProduceIcon(ctx, kind, cx + 14, cy + 16, 0.42);
    text(ctx, `${h.n}`, cx + 34, cy + 20, 18, h.n > 0 ? PALETTE.ink : '#b9a988', 'left', 900);
    if (h.gold > 0) text(ctx, `★${h.gold}`, cx + 58, cy + 20, 13, '#b37a00', 'left', 900);
    const trend = trendOf(kind, garden.day);
    text(ctx, `${priceOf(kind, garden.day)}c ${trend > 0 ? '▲' : trend < 0 ? '▼' : '•'}`, cx + 162, cy + 20, 13, trend > 0 ? '#2f8f5b' : trend < 0 ? '#c8442f' : PALETTE.ink, 'right', 800);
  });
  y += 142;
  const value = basketValue(garden);
  button(ctx, regions, x, y, 176, 44, value > 0 ? `Sell basket ${value}c` : 'Basket empty', { type: 'sell' }, { fill: value > 0 ? '#f5b51b' : '#eee2c6', size: 15 });
  button(ctx, regions, x + 186, y, 178, 44, `Buy compost ${SHOP.compost}c`, { type: 'compost' }, { size: 14 });
  y += 52;
  button(ctx, regions, x, y, PANEL.w, 46, 'Sleep ▶ next day  (N)', { type: 'sleep' }, { fill: '#33507a', light: true, size: 18 });
  return regions;
}

/** The title card over the garden. */
export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(30,45,25,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  card(ctx, 290, 110, 700, 500);
  text(ctx, 'TENDRIL', 640, 200, 84, '#3c6b3a', 'center', 900);
  text(ctx, 'a three-season garden', 640, 236, 22, '#7a6a55', 'center', 700);
  drawWateringCan(ctx, 470, 300, 0.3, 0.8);
  ['radish', 'carrot', 'tomato', 'sunflower', 'pumpkin'].forEach((kind, i) => drawProduceIcon(ctx, kind, 560 + i * 62, 330, 0.9));
  const lines = [
    'Plant seeds, water them, and sleep: watered plants grow overnight.',
    'Wet soil stays moist for nights; two dry nights and a plant wilts.',
    'Harvests use up the soil: compost it back. Rich soil gives gold stars.',
    'Prices move daily. Ten days each of Spring, Summer and Autumn,',
    'then the Harvest Fair counts every coin you earned.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 410 + i * 26, 17, PALETTE.ink, 'center', 600));
  text(ctx, 'CLICK OR PRESS SPACE TO BEGIN', 640, 570, 24, '#c8442f', 'center', 900);
  if (best > 0) text(ctx, `best year: ${best} coins earned`, 640, 596, 14, '#7a6a55', 'center', 700);
}

/** The Harvest Fair: the year's results. */
export function drawFair(ctx, garden, best, newBest) {
  ctx.fillStyle = 'rgba(40,25,10,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  card(ctx, 330, 120, 620, 470);
  text(ctx, 'THE HARVEST FAIR', 640, 190, 44, '#b35a1f', 'center', 900);
  text(ctx, 'the year is over', 640, 220, 18, '#7a6a55', 'center', 700);
  text(ctx, 'COINS EARNED', 640, 268, 18, '#7a6a55', 'center', 800);
  text(ctx, `${garden.earned}`, 640, 330, 64, PALETTE.ink, 'center', 900);
  const shipped = CROP_ORDER.filter((k) => (garden.shipped[k] ?? 0) > 0);
  shipped.forEach((kind, i) => {
    const cx = 640 - (shipped.length - 1) * 50 + i * 100;
    drawProduceIcon(ctx, kind, cx, 392, 0.75);
    text(ctx, `×${garden.shipped[kind]}`, cx, 440, 18, PALETTE.ink, 'center', 900);
  });
  text(ctx, newBest ? 'A NEW BEST YEAR!' : `best year: ${best}`, 640, 492, 20, newBest ? '#2f8f5b' : '#7a6a55', 'center', 900);
  text(ctx, 'CLICK OR PRESS SPACE FOR A NEW YEAR', 640, 548, 20, '#c8442f', 'center', 900);
}

/** The night fade between days: `t` goes 1 -> 0. */
export function drawNight(ctx, t, label) {
  ctx.fillStyle = `rgba(16,22,48,${Math.min(0.85, t * 1.2)})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.globalAlpha = Math.min(1, t * 2);
  text(ctx, label, 440, 380, 40, '#fff3c8', 'center', 900);
  ctx.globalAlpha = 1;
}

/** The region under (x, y), or null. */
export function regionAt(regions, x, y) {
  for (let i = regions.length - 1; i >= 0; i -= 1) {
    const r = regions[i];
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r;
  }
  return null;
}
