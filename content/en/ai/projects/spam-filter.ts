import type { Lesson } from "@/content/schema";

const tokenizeCode = `function tokenize(text) {
  return text
    .toLowerCase()
    .split(/[^\\p{L}\\p{N}]+/u)
    .filter((word) => word !== "");
}
`;

const trainCode = `function trainModel(messages) {
  const counts = { spam: {}, ham: {} };
  const words = { spam: 0, ham: 0 };
  const count = { spam: 0, ham: 0 };
  const vocabulary = new Set();

  for (const { text, label } of messages) {
    count[label] += 1;
    for (const word of tokenize(text)) {
      counts[label][word] = (counts[label][word] ?? 0) + 1;
      words[label] += 1;
      vocabulary.add(word);
    }
  }

  return { counts, words, messages: count, vocabulary: vocabulary.size };
}
`;

const dataset = `const training = [
  { text: "win a free prize", label: "spam" },
  { text: "get free money now", label: "spam" },
  { text: "urgent get a prize", label: "spam" },
  { text: "sale only today free", label: "spam" },
  { text: "meeting tomorrow at the office", label: "ham" },
  { text: "hello how are you", label: "ham" },
  { text: "send the report by evening", label: "ham" },
  { text: "lunch tomorrow at the office", label: "ham" },
];
`;

