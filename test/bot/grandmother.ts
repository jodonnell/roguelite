import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { blowStats, type Hero } from "@/src/sim/hero"
import {
  guardOf,
  isAtTip,
  isInLunge,
} from "@/src/sim/heroes/knacks/yarn/fencing"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import {
  isMeantFor,
  stillDared,
  stoodAt,
  windingUpAt,
} from "@/src/sim/heroes/knacks/yarn/opening"
import {
  hasAnswered,
  leapOff,
  isElusive,
  isRiposte,
  mayAnswer,
} from "@/src/sim/heroes/styles/grandmother"
import { ownStats } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Forecast } from "./forecast"

/** What the fencer's own way to fight does in the thoughts of a bot. */
type Fencer = Readonly<{
  /** How many times as strong this blow is on this foe as at its best. */
  edgeOn: (foe: Foe) => number
  /** Whether no guard helps against it. */
  isMighty: () => boolean
  /** Whether blows go past her. */
  isPassing: () => boolean
  /** Before each step, with the foes and shots there are. */
  step: (sight?: Forecast[number]) => void
  /** After a hit on one of these. */
  hit: (foes: readonly Foe[]) => void
}>

export const fencerIn = (run: Run, hero: Hero): Fencer | null => {
  if (hero.knack?.of !== "grandmother") return null
  const { stats } = run
  const { grid } = run.rooms[run.at]
  let { stood, dared } = hero.knack
  const isOwn = stats.ownAttack === "grandmother"
  const isShoved = (foe: Foe) =>
    isOwn &&
    hero.move === "swing" &&
    !isRiposte(hero) &&
    !isAtTip(hero, stats, foe)
  return {
    edgeOn(foe) {
      if (hero.move !== "swing") return 1
      const { reach, tipFrom, nearDamage } = blowStats(hero, stats)
      const gap = Math.abs(foe.x - hero.x) - foe.width / 2
      return gap >= reach * tipFrom ? 1 : nearDamage
    },
    isMighty: () => isRiposte(hero),
    isPassing: () => isElusive(hero, stats),
    step({ foes, shots } = { foes: [], shots: [] }) {
      hero.guard = guardOf(hero, foes, grid)
      // It knows that only who strikes or winds up at it can be answered.
      stood = stoodAt(hero, stood)
      dared = stillDared(dared, foes)
      if (!stood) return
      if (isMeantFor(hero, stood, foes, shots)) stood = null
      else {
        const winding = windingUpAt(stood, foes, dared)
        if (winding.length === 0) return
        dared = [...dared, ...winding]
      }
      mayAnswer(hero)
    },
    hit(foes) {
      if (isRiposte(hero)) hasAnswered(hero, foes.some(isHeavy))
      if (hero.isGrounded)
        hero.vx = -hero.facing * blowStats(hero, stats).recoil
      if (foes.some((foe) => isHeavy(foe) && isShoved(foe))) leapOff(hero)
    },
  }
}

/** What a press of the knack would bring, and foes that can do nothing for so many steps. */
type Cast = Readonly<{
  worth: number
  calms: readonly (readonly [foe: number, steps: number])[]
}>

const NEEDLE_REACH = 720
const LEVEL = 150
/** What it hopes for from a foe that is on the thread. */
const SEWN_WORTH = 2.5
const FETCHED_WORTH = 3
/** And from two that crash and quarrel, and are open all the while. */
const CRASH_WORTH = 24
/** For so long a foe flies and lies there. */
const PULLED_STEPS = 60

/** Whether her thread could do anything now. */
export const canSew = ({ hero }: Run) => {
  const { knack } = hero
  if (knack?.of !== "grandmother" || hero.move === "knack") return false
  return !knack.needle && !knack.pull
}

/**
 * What a press of the knack would bring, as a player guesses it who knows the rule:
 * a needle first, then a tug at whoever is on the thread.
 */
export const sewAs = (
  run: Run,
  hero: Hero,
  { foes }: Forecast[number],
): Cast => {
  const nothing: Cast = { worth: -1, calms: [] }
  const { knack } = run.hero
  if (knack?.of !== "grandmother") return nothing
  const { damage } = ownStats(run)
  const sewn = foes.filter(({ id }) => knack.knots.some((k) => k.foe === id))
  const light = sewn.filter((foe) => !isHeavy(foe))
  const calms = light.map(({ id }) => [id, PULLED_STEPS] as const)
  const [last] = sewn
  const target = foes.some(
    ({ id, x, y, width }) =>
      !sewn.some((foe) => foe.id === id) &&
      (x - hero.x) * hero.facing > run.stats.reach + width / 2 &&
      Math.abs(x - hero.x) < NEEDLE_REACH &&
      Math.abs(y - hero.y) < LEVEL,
  )
  if (light.length > 1) {
    const worth = light.length * damage * 3 + FETCHED_WORTH
    return { ...nothing, worth, calms }
  }
  if (light.length === 1) {
    if (!isInLunge(hero, run.stats, light[0]))
      return { ...nothing, worth: damage * 0.6 + FETCHED_WORTH, calms }
    // From whoever is near already, the needle goes on to the next.
    const goesOn = target && knack.balls > 0
    return { ...nothing, worth: goesOn ? SEWN_WORTH : 0 }
  }
  const isTugged = (foe: Foe) => !!kindOf(foe.kind).isTugged
  if (sewn.length > 1 && sewn.every(isTugged)) {
    // The two don't fall for it twice in a row, nor when they have just come in.
    const isInVain = sewn.some(
      ({ wary, safeSteps }) => wary === "tug" || safeSteps > 0,
    )
    if (isInVain) return nothing
    const both = sewn.map(({ id }) => [id, PULLED_STEPS] as const)
    return { worth: CRASH_WORTH, calms: both }
  }
  if (last && isTugged(last) && target && knack.balls > 0)
    return { ...nothing, worth: CRASH_WORTH / 3 }
  if (last) {
    // She flies at it, and leaps back off it.
    const way: Direction = last.x < hero.x ? -1 : 1
    hero.x = last.x - way * (last.width / 2 + 120)
    hero.vx = -way * 11
    hero.vy = -13
    hero.isGrounded = false
    hero.safeSteps = Math.max(hero.safeSteps, 20)
    return { ...nothing, worth: damage * 1.6 }
  }
  if (knack.knots.length > 0 || knack.balls === 0) return nothing
  return target ? { ...nothing, worth: SEWN_WORTH } : nothing
}
