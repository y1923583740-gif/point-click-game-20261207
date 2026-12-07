// Elara, the keeper: where she stands, where she is walking to, and the little bob and
// leg-swing that says she is walking rather than sliding. The walk is quick on purpose:
// a click far away still feels quick, and the game never leaves the player waiting.
import { WALK_SPEED } from './config.js';

export function createCharacter(startX, groundY) {
  return {
    x: startX,
    y: groundY,
    targetX: startX,
    facing: 1,
    /** Walk-phase, advanced while moving; drives the leg swing and the bob. */
    phase: 0,
    moving: false,
    /** A hotspot action queued to run when Elara reaches its stand point. */
    queued: null,

    walkTo(x, min, max) {
      this.targetX = Math.max(min, Math.min(max, x));
      if (Math.abs(this.targetX - this.x) > 4) this.facing = this.targetX > this.x ? 1 : -1;
    },
    stop() {
      this.targetX = this.x;
      this.moving = false;
    },
    /** True when Elara stands still (or close enough that the next frame stops her). */
    arrived() {
      return Math.abs(this.targetX - this.x) <= 4;
    },
    teleport(x, groundY) {
      this.x = x;
      this.targetX = x;
      this.y = groundY;
      this.moving = false;
      this.queued = null;
    },
    step(dt) {
      const distance = this.targetX - this.x;
      if (Math.abs(distance) <= 4) {
        this.x = this.targetX;
        this.moving = false;
        this.phase = 0;
        return;
      }
      this.moving = true;
      const stride = WALK_SPEED * dt;
      this.x += Math.max(-stride, Math.min(stride, distance));
      this.phase += dt * 11;
    },
  };
}
