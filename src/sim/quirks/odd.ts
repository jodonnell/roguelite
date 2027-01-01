import type { Present } from "./birthday"
import type { Band } from "./brassBand"
import type { Stone } from "./giantSteps"
import type { Nap } from "./goodNapper"
import type { Goose } from "./goose"
import type { Flower } from "./greenFingers"
import type { Hats } from "./hatLover"
import type { Chat } from "./jarTalker"
import type { ShadowBlow } from "./lateShadow"
import type { Bubble } from "./neverRinsed"
import type { Packed } from "./neverUnpacked"
import type { Cloud } from "./ownCloud"
import type { Bow } from "./wellMannered"

/** What the quirks of a ringer keep in a run. Most ringers need little of it. */
export type Odd = {
  /**
   * What a blow takes now, and how fast the hero runs, as a part of the usual.
   * Quirks multiply these in each step, as they are 1 again before it.
   */
  blow: number
  pace: number
  /** For so many steps the hero does nothing of what it is told. */
  busySteps: number
  /** Whether any button was held in the last step, also while it was busy. */
  isTold: boolean
  /** How loud an audience claps that only the ringer can hear, up to 100. */
  applause?: number
  bow?: Bow
  goose?: Goose
  shadowBlows?: ShadowBlow[]
  cloud?: Cloud
  sneezeIn?: number
  nap?: Nap
  /** The rooms whose walls have no more loose change in them. */
  emptied?: number[]
  flowers?: Flower[]
  /** The chairwoman has helped it up, and won't do it again. */
  hasHelped?: boolean
  hats?: Hats
  /** How far a spring is wound up, from 0 to 1. */
  wound?: number
  chat?: Chat
  band?: Band
  bubbles?: Bubble[]
  presents?: Present[]
  /** How many there have been. */
  wrapped?: number
  /** What is in its suitcases, and the rooms in which it could pack one again. */
  cases?: Packed[]
  wonIn?: number[]
  stones?: Stone[]
  /** The step from which on another comes loose, and until when nobody shakes a foe. */
  nextStone?: number
  shaken?: Record<number, number>
  /** How far a giant has got with its step. */
  strode?: number
}

export const createOdd = (): Odd => ({
  blow: 1,
  pace: 1,
  busySteps: 0,
  isTold: false,
})
