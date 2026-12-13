"use client";

import { useTranslations } from "next-intl";
import {
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import {
  type Annotation as AnnotationWords,
  type Point,
  leaderPath,
  placeAnnotation,
} from "@/lib/games/annotate";

// The annotation hairline of every game (docs/superpowers/specs/2026-12-11-redesign-design.md,
// sections 5 and 8): a wood leader from an object of the scene to a small callout that names it
// and shows the code or parameter that drives it. It is HTML over the canvas: put it in the
// positioned box that holds the canvas, and give it the object's point in that box's pixels
// (`screenPoint` in lib/games/annotate.ts turns a projected point into one). The callout moves by
// `transform` and the leader by its path, so following the object causes no layout: while the
// camera turns, a scene calls `place` on the handle from its frame loop, without a React render.
// The words are said once in a live region; the drawing is hidden from assistive technology.

export type AnnotationHandle = {
  // Moves the leader and the callout to the object's new point; undefined hides them while the
  // object is out of view.
  place: (anchor: Point | undefined) => void;
};

const DOT = 2.5;

// A small diamond on the object, where the leader starts.
const dotPath = ({ x, y }: Point) =>
  `M${String(x)} ${String(y - DOT)}L${String(x + DOT)} ${String(y)}L${String(x)} ${String(y + DOT)}L${String(x - DOT)} ${String(y)}Z`;

export function Annotation({
  annotation,
  anchor,
  ref,
}: {
  // What to say; undefined shows nothing.
  annotation: AnnotationWords | undefined;
  // The object's point in the layer's pixels; undefined while it is out of view.
  anchor: Point | undefined;
  ref?: Ref<AnnotationHandle>;
}) {
  const t = useTranslations("GameKit");
  const layerRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const leaderRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGPathElement>(null);
  const anchorRef = useRef(anchor);

  const place = useCallback((next: Point | undefined) => {
    anchorRef.current = next;
    const layer = layerRef.current;
    const callout = calloutRef.current;
    const leader = leaderRef.current;
    const dot = dotRef.current;
    if (layer === null || leader === null || dot === null) return;
    const placement =
      callout === null || next === undefined
        ? undefined
        : placeAnnotation(
            next,
            { width: layer.clientWidth, height: layer.clientHeight },
            { width: callout.offsetWidth, height: callout.offsetHeight },
          );
    if (placement === undefined) {
      leader.setAttribute("d", "");
      dot.setAttribute("d", "");
      if (callout !== null) callout.style.visibility = "hidden";
      return;
    }
    const { callout: corner, path } = placement;
    leader.setAttribute("d", path.length > 1 ? leaderPath(path) : "");
    dot.setAttribute("d", dotPath(path[0]));
    if (callout !== null) {
      callout.style.transform = `translate(${String(corner.x)}px, ${String(corner.y)}px)`;
      callout.style.visibility = "visible";
    }
  }, []);

  useImperativeHandle(ref, () => ({ place }), [place]);

  // A new point from the props, or a new callout to measure.
  useLayoutEffect(() => {
    place(anchor);
  }, [anchor, annotation, place]);

  // The layer or the callout changed size: the same point, placed again.
  useEffect(() => {
    const layer = layerRef.current;
    if (layer === null) return;
    const observer = new ResizeObserver(() => {
      place(anchorRef.current);
    });
    observer.observe(layer);
    if (calloutRef.current !== null) observer.observe(calloutRef.current);

    return () => {
      observer.disconnect();
    };
  }, [annotation, place]);

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg aria-hidden="true" focusable="false" className="absolute inset-0 size-full">
        <path
          ref={leaderRef}
          className="fill-none stroke-wood"
          strokeWidth={1}
          strokeLinecap="square"
        />
        <path ref={dotRef} className="fill-wood" />
      </svg>
      {annotation !== undefined && (
        <div
          key={annotation.id}
          ref={calloutRef}
          aria-hidden="true"
          data-testid="annotation"
          data-annotation={annotation.id}
          style={{ visibility: "hidden" }}
          className="appear absolute top-0 left-0 flex w-max max-w-72 flex-col gap-1 rounded-sm border bg-popover px-3 py-2 text-popover-foreground shadow-lifted"
        >
          <span className="text-sm font-medium">{annotation.label}</span>
          {annotation.snippet !== undefined && (
            <code className="font-mono text-xs leading-5 break-words whitespace-pre-wrap">
              {annotation.snippet}
            </code>
          )}
        </div>
      )}
      <p role="status" className="sr-only">
        {annotation === undefined
          ? ""
          : annotation.snippet === undefined
            ? annotation.label
            : t("annotation", { label: annotation.label, snippet: annotation.snippet })}
      </p>
    </div>
  );
}
