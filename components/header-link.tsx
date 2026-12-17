"use client";

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { Link, usePathname } from "@/i18n/navigation";

type HeaderLinkProps = {
  href: "/" | "/play";
  children: ReactNode;
};

const className =
  "link-underline flex min-h-11 min-w-11 items-center justify-center text-sm font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground";

// A link of the header that says, once the page is in the browser, whether it leads to the part of
// the site that is open: its wood line stays drawn and its words take the text's own colour.
function CurrentAwareLink({ href, children }: HeaderLinkProps) {
  const pathname = usePathname();
  const isCurrent =
    pathname === href ||
    // The games of the hall have addresses of their own (/game/web).
    (href !== "/" && (pathname.startsWith(`${href}/`) || pathname.startsWith("/game/")));

  return (
    <Link
      prefetch={false}
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}

const subscribeToNothing = () => () => undefined;

// The header is built once for every page under it, so the address of the page is not known while
// it is built (components/locale-switcher.tsx does the same): the built link is plain, and the
// browser marks the current one as soon as it takes the page over. Only an attribute and the line's
// transform change, so nothing in the header moves.
export function HeaderLink(props: HeaderLinkProps) {
  const isInBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  return isInBrowser ? (
    <CurrentAwareLink {...props} />
  ) : (
    <Link prefetch={false} href={props.href} className={className}>
      {props.children}
    </Link>
  );
}
