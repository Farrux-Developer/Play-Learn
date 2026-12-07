# The islands' games: design

The user asked on 2026-12-07 to replace the Code Islands platformer
(`2026-12-07-code-islands-design.md`) with four different games, one per direction, where the
learner learns by doing: no multiple choice. This document covers what the four share and the first
game, Web's World Builder. The other three follow it one at a time, each with its own section added
here when it is built.

## Intent

The request, in short:

- **Shared by all four:** XP, levels and streaks as before; three stages and a boss per island; uz,
  ru and en; one HUD; three Socratic hints per stage, the third costing XP.
- **WEB, "World Builder":** HTML and CSS pieces are physical, CSS changes them live, the goal is a
  sketch checked by comparing the DOM, and the boss is "broken layout" against a clock.
- **AI, "Neuro-pet trainer":** a real small neural network in a Worker with its weights drawn; the
  boss is overfitting.
- **BACKEND, "Server dispatcher":** route packets through a cache, a load balancer and a database;
  the boss is a DDoS wave.
- **GAME DEV, "Physics lab":** tune physics with two to five lines of code; the boss is a broken
  engine.

Technically:

- an interface `GameModule { id, mount(), unmount(), evaluate(), hint() }`;
- 2D or 2.5D for Web, AI and Backend, 3D only for Game Dev and the flight into an island;
- each game a separate chunk, loaded only on its route;
- the learner's code run in a Worker with a timeout;
- tests for each game, and the words in three languages.

The order: Web whole, shown, then the others one at a time.

## Decisions the user made

1. **The boss is stage 4** (`quest-<island>-4`, 40 XP), and only the boss earns the island's
   crown. Stages 1 to 3 keep the ids they had, so a learner keeps the stages they won.
2. **The third hint costs 20 XP from that stage's reward alone**, never below 0, and never from XP
   earned elsewhere. The rule is stated in `lib/games/hints.ts` and tested in
   `tests/lib/games/hints.test.ts`. As in the worlds, a hint opened on a stage already won, or one
   already paid for, costs nothing.
3. **The migration is reversible:**
   - `supabase/migrations/20261208000000_game_hints.sql` changes only the `progress_stats` view;
   - `supabase/rollbacks/20261208000000_game_hints.down.sql` restores the previous view;
   - it is tested on a copy first, applied after a backup, and applied before the code is deployed;
   - the user is told before it reaches production.
4. **Rapier is removed**, and Physics lab will not bring it back. Any library it needs is a small
   one loaded only on its route, and its size and licence go to the user first.
5. **The platformer is removed on its own branch** (`claude/four-games`). The commit before it is
   tagged, so a rollback is one checkout.
6. **The start rule stays:** a still picture first, and a game loads only on its route.
   Lighthouse is reported before and after.

## The shared scaffold

### The route and the chunk

- `/game` stays the lobby: the carousel of the four islands, as before
  (`2026-12-07-island-carousel-design.md`). "Play" flies into the island, then opens
  `/<locale>/game/<island>?stage=N` on the first stage not won.
- An island without a game yet says so and links to its track.
- `app/[locale]/game/[island]/page.tsx` is prerendered for every island that has a game
  (`gameIslands`, `lib/games/islands.ts`) and joins the sitemap, the Lighthouse gate and the page
  sweeps on its own.
- On the server the page renders:
  - the briefing of the opening stage (`StageBriefing`);
  - the still picture of the game (`GamePicture`);
  - the list of all its stages (`GameStages`, with a `<noscript>` line).
- Without JavaScript the page reads as the game's syllabus.
- `lib/games/registry.ts` maps an island to a dynamic `import()` of its game, so each game is its
  own chunk. The lobby starts the import when the pointer or focus reaches "Play"; the game page
  starts it at once.

### The module and the host

`lib/games/module.ts` defines the contract:

```ts
type GameModule = {
  id: string;
  stages: readonly { timeLimit?: number }[];
  mount(target: HTMLElement, context: MountContext): void; // the stage, from the saved draft
  unmount(): void;
  evaluate(): Promise<{ isSolved: boolean; problems: string[] }>;
  hint(stage: number, level: 1 | 2 | 3): string;
};
```

The module owns what is inside `target`. It mounts its own React root, under a
`NextIntlClientProvider` with the messages the host hands it. It reports:

