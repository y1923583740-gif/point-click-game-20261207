// Everything the eye sees: the painted scenes, Elara, the hotspots, the inventory strip,
// the dialogue panel and the title and ending screens. All art is drawn with canvas
// shapes and gradients — no image files, no network — so the game is one self-contained
// set of static files. The playfield is a fixed 1280x720; the canvas is scaled to the
// window, so nothing here depends on the screen size.
import { FIELD, FONT, PALETTE, UI_FONT } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

// Stars are fixed once, from a seed, so every run paints the same sky.
const starRandom = createRandom(7);
const STARS = Array.from({ length: 90 }, () => ({
  x: starRandom() * FIELD.width,
  y: starRandom() * 260,
  r: 0.6 + starRandom() * 1.4,
  twinkle: starRandom() * Math.PI * 2,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, t, dawn) {
  const grad = ctx.createLinearGradient(0, 0, 0, 420);
  if (dawn) {
    grad.addColorStop(0, PALETTE.dawnSkyTop);
    grad.addColorStop(1, PALETTE.dawnSkyBottom);
  } else {
    grad.addColorStop(0, PALETTE.nightSkyTop);
    grad.addColorStop(1, PALETTE.nightSkyBottom);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, 430);
  if (!dawn) {
    for (const star of STARS) {
      const alpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The moon, low and patient.
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(1080, 110, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 234, 210, 0.25)';
    ctx.beginPath();
    ctx.arc(1080, 110, 48, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sea(ctx, t, dawn) {
  ctx.fillStyle = dawn ? '#4a6a8a' : PALETTE.sea;
  ctx.fillRect(0, 420, FIELD.width, 180);
  ctx.strokeStyle = dawn ? 'rgba(232, 165, 107, 0.5)' : PALETTE.seaLight;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 448 + row * 32;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 16) {
      const wave = Math.sin(x * 0.02 + t * 1.4 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // The Merryweather, a smudge of sail on the dark water.
  const shipX = dawn ? 980 : 1130;
  const shipY = 468;
  ctx.fillStyle = '#1a2233';
  ctx.fillRect(shipX - 34, shipY, 68, 10);
  ctx.fillRect(shipX - 6, shipY - 34, 4, 34);
  ctx.fillStyle = dawn ? '#f2e2c2' : '#d8d2c0';
  ctx.beginPath();
  ctx.moveTo(shipX - 2, shipY - 32);
  ctx.lineTo(shipX + 26, shipY - 6);
  ctx.lineTo(shipX - 2, shipY - 6);
  ctx.closePath();
  ctx.fill();
}

function lighthouse(ctx, t, lit, beamAngle) {
  // The tower: the clear focal point of the cliff scene.
  const x = 600;
  const baseY = 560;
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(x - 110, baseY);
  ctx.lineTo(x - 78, 430);
  ctx.lineTo(x + 78, 430);
  ctx.lineTo(x + 110, baseY);
  ctx.closePath();
  ctx.fill();
  // Tapered tower with red bands.
  ctx.fillStyle = PALETTE.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x - 42, baseY);
  ctx.lineTo(x - 30, 190);
  ctx.lineTo(x + 30, 190);
  ctx.lineTo(x + 42, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.fillRect(x - 38, 300, 76, 34);
  ctx.fillRect(x - 34, 430, 68, 30);
  // Gallery and lamp room.
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(x - 46, 168, 92, 22);
  ctx.fillStyle = lit ? PALETTE.lampGlow : '#3a3f4a';
  ctx.fillRect(x - 34, 128, 68, 40);
  ctx.fillStyle = '#2a2a33';
  ctx.beginPath();
  ctx.moveTo(x - 40, 128);
  ctx.lineTo(x, 100);
  ctx.lineTo(x + 40, 128);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    // The beam, sweeping slow across the water — the visible answer to the puzzle.
    ctx.save();
    ctx.translate(x, 148);
    ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255, 217, 122, 0.5)');
    beam.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(560, -70);
    ctx.lineTo(560, 70);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255, 217, 122, 0.18)';
    ctx.beginPath();
    ctx.arc(x, 148, 90, 0, Math.PI * 2);
    ctx.fill();
  }
  // The door.
  ctx.fillStyle = '#5a2e22';
  roundRect(ctx, x - 22, 470, 44, 90, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + 12, 516, 4, 0, Math.PI * 2);
  ctx.fill();
}

function cottage(ctx, t, lit) {
  // The keeper's cottage, small and warm against the cliff.
  const x = 168;
  const y = 430;
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(x - 95, y, 190, 130);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 110, y);
  ctx.lineTo(x, y - 62);
  ctx.lineTo(x + 110, y);
  ctx.closePath();
  ctx.fill();
  // Warm window, and the chimney's smoke.
  ctx.fillStyle = lit ? PALETTE.windowWarm : '#2c2a33';
  ctx.fillRect(x + 30, y + 30, 34, 40);
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 30, y + 30, 34, 40);
  ctx.strokeStyle = 'rgba(220, 220, 230, 0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 62, y - 52);
  ctx.quadraticCurveTo(x + 78 + Math.sin(t) * 6, y - 90, x + 66, y - 118);
  ctx.stroke();
  ctx.fillStyle = '#5a2e22';
  roundRect(ctx, x - 62, y + 52, 40, 78, 5);
  ctx.fill();
}

function gull(ctx, t, lit) {
  // The gull on her post: she judges, then — once the lamp is lit — approves.
  const x = 312 + Math.sin(t * 0.8) * 3;
  const y = 168 + Math.sin(t * 1.3) * 2;
  ctx.fillStyle = '#dfe3ea';
  ctx.beginPath();
  ctx.ellipse(x, y, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 13, y - 7, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 8);
  ctx.lineTo(x + 26, y - 5);
  ctx.lineTo(x + 18, y - 4);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    // She turns to face the beam.
    ctx.strokeStyle = '#dfe3ea';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 4);
    ctx.lineTo(x - 16, y + 12);
    ctx.stroke();
  }
}

