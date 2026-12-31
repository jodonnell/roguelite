import { snapfolio } from "./snapfolio"
import type { TrapKind } from "./trap"
import { toaster } from "./toaster"
import { overboil } from "./overboil"
import { quarterhand } from "./quarterhand"
import { tomes } from "./tomes"

/** Every kind of trap. */
export const traps = {
  snapfolio,
  toaster,
  overboil,
  quarterhand,
  tomes,
} satisfies Record<string, TrapKind>

export type TrapName = keyof typeof traps
