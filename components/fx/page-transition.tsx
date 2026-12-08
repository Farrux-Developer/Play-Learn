import { type ReactNode, ViewTransition } from "react";

// The page's content cross-fades when the visitor goes to another part of the site, through the
// browser's View Transitions API, which Next.js drives with React's <ViewTransition>. It is mounted
// by app/[locale]/template.tsx, which Next.js mounts afresh then, so the old page exits and the new
// one enters;
// `default="none"` keeps every other transition on the page (a carousel's move, a stage of a game)
// from fading the whole page and, while it runs, taking the pointer away from it. The header is
// outside it and stays still. Without the API the page changes as before; under reduced motion
// app/globals.css turns the animation off.
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
