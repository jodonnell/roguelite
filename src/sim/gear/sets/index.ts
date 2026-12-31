import { kiteWeather } from "./kiteWeather"
import { smallHours } from "./smallHours"
import { lamplighter } from "./lamplighter"
import { lastFair } from "./lastFair"
import { latePost } from "./latePost"
import { nightPorter } from "./nightPorter"
import { skittleAlley } from "./skittleAlley"
import { sundayBell } from "./sundayBell"
import type { GearSet } from "@/src/sim/gear/piece"

/** Every set there is to be found. */
export const sets = {
  nightPorter,
  latePost,
  sundayBell,
  lamplighter,
  lastFair,
  smallHours,
  skittleAlley,
  kiteWeather,
} satisfies Record<string, GearSet>
