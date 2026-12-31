import { aunt } from "./aunt"
import { bellows } from "./bellows"
import { boards } from "./boards"
import { bubble } from "./bubble"
import { bookLift } from "./bookLift"
import { bud } from "./bud"
import { chandelier } from "./chandelier"
import { cheese } from "./cheese"
import { diary } from "./diary"
import { doorstop } from "./doorstop"
import { drawer, stuckDrawer } from "./drawer"
import { jelly } from "./jelly"
import { letterGoose } from "./letterGoose"
import { lighthouse } from "./lighthouse"
import type { FurnitureKind } from "./piece"
import { readingPile } from "./readingPile"
import { rose } from "./rose"
import { sand } from "./sand"
import { spool } from "./spool"
import { suds } from "./suds"
import { towerClock } from "./towerClock"
import { turnpole } from "./turnpole"
import { twinBells } from "./twinBells"
import { whaleTail } from "./whaleTail"

/** Everything in rooms that can be played with. */
export const furniture = {
  aunt,
  bellows,
  boards,
  bookLift,
  bubble,
  bud,
  chandelier,
  cheese,
  diary,
  doorstop,
  drawer,
  jelly,
  letterGoose,
  lighthouse,
  readingPile,
  rose,
  sand,
  stuckDrawer,
  spool,
  suds,
  towerClock,
  turnpole,
  twinBells,
  whaleTail,
} satisfies Record<string, FurnitureKind>

export type FurnitureName = keyof typeof furniture