export const spamFilter: Lesson = {
  id: "ai-spam-filter",
  slug: "spam-filter",
  title: "Project: a spam filter",
  summary: "We build a real text classifier: the naive Bayes algorithm from scratch.",
  minutes: 55,
  tasks: [
    {
      id: "ai-spam-filter-1",
      type: "code",
      language: "javascript",
      title: "Splitting a text into words",
      prompt: `The first step of any work with text is **tokenisation**: turning a string into a list of words.
Write \`tokenize(text)\`: put the text into lower case and return an array of words, which are runs of
letters and digits. Punctuation marks and spaces are separators; there must be no empty words in the answer.`,
      hints: [
        "`split` can cut a string at separators. The regular expression `/[^\\p{L}\\p{N}]+/u` will do: “everything that is neither a letter nor a digit”.",
        'After `split` empty strings may be left at the edges: remove them with `.filter((word) => word !== "")`.',
      ],
      starter: "function tokenize(text) {\n  // Your code\n}\n",
      solution: tokenizeCode,
      tests: [
        {
          name: "Words in lower case with no punctuation",
          code: 'expect(tokenize("Hello, World! 2 times")).toEqual(["hello", "world", "2", "times"]);',
        },
        {
          name: "Extra spaces and marks at the edges",
          code: 'expect(tokenize("  ...Win   prizes!!!  ")).toEqual(["win", "prizes"]);',
        },
        { name: "An empty string has no words", code: 'expect(tokenize("")).toEqual([]);' },
      ],
    },
    {
      id: "ai-spam-filter-2",
      type: "code",
      language: "javascript",
      title: "Training: counting words",
      prompt: `The function \`tokenize\` is already there. Write \`trainModel(messages)\`. A message is an object \`{ text, label }\`,
where \`label\` is \`"spam"\` or \`"ham"\` (not spam). The function returns a “model”, an object of four parts:
- \`counts\`: for every class, an object “word → how many times it occurred in the messages of that class”;
- \`words\`: how many words in all (repeats included) there are in the messages of every class;
- \`messages\`: how many messages of every class there are;
- \`vocabulary\`: how many different words there are in all the messages together.

The shape: \`{ counts: { spam: {…}, ham: {…} }, words: { spam, ham }, messages: { spam, ham }, vocabulary }\`.`,
      hints: [
        "Start with empty counters: `counts = { spam: {}, ham: {} }`, `words = { spam: 0, ham: 0 }` and so on.",
        "Different words are handy to gather in a `new Set()`, taking `set.size` at the end.",
      ],
      starter: `${tokenizeCode}
function trainModel(messages) {
  // Return { counts, words, messages, vocabulary }
}
`,
      solution: `${tokenizeCode}
${trainCode}`,
      tests: [
        {
          name: "A model from two short messages",
          code: 'const model = trainModel([{ text: "Free prize", label: "spam" }, { text: "Hello, prize", label: "ham" }]); expect(model).toEqual({ counts: { spam: { "free": 1, "prize": 1 }, ham: { "hello": 1, "prize": 1 } }, words: { spam: 2, ham: 2 }, messages: { spam: 1, ham: 1 }, vocabulary: 3 });',
        },
        {
          name: "Repeated words are counted",
          code: 'const model = trainModel([{ text: "hooray hooray hooray", label: "ham" }]); expect(model.counts.ham["hooray"]).toBe(3); expect(model.words.ham).toBe(3); expect(model.vocabulary).toBe(1);',
        },
      ],
    },
    {
      id: "ai-spam-filter-3",
      type: "code",
      language: "javascript",
      title: "Classification by Bayes",
      prompt: `The functions \`tokenize\` and \`trainModel\` are ready, and the variable \`training\` holds the training letters. Write
\`classify(model, text)\`, which returns \`"spam"\` or \`"ham"\`.

For every class work out a “score”, a sum of logarithms:
- \`ln(the share of messages of this class among all of them)\`;
- plus, for **every word** of the text: \`ln((how many times the word occurred in the class + 1) / (all the words in the class + vocabulary))\`.

Adding one (Laplace smoothing) is needed so that an unknown word does not turn everything into zero. Return the class with the higher score;
if they are equal, return \`"ham"\`.`,
      hints: [
        "For every class `label`, start with `let score = Math.log(model.messages[label] / (model.messages.spam + model.messages.ham));`.",
        "The count of a word in a class: `model.counts[label][word] ?? 0`.",
        "Logarithms are added instead of multiplying probabilities: that way the numbers do not get too small.",
      ],
      starter: `${tokenizeCode}
${trainCode}
${dataset}
const model = trainModel(training);

function classify(model, text) {
  // Return "spam" or "ham"
}
`,
      solution: `${tokenizeCode}
${trainCode}
${dataset}
const model = trainModel(training);

function classify(model, text) {
  const total = model.messages.spam + model.messages.ham;
  const scores = {};

  for (const label of ["spam", "ham"]) {
    let score = Math.log(model.messages[label] / total);
    for (const word of tokenize(text)) {
      const seen = model.counts[label][word] ?? 0;
      score += Math.log((seen + 1) / (model.words[label] + model.vocabulary));
    }
    scores[label] = score;
  }

  return scores.spam > scores.ham ? "spam" : "ham";
}
`,
      tests: [
        {
          name: "A letter about a prize is spam",
          code: 'expect(classify(model, "get a free prize")).toBe("spam");',
        },
        {
          name: "A business letter is not spam",
          code: 'expect(classify(model, "report tomorrow at the office")).toBe("ham");',
        },
        {
          name: "The class in which the words occur more often wins",
          code: 'expect(classify(model, "sale today prize")).toBe("spam"); expect(classify(model, "hello lunch")).toBe("ham");',
        },
        {
          name: "Unknown words do not get in the way: the known words decide",
          code: 'expect(classify(model, "abracadabra free prize")).toBe("spam"); expect(classify(model, "abracadabra hello office")).toBe("ham");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How does a “bag of words” represent a text?",
      options: [
        "As a set of words and their counts, with no regard to order",
        "As a sequence of letters, with regard to order",
        "As one number, the length of the text",
        "As a picture",
      ],
      correct: 0,
      explanation:
        "The “bag of words” model forgets the order and looks only at which words there are and how many times. It is crude, but it is often enough for classifying texts.",
    },
    {
      prompt: "What is “naive” about the naive Bayes algorithm?",
      options: [
        "It treats words as independent of each other, which is not so in reality",
        "It cannot work out probabilities",
        "It works only on very small texts",
        "It learns nothing",
      ],
      correct: 0,
      explanation:
        "In fact words are linked (“free” and “prize” often go together), but the simplification lets the probabilities be worked out very quickly, and, strangely enough, it works well.",
    },
    {
      prompt: "Why is one added to the count of a word (Laplace smoothing)?",
      options: [
        "So that a word that never occurred in a class does not turn the whole probability into zero",
        "So that every word occurs exactly once",
        "To make training faster",
        "So as not to use logarithms",
      ],
      correct: 0,
      explanation:
        "The probability of a letter is the product of the probabilities of its words. One zero factor would turn everything into zero, though an unknown word does not yet mean that the letter belongs to the other class.",
    },
    {
      prompt: "Why are the probabilities of words added as logarithms and not multiplied?",
      options: [
        "The product of many small numbers becomes so small that the computer rounds it to zero",
        "Logarithms are more exact than multiplication",
        "It simply looks nicer",
        "Bayes' theorem demands it",
      ],
      correct: 0,
      explanation:
        "Multiply a hundred numbers like 0.001, and you get a value the computer cannot tell from zero. A logarithm turns a product into a sum, and a sum is safe.",
    },
    {
      prompt:
        "What happens if a filter is trained only on letters in English and is then given one in French?",
      options: [
        "It will put almost everything into one class: it does not know the words, and only the original share of letters decides",
        "It will translate the letter automatically",
        "It will give an error and stop",
        "It will become more exact",
      ],
      correct: 0,
      explanation:
        "A model knows only what it was taught. On unfamiliar data it has no grounds for a choice, and it falls back on the overall shares of the classes.",
    },
  ],
};
