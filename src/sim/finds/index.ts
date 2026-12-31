import { bottledSunset } from "./bottledSunset"
import { cheatingRacket } from "./cheatingRacket"
import { cometOnALeash } from "./cometOnALeash"
import { dragonsLeftovers } from "./dragonsLeftovers"
import { duchessCushion } from "./duchessCushion"
import { eggshellCrown } from "./eggshellCrown"
import type { Find } from "./find"
import { gandersCough } from "./gandersCough"
import { greedyWishbone } from "./greedyWishbone"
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
import { purseWithTeeth } from "./purseWithTeeth"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { sockThunder } from "./sockThunder"
import { spareTomorrow } from "./spareTomorrow"
import { tableForOne } from "./tableForOne"
import { threeLeggedMetronome } from "./threeLeggedMetronome"

/** Every find that can turn up in a run. */
const finds = {
  bottledSunset,
  cheatingRacket,
  cometOnALeash,
  dragonsLeftovers,
  duchessCushion,
  eggshellCrown,
  gandersCough,
  greedyWishbone,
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
  purseWithTeeth,
  quarrelsomeKettle,
  sockThunder,
  spareTomorrow,
  tableForOne,
  threeLeggedMetronome,
} satisfies Record<string, Find>

export type FindName = keyof typeof finds

export const findNames = Object.keys(finds) as FindName[]

export const findOf = (name: FindName): Find => finds[name]
