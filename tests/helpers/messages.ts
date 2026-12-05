import type { Locale } from "next-intl";
import type { SandboxMessages } from "@/lib/sandbox/messages";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";

// The sandbox's words in each language, as the page hands them to the sandbox: plain text with
// the placeholders in it.
export const sandboxMessages: Readonly<Record<Locale, SandboxMessages>> = {
  uz: uz.Sandbox,
  ru: ru.Sandbox,
  en: en.Sandbox,
};

// Most tests read the Russian words: the checks were first written in Russian.
export const sandboxRu = sandboxMessages.ru;
