import type { FindName } from "@/src/sim/finds"
import { bottledSunset } from "./bottledSunset"
import { cometOnALeash } from "./cometOnALeash"
import { dragonsLeftovers } from "./dragonsLeftovers"
import { duchessCushion } from "./duchessCushion"
import { eggshellCrown } from "./eggshellCrown"
import { gandersCough } from "./gandersCough"
import { greedyWishbone } from "./greedyWishbone"
import { jamJarEcho } from "./jamJarEcho"
import { jestersApplause } from "./jestersApplause"
import { lastCandleEnd } from "./lastCandleEnd"
import { lateClock } from "./lateClock"
import { leftBehindShadow } from "./leftBehindShadow"
import { pickledBees } from "./pickledBees"
import { pottersApology } from "./pottersApology"
import { purseWithTeeth } from "./purseWithTeeth"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { sockThunder } from "./sockThunder"
import { spareTomorrow } from "./spareTomorrow"
import { tableForOne } from "./tableForOne"
import { threeLeggedMetronome } from "./threeLeggedMetronome"
import type { FindVoice } from "./voice"

/** The finds with a voice of their own. The others have a plain chime. */
export const findVoices: Partial<Record<FindName, FindVoice>> = {
  bottledSunset,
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
  pickledBees,
  pottersApology,
  purseWithTeeth,
  quarrelsomeKettle,
  sockThunder,
  spareTomorrow,
  tableForOne,
  threeLeggedMetronome,
}
