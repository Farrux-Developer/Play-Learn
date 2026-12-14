# Games a beginner can play

14 December 2026. The owner's words: make the games playable, so that we really learn by playing;
the games must be clear, not strange to use; and let the carousel turn smoothly and slowly.

## What was wrong

Seen by playing the first mission of every game at 1366 × 768, as someone who has never coded:

1. The first screen had no controls. The title, the lead and the row of missions took half of it, the
   world was cut in two, and "Check" lay a screen and a half below.
2. A mission had a goal but never said what to press.
3. The missions looked like a form's empty tick boxes.
4. The guide's bubble covered the world.
5. Code was typed from nothing, in games made for people who have never typed any.
6. A win said that it was a win, not what had been learnt.
7. The carousel stopped whenever the mouse was over an island, which is nearly always.

## What was decided

- **One screen.** A game's page has a header of one line, one row of missions, one strip of
  steps, then the world beside the work; Coder City moved into the frame the other games share. The
  list of all missions is folded under the game. The world, the task and the controls are on the first screen of a laptop.
- **Steps.** Every mission has three steps: what to press, what to watch, when to check
  (`Game.<game>.steps`, by kind of mission).
- **Code from pieces** (`lib/code-pieces.ts`, `components/games/game-editor.tsx`). The lines that the
  starter lacks, out of order. A press puts one under the marked line, or in place of a line that does
  not belong; a line can be taken away and a press undone. A mission can be won without typing, and typing still works. A bug inspector's
  mission has none: there the mistake is in the code, and a piece would point at it.
- **"Not yet" names what is missing**: the first check that does not hold, beside the button.
- **A win says what was learnt**, in one sentence (`learned` in a mission's words).
- **Numbered missions**, the same in all four games.
- **The guide greets with a wave only** on a game's page; it still speaks of a win, and when pressed.
- **The carousel never stops by itself.** A turn takes 70 seconds; over an island it slows down, so
  that the island is easy to press. It stands still only while it is dragged, while a name is focused
  or an island chosen, and when it is paused.

Rejected: a separate "easy mode" (two versions of every mission to keep in step), and a library of
blocks such as Blockly (about 200 KB, and the blocks would not be the language itself).
