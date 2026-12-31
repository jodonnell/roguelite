import type { FindName } from "@/src/sim/finds"
import { bottledSunset } from "./bottledSunset"
import { cometOnALeash } from "./cometOnALeash"
import { darningNeedle } from "./darningNeedle"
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
import { oneSkittle } from "./oneSkittle"
import { pickledBees } from "./pickledBees"
import { pottersApology } from "./pottersApology"
import { prizePumpkin } from "./prizePumpkin"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { sockThunder } from "./sockThunder"
import { tableForOne } from "./tableForOne"
import { threeLeggedMetronome } from "./threeLeggedMetronome"
import { tuningFork } from "./tuningFork"
import type { FindLook } from "./look"

/** What each find looks like, under the same names as in the rules. */
export const findLooks: Readonly<Record<FindName, FindLook>> = {
  bottledSunset,
  cometOnALeash,
  darningNeedle,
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
  oneSkittle,
  pickledBees,
  pottersApology,
  prizePumpkin,
  quarrelsomeKettle,
  sockThunder,
  tableForOne,
  threeLeggedMetronome,
  tuningFork,
}
