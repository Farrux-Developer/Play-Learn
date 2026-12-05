import type { Lesson } from "@/content/schema";

export const whatMakesAGame: Lesson = {
  id: "game-what-makes-a-game",
  slug: "what-makes-a-game",
  title: "What a game is made of",
  summary: "A goal, rules and feedback: why some activities become games and others do not.",
  minutes: 40,
  tasks: [
    {
      id: "game-what-makes-a-game-1",
      type: "code",
      language: "javascript",
      title: "A hint for the player",
      prompt: `In the game “guess the number” the computer thinks of a number, and the player names guesses. After every attempt **feedback**
(a hint) is needed. Write \`checkGuess(secret, guess)\`, where \`secret\` is the hidden number and \`guess\` is the attempt. Return a string:
- \`"higher"\` if the hidden number is **greater** than the guess (the player has to name a greater one);
- \`"lower"\` if the hidden number is **less** than the guess;
- \`"correct"\` if the numbers are equal.`,
      hints: [
        'First compare for equality: `if (guess === secret) return "correct";`.',
        'Then: if `guess < secret`, the hidden number is greater, and the answer is `"higher"`.',
      ],
      starter:
        'function checkGuess(secret, guess) {\n  // Return "higher", "lower" or "correct"\n}\n',
      solution: `function checkGuess(secret, guess) {
  if (guess === secret) return "correct";

  return guess < secret ? "higher" : "lower";
}
`,
      tests: [
        {
          name: "A guess below the hidden number gets the hint “higher”",
          code: 'expect(checkGuess(50, 20)).toBe("higher");',
        },
        {
          name: "A guess above the hidden number gets the hint “lower”",
          code: 'expect(checkGuess(50, 80)).toBe("lower");',
        },
        { name: "Equal numbers are a win", code: 'expect(checkGuess(7, 7)).toBe("correct");' },
      ],
    },
    {
      id: "game-what-makes-a-game-2",
      type: "code",
      language: "javascript",
      title: "Conditions for winning and losing",
      prompt: `A game has to say clearly how it will end. In our game the player collects crystals. The state of the game is
an object \`{ lives, collected, target }\`: how many lives are left, how many crystals have been collected and how many have to be collected.
Write \`gameStatus(state)\`, which returns:
- \`"win"\` if at least \`target\` have been collected (check the win **first**);
- \`"lose"\` if there are no lives left (\`lives <= 0\`);
- \`"playing"\` in every other case.`,
      hints: [
        "The three conditions are checked in order: the win, then the loss, and otherwise the game goes on.",
        "If the player collects the last crystal and loses the last life at the same moment, it counts as a win: that is why it is checked first.",
      ],
      starter: 'function gameStatus(state) {\n  // Return "win", "lose" or "playing"\n}\n',
      solution: `function gameStatus(state) {
  if (state.collected >= state.target) return "win";
  if (state.lives <= 0) return "lose";

  return "playing";
}
`,
      tests: [
        {
          name: "The game is on",
          code: 'expect(gameStatus({ lives: 3, collected: 4, target: 10 })).toBe("playing");',
        },
        {
          name: "The needed number collected is a win",
          code: 'expect(gameStatus({ lives: 1, collected: 10, target: 10 })).toBe("win");',
        },
        {
          name: "No lives left is a loss",
          code: 'expect(gameStatus({ lives: 0, collected: 4, target: 10 })).toBe("lose");',
        },
        {
          name: "A win matters more than a loss when both happen at once",
          code: 'expect(gameStatus({ lives: 0, collected: 12, target: 10 })).toBe("win");',
        },
      ],
    },
    {
      id: "game-what-makes-a-game-3",
      type: "choice",
      title: "What makes a game a game",
      prompt:
        "Choose everything that belongs in the definition of a game. The necessary features are not the ones that make it beautiful or expensive, but the ones without which a game stops being a game.",
      options: [
        "A goal that the player strives for",
        "Rules that limit the ways of reaching the goal",
        "Feedback: the player sees how things are going",
        "Three-dimensional graphics",
        "Voluntary participation: a game is played because you want to",
      ],
      correct: [0, 1, 2, 4],
      explanation:
        "Draughts is played with no graphics at all, but without a goal, rules, feedback and free choice it would not be a game. Graphics, music and a story improve a game but do not define it.",
    },
  ],
  quiz: [
    {
      prompt: "Why does a game need rules?",
      options: [
        "They limit the ways of reaching the goal, and that is what makes an interesting problem",
        "They are needed only for the referees",
        "They make a game longer to no purpose",
        "Without them a game would be faster",
      ],
      correct: 0,
      explanation:
        "If everything is allowed, winning is dull: in a running race you could simply get on a bicycle. Limits create a challenge, and people play to overcome a challenge.",
    },
    {
      prompt: "What is feedback in a game?",
      options: [
        "Any response of the game to what the player does: a sound, points, an animation, a hint",
        "A letter to the support team",
        "A list of the bugs in the program",
        "A rating on a shop's site",
      ],
      correct: 0,
      explanation:
        "The player has to understand at once that the action worked and how good it was. Without a response a game seems lifeless and unclear.",
    },
    {
      prompt: "In the MDA model (mechanics, dynamics, aesthetics), what are “mechanics”?",
      options: [
        "The rules and actions set by the developer: a jump, picking things up, a price in the shop",
        "The feelings the player has",
        "The graphics and sounds",
        "The computer's processor",
      ],
      correct: 0,
      explanation:
        "Mechanics are the “parts of the construction kit”. In play they give rise to dynamics (how the system and the players behave), and in the end to aesthetics: the experiences people play for.",
    },
    {
      prompt: "What does the MDA model call the aesthetics of a game?",
      options: [
        "The player's emotions and experiences: excitement, exploration, competition, company",
        "The look of the menu",
        "The size of the game's file",
        "The number of levels",
      ],
      correct: 0,
      explanation:
        "A good designer starts with the question “what should the player feel?” and then chooses the mechanics that produce it.",
    },
    {
      prompt: "Why is it better to make the first prototype of a game from paper or simple shapes?",
      options: [
        "The idea can be tested in an hour, without spending weeks on graphics and code",
        "Paper games sell better",
        "Graphics always get in the way",
        "The rules of the shops require it",
      ],
      correct: 0,
      explanation:
        "If the simple version is not interesting, beautiful graphics will not save it. Testing an idea cheaply at an early stage is the main rule of design.",
    },
  ],
};
