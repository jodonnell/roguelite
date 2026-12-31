import { snapfolio } from "./snapfolio"
import type { TrapKind } from "./trap"
import { toaster } from "./toaster"
import { overboil } from "./overboil"
import { quarterhand } from "./quarterhand"
import { tomes } from "./tomes"
import { proofreader } from "./proofreader"
import { choir } from "./choir"

/** Every kind of trap. */
export const traps = {
  snapfolio,
  toaster,
  overboil,
  quarterhand,
  tomes,
  proofreader,
  choir,
} satisfies Record<string, TrapKind>

export type TrapName = keyof typeof traps
