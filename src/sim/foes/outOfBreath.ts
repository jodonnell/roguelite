import { CELL } from "@/src/sim/grid"
import { isHunter } from "@/src/sim/hunter/hunter"
import { isLuckyOne } from "@/src/sim/lucky/lucky"
import type { Run } from "@/src/sim/state"
import { natureOf } from "@/src/sim/stepFoes"
import { kindOf } from "./kinds"
import { type Foe, setMood } from "./foe"

/*
 * To hover, to hang up there and to run away is hard work with somebody at one's heels.
 * Whoever is out of reach of a hero that goes after it loses its breath, sooner each
 * time. Then it flops to the floor and lies there, which is the best chance there is.
 * One that only waits for it tires nobody. Lords, the hunter and the lucky one have
 * ways of their own, and what swings on a rod comes back by itself.
 */

/** For so many steps in all it can keep away, and each time for so much less. */
const BREATH_STEPS = 110
const SHORTER = 40
const LEAST_BREATH = 30
/** It lies there for so long, and each blow counts so many times. */
const LIES_STEPS = 160
const WINDED_SOFTNESS = 2

/** A jump gets a blow so much higher. */
const JUMP_HIGH = 4 * CELL
/** A blow from a step further off gets there too. */
const A_STEP = 40
/** What hovers this near is what the hero is after. */
const NEAR = 7 * CELL
/** Whoever is at least so fast is going somewhere. */
const GOES = 2

export const isWinded = ({ isWinded: lies, dazedSteps }: Foe): boolean =>
  lies && dazedSteps > 0

/** How many times over a blow counts for that. Champions have that of all who are dazed. */
export const windednessOf = (foe: Foe): number =>
  isWinded(foe) && !foe.reign ? WINDED_SOFTNESS : 1

/** Whether the hero goes after it, and no blow gets there, also with a jump. */
const isKeepingAway = (foe: Foe, { hero, stats }: Run): boolean => {
  const aside = foe.x - hero.x
  const over = hero.y - hero.height - foe.y
  const isBeside = Math.abs(aside) < stats.reach + foe.width / 2 + A_STEP
  const jump = hero.isGrounded ? JUMP_HIGH : 0
  if (isBeside && over < stats.over + jump) return false
  const isOff = foe.vx * aside > 0 && Math.abs(foe.vx) > GOES
  const hovers = !!natureOf(foe).flies && Math.abs(aside) < NEAR
  if (!isOff && !hovers) return false
  const isComing = hero.vx * aside > 0 && Math.abs(hero.vx) > GOES
  const isTrying = !hero.isGrounded || hero.move !== "free" || hero.vx !== 0
  return isComing || (isBeside && isTrying)
}

/** Counts its breath, and has it flop when there is none left. */
export const loseBreath = (foe: Foe, run: Run) => {
  if (foe.isWinded) {
    if (foe.dazedSteps > 0) return
    foe.isWinded = false
  }
  const { isBoss, hangs } = kindOf(foe.kind)
  if (isBoss || hangs || isHunter(foe) || isLuckyOne(foe) || foe.isAsleep)
    return
  if (foe.dazedSteps > 0 || foe.stunSteps > 0 || foe.heldSteps > 0) return
  if (isKeepingAway(foe, run)) foe.panted += 1
  const breath = BREATH_STEPS - foe.flops * SHORTER
  if (foe.panted < Math.max(LEAST_BREATH, breath)) return
  // What has begun is done first.
  const isBusy = foe.mood === "windup" || foe.mood === "strike"
  if (isBusy || foe.bond) return
  foe.panted = 0
  foe.flops += 1
  foe.vx = 0
  setMood(foe, "rest")
  run.events.push({ type: "winded", x: foe.x, y: foe.y - foe.height })
  foe.attack = ""
  foe.isWinded = true
  foe.dazedSteps = LIES_STEPS
}
