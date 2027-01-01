import { airMail } from "./airMail"
import { bellwether } from "./bellwether"
import { borrowedHead } from "./borrowedHead"
import { doubles } from "./doubles"
import { fitting } from "./fitting"
import { hungHat } from "./hungHat"
import { lightsOut } from "./lightsOut"
import type { Pair } from "./pair"
import { pincers } from "./pincers"
import { shownOut } from "./shownOut"
import { skittles } from "./skittles"
import { seedTime } from "./seedTime"
import { torch } from "./torch"

/** Everything that two foes do together: see `stepPairs.ts`. */
export const pairs = {
  airMail,
  bellwether,
  borrowedHead,
  doubles,
  fitting,
  hungHat,
  lightsOut,
  pincers,
  shownOut,
  skittles,
  seedTime,
  torch,
} satisfies Record<string, Pair>

export type PairName = keyof typeof pairs
