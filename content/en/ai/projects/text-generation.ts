import type { Lesson } from "@/content/schema";

const nextWordCode = `function nextWord(bigrams, word, random) {
  const options = bigrams[word];
  if (!options || options.length === 0) return undefined;

  return options[Math.floor(random() * options.length)];
}
`;

const bigramsData = `const bigrams = {
  "we": ["love", "love", "love"],
  "love": ["tea", "coffee", "mountains"],
  "tea": ["we"],
  "coffee": ["we"],
};
`;

export const textGeneration: Lesson = {
  id: "ai-text-generation",
  slug: "text-generation",
  title: "Project: a text generator, and how large models are built",
  summary:
    "We teach a program to continue a phrase, and along the way work out how systems like ChatGPT function.",
  minutes: 55,
  tasks: [
    {
      id: "ai-text-generation-1",
      type: "code",
      language: "javascript",
      title: "Who follows whom",
      prompt: `The simplest language model remembers which words **follow every word** in a text. Write
\`buildBigrams(words)\`: from an array of words it returns an object where a key is a word and its value is an array of the words that
came straight after it (in the order they appeared, **with repeats**). A word that has nothing after it in the text
gets no key.`,
      hints: [
        "Go through the indexes from 0 to `words.length - 2`, and for the pair `words[i]`, `words[i + 1]` add the next word to the list.",
        "If there is no list yet, create one: `bigrams[word] = bigrams[word] ?? [];`.",
      ],
      starter: "function buildBigrams(words) {\n  // Your code\n}\n",
      solution: `function buildBigrams(words) {
  const bigrams = {};
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    bigrams[word] = bigrams[word] ?? [];
    bigrams[word].push(words[i + 1]);
  }

  return bigrams;
}
`,
      tests: [
        {
          name: "Words and what follows them",
          code: 'expect(buildBigrams(["a", "b", "a", "c"])).toEqual({ "a": ["b", "c"], "b": ["a"] });',
        },
        {
          name: "Repeats are kept: they show that a continuation is frequent",
          code: 'expect(buildBigrams(["we", "love", "tea", "we", "love", "coffee"])).toEqual({ "we": ["love", "love"], "love": ["tea", "coffee"], "tea": ["we"] });',
        },
        { name: "One word gives no pairs", code: 'expect(buildBigrams(["one"])).toEqual({});' },
        { name: "An empty text gives no pairs", code: "expect(buildBigrams([])).toEqual({});" },
      ],
    },
    {
      id: "ai-text-generation-2",
      type: "code",
      language: "javascript",
      title: "Choosing the next word",
      prompt: `Write \`nextWord(bigrams, word, random)\`: it picks a random word from the list of continuations for \`word\`.
\`random\` is a function with no arguments that returns a number from 0 (inclusive) to 1 (exclusive), like \`Math.random\`.
Get the position in the list as \`Math.floor(random() · length of the list)\`. If the word has no continuations, return \`undefined\`.`,
      hints: [
        "First take the list: `const options = bigrams[word];`, and check that it exists and is not empty.",
        "The index: `Math.floor(random() * options.length)`.",
      ],
      starter: "function nextWord(bigrams, word, random) {\n  // Your code\n}\n",
      solution: nextWordCode,
      tests: [
        {
          name: "random = 0 gives the first continuation",
          code: 'expect(nextWord({ "a": ["b", "c", "d"] }, "a", () => 0)).toBe("b");',
        },
        {
          name: "random close to 1 gives the last one",
          code: 'expect(nextWord({ "a": ["b", "c", "d"] }, "a", () => 0.99)).toBe("d");',
        },
        {
          name: "The middle of the range gives the middle continuation",
          code: 'expect(nextWord({ "a": ["b", "c", "d"] }, "a", () => 0.5)).toBe("c");',
        },
        {
          name: "No continuations gives undefined",
          code: 'expect(nextWord({ "a": ["b"] }, "z", () => 0)).toBeUndefined();',
        },
      ],
    },
    {
      id: "ai-text-generation-3",
      type: "code",
      language: "javascript",
      title: "Writing a text",
      prompt: `The function \`nextWord\` and the table \`bigrams\` (from a text about favourite drinks) are already there. Write
\`generate(bigrams, start, length, random)\`: begin with the word \`start\` and add words, choosing each from the one before it,
until there are \`length\` of them or the continuations run out. Return the words as one string, separated by spaces.`,
      hints: [
        "Start with `const result = [start];` and `let current = start;`.",
        "In the loop get `const next = nextWord(bigrams, current, random);`. If `next === undefined`, leave the loop with `break`.",
        'At the end put it together: `result.join(" ")`.',
      ],
      starter: `${nextWordCode}
${bigramsData}
function generate(bigrams, start, length, random) {
  // Return a string
}
`,
      solution: `${nextWordCode}
${bigramsData}
function generate(bigrams, start, length, random) {
  const result = [start];
  let current = start;

  while (result.length < length) {
    const next = nextWord(bigrams, current, random);
    if (next === undefined) break;
    result.push(next);
    current = next;
  }

  return result.join(" ");
}
`,
      tests: [
        {
          name: "Always the first option",
          code: 'expect(generate(bigrams, "we", 5, () => 0)).toBe("we love tea we love");',
        },
        {
          name: "A different choice gives a different text",
          code: 'expect(generate(bigrams, "we", 3, () => 0.99)).toBe("we love mountains");',
        },
        {
          name: "It stops when there are no continuations",
          code: 'expect(generate(bigrams, "we", 10, () => 0.99)).toBe("we love mountains");',
        },
        {
          name: "A length of one gives only the start",
          code: 'expect(generate(bigrams, "coffee", 1, () => 0)).toBe("coffee");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What does a language model do?",
      options: [
        "It estimates which word (or token) is the most likely to come next after a given text",
        "It turns words into pictures",
        "It checks spelling",
        "It keeps a database of sentences",
      ],
      correct: 0,
      explanation:
        "All the “magic” of large models is predicting the next token. An answer is built one piece at a time: predict, add to the text, predict again.",
    },
    {
      prompt:
        "How does a large language model (LLM) differ in principle from our table of pairs of words?",
      options: [
        "It takes the whole preceding text into account and uses a huge neural network with billions of parameters",
        "It remembers only one word",
        "There is no mathematics in it",
        "It simply looks the answer up on the internet",
      ],
      correct: 0,
      explanation:
        "A table of pairs looks at only one preceding word and forgets everything else. Modern models (transformers) take thousands of preceding tokens into account through the attention mechanism.",
    },
    {
      prompt: "What is a token?",
      options: [
        "A piece of text, a word or a part of one, that the model works with",
        "A password for signing in to a system",
        "One Unicode character",
        "One sentence",
      ],
      correct: 0,
      explanation:
        "Models split a text into tokens: a frequent word is one token, and a rare one is several. The number of tokens decides both the cost of a request and the length of the model's “memory”.",
    },
    {
      prompt: "What does “temperature” mean in generating text?",
      options: [
        "How random the choice of the next word is: low is predictable, high is more varied and riskier",
        "How hot the processor gets while working",
        "The speed of generation",
        "The size of the model",
      ],
      correct: 0,
      explanation:
        "At a temperature of zero the most likely word is always taken, and the answers are monotonous. The higher the temperature, the more often less likely words are chosen, and the text becomes creative but goes wrong more easily.",
    },
    {
      prompt:
        "Why do large language models sometimes “hallucinate”, that is, state untruths with confidence?",
      options: [
        "They pick a plausible continuation of the text, and do not check facts",
        "They deceive on purpose",
        "They have too little memory for one phrase",
        "They do not use mathematics",
      ],
      correct: 0,
      explanation:
        "The aim of a model is to continue a text the way people usually write. That is not the same as telling the truth. Important facts should always be checked against reliable sources.",
    },
  ],
};
