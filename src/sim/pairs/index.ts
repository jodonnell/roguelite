import { airMail } from "./airMail"
import { bellwether } from "./bellwether"
import { lightsOut } from "./lightsOut"
import type { Pair } from "./pair"
import { pincers } from "./pincers"
import { shownOut } from "./shownOut"
import { torch } from "./torch"

/** Everything that two foes do together: see `stepPairs.ts`. */
export const pairs = {
  airMail,
  bellwether,
  lightsOut,
  pincers,
  shownOut,
  torch,
} satisfies Record<string, Pair>

export type PairName = keyof typeof pairs
