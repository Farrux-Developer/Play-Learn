import type { WorkshopWords } from "@/content/workshop-schema";

// The words of World Workshop: the stations' names and one key per mission, in the order of
// content/games/workshop.ts. Translated from the Russian, in which the game was written.
const words: WorkshopWords = {
  stations: {
    physics: "Physics",
    loop: "Game Loop",
    design: "Game Design",
    studio: "3D Studio",
    lag: "The Lag",
  },
  missions: {
    "workshop-gravity": {
      title: "Gravity",
      goal: "Choose the gravity and the jump speed so that the robot clears the gap under the beam and lands on the far ledge.",
      beats: [
        "This is the World Workshop, where a game is put together part by part, the way a watchmaker builds a watch. A game engine is a program that moves the heroes by their rules many times a second. The first rule is gravity: it pulls the robot down all the time.",
        "A jump is a speed upwards at the moment of the push. Gravity takes it away until the robot starts to fall. Weak gravity, as on the Moon, gives a long, high jump; strong gravity, as on Jupiter, pins you to the ground.",
        "A beam hangs over the gap. Jump too high and the robot hits its head on it; too low and it falls short. Press “Play”, watch the jump, and move the sliders until it lands just right.",
      ],
      success:
        "the robot clears the gap without touching the beam once and stops on the far ledge.",
      learned:
        "A jump is a speed upwards that gravity takes away bit by bit: height and distance both come from the two.",
      hints: [
        "What happens to a jump on the Moon: does the robot rise higher or lower than on the Earth?",
        "On which planet would the robot jump the way you are used to jumping yourself?",
        "If the robot hits the beam, which slider lowers its jump without changing the planet?",
      ],
      checks: ["The robot lands on the far ledge.", "The robot never hits its head on the beam."],
    },
    "workshop-friction": {
      title: "Friction",
      goal: "Choose the grip of the ground and the run speed so that the robot, once it lets go of “run”, stops at the flag.",
      beats: [
        "Push a trolley on ice and it rolls on and on; on a carpet it stops at once. The force that takes away speed as something slides is called friction. In the engine it is set by the grip: how firmly the ground holds the feet.",
        "Inertia is a body’s habit of keeping its speed. The robot runs, lets go of “run” and slides until friction has taken all its speed: every second it loses the grip times 9.8 m/s.",
        "Right now the ground is nearly ice, and the robot slides off the end. The faster the run, the longer the slide, so the two sliders work together. Under the flag is a strip: the robot must come to rest right on it.",
      ],
      success: "the robot lets go of “run”, slides and comes to rest on the strip under the flag.",
      learned:
        "Friction takes speed away once the key is let go: that is how you set whether a hero slides or stands firm.",
      hints: [
        "What happens to the slide if the ground holds the feet more firmly?",
        "Keeping the run speed as it is, what grip stops the robot before the end but not before the flag?",
        "Why might a slow run never get the robot to the flag at all?",
      ],
      checks: ["The robot comes to rest on the strip under the flag."],
    },
    "workshop-mass": {
      title: "Mass",
      goal: "Choose the crate’s mass and the force of the push so that the crate comes to rest on the pressure plate.",
      beats: [
        "An empty box is easy to push, a wardrobe is hard. That is Newton’s law: acceleration, how fast the speed grows, equals the force divided by the mass. Mass is how much matter a body holds, in kilograms (kg); force is a push, in newtons (N).",
        "The robot pushes the crate while it holds “run”, then lets go, and the crate slides until the floor’s friction stops it. Friction takes away about 2.9 m/s², so a push weaker than that does not even move the crate.",
        "A strong push sends a light crate past the plate, and a crate too heavy does not move at all. The plate is narrow: the crate must stop with its middle on it. Look for the pair whose force divided by mass gives just the right push.",
      ],
      success:
        "the crate stops with its middle on the pressure plate, and the robot can still move it.",
      learned: "Acceleration is force divided by mass: the heavier the crate, the harder you push.",
      hints: [
        "How much faster does the crate speed up if its mass is halved?",
        "Why does a crate of 2 kg pushed with 100 N shoot past the plate?",
        "Which must be larger for the crate to move at all: the force divided by the mass, or the floor’s friction?",
      ],
      checks: [
        "The crate comes to rest on the pressure plate.",
        "The push speeds the crate up more than friction slows it, by at least 0.5 m/s².",
      ],
    },
    "workshop-formula": {
      title: "The jump’s formula",
      goal: "Write the function `jumpSpeedFor(height, gravity)`, which returns the jump speed that reaches exactly the given height.",
      beats: [
        "A level designer says: “a ledge of 2 metres here”. A game programmer turns that into a jump speed. A function is a named piece of code: it takes values, here the height and the gravity, and returns (`return`) an answer.",
        "Physics gives the rule: to rise to a height h under a gravity g, the square of the push’s speed must equal 2·g·h. A square root in code is `Math.sqrt(x)`, and multiplication is `*`.",
        "Right now the function has forgotten part of the rule, and the robot rises only half the ledge. The check gives the function hidden cases on the Earth, Mars and Jupiter, then the robot jumps onto ledges of 1, 2 and 3 metres.",
      ],
      success:
        "the function is right on every hidden case, and with its speed the robot climbs ledges of 1, 2 and 3 metres.",
      learned:
        "A jump’s height is not a guess: its speed is worked out by a formula from gravity and height.",
      hints: [
        "If you know the square of the speed, which function of `Math` gives the speed itself?",
        "The robot rises exactly half the height: how many times larger must the number under the root be?",
        "What speed should the function return for a height of 0, and does it return it now?",
      ],
      checks: [
        "The function is right on every hidden case, to three decimal places.",
        "A jump at its speed lifts the robot’s feet to the top of each ledge, within 0.1 m of it.",
      ],
    },
    "workshop-loop-order": {
      title: "The loop’s order",
      goal: "Put the four blocks of the game loop in an order where the robot answers at once, never sinks into the floor and never drops through the plank.",
      beats: [
        "A game is like a cartoon: a new frame is drawn many times a second. Everything that happens before a frame is called a tick, and the ticks repeating are the game loop. The workshop’s water wheel turns one bucket per tick.",
        "A tick has four jobs. Input reads the keys. Update moves the robot by its rules. Collide pushes it out of the floor and the walls. Render shows the frame on the screen.",
        "The order matters. Read the keys after moving, and the robot answers a frame late. Draw before colliding, and the screen shows it knee-deep in the floor. Collide before moving, and a fast robot drops straight through a thin plank.",
      ],
      success:
        "a key press shows in the same frame, and in no frame does the robot stand in the floor or drop through the plank.",
      learned:
        "Every frame a game reads the input, moves the world, checks collisions, and only then draws.",
      hints: [
        "Can a move take account of a key press that nobody has read yet?",
        "What does the player see if the frame is drawn before the robot is pushed out of the floor?",
        "Which block must catch the fall that update has just made?",
      ],
      checks: [
        "A key press shows in the very frame it was pressed in.",
        "In no frame does the robot stand inside the floor.",
        "A robot falling fast stops on the thin plank.",
      ],
    },
    "workshop-delta": {
      title: "Delta time",
      goal: "Rewrite `move(body, dt)` so that the robot jumps the same way at 30, 60 and 144 frames a second.",
      beats: [
        "Screens differ: one shows 30 frames a second, another 144. Move the robot by the same step every frame, and on the fast screen it runs nearly five times as fast. A game must not depend on what it is played on.",
        "Delta time, `dt`, is how many seconds have passed since the last frame: 1/30 at 30 frames, 1/144 at 144. Distance is speed times time: a car at 60 km/h covers 30 km in half an hour.",
        "`body` is the robot’s body: `x` and `y` are its place in metres, `vx` and `vy` its speeds in metres a second. Gravity, too, takes speed away per second, not per frame. Right now `move` assumes that a frame always lasts 1/60 of a second.",
      ],
      success:
        "three robots, at 30, 60 and 144 frames a second, land on the ledge at almost the same moment.",
      learned:
        "Speed is multiplied by the frame’s time, `dt`, so a game runs the same on a fast and a slow computer.",
      hints: [
        "How long does a frame last at 144 frames a second, and how long does the code think it lasts?",
        "If a speed is in metres a second, what do you multiply it by to get the metres of this frame?",
        "Gravity changes the speed every second too: where in the code is a sixtieth still left?",
      ],
      checks: [
        "The robot lands on the ledge at every frame rate.",
        "Every robot lands within 0.15 s of the right moment.",
      ],
    },
    "workshop-fixed-step": {
      title: "A fixed step",
      goal: "Write `frame(state, elapsed)` with an accumulator, so that the game takes the same number of steps whatever the frames and does not choke after a freeze.",
      beats: [
        "Frames arrive unevenly: one after 14 ms, the next after 20 (ms: thousandths of a second). Move the physics by uneven times and every jump comes out slightly different. So physics moves in steps of one length, `STEP`, 1/60 of a second, as if to a metronome.",
        "The accumulator, `state.acc`, is a money box of time. Each frame puts the time that passed, `elapsed`, into it, and while the box holds enough for a step, the game takes a step (`state.step()`) and takes its length out. The rest waits for the next frame.",
        "If the game froze for 2 seconds, the box asks for 120 steps at once, which makes the frame longer still: the “spiral of death”. So no frame puts more than `MAX_FRAME`, a quarter of a second, into the box.",
      ],
      success:
        "three uneven records of frames give the same number of steps and the same place of the robot, and a freeze of 2 seconds costs at most 15 steps.",
      learned:
        "Physics moves in equal steps, and the time left over is saved up: then a jump is the same at any frame rate.",
      hints: [
        "What is left in the box after a step if nothing is taken out of it?",
        "Which loop repeats a step for as long as the box holds enough time for one more?",
        "How many steps does a frame of 2 seconds take if nothing limits what goes into the box?",
      ],
      checks: [
        "Three uneven records of frames give the same number of steps and the same places.",
        "A frame of 2 seconds takes at most 15 steps.",
      ],
    },
    "workshop-engine-bug": {
      title: "The broken engine",
      goal: "Find and fix the three mistakes in someone else’s function `update(body, input, dt)`, so that the robot gets to the flag.",
      beats: [
        "A bug is a mistake in a program, and debugging is the hunt for bugs. Someone else wrote this engine, and it has three. Debug mode helps: it draws the hitboxes, the invisible frames the engine checks contacts by, and an arrow for the speed.",
        "Read the code line by line and compare it with what you see. `input.jump` is true on the frame the jump is pressed, `body.onGround` while the robot stands on the ground. `&&` means “both”, `||` means “at least one”.",
        "Remember the earlier missions: gravity pulls down, and whatever changes per second is multiplied by `dt`. Fix one mistake at a time and run again: that way you see what each fix changed.",
      ],
      success: "the robot jumps the gap, slows down and comes to rest on the strip under the flag.",
      learned:
        "You find a bug by what it does: flew up, check gravity’s sign; jumps by itself, check the jump’s condition.",
      hints: [
        "Where does the robot fly off to in the very first moment, and which line decides which way gravity pulls?",
        "Should the robot jump when it stands on the ground and nobody has pressed jump?",
        "Does friction take speed away per frame or per second, and what does that mean for `dt`?",
      ],
      checks: ["The robot comes to rest on the strip under the flag."],
    },
    "workshop-feel": {
      title: "Game feel",
      goal: "Choose the coyote time and the jump buffer so that real players clear the ledges, while the cheat pit stays impossible to cross.",
      beats: [
        "A player never presses jump at the perfect moment: a little after the edge, or a little before landing. Game feel is the sense that the game does what you mean. Two small allowances give it, in milliseconds (ms, thousandths of a second).",
        "Coyote time is how long after the edge a jump still counts, like the cartoon coyote who runs on air until he looks down. The jump buffer is how long the game remembers a press made before landing.",
        "Ten bots, programs that play like people, press 80 to 140 ms late. At the end of the level is a cheat pit, too wide for an honest jump: a coyote time too long lets the robot run across it on air.",
      ],
      success:
        "at least 8 of the 10 bots clear every ledge, and nobody walks across the cheat pit on air.",
      learned:
        "A good game helps a little: coyote time and a jump buffer forgive a press slightly late or slightly early.",
      hints: [
        "What happens to a press made a moment before landing when the buffer is zero?",
        "Which slider saves a player who pressed jump after stepping off the edge?",
        "How many metres on air does 100 ms of coyote time give a robot running at 4 m/s?",
      ],
      checks: [
        "At least 8 of the 10 bots clear the ledges.",
        "Nobody can cross the cheat pit on air.",
      ],
    },
    "workshop-difficulty": {
      title: "The difficulty curve",
      goal: "Set the width of the gaps in the level’s four parts, the enemies’ speed and the checkpoints so that the difficulty rises smoothly.",
      beats: [
        "A good level is like a slope: its start teaches and its end tests. That is the difficulty curve. Hard from the start, and a beginner gives up; easy all through, and an expert is bored. The gap sliders draw the curve as bars.",
        "Forty bots of three levels of skill play the level: novices, players and experts. Each has five lives. Enemies patrol the parts and cost a life on touch: the faster they walk, the harder they are to slip past.",
        "A checkpoint is where a bot starts again after it dies. The check counts the deaths in each of the four parts. They must not fall from one part to the next, and no part may take more than half of all deaths: such a part is a wall, not a slope.",
      ],
      success:
        "novices finish at least 60 times in 100, experts 95, novices die at least once each on average, the deaths rise from part to part, and no part takes more than half of them.",
      learned:
        "Difficulty is tested on players: it should grow bit by bit, so that a novice dies and still reaches the end.",
      hints: [
        "Where do most novices die now, and what could be made easier there?",
        "What do checkpoints change for a novice who dies in the last part?",
        "If the last part has fewer deaths than the first, which should be made harder and which easier?",
      ],
      checks: [
        "At least 60 % of the novices finish.",
        "At least 95 % of the experts finish.",
        "Novices die at least once each on average: the level is not too easy.",
        "Each part has at least as many deaths as the one before.",
        "No part takes more than half of all deaths.",
      ],
    },
    "workshop-rewards": {
      title: "Rewards",
      goal: "Lay out the coins so that they lead the bot to the hidden exit.",
      beats: [
        "Players go where they are called. A trail of coins is like the breadcrumbs in the fairy tale: people follow it without thinking. That is how a designer guides a player without a word. Right now the coins lead right, to a dead end at a high wall.",
        "The hidden exit is at the top left, where the ledges climb. The coin bot goes to the nearest coin it can jump to, then to the next, and when no coin is left in reach, it runs right.",
        "Every coin must be reachable by jumps. Neighbouring coins on the bot’s way lie 2 to 4 cells apart: closer is a heap, farther and the trail breaks. You may lay at most 12 coins.",
      ],
      success:
        "every coin can be reached, the bot follows them out through the hidden exit, and neighbouring coins lie 2 to 4 cells apart.",
      learned: "Coins are signposts: a player goes where the next reward is in sight.",
      hints: [
        "Where does the bot run when no coin is left in its reach?",
        "Which coin would be nearest to the bot at the start if you put one on the lowest ledge on the left?",
        "How many metres does each ledge rise above the one before, and how many cells is that?",
      ],
      checks: [
        "Every coin can be reached from the start.",
        "The bot that collects the coins leaves by the hidden exit.",
        "Neighbouring coins on its way lie 2 to 4 cells apart.",
      ],
    },
    "workshop-camera": {
      title: "The camera",
      goal: "Set the camera’s field of view, height, distance and smoothing so that the robot and the flag are always in the frame and the picture never jerks.",
      beats: [
        "A game’s camera is like a film’s camera operator: it decides what the player sees. The field of view (fov) is how wide it looks, in degrees. Its height and distance are where it stands from the robot, in metres.",
        "The camera looks 3 m ahead, the way the robot runs, so that the player sees the road. Smoothing is the share of the way to its aim the camera moves each tick: 1 sticks to the robot rigidly, a small share catches up softly.",
        "A rigid camera jerks when the robot turns round. One too near or too narrow loses the flag. One too far or too wide makes the robot tiny. Look for the balance of the three rules.",
      ],
      success:
        "the robot and the flag are in the frame at every tick, the robot never jumps more than 15 % of the screen in a frame, and it is at least 7 % of the screen’s height tall.",
      learned:
        "A camera shows both the hero and the goal; smoothing removes the jerks, but too much of it lags behind.",
      hints: [
        "What happens to the point the camera looks at when the robot turns round, if the camera sticks to it rigidly?",
        "If the flag drops out of the frame, which helps: stepping back or a narrower view?",
        "If the robot has become tiny, which slider did you push too far?",
      ],
      checks: [
        "The robot and the flag are in the frame at every tick of the run.",
        "The robot moves at most 15 % of the screen in a frame.",
        "The robot is at least 7 % of the screen’s height tall.",
      ],
    },
    "workshop-shader": {
      title: "A shader",
      goal: "Write `fragment(u, v, t)`, which paints rings running out from the centre of the portal, and set the light so that the robot stands out on the deck.",
      beats: [
        "A shader is a small program that decides the colour of each point of a picture. `u` and `v` are where the point is, from 0 to 1 across and up, `t` is the time in seconds. It returns a colour `[r, g, b]`: three numbers from 0 to 1, red, green and blue.",
        "A sine draws the rings: `Math.sin` swings between −1 and 1 like a pendulum. `0.5 + 0.5 * Math.sin(x)` turns it into a share from 0 to 1, and `mix(MARIGOLD, MADDER, share)` blends two colours by it: 0 is all the first, 1 all the second.",
        "An angle can be measured in radians: a full turn is about 6.28 radians, and `Math.sin` repeats after every full turn. Let `d` be twice the distance from the centre. The aim: a wave of 12 radians per unit of `d` that runs out at 3 radians a second, so the time is subtracted.",
        "The light falls from the front at the angle above the deck that the slider sets. At 45° the robot and the deck get the same light and blur together. Contrast is how many times brighter one is than the other, and it must be at least 3 to 1.",
      ],
      success:
        "the portal’s colours match the aim at every point at 0, 0.5 and 1 s, and the lit robot stands out from the deck by a contrast of at least 3 to 1.",
      learned:
        "A shader works out the colour of every point from its place and the time: the formula is the picture.",
      hints: [
        "What values does `Math.sin` give, and between what values must the share for `mix` be?",
        "If the rings stand still, which variable is missing inside the sine?",
        "At what angle of the light does the standing robot get more light than the deck lying flat?",
      ],
      checks: [
        "The portal’s colour matches the aim: within 0.02 on average and 0.1 everywhere.",
        "In this light the robot stands out from the deck by a contrast of at least 3 to 1.",
      ],
    },
    "workshop-colliders": {
      title: "Colliders",
      goal: "Fit the wrong colliders to their meshes and place the two missing platforms, so that the robot gets to the flag.",
      beats: [
        "Everything in a game has two shapes. The mesh is what you see. The collider is an invisible box the engine checks contacts by. Usually they match, but in this level, made by someone else, three colliders are wrong.",
        "Debug mode draws the colliders as frames. One is shorter than its slab: the robot drops off its end. Another hangs from a sign down to the floor: an invisible wall. The third is shifted aside: the robot bumps into empty air.",
        "Choose an object and move the edges of its collider with the arrow keys, 0.25 m at a time. And two gaps lack platforms: place them from the palette; theirs come with the right collider.",
      ],
      success:
        "the robot gets to the flag, and every collider lies on its mesh, within 0.1 m of its edges.",
      learned:
        "A game collides simple invisible boxes, not the models, and the boxes have to match what is seen.",
      hints: [
        "Where does the robot fall although a slab is drawn under it, and what does the collider’s frame show there?",
        "What stops the robot under the sign when nothing can be seen in its way?",
        "Over which gaps does the robot’s jump end in empty air, and at what height does it need something to land on?",
      ],
      checks: [
        "The robot comes to rest on the strip under the flag.",
        "Every collider matches its mesh, within 0.1 m of it.",
      ],
    },
    "workshop-time-boss": {
      title: "The Lag",
      goal: "Publish a level of your own into the portal and defend it from the Lag with an object pool and instancing.",
      beats: [
        "Build a level of your own on the deck from the palette: it plays by the settings the stations saved. Only a level that can be beaten is published: beat it yourself, or let the solver prove it. The game’s link is never sent to any server.",
        "Now the Lag arrives: every 20 seconds it sends more projectiles, sparks and coins. Each new object takes memory, and the garbage collector, the memory’s cleaner, stops the game now and then. Frames drag, and key presses come late.",
        "An object pool works like a cloakroom: a projectile is taken out (`acquire`), then handed back (`release`), and given out again instead of a new one being made with `make`. After the warm-up, no new objects are made at all.",
        "A draw call is one request to the graphics card to draw an object. Instancing draws a whole group of identical objects with one request. Mark the groups to draw that way: there must be no more than 20 calls.",
      ],
      success:
        "the level can be beaten, after the warm-up no object is made with 500 projectiles in flight, a frame takes at most 20 draw calls, and the level can be beaten even at the height of the attack.",
      learned:
        "A game stays smooth when it makes nothing extra: objects are taken from a pool and given back, and like ones are drawn in one call.",
      hints: [
        "Where can the projectiles that were handed back wait to be given out again?",
        "When must `acquire` still call `make`?",
        "Which groups of objects on the deck repeat tens and hundreds of times?",
      ],
      checks: [
        "The level can be beaten: your recorded run or the solver reaches the flag.",
        "After the warm-up, with 500 projectiles, no object is made, and no projectile is given out twice.",
        "A frame takes at most 20 draw calls.",
        "The level can still be beaten at the height of the Lag’s attack.",
      ],
    },
  },
};

export default words;
