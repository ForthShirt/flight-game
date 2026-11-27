// Flight Game - Configuration
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const PLANE = {
  width: 90, height: 60,
  speed: 300, maxSpeed: 600, minSpeed: 120,
  accel: 200, turnRate: 2.5, pitchRate: 2.0,
};
export const TERRAIN = {
  groundY: 560, segmentWidth: 200, segmentCount: 8,
  scrollSpeed: 1, hillHeight: 80, detailHeight: 30,
};
export const CLOUD = {
  count: 6, speed: 40, sizeRange: [60, 140],
};
export const TARGET = {
  ringCount: 5, ringSpacing: 400, ringRadius: 60,
  firstRingDistance: 800,
};
export const HUD = {
  font: '24px "Courier New", Courier, monospace',
  smallFont: '18px "Courier New", Courier, monospace',
  color: '#00ff00',
};
export const LEVEL = { seconds: 30, max: 1 };
export const PALETTE = {
  skyTop: '#1a2a3a', skyBottom: '#4a6a8a',
  ground: '#2d4a2d', groundDark: '#1e331e',
  plane: '#e0e0e0', planeAccent: '#ff6b35',
  runway: '#d4d4d4', runwayEdge: '#ffffff',
  ring: '#00ff00', hud: '#00ff00', hudDim: '#4a8a4a',
  text: '#eef1f5',
};
export const FONT = '"Courier New", Courier, monospace';
export const BEST_KEY = 'flight-game.best';


// === ADDITIONAL FEATURES ===
// Power-up system
export const POWERUP = {
  types: ["speed", "shield", "slow"],
  duration: 5000, // ms
  spawnRate: 0.002, // per frame
  speedBoost: 1.5,
  slowFactor: 0.5,
};

// Weather effects
export const WEATHER = {
  enabled: true,
  types: ["clear", "cloudy", "stormy"],
  changeInterval: 30000, // ms
  stormVisibilityReduction: 0.3,
};

// Difficulty progression
export const DIFFICULTY = {
  baseSpeedIncrease: 0.02, // per second
  maxSpeedCap: 800,
  ringSizeReduction: 0.5, // per level
};

// Terrain variation
export const TERRAIN_VARIATION = {
  mountainChance: 0.15,
  valleyChance: 0.1,
  maxSlope: 30, // degrees
};

// Audio cues (visual only - no audio files)
export const AUDIO_CUES = {
  engineHumm: true,
  stallWarning: true,
  groundProximity: true,
};
