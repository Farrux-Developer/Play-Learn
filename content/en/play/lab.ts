import type { PlayWords } from "@/lib/play/module";

const lab: PlayWords = {
  title: "Engine test",
  lead: "Two yards where the engine of the 3D games is tested: walking, jumping, the camera, the physics of crates, the settings and the pause.",
  levels: {
    platforms: {
      title: "Platforms",
      goal: "Reach the flag: up the steps, over the gaps and on the moving platform.",
      success:
        "You reached the flag. The character climbs low steps by itself, and the longer you hold the key, the higher it jumps.",
      tutorial: {
        move: {
          keys: "Walk: {move}.",
          touch: "Walk: drag a finger on the left side of the screen.",
        },
        look: {
          keys: "Look around: drag with the mouse button held, or press {look}.",
          touch: "Look around: drag a finger on the right side of the screen.",
        },
        jump: {
          keys: "Jump over the gap: Space. Hold it longer to jump higher.",
          touch: "Jump over the gap: the button on the right. Hold it longer to jump higher.",
        },
        ride: {
          keys: "Wait for the platform and step onto it: it will carry you.",
          touch: "Wait for the platform and step onto it: it will carry you.",
        },
        goal: {
          keys: "Walk up the plank to the flag.",
          touch: "Walk up the plank to the flag.",
        },
      },
    },
    crates: {
      title: "Crates",
      goal: "Push a crate onto the plate: the gate goes down, and the way to the flag is open.",
      success:
        "The crate pressed the plate, and the gate opened. Fast crates never fly through walls, and tired ones fall asleep and cost the processor nothing.",
      tutorial: {
        push: {
          keys: "Push a crate onto the plate under the arrow: just walk into it.",
          touch: "Push a crate onto the plate under the arrow: just walk into it.",
        },
        gate: {
          keys: "The gate is open. Go to the flag.",
          touch: "The gate is open. Go to the flag.",
        },
      },
    },
  },
};

export default lab;
