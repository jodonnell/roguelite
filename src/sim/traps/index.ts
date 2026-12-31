import { snapfolio } from "./snapfolio"
import type { TrapKind } from "./trap"
import { toaster } from "./toaster"

/** Every kind of trap. */
export const traps = {
  snapfolio,
  toaster,
} satisfies Record<string, TrapKind>

export type TrapName = keyof typeof traps
