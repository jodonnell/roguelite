import { airMail } from "./airMail"
import { bellwether } from "./bellwether"
import { borrowedHead } from "./borrowedHead"
import type { Pair } from "./pair"
import { pincers } from "./pincers"
import { seedTime } from "./seedTime"
import { torch } from "./torch"

/** Everything that two foes do together: see `stepPairs.ts`. */
export const pairs = {
  airMail,
  bellwether,
  borrowedHead,
  pincers,
  seedTime,
  torch,
} satisfies Record<string, Pair>

export type PairName = keyof typeof pairs
