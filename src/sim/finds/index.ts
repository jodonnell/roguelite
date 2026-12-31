import { borrowedFace } from "./borrowedFace"
import { bottledSunset } from "./bottledSunset"
import { carouselTicket } from "./carouselTicket"
import { cellarHatch } from "./cellarHatch"
import { clingingDough } from "./clingingDough"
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

/** Every find that can turn up in a run. */
const finds = {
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
} satisfies Record<string, Find>

export type FindName = keyof typeof finds

export const findNames = Object.keys(finds) as FindName[]

export const findOf = (name: FindName): Find => finds[name]
