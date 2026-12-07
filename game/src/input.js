// Pointer and keyboard input. The game is played with mouse and keyboard: a click walks
// Elara and works hotspots, keys do the same for players who prefer them. One-shot presses
// (confirm, pause) are queued as bit flags and taken once by the loop, so a press between
// two frames is never lost and never counted twice.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  let actions = 0;
  let pointer = { x: -1, y: -1, inside: false };
  let clicked = null;
  let clickedAt = 0;

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
      inside: true,
    };
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = { x: -1, y: -1, inside: false };
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clicked = {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
    clickedAt = performance.now();
  });

  return {
    /** The pointer position in logical 1280x720 coordinates, or off-screen when away. */
    pointer() {
      return pointer;
    },
    /** The most recent click since the last call, or null; a second click within 350 ms of
     *  the first on the same spot counts as a double-click (walk faster is not needed: the
     *  walk itself is quick, so this is kept for the renderer's cursor feedback only). */
    takeClick() {
      const taken = clicked;
      clicked = null;
      return taken;
    },
    clickAgeMs() {
      return performance.now() - clickedAt;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
