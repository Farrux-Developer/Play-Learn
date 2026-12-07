import type { World } from "@/content/world-schema";
import { layout } from "@/content/uz/worlds/web/layout";
import { loops } from "@/content/uz/worlds/web/loops";
import { skeleton } from "@/content/uz/worlds/web/skeleton";
import { styles } from "@/content/uz/worlds/web/styles";
import { variables } from "@/content/uz/worlds/web/variables";

export const webWorld: World = {
  id: "web",
  slug: "web",
  title: "Veb arxipelagi",
  description:
    "Beshta orol: belgilash, uslublar, joylashuv, oʻzgaruvchilar va sikllar. Ustoz qisqa tushuntiradi, siz esa keyingi orolga koʻprik qurasiz.",
  levels: [skeleton, styles, layout, variables, loops],
};
