import { cue } from "@/store/sound-store";

// A win, celebrated: the win's sound (when the learner turned sounds on) and a burst of confetti
// (skipped under reduced motion), its code loaded only now. Call it from an event handler or an
// effect, once per win.
export function celebrate(): void {
  cue("win");
  void import("@/lib/confetti").then(({ burstConfetti }) => {
    burstConfetti();
  });
}
