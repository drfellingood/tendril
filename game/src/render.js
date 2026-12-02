// Drawing the garden itself: lawn and paths, the four raised beds with soil that darkens
// when wet and shows its richness, every plant, the well and the shipping crate, rain,
// water drops, floating texts, and the tool in the gardener's hand at the cursor.
import { BED, BEDS, CAN, CRATE, CROPS, FIELD, PALETTE, SEASONS, SOIL, TILE, WELL } from './config.js';
import { isRainDay, seasonOf } from './calendar.js';
import { isRipe, stageOf } from './garden.js';
import { drawPlant } from './plants.js';

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

function drawLawn(ctx, garden) {
  const season = seasonOf(garden.day);
  const grass = [PALETTE.grass, '#9cc75a', '#b4b15a'][season];
  ctx.fillStyle = grass;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Mown stripes and tufts, fixed so the lawn never flickers.
  ctx.fillStyle = 'rgba(0,0,0,0.04)';
  for (let x = 0; x < 900; x += 60) ctx.fillRect(x, 76, 30, FIELD.height);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 97) % 880;
    const y = 90 + ((i * 53) % 620);
    ctx.fillRect(x, y, 2, 6);
    ctx.fillRect(x + 3, y + 1, 2, 5);
  }
  // Paths between the beds and to the well.
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(0, 344, 880, 40);
  ctx.fillRect(318, 90, 40, 620);
  ctx.fillRect(660, 344, 220, 40);
  if (season === 2) {
    // Fallen leaves in autumn.
    const leaves = ['#d9733b', '#e8a23a', '#b9502c'];
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = leaves[i % 3];
      ctx.beginPath();
      ctx.ellipse((i * 131) % 880, 100 + ((i * 71) % 600), 5, 3, i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBed(ctx, bed) {
  const w = BED.cols * TILE;
  const h = BED.rows * TILE;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(bed.x - 6, bed.y + 4, w + 16, h + 14);
  ctx.fillStyle = PALETTE.bedEdge;
  ctx.fillRect(bed.x - 10, bed.y - 10, w + 20, h + 20);
  ctx.fillStyle = PALETTE.bedEdgeLight;
  ctx.fillRect(bed.x - 10, bed.y - 10, w + 20, 6);
  for (let x = bed.x - 10; x < bed.x + w + 10; x += 31) {
    ctx.fillStyle = 'rgba(60,35,15,0.35)';
    ctx.fillRect(x, bed.y - 10, 2, h + 20);
  }
}

function drawSoil(ctx, tile, hover) {
  const wet = tile.water / SOIL.maxWater;
  ctx.fillStyle = mix(PALETTE.soilDry, PALETTE.soilWet, wet);
  ctx.fillRect(tile.x + 1, tile.y + 1, TILE - 2, TILE - 2);
  // Furrows.
  ctx.fillStyle = 'rgba(40,25,10,0.18)';
  for (let i = 1; i < 4; i += 1) ctx.fillRect(tile.x + 4, tile.y + i * 15, TILE - 8, 2);
  if (wet > 0) {
    ctx.fillStyle = 'rgba(120,190,255,0.16)';
    ctx.fillRect(tile.x + 1, tile.y + 1, TILE - 2, TILE - 2);
  }
  // Fertility pips, bottom-left: how rich the soil is.
  for (let i = 0; i < SOIL.maxFertility; i += 1) {
    ctx.fillStyle = i < tile.fertility ? '#3b2410' : 'rgba(255,240,210,0.35)';
    ctx.beginPath();
    ctx.arc(tile.x + 8 + i * 7, tile.y + TILE - 7, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Water drops, bottom-right: how many nights the soil stays moist.
  for (let i = 0; i < tile.water; i += 1) {
    ctx.fillStyle = PALETTE.water;
    ctx.beginPath();
    ctx.arc(tile.x + TILE - 8 - i * 7, tile.y + TILE - 7, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hover) {
    ctx.strokeStyle = '#fff6c8';
    ctx.lineWidth = 3;
    ctx.strokeRect(tile.x + 2, tile.y + 2, TILE - 4, TILE - 4);
  }
}

function drawWell(ctx, garden) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(WELL.x + 6, WELL.y + 30, WELL.r + 6, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa1a8';
  ctx.fillRect(WELL.x - WELL.r, WELL.y - 6, WELL.r * 2, 34);
  ctx.fillStyle = '#7b828a';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(WELL.x - WELL.r + i * 22 + (i % 2) * 8, WELL.y + 6, 18, 2);
  ctx.fillStyle = '#c3c8cd';
  ctx.beginPath();
  ctx.ellipse(WELL.x, WELL.y - 6, WELL.r, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d6fa3';
  ctx.beginPath();
  ctx.ellipse(WELL.x, WELL.y - 6, WELL.r - 8, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4f2a';
  ctx.fillRect(WELL.x - WELL.r + 4, WELL.y - 62, 6, 58);
  ctx.fillRect(WELL.x + WELL.r - 10, WELL.y - 62, 6, 58);
  ctx.fillStyle = '#a3502f';
  ctx.beginPath();
  ctx.moveTo(WELL.x - WELL.r - 10, WELL.y - 58);
  ctx.lineTo(WELL.x, WELL.y - 86);
  ctx.lineTo(WELL.x + WELL.r + 10, WELL.y - 58);
  ctx.closePath();
  ctx.fill();
  label(ctx, garden.can < CAN.capacity ? 'WELL · click to refill' : 'WELL', WELL.x, WELL.y + 52);
}

function drawCrate(ctx, garden) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(CRATE.x + 6, CRATE.y + 8, CRATE.w, CRATE.h);
  ctx.fillStyle = '#b5854f';
  ctx.fillRect(CRATE.x, CRATE.y, CRATE.w, CRATE.h);
  ctx.fillStyle = '#8e6133';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(CRATE.x, CRATE.y + 8 + i * 20, CRATE.w, 4);
  ctx.fillRect(CRATE.x, CRATE.y, 6, CRATE.h);
  ctx.fillRect(CRATE.x + CRATE.w - 6, CRATE.y, 6, CRATE.h);
  // Produce piled in the crate.
  let n = 0;
  for (const [kind, h] of Object.entries(garden.harvest)) {
    for (let i = 0; i < Math.min(h.n, 4); i += 1, n += 1) {
      ctx.fillStyle = CROPS[kind].colour;
      ctx.beginPath();
      ctx.arc(CRATE.x + 16 + (n % 6) * 15, CRATE.y + 2 - Math.floor(n / 6) * 8, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  label(ctx, 'SHIPPING CRATE', CRATE.x + CRATE.w / 2, CRATE.y + CRATE.h + 22);
}

function label(ctx, text, x, y) {
  ctx.font = '700 13px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(255,248,231,0.9)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 14, w, 20, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(text, x, y + 1);
}

function drawRain(ctx, time) {
  ctx.fillStyle = 'rgba(70,110,150,0.12)';
  ctx.fillRect(0, 76, 880, FIELD.height - 76);
  ctx.strokeStyle = 'rgba(210,235,255,0.7)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 120; i += 1) {
    const x = (i * 83 + time * 40) % 880;
    const y = 76 + ((i * 59 + time * 520) % (FIELD.height - 76));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 12);
    ctx.stroke();
  }
}

/** The watering can, tilted and pouring while `pour` > 0. */
export function drawWateringCan(ctx, x, y, pour, level) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pour > 0 ? -0.55 : -0.12);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(4, 34, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#2f7fb8';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 10);
  ctx.lineTo(-40, -8);
  ctx.stroke();
  ctx.fillStyle = '#2f7fb8';
  ctx.beginPath();
  ctx.ellipse(-42, -9, 7, 4, -0.6, 0, Math.PI * 2);
  ctx.fill();
  // Body and handle.
  ctx.fillStyle = '#4aa8e8';
  ctx.beginPath();
  ctx.roundRect(-18, -4, 40, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#2f7fb8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(4, -6, 15, Math.PI, 0);
  ctx.stroke();
  // Water level window.
  ctx.fillStyle = '#d7eefc';
  ctx.fillRect(10, 2, 7, 24);
  ctx.fillStyle = '#1f6fb0';
  ctx.fillRect(10, 2 + 24 * (1 - level), 7, 24 * level);
  ctx.restore();
  if (pour > 0) {
    ctx.strokeStyle = 'rgba(120,200,255,0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 44 + i * 2, y - 2 + i);
      ctx.quadraticCurveTo(x - 56 + i * 3, y + 10, x - 52 + i * 4, y + 34);
      ctx.stroke();
    }
  }
}

function drawSeedPouch(ctx, x, y, kind) {
  ctx.fillStyle = '#d8b67c';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 6);
  ctx.quadraticCurveTo(x - 18, y + 22, x, y + 24);
  ctx.quadraticCurveTo(x + 18, y + 22, x + 14, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6438';
  ctx.fillRect(x - 12, y - 8, 24, 5);
  ctx.fillStyle = CROPS[kind].colour;
  ctx.beginPath();
  ctx.arc(x, y + 10, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBasketHand(ctx, x, y) {
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y + 4, 14, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#c68a45';
  ctx.beginPath();
  ctx.roundRect(x - 18, y + 2, 36, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#a56f34';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(x - 16, y + 7 + i * 5, 32, 2);
}

function drawCompostSack(ctx, x, y) {
  ctx.fillStyle = '#6d4c2f';
  ctx.beginPath();
  ctx.roundRect(x - 14, y - 6, 28, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#4b311b';
  ctx.fillRect(x - 10, y - 10, 20, 6);
  ctx.fillStyle = '#9bd06a';
  ctx.beginPath();
  ctx.arc(x, y + 9, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** The tool in hand at the cursor. */
export function drawHeldTool(ctx, garden, cursor) {
  if (cursor === null || cursor.x > 890) return;
  if (garden.tool === 'water') drawWateringCan(ctx, cursor.x + 26, cursor.y - 24, garden.pour, garden.can / CAN.capacity);
  else if (garden.tool === 'seed') drawSeedPouch(ctx, cursor.x + 16, cursor.y - 10, garden.seed);
  else if (garden.tool === 'harvest') drawBasketHand(ctx, cursor.x + 14, cursor.y - 8);
  else drawCompostSack(ctx, cursor.x + 14, cursor.y - 8);
}

/** The whole garden scene for `garden`, with `hoverTile` outlined. */
export function drawGarden(ctx, garden, hoverTile, time) {
  drawLawn(ctx, garden);
  for (const bed of BEDS) drawBed(ctx, bed);
  for (const tile of garden.tiles) drawSoil(ctx, tile, tile === hoverTile);
  // Plants back to front so taller ones overlap the row behind.
  const planted = garden.tiles.filter((t) => t.crop !== null).sort((a, b) => a.y - b.y);
  for (const tile of planted) {
    const crop = tile.crop;
    // Plants are drawn a size larger than their tile so they read clearly at a glance.
    ctx.save();
    ctx.translate(tile.x + TILE / 2, tile.y + TILE - 12);
    ctx.scale(1.3, 1.3);
    drawPlant(ctx, crop, stageOf(crop), 0, 0, time + tile.x * 0.01, CROPS[crop.kind].colour);
    ctx.restore();
    if (isRipe(crop)) {
      ctx.fillStyle = '#fff3a0';
      const t = time * 3 + tile.x;
      ctx.fillRect(tile.x + TILE - 14 + Math.sin(t) * 2, tile.y + 6, 3, 3);
      ctx.fillRect(tile.x + 10, tile.y + 14 + Math.cos(t) * 2, 2, 2);
    }
    if (crop.thirst > 0 && !crop.wilted) {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = '800 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', tile.x + TILE - 10, tile.y + 18);
    }
  }
  drawWell(ctx, garden);
  drawCrate(ctx, garden);
  if (isRainDay(garden.day) && !garden.over) drawRain(ctx, time);
  ctx.fillStyle = 'rgba(80,170,240,0.9)';
  for (const d of garden.drops) ctx.fillRect(d.x, d.y, 2, 5);
  ctx.textAlign = 'center';
  for (const f of garden.floats) {
    ctx.globalAlpha = Math.min(1, f.life * 1.5);
    ctx.font = '800 16px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,250,235,0.9)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  // Season tint on the light.
  ctx.fillStyle = SEASONS[seasonOf(garden.day)].sky;
  ctx.globalAlpha = 0.08;
  ctx.fillRect(0, 76, 880, FIELD.height);
  ctx.globalAlpha = 1;
}
