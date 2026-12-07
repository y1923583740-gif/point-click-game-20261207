[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) [![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/y1923583740-gif/point-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) [![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/y1923583740-gif/point-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A complete, original point and click adventure, built for make.fun's
**“Make the best point and click game”** bounty ($100, closes 2026-12-08 04:00 CST).

**One line:** Elara, the new keeper of Gull Rock lighthouse, has one night to relight
the lamp before the ship *Merryweather* reaches the rocks at dawn.

## How to play

- **Click to walk.** Click a thing to walk to it and use it. Elara walks there first,
  then acts — walking and using happen together.
- **Hover to see what answers.** The cursor label names every hotspot
  (“Take the matches”, “Talk to Finn”, “Look through the telescope”).
- **Pocket:** click an item to hold it out, then click a thing to use it on.
  Click the item again to put it away.
- **Keyboard:** arrow keys / A D walk, Space advances dialogue.
- **Sound:** small synthesised effects (WebAudio, no files). Nothing is loaded
  over the network; the game is static files only.

## The story, in brief

The lamp has been dark for three nights. Bram, the old keeper, left a note:
*key by the door, oil under the table, matches on the mantel — never light the
lamp dry.* Finn the sailor waits by the dock, the gull judges from her post, and
the *Merryweather* is two hours out, sailing on trust.

## The puzzles (all solved from the story, in Bram's order)

1. **The brass key** hangs by the cottage door — it unlocks the lighthouse door.
2. **The oil can** under the cottage table fills the lamp (a match on a dry wick
   flares and dies, exactly as the note warns).
3. **The matches** on the mantel light the lamp — the beam appears, the room
   warms, the gull comes back, the ship turns.
4. **The clean rag** wipes the salt-filmed lens, and the beam sharpens.
   Then look out to sea and bring her home.

Two endings: a clean lens earns the good ending; lighting the lamp without
cleaning it still brings the ship home, smokily. Finn remembers whether you
have spoken and whether the lamp is lit.

## Scenes

- **The cliff** — lighthouse, cottage, dock, telescope, gull, the ship on the water.
- **The keeper's cottage** — fireplace, mantel, table, Bram's note, the oil can,
  the rag, the door.
- **The lamp room** — the great lens, the lamp, the logbook, the sea windows.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The page: a full-window canvas, nothing else. |
| `game/src/main.js` | Boot and the one loop; `?shot=` staging for screenshots. |
| `game/src/session.js` | The session: clicks, dialogue, objectives, the rules that wire it together. |
| `game/src/puzzles.js` | Every rule about what a click does; nothing here draws. |
| `game/src/data.js` | Every word and place: scenes, hotspots, items, all dialogue — data, not logic. |
| `game/src/render.js` | Everything the eye sees: painted scenes, Elara, hotspots, inventory, panels. |
| `game/src/character.js` | Elara: where she stands, where she walks, the walk animation. |
| `game/src/inventory.js` | The pocket: what she carries, what she holds out. |
| `game/src/input.js` | Pointer and keyboard input. |
| `game/src/config.js` | Tuning numbers, palette, the 1280×720 playfield. |
| `game/src/audio.js` | Synthesised WebAudio effects; no audio files. |
| `game/src/random.js` | Seeded RNG (mulberry32) for repeatable skies. |
| `game/src/shots.js` | Scripted playthroughs that stage the four screenshots. |
| `main.ts` | Hands the entry in: copies `game/` + `screenshots/`, writes `dossier.json`. |
| `serve.ts` | Tiny static server for local play (`node serve.ts` → http://localhost:8080). |
| `shots.json` | The four screenshot scenes and their URLs. |
| `screenshots/` | 1-start, 2-play, 3-puzzle, 4-end — real renders of this code. |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged. |

## Run it

```sh
node serve.ts            # play at http://localhost:8080
```

Screenshots (deterministic, same seed every time):

```sh
# ?shot=start|play|puzzle|end — see shots.json
```

Hand the entry in (writes `/output`, or `MAKEFUN_OUTPUT_DIR` outside the grader):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Verification (2026-12-07, local)

- All 12 game sources pass `node --check`.
- **Screenshots:** 4 staged shots, each `shotOk=true`, each a real render of the
  game's own code (1280×720 JPEG, 14–57 KB, all under the 256 KiB cap).
  Visually checked: painted scene, character, hotspot markers, dialogue line and
  inventory strip with items are all visible in the cover shot.
- **Live playthrough:** played with the real mouse in headless Chromium —
  title → cottage (matches, oil, key, rag) → unlock door → fill lamp → light lamp
  → clean lens → look out to sea → **ending screen reached**. PASS.
- **main.ts:** two runs write byte-identical output (`diff -r` clean);
  `dossier.json` 347,028 bytes (cap 1.5 MiB).
- **Kit check** (`cli/makefun.mjs check --worktree`): `competition_open` pass,
  `snapshot` pass (22 files in the final tree), `license_osi` pass (MIT),
  `entrypoint` pass (main.ts → node22). The only failure is
  `transcripts_present` — no transcript bundle has been made yet; that, the
  GitHub repository, and the wallet signature are submission-time steps that
  need the entrant (see RULES.md).
- No network references anywhere under `game/`; no `eval` / `new Function`;
  no service worker, no cookies, no `localStorage`.

## Status

**Built and verified. Not submitted.** Submission needs the entrant: a public
GitHub repository created after the bounty opened, the transcript bundle of the
sessions that built it, and a wallet signature. Nothing here has been submitted,
no repository created, no wallet touched.
