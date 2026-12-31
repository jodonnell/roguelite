import { snapfolio } from "./snapfolio"
import type { TrapKind } from "./trap"
import { toaster } from "./toaster"
import { overboil } from "./overboil"
import { quarterhand } from "./quarterhand"
import { tomes } from "./tomes"
import { proofreader } from "./proofreader"
import { choir } from "./choir"
import { rug } from "./rug"
import { lens } from "./lens"

/** Every kind of trap. */
export const traps = {
  snapfolio,
  toaster,
  overboil,
  quarterhand,
  tomes,
  proofreader,
  choir,
  rug,
  lens,
} satisfies Record<string, TrapKind>

export type TrapName = keyof typeof traps
