import { snapfolio } from "./snapfolio"
import type { TrapKind } from "./trap"
import { blot } from "./blot"
import { toaster } from "./toaster"
import { overboil } from "./overboil"
import { quarterhand } from "./quarterhand"
import { tomes } from "./tomes"
import { proofreader } from "./proofreader"
import { choir } from "./choir"
import { rug } from "./rug"
import { lens } from "./lens"
import { tolledfloor } from "./tolledfloor"
import { cuckoo } from "./cuckoo"
import { express } from "./express"
import { letters } from "./letters"
import { mirror } from "./mirror"
import { needle } from "./needle"
import { usher } from "./usher"
import { hotoven } from "./hotoven"
import { lastword } from "./lastword"
import { snore } from "./snore"
import { upright } from "./upright"
import { yawn } from "./yawn"

/** Every kind of trap. */
export const traps = {
  snapfolio,
  toaster,
  overboil,
  quarterhand,
  tomes,
  proofreader,
  choir,
  rug,
  lens,
  tolledfloor,
  cuckoo,
  express,
  mirror,
  needle,
  usher,
  yawn,
  lastword,
  hotoven,
  snore,
  upright,
  blot,
  letters,
} satisfies Record<string, TrapKind>

export type TrapName = keyof typeof traps
