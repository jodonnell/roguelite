import { snapfolio } from "./snapfolio"
import type { TrapKind } from "./trap"

/** Every kind of trap. */
export const traps = {
  snapfolio,
} satisfies Record<string, TrapKind>

export type TrapName = keyof typeof traps