function telescope(ctx) {
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(872, 520);
  ctx.lineTo(872, 470);
  ctx.stroke();
  ctx.fillStyle = '#6a5a34';
  ctx.save();
  ctx.translate(872, 462);
  ctx.rotate(-0.5);
  ctx.fillRect(-34, -8, 68, 16);
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(28, -6, 10, 12);
  ctx.restore();
}

function paintCliff(ctx, state, t) {
  const { flags } = state;
  sky(ctx, t, false);
  sea(ctx, t, false);
  // The cliff itself.
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 500);
  ctx.quadraticCurveTo(320, 470, 640, 520);
  ctx.quadraticCurveTo(960, 560, 1280, 500);
  ctx.lineTo(1280, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.grass;
  ctx.beginPath();
  ctx.moveTo(0, 505);
  ctx.quadraticCurveTo(320, 476, 640, 524);
  ctx.quadraticCurveTo(960, 562, 1280, 504);
  ctx.lineTo(1280, 516);
  ctx.quadraticCurveTo(960, 574, 640, 536);
  ctx.quadraticCurveTo(320, 488, 0, 517);
  ctx.closePath();
  ctx.fill();
  cottage(ctx, t, true);
  lighthouse(ctx, t, flags.lampLit, Math.sin(t * 0.35) * 0.5 - 0.35);
  gull(ctx, t, flags.lampLit);
  telescope(ctx);
  // Finn, mending nets by the dock.
  const finnX = 1062;
  const finnY = 540;
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.ellipse(finnX, finnY + 18, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a5a7a';
  ctx.beginPath();
  ctx.moveTo(finnX - 14, finnY + 16);
  ctx.lineTo(finnX - 10, finnY - 34);
  ctx.lineTo(finnX + 10, finnY - 34);
  ctx.lineTo(finnX + 14, finnY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.elaraSkin;
  ctx.beginPath();
  ctx.arc(finnX, finnY - 44, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6a4a2a';
  ctx.beginPath();
  ctx.arc(finnX, finnY - 48, 11, Math.PI, 0);
  ctx.fill();
  // His net, spread on the rock.
  ctx.strokeStyle = 'rgba(200, 200, 190, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(finnX + 26 + i * 12, finnY + 8);
    ctx.lineTo(finnX + 40 + i * 12, finnY - 14);
    ctx.stroke();
  }
}

function paintCottage(ctx, state, t) {
  const { flags, inventory } = state;
  // Warm plaster walls and a plank floor.
  ctx.fillStyle = '#7a5a40';
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneBottom);
  ctx.fillStyle = '#5e4630';
  ctx.fillRect(0, 520, FIELD.width, 80);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 540; y < FIELD.sceneBottom; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  // Wall planks, for texture on the high wall.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.lineWidth = 2;
  for (let y = 40; y < 520; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  // A framed picture of the lighthouse, and a hanging lantern, fill the high wall.
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(1060, 150, 120, 100);
  ctx.fillStyle = '#2a3a5e';
  ctx.fillRect(1068, 158, 104, 84);
  ctx.fillStyle = '#e8e0cc';
  ctx.fillRect(1112, 180, 12, 62);
  ctx.fillStyle = '#a63a2e';
  ctx.fillRect(1112, 200, 12, 10);
  ctx.fillStyle = '#16324a';
  ctx.fillRect(1068, 222, 104, 20);
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 88);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 202, 106, 0.22)';
  ctx.beginPath();
  ctx.arc(640, 112, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2a33';
  roundRect(ctx, 622, 90, 36, 44, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.windowWarm;
  ctx.fillRect(630, 100, 20, 24);
  // The fireplace, with a real flicker, and the mantel above it.
  const flicker = 0.75 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.08;
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(250, 220, 180, 300);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(286, 330, 108, 130);
  ctx.fillStyle = `rgba(255, ${Math.floor(150 * flicker)}, 60, ${0.85 * flicker})`;
  ctx.beginPath();
  ctx.moveTo(310, 460);
  ctx.quadraticCurveTo(330, 380 + Math.sin(t * 7) * 6, 340, 350);
  ctx.quadraticCurveTo(355, 390, 370, 460);
  ctx.closePath();
  ctx.fill();
  // The mantel shelf, with the matches and Bram's pipe on it.
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(250, 300, 180, 18);
  if (!inventory.has('matches')) {
    ctx.fillStyle = '#a63a2e';
    ctx.fillRect(327, 278, 26, 18);
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(327, 278, 26, 5);
  }
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(400, 272, 10, 28);
  // A shelf with jars on the right wall.
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(1140, 300, 110, 12);
  ctx.fillStyle = '#7a6a4a';
  ctx.fillRect(1152, 276, 18, 24);
  ctx.fillStyle = '#4a6a5a';
  ctx.fillRect(1180, 272, 18, 28);
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(1208, 278, 16, 22);
  // The table, the note, and the oil can beneath it.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(600, 430, 240, 16);
  ctx.fillRect(616, 446, 14, 76);
  ctx.fillRect(810, 446, 14, 76);
  ctx.fillStyle = '#f2ead8';
  ctx.save();
  ctx.translate(700, 428);
  ctx.rotate(-0.06);
  ctx.fillRect(-26, -16, 52, 32);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-18, -8 + i * 8);
    ctx.lineTo(18, -8 + i * 8);
    ctx.stroke();
  }
  ctx.restore();
  if (!inventory.has('oilcan')) {
    ctx.fillStyle = '#5a6a72';
    ctx.beginPath();
    ctx.arc(760, 500, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(772, 478, 22, 8);
    ctx.fillStyle = '#3a4a52';
    ctx.fillRect(754, 474, 12, 8);
  }
  // The chair with the rag.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(980, 420, 90, 12);
  ctx.fillRect(986, 432, 10, 88);
  ctx.fillRect(1054, 432, 10, 88);
  ctx.fillRect(980, 360, 12, 60);
  if (!inventory.has('rag')) {
    ctx.fillStyle = '#c8c8c0';
    ctx.beginPath();
    ctx.moveTo(996, 420);
    ctx.quadraticCurveTo(1020, 404, 1048, 418);
    ctx.lineTo(1052, 428);
    ctx.lineTo(998, 430);
    ctx.closePath();
    ctx.fill();
  }
  // The door out, and the key hook beside it.
  ctx.fillStyle = '#5a2e22';
  roundRect(ctx, 76, 350, 64, 170, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(128, 436, 4, 0, Math.PI * 2);
  ctx.fill();
  if (!inventory.has('key')) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(152, 330, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(152, 338);
    ctx.lineTo(152, 352);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(152, 346);
    ctx.lineTo(160, 346);
    ctx.stroke();
  }
  // A small rug, because Bram liked a rug.
  ctx.fillStyle = '#7a3a3a';
  ctx.beginPath();
  ctx.ellipse(640, 560, 150, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a65a4a';
  ctx.beginPath();
  ctx.ellipse(640, 560, 110, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  void flags;
}

function paintLampRoom(ctx, state, t) {
  const { flags } = state;
  // Round walls and the great windows onto the sea.
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneBottom);
  ctx.fillStyle = '#2a2e38';
  ctx.beginPath();
  ctx.arc(640, 300, 250, Math.PI, 0);
  ctx.fill();
  // The sea through the windows.
  ctx.fillStyle = PALETTE.nightSkyBottom;
  ctx.fillRect(150, 120, 220, 200);
  ctx.fillRect(910, 120, 220, 200);
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(150, 220, 220, 100);
  ctx.fillRect(910, 220, 220, 100);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 2;
  for (const wx of [150, 910]) {
    for (let row = 0; row < 3; row += 1) {
      const y = 240 + row * 26;
      ctx.beginPath();
      for (let x = wx; x <= wx + 220; x += 14) {
        const wave = Math.sin(x * 0.05 + t * 1.4 + row) * 3;
        if (x === wx) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  }
  // The great lens: the focal point, brass and glass.
  const lensX = 640;
  const lensY = 210;
  ctx.fillStyle = '#6a5a34';
  ctx.beginPath();
  ctx.arc(lensX, lensY, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flags.lensClean ? 'rgba(190, 220, 255, 0.75)' : 'rgba(150, 160, 150, 0.55)';
  ctx.beginPath();
  ctx.arc(lensX, lensY, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7a4a';
  ctx.lineWidth = 3;
  ctx.save();
  ctx.beginPath();
  ctx.arc(lensX, lensY, 70, 0, Math.PI * 2);
  ctx.clip();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(lensX - 70, lensY + i * 28);
    ctx.lineTo(lensX + 70, lensY + i * 28);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(lensX, lensY, 70, 0, Math.PI * 2);
  ctx.clip();
  if (!flags.lensClean) {
    ctx.fillStyle = 'rgba(120, 110, 90, 0.35)';
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.arc(lensX - 50 + i * 15, lensY - 40 + ((i * 37) % 80), 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // The lamp below the lens.
  const lampY = 330;
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(lensX - 12, 290, 24, 60);
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.ellipse(lensX, lampY + 30, 52, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6a4a1a';
  ctx.fillRect(lensX - 34, lampY - 8, 68, 34);
  if (flags.lampLit) {
    ctx.fillStyle = 'rgba(255, 217, 122, 0.9)';
    ctx.beginPath();
    ctx.ellipse(lensX, lampY - 16, 14, 22 + Math.sin(t * 9) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 122, 0.16)';
    ctx.beginPath();
    ctx.arc(lensX, lampY, 150, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(lensX - 6, lampY - 30, 12, 22);
  }
  // The floor: dark planks underfoot.
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(0, 520, FIELD.width, 80);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (let y = 540; y < FIELD.sceneBottom; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  // The logbook on its stand, and the stairs down.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(240, 470, 90, 12);
  ctx.fillRect(280, 482, 10, 60);
  ctx.fillStyle = '#7a5a34';
  ctx.save();
  ctx.translate(285, 470);
  ctx.rotate(-0.08);
  ctx.fillRect(-24, -14, 48, 28);
  ctx.restore();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(60, FIELD.sceneBottom);
  ctx.lineTo(200, FIELD.sceneBottom);
  ctx.lineTo(200, 500);
  ctx.lineTo(60, 540);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 190, 160, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(80 + i * 8, FIELD.sceneBottom - 8 - i * 10);
    ctx.lineTo(190 - i * 8, FIELD.sceneBottom - 8 - i * 10);
    ctx.stroke();
  }
}

function drawElara(ctx, elara, t) {
  const { x, y, facing, phase, moving } = elara;
  const bob = moving ? Math.abs(Math.sin(phase)) * 3 : Math.sin(t * 2) * 1.2;
  const legSwing = moving ? Math.sin(phase) * 9 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const top = y - 78 - bob;
  // Legs.
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 34 - bob);
  ctx.lineTo(x - 6 + legSwing, y);
  ctx.moveTo(x, y - 34 - bob);
  ctx.lineTo(x + 6 - legSwing, y);
  ctx.stroke();
  // The mustard oilskin coat: Elara reads by silhouette.
  ctx.fillStyle = PALETTE.elaraCoat;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 36 - bob);
  ctx.lineTo(x - 12, top + 22);
  ctx.lineTo(x + 12, top + 22);
  ctx.lineTo(x + 16, y - 36 - bob);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = PALETTE.elaraCoat;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 10, top + 28);
  ctx.lineTo(x - 18, y - 44 - bob + legSwing * 0.4);
  ctx.moveTo(x + 10, top + 28);
  ctx.lineTo(x + 18, y - 44 - bob - legSwing * 0.4);
  ctx.stroke();
  // The red scarf, fluttering.
  ctx.strokeStyle = PALETTE.elaraScarf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 8, top + 16);
  ctx.quadraticCurveTo(x - 20 - facing * 8, top + 12 + Math.sin(t * 3) * 3, x - 26 - facing * 10, top + 20);
  ctx.stroke();
  // Head and hair bun.
  ctx.fillStyle = PALETTE.elaraSkin;
  ctx.beginPath();
  ctx.arc(x, top + 8, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.elaraHair;
  ctx.beginPath();
  ctx.arc(x, top + 2, 11, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - facing * 4, top - 8, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspotMarkers(ctx, scene, hoverId, t, inventory) {
  for (const spot of scene.hotspots) {
    // Taken items stop glowing: the world answers what is still there.
    if ((spot.id === 'mantel' && inventory.has('matches')) || (spot.id === 'key-hook' && inventory.has('key'))
      || (spot.id === 'oil-under-table' && inventory.has('oilcan')) || (spot.id === 'rag-chair' && inventory.has('rag'))) continue;
    const pulse = 0.55 + 0.3 * Math.sin(t * 2.4 + spot.x);
    const hovered = hoverId === spot.id;
    ctx.globalAlpha = hovered ? 1 : pulse;
    ctx.strokeStyle = PALETTE.hotspot;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, hovered ? 16 : 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.hotspot;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawItemIcon(ctx, icon, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (icon === 'key') {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -4, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, -4);
    ctx.lineTo(16, -4);
    ctx.moveTo(12, -4);
    ctx.lineTo(12, 4);
    ctx.moveTo(16, -4);
    ctx.lineTo(16, 4);
    ctx.stroke();
  } else if (icon === 'matches') {
    ctx.fillStyle = '#a63a2e';
    ctx.fillRect(-12, -8, 24, 16);
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(-12, -8, 24, 4);
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, 10);
    ctx.lineTo(-4, 2);
    ctx.moveTo(0, 10);
    ctx.lineTo(4, 2);
    ctx.moveTo(8, 10);
    ctx.lineTo(12, 2);
    ctx.stroke();
  } else if (icon === 'oilcan') {
    ctx.fillStyle = '#7a8a92';
    ctx.beginPath();
    ctx.arc(0, 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(8, -8, 12, 5);
    ctx.fillStyle = '#4a5a62';
    ctx.fillRect(-6, -12, 8, 8);
  } else if (icon === 'rag') {
    ctx.fillStyle = '#c8c8c0';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.quadraticCurveTo(0, -12, 12, 6);
    ctx.lineTo(14, 10);
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a8a82';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.quadraticCurveTo(0, -4, 8, 4);
    ctx.stroke();
  }
  ctx.restore();
  void size;
}

function drawInventoryStrip(ctx, state) {
  const { inventory, dialogue } = state;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, FIELD.sceneBottom, FIELD.width, FIELD.height - FIELD.sceneBottom);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.sceneBottom);
  ctx.lineTo(FIELD.width, FIELD.sceneBottom);
  ctx.stroke();
  // Inventory slots, left.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 12px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('POCKET', 24, FIELD.sceneBottom + 22);
  const items = inventory.list();
  for (let i = 0; i < 4; i += 1) {
    const sx = 24 + i * 76;
    const sy = FIELD.sceneBottom + 30;
    ctx.fillStyle = '#2a2733';
    roundRect(ctx, sx, sy, 64, 64, 8);
    ctx.fill();
    ctx.strokeStyle = inventory.selected() && items[i] && inventory.selected() === items[i].id
      ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = inventory.selected() && items[i] && inventory.selected() === items[i].id ? 3 : 1.5;
    ctx.stroke();
    if (items[i]) {
      drawItemIcon(ctx, items[i].icon, sx + 32, sy + 30, 24);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `11px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(items[i].name, sx + 32, sy + 58);
    }
  }
  // Dialogue, right: one line at a time, in Elara's voice.
  const panelX = 360;
  const panelW = FIELD.width - panelX - 24;
  if (dialogue && dialogue.lines.length > 0) {
    const line = dialogue.lines[dialogue.index];
    ctx.fillStyle = '#241f2e';
    roundRect(ctx, panelX, FIELD.sceneBottom + 14, panelW, 92, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `17px ${FONT}`;
    ctx.textAlign = 'left';
    wrapText(ctx, line, panelX + 18, FIELD.sceneBottom + 44, panelW - 36, 22);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${UI_FONT}`;
    const more = dialogue.index < dialogue.lines.length - 1;
    ctx.fillText(more ? 'Click or press Space for the next line…' : 'Click anywhere to carry on…', panelX + 18, FIELD.sceneBottom + 96);
  } else {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(state.objective, panelX + 6, FIELD.sceneBottom + 44);
    ctx.fillStyle = '#6a6478';
    ctx.font = `12px ${UI_FONT}`;
    ctx.fillText('Click to walk · Hover things to see what they do · Click an item, then a thing, to use it', panelX + 6, FIELD.sceneBottom + 72);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line !== '') ctx.fillText(line, x, lineY);
}

function drawCursorLabel(ctx, state) {
  const { pointer, hoverLabel } = state;
  if (!pointer.inside || !hoverLabel) return;
  ctx.font = `600 13px ${UI_FONT}`;
  const width = ctx.measureText(hoverLabel).width + 20;
  let x = Math.min(pointer.x + 16, FIELD.width - width - 8);
  let y = Math.min(pointer.y + 14, FIELD.sceneBottom - 30);
  if (y < 8) y = 8;
  ctx.fillStyle = 'rgba(20, 18, 28, 0.92)';
  roundRect(ctx, x, y, width, 26, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.fillText(hoverLabel, x + 10, y + 18);
}

function drawTitle(ctx, state, t) {
  paintCliff(ctx, state, t);
  ctx.fillStyle = 'rgba(10, 10, 20, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneBottom);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `64px ${FONT}`;
  ctx.fillText('The Last Light', FIELD.width / 2, 210);
  ctx.fillText('of Gull Rock', FIELD.width / 2, 282);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `20px ${FONT}`;
  ctx.fillText('A point and click tale of one keeper, one lamp, and a ship due before dawn.', FIELD.width / 2, 330);
  const pulse = 0.6 + 0.4 * Math.sin(t * 2.5);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 22px ${UI_FONT}`;
  ctx.fillText('Click to begin', FIELD.width / 2, 430);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${UI_FONT}`;
  ctx.fillText('Mouse and keyboard · Click to walk, hover to see what answers, use what you carry', FIELD.width / 2, 470);
}

function drawEnding(ctx, state, t) {
  // Dawn breaks over the rock: the ending screen is the lit scene, grown warm.
  sky(ctx, t, true);
  sea(ctx, t, true);
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 500);
  ctx.quadraticCurveTo(320, 470, 640, 520);
  ctx.quadraticCurveTo(960, 560, 1280, 500);
  ctx.lineTo(1280, 600);
  ctx.closePath();
  ctx.fill();
  lighthouse(ctx, t, true, Math.sin(t * 0.35) * 0.5 - 0.35);
  ctx.fillStyle = 'rgba(10, 10, 20, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneBottom);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `52px ${FONT}`;
  ctx.fillText('The Light Is Lit', FIELD.width / 2, 150);
  ctx.font = `19px ${FONT}`;
  const lines = state.endingLines ?? [];
  lines.forEach((line, i) => {
    ctx.fillStyle = i === lines.length - 1 ? PALETTE.gold : PALETTE.text;
    ctx.fillText(line, FIELD.width / 2, 210 + i * 34);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${UI_FONT}`;
  ctx.fillText(state.endingStats ?? '', FIELD.width / 2, 210 + lines.length * 34 + 16);
  const pulse = 0.6 + 0.4 * Math.sin(t * 2.5);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 20px ${UI_FONT}`;
  ctx.fillText('Click to play again', FIELD.width / 2, 500);
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = window.devicePixelRatio || 1;
  canvas.width = FIELD.width * scale;
  canvas.height = FIELD.height * scale;
  ctx.scale(scale, scale);

  return {
    draw(state, screen, t) {
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      if (screen === SCREEN_TITLE) {
        drawTitle(ctx, state, t);
        drawInventoryStrip(ctx, state);
        return;
      }
      if (screen === SCREEN_END) {
        drawEnding(ctx, state, t);
        drawInventoryStrip(ctx, state);
        return;
      }
      const scene = state.sceneData;
      if (state.sceneId === 'cliff') paintCliff(ctx, state, t);
      else if (state.sceneId === 'cottage') paintCottage(ctx, state, t);
      else paintLampRoom(ctx, state, t);
      void scene;
      // The objective, small, top-left — the player always knows the job.
      ctx.fillStyle = 'rgba(20, 18, 28, 0.72)';
      roundRect(ctx, 14, 12, 330, 30, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `600 13px ${UI_FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(state.objective, 26, 32);
      drawHotspotMarkers(ctx, state.sceneData, state.hoverId, t, state.inventory);
      drawElara(ctx, state.elara, t);
      drawInventoryStrip(ctx, state);
      drawCursorLabel(ctx, state);
    },
  };
}
