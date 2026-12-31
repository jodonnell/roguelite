import type { FindName } from "@/src/sim/finds"
import { borrowedFace } from "./borrowedFace"
import { bottledSunset } from "./bottledSunset"
import { carouselTicket } from "./carouselTicket"
import { cellarHatch } from "./cellarHatch"
import { clingingDough } from "./clingingDough"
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
import { otherEnd } from "./otherEnd"
import { pickledBees } from "./pickledBees"
import { pottersApology } from "./pottersApology"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { revolvingDoor } from "./revolvingDoor"
import { runawaySails } from "./runawaySails"
import { sockThunder } from "./sockThunder"
import { spareRoom } from "./spareRoom"
import { tableForOne } from "./tableForOne"
import { toastingFork } from "./toastingFork"
import { threeLeggedMetronome } from "./threeLeggedMetronome"
import { upturnedPocket } from "./upturnedPocket"
import { weathervaneShoe } from "./weathervaneShoe"
import { wrongMill } from "./wrongMill"
import type { FindLook } from "./look"

/** What each find looks like, under the same names as in the rules. */
export const findLooks: Readonly<Record<FindName, FindLook>> = {
  borrowedFace,
  bottledSunset,
  carouselTicket,
  cellarHatch,
  clingingDough,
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
  otherEnd,
  pickledBees,
  pottersApology,
  quarrelsomeKettle,
  revolvingDoor,
  runawaySails,
  sockThunder,
  spareRoom,
  tableForOne,
  toastingFork,
  threeLeggedMetronome,
  upturnedPocket,
  weathervaneShoe,
  wrongMill,
}
