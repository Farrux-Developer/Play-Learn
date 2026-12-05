"use client";

import { Cloud, CloudOff, RefreshCw } from "lucide-react";
import { type SyntheticEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { useSyncStore } from "@/store/sync-store";

// Where supabase-js is loaded only once the learner asks for something.
async function supabase() {
  const { createClient } = await import("@/lib/supabase/client");

  return createClient();
}

type Request =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent"; email: string }
  | { state: "failed"; message: string };

function SignInForm() {
  const [email, setEmail] = useState("");
  const [request, setRequest] = useState<Request>({ state: "idle" });

  async function sendLink() {
    setRequest({ state: "sending" });
    try {
      const client = await supabase();
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/tracks` },
      });
      setRequest(error ? { state: "failed", message: error.message } : { state: "sent", email });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setRequest({ state: "failed", message });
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
            className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
          />
        </label>
        <Button type="submit" className="min-h-11 px-4" disabled={request.state === "sending"}>
          {request.state === "sending" ? "Отправляю…" : "Получить ссылку"}
        </Button>
      </div>
      <p role="status" className="text-sm">
        {request.state === "sent" && (
          <>Письмо отправлено на {request.email}. Откройте ссылку из него в этом же браузере.</>
        )}
        {request.state === "failed" && (
          <span className="text-destructive">
            Не получилось отправить письмо: {request.message}
          </span>
        )}
      </p>
    </form>
  );
}

// Sign-in and the state of synchronisation. Renders nothing without a Supabase project.
export function SyncCard() {
  const status = useSyncStore((state) => state.status);

  if (status.state === "off") return null;

  return (
    <section
      aria-labelledby="sync-title"
      className="rounded-xl border bg-card p-4 text-card-foreground sm:p-6"
    >
      <h2 id="sync-title" className="flex items-center gap-2 text-lg">
        {status.state === "signed-out" ? (
          <CloudOff aria-hidden="true" className="size-5" />
        ) : (
          <Cloud aria-hidden="true" className="size-5" />
        )}
        Синхронизация прогресса
      </h2>
      {status.state === "loading" && (
        <p className="mt-3 text-sm text-muted-foreground">Проверяю, выполнен ли вход…</p>
      )}
      {status.state === "signed-out" && <SignInForm />}
      {(status.state === "syncing" || status.state === "synced" || status.state === "error") && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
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
                Не удалось синхронизировать: {status.message}. Прогресс цел в этом браузере, повторю
                попытку позже.
              </span>
            )}
          </p>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 px-4"
            onClick={() => {
              void supabase().then((client) => client.auth.signOut());
            }}
          >
            Выйти
          </Button>
        </div>
      )}
    </section>
  );
}
