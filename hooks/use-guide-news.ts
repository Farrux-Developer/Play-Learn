import { useEffect } from "react";
import { useGuideStore } from "@/store/guide-store";

// Tells the guide about a mission: its hints while it is on the page, and every verdict on it.
export function useGuideNews(hints: readonly string[], verdict: string, isBoss: boolean) {
  useEffect(() => {
    useGuideStore.getState().setHints(hints);

    return () => {
      useGuideStore.getState().setHints([]);
    };
  }, [hints]);

  useEffect(() => {
    if (verdict === "won") useGuideStore.getState().tell(isBoss ? "boss" : "won");
    if (verdict === "wrong" || verdict === "stopped") useGuideStore.getState().tell("wrong");
  }, [verdict, isBoss]);
}
