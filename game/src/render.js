import { FIELD, PALETTE, PLANE, HUD, TERRAIN, TARGET } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    ctx.scale(ratio, ratio);
  }

  window.addEventListener('resize', resize);
  resize();

  function clear() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawSky() {
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height * 0.7);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height * 0.7);
  }

  function drawClouds(clouds) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    for (const c of clouds) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.size * 0.4, 0, Math.PI * 2);
      ctx.arc(c.x + c.size * 0.3, c.y - c.size * 0.2, c.size * 0.5, 0, Math.PI * 2);
      ctx.arc(c.x + c.size * 0.6, c.y, c.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTerrain(terrain, planeY) {
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height);
    for (let i = 0; i < terrain.length; i += 1) {
      const t = terrain[i];
      const groundY = TERRAIN.groundY - t.height;
      ctx.lineTo(t.x + TERRAIN.segmentWidth, groundY);
    }
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, TERRAIN.groundY - TERRAIN.hillHeight, 0, FIELD.height);
    grad.addColorStop(0, PALETTE.groundDark);
    grad.addColorStop(1, PALETTE.ground);
    ctx.fillStyle = grad;
    ctx.fill();

    // Ground detail lines
    ctx.strokeStyle = PALETTE.hudDim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < terrain.length; i += 1) {
      const t = terrain[i];
      const groundY = TERRAIN.groundY - t.height;
      ctx.moveTo(t.x, groundY);
      ctx.lineTo(t.x + TERRAIN.segmentWidth * 0.7, groundY - t.detail * TERRAIN.detailHeight);
      ctx.moveTo(t.x + TERRAIN.segmentWidth * 0.7, groundY - t.detail * TERRAIN.detailHeight);
      ctx.lineTo(t.x + TERRAIN.segmentWidth, groundY);
    }
    ctx.stroke();
  }

  function drawRunway(rings, planeX) {
    // Draw runway at the far end
    const runwayX = rings.reduce((max, r) => Math.max(max, r.x), 0) + TARGET.ringSpacing;
    const runwayY = TERRAIN.groundY;
    const runwayWidth = 200;
    const runwayLength = 600;

    ctx.fillStyle = PALETTE.runway;
    ctx.fillRect(runwayX - runwayWidth / 2, runwayY - 10, runwayWidth, runwayLength);

    ctx.strokeStyle = PALETTE.runwayEdge;
    ctx.lineWidth = 4;
    ctx.setLineDash([20, 20]);
    ctx.beginPath();
    ctx.moveTo(runwayX, runwayY);
    ctx.lineTo(runwayX, runwayY - runwayLength);
    ctx.stroke();
    ctx.setLineDash([]);

    // Center line
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(runwayX - runwayWidth / 2 + 50, runwayY);
    ctx.lineTo(runwayX - runwayWidth / 2 + 50, runwayY - runwayLength);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target at end of runway
    ctx.fillStyle = '#ff0000';
    ctx.beginPath();
    ctx.arc(runwayX, runwayY - runwayLength, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRings(rings) {
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 4;
    ctx.fillStyle = 'rgba(0, 255, 0, 0.1)';
    for (const ring of rings) {
      if (ring.passed) continue;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();
      // Inner ring
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawPlane(plane) {
    ctx.save();
    ctx.translate(plane.x, plane.y);
    ctx.rotate(plane.angle * Math.PI / 180);

    // Fuselage
    ctx.fillStyle = PALETTE.plane;
    ctx.beginPath();
    ctx.moveTo(-PLANE.width / 2, -PLANE.height / 4);
    ctx.lineTo(PLANE.width / 2, 0);
    ctx.lineTo(-PLANE.width / 2, PLANE.height / 4);
    ctx.closePath();
    ctx.fill();

    // Cockpit
    ctx.fillStyle = PALETTE.planeAccent;
    ctx.beginPath();
    ctx.arc(-PLANE.width / 6, 0, PLANE.height / 6, 0, Math.PI * 2);
    ctx.fill();

    // Wings
    ctx.fillStyle = PALETTE.plane;
    ctx.beginPath();
    ctx.moveTo(-PLANE.width / 3, -PLANE.height / 8);
    ctx.lineTo(-PLANE.width / 3 - 40, -PLANE.height / 8 + 10);
    ctx.lineTo(-PLANE.width / 3 - 40, -PLANE.height / 8 - 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-PLANE.width / 3, PLANE.height / 8);
    ctx.lineTo(-PLANE.width / 3 - 40, PLANE.height / 8 + 10);
    ctx.lineTo(-PLANE.width / 3 - 40, PLANE.height / 8 - 10);
    ctx.closePath();
    ctx.fill();

    // Tail
    ctx.beginPath();
    ctx.moveTo(PLANE.width / 4, -PLANE.height / 6);
    ctx.lineTo(PLANE.width / 2, -PLANE.height / 3);
    ctx.lineTo(PLANE.width / 2, PLANE.height / 3);
    ctx.lineTo(PLANE.width / 4, PLANE.height / 6);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Plane glow
    ctx.fillStyle = 'rgba(224, 224, 224, 0.3)';
    ctx.beginPath();
    ctx.arc(plane.x, plane.y, PLANE.width, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHUD(plane, targetsPassed) {
    ctx.fillStyle = PALETTE.hud;
    ctx.font = HUD.font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const alt = Math.round(plane.altitude);
    const spd = Math.round(plane.speed);
    const hdg = Math.round(plane.heading);

    ctx.fillText(`ALT ${alt}ft`, 20, 20);
    ctx.fillText(`SPD ${spd}kt`, 20, 50);
    ctx.fillText(`HDG ${hdg}°`, 20, 80);
    ctx.fillText(`RINGS ${targetsPassed}`, 20, 110);

    // Artificial horizon
    ctx.save();
    ctx.translate(200, 100);
    const pitch = plane.pitch * 0.5;
    const roll = plane.angle * 0.3;
    ctx.rotate(roll * Math.PI / 180);
    ctx.translate(0, pitch * 2);

    // Sky
    ctx.fillStyle = PALETTE.skyTop;
    ctx.fillRect(-80, -80, 160, 80);
    // Ground
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(-80, 0, 160, 80);
    // Horizon line
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-80, 0);
    ctx.lineTo(80, 0);
    ctx.stroke();
    // Plane symbol
    ctx.strokeStyle = PALETTE.hud;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(0, -10);
    ctx.lineTo(15, 0);
    ctx.stroke();
    ctx.restore();

    // Speed tape (right side)
    ctx.save();
    ctx.translate(FIELD.width - 80, 100);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = HUD.smallFont;
    ctx.textAlign = 'center';
    ctx.fillText('SPEED', 0, -100);
    ctx.fillStyle = PALETTE.hud;
    ctx.fillText(spd, 0, -70);
    ctx.restore();

    // Altitude tape (right side below speed)
    ctx.save();
    ctx.translate(FIELD.width - 80, 180);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = HUD.smallFont;
    ctx.textAlign = 'center';
    ctx.fillText('ALTITUDE', 0, -100);
    ctx.fillStyle = PALETTE.hud;
    ctx.fillText(alt, 0, -70);
    ctx.restore();
  }

  function drawTitle() {
    ctx.fillStyle = PALETTE.hud;
    ctx.font = '48px "Courier New", Courier, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FLIGHT GAME', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.font = '24px "Courier New", Courier, monospace';
    ctx.fillText('Arrow keys / Mouse to fly', FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.fillText('Space to start', FIELD.width / 2, FIELD.height / 2 + 60);
  }

  function drawGameOver(plane, targetsPassed) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff4444';
    ctx.font = '48px "Courier New", Courier, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CRASHED', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.fillStyle = PALETTE.hud;
    ctx.font = '24px "Courier New", Courier, monospace';
    ctx.fillText(`Rings passed: ${targetsPassed}`, FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.fillText('Space to restart', FIELD.width / 2, FIELD.height / 2 + 60);
  }

  
  function drawWeather(weather) {
    if (weather === "clear") return;
    ctx.save();
    if (weather === "cloudy") {
      ctx.fillStyle = "rgba(100, 100, 120, 0.3)";
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    } else if (weather === "stormy") {
      ctx.fillStyle = "rgba(60, 60, 80, 0.5)";
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.strokeStyle = "rgba(200, 200, 255, 0.3)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * FIELD.width, 0);
        ctx.lineTo(Math.random() * FIELD.width - 50, FIELD.height);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  
  function drawPowerups(powerups, scrollX) {
    ctx.fillStyle = "#ffd700";
    for (const p of powerups) {
      const wx = p.x - scrollX;
      if (wx < -50 || wx > FIELD.width + 50) continue;
      ctx.beginPath();
      ctx.arc(wx, p.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  
  return { clear, drawSky, drawClouds, drawTerrain, drawRunway, drawRings,
           drawPlane, drawHUD, drawTitle, drawGameOver, resize };
}

export { drawWeather, drawPowerups };
