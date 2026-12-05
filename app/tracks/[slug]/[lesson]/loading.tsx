import { PageHeader, PageShell } from "@/components/page";
import { Skeleton } from "@/components/ui/skeleton";

// Shown the moment a lesson is opened from another page, until its content arrives: see
// app/tracks/[slug]/loading.tsx. A direct visit never shows it: every lesson is prerendered whole.
export default function LessonLoading() {
  return (
    <PageShell aria-busy="true">
      <p role="status" className="sr-only">
        Загружаю урок…
      </p>
      <PageHeader aria-hidden="true">
        <Skeleton className="h-5 w-64 max-w-full" />
        <Skeleton className="h-10 w-96 max-w-full" />
        <Skeleton className="h-7 w-full max-w-2xl" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </PageHeader>
      <div aria-hidden="true" className="flex max-w-reading flex-col gap-4">
        <Skeleton className="h-8 w-80 max-w-full" />
        {[0, 1, 2].map((paragraph) => (
          <Skeleton key={paragraph} className="h-20" />
        ))}
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-20" />
      </div>
    </PageShell>
  );
}
