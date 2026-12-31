import { auction } from "./auction"
import { boo } from "./boo"
import { dueNow } from "./dueNow"
import { goodHome } from "./goodHome"
import type { Happening } from "./happening"
import { holdThis } from "./holdThis"
import { likeness } from "./likeness"
import { movingDay } from "./movingDay"
import { oneTurn } from "./oneTurn"
import { pig } from "./pig"
import { seventh } from "./seventh"
import { speakNow } from "./speakNow"
import { theGlove } from "./theGlove"
import { whiteFlag } from "./whiteFlag"

/** All that can happen. A new one is a file and a line here. */
export const happenings = {
  movingDay,
  boo,
  speakNow,
  theGlove,
  holdThis,
  pig,
  dueNow,
  likeness,
  auction,
  goodHome,
  whiteFlag,
  seventh,
  oneTurn,
} satisfies Readonly<Record<string, Happening>>

export type HappeningName = keyof typeof happenings

export const happeningNames = Object.keys(happenings) as HappeningName[]
export const happeningOf = (name: HappeningName): Happening => happenings[name]
