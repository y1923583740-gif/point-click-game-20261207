// The puzzles: every rule about what a click does, in one place. Nothing here draws
// anything and nothing here touches the DOM; it reads the data in data.js, changes the
// game state, and returns the lines the dialogue panel should show. Puzzles are solved
// from the story — key, oil, match, rag, in Bram's order — never by combining everything
// with everything, and lighting the lamp changes the scene itself: the beam appears,
// the gull comes back, the ship turns.
//
// A click on a hotspot does two things at once: Elara walks to its stand point, and the
// action waits for her arrival. Walking and using the answer happen together, the way a
// point and click game should feel.
import {
  FINN_LINES, GENERIC_LINES, ITEMS, SCENES, USE_LINES,
} from './data.js';
import { sfx } from './audio.js';

export function createPuzzles() {
  const flags = {
    doorUnlocked: false,
    lampFilled: false,
    lampLit: false,
    lensClean: false,
    finnMet: false,
    noteRead: false,
    ended: false,
  };

  /** The scene the player is in: 'cliff' | 'cottage' | 'lampRoom'. */
  let sceneId = 'cliff';

  function hotspot(id) {
    return SCENES[sceneId].hotspots.find((spot) => spot.id === id) ?? null;
  }

  return {
    flags,
    scene() {
      return sceneId;
    },
    sceneData() {
      return SCENES[sceneId];
    },
    hotspot,

    /** Move to another scene (through a door or stairs). Elara reappears at its start. */
    enterScene(next) {
      sceneId = next;
      return SCENES[next];
    },

    /**
     * What happens when Elara arrives at a hotspot. `usedItem` is the id of the inventory
     * item she is holding out, or null for a plain click. Returns
     * { lines, scene?, sound?, take?, end? } — the dialogue lines to show, and any
     * side-effect the caller should carry out (take an item, change scene, end the game).
     */
    arrive(spotId, usedItem, inventory) {
      const spot = hotspot(spotId);
      if (!spot) return { lines: [GENERIC_LINES.walkOnly] };

      // ---- Using an inventory item on a hotspot ----
      if (usedItem) {
        inventory.clearSelection();
        if (usedItem === 'key' && spotId === 'lighthouse-door') {
          if (flags.doorUnlocked) return { lines: [USE_LINES.keyOnDoorAlreadyOpen] };
          flags.doorUnlocked = true;
          sfx.door();
          return { lines: [USE_LINES.keyOnDoor] };
        }
        if (usedItem === 'oilcan' && spotId === 'lamp') {
          if (flags.lampFilled) return { lines: [USE_LINES.oilOnLampAlready] };
          flags.lampFilled = true;
          sfx.pickup();
          return { lines: [USE_LINES.oilOnLamp] };
        }
        if (usedItem === 'matches' && spotId === 'lamp') {
          if (flags.lampLit) return { lines: [GENERIC_LINES.lampAlreadyLit] };
          if (!flags.lampFilled) {
            sfx.locked();
            return { lines: [USE_LINES.matchesOnLampDry] };
          }
          flags.lampLit = true;
          sfx.lamp();
          return { lines: [USE_LINES.matchesOnLamp], lit: true };
        }
        if (usedItem === 'rag' && spotId === 'lens') {
          if (!flags.lampLit) return { lines: [GENERIC_LINES.needLampLitFirst] };
          if (flags.lensClean) return { lines: [USE_LINES.ragOnLensAlready] };
          flags.lensClean = true;
          sfx.fanfare();
          return { lines: [USE_LINES.ragOnLens, USE_LINES.ragOnLensDone] };
        }
        if (usedItem === 'key') return { lines: [USE_LINES.keyElsewhere] };
        if (usedItem === 'oilcan') return { lines: [USE_LINES.oilElsewhere] };
        if (usedItem === 'matches') return { lines: [USE_LINES.matchesElsewhere] };
        if (usedItem === 'rag') return { lines: [USE_LINES.ragElsewhere] };
        return { lines: [USE_LINES.nothingToUse] };
      }

      // ---- Plain clicks ----
      switch (spotId) {
        case 'lighthouse-door': {
          if (!flags.doorUnlocked) {
            sfx.locked();
            return { lines: [spot.locked] };
          }
          sfx.door();
          return { lines: [spot.unlocked], scene: 'lampRoom' };
        }
        case 'cottage-door':
          sfx.door();
          return { lines: [spot.enter], scene: 'cottage' };
        case 'door-out':
          sfx.door();
          return { lines: [], scene: 'cliff' };
        case 'stairs-down':
          sfx.door();
          return { lines: [], scene: 'cliff' };
        case 'finn': {
          if (!flags.finnMet) {
            flags.finnMet = true;
            return { lines: FINN_LINES.first };
          }
          return { lines: flags.lampLit ? FINN_LINES.afterLamp : FINN_LINES.again };
        }
        case 'mantel':
          if (inventory.has('matches')) return { lines: [GENERIC_LINES.takeTwice] };
          return { lines: [spot.take], take: ITEMS.matches };
        case 'key-hook':
          if (inventory.has('key')) return { lines: [GENERIC_LINES.takeTwice] };
          return { lines: [spot.take], take: ITEMS.key };
        case 'oil-under-table':
          if (inventory.has('oilcan')) return { lines: [GENERIC_LINES.takeTwice] };
          return { lines: [spot.take], take: ITEMS.oilcan };
        case 'rag-chair':
          if (inventory.has('rag')) return { lines: [GENERIC_LINES.takeTwice] };
          return { lines: [spot.take], take: ITEMS.rag };
        case 'note':
          flags.noteRead = true;
          return { lines: [spot.look] };
        case 'telescope':
          if (flags.lampLit) return { lines: [spot.lookAfterLamp], end: true };
          return { lines: [spot.look] };
        case 'gull':
          return { lines: [flags.lampLit ? spot.lookAfterLamp : spot.look] };
        case 'ship':
          if (flags.lampLit) return { lines: [spot.lookAfterLamp], end: true };
          return { lines: [spot.look] };
        case 'window':
          if (flags.lampLit) return { lines: [spot.lookAfterLamp], end: true };
          return { lines: [spot.look] };
        case 'lamp':
          if (flags.lampLit) return { lines: [spot.lookLit] };
          if (flags.lampFilled) return { lines: [spot.lookFilled] };
          return { lines: [flags.lampFilled ? spot.lookFilled : spot.look, GENERIC_LINES.needOilFirst] };
        case 'lens':
          return { lines: [flags.lensClean ? spot.lookClean : spot.look] };
        case 'logbook':
          return { lines: [spot.look] };
        default:
          return { lines: [spot.look ?? GENERIC_LINES.walkOnly] };
      }
    },
  };
}
