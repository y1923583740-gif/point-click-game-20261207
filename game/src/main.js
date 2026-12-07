// Boot and the one loop: input is read every frame, the session advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between three screens: title, play and ending.
//
// ?shot=start|play|puzzle|end (with &seed=N) stages that scene instead of running the
// loop, paints it twice at a fixed time and sets window.__shotReady for a screenshot —
// the same mechanism the kit's starter uses.
import { STEP } from './config.js';
import { createInput, ACTION_CONFIRM } from './input.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createSession } from './session.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;
/** The fixed time the screenshot scenes are painted at, so the beam and waves hold still. */
const SHOT_TIME = 8;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const session = createSession(seed);
const renderer = createRenderer(canvas);

/** A small read-only hook for the game's own playthrough test: the screen, the scene,
// the puzzle flags, the pocket, and where Elara stands. It changes nothing. */
window.__debugState = () => ({
  screen: session.screen,
  scene: session.puzzles.scene(),
  flags: { ...session.flags },
  inventory: session.inventory.list().map((item) => item.id),
  dialogue: session.dialogue ? session.dialogue.lines[session.dialogue.index] : null,
  elara: {
    x: Math.round(session.elara.x),
    targetX: Math.round(session.elara.targetX),
    queued: session.elara.queued !== null,
  },
});

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  let staged;
  try {
    staged = stageShot(name, session);
    window.__shotOk = true;
  } catch (err) {
    window.__shotOk = false;
    window.__shotError = String(err && err.message ? err.message : err);
    staged = { screen: session.screen, log: [] };
  }
  window.__shotLog = staged.log;
  const state = session.renderState();
  let painted = 0;
  function paint() {
    renderer.draw(state, session.screen, SHOT_TIME);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let time = 0;
  let accumulator = 0;
  let last = performance.now();
  let leftHeld = false;
  let rightHeld = false;

  window.addEventListener('keydown', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') leftHeld = true;
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') rightHeld = true;
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') leftHeld = false;
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') rightHeld = false;
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const click = input.takeClick();
    if (click) session.clickAt(click.x, click.y);
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (session.screen === SCREEN_TITLE) session.start();
      else if (session.screen === SCREEN_END) session.reset();
      else if (session.dialogue) session.advanceDialogue();
    }

    const pointer = input.pointer();
    session.hoverAt(pointer.x, pointer.y, pointer.inside);

    // Arrow keys walk Elara directly, for players who prefer the keyboard.
    if (session.screen === SCREEN_PLAY && !session.dialogue && (leftHeld || rightHeld)) {
      const direction = (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);
      const scene = session.puzzles.sceneData();
      session.elara.queued = null;
      session.elara.walkTo(session.elara.x + direction * 240, scene.walkMin, scene.walkMax);
    }

    while (accumulator >= STEP) {
      session.step(STEP);
      time += STEP;
      accumulator -= STEP;
    }
    renderer.draw(session.renderState(), session.screen, time);
  }

  announce('The Last Light of Gull Rock. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
