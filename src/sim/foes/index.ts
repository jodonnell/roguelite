import { biter } from "./biter"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import type { FoeKind } from "./foe"
import { sloshpot } from "./sloshpot"
import { tollcrab } from "./tollcrab"

/** Every kind of foe. */
export const foes = {
  biter,
  buttress,
  candleback,
  sloshpot,
  tollcrab,
} satisfies Record<string, FoeKind>

export type FoeName = keyof typeof foes
