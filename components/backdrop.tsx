import { cn } from "@/lib/utils";

// Where each direction's patch of colour sits, how large it is, and how far it drifts while the
// whole page scrolls by (app/globals.css, `.backdrop-blob`): the further it drifts, the nearer it
// seems.
const blobs = [
  "-top-40 -left-48 size-[42rem] [--blob:var(--web)] [--drift:-18vh]",
  "-top-24 -right-56 size-[38rem] [--blob:var(--ai)] [--drift:-32vh]",
  "top-[55vh] -left-64 size-[36rem] [--blob:var(--backend)] [--drift:-48vh]",
  "top-[70vh] -right-48 size-[40rem] [--blob:var(--game)] [--drift:-26vh]",
];

// The page behind every page: soft patches of the four directions' colours, and a fine grain over
// them, so that the background has depth without a picture or a video to download. Pure CSS,
// fixed behind everything; the root layout renders it once.
export function Backdrop() {
  return (
    <div
      aria-hidden="true"
      data-backdrop
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {blobs.map((blob) => (
        <div key={blob} className={cn("backdrop-blob", blob)} />
      ))}
      <div className="backdrop-grain" />
    </div>
  );
}
