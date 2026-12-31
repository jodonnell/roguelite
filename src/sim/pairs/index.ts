import { airMail } from "./airMail"
import { bellwether } from "./bellwether"
import type { Pair } from "./pair"
import { pincers } from "./pincers"
import { torch } from "./torch"

/** Everything that two foes do together: see `stepPairs.ts`. */
export const pairs = {
  airMail,
  bellwether,
  pincers,
  torch,
} satisfies Record<string, Pair>

export type PairName = keyof typeof pairs
