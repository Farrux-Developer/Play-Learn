import type { Metadata } from "next";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { cardVariants } from "@/components/card";
import { HiddenSeed } from "@/components/guide/hidden-seed";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { GameShell } from "@/components/play/game-shell";
import { labWordsIn } from "@/content/play";
import { pickMessages, shellNamespaces } from "@/i18n/messages";
import { routing } from "@/i18n/routing";
import { pageAlternates } from "@/lib/alternates";
import { LAB_PATH, labLevels } from "@/lib/play/lab";
import { inEveryLanguage } from "@/lib/play/module";

// The page is whole from the build, on purpose: nothing in it waits (see CLAUDE.md, "Pages").
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { title, lead } = labWordsIn(locale);

  return { title, description: lead, alternates: pageAlternates(locale, LAB_PATH) };
}

// The engine's test scene: what its levels are, as text, and the buttons that start them. The
// engine itself is fetched when a button is reached for.
export default async function LabPage() {
  const locale = await getLocale();
  const t = await getTranslations("Play");
  const words = labWordsIn(locale);
  const all = await Promise.all(routing.locales.map((one) => getMessages({ locale: one })));
  const messages = inEveryLanguage((one) =>
    pickMessages(all[routing.locales.indexOf(one)], shellNamespaces),
  );

  return (
    <PageShell>
      <PageHeader folio={t("hall.labFolio")}>
        <PageTitle>{words.title}</PageTitle>
        <PageLead>{words.lead}</PageLead>
      </PageHeader>
      <section aria-labelledby="levels" className="flex flex-col gap-5">
        <h2 id="levels" className="text-heading">
          {t("shell.levels")}
        </h2>
        <ol className="grid gap-4 md:grid-cols-2">
          {labLevels.map(({ id }) => (
            <li key={id} className={cardVariants({ padding: "compact" })}>
              <h3 className="text-lg">{words.levels[id].title}</h3>
              <p className="mt-1 leading-7 text-muted-foreground">{words.levels[id].goal}</p>
            </li>
          ))}
        </ol>
        <HiddenSeed id="lab" className="self-end" />
        <GameShell
          game="lab"
          levels={labLevels.map(({ id }) => ({
            id,
            title: inEveryLanguage((one) => labWordsIn(one).levels[id].title),
          }))}
          messages={messages}
        />
        <noscript>
          <p>{t("shell.needsScript")}</p>
        </noscript>
      </section>
    </PageShell>
  );
}
