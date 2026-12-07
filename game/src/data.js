// Every word and place in the game, kept as data: the scenes and their hotspots, the
// items, and all dialogue in Elara's one voice — wry, warm, plain-spoken, never flowery.
// No logic lives here; puzzles.js decides what a click does, render.js draws what is here.

export const GAME_TITLE = 'The Last Light of Gull Rock';
export const GAME_TAGLINE = 'A point and click tale of one keeper, one lamp, and a ship due before dawn.';

export const INTRO_LINES = [
  'ELARA: Three nights dark. One ship coming. And me, the keeper, with a lamp full of nothing.',
  'ELARA: The Merryweather is due with the tide, before dawn. If she cannot see Gull Rock, she will find it the hard way.',
  'ELARA: Oil, a light, a clean lens. That is the whole job. That has always been the whole job.',
];

export const ENDING_LINES_GOOD = [
  'The beam cut clean across the water — and out there, the Merryweather turned for home.',
  'Finn waved from the dock. The gull came back. Dawn broke over Gull Rock, and the light was lit.',
  'ELARA: That is the job. That has always been the job.',
];
export const ENDING_LINES_PLAIN = [
  'The lamp burned, low and smoky through a grimy lens — but it burned, and the Merryweather saw it.',
  'Finn waved from the dock. Dawn broke over Gull Rock, and the light was lit, even if it was not its best.',
  'ELARA: Next time, I clean the lens first. Next time, I swear it.',
];

/** The four things Elara can carry. `icon` names the inventory drawing in render.js. */
export const ITEMS = {
  matches: {
    id: 'matches',
    name: 'Matches',
    icon: 'matches',
    blurb: 'A box of matches, half gone. Enough, if I am careful.',
  },
  oilcan: {
    id: 'oilcan',
    name: 'Oil can',
    icon: 'oilcan',
    blurb: 'Heavy. Full. It sloshes like a promise.',
  },
  key: {
    id: 'key',
    name: 'Brass key',
    icon: 'key',
    blurb: 'The lighthouse key. Bram kept it by the door for thirty years.',
  },
  rag: {
    id: 'rag',
    name: 'Clean rag',
    icon: 'rag',
    blurb: 'Soft, grey, smelling faintly of vinegar. Good for glass.',
  },
};

/**
 * Scenes. Each hotspot has a place on the canvas (x, y, r), a stand point Elara walks to,
 * and the words the game shows for it. `use` maps an item id to the line (or the special
 * outcome) when that item is used here; puzzles.js owns the outcomes.
 */
