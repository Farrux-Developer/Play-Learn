"use client";

import { PauseIcon } from "lucide-react";
import {
  type Locale,
  type Messages,
  NextIntlClientProvider,
  useLocale,
  useTranslations,
} from "next-intl";
import dynamic from "next/dynamic";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { GameDialog } from "@/components/game/game-dialog";
import {
  LookArea,
  TouchControls,
  useGameKeys,
  useTouchPlay,
} from "@/components/play/play-controls";
import { SettingsButton, SettingsPanel } from "@/components/play/settings-panel";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { Button } from "@/components/ui/button";
import { usePlaySettingsReady } from "@/hooks/use-play-settings";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { GameModule, PlayLevel } from "@/lib/play/module";
import { loadGame, type PlayGameId } from "@/lib/play/registry";
import { fill } from "@/lib/sandbox/messages";
import { supportsWebGL2 } from "@/lib/webgl";
import { usePlayProgress } from "@/store/play-progress-store";
import { usePlaySession } from "@/store/play-session-store";

const importCanvas = () => import("@/components/three/play/game-canvas");
const GameCanvas = dynamic(importCanvas, { ssr: false });

type Problem = "failed" | "noWebgl" | "lost";

const subscribeToNothing = () => () => undefined;

// The bar that fills while the scripts, the physics and the first frames arrive.
function LoadingScreen() {
  const t = useTranslations("Play.shell");
  const progress = usePlaySession((state) => state.progress);

  return (
    <div className="absolute inset-0 grid place-items-center bg-background p-6">
      <div className="flex w-full max-w-xs flex-col gap-3 text-center">
        <p className="font-heading text-lg">{t("loading")}</p>
        <div
          role="progressbar"
          aria-label={t("loadingLabel")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="h-2.5 overflow-hidden rounded-sm bg-muted"
        >
          <div
            className="h-full origin-left bg-wood motion-safe:transition-transform motion-safe:duration-300"
            style={{ transform: `scaleX(${String(progress)})` }}
          />
        </div>
      </div>
    </div>
  );
}

// The step of the tutorial the learner is on: one line, while the world goes on round it.
function TutorialHint({ level, isTouch }: { level: PlayLevel; isTouch: boolean }) {
  const t = useTranslations("Play.shell");
  const locale = useLocale();
  const { settings } = usePlaySettingsReady();
  const step = usePlaySession((state) => level.tutorial.at(state.hints));
  const done = usePlaySession((state) => state.hints);
  const words = step && done < level.tutorial.length ? level.words(locale).tutorial[step.id] : null;
  const text = words
    ? fill(isTouch ? words.touch : words.keys, {
        move: t(`keys.${settings.layout}.move`),
        look: t(`keys.${settings.layout}.look`),
      })
    : "";

  return (
    <div role="status" className="flex justify-center">
      {text && (
        <p
          key={step?.id}
          data-testid="tutorial"
          className="appear max-w-md rounded-tile border bg-background px-4 py-2.5 text-center text-sm leading-6 font-medium shadow-lifted"
        >
          <span className="sr-only">{t("hint")}: </span>
          {text}
        </p>
      )}
    </div>
  );
}

type MenuProps = {
  onRestart: () => void;
  onExit: () => void;
};

function PauseMenu({ onRestart, onExit, onSettings }: MenuProps & { onSettings: () => void }) {
  const t = useTranslations("Play.shell");
  const id = useId();
  const resume = usePlaySession((state) => state.resume);

  return (
    <GameDialog labelledBy={id} onCancel={resume}>
      <h2 id={id} className="text-heading">
        {t("paused")}
      </h2>
      <p className="text-muted-foreground">{t("pausedText")}</p>
      <div className="grid gap-3">
        <Button type="button" size="touch" autoFocus onClick={resume}>
          {t("resume")}
        </Button>
        <Button type="button" variant="outline" size="touch" onClick={onRestart}>
          {t("restart")}
        </Button>
        <Button type="button" variant="outline" size="touch" onClick={onSettings}>
          {t("settings")}
        </Button>
        <Button type="button" variant="outline" size="touch" onClick={onExit}>
          {t("exit")}
        </Button>
      </div>
    </GameDialog>
  );
}

function FinishScreen({
  module,
  level,
  onRestart,
  onExit,
}: MenuProps & { module: GameModule; level: PlayLevel }) {
  const t = useTranslations("Play.shell");
  const locale = useLocale();
  const id = useId();
  const begin = usePlaySession((state) => state.begin);
  const next = module.levels.indexOf(level) + 1;
  const hasNext = next < module.levels.length;

  return (
    <GameDialog labelledBy={id} onCancel={onExit}>
      <div className="tile-lay flex flex-col gap-2 rounded-tile border border-success/50 bg-success/10 p-4">
        <h2 id={id} className="text-heading">
          {hasNext ? t("done") : t("allDone")}
        </h2>
        <p>{level.words(locale).success}</p>
      </div>
      <div className="grid gap-3">
        {hasNext && (
          <Button
            type="button"
            size="touch"
            autoFocus
            onClick={() => {
              begin(next);
            }}
          >
            {t("next")}
          </Button>
        )}
        <Button type="button" variant="outline" size="touch" onClick={onRestart}>
          {t("again")}
        </Button>
        <Button
          type="button"
          variant={hasNext ? "outline" : "default"}
          size="touch"
          onClick={onExit}
        >
          {t("exit")}
        </Button>
      </div>
    </GameDialog>
  );
}

function ProblemScreen({ problem, onRestart, onExit }: MenuProps & { problem: Problem }) {
  const t = useTranslations("Play.shell");

  return (
    <div
      role="alert"
      className="absolute inset-0 grid place-items-center bg-background p-6 text-center"
    >
      <div className="flex max-w-md flex-col items-center gap-5">
        <p className="text-lg leading-7">{t(problem)}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {problem !== "noWebgl" && (
            <Button type="button" size="touch" onClick={onRestart}>
              {t("retry")}
            </Button>
          )}
          <Button type="button" variant="outline" size="touch" onClick={onExit}>
            {t("exit")}
          </Button>
        </div>
      </div>
    </div>
  );
}

type StageProps = {
  module: GameModule;
  onLanguage: (locale: Locale) => void;
  onLost: () => void;
} & MenuProps;

// A running level: the canvas, the HUD over it, and what opens over both.
function Stage({ module, onLanguage, onLost, onRestart, onExit }: StageProps) {
  const t = useTranslations("Play.shell");
  const locale = useLocale();
  const phase = usePlaySession((state) => state.phase);
  const levelIndex = usePlaySession((state) => state.level);
  const run = usePlaySession((state) => state.run);
  const pause = usePlaySession((state) => state.pause);
  const { settings, isStill } = usePlaySettingsReady();
  const [hasSettings, setSettings] = useState(false);
  const isTouch = useTouchPlay();
  const rootRef = useRef<HTMLDivElement>(null);
  const isRunning = phase === "playing";
  const { Hud } = module;
  const level = module.levels[levelIndex];
  useGameKeys(settings.layout, isRunning);

  // The keyboard belongs to the world while it runs, not to the button that was pressed last.
  useEffect(() => {
    if (isRunning) rootRef.current?.focus({ preventScroll: true });
  }, [isRunning, run]);

  const words = level.words(locale);

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="application"
      aria-label={t("stage", { title: module.title(locale) })}
      data-testid="play-stage"
      data-phase={phase}
      data-level={level.id}
      className="absolute inset-0 outline-none"
    >
      <GameCanvas
        key={run}
        module={module}
        level={level}
        settings={settings}
        isStill={isStill}
        onLost={onLost}
      />
      <LookArea mouse={settings.mouseSensitivity} touch={settings.touchSensitivity} />
      {phase === "loading" && <LoadingScreen />}
      {phase !== "loading" && (
        <div className="pointer-events-none absolute inset-0" style={{ zoom: settings.uiScale }}>
          {isTouch && isRunning && (
            <div className="[&>*]:pointer-events-auto">
              <TouchControls />
            </div>
          )}
          <div
            role="group"
            aria-label={t("hud")}
            className="absolute inset-x-0 top-0 flex flex-col gap-2 pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="pointer-events-auto max-w-sm rounded-tile border bg-background px-4 py-2 shadow-glass">
                <p className="font-heading">{words.title}</p>
                <p className="text-sm text-muted-foreground max-sm:sr-only">{words.goal}</p>
              </div>
              <div className="pointer-events-auto flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-touch"
                  aria-label={t("pause")}
                  title={t("pause")}
                  onClick={pause}
                >
                  <PauseIcon aria-hidden="true" className="size-5" />
                </Button>
                <SettingsButton
                  onClick={() => {
                    pause();
                    setSettings(true);
                  }}
                />
              </div>
            </div>
            <Hud level={level} />
            {isRunning && <TutorialHint level={level} isTouch={isTouch} />}
          </div>
        </div>
      )}
      {phase === "paused" && !hasSettings && (
        <PauseMenu
          onRestart={onRestart}
          onExit={onExit}
          onSettings={() => {
            setSettings(true);
          }}
        />
      )}
      {phase === "paused" && hasSettings && (
        <SettingsPanel
          physics={module.isTunable ? "tunable" : "fixed"}
          onLanguage={onLanguage}
          onClose={() => {
            setSettings(false);
            usePlaySession.getState().resume();
          }}
          actions={
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="touch"
                onClick={() => {
                  setSettings(false);
                }}
              >
                {t("pause")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="touch"
                onClick={() => {
                  setSettings(false);
                  onRestart();
                }}
              >
                {t("restart")}
              </Button>
              <Button type="button" variant="outline" size="touch" onClick={onExit}>
                {t("exit")}
              </Button>
            </div>
          }
        />
      )}
      {phase === "finished" && (
        <FinishScreen module={module} level={level} onRestart={onRestart} onExit={onExit} />
      )}
    </div>
  );
}

// Both halves of a game, fetched together; the browser keeps them, so asking twice costs nothing.
const fetchGame = (game: PlayGameId) => Promise.all([loadGame(game), importCanvas()]);

type PlayLevelTitle = { id: string; title: Record<Locale, string> };

type LauncherProps = {
  game: PlayGameId;
  levels: readonly PlayLevelTitle[];
  onLanguage: (locale: Locale) => void;
  onExit: () => void;
  onClosed: () => void;
};

// The buttons that start the levels, and the <dialog> over the whole screen that the game runs in.
function Launcher({ game, levels, onLanguage, onExit, onClosed }: LauncherProps) {
  const t = useTranslations("Play.shell");
  const locale = useLocale();
  const [module, setModule] = useState<GameModule>();
  const [problem, setProblem] = useState<Problem>();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = usePlaySession((state) => state.phase !== "intro");
  const { isReady } = usePlaySettingsReady();
  const isInBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  // A visit begins before the first level, whatever the last one left in the store.
  useEffect(() => {
    const { leave } = usePlaySession.getState();
    leave();
    // Read before a level can be finished: a win is added to what was saved, never put over it.
    if (!usePlayProgress.persist.hasHydrated()) void usePlayProgress.persist.rehydrate();

    return leave;
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    dialog.showModal();
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = "hidden";

    return () => {
      style.overflow = before;
      dialog.close();
    };
  }, [isOpen]);

  const load = () => {
    fetchGame(game).then(
      ([loaded]) => {
        setModule(loaded);
        usePlaySession.getState().loaded(0.4);
      },
      () => {
        setProblem("failed");
      },
    );
  };
  // Reaching for a button starts the download, so that the press finds it under way. A download
  // that fails is told about when the button is pressed.
  const reach = () => {
    fetchGame(game).catch(() => undefined);
  };
  const start = (level: number) => {
    const canDraw = supportsWebGL2();
    setProblem(canDraw ? undefined : "noWebgl");
    usePlaySession.getState().begin(level);
    if (canDraw) load();
  };
  const restart = () => {
    if (problem === "failed") load();
    setProblem(undefined);
    usePlaySession.getState().restart();
  };
  const onLost = useCallback(() => {
    if (usePlaySession.getState().phase !== "intro") setProblem("lost");
  }, []);

  let screen: ReactNode = <LoadingScreen />;
  if (problem) {
    screen = <ProblemScreen problem={problem} onRestart={restart} onExit={onExit} />;
  } else if (module) {
    screen = (
      <SceneErrorBoundary
        onError={() => {
          setProblem("failed");
        }}
      >
        <Stage
          module={module}
          onLanguage={onLanguage}
          onLost={onLost}
          onRestart={restart}
          onExit={onExit}
        />
      </SceneErrorBoundary>
    );
  }

  return (
    <>
      <div className="flex flex-wrap gap-3">
        {levels.map(({ id, title }, index) => (
          <Button
            key={id}
            type="button"
            size="touch"
            variant={index === 0 ? "default" : "outline"}
            disabled={!isInBrowser || !isReady}
            onPointerEnter={reach}
            onFocus={reach}
            onClick={() => {
              start(index);
            }}
          >
            {t("startLevel", { level: title[locale] })}
          </Button>
        ))}
      </div>
      {isOpen && (
        <dialog
          ref={dialogRef}
          lang={locale}
          aria-label={t("hud")}
          onCancel={(event) => {
            // React lets a menu's own "cancel" through to here.
            if (event.target !== event.currentTarget) return;
            event.preventDefault();
            usePlaySession.getState().pause();
          }}
          onClose={(event) => {
            // The browser closed it by itself: a second "back" on a phone.
            if (event.target !== event.currentTarget) return;
            if (usePlaySession.getState().phase === "intro") return;
            usePlaySession.getState().leave();
            onClosed();
          }}
          className="m-0 size-full max-h-none max-w-none overflow-hidden overscroll-none bg-background text-foreground"
        >
          {screen}
        </dialog>
      )}
    </>
  );
}

type GameShellProps = {
  game: PlayGameId;
  levels: readonly PlayLevelTitle[];
  // The engine's words in every language, so that the language changes in a running game.
  messages: Record<Locale, Partial<Messages>>;
};

// The host of every 3D game: from the button that starts it to the way back to the hall. Three.js,
// the physics and the game itself are fetched when a button is reached for, never before. A
// language chosen in the game is the game's alone until it closes; then the page follows it.
export function GameShell({ game, levels, messages }: GameShellProps) {
  const pageLocale = useLocale();
  const [locale, setLocale] = useState<Locale>(pageLocale);
  const router = useRouter();
  const pathname = usePathname();

  return (
    <NextIntlClientProvider locale={locale} messages={messages[locale]}>
      <Launcher
        game={game}
        levels={levels}
        onLanguage={setLocale}
        onExit={() => {
          usePlaySession.getState().leave();
          router.push("/play", { locale });
        }}
        onClosed={() => {
          if (locale !== pageLocale) router.replace(pathname, { locale });
        }}
      />
    </NextIntlClientProvider>
  );
}
