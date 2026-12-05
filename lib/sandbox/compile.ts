// Compiling the learner's code with esbuild: TypeScript and JSX become plain JavaScript whose
// imports are `require` calls. The compiler worker and the tests share these settings.

import type { TransformFailure, TransformOptions } from "esbuild-wasm";
import type { CodeTask } from "@/content/schema";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";

export type CodeLanguage = CodeTask["language"];

const loaders: Record<CodeLanguage, "js" | "ts" | "jsx" | "tsx"> = {
  javascript: "js",
  typescript: "ts",
  jsx: "jsx",
  tsx: "tsx",
};

function transformOptions(language: CodeLanguage): TransformOptions {
  return {
    loader: loaders[language],
    format: "cjs",
    target: "es2022",
    jsx: "automatic",
    charset: "utf8",
  };
}

export type CompileResult = { ok: true; code: string } | { ok: false; error: string };

type Compiler = {
  transform: (source: string, options: TransformOptions) => Promise<{ code: string }>;
};

function isFailure(error: unknown): error is TransformFailure {
  return error instanceof Error && "errors" in error && Array.isArray(error.errors);
}

// esbuild counts columns in bytes; Cyrillic letters take two.
function characterColumn(line: string, byteColumn: number): number {
  return new TextDecoder().decode(new TextEncoder().encode(line).slice(0, byteColumn)).length;
}

function describeFailure(error: unknown, messages: SandboxMessages): string {
  const first = isFailure(error) ? error.errors.at(0) : undefined;
  if (!first) return fill(messages.compileFailed, { error: String(error) });
  if (first.text.startsWith("Top-level await")) return messages.topLevelAwait;
  const place = first.location;
  if (!place) return first.text;
  const column = characterColumn(place.lineText, place.column);

  return [
    fill(messages.syntaxError, { line: place.line, column: column + 1 }),
    place.lineText,
    `${" ".repeat(column)}^`,
    first.text,
  ].join("\n");
}

export async function compileSource(
  compiler: Compiler,
  source: string,
  language: CodeLanguage,
  messages: SandboxMessages,
): Promise<CompileResult> {
  try {
    const { code } = await compiler.transform(source, transformOptions(language));

    return { ok: true, code };
  } catch (error) {
    return { ok: false, error: describeFailure(error, messages) };
  }
}
