import type { World } from "@/content/world-schema";
import { layout } from "@/content/ru/worlds/web/layout";
import { loops } from "@/content/ru/worlds/web/loops";
import { skeleton } from "@/content/ru/worlds/web/skeleton";
import { styles } from "@/content/ru/worlds/web/styles";
import { variables } from "@/content/ru/worlds/web/variables";

export const webWorld: World = {
  id: "web",
  slug: "web",
  title: "Архипелаг Веба",
  description:
    "Пять островов: разметка, стили, раскладка, переменные и циклы. Наставник коротко объясняет, а вы строите мост к следующему острову.",
  levels: [skeleton, styles, layout, variables, loops],
};
