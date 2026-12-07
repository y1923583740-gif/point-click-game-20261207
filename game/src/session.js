// The session: the whole game state and the rules that wire it together. The renderer
// paints this, the input feeds it clicks, and shots.js drives it with scripted clicks
// to stage the screenshots. Nothing here touches the DOM or the canvas; main.js owns
// the loop and the screen, render.js owns the painting.
import { FIELD, STEP } from './config.js';
import {
  ENDING_LINES_GOOD, ENDING_LINES_PLAIN, INTRO_LINES, ITEMS, SCENES,
} from './data.js';
import { createCharacter } from './character.js';
import { createInventory } from './inventory.js';
import { createPuzzles } from './puzzles.js';
import { sfx } from './audio.js';

/** Inventory slot geometry, shared with render.js: four 64px slots from x=24. */
export const SLOT_X = (i) => 24 + i * 76;
export const SLOT_Y = FIELD.sceneBottom + 30;
export const SLOT_W = 64;
export const SLOT_H = 64;

/** The verb each hotspot answers to, for the cursor label. */
const VERBS = {
  mantel: 'Take the matches',
  'key-hook': 'Take the brass key',
  'oil-under-table': 'Take the oil can',
  'rag-chair': 'Take the clean rag',
  note: "Read Bram's note",
  finn: 'Talk to Finn',
  'lighthouse-door': 'Climb the tower',
  'cottage-door': 'Enter the cottage',
  'door-out': 'Step outside',
  'stairs-down': 'Climb down',
  telescope: 'Look through the telescope',
  gull: 'Look at the gull',
  ship: 'Look at the ship',
  lamp: 'Look at the lamp',
  lens: 'Look at the lens',
  window: 'Look out to sea',
  logbook: 'Read the logbook',
};

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

