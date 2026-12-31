import type { FurnitureName } from "@/src/sim/furniture"
import { bellows } from "./bellows"
import { bubble } from "./bubble"
import { chandelier } from "./chandelier"
import { doorstop } from "./doorstop"
import { drawer, stuckDrawer } from "./drawer"
import type { FurnitureLook } from "./figure"
import { jelly } from "./jelly"
import { letterGoose } from "./letterGoose"
import { readingPile } from "./readingPile"
import { sand } from "./sand"
import { suds } from "./suds"
import { turnpole } from "./turnpole"
import { twinBells } from "./twinBells"
import { whaleTail } from "./whaleTail"

/** How each piece of furniture looks. */
export const furnitureLooks: Readonly<Record<FurnitureName, FurnitureLook>> = {
  bellows,
  bubble,
  chandelier,
  doorstop,
  drawer,
  jelly,
  letterGoose,
  readingPile,
  sand,
  stuckDrawer,
  suds,
  turnpole,
  twinBells,
  whaleTail,
}
