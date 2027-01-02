import { hurtHero } from "@/src/sim/hurt"
import { middleOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

/** The light that the hero has for itself: see `src/draw/candles/shortWick.ts`. */
export type Wick = {
  /** How much of it is left, from 1 to 0. */
  left: number
  /** For how many steps the dark has had its mouth open, if it has. */
  bite: number | null
}

/** From full to out, near any foe. A lord can't be hit all the time, so it is longer. */
const BURNS_FOR = 9 * STEPS_PER_SECOND
const BURNS_FOR_LORD = 16 * STEPS_PER_SECOND
/** In peace it is whole again after so long. */
const MENDS_IN = 80
/** What a blow gives, a pinprick, and one that rang on a shield. */
const FED = 0.45
const PRICKED = 0.1
const RANG = 0.2
/** The dark is seen to close in for so long before it bites. */
export const WARNS_FOR = 70
/** And it is shut for so long. */
export const SHUT_FOR = 16
const DAMAGE = 12
/** What is left of the light after that. */
const AFTER_BITE = 0.6

export const newWick = (): Wick => ({ left: 1, bite: null })

const isLord = ({ kind }: Foe) => !!kindOf(kind).isBoss
/** Whoever could be hit now, and is awake. */
const counts = (run: Run) => (foe: Foe) =>
  !foe.isAsleep && foe.safeSteps === 0 && isInSight(foe, run)

const fedBy = ({ events }: Run): number =>
  events.reduce((sum, event) => {
    if (event.type === "clang") return sum + RANG
    if (event.type !== "foeHit") return sum
    return sum + (event.isLight ? PRICKED : FED)
  }, 0)

const closeIn = (run: Run, wick: Wick) => {
  if (wick.bite === null) return
  const { hero } = run
  wick.bite += 1
  if (wick.bite === WARNS_FOR) {
    tellOf(run, "shortWick", "snaps", middleOf(hero))
    wick.left = AFTER_BITE
    hurtHero(run, DAMAGE, hero.x + hero.facing, { candle: "shortWick" })
  }
  if (wick.bite >= WARNS_FOR + SHUT_FOR) wick.bite = null
}

export const shortWick: Candle = {
  name: "The Short Wick",
  rule: "Your light burns down near enemies. Hit them to keep it up. In the dark, you get hurt.",
  riches: 0.05,
  flame: "#5f9cff",
  step(run) {
    const { candles, rooms, at, ending } = run
    if (candles.at !== at || ending) {
      candles.wick = newWick()
      return
    }
    const { wick } = candles
    const isShut = wick.bite !== null && wick.bite >= WARNS_FOR
    const fed = fedBy(run)
    if (fed > 0) {
      wick.left = Math.min(1, wick.left + fed)
      if (wick.bite !== null && !isShut) {
        wick.bite = null
        tellOf(run, "shortWick", "flares", middleOf(run.hero))
      }
    }
    if (isShut) {
      closeIn(run, wick)
      return
    }
    const near = rooms[at].foes.filter(counts(run))
    if (near.length === 0) {
      wick.bite = null
      wick.left = Math.min(1, wick.left + 1 / MENDS_IN)
      return
    }
    if (wick.bite !== null) {
      closeIn(run, wick)
      return
    }
    const long = near.some(isLord) ? BURNS_FOR_LORD : BURNS_FOR
    wick.left = Math.max(0, wick.left - 1 / long)
    if (wick.left > 0) return
    wick.bite = 0
    tellOf(run, "shortWick", "opens", middleOf(run.hero))
  },
}
