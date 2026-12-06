// The one state of the carousel that the page and the 3D scene share: how the ring is turned,
// which island the pointer rests on, and how far a flight has gone. Whoever draws the carousel
// calls `tick` once a frame and reads the state; the page's controls call the rest. No Three.js and
// no React, so that a test can drive it with made-up times.
import { FLIGHT_SECONDS } from "@/lib/hero/flight";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { frontIndex, rotationFor, stepRotation } from "@/lib/hero/ring";
import {
  advanceSpin,
  aimSpin,
  createSpin,
  dragSpin,
  grabSpin,
  releaseSpin,
  type Spin,
} from "@/lib/hero/spin";

export type Flight = {
  // The slot flown to.
  index: number;
  // 0 at rest, 1 at the island.
  progress: number;
  // Out to the island, or back from it. A flight back waits at the island until it is told to go.
  heading: "out" | "back" | "waiting";
};

// How far the pointer may move between pressing and letting go for the press to count as a click.
const CLICK_TOLERANCE_PX = 6;

export class CarouselDriver {
  spin: Spin = createSpin();
  flight: Flight | null = null;
  // The visitor prefers less motion.
  private still = false;
  // Seconds of motion since the carousel started, for what bobs and blinks.
  seconds = 0;

  private lastTime: number | null = null;
  private lastFront = 0;
  private dragTime = 0;
  private dragDistance = 0;
  private hoveredSlot: number | null = null;
  private readonly listeners = new Set<() => void>();

  // Moves everything on to `now`, in milliseconds. Calling it twice for one frame does no harm.
  tick(now: number): void {
    const seconds =
      this.lastTime === null
        ? 0
        : Math.min(Math.max(0, now - this.lastTime) / 1000, MAX_FRAME_SECONDS);
    this.lastTime = now;
    if (seconds === 0) return;

    this.seconds += seconds;
    this.spin = advanceSpin(this.spin, seconds, {
      still: this.still,
      held: this.hoveredSlot !== null || this.flight !== null,
    });

    const flight = this.flight;
    if (flight && flight.heading !== "waiting") {
      const step = this.still ? 1 : seconds / FLIGHT_SECONDS;
      const progress = flight.heading === "out" ? flight.progress + step : flight.progress - step;
      this.flight =
        flight.heading === "back" && progress <= 0
          ? null
          : { ...flight, progress: Math.min(1, Math.max(0, progress)) };
    }

    const front = frontIndex(this.spin.rotation);
    if (front !== this.lastFront) {
      this.lastFront = front;
      this.notify();
    }
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }

  get front(): number {
    return frontIndex(this.spin.rotation);
  }

  get isFlying(): boolean {
    return this.flight !== null;
  }

  setStill(still: boolean): void {
    this.still = still;
  }

  // The slot the pointer rests on, in the scene, on a card or on a link to it.
  get hovered(): number | null {
    return this.hoveredSlot;
  }

  hover(index: number | null): void {
    if (index === this.hoveredSlot) return;
    this.hoveredSlot = index;
    this.notify();
  }

  // Calls `listener` whenever another slot comes to the front or the pointer moves to another.
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }

  grab(now: number): void {
    if (this.flight) return;
    this.spin = grabSpin(this.spin);
    this.dragTime = now;
    this.dragDistance = 0;
  }

  // A drag of `pixels` on a stage `width` wide.
  drag(pixels: number, width: number, now: number): void {
    if (!this.spin.dragging || width <= 0) return;
    this.dragDistance += Math.abs(pixels);
    this.spin = dragSpin(this.spin, pixels / width, (now - this.dragTime) / 1000);
    this.dragTime = now;
  }

  release(): void {
    if (this.spin.dragging) this.spin = releaseSpin(this.spin);
  }

  // Whether the press that just ended moved too far to be a click.
  get wasDrag(): boolean {
    return this.dragDistance > CLICK_TOLERANCE_PX;
  }

  step(direction: 1 | -1): void {
    if (this.flight) return;
    this.spin = aimSpin(this.spin, stepRotation(this.spin.target ?? this.spin.rotation, direction));
  }

  // Starts the flight to slot `index`, turning it to the front on the way. False when a flight is
  // already under way.
  open(index: number): boolean {
    if (this.flight) return false;
    this.spin = aimSpin(this.spin, rotationFor(index, this.spin.rotation));
    this.flight = { index, progress: 0, heading: "out" };

    return true;
  }

  // Puts the camera at slot `index`, as a flight there ends, to fly back once `comeBack` is called.
  arriveAt(index: number): void {
    const rotation = rotationFor(index, this.spin.rotation);
    this.spin = { ...createSpin(rotation), velocity: 0, idle: 0 };
    this.lastFront = index;
    this.flight = { index, progress: 1, heading: "waiting" };
    this.notify();
  }

  comeBack(): void {
    if (this.flight) this.flight = { ...this.flight, heading: "back" };
  }

  // Back at rest, with no flight: when the page is shown again after it was left.
  reset(): void {
    this.flight = null;
    this.hoveredSlot = null;
    this.spin = { ...this.spin, dragging: false, target: null };
  }
}
