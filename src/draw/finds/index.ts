import type { FindName } from "@/src/sim/finds"
import { bosunsWhistle } from "./bosunsWhistle"
import { bottledSunset } from "./bottledSunset"
import { cometOnALeash } from "./cometOnALeash"
import { dragonsLeftovers } from "./dragonsLeftovers"
import { duchessCushion } from "./duchessCushion"
import { eggshellCrown } from "./eggshellCrown"
import { greedyWishbone } from "./greedyWishbone"
import { guestBook } from "./guestBook"
import { homesickString } from "./homesickString"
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
import { threeLeggedMetronome } from "./threeLeggedMetronome"
import { wormWithAmbitions } from "./wormWithAmbitions"
import type { FindLook } from "./look"

/** What each find looks like, under the same names as in the rules. */
export const findLooks: Readonly<Record<FindName, FindLook>> = {
  bosunsWhistle,
  bottledSunset,
  cometOnALeash,
  dragonsLeftovers,
  duchessCushion,
  eggshellCrown,
  greedyWishbone,
  guestBook,
  homesickString,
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
  threeLeggedMetronome,
  wormWithAmbitions,
}
