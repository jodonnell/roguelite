import { bellows } from "./bellows"
import { bubble } from "./bubble"
import { chandelier } from "./chandelier"
import { doorstop } from "./doorstop"
import { drawer, stuckDrawer } from "./drawer"
import { jelly } from "./jelly"
import { letterGoose } from "./letterGoose"
import type { FurnitureKind } from "./piece"
import { readingPile } from "./readingPile"
import { sand } from "./sand"
import { suds } from "./suds"
import { turnpole } from "./turnpole"
import { twinBells } from "./twinBells"
import { whaleTail } from "./whaleTail"

/** Everything in rooms that can be played with. */
export const furniture = {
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
} satisfies Record<string, FurnitureKind>

export type FurnitureName = keyof typeof furniture
