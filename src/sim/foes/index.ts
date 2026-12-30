import { candleback } from "./candleback"
import type { FoeKind } from "./foe"

/** Every kind of foe. */
export const foes = {
  candleback,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
