import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { CourseLink } from "@/components/tracks/course-link";

type Crumb = {
  label: string;
  // The last crumb, the current page, has no link.
  href?: string;
};

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const t = useTranslations("Tracks");

  return (
    <nav aria-label={t("breadcrumbs")}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {items.map(({ label, href }, index) => (
          <li key={index} className="flex items-center gap-1">
            {index > 0 && <ChevronRight aria-hidden="true" className="size-4" />}
            {href === undefined ? (
              <span aria-current="page">{label}</span>
            ) : (
              <CourseLink href={href} className="flex min-h-8 items-center hover:text-foreground">
                {label}
              </CourseLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
