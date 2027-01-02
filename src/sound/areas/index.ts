import type { Area } from "./area"
import { belowStairs } from "./belowStairs"
import { overRoofs } from "./overRoofs"
import { quietFloor } from "./quietFloor"
import { underRoof } from "./underRoof"
import { whereWritten } from "./whereWritten"

/** What each part of the castle sounds like, in the order of `src/sim/parts.ts`. */
export const areas: readonly Area[] = [
  belowStairs,
  quietFloor,
  underRoof,
  overRoofs,
  whereWritten,
]
