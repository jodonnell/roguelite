import { bottledSunset } from "./bottledSunset"
import { cometOnALeash } from "./cometOnALeash"
import { darningNeedle } from "./darningNeedle"
import { dinnerGong } from "./dinnerGong"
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
import { oneSkittle } from "./oneSkittle"
import { pickledBees } from "./pickledBees"
import { pottersApology } from "./pottersApology"
import { prizePumpkin } from "./prizePumpkin"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { sockThunder } from "./sockThunder"
import { tableForOne } from "./tableForOne"
import { threeLeggedMetronome } from "./threeLeggedMetronome"

/** Every find that can turn up in a run. */
const finds = {
  bottledSunset,
  cometOnALeash,
  darningNeedle,
  dinnerGong,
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
} satisfies Record<string, Find>

export type FindName = keyof typeof finds

export const findNames = Object.keys(finds) as FindName[]

export const findOf = (name: FindName): Find => finds[name]
