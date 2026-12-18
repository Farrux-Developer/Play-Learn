"use client";
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { BookOpen, Gamepad2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Studio } from "./studio";

const subscribe = () => () => {
  /* Read once at hydration. */
};
const onServer = () => false;
function inMission(id: string) {
  if (new URLSearchParams(location.search).has("stage")) return true;
  try {
    return sessionStorage.getItem(id) === "missions";
  } catch {
    return false;
  }
}

// Only the Web and AI islands opt in. Render the playable panel on the server,
// then load the larger editor only for a mission link or an explicit tab switch.
export function Island({ forest, children }: { forest: boolean; children: ReactNode }) {
  const t = useTranslations("GameKit");
  const key = "play-learn:mode:" + (forest ? "forest" : "city");
  const resume = useSyncExternalStore(subscribe, () => inMission(key), onServer);
  const [mode, setMode] = useState<boolean>();
  const lessons = mode ?? resume;
  useEffect(() => {
    if (!lessons && inMission(key) && mode === undefined) return;
    try {
      sessionStorage.setItem(key, lessons ? "missions" : "studio");
    } catch {
      /* Session storage is optional. */
    }
  }, [key, lessons, mode]);
  const [previous, setPrevious] = useState("");
  function switchTo(next: boolean) {
    if (next === lessons) return;
    if (!next) setPrevious(location.search);
    window.history.replaceState(null, "", location.pathname + (next ? previous : ""));
    setMode(next);
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          size="touch"
          variant={lessons ? "outline" : "default"}
          aria-pressed={!lessons}
          onClick={() => {
            switchTo(false);
          }}
        >
          <Gamepad2 aria-hidden />
          {t(forest ? "forestLab" : "cityLab")}
        </Button>
        <Button
          size="touch"
          variant={lessons ? "default" : "outline"}
          aria-pressed={lessons}
          onClick={() => {
            switchTo(true);
          }}
        >
          <BookOpen aria-hidden />
          {t("lessonsTab")}
        </Button>
      </div>
      {lessons ? (
        children
      ) : (
        <Studio
          forest={forest}
          study={() => {
            switchTo(true);
          }}
        />
      )}
    </div>
  );
}
