import type { FurnitureName } from "@/src/sim/furniture"
import { bellows } from "./bellows"
import { chandelier } from "./chandelier"
import { drawer, stuckDrawer } from "./drawer"
import type { FurnitureLook } from "./figure"
import { jelly } from "./jelly"
import { knightHand } from "./knightHand"
import { moth } from "./moth"
import { nightLamp } from "./nightLamp"
import { pennyJam } from "./pennyJam"
import { popUp } from "./popUp"
import { readingPile } from "./readingPile"
import { sand } from "./sand"
import { twinBells } from "./twinBells"
import { visor } from "./visor"
import { whaleTail } from "./whaleTail"

/** How each piece of furniture looks. */
export const furnitureLooks: Readonly<Record<FurnitureName, FurnitureLook>> = {
  bellows,
  chandelier,
  drawer,
  jelly,
  knightHand,
  moth,
  nightLamp,
  pennyJam,
  popUp,
  readingPile,
  sand,
  stuckDrawer,
  twinBells,
  visor,
  whaleTail,
}
