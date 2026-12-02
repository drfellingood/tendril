// Tendril's entry point: fits the canvas to the window, turns clicks and keys into garden
// actions, runs the night fade between days, and moves between the title, the garden and
// the Harvest Fair. ?shot=<scene> shows a staged screenshot scene instead.
import { CROP_ORDER, FIELD, WELL } from './config.js';
import { playSound, toggleMute, unlockAudio } from './audio.js';
import { dateLabel } from './calendar.js';
import {
  buyCompost, buySeed, compostTile, createGarden, endDay, harvestTile, plant, refill, sellHarvest, stepEffects, tileAt, water,
} from './garden.js';
import { drawGarden, drawHeldTool } from './render.js';
import { SCREEN_FAIR, SCREEN_PLAY, SCREEN_TITLE, stageScene } from './scenes.js';
import { drawFair, drawNight, drawPanel, drawTitle, drawTopBar, regionAt } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const BEST_KEY = 'tendril.best';

let scale = 1;
let offsetX = 0;
let offsetY = 0;

function fitCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  offsetX = (canvas.width - FIELD.width * scale) / 2;
  offsetY = (canvas.height - FIELD.height * scale) / 2;
}

function toField(clientX, clientY) {
  const ratio = window.devicePixelRatio || 1;
  return { x: (clientX * ratio - offsetX) / scale, y: (clientY * ratio - offsetY) / scale };
}

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage blocked: the best year lasts this visit only.
  }
}

/** Draw one frame; returns the panel's click regions. */
function drawFrame(view) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1c2a1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, FIELD.width, FIELD.height);
  ctx.clip();
  const g = view.garden;
  const hover = view.cursor === null ? null : tileAt(g, view.cursor.x, view.cursor.y);
  drawGarden(ctx, g, view.screen === SCREEN_PLAY ? hover : null, view.time);
  drawTopBar(ctx, g);
  const regions = drawPanel(ctx, g);
  if (view.screen === SCREEN_PLAY) drawHeldTool(ctx, g, view.cursor);
  if (view.night > 0) drawNight(ctx, view.night, dateLabel(g.day));
  if (view.screen === SCREEN_TITLE) drawTitle(ctx, view.best);
  if (view.screen === SCREEN_FAIR) drawFair(ctx, g, view.best, view.newBest);
  ctx.restore();
  return regions;
}

function runShot(name) {
  const staged = stageScene(name);
  const view = { ...staged, night: 0, best: 2480, newBest: false };
  const render = () => {
    fitCanvas();
    drawFrame(view);
  };
  window.addEventListener('resize', render);
  render();
  document.title = `Tendril - ${name}`;
  document.body.dataset.ready = 'true';
}

function runGame() {
  const view = { garden: createGarden(), screen: SCREEN_TITLE, cursor: null, time: 0, night: 0, best: readBest(), newBest: false };
  let regions = [];
  let last = performance.now();

  function say(result) {
    if (result.text) status.textContent = result.text;
    if (result.ok === false) view.garden.news = result.text;
    playSound(result.sound);
  }

  function newYear() {
    view.garden = createGarden();
    view.screen = SCREEN_PLAY;
    view.newBest = false;
  }

  function sleep() {
    if (view.night > 0) return;
    view.night = 1.1;
    playSound('night');
    endDay(view.garden);
    status.textContent = view.garden.news;
    if (view.garden.over) {
      if (view.garden.earned > view.best) {
        view.best = view.garden.earned;
        view.newBest = true;
        saveBest(view.best);
      }
      view.screen = SCREEN_FAIR;
      playSound('fair');
    }
  }

  /** Use the tool in hand on the tile under the cursor. */
  function useTool(tile) {
    const g = view.garden;
    if (g.tool === 'seed') say(plant(g, tile));
    else if (g.tool === 'water') say(water(g, tile));
    else if (g.tool === 'harvest') say(harvestTile(g, tile));
    else say(compostTile(g, tile));
  }

  function handleAction(action) {
    const g = view.garden;
    if (action.type === 'tool') g.tool = action.tool;
    else if (action.type === 'seed') {
      g.seed = action.kind;
      g.tool = 'seed';
    } else if (action.type === 'buy') say(buySeed(g, action.kind));
    else if (action.type === 'sell') say(sellHarvest(g));
    else if (action.type === 'compost') say(buyCompost(g));
    else if (action.type === 'sleep') sleep();
  }

  canvas.addEventListener('pointermove', (e) => {
    view.cursor = toField(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerleave', () => {
    view.cursor = null;
  });
  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const p = toField(e.clientX, e.clientY);
    view.cursor = p;
    if (view.screen === SCREEN_TITLE || view.screen === SCREEN_FAIR) {
      newYear();
      return;
    }
    if (view.night > 0) return;
    const region = regionAt(regions, p.x, p.y);
    if (region !== null) {
      handleAction(region.action);
      return;
    }
    if (Math.hypot(p.x - WELL.x, p.y - WELL.y) < WELL.r + 20) {
      say(refill(view.garden));
      return;
    }
    const tile = tileAt(view.garden, p.x, p.y);
    if (tile !== null) useTool(tile);
  });

  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (e.code === 'Space') e.preventDefault();
    if (view.screen !== SCREEN_PLAY) {
      if (e.code === 'Space' || e.code === 'Enter') newYear();
      return;
    }
    const g = view.garden;
    const tools = { Digit1: 'seed', Digit2: 'water', Digit3: 'harvest', Digit4: 'compost' };
    if (tools[e.code]) g.tool = tools[e.code];
    else if (e.code === 'KeyQ' || e.code === 'KeyE') {
      const i = CROP_ORDER.indexOf(g.seed);
      g.seed = CROP_ORDER[(i + (e.code === 'KeyE' ? 1 : CROP_ORDER.length - 1)) % CROP_ORDER.length];
      g.tool = 'seed';
    } else if (e.code === 'KeyN') sleep();
    else if (e.code === 'KeyR') say(refill(g));
    else if (e.code === 'KeyS') say(sellHarvest(g));
    else if (e.code === 'KeyM') toggleMute();
    else if (e.code === 'Space' && view.cursor !== null) {
      const tile = tileAt(g, view.cursor.x, view.cursor.y);
      if (tile !== null) useTool(tile);
    }
  });

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    view.time += dt;
    view.night = Math.max(0, view.night - dt);
    stepEffects(view.garden, dt);
    regions = drawFrame(view);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', fitCanvas);
  fitCanvas();
  requestAnimationFrame(frame);
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) runShot(params.get('shot'));
else runGame();
