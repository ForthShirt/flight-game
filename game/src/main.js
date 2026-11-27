import { FIELD, BEST_KEY, STEP } from './config.js';
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_OVER, EVENT_TARGET } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

let screen = SCREEN_TITLE;
let lastTime = 0;
let best = 0;

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; }
  catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); }
  catch { }
}
best = readBest();

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  let painted = 0;
  function paint() {
    drawFrame();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function drawFrame() {
  const p = world.plane;
  
  renderer.clear();
  renderer.drawSky();
  renderer.drawClouds(world.clouds);
  renderer.drawTerrain(world.terrain, p.y);
  renderer.drawRunway(world.rings, p.x);
  renderer.drawRings(world.rings);
  renderer.drawPlane(p);
  
  if (screen === SCREEN_TITLE) {
    renderer.drawTitle();
    ctx.fillStyle = '#00ff00';
    ctx.font = '18px "Courier New", Courier, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('Best: ' + Math.round(best) + 'm', FIELD.width - 20, 20);
  } else if (screen === SCREEN_PLAY) {
    renderer.drawHUD(p, world.targetsPassed);
  } else if (screen === SCREEN_OVER) {
    renderer.drawGameOver(p, world.targetsPassed);
  }
}

if (shot) {
  runShot(shot);
} else {
  world.reset();
  screen = SCREEN_TITLE;

  function loop(frameTime) {
    if (!lastTime) lastTime = frameTime;
    let dt = (frameTime - lastTime) / 1000;
    lastTime = frameTime;
    dt = Math.min(dt, MAX_FRAME);

    if (screen === SCREEN_PLAY) {
      const events = world.step(input, dt);
      if (events & EVENT_OVER) {
        screen = SCREEN_OVER;
        if (world.distance > best) {
          best = Math.round(world.distance);
          saveBest(best);
        }
      }
    }

    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) { screen = SCREEN_PLAY; world.reset(); }
      else if (screen === SCREEN_OVER) { screen = SCREEN_PLAY; world.reset(); }
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) screen = SCREEN_TITLE;
    }

    drawFrame();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
