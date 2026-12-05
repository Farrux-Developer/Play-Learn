import { PageHeader, PageShell } from "@/components/page";
import { Skeleton } from "@/components/ui/skeleton";

// Shown the moment a track is opened from another page, until its content arrives. The page
// reads its address, so it cannot be in what links fetch ahead: that is one shell for the route,
// shared by all four tracks, and this is the shell's content. A direct visit never shows it:
// every track is prerendered whole.
export default function TrackLoading() {
  return (
    <PageShell aria-busy="true">
      <p role="status" className="sr-only">
        Загружаю трек…
      </p>
      <PageHeader aria-hidden="true">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-6 w-36 rounded-full" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-14 w-full max-w-2xl" />
        <Skeleton className="h-2 w-full rounded-full" />
      </PageHeader>
      {[0, 1].map((module) => (
        <div key={module} aria-hidden="true" className="flex flex-col gap-2">
          <Skeleton className="mb-2 h-8 w-72 max-w-full" />
          {[0, 1, 2, 3, 4].map((lesson) => (
            <Skeleton key={lesson} className="h-24 rounded-xl" />
          ))}
        </div>
      ))}
    </PageShell>
  );
}
