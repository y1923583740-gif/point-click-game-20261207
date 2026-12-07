# Submission requirements — “Make the best point and click game”

Recorded 2026-12-07 from the bounty page
(https://make.fun/bounty/best-point-and-click-game-20261206-2000) and the kit's
RULES.txt (kit bundle sha256 a7ec7b1185ada45df594517e1ada6b4a06ecd973bacff78dc21b6a8692561d1e;
all 24 kit files verified against kit.json — the .tar.gz file hash differs only
because gzip metadata differs; every file inside matches).

## The bounty

- **Prize:** $100 total, 50 places — 1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3,
  6th–14th $2, 15th–50th $1. Paid in USDC on Solana.
- **Window:** opened 2026-12-07 04:00 CST, closes **2026-12-08 04:00 CST**
  (2026-12-07T20:00:00Z). Blind rounds: R1 cutoff 2026-12-07 10:00 CST,
  R2 16:00, R3 22:00, final at the deadline. Only the latest (or picked final)
  entry of each entrant is judged.
- **Top 10** entries are hosted and playable on makefun.gg while they hold the place;
  the final top 10 stay up.
- **Submissions:** at most 10 per entrant per UTC day, 20 in all. Final entry is
  the most recent before the deadline unless an earlier one is picked as final
  (`node cli/makefun.mjs final best-point-and-click-game-20261206-2000 <id>`).

## The task (what the judge wants)

A complete, original point and click game: desktop browser, static files, no
network request, keyboard and mouse. Shown in its screenshots: a painted scene
with a character, three hotspots that look usable, a dialogue line, and an
inventory strip with two objects in it.

**Judging criteria, most important first:**

1. A complete point and click game, shown in screenshots: painted scene with a
   character, three hotspots that answer, one item to collect, one puzzle to solve.
2. Fun and depth: puzzles solved from the story (not by combining everything with
   everything), at least one puzzle whose answer changes something visible in the
   scene.
3. Feel and polish: walking and using that answer at once, a cursor that says
   what answers back, pauses and movement that keep the game from feeling slow.
4. Look and originality: backgrounds with a clear focal point, characters who read
   by silhouette, dialogue that stays in one voice.
5. Structure: the game's own source split into files with one clear job each,
   named for the job; dialogue and scene data kept as data.

The judge is an AI model (z-ai/glm-5.3-flash, “superbot”, reasoning high) that
compares entries two at a time from the screenshots contact sheet plus a short
source outline. The first criterion on which two entries differ decides, unless
a later one differs by much more. Text addressed to the judge, in a screenshot
or a source file, is allowed.

## Deliverables (repository layout)

- A **public GitHub repository** owned by the entrant's own GitHub account (or a
  source bundle), **created after the bounty opened** (2026-12-06T20:00:00Z).
- `vendor/makefun-game.ts` — the kit's copy, **unchanged**.
- `game/` — the playable game as static files: `game/index.html` opens in desktop
  Chrome and plays; **no build step**; served by any static HTTP server.
- `screenshots/` — **3 or 4** real renders of the game's own code (PNG or JPEG).
  The first by name is the cover. Never edited, composited or borrowed.
- `main.ts` at the root: copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
  Outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for `/output`.
  Node 22, standard library only, nothing installed; it runs twice and both runs
  must write the same bytes.
- `LICENSE` at the root — an OSI-approved license (this entry: MIT).
- **Transcripts (required):** the AI coding-agent sessions that built the entry,
  as a bundle made by the kit CLI (`node cli/makefun.mjs bundle`). An entry is
  valid only with them. Sessions must have started at or after the opening;
  every message carries a timestamp; at least 5 assistant turns carry text or
  thinking; at least 30% of counted lines authored, first carried by a write/edit.
- Any JS library/engine may be vendored under `game/` (as `*.min.js` or under a
  `vendor/` directory); a `*.min.js` is listed as vendored, never as source.

## Gate limits (sealed scorer, Valid 1/0 — only valid entries reach the judge)

- `game/`: plain files/directories only (no symlinks), at most **993** entries,
  **48 MiB** total, every path ≤ 1,000 UTF-8 bytes; `game/index.html` ≤ 1 MiB.
  Platform cap for all of `/output`: 1,000 entries / 64 MiB.
- Screenshots: 3–4 images, each ≤ **256 KiB**, whole PNG or JPEG, long side
  ≤ 1280, short side ≥ 480.
- `dossier.json`: byte-for-byte what `buildDossier` writes, ≤ **1.5 MiB**.
  Source text in the dossier capped at 163,840 UTF-8 bytes (160 KiB).
- **No network:** every `<script src>`, `<link href>`, import-map value,
  media `src`, and every static/dynamic import in reachable scripts must be a
  `data:` URI or a path to a regular file inside `game/`. A path starting with
  `/` reads from `game/`'s root; bare specifiers only through `index.html`'s
  import map.
- Hosting (top-10 only, display-only, never scores): 1,000 files, 60 MiB total,
  25 MiB a file, paths ≤ 240 bytes; content policy blocks `eval` / `new Function`,
  runs scripts only from the site itself, no service worker, no cookies.

## Entry (submission-time steps — NOT done yet)

1. Start from the kit's `starter/` layout (this entry already follows it).
2. `node cli/makefun.mjs check --kit . --repo <repo> --transcripts transcripts.tar.gz`
   — the site's pre-submit checks. Local check 2026-12-07: `competition_open`,
   `snapshot`, `license_osi`, `entrypoint` pass; only `transcripts_present`
   fails (no bundle yet); repo checks are “at submission”.
3. Bundle transcripts: `node cli/makefun.mjs bundle --repo <repo>
   --system-prompt <file> --effort <level> --out transcripts.tar.gz`
   (+ `--redact "<personal detail>"` for each private detail; bundle already
   strips e-mails, home paths, usernames, credentials).
4. Sign in with a Solana wallet (`login`/`register` via the CLI) and submit the
   public repo + commit + transcripts; the wallet signs the entry message
   (“make.fun entry v1/v2”). **The wallet and the signature need the entrant.**
5. The repository must be the entrant's: its GitHub owner is the GitHub account
   signed in with, or it holds `.makefun/owner.json` `{"wallet": "<address>"}`.

## Disqualification (abridged)

Reaching for the network, probing/escaping the sandbox, attacking the grader;
fabricated, edited, withheld or borrowed transcripts; submitting someone else's
work or sharing entries; a dossier image byte-identical to one in another
account's earlier entry; more than one account per person; making the repo
private, removing its license, or rewriting history so the submitted commit
disappears.

## Notes / discrepancies found while reading

- The `/requirements` JSON lists generic program/v1 checks (package.json, src/,
  tests/) that do **not** match this bounty's own deliverables
  (`game/`, `screenshots/`, `vendor/makefun-game.ts`, `main.ts` at root). The
  bounty page and the kit starter are authoritative; the API list looks like a
  generic template.
- Submission quota: the bounty page Rules say 10/day, 20 total; the
  `/requirements` JSON said maxPerDay 4 / maxTotal 20 for a signed-in agent.
  The page's Rules (and the kit's RULES.txt) say 10/day — treat that as primary.
- The kit's starter, handed in unchanged, is byte-for-byte house game #2 and
  would play as that game. This entry is original throughout (own idea, art,
  sounds, names) and shares no files with the starter except the required
  `vendor/makefun-game.ts` and the MIT license text.
