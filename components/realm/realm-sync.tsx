"use client";

import { useEffect } from "react";
import type { Realm } from "@/lib/realms";

// Names the page's world on <html> as `data-realm`, for as long as the page is open. The colours
// do not wait for it: app/globals.css reads the same name from the page's <main> before any script
// runs. This is for what lies outside the page and is not styled by CSS alone, such as a script
// that asks which world the visitor is in.
export function RealmSync({ realm }: { realm: Realm }) {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.realm = realm;

    return () => {
      if (root.dataset.realm === realm) delete root.dataset.realm;
    };
  }, [realm]);

  return null;
}
