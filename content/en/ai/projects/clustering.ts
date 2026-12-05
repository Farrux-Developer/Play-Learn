import type { Lesson } from "@/content/schema";

const distanceCode = `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }

  return Math.sqrt(sum);
}
`;

const nearestCode = `function nearestCentroid(point, centroids) {
  let best = 0;
  for (let i = 1; i < centroids.length; i++) {
    if (distance(point, centroids[i]) < distance(point, centroids[best])) best = i;
  }

  return best;
}
`;

const moveCode = `function moveCentroids(points, assignments, centroids) {
  return centroids.map((old, index) => {
    const members = points.filter((_, i) => assignments[i] === index);
    if (members.length === 0) return old;

    return old.map((_, dimension) =>
      members.reduce((sum, point) => sum + point[dimension], 0) / members.length,
    );
  });
}
`;

export const clustering: Lesson = {
  id: "ai-clustering",
  slug: "clustering",
  title: "Project: clustering",
  summary: "How to find groups of similar objects when nobody tells you the right answers.",
  minutes: 55,
  tasks: [
    {
      id: "ai-clustering-1",
      type: "code",
      language: "javascript",
      title: "Which centre is closer",
      prompt: `Clusters are described by their “centres” (centroids), which are points. The function \`distance(a, b)\` is already written.
Write \`nearestCentroid(point, centroids)\`: it returns the **number** (index) of the centre in the list \`centroids\` that is the nearest
to the point \`point\`. If the distances are equal, the centre with the smaller number.`,
      hints: [
        "Remember the index of the best centre: `let best = 0;`, and compare the distances in a loop.",
      ],
      starter: `${distanceCode}
function nearestCentroid(point, centroids) {
  // Return the index of the nearest centre
}
`,
      solution: `${distanceCode}
${nearestCode}`,
      tests: [
        {
          name: "A point next to the second centre",
          code: "expect(nearestCentroid([9, 9], [[0, 0], [10, 10]])).toBe(1);",
        },
        {
          name: "A point next to the first centre",
          code: "expect(nearestCentroid([1, 2], [[0, 0], [10, 10], [5, 5]])).toBe(0);",
        },
        {
          name: "A centre coincides with the point",
          code: "expect(nearestCentroid([5, 5], [[0, 0], [10, 10], [5, 5]])).toBe(2);",
        },
        {
          name: "If they are equal, the smaller number",
          code: "expect(nearestCentroid([5, 0], [[0, 0], [10, 0]])).toBe(0);",
        },
      ],
    },
    {
      id: "ai-clustering-2",
      type: "code",
      language: "javascript",
      title: "Moving the centres",
      prompt: `When the points have been shared out among the clusters, the centre of a cluster moves to the **average position** of its points. Write
\`moveCentroids(points, assignments, centroids)\`: \`assignments[i]\` is the number of the centre that \`points[i]\` belongs to.
Return a **new** list of centres: each is the average, coordinate by coordinate, of all the points of that cluster. If a cluster
has no points, its centre stays as it was.`,
      hints: [
        "For the centre `index`, pick the points: `points.filter((_, i) => assignments[i] === index)`.",
        "For every coordinate (`dimension`) work out the average: the sum of the values divided by the number of points.",
      ],
      starter:
        "function moveCentroids(points, assignments, centroids) {\n  // Return the new centres\n}\n",
      solution: moveCode,
      tests: [
        {
          name: "The centres move to the average points",
          code: "expect(moveCentroids([[0, 0], [2, 2], [10, 10], [12, 14]], [0, 0, 1, 1], [[5, 5], [5, 5]])).toEqual([[1, 1], [11, 12]]);",
        },
        {
          name: "An empty cluster stays where it is",
          code: "expect(moveCentroids([[1, 1], [3, 3]], [0, 0], [[0, 0], [100, 100]])).toEqual([[2, 2], [100, 100]]);",
        },
        {
          name: "The original list of centres is not changed",
          code: "const centroids = [[5, 5]]; moveCentroids([[1, 1]], [0], centroids); expect(centroids).toEqual([[5, 5]]);",
        },
      ],
    },
    {
      id: "ai-clustering-3",
      type: "code",
      language: "javascript",
      title: "The k-means algorithm",
      prompt: `The functions \`distance\`, \`nearestCentroid\` and \`moveCentroids\` are ready. Put together the **k-means** algorithm:
\`kMeans(points, centroids, iterations)\`. Repeat \`iterations\` times: 1) assign every point to the nearest centre,
2) move the centres to the average points of their groups. Return \`{ centroids, assignments }\`: the final centres and
the numbers of the centres for every point.`,
      hints: [
        "Start with `let current = centroids;` and `let assignments = [];`.",
        "In the loop: `assignments = points.map((point) => nearestCentroid(point, current));`, then `current = moveCentroids(points, assignments, current);`.",
        "After the last move of the centres the numbers of the points may be out of date: work them out again at the end with one `map`.",
      ],
      starter: `${distanceCode}
${nearestCode}
${moveCode}
function kMeans(points, centroids, iterations) {
  // Return { centroids, assignments }
}
`,
      solution: `${distanceCode}
${nearestCode}
${moveCode}
function kMeans(points, centroids, iterations) {
  let current = centroids;

  for (let step = 0; step < iterations; step++) {
    const assignments = points.map((point) => nearestCentroid(point, current));
    current = moveCentroids(points, assignments, current);
  }

  return {
    centroids: current,
    assignments: points.map((point) => nearestCentroid(point, current)),
  };
}
`,
      tests: [
        {
          name: "It finds two groups of points",
          code: "const points = [[1, 1], [1.5, 2], [1, 0.5], [8, 8], [9, 8.5], [8.5, 9]]; const result = kMeans(points, [[0, 0], [10, 10]], 5); expect(result.assignments).toEqual([0, 0, 0, 1, 1, 1]); expect(result.centroids[0][0]).toBeCloseTo(1.1667, 3); expect(result.centroids[1][1]).toBeCloseTo(8.5, 3);",
        },
        {
          name: "Bad starting centres are put right along the way",
          code: "const points = [[0, 0], [1, 0], [0, 1], [20, 20], [21, 20], [20, 21]]; const result = kMeans(points, [[0, 0], [1, 1]], 10); expect(new Set(result.assignments.slice(0, 3)).size).toBe(1); expect(new Set(result.assignments.slice(3)).size).toBe(1); expect(result.assignments[0]).not.toBe(result.assignments[3]);",
        },
        {
          name: "With no iterations the centres do not move",
          code: "const result = kMeans([[1, 1], [9, 9]], [[0, 0], [10, 10]], 0); expect(result.centroids).toEqual([[0, 0], [10, 10]]); expect(result.assignments).toEqual([0, 1]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How does clustering differ from classification?",
      options: [
        "In clustering there are no ready answers: the algorithm finds the groups of similar objects by itself",
        "Clustering predicts numbers",
        "Clustering needs no data",
        "They are the same thing",
      ],
      correct: 0,
      explanation:
        "Classification learns from examples with answers (supervised learning), and clustering looks for structure in data without answers (unsupervised learning).",
    },
    {
      prompt: "What does the k-means algorithm do at every step?",
      options: [
        "It assigns the points to the nearest centres and then moves the centres to the average position of their points",
        "It sorts the points by length",
        "It removes the farthest points",
        "It trains a neural network",
      ],
      correct: 0,
      explanation:
        "Two steps are repeated: share the points out among the centres, and work the centres out again. Little by little the centres “settle” in the middle of the groups.",
    },
    {
      prompt: "What does the letter k in “k-means” stand for?",
      options: [
        "The number of clusters to find, which a person sets",
        "The number of points",
        "The learning rate",
        "The number of dimensions of the data",
      ],
      correct: 0,
      explanation:
        "The algorithm does not know how many groups there are in the data. The number k is chosen beforehand: different values are tried to see which gives groups that make sense.",
    },
    {
      prompt: "What might a shop need a clustering of its customers for?",
      options: [
        "To find segments with similar behaviour and offer them fitting promotions",
        "To forecast the weather",
        "To translate texts",
        "To keep data in an archive",
      ],
      correct: 0,
      explanation:
        "Clusters show groups we might not have known existed: “families at weekends”, “night shoppers” and so on.",
    },
    {
      prompt: "What can spoil the result of k-means?",
      options: [
        "Features on different scales and unlucky starting centres",
        "Data that is too pretty",
        "The presence of points",
        "Computers that are too fast",
      ],
      correct: 0,
      explanation:
        "The algorithm uses distances, so the features have to be normalised. And the result depends on the starting centres, so it is usually run several times.",
    },
  ],
};
