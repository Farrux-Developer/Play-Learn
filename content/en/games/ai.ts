import type { GameWords } from "@/content/game-schema";

const ai: GameWords = {
  island: "ai",
  stages: [
    {
      title: "A neuron by hand",
      goal: "Find the colour’s weight so that the pet judges every fruit right: the other two are already set.",
      beats: [
        "Meet your pet. It wants to know which fruit are ripe, and its brain is one neuron: a tiny calculator that multiplies each thing it sees by a weight, adds them up with a bias and says “ripe” when the sum is above zero.",
        "The pet sees two things: the colour (from green to red) and the softness (from hard to soft). A big weight means “this matters a lot”; a negative weight means “this speaks against ripe”.",
        "The shading on the plot is the pet’s opinion of every point. Move the sliders and watch the border between amber and green turn and slide. A ringed fruit is one the pet gets wrong.",
      ],
      success: "All twelve fruit are judged right: no fruit on the plot is ringed.",
      hints: [
        "Look at the ripe fruit on the plot: what do they share more, the colour or the softness?",
        "The border runs across the plot. Which weight turns it, and which one slides it without turning?",
        "Right now only softness counts. What happens to the border if colour counts twice as much as softness?",
      ],
    },
    {
      title: "Learning rate",
      goal: "Choose a learning rate at which the pet’s loss falls to the goal in fifty steps.",
      beats: [
        "Setting weights by hand is slow. A network learns by itself: it measures how wrong it is, the loss, and nudges every weight a little in the direction that lowers it. One nudge is one training step.",
        "The learning rate is the size of the nudge. Too small, and fifty steps barely move the pet. Too big, and each step jumps over the best weights, so the loss bounces.",
        "Pick a rate, press “Train the pet” and watch the line of the loss. Two of the market’s fruit are oddballs, so the loss never reaches zero: the goal is the green dashed line.",
      ],
      success: "After fifty steps the loss on the examples is at the goal or below it.",
      hints: [
        "Look at the loss line after training: does it still slope down at the very end, or does it zigzag?",
        "If the line is still falling at the end, should each step be bigger or smaller?",
        "The slider grows the rate about three times per notch. How many notches up does the line stop falling at the end, and how many more before it starts to bounce?",
      ],
    },
    {
      title: "Hidden layer",
      goal: "Give the pet enough hidden neurons to judge all twenty-four fruit right.",
      beats: [
        "In this orchard the ripe fruit lie in a ring around the unripe ones. One neuron can only draw a straight border, and no straight line separates a ring from its middle.",
        "Hidden neurons sit between the eyes and the answer. Each draws a straight line of its own, and the output neuron combines them: a few lines together can close around the middle.",
        "Add hidden neurons with “+”, train and watch the shading. More neurons can draw more shapes, but each one is more to train.",
      ],
      success: "The pet judges all twenty-four fruit right: none is ringed.",
      hints: [
        "With no hidden neurons, what shape is the border between amber and green?",
        "How many straight lines would you need to draw a closed shape around the middle of the plot?",
        "Two lines make a strip, not a closed shape. What is the smallest number of lines that closes a shape, and is one more line a safer choice?",
      ],
    },
    {
      title: "Overfitting",
      goal: "Train the pet so that it judges at least 88 of 100 new fruit right.",
      beats: [
        "Overfitting has struck: the pet learned its forty examples by heart, the four mislabelled ones too. It is nearly perfect on them, yet wrong about many fruit it has never seen.",
        "A big brain trained for long bends its border around every oddball. What counts is how it judges new fruit: the hollow dots, and the dashed line on the chart. Fewer steps or fewer neurons stop it before it memorises.",
      ],
      success: "At least 88 of the 100 new fruit are judged right before time runs out.",
      hints: [
        "On the chart, where is the dashed line of the new fruit lowest: at the end of the training or somewhere before it?",
        "If the new fruit were judged best part of the way through, what would happen if the training stopped there?",
        "There are two ways to keep the pet from memorising: a smaller brain or a shorter training. Which notch of the steps lies near the lowest point of the dashed line?",
      ],
    },
  ],
};

export default ai;
