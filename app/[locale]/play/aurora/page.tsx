import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { PageMessages } from "@/components/page-messages";
import { PageShell } from "@/components/page";
import { Studio } from "@/components/aurora/studio";
import { auroraNamespaces } from "@/i18n/messages";
import { auroraEnabled, auroraPath } from "@/lib/aurora/feature";
import { pageAlternates } from "@/lib/alternates";

export async function generateMetadata() {
  const t = await getTranslations("Aurora");
  return {
    title: t("title"),
    description: t("lead"),
    alternates: pageAlternates(await getLocale(), auroraPath),
  };
}
export default function AuroraPage() {
  if (!auroraEnabled) notFound();
  return (
    <PageShell className="gap-4 pt-5">
      <PageMessages namespaces={auroraNamespaces}>
        <Studio />
      </PageMessages>
    </PageShell>
  );
}
