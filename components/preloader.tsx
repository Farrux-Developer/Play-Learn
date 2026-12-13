import { preloaderScript } from "@/lib/preloader";

// The welcome over the home page while it arrives: a little clay character turning on a real CSS
// 3D cube, and a bar of the page's progress. It is drawn by the server and run by a small inline
// script (lib/preloader.ts), before React: it shows only when that script says so (once in a
// while, never without scripts or under reduced motion), never takes the pointer, and leaves as
// soon as the page has loaded. It is decoration, hidden from assistive technology.
export function Preloader() {
  return (
    <>
      <div className="preloader" aria-hidden="true">
        <div className="preloader-stage">
          <div className="piece piece-turn">
            <span className="piece-face piece-front">
              <i />
              <i />
            </span>
            <span className="piece-face piece-back" />
            <span className="piece-face piece-right" />
            <span className="piece-face piece-left" />
            <span className="piece-face piece-top" />
            <span className="piece-face piece-bottom" />
          </div>
        </div>
        <div className="preloader-bar">
          <span />
        </div>
        <div className="preloader-count" />
      </div>
      <script dangerouslySetInnerHTML={{ __html: preloaderScript }} />
    </>
  );
}
