import type { FurnitureName } from "@/src/sim/furniture"
import { bellows } from "./bellows"
import { bubble } from "./bubble"
import { bud } from "./bud"
import { chandelier } from "./chandelier"
import { diary } from "./diary"
import { doorstop } from "./doorstop"
import { drawer, stuckDrawer } from "./drawer"
import type { FurnitureLook } from "./figure"
import { jelly } from "./jelly"
import { letterGoose } from "./letterGoose"
import { readingPile } from "./readingPile"
import { rose } from "./rose"
import { sand } from "./sand"
import { suds } from "./suds"
import { turnpole } from "./turnpole"
import { twinBells } from "./twinBells"
import { whaleTail } from "./whaleTail"

/** How each piece of furniture looks. */
export const furnitureLooks: Readonly<Record<FurnitureName, FurnitureLook>> = {
  bellows,
  bubble,
  bud,
  chandelier,
  diary,
  doorstop,
  drawer,
  jelly,
  letterGoose,
  readingPile,
  rose,
  sand,
  stuckDrawer,
  suds,
  turnpole,
  twinBells,
  whaleTail,
}
