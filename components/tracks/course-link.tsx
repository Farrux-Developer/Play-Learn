import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

// A link to a page of the course. A track or a lesson is known only by its address, and an
// ordinary link fetches ahead what every address of a route shares, so it would fetch such a page
// after the click. With `prefetch` a link fetches its own page while it is on screen: about 5 KB
// for a track and 10 KB for a lesson, already prerendered. The page then opens at once. For a
// route with one address, like the catalog, it changes nothing. The address is given without a
// language ("/tracks/web"): the link adds the page's own.
export function CourseLink(props: Omit<ComponentProps<typeof Link>, "prefetch" | "locale">) {
  // The game breadcrumb also uses this link. Loading the whole hall while playing
  // competes with the first interaction, so only prefetch course pages.
  return (
    <Link
      prefetch={typeof props.href === "string" && props.href.startsWith("/tracks")}
      {...props}
    />
  );
}
