import { snapfolio } from "./snapfolio"
import type { TrapKind } from "./trap"
import { toaster } from "./toaster"
import { overboil } from "./overboil"
import { quarterhand } from "./quarterhand"

/** Every kind of trap. */
export const traps = {
  snapfolio,
  toaster,
  overboil,
  quarterhand,
} satisfies Record<string, TrapKind>

export type TrapName = keyof typeof traps