- every change (`onChange`);
- how close the work is to the goal (`onProgress`, the HUD's bar);
- a check asked for from inside it (`onCheck`, Ctrl or Cmd with Enter).

The host (`components/games/game-host.tsx`) owns everything the four games share:

- **The HUD** (`game-hud.tsx`): the stage buttons, with a crown on the boss and a mark on stages won;
  the stage's reward after paid hints; the boss's clock; the progress bar.
- **Check**, and the verdict: a list of what does not match yet, or the win with its XP and the way
  on.
- **The hints**, through `HintLadder` (`components/challenge/hint-ladder.tsx`, shared with the
  worlds): the third asks first, with its price.
- **The boss's clock.** It is announced at 60, 30 and 10 seconds. When time is up, the stage starts
  over from its broken starter. A "No time limit" checkbox turns the clock off, and the win counts
  the same (WCAG 2.2.1).
- **The facts:** a win is `winGameLevel(quest-<island>-<n>)`, and a paid hint is
  `openLastHint(quest-<island>-<n>, quest-<island>-<n>-1)`. XP is derived from the facts, as
  everywhere else, so a replay adds nothing and two devices merge by union.

The words of a game's stages are course material: `content/<language>/games/<island>.ts`. Each
holds the title, goal, mentor beats, success criterion and three hints per stage, and
`gameWordsIn(locale, island)` returns them. The rules are shared across languages and live in
`content/games/<island>.ts`. `tests/content/games.test.ts` checks every language:

- four stages;
- three to six beats;
- hints that end with a question mark and never contain the solution's key lines.

The lobby's badges (first stage, each island's boss, all four) remain, derived from the facts.
Paints for the robot went with the robot.

## World Builder (Web)

### What the learner sees

The learner sees a small world, 480 by 270 units, scaled to fit:

- a sky, two shores and a chasm with water, drawn as an SVG in the theme's tokens
  (`world-backdrop.tsx`);
- the mentor robot on the near shore;
- the target as a sketch over everything: dashed outlines of where each piece belongs. It can be
  hidden.

The learner's page is drawn between the two layers, in a sandboxed iframe (no scripts, `img-src
data:` only). Its pieces are "physical": planks, a lever and an island, drawn by class with CSS
backgrounds, so they look like what they are.

The live frame is patched in place (its style text and `#world`'s markup). A change of CSS therefore
animates through CSS transitions; under reduced motion it jumps.

### The stages

1. **The bridge's frame (blocks).** The learner builds `<div class="bridge">` with four planks inside
   and a lever beside it, from a tray, with the blocks board the worlds use (`BlocksBoard`, by
   pointer or keyboard, every move announced). The CSS is given.
2. **Flex bridge (CSS).** `display: flex` and `gap: 8px` lay the planks across the chasm, and
   `background-color: #4caf50` greens the far island.
3. **The platform in place (CSS).** `position: absolute` with `left` and `top` moves the platform
   onto the far shore.
4. **Boss: broken layout (HTML and CSS, two minutes).** There are three bugs: a plank outside the
   bridge, `dispaly: flex`, and the platform's `position: relative`.

### The check: the DOM against the sketch

The learner's page and the target are each rendered in a hidden frame at the world's size, with
transitions off. Every piece is recorded by `snapshotWorld`:

- its key (tag and class) and its parent's key;
- its box relative to `#world`, from `getBoundingClientRect`;
- its background colour, normalised through a 1×1 canvas, so `green`, `#008000` and
  `rgb(0 128 0)` agree.

`compareSnapshots` (`lib/games/web/compare.ts`) groups the pieces by parent and key, sorts each group
by position, and pairs them in that order. It reports:

- a missing piece or an extra one;
- a piece in the wrong parent;
- a place or size more than **3 px** off;
- a colour more than **8** steps off in any channel.

Each problem becomes a sentence such as "`<img class="plank">` is in the wrong place: it should be
48 px to the right and 16 px higher." The same comparison, run on every edit (debounced 300 ms),
feeds the HUD's bar.

**Why it is stable:**

- The world holds no text, so no font can move a piece: images are given a transparent GIF and
  their look comes from CSS backgrounds.
- Every box is measured in CSS pixels of a frame of fixed size. The page's zoom and the screen's
  density only scale the frame from outside (`transform: scale`), which `getBoundingClientRect`
  inside the frame does not see.
- Rounding of sub-pixel layout is far below 3 px.

`tests/lib/games/web/compare.test.ts` feeds jitter and rounding. `tests/e2e/web-game.spec.ts` plays
the solutions and the starters of stages 3 and 4 in these eight setups, with the same answer in
each:

| Width   | Density | Themes        |
| ------- | ------- | ------------- |
| 375 px  | ×3      | night and day |
| 768 px  | ×1.5    | night and day |
| 1280 px | ×2      | night and day |
| 1440 px | ×1      | night and day |

## What is left to the builder

- The AI, Backend and Game Dev games, one at a time, through the same host and module.
- Every game whose code is the learner's runs it in a Worker with a timeout. The sandbox's runner
  worker is ready for it. World Builder runs no learner code: its HTML and CSS are rendered without
  scripts.
- Game Dev is the only one in 3D, and loads only on its route.
