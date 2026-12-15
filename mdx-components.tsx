import type { MDXComponents } from "mdx/types";
import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { cardVariants } from "@/components/card";
import { Callout } from "@/components/lesson/callout";
import { SectionRule } from "@/components/page";
import { CourseLink } from "@/components/tracks/course-link";
import { isInternalHref } from "@/lib/links";
import { cn } from "@/lib/utils";

// A table can be wider than a phone, so it scrolls sideways inside a region that the keyboard can
// reach, and a screen reader hears what the region is.
function TheoryTable({ className, ...props }: ComponentProps<"table">) {
  const t = useTranslations("Lesson");

  return (
    <div
      className="my-6 overflow-x-auto rounded-tile border shadow-glass"
      tabIndex={0}
      role="group"
      aria-label={t("table")}
    >
      <table className={cn("w-full border-collapse text-sm", className)} {...props} />
    </div>
  );
}

// How the elements of lesson theory look. Next.js requires this file for MDX.
const components: MDXComponents = {
  // A section of the theory opens as every section of the site does: the section rule, a
  // hairline with the khatam at its start, then the heading.
  h2: ({ className, ...props }: ComponentProps<"h2">) => (
    <div className="mt-14 mb-4 flex flex-col gap-3 first:mt-0">
      <SectionRule />
      <h2 className={cn("text-heading", className)} {...props} />
    </div>
  ),
  h3: ({ className, ...props }: ComponentProps<"h3">) => (
    <h3 className={cn("mt-8 mb-3 text-lg", className)} {...props} />
  ),
  p: ({ className, ...props }: ComponentProps<"p">) => (
    <p className={cn("my-4 leading-7", className)} {...props} />
  ),
  ul: ({ className, ...props }: ComponentProps<"ul">) => (
    <ul className={cn("my-4 list-disc space-y-2 pl-6", className)} {...props} />
  ),
  ol: ({ className, ...props }: ComponentProps<"ol">) => (
    <ol className={cn("my-4 list-decimal space-y-2 pl-6", className)} {...props} />
  ),
  li: ({ className, ...props }: ComponentProps<"li">) => (
    <li className={cn("leading-7", className)} {...props} />
  ),
  strong: ({ className, ...props }: ComponentProps<"strong">) => (
    <strong className={cn("font-semibold text-foreground", className)} {...props} />
  ),
  // A link to a page of this site, from theory most likely another lesson, fetches it ahead.
  a: ({ className, href, ...props }: ComponentProps<"a">) => {
    // The words stay ink; the underline is the wood hairline, which thickens under the pointer.
    const classes = cn(
      "font-medium underline decoration-wood decoration-1 underline-offset-4 hover:decoration-2",
      className,
    );

    return isInternalHref(href) ? (
      <CourseLink href={href} className={classes} {...props} />
    ) : (
      <a href={href} className={classes} {...props} />
    );
  },
  blockquote: ({ className, ...props }: ComponentProps<"blockquote">) => (
    <blockquote
      className={cn("my-6 border-l-2 border-l-wood py-1 pl-5 text-muted-foreground", className)}
      {...props}
    />
  ),
  code: ({ className, ...props }: ComponentProps<"code">) => (
    <code
      className={cn("rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[0.875em]", className)}
      {...props}
    />
  ),
  // A code block: its own <code> loses the look of inline code. It can be scrolled with the
  // keyboard, since long lines do not wrap.
  pre: ({ className, ...props }: ComponentProps<"pre">) => (
    <pre
      tabIndex={0}
      className={cn(
        cardVariants({ padding: "compact" }),
        "my-6 overflow-x-auto rounded-tile text-sm leading-6 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]",
        className,
      )}
      {...props}
    />
  ),
  table: TheoryTable,
  th: ({ className, ...props }: ComponentProps<"th">) => (
    <th
      className={cn("border-b bg-muted px-4 py-2.5 text-left font-semibold", className)}
      {...props}
    />
  ),
  td: ({ className, ...props }: ComponentProps<"td">) => (
    <td className={cn("border-b px-4 py-2.5 align-top", className)} {...props} />
  ),
  hr: ({ className, ...props }: ComponentProps<"hr">) => (
    <hr className={cn("my-8", className)} {...props} />
  ),
  Callout,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
