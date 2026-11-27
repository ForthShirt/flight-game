// Keyboard and pointer input for the flight game
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_ACCEL = 4;
export const ACTION_BRAKE = 8;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const ACCEL = new Set(['KeyF', 'Space']);
const BRAKE = new Set(['KeyS', 'KeyB']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let up = false, down = false, left = false, right = false;
  let accel = false, brake = false;
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (UP.has(event.code)) up = true;
    else if (DOWN.has(event.code)) down = true;
    else if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (ACCEL.has(event.code)) accel = true;
    else if (BRAKE.has(event.code)) brake = true;
    else if (CONFIRM.has(event.code)) { if (!event.repeat) actions |= ACTION_CONFIRM; }
    else if (PAUSE.has(event.code)) { if (!event.repeat) actions |= ACTION_PAUSE; }
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (UP.has(event.code)) up = false;
    else if (DOWN.has(event.code)) down = false;
    else if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
    else if (ACCEL.has(event.code)) accel = false;
    else if (BRAKE.has(event.code)) brake = false;
  });
  target.addEventListener('pointerdown', () => { actions |= ACTION_CONFIRM; });
  window.addEventListener('blur', () => {
    up = down = left = right = accel = brake = false;
  });

  return {
    pitch() { return (down ? 1 : 0) - (up ? 1 : 0); },
    roll() { return (right ? 1 : 0) - (left ? 1 : 0); },
    throttle() { return accel ? 1 : brake ? -1 : 0; },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    mouseX: 0, mouseY: 0,
  };
}

window.addEventListener('pointermove', (event) => {
  // Stored externally via the input object setter
});
