import type { ForestWords } from "@/content/forest-schema";

const words: ForestWords = {
  "forest-sort": {
    title: "Two baskets",
    goal: "Sort the twelve berries into the baskets: the edible ones in one, the poisonous ones in the other.",
    beats: [
      "This is Neuro-Forest. The neurons live here: glowing creatures that learn only from what they are shown. Like a child learning from picture cards, they know nothing yet.",
      "Each berry is an example. All the examples together are called data. The note “edible” or “poisonous” on an example is its label: the right answer the creatures will learn from.",
      "The old forager tells you: here edible berries are reddish and poisonous ones bluish. Look at the colour of each berry and put it in its basket.",
    ],
    success: "at least 11 of the 12 berries are in the right basket.",
    learned: "Training data is examples with labels: the right answers, put there by a person.",
    hints: [
      "What colour are the berries the forager called edible?",
      "Which berries are not in any basket yet?",
      "If a berry sits on the border between the colours, which side do its neighbours look more like?",
    ],
    checks: ["At least 11 of the 12 berries are in the right basket."],
  },
  "forest-centroid": {
    title: "Totems in the middle",
    goal: "Stand each totem in the middle of the cloud of berries of its kind.",
    beats: [
      "A model is the rule by which a creature decides what to do with a new berry. Knowing where a typical edible and a typical poisonous berry lie is enough, as you tell an apple from a lemon by a typical apple and a typical lemon, not every fruit you have seen.",
      "The middle of a cloud is its mean: add up the hues of all the berries of one kind and divide by how many there are, then do the same with the spots. That is where the kind’s totem belongs.",
      "A creature compares a new berry with the two totems and eats it only if the edible totem is nearer. This is the forest’s first model.",
    ],
    success:
      "each totem stands in the middle of its cloud, and the creatures judge at least 90 of 100 new berries right.",
    learned:
      "The simplest model remembers only the middle of each kind and puts a new thing with the nearest one.",
    hints: [
      "Where do the edible berries lie thickest, and where the poisonous ones?",
      "If more berries of a kind lie on the left than on the right, which way does their middle move?",
      "Which totem stands in the cloud of the other kind right now?",
    ],
    checks: [
      "Each totem stands within 0.1 of the mean of its kind.",
      "At least 90 of 100 new berries are judged right.",
    ],
  },
  "forest-knn": {
    title: "Ask the neighbours",
    goal: "Choose how many of its nearest neighbours a creature asks for advice, so that it errs less in a new forest.",
    beats: [
      "Another way to decide: find the known berries most like the new one, its nearest neighbours, and do what most of them say. You choose a café the same way: you ask several friends, not just one.",
      "How many neighbours are asked is called `k`. The trouble is that six of the forty known berries are labelled wrong: the data has noise, that is, random mistakes.",
      "With `k = 1` a creature listens to one neighbour and repeats its mistake. The more neighbours, the less one mistake weighs, but too large a `k` blurs the border between the kinds.",
    ],
    success: "the creatures judge at least 90 of 100 berries they have never seen right.",
    learned:
      "The nearest-neighbour method lets similar examples vote: one neighbour is easily wrong, several are wrong less often.",
    hints: [
      "What happens if the only neighbour of a new berry is labelled wrong?",
      "When there are many neighbours, how many wrong ones does it take to outvote the rest?",
      "Why is the number of neighbours always odd here?",
    ],
    checks: ["At least 90 of 100 new berries are judged right."],
  },
  "forest-mislabel": {
    title: "Bug inspector: someone else’s baskets",
    goal: "Find the four berries in the wrong basket in someone else’s sorting and move them.",
    beats: [
      "Someone sorted these 24 berries before you and got four wrong. The creatures learn from the labels as they are: they have no way of knowing that a label is wrong.",
      "Bad data makes foolish creatures. Taught on these baskets, they walk to the poisonous bush and eat. Garbage in, garbage out.",
      "Look for berries that lie inside the other kind’s cloud: a red spotted berry in the poisonous basket, or a bluish smooth one in the edible basket.",
    ],
    success:
      "all 24 berries are in the right baskets, and creatures taught on them judge at least 97 of 100 new berries right.",
    learned: "A model repeats the mistakes in its labels, so data is checked before training.",
    hints: [
      "Which berry is surrounded by berries of the other kind?",
      "What colour are the edible berries of this forest, and how spotted are they?",
      "Did you move a berry whose label was already right, and which side of the border does it lie on?",
    ],
    checks: [
      "All 24 berries are in the right baskets.",
      "At least 97 of 100 new berries are judged right.",
    ],
  },
  "forest-line": {
    title: "The fireflies’ line",
    goal: "Draw a straight line through the cloud of fireflies that passes as close as it can to each of them.",
    beats: [
      "On the Starfield, the older a firefly is, the higher it flies. Draw a straight line through their cloud and you can guess a firefly’s height from its age alone. This is regression: predicting a number.",
      "Two numbers set the line: height = `w` × age + `b`. `w` is the slope, how much the line rises as the age grows; `b` is the height it starts from.",
      "The thread from a firefly to the line is the residual, the line’s mistake on that example. The squares of all the residuals are added up and divided by how many there are: the mean squared error, MSE.",
    ],
    success: "the line’s mean squared error is 0.005 or less.",
    learned:
      "Linear regression draws the line whose misses, over all the points, are the smallest.",
    hints: [
      "Which way do the residual threads point, up or down, and what does that say about the line?",
      "If the line is below the cloud on the left and above it on the right, what should change: the slope or the start?",
      "Where does the line pass by the youngest fireflies?",
    ],
    checks: ["The mean squared error is 0.005 or less."],
  },
  "forest-valley": {
    title: "The valley of errors",
    goal: "Choose a learning rate at which the ball rolls to the bottom of the valley without flying out of it.",
    beats: [
      "Every line is a point on this landscape, and the height of the ground there is its error. The best line lies at the bottom of the valley. A computer never sees the whole valley: like a walker in fog, it feels only the slope underfoot.",
      "Gradient descent: at every step the ball goes downhill. The learning rate says how big a step it takes. There are forty steps here.",
      "Too small a step, and the ball never gets there. Too big, and it jumps over the bottom, higher each time, until it flies out of the valley.",
    ],
    success: "after forty steps the error is 0.006 or less, and it never grew on any step.",
    learned:
      "Training goes down the error in small steps: too big a step jumps over the bottom, too small a one never gets there.",
    hints: [
      "Did the ball reach the bottom in forty steps, or is it stuck on the slope?",
      "What does the error curve show when the step is too big?",
      "Which is the largest value that still does not throw the ball out of the valley?",
    ],
    checks: ["After forty steps the error is 0.006 or less.", "The error curve never went up."],
  },
  "forest-mse": {
    title: "The code stone: error",
    goal: "Finish the function `mse(points, w, b)` so that it returns the line’s mean squared error.",
    beats: [
      "Now you compute the same error yourself, in real JavaScript. A function is a named piece of code: it takes data, computes, and gives back its answer with `return`.",
      "`points` is a list of fireflies, each with `x` (its age) and `y` (its height). For each one, the line’s guess is `w * point.x + b`, and the miss is the guess minus the real height.",
      "The miss is squared: a minus becomes a plus, and big misses weigh more. The squares are added into `total`, and at the end divided by the number of fireflies.",
    ],
    success: "the function gives the same error as the reference on all five hidden cases.",
    learned:
      "Mean squared error is simple: square each miss, add them all up, and divide by how many points there are.",
    hints: [
      "What happens to `total` inside the loop right now?",
      "Which operation turns a minus into a plus and also makes a big miss count for more than a small one?",
      "A sum or a mean: what should the function return at the very end?",
    ],
    checks: ["All five hidden cases match the reference to six decimal places."],
  },
  "forest-neuron": {
    title: "One neuron",
    goal: "Set the neuron’s two weights and its bias so that it judges all twelve berries of the clearing right.",
    beats: [
      "A neuron is a tiny judge. It multiplies each feature of a berry by its weight, adds them up and adds the bias. A feature is something you can see in a berry: its hue or its spots. Above zero means “edible”.",
      "A weight says how much a feature matters, and which way: plus pulls toward “edible”, minus toward “poisonous”. The bias moves the border without turning it.",
      "The neuron’s border on the ground is a straight line. Right now the neuron looks only at the spots, and in this clearing the hue matters more.",
    ],
    success: "all 12 berries of the clearing are on the right side of the border.",
    learned:
      "A neuron multiplies the features by weights, adds a bias, and so draws a straight border between yes and no.",
    hints: [
      "Which feature best separates the edible berries from the poisonous ones in this clearing?",
      "What happens to the border when the weight of hue is bigger than the weight of spots?",
      "Which berry is still on the wrong side, and which way must the border move to take it in?",
    ],
    checks: ["All 12 berries are judged right."],
  },
  "forest-rate": {
    title: "The learning rate",
    goal: "Choose a learning rate at which the neuron nearly stops making mistakes in fifty steps.",
    beats: [
      "Now the neuron sets its weights itself: that is training. At every step it looks at how wrong it was and nudges its weights toward a smaller error.",
      "The error in training is called the loss. It is large when the neuron is wrong and sure of itself, and near zero when it is right and sure. The loss curve shows how it falls with every step.",
      "There are only fifty steps. With too timid a learning rate, the loss hardly has time to fall.",
    ],
    success: "at the end of training the loss on the meadow’s berries is 0.22 or less.",
    learned:
      "You find a learning rate by trying, and by watching the loss curve: it should fall fast and without jumps.",
    hints: [
      "How far did the loss curve fall in fifty steps?",
      "What happens if every step is made several times bigger?",
      "Where does the curve fall fast without starting to jump up and down?",
    ],
    checks: ["At the end of training the loss is 0.22 or less."],
  },
  "forest-ring": {
    title: "The poison ring",
    goal: "Give the neuron hidden helpers so that the flock judges every berry of the ringed clearing right.",
    beats: [
      "Here edible berries grow in a circle, and poisonous ones in a ring around it. One neuron draws only a straight line, and no straight line cuts out a circle: the best it does is 14 of 24.",
      "A hidden layer is a few neurons between the berry and the answer. Each draws its own line, and the last neuron gathers their opinions. Like a fence of straight planks: together they go round the clearing.",
      "With too few neurons the circle comes out angular. Add them one at a time and watch the map of opinions on the ground.",
    ],
    success: "all 24 berries of the clearing are judged right.",
    learned:
      "One neuron can draw only a straight line; a hidden layer joins several of them into a curved border.",
    hints: [
      "Why can one straight line not separate a circle from the ring around it?",
      "How many straight planks does it take to fence in a patch on every side?",
      "Which berries are still on the wrong side, and does that change as the neurons grow in number?",
    ],
    checks: ["All 24 berries are judged right."],
  },
  "forest-features": {
    title: "What a creature sees",
    goal: "Choose which features of a berry the creatures look at, so that they judge new berries right.",
    beats: [
      "Features are what a creature sees in a berry: its hue, spots, size and smell. Not every feature helps. A doctor looking for a cold does not look at the colour of your jacket.",
      "In this forest three of the four features decide, and one is noise: it says nothing about the berry. But in a small sample, that is, a few examples, noise can look useful by chance.",
      "Creatures that look at noise learn an accident and err in the new forest. Try sets of features and compare how many new berries each one judges right.",
    ],
    success: "the creatures judge at least 90 of 100 new berries right.",
    learned:
      "A model sees only the features you give it: useful ones help, and useless ones mislead.",
    hints: [
      "How many new berries are judged right when the creatures look at hue alone?",
      "Which feature, once added, makes the result in the new forest worse rather than better?",
      "Can a feature look useful on thirty berries and mean nothing on a hundred new ones?",
    ],
    checks: ["At least 90 of 100 new berries are judged right."],
  },
  "forest-fog": {
    title: "The Fog Forest",
    goal: "Set the training so that the flock does not learn its examples by heart but judges the new forest right.",
    beats: [
      "A pupil who learned the answers by heart fails on a new question. So does the flock: in 5000 steps it learns nearly all its 40 berries by heart, wrong labels included, and errs in the new forest.",
      "This is overfitting: the model learned the noise instead of the rule. The curve on new berries falls at first and then rises again, while on its own examples it is still falling.",
      "Early stopping means ending the training while the loss on new berries is still low. Watch both curves.",
    ],
    success:
      "the flock judges at least 88 of 100 berries of the Fog Forest it has never seen right.",
    learned:
      "Overfitting is knowing the examples by heart and not understanding anything new; a simpler model and stopping in time cure it.",
    hints: [
      "At which moment does the curve on new berries stop falling?",
      "Which pays off better here: training longer or stopping earlier?",
      "How does the flock judge its own examples, and how the new ones, and why do they differ so much?",
    ],
    checks: ["At least 88 of 100 new berries are judged right."],
  },
  "forest-gather": {
    title: "The firefly drone",
    goal: "Fly the drone through the groves of the fog and gather berries from at least three different groves.",
    beats: [
      "The Fog Forest has five groves, and from each you see only part of the edge where the edible berries end. Creatures raised in one grove think the whole forest is like it.",
      "A model knows only what was in its data. The more varied the examples, the better it judges something new. A traveller understands a country better than someone who has seen one street.",
      "Steer the drone with the arrow keys or WASD, or press the grove buttons under the map. The flock learns from everything gathered.",
    ],
    success:
      "berries were gathered from at least three groves, and the flock judges at least 75 of 100 new berries right.",
    learned:
      "Varied examples are worth more than many alike: a model knows only the places its data came from.",
    hints: [
      "Which part of the circle’s edge can you see from one grove?",
      "Which groves lie far apart from each other?",
      "What changes in the new forest when one more grove is added to what was gathered?",
    ],
    checks: [
      "Berries were gathered from at least three groves.",
      "At least 75 of 100 new berries are judged right.",
    ],
  },
  "forest-fair": {
    title: "The Fair Forest",
    goal: "Share the sample between blue moss and red moss so that the flock judges the berries of both equally well.",
    beats: [
      "A sample is the examples a model learns from. Here it holds only berries from blue moss, and on red moss the flock gets nearly every third berry wrong.",
      "What is edible follows the same rule on both mosses, but the flock saw only half. This is a biased sample: the model is unfair to whoever was missing from the data. In life it happens with faces, voices and languages.",
      "Share the forty places of the sample with the slider. Compare the share of right answers on each moss, and the gap between them.",
    ],
    success:
      "each moss is judged right at least 85 % of the time, and the gap between them is 10 points or less.",
    learned:
      "When the data has few of one group, the model is wrong about it more often, so accuracy is measured for each group.",
    hints: [
      "How many berries from red moss are in the sample now?",
      "What happens to blue moss if the whole sample goes to red?",
      "At which share are both scores high and close to each other?",
    ],
    checks: [
      "Each moss is judged right at least 85 % of the time, and the two are at most 10 points apart.",
    ],
  },
  "forest-oracle": {
    title: "The Oracle Tree",
    goal: "Sort the phrase cards into four intents and teach the Tree to understand the creatures’ questions.",
    beats: [
      "The Oracle Tree answers questions, but only as well as it was taught. It is a little chatbot: it does not make up an answer, it guesses the intent, what the asker wants, and picks a ready reply.",
      "There are four intents: greeting, crystals, danger and goodbye. The Tree sees a phrase as a bag of words: which words it holds, in no order. It keeps the first five letters of a word, so “crystals” and “crystal” match.",
      "Then the creatures ask twelve questions the Tree has never seen. Careful: some cards look alike yet mean different things.",
    ],
    success: "the Tree understands at least 10 of the 12 new questions right.",
    learned:
      "A language model learns from labelled phrases and tells the intent from the words, even in a question it has never seen.",
    hints: [
      "Which cards say hello and which say goodbye, even when they start the same?",
      "Which word of a card tells the most about its intent?",
      "Which question did the Tree get wrong, and which card misled it?",
    ],
    checks: ["At least 10 of the 12 new questions are understood right."],
    oracle: {
      phrases: [
        { text: "Hello!", intent: "greeting" },
        { text: "Hi, old tree", intent: "greeting" },
        { text: "Good morning!", intent: "greeting" },
        { text: "Good evening, forest", intent: "greeting" },
        { text: "Greetings, wise tree", intent: "greeting" },
        { text: "Hey there!", intent: "greeting" },
        { text: "Where are the crystals?", intent: "crystals" },
        { text: "How do I find a crystal?", intent: "crystals" },
        { text: "Show me the crystals", intent: "crystals" },
        { text: "Where are the shiny stones?", intent: "crystals" },
        { text: "I want a glowing stone", intent: "crystals" },
        { text: "Are there crystals here?", intent: "crystals" },
        { text: "Is it dangerous here?", intent: "danger" },
        { text: "Are these berries poisonous?", intent: "danger" },
        { text: "What should I fear?", intent: "danger" },
        { text: "Is there a pit here?", intent: "danger" },
        { text: "Is this place safe?", intent: "danger" },
        { text: "Are there traps here?", intent: "danger" },
        { text: "Goodbye!", intent: "goodbye" },
        { text: "Bye, old tree", intent: "goodbye" },
        { text: "Good night!", intent: "goodbye" },
        { text: "See you later, forest", intent: "goodbye" },
        { text: "I must go now", intent: "goodbye" },
        { text: "Farewell, wise tree", intent: "goodbye" },
      ],
      questions: [
        { text: "Hello, forest!", intent: "greeting" },
        { text: "Hi there", intent: "greeting" },
        { text: "Good morning, tree", intent: "greeting" },
        { text: "Where can I find crystals?", intent: "crystals" },
        { text: "Show me a shiny crystal", intent: "crystals" },
        { text: "Any glowing stones?", intent: "crystals" },
        { text: "Is this place dangerous?", intent: "danger" },
        { text: "Poisonous berries here?", intent: "danger" },
        { text: "Any traps?", intent: "danger" },
        { text: "Bye bye!", intent: "goodbye" },
        { text: "See you, forest", intent: "goodbye" },
        { text: "Good night, tree", intent: "goodbye" },
      ],
      replies: {
        greeting: "Hello, traveller! The forest is glad to see you.",
        crystals: "The crystals glow by my roots, beyond the stream.",
        danger: "Take care: keep away from the poisonous berries and the pit by the stream.",
        goodbye: "Safe journey! Come back soon.",
      },
    },
  },
};

export default words;
