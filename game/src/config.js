// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, sceneBottom: 600, groundY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Elara's walk speed in logical pixels per second; a click far away still feels quick. */
export const WALK_SPEED = 420;

export const PALETTE = {
  nightSkyTop: '#0b1026',
  nightSkyBottom: '#2a3a5e',
  dawnSkyTop: '#3a4a7a',
  dawnSkyBottom: '#e8a56b',
  moon: '#f4ead2',
  sea: '#16324a',
  seaLight: '#2a5a7a',
  rock: '#3c3a44',
  rockLight: '#565264',
  grass: '#2e4a2e',
  lighthouseWhite: '#e8e0cc',
  lighthouseRed: '#a63a2e',
  cottageWall: '#6b4a34',
  cottageRoof: '#4a3226',
  windowWarm: '#ffca6a',
  lampGlow: '#ffd97a',
  beam: 'rgba(255, 217, 122, 0.28)',
  elaraCoat: '#d9a41f',
  elaraScarf: '#b03030',
  elaraSkin: '#e8b98a',
  elaraHair: '#4a2e1e',
  panel: '#1c1a26',
  panelEdge: '#4a4458',
  text: '#f2ead8',
  muted: '#a89f8a',
  gold: '#e8c25a',
  hotspot: '#ffd97a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
