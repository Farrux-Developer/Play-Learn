import { type ReactNode, ViewTransition } from "react";

// A part of a page that travels to the next page when it is there too: a world's card on the
// catalog becomes the head of the world's own page. React names the element on both pages, and
// the browser morphs one box into the other during the view transition (`realm-share` in
// app/globals.css sets its timing; under reduced motion it does not move). `id` is what the two
// pages agree on, a track's slug; it must be unique on a page.
export function RealmShare({ id, children }: { id: string; children: ReactNode }) {
  return (
    <ViewTransition name={`realm-share-${id}`} share="realm-share" default="none">
      {children}
    </ViewTransition>
  );
}