export const SCENES = {
  cliff: {
    name: 'Gull Rock — the cliff',
    groundY: 560,
    walkMin: 70,
    walkMax: 1210,
    startX: 300,
    hotspots: [
      {
        id: 'lighthouse-door', x: 640, y: 360, r: 78, standX: 640,
        label: 'Lighthouse door',
        look: 'The lighthouse door. Solid oak, iron-bound, locked. Bram painted it red every spring, and the sea took the paint every winter.',
        locked: 'Locked. The key hangs by the cottage door — Bram never once locked me out of my own tower on purpose. Mostly.',
        unlocked: 'The door stands open. Up the stairs, the lamp room waits.',
      },
      {
        id: 'cottage-door', x: 168, y: 430, r: 62, standX: 230,
        label: 'Cottage door',
        look: 'My cottage. Small, warm, and — since the lamp went dark — the only light on the rock that still works.',
        enter: 'Inside, it smells of peat smoke and old tea. The matches are on the mantel. Bram\'s note is on the table.',
      },
      {
        id: 'finn', x: 1062, y: 470, r: 64, standX: 960,
        label: 'Finn, the sailor',
        look: 'Finn, mending his nets by the dock. He has watched this light for forty years, and he watches me the way a man watches weather.',
      },
      {
        id: 'telescope', x: 872, y: 478, r: 48, standX: 830,
        label: 'Telescope',
        look: 'Bram\'s old telescope, bolted to the cliff. Through it: the Merryweather, still two hours out, still trusting me.',
        lookAfterLamp: 'Through the telescope: the Merryweather, turning toward the light. She sees it. She sees it!',
      },
      {
        id: 'gull', x: 312, y: 168, r: 40, standX: 312,
        label: 'The gull',
        look: 'The gull judges me. Fair. I forgot the oil twice this week, and she has counted both.',
        lookAfterLamp: 'The gull is back on her post, watching the beam the way she used to watch Bram. Approved, apparently.',
      },
      {
        id: 'ship', x: 1140, y: 210, r: 46, standX: 1060,
        label: 'The ship',
        look: 'The Merryweather, a smudge of sail on the dark water. Due before dawn. She does not know the lamp is out — and that is exactly the problem.',
        lookAfterLamp: 'The Merryweather, turning in toward the light. Come home safe, you beautiful smudge.',
      },
    ],
  },
  cottage: {
    name: 'The keeper\'s cottage',
    groundY: 560,
    walkMin: 90,
    walkMax: 1190,
    startX: 300,
    hotspots: [
      {
        id: 'mantel', x: 340, y: 268, r: 60, standX: 340,
        label: 'Matches on the mantel',
        look: 'A box of matches on the mantel, beside Bram\'s pipe and a photograph of a lighthouse that is not this one.',
        take: 'Matches. Half a box. Enough, if I am careful — and I had better be careful.',
      },
      {
        id: 'key-hook', x: 148, y: 330, r: 46, standX: 220,
        label: 'Key by the door',
        look: 'The brass key, hanging by the door where Bram left it for thirty years. Some habits are just good sense wearing a hook.',
        take: 'The lighthouse key. Heavy, warm from the fire. It fits the tower door, and nothing else on this rock.',
      },
      {
        id: 'note', x: 700, y: 428, r: 52, standX: 700,
        label: 'Bram\'s note',
        look: 'Bram\'s note, in his careful hand: "Key by the door. Oil under the table. Matches on the mantel. Never light the lamp dry — a dry wick burns out and takes the night with it."',
        take: 'I read it again, though I know it by heart. Bram wrote it for the keeper after him. That is me now.',
      },
      {
        id: 'oil-under-table', x: 760, y: 500, r: 56, standX: 760,
        label: 'Oil can under the table',
        look: 'The oil can under the table, where Bram always kept it: full, heavy, and sloshing like a promise.',
        take: 'Oil. A full can of it. The lamp will drink tonight.',
      },
      {
        id: 'rag-chair', x: 1010, y: 470, r: 50, standX: 980,
        label: 'Rag on the chair',
        look: 'A clean rag on the chair, smelling faintly of vinegar. Bram cleaned the lens every Sunday, weather or no weather.',
        take: 'A clean rag. The lens has not been cleaned since Bram left, and it shows — everything up there is filmed with salt.',
      },
      {
        id: 'door-out', x: 96, y: 430, r: 58, standX: 170,
        label: 'Back outside',
        look: 'The cottage door, and beyond it the cliff, the tower, and the whole dark sea waiting on me.',
      },
    ],
  },
  lampRoom: {
    name: 'The lamp room',
    groundY: 580,
    walkMin: 150,
    walkMax: 1130,
    startX: 640,
    hotspots: [
      {
        id: 'lamp', x: 640, y: 330, r: 90, standX: 640,
        label: 'The lamp',
        look: 'The lamp. A great brass beast of a thing, wick dry as a bone. It has lit this rock for sixty years, and tonight it is waiting on me.',
        lookFilled: 'The lamp, full of oil now, wick dark and ready. It only wants a match.',
        lookLit: 'The lamp burns steady and gold. The whole room smells of warm oil and sea air.',
      },
      {
        id: 'lens', x: 640, y: 208, r: 70, standX: 640,
        label: 'The great lens',
        look: 'The great lens, filmed with salt and gull opinion. A dirty lens throws a dirty light — Bram cleaned it every Sunday.',
        lookClean: 'The lens, clean as a window after rain. The light through it is sharp enough to cut the dark in half.',
      },
      {
        id: 'window', x: 1064, y: 300, r: 62, standX: 980,
        label: 'The sea window',
        look: 'From up here the whole sea is laid out like a map. The Merryweather is out there, two hours off, sailing on trust.',
        lookAfterLamp: 'From up here: the Merryweather, turning toward the beam. She sees it. Come home safe.',
      },
      {
        id: 'logbook', x: 268, y: 480, r: 50, standX: 330,
        label: 'The logbook',
        look: 'The logbook. Bram\'s last entry, three nights ago: "Lamp dark. Oil gone. Keeper gone too, I suppose." Not any more, Bram. Not any more.',
      },
      {
        id: 'stairs-down', x: 130, y: 500, r: 58, standX: 200,
        label: 'Stairs down',
        look: 'The stairs wind down into the dark tower. Ninety-seven steps, and I have counted every one of them twice.',
      },
    ],
  },
};

