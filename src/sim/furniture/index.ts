import { bellows } from "./bellows"
import { boards } from "./boards"
import { chandelier } from "./chandelier"
import { cheese } from "./cheese"
import { drawer, stuckDrawer } from "./drawer"
import { honeyPlug } from "./honeyPlug"
import { inkNib } from "./inkNib"
import { jelly } from "./jelly"
import { knightHand } from "./knightHand"
import { moth } from "./moth"
import { mouseTrap } from "./mouseTrap"
import { nightLamp } from "./nightLamp"
import { pennyJam } from "./pennyJam"
import type { FurnitureKind } from "./piece"
import { popUp } from "./popUp"
import { readingPile } from "./readingPile"
import { sand } from "./sand"
import { stormJar } from "./stormJar"
import { trolley } from "./trolley"
import { twinBells } from "./twinBells"
import { visor } from "./visor"
import { waxLid } from "./waxLid"
import { whaleTail } from "./whaleTail"

/** Everything in rooms that can be played with. */
export const furniture = {
  bellows,
  boards,
  chandelier,
  cheese,
  drawer,
  honeyPlug,
  inkNib,
  jelly,
  knightHand,
  moth,
  mouseTrap,
  nightLamp,
  pennyJam,
  popUp,
  readingPile,
  sand,
  stormJar,
  stuckDrawer,
  trolley,
  twinBells,
  visor,
  waxLid,
  whaleTail,
} satisfies Record<string, FurnitureKind>

export type FurnitureName = keyof typeof furniture
