import type { TrapName } from "@/src/sim/traps"
import { blot } from "./blot"
import { choir } from "./choir"
import type { TrapLook } from "./figure"
import { cuckoo } from "./cuckoo"
import { express } from "./express"
import { letters } from "./letters"
import { mirror } from "./mirror"
import { needle } from "./needle"
import { usher } from "./usher"
import { hotoven } from "./hotoven"
import { lastword } from "./lastword"
import { yawn } from "./yawn"
import { snore } from "./snore"
import { upright } from "./upright"
import { lens } from "./lens"
import { overboil } from "./overboil"
import { proofreader } from "./proofreader"
import { quarterhand } from "./quarterhand"
import { rug } from "./rug"
import { snapfolio } from "./snapfolio"
import { toaster } from "./toaster"
import { tolledfloor } from "./tolledfloor"
import { tomes } from "./tomes"

/** How each trap looks. */
export const trapLooks: Readonly<Record<TrapName, TrapLook>> = {
  choir,
  lens,
  overboil,
  proofreader,
  quarterhand,
  rug,
  snapfolio,
  toaster,
  tolledfloor,
  tomes,
  letters,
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
}
