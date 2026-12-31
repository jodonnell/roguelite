import { bottledSunset } from "./bottledSunset"
import { carouselTicket } from "./carouselTicket"
import { cometOnALeash } from "./cometOnALeash"
import { dragonsLeftovers } from "./dragonsLeftovers"
import { duchessCushion } from "./duchessCushion"
import { eggshellCrown } from "./eggshellCrown"
import type { Find } from "./find"
import { greedyWishbone } from "./greedyWishbone"
import { guestBook } from "./guestBook"
import { jamJarEcho } from "./jamJarEcho"
import { jestersApplause } from "./jestersApplause"
import { lastCandleEnd } from "./lastCandleEnd"
import { lateClock } from "./lateClock"
import { leftBehindShadow } from "./leftBehindShadow"
import { librariansShush } from "./librariansShush"
import { moonInABucket } from "./moonInABucket"
import { movingGhost } from "./movingGhost"
import { pickledBees } from "./pickledBees"
import { pottersApology } from "./pottersApology"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { sockThunder } from "./sockThunder"
import { tableForOne } from "./tableForOne"
import { toastingFork } from "./toastingFork"
import { threeLeggedMetronome } from "./threeLeggedMetronome"
import { weathervaneShoe } from "./weathervaneShoe"

/** Every find that can turn up in a run. */
const finds = {
  bottledSunset,
  carouselTicket,
  cometOnALeash,
  dragonsLeftovers,
  duchessCushion,
  eggshellCrown,
  greedyWishbone,
  guestBook,
  jamJarEcho,
  jestersApplause,
  lastCandleEnd,
  lateClock,
  leftBehindShadow,
  librariansShush,
  moonInABucket,
  movingGhost,
  pickledBees,
  pottersApology,
  quarrelsomeKettle,
  sockThunder,
  tableForOne,
  toastingFork,
  threeLeggedMetronome,
  weathervaneShoe,
} satisfies Record<string, Find>

export type FindName = keyof typeof finds

export const findNames = Object.keys(finds) as FindName[]

export const findOf = (name: FindName): Find => finds[name]
