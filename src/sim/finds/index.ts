import { borrowedFace } from "./borrowedFace"
import { answeringMirror } from "./answeringMirror"
import { bottledSunset } from "./bottledSunset"
import { cellarHatch } from "./cellarHatch"
import { clingingDough } from "./clingingDough"
import { cometOnALeash } from "./cometOnALeash"
import { darningNeedle } from "./darningNeedle"
import { dragonsLeftovers } from "./dragonsLeftovers"
import { duchessCushion } from "./duchessCushion"
import { eggshellCrown } from "./eggshellCrown"
import type { Find } from "./find"
import { flightyCarpet } from "./flightyCarpet"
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
import { oneSkittle } from "./oneSkittle"
import { pickledBees } from "./pickledBees"
import { pottersApology } from "./pottersApology"
import { prizePumpkin } from "./prizePumpkin"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { revolvingDoor } from "./revolvingDoor"
import { runawaySails } from "./runawaySails"
import { skyNail } from "./skyNail"
import { sockThunder } from "./sockThunder"
import { spareRoom } from "./spareRoom"
import { tableForOne } from "./tableForOne"
import { threeLeggedMetronome } from "./threeLeggedMetronome"
import { upturnedPocket } from "./upturnedPocket"
import { wrongMill } from "./wrongMill"
import { welcomeMat } from "./welcomeMat"
import { tuningFork } from "./tuningFork"

/** Every find that can turn up in a run. */
const finds = {
  borrowedFace,
  answeringMirror,
  bottledSunset,
  cellarHatch,
  clingingDough,
  cometOnALeash,
  darningNeedle,
  dragonsLeftovers,
  duchessCushion,
  eggshellCrown,
  flightyCarpet,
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
  oneSkittle,
  pickledBees,
  pottersApology,
  prizePumpkin,
  quarrelsomeKettle,
  revolvingDoor,
  runawaySails,
  skyNail,
  sockThunder,
  spareRoom,
  tableForOne,
  threeLeggedMetronome,
  upturnedPocket,
  wrongMill,
  welcomeMat,
  tuningFork,
} satisfies Record<string, Find>

export type FindName = keyof typeof finds

export const findNames = Object.keys(finds) as FindName[]

export const findOf = (name: FindName): Find => finds[name]
