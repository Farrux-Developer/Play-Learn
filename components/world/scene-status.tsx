"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { SceneNote } from "@/lib/world/scene-notes";
import { sceneNotes } from "@/lib/world/scene-notes";
import type { SceneState } from "@/lib/world/scene-state";
import { useWorldStore } from "@/store/world-store";

// Says in words what the scene just did, for a screen reader: the scene is the feedback, so it
// has to be heard as well as seen. Visually hidden.
export function SceneStatus() {
  const t = useTranslations("World.notes");
  const scene = useWorldStore((state) => state.scene);
  const levelId = useWorldStore((state) => state.levelId);
  const step = useWorldStore((state) => state.step);
  const previous = useRef<{ levelId: string | null; step: number; scene: SceneState }>({
    levelId,
    step,
    scene,
  });
  const [notes, setNotes] = useState<SceneNote[]>([]);

  useEffect(() => {
    const before = previous.current;
    previous.current = { levelId, step, scene };
    // A new level, or a fresh scene for the next step, is not news; what was said about the
    // last one is no longer true.
    if (before.levelId !== levelId || before.step !== step) {
      setNotes([]);
      return;
    }
    const changes = sceneNotes(before.scene, scene);
    if (changes.length > 0) setNotes(changes);
  }, [levelId, step, scene]);

  const say = (note: SceneNote): string[] => {
    switch (note.kind) {
      case "bridge":
        return [
          t("bridge", { solid: note.solid, total: note.total }),
          ...(note.cracked > 0 ? [t("cracked", { count: note.cracked })] : []),
        ];
      case "platform":
        return [t("platform", { width: note.width, depth: note.depth })];
      case "stones":
        return [t("stones", { count: note.count, reach: note.reach })];
      case "sign":
        return [t("sign", { text: note.text })];
      default:
        return [t(note.kind)];
    }
  };

  return (
    <p role="status" className="sr-only">
      {notes.flatMap(say).join(" ")}
    </p>
  );
}
