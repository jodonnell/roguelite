import { bellows } from "./bellows"
import { boards } from "./boards"
import { chandelier } from "./chandelier"
import { cheese } from "./cheese"
import { drawer, stuckDrawer } from "./drawer"
import { jelly } from "./jelly"
import type { FurnitureKind } from "./piece"
import { readingPile } from "./readingPile"
import { sand } from "./sand"
import { twinBells } from "./twinBells"
import { whaleTail } from "./whaleTail"

/** Everything in rooms that can be played with. */
export const furniture = {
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
} satisfies Record<string, FurnitureKind>

export type FurnitureName = keyof typeof furniture
