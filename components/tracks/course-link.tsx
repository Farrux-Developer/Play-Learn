import { Link } from "@/i18n/navigation";
import type { ComponentProps } from "react";

// A link to a page of the course. A track or a lesson is known only by its address, and an
// ordinary link fetches ahead what every address of a route shares, so it would fetch such a page
// after the click. With `prefetch` a link fetches its own page while it is on screen: about 5 KB
// for a track and 10 KB for a lesson, already prerendered. The page then opens at once. For a
// route with one address, like the catalog, it changes nothing.
export function CourseLink(props: Omit<ComponentProps<typeof Link>, "prefetch">) {
  return <Link prefetch {...props} />;
}
