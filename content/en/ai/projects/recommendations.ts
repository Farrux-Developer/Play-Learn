import type { Lesson } from "@/content/schema";

const cosine = `function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] ** 2;
    normB += b[i] ** 2;
  }
  if (normA === 0 || normB === 0) return 0;

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
`;

export const recommendations: Lesson = {
  id: "ai-recommendations",
  slug: "recommendations",
  title: "Project: recommendations",
  summary: "How services guess what you will like: similar tastes and the cosine measure.",
  minutes: 55,
  tasks: [
    {
      id: "ai-recommendations-1",
      type: "code",
      language: "javascript",
      title: "How alike two directions are",
      prompt: `A person's tastes can be written as a list of ratings, a **vector**. To compare two people, we look at the angle between their
vectors: if the “directions” coincide, the tastes are alike. The measure is called **cosine similarity**:

\`dot product / (length of a · length of b)\`.

The length of a vector is the square root of the sum of the squares of its numbers. The result is from −1 (opposite tastes) to 1 (the same). If
one of the vectors has zero length, return 0. Write \`cosineSimilarity(a, b)\`.`,
      hints: [
        "In one pass of the loop build up three sums: `dot`, `normA` and `normB`.",
        "At the end: `dot / (Math.sqrt(normA) * Math.sqrt(normB))`, but check for zero lengths first.",
      ],
      starter: "function cosineSimilarity(a, b) {\n  // Your code\n}\n",
      solution: cosine,
      tests: [
        {
          name: "The same direction gives 1",
          code: "expect(cosineSimilarity([1, 2], [2, 4])).toBeCloseTo(1, 10);",
        },
        {
          name: "Perpendicular vectors give 0",
          code: "expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 10);",
        },
        {
          name: "Opposite directions give −1",
          code: "expect(cosineSimilarity([1, 2, 3], [-1, -2, -3])).toBeCloseTo(-1, 10);",
        },
        {
          name: "A zero vector gives 0, with no NaN",
          code: "expect(cosineSimilarity([0, 0], [3, 4])).toBe(0);",
        },
      ],
    },
    {
      id: "ai-recommendations-2",
      type: "code",
      language: "javascript",
      title: "The most similar one",
      prompt: `The function \`cosineSimilarity\` is already there. Write \`mostSimilar(target, candidates)\`: \`target\` is a vector, and
\`candidates\` is an object “name → vector”. Return the **name** of the candidate whose vector is the most similar to \`target\`.`,
      hints: [
        "The pairs “name and vector” can be gone through like this: `for (const [name, vector] of Object.entries(candidates))`.",
        "Keep track of the best result: `let bestName`, `let bestScore = -Infinity`.",
      ],
      starter: `${cosine}
function mostSimilar(target, candidates) {
  // Return the name of the most similar candidate
}
`,
      solution: `${cosine}
function mostSimilar(target, candidates) {
  let bestName;
  let bestScore = -Infinity;
  for (const [name, vector] of Object.entries(candidates)) {
    const score = cosineSimilarity(target, vector);
    if (score > bestScore) {
      bestScore = score;
      bestName = name;
    }
  }

  return bestName;
}
`,
      tests: [
        {
          name: "It finds the tastes closest to the given ones",
          code: 'expect(mostSimilar([5, 1, 0], { Anna: [4, 2, 0], Ben: [0, 1, 5], Vera: [1, 5, 1] })).toBe("Anna");',
        },
        {
          name: "The length of a vector does not matter, the direction does",
          code: 'expect(mostSimilar([1, 1], { small: [1, 1.1], large: [100, 100] })).toBe("large");',
        },
      ],
    },
    {
      id: "ai-recommendations-3",
      type: "code",
      language: "javascript",
      title: "Suggesting a film",
      prompt: `Let us build a recommender system. The ratings are kept like this: \`{ name: { film: rating from 1 to 5 } }\`,
and a film that has not been watched is simply absent. The function \`cosineSimilarity\` is written. Finish
\`recommend(ratings, user, limit)\`:
1. make a shared list of all the films (with no repeats) and, for every person, a vector of ratings in the order of that list
(no rating means 0);
2. find the **other** person who is the most similar to \`user\`;
3. return no more than \`limit\` films that \`user\` has not rated yet and that this “twin” rated 4 or higher,
in descending order of the twin's rating (and alphabetically when the ratings are equal).`,
      hints: [
        "The list of films: `[...new Set(Object.values(ratings).flatMap((film) => Object.keys(film)))]`.",
        "A person's vector: `films.map((title) => ratings[name][title] ?? 0)`.",
        "Picking and sorting: `filter`, then `sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title))`.",
      ],
      starter: `${cosine}
function recommend(ratings, user, limit) {
  // Return an array of titles
}
`,
      solution: `${cosine}
function recommend(ratings, user, limit) {
  const films = [...new Set(Object.values(ratings).flatMap((own) => Object.keys(own)))];
  const vectorOf = (name) => films.map((title) => ratings[name][title] ?? 0);
  const mine = vectorOf(user);

  let twin;
  let bestScore = -Infinity;
  for (const name of Object.keys(ratings)) {
    if (name === user) continue;
    const score = cosineSimilarity(mine, vectorOf(name));
    if (score > bestScore) {
      bestScore = score;
      twin = name;
    }
  }
  if (twin === undefined) return [];

  return Object.entries(ratings[twin])
    .filter(([title, rating]) => rating >= 4 && ratings[user][title] === undefined)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([title]) => title);
}
`,
      tests: [
        {
          name: "It suggests what the twin liked",
          code: 'const ratings = { Anna: { "Star Road": 5, "The Quiet House": 1, "Summer Breeze": 4 }, Ben: { "Star Road": 5, "The Quiet House": 1, "Moon-9": 5, "The Secret of the Tower": 4 }, Vera: { "The Quiet House": 5, "Summer Breeze": 2, "The Secret of the Tower": 1 } }; expect(recommend(ratings, "Anna", 5)).toEqual(["Moon-9", "The Secret of the Tower"]);',
        },
        {
          name: "It limits the number",
          code: 'const ratings = { Anna: { "Star Road": 5, "The Quiet House": 1, "Summer Breeze": 4 }, Ben: { "Star Road": 5, "The Quiet House": 1, "Moon-9": 5, "The Secret of the Tower": 4 }, Vera: { "The Quiet House": 5, "Summer Breeze": 2, "The Secret of the Tower": 1 } }; expect(recommend(ratings, "Anna", 1)).toEqual(["Moon-9"]);',
        },
        {
          name: "It does not suggest what is already rated or rated low",
          code: 'const ratings = { Anna: { a: 5, b: 4 }, Ben: { a: 5, b: 5, c: 3, d: 4 } }; expect(recommend(ratings, "Anna", 5)).toEqual(["d"]);',
        },
        {
          name: "A single user: there is nobody to take advice from",
          code: 'expect(recommend({ Anna: { a: 5 } }, "Anna", 3)).toEqual([]);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How does the recommendation “people with similar tastes liked this” work?",
      options: [
        "Users whose ratings are like yours are found, and what they liked is suggested",
        "The most popular things are suggested to everyone",
        "A random product is picked",
        "Your thoughts are read",
      ],
      correct: 0,
      explanation:
        "This approach is called collaborative filtering: the recommendations are built on people's tastes coinciding, not on what the films themselves contain.",
    },
    {
      prompt: "What does cosine similarity measure?",
      options: [
        "The angle between vectors: whether the directions coincide, not the lengths",
        "The sum of the values of the vectors",
        "The number of shared elements",
        "The distance between points on a map",
      ],
      correct: 0,
      explanation:
        "If one person rates more strictly than another but “in the same direction”, the angle is small, and the tastes are taken to be alike.",
    },
    {
      prompt: "What is the cosine similarity of the vectors [1, 0] and [0, 1]?",
      options: ["1", "0", "−1", "0.5"],
      correct: 1,
      explanation:
        "The vectors are perpendicular: they have nothing in common. A result of 1 means the directions coincide fully, and −1 that they are opposite.",
    },
    {
      prompt: "What is the “cold start” problem in recommendations?",
      options: [
        "A new user or product has no ratings, so there is nothing to compare with",
        "The system starts too slowly in winter",
        "There are too many ratings",
        "The system suggests only cold drinks",
      ],
      correct: 0,
      explanation:
        "There is no data for a newcomer. Then general selections of popular things are used, or preferences are asked for at the start.",
    },
    {
      prompt: "What is the danger of recommendations that always offer “more of the same”?",
      options: [
        "A “filter bubble”: a person sees less and less that is new and different",
        "They work too fast",
        "They stop using vectors",
        "They need an internet connection",
      ],
      correct: 0,
      explanation:
        "If a system shows only what you already like, your range of interests narrows. Good services mix in unexpected options on purpose.",
    },
  ],
};
