// Drawing the crops: every kind at every stage (seed, sprout, leafy, budding, ripe) and
// wilted, in a soft three-quarter view, so each plant is recognisable at a glance.
// Pure canvas paths: no images to load.

const LEAF = '#4f9a3a';
const LEAF_LIGHT = '#77c255';
const LEAF_DARK = '#356f28';
const STEM = '#3f7f2e';
const DRY = '#9a7a45';

function leaf(ctx, x, y, length, angle, width, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.5, width, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,60,20,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length * 0.85, 0);
  ctx.stroke();
  ctx.restore();
}

function stem(ctx, x, y, height, lean = 0, width = 3) {
  ctx.strokeStyle = STEM;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean, y - height * 0.6, x + lean * 0.5, y - height);
  ctx.stroke();
}

function blob(ctx, x, y, rx, ry, colour, shine = true) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  if (shine) {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.35, y - ry * 0.35, rx * 0.28, ry * 0.22, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function flower(ctx, x, y, r, petal, centre) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centre;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function stake(ctx, x, y, height) {
  ctx.fillStyle = '#b88a55';
  ctx.fillRect(x - 2, y - height, 4, height);
  ctx.fillStyle = '#8a6438';
  ctx.fillRect(x - 2, y - height, 4, 4);
}

/** A seed mound with a little marker stick in the crop's colour. */
function drawSeed(ctx, x, y, colour) {
  ctx.fillStyle = '#6b4528';
  ctx.beginPath();
  ctx.ellipse(x, y - 3, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a27a';
  ctx.fillRect(x + 10, y - 22, 3, 20);
  ctx.fillStyle = colour;
  ctx.fillRect(x + 7, y - 26, 9, 7);
}

function drawSprout(ctx, x, y, sway) {
  stem(ctx, x, y - 2, 12, sway);
  leaf(ctx, x + sway * 0.5, y - 13, 10, -2.6, 4, LEAF_LIGHT);
  leaf(ctx, x + sway * 0.5, y - 13, 10, -0.5, 4, LEAF_LIGHT);
}

function drawRadish(ctx, x, y, stage, sway) {
  const size = [0, 0, 13, 16, 18][stage];
  if (stage >= 3) {
    blob(ctx, x, y - 6, stage === 4 ? 11 : 7, stage === 4 ? 9 : 6, '#e2435f');
  }
  for (let i = 0; i < 5; i += 1) leaf(ctx, x, y - (stage >= 3 ? 12 : 4), size, -Math.PI / 2 + (i - 2) * 0.55 + sway * 0.02, 6, i % 2 ? LEAF : LEAF_LIGHT);
}

function drawCarrot(ctx, x, y, stage, sway) {
  if (stage >= 3) {
    ctx.fillStyle = '#f28a2e';
    ctx.beginPath();
    ctx.moveTo(x - (stage === 4 ? 9 : 6), y - 8);
    ctx.lineTo(x + (stage === 4 ? 9 : 6), y - 8);
    ctx.lineTo(x, y + (stage === 4 ? 10 : 2));
    ctx.closePath();
    ctx.fill();
  }
  const height = [0, 0, 22, 28, 32][stage];
  ctx.strokeStyle = LEAF;
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const a = -Math.PI / 2 + (i - 3) * 0.28;
    const tipX = x + Math.cos(a) * height + sway;
    const tipY = y - 8 + Math.sin(a) * height;
    ctx.beginPath();
    ctx.moveTo(x, y - 8);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    for (let j = 1; j <= 3; j += 1) leaf(ctx, x + (tipX - x) * j / 4, y - 8 + (tipY - y + 8) * j / 4, 6, a + (j % 2 ? 0.9 : -0.9), 2, LEAF_LIGHT);
  }
}

function drawPea(ctx, x, y, stage, sway) {
  const height = [0, 0, 30, 42, 46][stage];
  stake(ctx, x + 8, y, height + 4);
  stem(ctx, x, y, height, sway + 6, 2.5);
  for (let i = 1; i <= stage + 1; i += 1) {
    const ly = y - (height * i) / (stage + 2);
    leaf(ctx, x + 2, ly, 11, i % 2 ? -0.3 : Math.PI + 0.3, 5, i % 2 ? LEAF_LIGHT : LEAF);
  }
  if (stage === 3) {
    flower(ctx, x - 6, y - height * 0.6, 4, '#ffffff', '#f3e37a');
    flower(ctx, x + 12, y - height * 0.8, 4, '#ffffff', '#f3e37a');
  }
  if (stage === 4) {
    for (const [dx, dy] of [[-9, 0.45], [13, 0.62], [-6, 0.8]]) {
      ctx.save();
      ctx.translate(x + dx, y - height * dy);
      ctx.rotate(0.5);
      blob(ctx, 0, 0, 4, 10, '#6fc23f');
      ctx.restore();
    }
  }
}

function drawTomato(ctx, x, y, stage, sway) {
  const height = [0, 0, 28, 40, 44][stage];
  stake(ctx, x - 10, y, height + 6);
  stem(ctx, x, y, height, sway, 3);
  for (let i = 0; i < stage + 2; i += 1) {
    const ly = y - 6 - (height * i) / (stage + 2);
    leaf(ctx, x, ly, 14, -0.2, 6, i % 2 ? LEAF : LEAF_DARK);
    leaf(ctx, x, ly - 3, 14, Math.PI + 0.2, 6, i % 2 ? LEAF_LIGHT : LEAF);
  }
  if (stage === 3) {
    flower(ctx, x + 9, y - height * 0.7, 3.5, '#f6d23a', '#d49b14');
    blob(ctx, x - 6, y - height * 0.45, 5, 5, '#8fcf55');
  }
  if (stage === 4) {
    blob(ctx, x + 8, y - height * 0.55, 8, 7, '#e8412f');
    blob(ctx, x - 8, y - height * 0.35, 7, 6, '#e8412f');
    blob(ctx, x + 2, y - height * 0.85, 6, 5, '#f0653a');
  }
}

function drawSunflower(ctx, x, y, stage, sway) {
  const height = [0, 0, 30, 52, 62][stage];
  stem(ctx, x, y, height, sway, 4);
  for (let i = 1; i <= 3; i += 1) {
    const ly = y - (height * i) / 4;
    leaf(ctx, x + sway * (i / 4), ly, 16, i % 2 ? -0.5 : Math.PI + 0.5, 8, LEAF);
  }
  const hx = x + sway * 0.5;
  const hy = y - height;
  if (stage === 3) blob(ctx, hx, hy, 8, 8, '#6aa83c');
  if (stage === 4) {
    ctx.fillStyle = '#ffd23a';
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(hx + Math.cos(a) * 13, hy + Math.sin(a) * 13, 7, 3.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    blob(ctx, hx, hy, 10, 10, '#6b3f17', false);
    ctx.fillStyle = '#4a2a0e';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(hx - 5 + (i % 3) * 4, hy - 3 + Math.floor(i / 3) * 4, 2, 2);
  }
}

function drawPumpkin(ctx, x, y, stage, sway) {
  const spread = [0, 0, 18, 24, 26][stage];
  ctx.strokeStyle = STEM;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - spread, y - 4);
  ctx.quadraticCurveTo(x, y - 14 + sway * 0.3, x + spread, y - 6);
  ctx.stroke();
  for (const dx of [-spread, -spread / 3, spread / 3, spread]) {
    blob(ctx, x + dx, y - 14, 9, 7, dx < 0 ? LEAF : LEAF_LIGHT, false);
  }
  if (stage === 3) {
    flower(ctx, x + 6, y - 22, 6, '#ffc93a', '#e69516');
    blob(ctx, x - 8, y - 4, 6, 5, '#b9d46a');
  }
  if (stage === 4) {
    const px = x - 2;
    const py = y - 8;
    for (const [dx, rx] of [[-9, 9], [9, 9], [0, 11]]) blob(ctx, px + dx, py, rx, 13, dx === 0 ? '#f6922e' : '#e9771b', dx === 0);
    ctx.fillStyle = '#5a7a2a';
    ctx.fillRect(px - 2, py - 18, 5, 7);
  }
}

const DRAWERS = { radish: drawRadish, carrot: drawCarrot, pea: drawPea, tomato: drawTomato, sunflower: drawSunflower, pumpkin: drawPumpkin };

function drawWilted(ctx, x, y) {
  ctx.strokeStyle = DRY;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 2);
  ctx.quadraticCurveTo(x + 2, y - 18, x + 14, y - 10);
  ctx.stroke();
  leaf(ctx, x + 2, y - 10, 12, 2.8, 4, DRY);
  leaf(ctx, x + 8, y - 14, 10, 0.6, 4, '#b39158');
}

/**
 * Draw `crop` at `stage` with its roots at (x, y), the bottom-centre of its tile.
 * `time` sways the leaves a little; `ripe` adds a soft glow so harvests stand out.
 */
export function drawPlant(ctx, crop, stage, x, y, time, colour) {
  const sway = Math.sin(time * 1.6 + x * 0.05) * 1.6;
  if (crop.wilted) {
    drawWilted(ctx, x, y);
    return;
  }
  if (stage === 0) {
    drawSeed(ctx, x, y, colour);
    return;
  }
  if (stage === 1) {
    drawSprout(ctx, x, y, sway);
    return;
  }
  if (stage === 4) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,240,150,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y - 12, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  DRAWERS[crop.kind](ctx, x, y, stage, sway);
}

/** A small icon of a crop's produce, for the inventory and the shop. */
export function drawProduceIcon(ctx, kind, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (kind === 'sunflower') {
    // The flower head alone: the whole stalk would not fit an inventory row.
    ctx.fillStyle = '#ffd23a';
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 13, -4 + Math.sin(a) * 13, 7, 3.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    blob(ctx, 0, -4, 10, 10, '#6b3f17', false);
  } else {
    DRAWERS[kind](ctx, 0, 10, 4, 0);
  }
  ctx.restore();
}
