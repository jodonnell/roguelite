import { cometOnALeash } from "./cometOnALeash"
import { duchessCushion } from "./duchessCushion"
import type { Find } from "./find"
import { jamJarEcho } from "./jamJarEcho"
import { leftBehindShadow } from "./leftBehindShadow"
import { purseWithTeeth } from "./purseWithTeeth"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { sockThunder } from "./sockThunder"
import { threeLeggedMetronome } from "./threeLeggedMetronome"

/** Every find that can turn up in a run. */
export const finds = {
  cometOnALeash,
  duchessCushion,
  jamJarEcho,
  leftBehindShadow,
  purseWithTeeth,
  quarrelsomeKettle,
  sockThunder,
  threeLeggedMetronome,
} satisfies Record<string, Find>

export type FindName = keyof typeof finds
