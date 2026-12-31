import type { Foe } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import {
  DUCK_RISE,
  DUCK_WEIGHT,
  MIGHT,
  RING_WITHIN,
} from "@/src/sim/heroes/knacks/bellguard"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** What a bot thinks that the bellguard's bell will do. */
export type Bell = {
  readonly isReady: boolean
  duck: (hero: Hero, t: number) => void
  step: (hero: Hero, t: number) => void
  /** What a hit comes to, if he is in the bell. */
  take: (
    hero: Hero,
    t: number,
    isBlow: boolean,
  ) => { worth: number; isRung: boolean } | null
  /** For how many steps the ring keeps a foe still that is here now. */
  calms: (hero: Hero, foe: Foe) => number
  /** By how much his next blow is harder. */
  might: () => number
  spend: () => void
}

/** How soon it may duck, in steps. */
export const DUCKS = [0, 3] as const
/** He is in the bell for so long, if nothing hits it. */
const DUCK_STEPS = 15
const CALM_STEPS = 60
const STEADY_WEIGHT = 5
const STEADY_CALM_STEPS = 26
const CALM_REACH = 240
/** What it is worth in health to ring, to be charged, and to stumble about. */
const RING_WORTH = 2
const TOLL_WORTH = 7
const KNOCKED_WORTH = -14

export const bellIn = (run: Run): Bell | null => {
  const { knack } = run.hero
  if (knack?.of !== "bellguard") return null
  let tolls = knack.tolls
  let since = Infinity
  const isReady = knack.bell === "worn" && knack.rest === 0
  return {
    isReady,
    duck(hero, t) {
      if (!isReady || hero.move === "hurt") return
      since = t
      hero.move = "knack"
      hero.vy = Math.max(hero.vy, -DUCK_RISE)
      hero.isJumping = false
    },
    step(hero, t) {
      if (hero.move !== "knack" || since === Infinity) return
      if (t - since >= DUCK_STEPS) hero.move = "free"
      if (hero.isGrounded) hero.vx *= 0.8
      else hero.vy += DUCK_WEIGHT
    },
    take(hero, t, isBlow) {
      if (hero.move !== "knack" || t < since) return null
      const isRung = t - since < RING_WITHIN
      hero.move = "free"
      hero.safeSteps = 26
      since = Infinity
      if (!isRung) return { worth: KNOCKED_WORTH, isRung }
      const isCharged = isBlow && tolls < MIGHT.length - 1
      if (isCharged) tolls += 1
      const worth = RING_WORTH + (isCharged ? TOLL_WORTH : 0)
      return { worth, isRung }
    },
    calms(hero, foe) {
      const far = Math.hypot(hero.x - foe.x, hero.y - foe.y) - foe.width / 2
      if (far > CALM_REACH) return 0
      const isSteady = kindOf(foe.kind).weight >= STEADY_WEIGHT
      return isSteady ? STEADY_CALM_STEPS : CALM_STEPS
    },
    might: () => MIGHT[tolls],
    spend() {
      tolls = 0
    },
  }
}
