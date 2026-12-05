// Whether a link in lesson theory points at a page of this site: such a link opens through
// next/link, which prefetches the page and opens it without a reload.
export function isInternalHref(href: string | undefined): href is string {
  return href !== undefined && href.startsWith("/") && !href.startsWith("//");
}
