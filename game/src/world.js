import { FIELD, PLANE, TERRAIN, TARGET } from './config.js';
import { createRandom } from './random.js';

export const EVENT_TARGET = 1;
export const EVENT_GROUND = 2;
export const EVENT_OVER = 4;

export function createWorld(random) {
  const plane = {
    x: FIELD.width / 2, y: FIELD.height / 2,
    vx: PLANE.speed, vy: 0,
    angle: 0, pitch: 0,
    speed: PLANE.speed,
    altitude: 1000,
    heading: 0,
    alive: true,
  };

  // Terrain segments
  const terrain = [];
  for (let i = 0; i < TERRAIN.segmentCount; i += 1) {
    terrain.push({
      x: i * TERRAIN.segmentWidth,
      height: TERRAIN.hillHeight * (0.5 + random()),
      detail: random(),
    });
  }

  // Target rings ahead
  const rings = [];
  for (let i = 0; i < TARGET.ringCount; i += 1) {
    rings.push({
      x: TARGET.firstRingDistance + i * TARGET.ringSpacing,
      y: FIELD.height / 2 + (random() - 0.5) * 200,
      radius: TARGET.ringRadius,
      passed: false,
    });
  }

  // Clouds
  const clouds = [];
  for (let i = 0; i < CLOUD.count; i += 1) {
    clouds.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height * 0.6,
      size: CLOUD.sizeRange[0] + random() * (CLOUD.sizeRange[1] - CLOUD.sizeRange[0]),
      speed: CLOUD.speed * (0.5 + random()),
    });
  }

  let distance = 0;
  let targetsPassed = 0;

  function reset() {
    plane.x = FIELD.width / 2;
    plane.y = FIELD.height / 2;
    plane.vx = PLANE.speed;
    plane.vy = 0;
    plane.angle = 0;
    plane.pitch = 0;
    plane.speed = PLANE.speed;
    plane.altitude = 1000;
    plane.heading = 0;
    plane.alive = true;
    distance = 0;
    targetsPassed = 0;
  }

  function step(input, dt) {
    if (!plane.alive) return EVENT_OVER;

    // Throttle
    const throttle = input.throttle();
    plane.speed += throttle * PLANE.accel * dt;
    plane.speed = Math.min(Math.max(plane.speed, PLANE.minSpeed), PLANE.maxSpeed);

    // Turn and pitch from input
    const rollInput = input.roll();
    const pitchInput = input.pitch();

    // Mouse aiming: move plane toward mouse
    if (input.mouseX !== undefined && input.mouseY !== undefined) {
      const dx = input.mouseX - plane.x;
      const dy = input.mouseY - plane.y;
      const targetAngle = Math.atan2(dy, dx) * 180 / Math.PI - 90;
      const angleDiff = ((targetAngle - plane.angle + 540) % 360) - 180;
      plane.angle += angleDiff * 0.1;
      plane.pitch = -angleDiff * 0.3;
    } else {
      plane.angle += rollInput * PLANE.turnRate * dt * 60;
      plane.pitch = pitchInput * PLANE.pitchRate * 10;
    }

    // Apply physics
    const rad = plane.angle * Math.PI / 180;
    plane.vx = Math.cos(rad) * plane.speed;
    plane.vy = Math.sin(rad) * plane.speed;

    plane.x += plane.vx * dt;
    plane.y += plane.vy * dt;

    // Keep in bounds vertically
    if (plane.y < 50) { plane.y = 50; plane.vy = 0; }
    if (plane.y > FIELD.height - 50) { plane.y = FIELD.height - 50; plane.vy = 0; }

    // Update altitude based on vertical movement
    plane.altitude -= plane.vy * 10 * dt;
    plane.altitude = Math.max(0, plane.altitude);

    // Update heading
    plane.heading = plane.angle;

    // Scroll terrain
    distance += plane.speed * dt;
    const scroll = plane.speed * dt;
    for (let i = 0; i < terrain.length; i += 1) {
      terrain[i].x -= scroll;
      if (terrain[i].x + TERRAIN.segmentWidth < 0) {
        terrain[i].x = terrain.reduce((max, t) => Math.max(max, t.x + TERRAIN.segmentWidth), 0);
        terrain[i].height = TERRAIN.hillHeight * (0.5 + random());
        terrain[i].detail = random();
      }
    }

    // Scroll clouds
    for (const cloud of clouds) {
      cloud.x -= cloud.speed * dt;
      if (cloud.x < -cloud.size) cloud.x = FIELD.width + cloud.size;
    }

    // Move rings toward plane
    let events = 0;
    for (const ring of rings) {
      ring.x -= scroll;
      if (!ring.passed && ring.x + ring.radius < plane.x) {
        ring.passed = true;
        targetsPassed += 1;
        events |= EVENT_TARGET;
      }
      if (ring.x + ring.radius < -200) {
        ring.x = rings.reduce((max, r) => Math.max(max, r.x + TARGET.ringSpacing), TARGET.firstRingDistance + distance) + TARGET.ringSpacing;
        ring.y = FIELD.height / 2 + (random() - 0.5) * 300;
        ring.radius = TARGET.ringRadius;
        ring.passed = false;
      }
    }

    // Check ground collision
    const groundY = TERRAIN.groundY - getTerrainHeightAt(terrain, plane.x);
    if (plane.y + PLANE.height / 2 > groundY) {
      plane.y = groundY - PLANE.height / 2;
      plane.alive = false;
      events |= EVENT_GROUND | EVENT_OVER;
    }

    return events;
  }

  function getTerrainHeightAt(terrain, x) {
    let height = TERRAIN.hillHeight * 0.5;
    for (let i = 0; i < terrain.length - 1; i += 1) {
      if (x >= terrain[i].x && x <= terrain[i + 1].x) {
        const t = (x - terrain[i].x) / TERRAIN.segmentWidth;
        height = terrain[i].height * (1 - t) + terrain[i + 1].height * t;
        break;
      }
    }
    return height;
  }

  return { plane, terrain, rings, clouds, step, reset,
    get distance() { return distance; },
    get targetsPassed() { return targetsPassed; },
  };
}

import { POWERUP, WEATHER } from './config.js';

// Extended world state
export function createWorldExtended(random) {
  const base = createWorld(random);
  
  let powerups = [];
  let weather = "clear";
  let weatherTimer = 0;
  let scoreMultiplier = 1;
  
  const origStep = base.step;
  
  base.step = function(input, dt) {
    const events = origStep(input, dt);
    
    // Spawn power-ups
    if (random() < POWERUP.spawnRate * dt * 60) {
      powerups.push({
        x: FIELD.width + 100,
        y: 100 + random() * (FIELD.height - 200),
        type: POWERUP.types[Math.floor(random() * POWERUP.types.length)],
        active: true,
      });
    }
    
    // Update power-ups
    powerups = powerups.filter(p => p.active && p.x > -50);
    for (const p of powerups) {
      p.x -= base.plane.speed * dt;
    }
    
    // Weather system
    weatherTimer += dt * 1000;
    if (weatherTimer >= WEATHER.changeInterval) {
      weatherTimer = 0;
      weather = WEATHER.types[Math.floor(random() * WEATHER.types.length)];
    }
    
    return { ...events, weather, powerups, scoreMultiplier };
  };
  
  base.getWeather = () => weather;
  base.getPowerups = () => powerups;
  base.getScoreMultiplier = () => scoreMultiplier;
  
  return base;
}

export { createWorldExtended };
