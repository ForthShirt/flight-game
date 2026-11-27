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
