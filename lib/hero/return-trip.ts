// Remembers that the browser went back from a track page, so that the home page, which renders
// next, can mirror the flight that led there: it opens in the direction's colour, at its island,
// and flies back out. Kept in memory, not in storage: a page loaded afresh starts at rest, on the
// server and in the browser alike.
import type { DirectionId } from "@/lib/content";

let trip: DirectionId | null = null;
let expiry: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

// A trip that the home page has not taken up by then is forgotten: the browser went back to some
// other page.
const UNCLAIMED_MS = 3000;

function set(next: DirectionId | null) {
  clearTimeout(expiry);
  trip = next;
  for (const listener of listeners) listener();
}

// The parts of the Navigation API that are used here. TypeScript's DOM types do not have it yet.
type TraversalEvent = Event & { navigationType?: string };

function navigationApi(): EventTarget | undefined {
  const { navigation } = window as Window & { navigation?: EventTarget };

  return navigation;
}

// Called by a track page while it is shown: if the browser goes back from it, a trip begins.
// Returns the function that stops watching.
export function watchForReturn(id: DirectionId): () => void {
  const onBack = () => {
    set(id);
    expiry = setTimeout(() => {
      set(null);
    }, UNCLAIMED_MS);
  };

  // The router hears `popstate` first and shows the home page at once, which takes this page and
  // its listener away before the event reaches it. The Navigation API's `navigate` comes before
  // `popstate`, so where there is one, listen to that.
  const navigation = navigationApi();
  if (navigation) {
    const onNavigate = (event: Event) => {
      if ((event as TraversalEvent).navigationType === "traverse") onBack();
    };
    navigation.addEventListener("navigate", onNavigate);

    return () => {
      navigation.removeEventListener("navigate", onNavigate);
    };
  }

  window.addEventListener("popstate", onBack, { capture: true });

  return () => {
    window.removeEventListener("popstate", onBack, { capture: true });
  };
}

export function subscribeReturnTrip(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getReturnTrip(): DirectionId | null {
  return trip;
}

// The home page has taken the trip up: it stays until the flight back ends.
export function claimReturnTrip(): void {
  clearTimeout(expiry);
}

export function endReturnTrip(): void {
  set(null);
}
