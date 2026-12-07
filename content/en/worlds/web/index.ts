import type { World } from "@/content/world-schema";
import { layout } from "@/content/en/worlds/web/layout";
import { loops } from "@/content/en/worlds/web/loops";
import { skeleton } from "@/content/en/worlds/web/skeleton";
import { styles } from "@/content/en/worlds/web/styles";
import { variables } from "@/content/en/worlds/web/variables";

export const webWorld: World = {
  id: "web",
  slug: "web",
  title: "The Web Archipelago",
  description:
    "Five islands: markup, styles, layout, variables and loops. The mentor explains in a few words, and you build the bridge to the next island.",
  levels: [skeleton, styles, layout, variables, loops],
};