export function createSession(seed) {
  void seed;
  let puzzles;
  let inventory;
  let elara;
  let screen;
  let dialogue;
  let pendingEnd;
  let endingLines;
  let endingStats;
  let hoverId;
  let hoverLabel;
  let pointer;
  let gameTime;
  let clicks;

  function reset() {
    puzzles = createPuzzles();
    inventory = createInventory();
    const scene = puzzles.sceneData();
    elara = createCharacter(scene.startX, scene.groundY);
    screen = 'title';
    dialogue = null;
    pendingEnd = false;
    endingLines = [];
    endingStats = '';
    hoverId = null;
    hoverLabel = null;
    pointer = { x: -1, y: -1, inside: false };
    gameTime = 0;
    clicks = 0;
  }

  reset();

  function objective() {
    const f = puzzles.flags;
    if (screen === 'end') return 'The light is lit.';
    if (!inventory.has('key') && !f.doorUnlocked) return 'Light the lamp before dawn — start in the cottage.';
    if (!f.doorUnlocked) return 'Unlock the lighthouse door with the brass key.';
    if (!f.lampFilled) return 'Fill the lamp with oil from the can.';
    if (!f.lampLit) return 'Light the lamp with a match.';
    if (!f.lensClean) return 'Clean the lens — then look out to sea.';
    return 'Look out to sea and bring her home.';
  }

  function finishEnd() {
    screen = 'end';
    endingLines = puzzles.flags.lensClean ? ENDING_LINES_GOOD : ENDING_LINES_PLAIN;
    endingStats = `Lit in ${formatTime(gameTime)} · ${clicks} clicks · ${inventory.count()} things carried`;
    sfx.fanfare();
  }

  function advanceDialogue() {
    if (!dialogue) return false;
    dialogue.index += 1;
    if (dialogue.index >= dialogue.lines.length) {
      dialogue = null;
      if (pendingEnd) {
        pendingEnd = false;
        finishEnd();
      }
      return true;
    }
    return false;
  }

  function doArrive(queued) {
    const result = puzzles.arrive(queued.spotId, queued.usedItem, inventory);
    if (result.take) {
      inventory.add(result.take);
      sfx.pickup();
    }
    if (result.scene) {
      const next = SCENES[result.scene];
      puzzles.enterScene(result.scene);
      elara.teleport(next.startX, next.groundY);
    }
    if (result.end) pendingEnd = true;
    if (result.lines && result.lines.length > 0) dialogue = { lines: result.lines, index: 0 };
  }

  function findSpot(x, y) {
    const scene = puzzles.sceneData();
    let best = null;
    let bestDistance = Infinity;
    for (const spot of scene.hotspots) {
      const distance = Math.hypot(spot.x - x, spot.y - y);
      if (distance <= spot.r + 14 && distance < bestDistance) {
        best = spot;
        bestDistance = distance;
      }
    }
    return best;
  }

  const session = {
    get screen() {
      return screen;
    },
    get dialogue() {
      return dialogue;
    },
    get elara() {
      return elara;
    },
    get inventory() {
      return inventory;
    },
    get puzzles() {
      return puzzles;
    },
    get flags() {
      return puzzles.flags;
    },
    get pendingEnd() {
      return pendingEnd;
    },
    get gameTime() {
      return gameTime;
    },
    get clicks() {
      return clicks;
    },
    /** Direct access to the current scene's hotspot by id (used by the shot scripts). */
    spot(id) {
      return puzzles.hotspot(id);
    },
    /** Stage a dialogue line directly (used by the shot scripts to frame a shot). */
    setDialogue(lines) {
      dialogue = { lines, index: 0 };
    },
    clearDialogue() {
      dialogue = null;
    },

    start() {
      screen = 'play';
      gameTime = 0;
      clicks = 0;
      dialogue = { lines: INTRO_LINES, index: 0 };
    },

    reset() {
      reset();
    },

    /** Advance the dialogue one line; returns true when a dialogue just closed. */
    advanceDialogue,

    clickAt(x, y) {
      clicks += 1;
      sfx.unlock();
      if (screen === 'title') {
        this.start();
        return;
      }
      if (screen === 'end') {
        reset();
        return;
      }
      if (dialogue) {
        advanceDialogue();
        return;
      }
      if (y >= FIELD.sceneBottom) {
        for (let i = 0; i < 4; i += 1) {
          if (x >= SLOT_X(i) && x <= SLOT_X(i) + SLOT_W && y >= SLOT_Y && y <= SLOT_Y + SLOT_H) {
            const item = inventory.list()[i];
            if (item) {
              inventory.select(item.id);
              sfx.click();
            }
            return;
          }
        }
        return;
      }
      const scene = puzzles.sceneData();
      const spot = findSpot(x, y);
      if (spot) {
        elara.walkTo(spot.standX, scene.walkMin, scene.walkMax);
        elara.queued = { spotId: spot.id, usedItem: inventory.selected() };
        sfx.click();
      } else {
        elara.queued = null;
        elara.walkTo(x, scene.walkMin, scene.walkMax);
      }
    },

    /** Track the pointer for hover labels; call every frame with logical coordinates. */
    hoverAt(x, y, inside) {
      pointer = { x, y, inside };
      hoverId = null;
      hoverLabel = null;
      if (screen !== 'play' || dialogue) return;
      if (y >= FIELD.sceneBottom) {
        for (let i = 0; i < 4; i += 1) {
          if (x >= SLOT_X(i) && x <= SLOT_X(i) + SLOT_W && y >= SLOT_Y && y <= SLOT_Y + SLOT_H) {
            const item = inventory.list()[i];
            if (item) {
              hoverLabel = inventory.selected() === item.id
                ? `${item.name} — click to put it away`
                : `${item.name} — click to hold it out`;
            }
            return;
          }
        }
        return;
      }
      const spot = findSpot(x, y);
      if (!spot) return;
      hoverId = spot.id;
      const selected = inventory.selected();
      if (selected) {
        const item = ITEMS[selected];
        hoverLabel = `Use ${item.name} on ${spot.label}`;
      } else if (spot.id === 'lighthouse-door' && !puzzles.flags.doorUnlocked) {
        hoverLabel = 'Lighthouse door — locked';
      } else {
        hoverLabel = VERBS[spot.id] ?? `Look at ${spot.label}`;
      }
    },

    step(dt) {
      if (screen !== 'play') return;
      gameTime += dt;
      elara.step(dt);
      if (elara.arrived() && elara.queued) {
        const queued = elara.queued;
        elara.queued = null;
        doArrive(queued);
      }
    },

    /** The single object the renderer paints. */
    renderState() {
      return {
        sceneId: puzzles.scene(),
        sceneData: puzzles.sceneData(),
        elara,
        inventory,
        flags: puzzles.flags,
        dialogue,
        hoverId,
        hoverLabel,
        pointer,
        objective: objective(),
        endingLines,
        endingStats,
        screen,
      };
    },
  };

  return session;
}

export { STEP };