/** Finn's lines. He remembers whether you have spoken, and whether the lamp is lit. */
export const FINN_LINES = {
  first: [
    'FINN: You\'re the new keeper, then. Bram talked about you.',
    'FINN: Ship\'s due with the tide, lass. The Merryweather, two hours out, sailing on your light.',
    'ELARA: Then I had better be a keeper. Oil first, then a match, then a clean lens — Bram\'s order, not mine.',
    'FINN: Bram\'s order is the right order. He kept this rock lit for thirty years on that order.',
  ],
  again: [
    'FINN: Oil\'s under the cottage table. Matches on the mantel. Key by the door. You\'ve read the note, haven\'t you?',
    'ELARA: I have read it three times. I am going to read it a fourth, just to be safe.',
  ],
  afterLamp: [
    'FINN: There she blows — light on the water! That\'s your doing, keeper.',
    'ELARA: That is Bram\'s doing, mostly. I just carried the can.',
    'FINN: Bram carried it for thirty years. Tonight, you carried it. That counts.',
  ],
};

/** Lines for using items on hotspots. Puzzles are solved from the story, not by
 *  combining everything with everything: each wrong use gets its own plain answer. */
export const USE_LINES = {
  keyOnDoor: 'The key turns like it was made for this door — because it was. The tower is open.',
  keyOnDoorAlreadyOpen: 'Already open. The key did its job; let it rest.',
  keyElsewhere: 'The lighthouse key fits the lighthouse door, and nothing else on this rock. Bram was particular about that.',
  oilOnLamp: 'I fill the lamp slow, the way Bram taught me: no spills, no hurry. The wick drinks it dark.',
  oilOnLampAlready: 'The lamp is full. Any more oil and I would be mopping the floor, not lighting a rock.',
  oilElsewhere: 'Oil belongs in the lamp, not on that. Bram would have words — and he would be right.',
  matchesOnLampDry: 'I strike a match — the wick catches, flares, and dies. Dry wick. Bram\'s note said so: never light the lamp dry.',
  matchesOnLamp: 'The match kisses the wick, and the lamp takes. Gold light climbs the glass, and the whole room warms. It is lit.',
  matchesElsewhere: 'A match here would only make smoke and a smell. Save it for the lamp.',
  ragOnLens: 'I wipe the lens slow, in circles, the way Bram did on Sundays. The salt comes off like a curtain lifting. The beam sharpens — clean, straight, and far.',
  ragOnLensDone: 'ELARA: Now look out the window. The Merryweather is out there, waiting to see it.',
  ragOnLensAlready: 'The lens is clean as a window after rain. Any more wiping would just be showing off.',
  ragElsewhere: 'The rag is for glass, and that is not glass. Bram cleaned the lens every Sunday; I will do the same.',
  nothingToUse: 'I have nothing in my hands that belongs here. The note in the cottage has the order: key, oil, match, rag.',
};

/** One-line reactions for plain clicks that are not puzzles. */
export const GENERIC_LINES = {
  takeTwice: 'Already in my pocket. I only need one of those.',
  walkOnly: 'Nothing to do there but walk — and the rock is lovely for it, even at night.',
  needKeyFirst: 'Locked. I need the lighthouse key first — it hangs by the cottage door.',
  needOilFirst: 'The lamp is dry. A match now would only make a smell. Oil first — the can is under the cottage table.',
  needLampLitFirst: 'The lens can wait for its cleaning until there is light to clean for. Lamp first.',
  lampAlreadyLit: 'The lamp is lit. Let it burn.',
};
