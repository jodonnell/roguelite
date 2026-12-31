import { type Hero, startBlow, startMove, startPlunge } from "@/src/sim/hero"
import type { Stats } from "@/src/sim/stats"
import { ram } from "@/src/sim/heroes/knacks/bell/charge"
import type { Moving, Style } from "./style"

/*
 * The guard: three blows in a row, of which the third is the one that counts, and
 * a charge with the bell in front.
 */

/** After a blow he goes on with the next, if it is wanted within so many steps. */
const GOES_ON_WITHIN = 18

/** What each blow does otherwise than the first, which is that of his stats. */
const BLOWS: readonly ((stats: Stats) => Partial<Stats> | null)[] = [
  () => null,
  // Up from below, and over his head.
  ({ damage, over, lunge }) => ({
    damage: damage * 1.1,
    over: over + 60,
    lunge: lunge * 1.4,
  }),
  // Down with all his weight. He stands so firmly that a hit doesn't stop him.
  ({ damage, push, windup, active, recovery, lunge, steadiness }) => ({
    damage: damage * 2,
    push: push * 2.6,
    windup: windup + 5,
    active: active + 1,
    recovery: Math.round(recovery * 1.9),
    lunge: lunge * 1.7,
    hitFreeze: 9,
    steadiness: Math.max(steadiness, 0.3),
  }),
]

const strikeNext = (now: Moving) => {
  const { hero, stats } = now
  const number = hero.chain % BLOWS.length
  const blow = BLOWS[number](stats)
  startBlow(now, blow)
  const { windup, active, recovery } = { ...stats, ...blow }
  hero.chain = number + 1
  hero.chainLeft = windup + active + recovery + GOES_ON_WITHIN
}

const press = (now: Moving) => {
  const { hero } = now
  if (hero.attackWait === 0 || hero.move !== "free") return
  if (hero.held.down && !hero.isGrounded) startPlunge(now)
  else strikeNext(now)
}

/** From this step on, a blow can follow out of the charge. */
const STRIKES_FROM = 5

const isBlocked = ({ moveSteps, vx }: Hero) => moveSteps > 1 && vx === 0

const charge = (now: Moving) => {
  const { hero, stats } = now
  // A jump that he charges out of is not cut off, but he doesn't hang in the air.
  if (hero.moveSteps === 1) hero.vy = Math.min(hero.vy, 0)
  if (hero.attackWait > 0 && hero.moveSteps >= STRIKES_FROM) {
    startMove(hero, "free")
    // The charge was the first blow.
    if (hero.chain !== 2) hero.chain = 1
    if (stats.ownAttack === "bellguard") press(now)
    return
  }
  if (isBlocked(hero) || hero.moveSteps >= stats.dashSteps) {
    startMove(hero, "free")
    hero.vx = isBlocked(hero) ? 0 : hero.facing * stats.speed
    return
  }
  hero.vx = hero.facing * stats.dashSpeed
}

export const bellguard: Style = {
  attack: { press },
  dash: { step: charge, falls: true, strike: ram },
}
