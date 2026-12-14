# The finale: carousel, tour, guide, boards and polish (part 8 of 8)

Date: 2026-12-13. The owner asked for the three newer games to be finished, for an opening the jury
remembers, and for at least six features of the site's own, done well rather than many.

## 1. The opening: a carousel of islands

1. **A ring that turns by itself, pressed to choose** (chosen). The four islands stand on one wooden
   ring. A press on an island, or on its name, brings it to the front, stops the ring and shows one
   button, "Learn"; that button flies into the game.
2. A row of four cards. Readable, and like every other site.
3. Scrolling through the islands. It takes the page's scroll away from the visitor.

- `lib/hero/carousel.ts` is the ring as plain numbers: the spin, a drag with inertia, the chosen
  island, what the pointer is over, and where each name stands. The scene and the names read the same
  object each frame, so nothing renders again while it turns.
- Two arrangements, `wide` and `tall`, by the shape of the stage (`TALL_QUERY`).
- The ring slows down under a mouse (it stopped at first; see
  `2026-12-14-playable-games-design.md`), and stops while it is dragged, while a name has the focus, and on its own pause
  button. Under reduced motion it never turns; choosing works on the still.
- The names are links to the games, so the page works without scripts.

## 2. The way in

`hooks/use-fly-in.ts` opens a disc of the island's colour from the place that was pressed, with the
game's name on it, changes the page under it and fades. It is a plain element beside React's tree,
because it outlives the page it starts on. The hero's button and the hall's cards use it. A press with
a modifier, reduced motion, and a page without scripts open the link as it is.

## 3. The site in a minute

The button "60 seconds" opens the tour (`lib/tour.ts`, `components/tour/`): six slides, 55 seconds.
Each game plays itself with its real scene, and a line of the code that does it comes as it happens:
the city is drawn from a real page by the game's own frame, the forest learns with the game's network.
A colour opens over a slide and waits for the next one's first picture, so nobody sees a scene load.
Space pauses, the arrows turn the slides, Escape leaves.

## 4. The guide

A lantern robot stands in the corner of every page (`components/guide/`). Its eyes follow the pointer;
pressed, it says what helps on this page (`Guide.tips`), and in a mission it gives the mission's own
hints one after another. Unasked it speaks only to greet once a visit and to answer what has just
happened. "Hide me" is remembered. It is an SVG, not a canvas: a second WebGL context on every page
would cost more than it gives. It loads with the visitor's first move, and a page whose network fails
goes on without it.

## 5. Light by the hour

`lib/theme/daylight.ts` tints and turns the light of the theme by the visitor's clock: rose in the
morning, neutral at noon, gold and coral towards evening, cool at night. The theme stays the visitor's
choice; the hour only colours it. A scene starts at noon, as its still was drawn, and eases over.

## 6. The shared island

In the hall each game has an islet that its first mission puts there and its missions fill
(`lib/play/town.ts`); the last lights its windows. It shows what was done and counts nothing.

## 7. The boards

A board per game, a nickname and no account (`lib/leaders/`, `app/api/leaders/[game]/route.ts`).

1. **Redis over REST, called with `fetch`** (chosen): what Vercel's Marketplace adds as "Upstash for
   Redis", two variables, no new dependency.
2. Supabase, which the site has. It would need a migration and a policy for anonymous writes.
3. A file or the function's memory. Vercel keeps neither.

- Ranked by missions done, then by less time played. The time counts while a mission is on screen.
- The server checks what it can: the game, how many missions it has, that the time is possible, the
  name (2 to 16 characters, no rude words), and how often one visitor writes. Missions are checked in
  the browser, so a determined visitor can claim a result they did not earn. The board is for fun, and
  the page does not say otherwise.
- The address of a visitor is only hashed for the limit of writes and forgotten after a minute.
- Without the two variables the board shows this browser's own result and says why. `next dev` keeps a
  board in memory.

## 8. Under the hood

Every mission of every game has the same panel, "The code under the hood" (`CodeHood`): the code that
the scene runs on, or, where the learner sets sliders or places pieces, the code their settings make.

## 9. Hidden things

Five seeds on five pages, the old cheat code, and knocks on the logo (`lib/secrets.ts`). All five
seeds grow a golden tree on the hall's island. None of them opens or closes anything a learner needs.

## 10. The games before these

Neuro-Pet Trainer, Server Dispatcher and Physics Lab are deleted, with their host, words and tests:
Neuro-Forest, Warehouse-Server and World Workshop grew from them and cover what they taught. Stages
won in them stay in saved progress and in the database, and nothing reads them any more. The missions
of all four games are kept in this browser only.

## Dependencies

None was added.
