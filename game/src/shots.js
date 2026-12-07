// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one plays the real game
// forward from a fresh session with scripted clicks — the same clicks a player would
// make, through the same session methods — so every frame is what a real playthrough
// looks like, and the same seed always gives the same frame. The 'end' script is the
// full playthrough, so it doubles as the game's own completion check: it throws if any
// step fails to land, and records every applied action in the returned log.
import { STEP } from './config.js';
import { INTRO_LINES, USE_LINES } from './data.js';
import { SLOT_X, SLOT_Y } from './session.js';

const MAX_STEPS = 60 * 20;

/** Step the session until `done()` is true, or throw: a stuck script is a loud failure. */
function stepUntil(session, done, what) {
  for (let i = 0; i < MAX_STEPS; i += 1) {
    session.step(STEP);
    if (done()) return;
  }
  throw new Error(`shot stalled waiting for: ${what}`);
}

/** Dismiss every dialogue line on screen. */
function settle(session) {
  while (session.dialogue) session.advanceDialogue();
}

/** Click a hotspot and wait until Elara has arrived and the action has run. */
function clickSpot(session, log, id) {
  const spot = session.spot(id);
  if (!spot) throw new Error(`shot: no hotspot ${id} in this scene`);
  settle(session);
  session.clickAt(spot.x, spot.y);
  stepUntil(session, () => session.elara.arrived() && !session.elara.queued, `arrive at ${id}`);
  settle(session);
  log.push(`arrived: ${id}`);
}

/** Hold an inventory item out, then click a hotspot with it. */
function useItem(session, log, itemId, spotId) {
  settle(session);
  const index = session.inventory.list().findIndex((item) => item.id === itemId);
  if (index === -1) throw new Error(`shot: inventory has no ${itemId}`);
  session.clickAt(SLOT_X(index) + 32, SLOT_Y + 32);
  log.push(`selected: ${itemId}`);
  clickSpot(session, log, spotId);
}

/** Walk Elara to a spot and leave her mid-stride, for a lively frame. */
function walkMidStride(session, x) {
  settle(session);
  session.elara.walkTo(x, 70, 1210);
  for (let i = 0; i < 26; i += 1) session.step(STEP);
}

function enterCottageAndGather(session, log) {
  clickSpot(session, log, 'cottage-door');
  clickSpot(session, log, 'mantel');
  clickSpot(session, log, 'oil-under-table');
  clickSpot(session, log, 'key-hook');
}

export function stageShot(name, session) {
  const log = [];
  session.start();
  settle(session);

  if (name === 'start') {
    // The cover: the cliff at night, Elara mid-walk, two things already in her pocket,
    // and the opening line on screen — a painted scene, a character, hotspots that
    // answer, a dialogue line, and an inventory strip with two objects.
    enterCottageAndGather(session, log);
    clickSpot(session, log, 'door-out');
    walkMidStride(session, 560);
    session.setDialogue(INTRO_LINES);
    log.push('framed: start');
    return { screen: session.screen, log };
  }

  if (name === 'play') {
    // Mid-game in the cottage: the note on the table, three things carried.
    enterCottageAndGather(session, log);
    clickSpot(session, log, 'note');
    walkMidStride(session, 700);
    session.setDialogue([
      'Bram\'s note, in his careful hand: "Key by the door. Oil under the table. Matches on the mantel. Never light the lamp dry."',
    ]);
    log.push('framed: play');
    return { screen: session.screen, log };
  }

  if (name === 'puzzle') {
    // The lamp lit: the beam sweeps, the room glows, the match line on screen.
    enterCottageAndGather(session, log);
    clickSpot(session, log, 'door-out');
    useItem(session, log, 'key', 'lighthouse-door');
    clickSpot(session, log, 'lighthouse-door');
    useItem(session, log, 'oilcan', 'lamp');
    useItem(session, log, 'matches', 'lamp');
    session.setDialogue([USE_LINES.matchesOnLamp]);
    log.push('framed: puzzle');
    return { screen: session.screen, log };
  }

  // 'end' (and anything else): the full playthrough to the dawn ending.
  enterCottageAndGather(session, log);
  clickSpot(session, log, 'rag-chair');
  clickSpot(session, log, 'door-out');
  useItem(session, log, 'key', 'lighthouse-door');
  clickSpot(session, log, 'lighthouse-door');
  useItem(session, log, 'oilcan', 'lamp');
  useItem(session, log, 'matches', 'lamp');
  useItem(session, log, 'rag', 'lens');
  clickSpot(session, log, 'window');
  if (session.screen !== 'end') throw new Error('shot: playthrough did not reach the ending');
  if (!session.flags.lampLit || !session.flags.lensClean || !session.flags.doorUnlocked) {
    throw new Error('shot: playthrough ended with a puzzle unsolved');
  }
  log.push('framed: end — full playthrough complete');
  return { screen: session.screen, log };
}
