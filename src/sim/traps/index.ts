import { snapfolio } from "./snapfolio"
import type { TrapKind } from "./trap"
import { toaster } from "./toaster"
import { overboil } from "./overboil"

/** Every kind of trap. */
export const traps = {
  snapfolio,
  toaster,
  overboil,
} satisfies Record<string, TrapKind>

export type TrapName = keyof typeof traps
