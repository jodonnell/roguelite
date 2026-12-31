import type { FindName } from "@/src/sim/finds"
import { bottledSunset } from "./bottledSunset"
import { carouselTicket } from "./carouselTicket"
import { cometOnALeash } from "./cometOnALeash"
import { dragonsLeftovers } from "./dragonsLeftovers"
import { duchessCushion } from "./duchessCushion"
import { eggshellCrown } from "./eggshellCrown"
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
import type { FindLook } from "./look"

/** What each find looks like, under the same names as in the rules. */
export const findLooks: Readonly<Record<FindName, FindLook>> = {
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
}
