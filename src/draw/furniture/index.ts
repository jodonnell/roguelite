import type { FurnitureName } from "@/src/sim/furniture"
import { bellows } from "./bellows"
import { boards } from "./boards"
import { chandelier } from "./chandelier"
import { cheese } from "./cheese"
import { drawer, stuckDrawer } from "./drawer"
import type { FurnitureLook } from "./figure"
import { jelly } from "./jelly"
import { readingPile } from "./readingPile"
import { sand } from "./sand"
import { twinBells } from "./twinBells"
import { whaleTail } from "./whaleTail"

/** How each piece of furniture looks. */
export const furnitureLooks: Readonly<Record<FurnitureName, FurnitureLook>> = {
  bellows,
  boards,
  chandelier,
  cheese,
  drawer,
  jelly,
  readingPile,
  sand,
  stuckDrawer,
  twinBells,
  whaleTail,
}
