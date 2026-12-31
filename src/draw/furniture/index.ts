import type { FurnitureName } from "@/src/sim/furniture"
import { bellows } from "./bellows"
import { chandelier } from "./chandelier"
import { doorstop } from "./doorstop"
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
  chandelier,
  doorstop,
  drawer,
  jelly,
  readingPile,
  sand,
  stuckDrawer,
  twinBells,
  whaleTail,
}
