import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

type Crumb = {
  label: string;
  // The last crumb, the current page, has no link.
  href?: Route;
};

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Вы здесь">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {items.map(({ label, href }, index) => (
          <li key={index} className="flex items-center gap-1">
            {index > 0 && <ChevronRight aria-hidden="true" className="size-4" />}
            {href === undefined ? (
              <span aria-current="page">{label}</span>
            ) : (
              <Link href={href} className="flex min-h-8 items-center hover:text-foreground">
                {label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
