import { candleEnd } from "./candleEnd"
import { lamplighter } from "./lamplighter"
import { lastFair } from "./lastFair"
import { latePost } from "./latePost"
import { nightPorter } from "./nightPorter"
import { sundayBell } from "./sundayBell"
import type { GearSet } from "@/src/sim/gear/piece"

/** Every set there is to be found. */
export const sets = {
  nightPorter,
  latePost,
  sundayBell,
  lamplighter,
  lastFair,
  candleEnd,
} satisfies Record<string, GearSet>
