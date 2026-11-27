import { FIELD, PLANE, TERRAIN, TARGET } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;

export function stageShot(name, world) {
  const { plane, terrain, rings, clouds } = world;
  const startX = plane.x;
  const startY = plane.y;

  if (name === 'start') {
    plane.x = FIELD.width / 2;
    plane.y = FIELD.height / 2 - 100;
    plane.angle = 0;
    plane.pitch = 0;
    plane.speed = PLANE.speed;
    plane.altitude = 1000;
    plane.heading = 0;
    plane.alive = true;
    return { screen: SCREEN_TITLE, best: 0 };
  }

  if (name === 'play') {
    plane.x = FIELD.width / 2;
    plane.y = FIELD.height / 2;
    plane.angle = -10;
    plane.pitch = 5;
    plane.speed = PLANE.speed;
    plane.altitude = 1000;
    plane.heading = 350;
    plane.alive = true;
    return { screen: SCREEN_PLAY, best: 0 };
  }

  if (name === 'end') {
    plane.alive = false;
    return { screen: SCREEN_OVER, best: 0 };
  }

  return { screen: SCREEN_TITLE, best: 0 };
}
