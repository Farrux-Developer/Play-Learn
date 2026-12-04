import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-bold">Такой страницы нет</h1>
      <p className="text-muted-foreground">Возможно, в адресе опечатка или урок переехал.</p>
      <Link href="/tracks" className={cn(buttonVariants(), "min-h-11 px-5")}>
        К учебным трекам
      </Link>
    </main>
  );
}
