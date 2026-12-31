import type { FurnitureName } from "@/src/sim/furniture"
import { aunt } from "./aunt"
import { bellows } from "./bellows"
import { boards } from "./boards"
import { bubble } from "./bubble"
import { bud } from "./bud"
import { chandelier } from "./chandelier"
import { cheese } from "./cheese"
import { diary } from "./diary"
import { doorstop } from "./doorstop"
import { drawer } from "./drawer"
import { jelly } from "./jelly"
import { letterGoose } from "./letterGoose"
import { lighthouse } from "./lighthouse"
import { readingPile } from "./readingPile"
import { rose } from "./rose"
import { sand } from "./sand"
import { spool } from "./spool"
import { suds } from "./suds"
import { towerClock } from "./towerClock"
import { turnpole } from "./turnpole"
import { twinBells } from "./twinBells"
import type { FurnitureVoice } from "./voice"
import { whaleTail } from "./whaleTail"

/** The furniture with a voice of its own. The rest has a plain knock. */
export const furnitureVoices: Partial<Record<FurnitureName, FurnitureVoice>> = {
  aunt,
  bellows,
  boards,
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
  stuckDrawer: drawer,
  spool,
  suds,
  towerClock,
  turnpole,
  twinBells,
  whaleTail,
}
