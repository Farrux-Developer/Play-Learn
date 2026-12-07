import { type ReactNode, ViewTransition } from "react";

// The page's content cross-fades on every navigation, through the browser's View Transitions API,
// which Next.js drives with React's <ViewTransition>. The header is outside it and stays still.
// Without the API the page changes as before; under reduced motion app/globals.css turns the
// animation off.
export function PageTransition({ children }: { children: ReactNode }) {
  return <ViewTransition name="page">{children}</ViewTransition>;
}
