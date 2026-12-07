// Mouse and keyboard input. Pointer moves report a logical position so the game
// can highlight the hotspot under the cursor; pointer clicks and the confirm key
// are queued as one-shot actions and taken once by the loop, so a click between
// two frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;

const CONFIRM_KEYS = new Set(['Space', 'Enter']);
const RESTART_KEYS = new Set(['KeyR']);

export function createLanternInput(canvas, toLogical) {
  let actions = 0;
  let mouse = { x: -1, y: -1 };
  let click = null;
  let mouseInside = false;

  window.addEventListener('keydown', (event) => {
    if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (RESTART_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
      event.preventDefault();
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    mouse = toLogical(event.clientX, event.clientY);
    mouseInside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    mouseInside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    click = toLogical(event.clientX, event.clientY);
  });

  return {
    /** The cursor's logical position, or null when it has left the canvas. */
    mousePosition() {
      return mouseInside ? mouse : null;
    },
    /** The queued click's logical position, taken once. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    /** The one-shot key presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
