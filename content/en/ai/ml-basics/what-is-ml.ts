import type { Lesson } from "@/content/schema";

export const whatIsMl: Lesson = {
  id: "ai-what-is-ml",
  slug: "what-is-ml",
  title: "What AI and machine learning are",
  summary:
    "How learning from examples differs from rules written by hand, and what every model is made of.",
  minutes: 40,
  tasks: [
    {
      id: "ai-what-is-ml-1",
      type: "code",
      language: "javascript",
      title: "Rules by hand",
      prompt: `“Clever” programs used to be written like this: a person thought up the rules. Try it yourself.
Write the function \`isSpam(text)\`, which returns \`true\` if the text has the word “free”
or “prize” (in capital or small letters), and \`false\` in every other case.`,
      hints: [
        "So as not to depend on capital letters, turn the text into small letters: `text.toLowerCase()`.",
        'Whether a text has a word is checked by `includes`: `lower.includes("prize")`.',
      ],
      starter: "function isSpam(text) {\n  // Your code\n}\n",
      solution: `function isSpam(text) {
  const lower = text.toLowerCase();
  return lower.includes("free") || lower.includes("prize");
}
`,
      tests: [
        {
          name: "It finds “FREE” in any letters",
          code: 'expect(isSpam("Get a FREE phone")).toBe(true);',
        },
        { name: "It finds “prize”", code: 'expect(isSpam("Your prize is waiting")).toBe(true);' },
        {
          name: "An ordinary letter is not taken for spam",
          code: 'expect(isSpam("We meet at five by the entrance")).toBe(false);',
        },
      ],
    },
    {
      id: "ai-what-is-ml-2",
      type: "code",
      language: "javascript",
      title: "A model is a function with settings",
      prompt: `The simplest model for valuing a flat: price = (price per metre) × area + (base cost).
Write the function \`predictPrice(model, area)\`. The model is an object with settings (parameters),
\`{ perMeter, base }\`, and \`area\` is the area in square metres. The function returns the predicted price.`,
      hints: [
        "The parameters are in the object: `model.perMeter` and `model.base`.",
        "The formula: `model.perMeter * area + model.base`.",
      ],
      starter: "function predictPrice(model, area) {\n  // Your code\n}\n",
      solution:
        "function predictPrice(model, area) {\n  return model.perMeter * area + model.base;\n}\n",
      tests: [
        {
          name: "A flat of 40 m²",
          code: "expect(predictPrice({ perMeter: 100, base: 5000 }, 40)).toBe(9000);",
        },
        {
          name: "Other parameters give another answer",
          code: "expect(predictPrice({ perMeter: 80, base: 0 }, 50)).toBe(4000);",
        },
        {
          name: "An area of zero gives the base cost",
          code: "expect(predictPrice({ perMeter: 100, base: 5000 }, 0)).toBe(5000);",
        },
      ],
    },
    {
      id: "ai-what-is-ml-3",
      type: "code",
      language: "javascript",
      title: "Your first program that learns",
      prompt: `Now for real learning! You are given examples: the temperature outside (\`value\`) and a person's answer,
whether they feel hot (\`label\`: \`true\` or \`false\`). Write the function \`learnThreshold(examples)\`, which
**finds the border itself**: it returns the average of the largest value among the “not hot” examples
and the smallest among the “hot” ones.

For the examples 10 (no), 18 (no), 26 (yes), 30 (yes), for instance, the border is (18 + 26) / 2 = 22.`,
      hints: [
        "Pick the values by the answer: `examples.filter((e) => e.label).map((e) => e.value)`.",
        "The largest of a list: `Math.max(...list)`, the smallest: `Math.min(...list)`.",
      ],
      starter: "function learnThreshold(examples) {\n  // Your code\n}\n",
      solution: `function learnThreshold(examples) {
  const hot = examples.filter((example) => example.label).map((example) => example.value);
  const cold = examples.filter((example) => !example.label).map((example) => example.value);

  return (Math.max(...cold) + Math.min(...hot)) / 2;
}
`,
      tests: [
        {
          name: "The border between 18 and 26 is 22",
          code: "expect(learnThreshold([{ value: 10, label: false }, { value: 18, label: false }, { value: 26, label: true }, { value: 30, label: true }])).toBe(22);",
        },
        {
          name: "The order of the examples does not matter",
          code: "expect(learnThreshold([{ value: 30, label: true }, { value: 10, label: false }, { value: 26, label: true }, { value: 18, label: false }])).toBe(22);",
        },
        {
          name: "It works on another set",
          code: "expect(learnThreshold([{ value: 0, label: false }, { value: 4, label: false }, { value: 12, label: true }])).toBe(8);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is the main difference between machine learning and ordinary programming?",
      options: [
        "The program finds patterns in examples itself, instead of following rules that a person wrote",
        "Machine learning works only on the internet",
        "It needs no data",
        "It always gives perfectly exact answers",
      ],
      correct: 0,
      explanation:
        "In an ordinary program a person writes the rules. In machine learning a person gives examples, and the program works the rules out itself.",
    },
    {
      prompt: "Which of these is a regression task?",
      options: [
        "Deciding whether a letter is spam",
        "Predicting how much a flat will cost",
        "Deciding whether a photo shows a cat or a dog",
        "Finding the language of a text",
      ],
      correct: 1,
      explanation:
        "Regression predicts a number (a price, a temperature, a time). When a category has to be chosen, “spam / not spam” or “cat / dog”, it is classification.",
    },
    {
      prompt: "What is a training set?",
      options: [
        "The set of examples from which a model picks its parameters",
        "A list of errors in a program",
        "The text of a Python textbook",
        "A set of words that may not be used",
      ],
      correct: 0,
      explanation:
        "It is the data a model “learns” on: the input values and (in supervised learning) the correct answers to them.",
    },
    {
      prompt: "What are the parameters of a model?",
      options: [
        "The numbers inside a model that are picked during training",
        "The names of the columns in a table of data",
        "The size of the computer's screen",
        "The names of the variables in the code",
      ],
      correct: 0,
      explanation:
        "In the model `price = perMeter × area + base` the parameters are `perMeter` and `base`. Training is picking the values at which the predictions match the examples best.",
    },
    {
      prompt: "Why do rules written by hand work badly in complex tasks, such as recognising spam?",
      options: [
        "Computers cannot check words",
        "The rules have to be extended without end, and cheats find ways around them",
        "Rules cannot be written in a programming language",
        "Rules are forbidden by law",
      ],
      correct: 1,
      explanation:
        "The world is too varied: instead of “free” they will write “fr-ee”. A model trained on thousands of examples notices common signs that a person would never think to write down as a rule.",
    },
  ],
};
