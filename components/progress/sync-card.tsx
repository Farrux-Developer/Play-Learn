"use client";

import { Cloud, CloudOff, RefreshCw } from "lucide-react";
import dynamic from "next/dynamic";
import { type SyntheticEvent, useEffect, useState } from "react";
import { cardVariants } from "@/components/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  type LinkProblem,
  type SignInProblem,
  linkProblem,
  signInProblem,
  withoutLinkResult,
} from "@/lib/sync/problems";
import { type SyncStatus, useSyncStore } from "@/store/sync-store";

// TanStack Query arrives with this chunk, which only a signed-in learner downloads.
const AccountStats = dynamic(
  () => import("@/components/progress/account-stats").then((mod) => mod.AccountStats),
  { ssr: false, loading: () => <Skeleton className="h-5 w-72 max-w-full" /> },
);

// Where supabase-js is loaded only once the learner asks for something.
async function supabase() {
  const { createClient } = await import("@/lib/supabase/client");

  return createClient();
}

const signInProblems: Record<SignInProblem, string> = {
  "invalid-email": "Проверьте адрес: на такой письмо отправить нельзя.",
  "too-many": "Слишком много запросов подряд. Подождите минуту и попробуйте ещё раз.",
  refused: "Сервер не принял запрос. Попробуйте позже.",
  unavailable:
    "Сервис входа сейчас недоступен. Попробуйте позже: прогресс пока сохраняется в этом браузере.",
};

const linkProblems: Record<LinkProblem, string> = {
  expired: "Эта ссылка для входа уже использована или устарела. Запросите новую.",
  failed: "Войти по ссылке не получилось. Запросите новую.",
};

type Request =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent"; email: string }
  | { state: "failed"; problem: SignInProblem };

function SignInForm({ linkFailed }: { linkFailed: boolean }) {
  const [email, setEmail] = useState("");
  const [request, setRequest] = useState<Request>({ state: "idle" });
  // What a magic link that did not work left behind. Read once: the address is cleaned at once,
  // so that a reload does not bring the message, or a used code, back.
  const [link] = useState<LinkProblem | null>(
    () => linkProblem(window.location.href) ?? (linkFailed ? "failed" : null),
  );

  useEffect(() => {
    if (link === null) return;
    window.history.replaceState(window.history.state, "", withoutLinkResult(window.location.href));
  }, [link]);

  async function sendLink() {
    setRequest({ state: "sending" });
    try {
      const client = await supabase();
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/tracks` },
      });
      if (error) throw error;
      setRequest({ state: "sent", email });
    } catch (error) {
      // The learner reads what to do; the library's own words are for whoever debugs it.
      console.warn("The sign-in link was not sent.", error);
      setRequest({ state: "failed", problem: signInProblem(error) });
    }
  }

  return (
    <form
      className="mt-3 flex flex-col gap-3"
      onSubmit={(event: SyntheticEvent) => {
        event.preventDefault();
        void sendLink();
      }}
    >
      <p className="text-sm text-muted-foreground">
        Войдите по ссылке из письма, и прогресс будет общим на всех ваших устройствах. Пароль не
        нужен.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Электронная почта</span>
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
            }}
            className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base"
          />
        </label>
        <Button type="submit" size="touch" disabled={request.state === "sending"}>
          {request.state === "sending" ? "Отправляю…" : "Получить ссылку"}
        </Button>
      </div>
      <p role="status" className="text-sm empty:hidden">
        {request.state === "idle" && link && (
          <span className="text-warning">{linkProblems[link]}</span>
        )}
        {request.state === "sent" && (
          <>Письмо отправлено на {request.email}. Откройте ссылку из него в этом же браузере.</>
        )}
        {request.state === "failed" && (
          <span className="text-destructive">
            Не получилось отправить письмо. {signInProblems[request.problem]}
          </span>
        )}
      </p>
    </form>
  );
}

function Account({ status }: { status: Extract<SyncStatus, { email: string }> }) {
  const syncNow = useSyncStore((state) => state.syncNow);
  const hasSynced = useSyncStore((state) => state.syncedRounds > 0);
  const [signOutFailed, setSignOutFailed] = useState(false);

  async function signOut() {
    setSignOutFailed(false);
    try {
      const client = await supabase();
      const { error } = await client.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.warn("Could not sign out.", error);
      setSignOutFailed(true);
    }
  }

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm">
          {status.state === "syncing" && (
            <span className="flex items-center gap-2">
              <RefreshCw aria-hidden="true" className="size-4 animate-spin" />
              Сохраняю прогресс…
            </span>
          )}
          {status.state === "synced" && <>Прогресс сохранён в аккаунте {status.email}.</>}
          {status.state === "error" && (
            <span className="text-warning">
              Не удалось связаться с сервером. Прогресс цел в этом браузере, а попытка повторится
              сама.
            </span>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {status.state === "error" && syncNow && (
            <Button type="button" variant="outline" size="touch" onClick={syncNow}>
              Повторить сейчас
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={() => {
              void signOut();
            }}
          >
            Выйти
          </Button>
        </div>
      </div>
      {signOutFailed && (
        <p role="alert" className="text-sm text-warning">
          Не получилось выйти: нет связи с сервером. Попробуйте ещё раз чуть позже.
        </p>
      )}
      {/* Nothing is known about the account before the first round has ended well. */}
      {hasSynced && <AccountStats email={status.email} />}
    </div>
  );
}

// Sign-in and the state of synchronisation. Renders nothing without a Supabase project.
export function SyncCard() {
  const status = useSyncStore((state) => state.status);
  const startOver = useSyncStore((state) => state.startOver);

  if (status.state === "off") return null;

  return (
    <section aria-labelledby="sync-title" className={cardVariants()}>
      <h2 id="sync-title" className="flex items-center gap-2 text-lg">
        {/* Only the states of a signed-in learner carry the account's email. */}
        {"email" in status ? (
          <Cloud aria-hidden="true" className="size-5" />
        ) : (
          <CloudOff aria-hidden="true" className="size-5" />
        )}
        Синхронизация прогресса
      </h2>
      {status.state === "loading" && (
        <p className="mt-3 text-sm text-muted-foreground">Проверяю, выполнен ли вход…</p>
      )}
      {status.state === "unavailable" && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-warning">
            Синхронизацию не удалось загрузить: похоже, нет связи. Прогресс сохраняется в этом
            браузере.
          </p>
          <Button type="button" variant="outline" size="touch" onClick={startOver}>
            Попробовать снова
          </Button>
        </div>
      )}
      {status.state === "signed-out" && <SignInForm linkFailed={status.linkFailed === true} />}
      {"email" in status && <Account status={status} />}
    </section>
  );
}
