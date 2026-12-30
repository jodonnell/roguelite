import { biter } from "./biter"
import { candleback } from "./candleback"
import type { FoeKind } from "./foe"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"

/** Every kind of foe. */
export const foes = {
  biter,
  candleback,
  sloshpot,
  tollcrab,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
