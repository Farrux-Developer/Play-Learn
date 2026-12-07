import type { GameWords } from "@/content/game-schema";

const gameDev: GameWords = {
  island: "game-dev",
  stages: [
    {
      title: "Gravity",
      goal: "Choose the gravity and the jump speed so that the robot lands on the far platform without touching the beam.",
      beats: [
        "In a game, gravity is just a number: how much faster things fall every second, in m/s². On the Moon it is 1.6, on Mars 3.7, on the Earth 9.8 and on Jupiter 24.8. The bigger it is, the sooner a jump comes back down.",
        "The jump speed is how fast the robot leaves the ground upwards. Gravity takes that speed away bit by bit: the robot slows, stops at the top of its arc and falls. Together the two numbers set how high and how far a jump goes.",
        "The robot runs, jumps at the dashed line and keeps running in the air. Press “Run the robot” and watch its path: it must land on the higher platform without hitting the violet beam.",
      ],
      success:
        "The robot lands on the far platform and comes to rest there, without hitting the beam.",
      hints: [
        "On the Moon the robot hangs in the air for a long time. Where does its path end, and what does it hit on the way?",
        "Too high a jump hits the beam, too low a jump falls into the gap. Which of the two numbers changes how long the robot stays in the air?",
        "On which planet does a jump of about seven metres a second come back down just past the gap?",
      ],
    },
    {
      title: "Friction",
      goal: "Choose the grip of the ground and the run speed so that the robot slides to a stop on the flag.",
      beats: [
        "When the robot lets go of “run” at the dashed line, it does not stop at once: it slides. Friction is what slows it down: every second the ground takes away part of its speed.",
        "Grip says how much: the robot loses grip × 9.8 m/s of speed every second. Ice has almost no grip, rubber on concrete a lot. The faster the robot ran, the further it slides: twice the speed slides four times as far.",
        "Find a pair that stops it on the green strip under the flag: not before it, and not off the end of the platform.",
      ],
      success: "The robot lets go at the line and comes to rest on the green strip under the flag.",
      hints: [
        "On ice the robot slides off the end of the platform. Which slider makes the ground hold on to it more?",
        "When the robot stops too early, what could you change besides the grip?",
        "At six metres a second the robot must slide about six metres. Which grip, between a quarter and a third, takes away just enough speed?",
      ],
    },
    {
      title: "Frame rate",
      goal: "Rewrite `move` so that the robot lands at the same moment at 30, 60 and 120 frames a second.",
      beats: [
        "A game draws its picture many times a second, and each picture is a frame. Before each frame the engine calls `move`, which moves the robot a little. `dt` is the time since the last frame: 1/60 of a second at 60 frames a second, 1/30 at 30.",
        "This `move` was written for 60 frames a second: every frame it moves by a sixtieth of the speed. A slow phone with 30 frames gets half as many steps, so the game runs in slow motion; a 120 Hz screen runs it twice as fast.",
        "Speeds are per second. Multiply a speed by `dt`, and the robot covers the same distance in a second at any frame rate. Three robots run your code at once: violet at 30, blue at 60, green at 120.",
      ],
      success:
        "At 30, 60 and 120 frames a second the robot lands on the far platform at the same moment, give or take 0.15 seconds.",
      hints: [
        "Which robot lands first, and which one last? What is different between them?",
        "How far does the robot move in one second at 30 frames a second, if every frame it moves `body.vx / 60`?",
        "`dt` is the time of one frame. What do you get when you multiply a speed in metres a second by a time in seconds?",
      ],
    },
    {
      title: "Broken Engine",
      goal: "Fix the three bugs in `update` so that the robot jumps the gap and stops on the flag.",
      beats: [
        "This is a whole engine in a few lines: `update` runs every frame, reads the buttons in `input` and changes the robot’s speeds and position. The robot runs, jumps at the first line, lands, lets go at the second and must come to rest on the flag.",
        "Three bugs broke it: one in gravity, one in friction and one in the jump. Run the robot, watch what goes wrong and fix one bug at a time. You have three minutes.",
      ],
      success: "The robot jumps the gap, lands, lets go at the line and comes to rest on the flag.",
      hints: [
        "The robot rises from the very first frame and never comes down. Which way does gravity pull, and which way does the code push?",
        "Once gravity is right, the robot keeps bouncing. When should it jump: when the button is pressed, when it stands on the ground, or only when both are true?",
        "After the landing the robot stops almost at once. Remember the last stage: how much speed should friction take away in one frame?",
      ],
    },
  ],
};

export default gameDev;
