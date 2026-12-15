import { getTranslations } from "next-intl/server";
import { SectionRule } from "@/components/page";
import { TryCode } from "@/components/home/try-code";

// Real code at once, on the home page: type, and the page on the right changes.
export async function TrySection() {
  const t = await getTranslations("Hero");

  return (
    <section
      id="try"
      aria-labelledby="try-title"
      className="mx-auto flex w-full max-w-page scroll-mt-8 flex-col gap-6 px-4 py-16 sm:py-20"
    >
      <SectionRule label={t("sandbox.folio")} index={1} />
      <div className="flex flex-col gap-2">
        <h2 id="try-title" className="text-title">
          {t("sandbox.title")}
        </h2>
        <p className="text-muted-foreground">{t("sandbox.hint")}</p>
      </div>
      <TryCode
        greeting={t("sandbox.greeting")}
        codeLabel={t("sandbox.code")}
        resultLabel={t("sandbox.result")}
      />
    </section>
  );
}
