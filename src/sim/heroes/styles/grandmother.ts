import { isLedgeAhead } from "@/src/sim/body"
import {
  blowStats,
  goesDown,
  type Hero,
  isAsked,
  isHeldBack,
  startBlow,
  startMove,
  startPlunge,
  swingPhase,
  tryAttack,
} from "@/src/sim/hero"
import type { Stats } from "@/src/sim/stats"
import type { Moving, Style } from "./style"

/*
 * The fencer: she fights by how far away she is and when. One lunge at a time carries
 * her forward. Its tip hits hard, and whoever is nearer is shoved out to where that is.
 * She steps back out of a blow, and a lunge right after that is a riposte. After a step
 * back from nobody it is a lunge.
 */

const TIP_DAMAGE = 3
/** What a lunge takes in the middle, with those that miss or come too close. */
const USUAL_DAMAGE = 1.5
/** The front half of her rapier is the tip, which is what hits hard. */
export const TIP_FROM = 0.5
/** So long she leaps back off whoever is as heavy as a lord, as they don't give way. */
const LEAP_STEPS = 9
/** How fast a lunge and a riposte carry her, and for how many times as long that hits. */
const LUNGE_SPEED = 17
const RIPOSTE_SPEED = 26
const RIPOSTE_LONGER = 1.6
const RIPOSTE_DAMAGE = 2.2
/** What is left of her speed as she plants her foot. */
const PLANTED_SPEED = 4
/** A miss leaves her stretched out for so many times as long as a hit. */
const MISS_REST = 2
/** A hit with it takes her back out of reach. */
const TIP_RECOIL = 9

/** From this step of hers on she can lunge out of it, and for so long after it. */
const RIPOSTE_FROM = 5
const RIPOSTE_STEPS = 16
/** In these steps of it blows go past her. */
const EVADE_STEPS = 7

/** In `hero.chain`: she may answer now, or does. */
const MAY_ANSWER = 1
const ANSWERS = 2
const ANSWER_STEPS = 60

/**
 * A blow has just missed her, so her next lunge is a riposte. Who strikes at her is
 * found out in `knacks/yarn/opening.ts`.
 */
export const mayAnswer = (hero: Hero) => {
  hero.chain = MAY_ANSWER
  hero.chainLeft = RIPOSTE_STEPS
}
/** What is too heavy to be dazed runs on through her for so long. */
const PAST_HER_STEPS = 18

/** A riposte has hit: she may step back again at once, and a lord runs past her. */
export const hasAnswered = (hero: Hero, isHeavy: boolean) => {
  hero.dashRest = 0
  hero.dashesInRow = 0
  if (isHeavy) hero.safeSteps = Math.max(hero.safeSteps, PAST_HER_STEPS)
}
/** Who was too near for her tip doesn't give way, so she does. */
export const leapOff = (hero: Hero) => {
  if (hero.isGrounded) hero.hopSteps = LEAP_STEPS
}
/** Whether her next lunge is a riposte. */
export const canAnswer = ({ chain }: Hero) => chain === MAY_ANSWER

/** Whether she is just now lunging right after a step back. */
export const isRiposte = ({ move, chain }: Hero) =>
  move === "swing" && chain === ANSWERS

/** Whether blows go past her, as she steps back or answers. */
export const isElusive = (hero: Hero, stats: Stats): boolean => {
  if (stats.ownDash !== "grandmother") return false
  // What has missed her doesn't get her after all before she could answer it.
  if (canAnswer(hero)) return true
  if (hero.move === "dash") return hero.moveSteps <= EVADE_STEPS
  const phase = swingPhase(hero, stats)
  return isRiposte(hero) && (phase === "windup" || phase === "active")
}

const lungeOf = ({
  damage,
  recovery,
  push,
  tipRecovery,
  isThrown,
}: Stats): Partial<Stats> => ({
  damage: damage * TIP_DAMAGE,
  nearDamage: 1 / TIP_DAMAGE,
  tipFrom: TIP_FROM,
  push,
  tipRecovery: tipRecovery ?? recovery,
  // What she throws doesn't miss before it is home again.
  recovery: recovery * (isThrown ? 1 : MISS_REST),
  recoil: TIP_RECOIL,
  // She is carried by `carry`.
  lunge: 0,
})

const press = (now: Moving) => {
  const { hero, stats } = now
  if (!isAsked(now) || hero.move !== "free") return
  if (goesDown(now)) {
    startPlunge(now)
    return
  }
  const lunge = lungeOf(stats)
  const isAnswer = canAnswer(hero)
  startBlow(
    now,
    isAnswer
      ? {
          ...lunge,
          damage: stats.damage * TIP_DAMAGE * RIPOSTE_DAMAGE,
          // Whoever has struck at her is near, and runs right into it.
          nearDamage: 1,
          windup: Math.max(1, Math.round(stats.windup / 2)),
          active: Math.round(stats.active * RIPOSTE_LONGER),
          hitFreeze: 9,
        }
      : lunge,
  )
  hero.chain = isAnswer ? ANSWERS : 0
  hero.chainLeft = isAnswer ? ANSWER_STEPS : 0
}

/** The lunge takes her along until it meets somebody, but not over an edge. */
const carry = ({ hero, stats, grid }: Moving) => {
  const isLeaping =
    hero.move === "swing" && hero.hopSteps > 0 && hero.isGrounded
  if (isLeaping && isLedgeAhead(hero, grid, hero.facing > 0 ? -1 : 1)) {
    hero.hopSteps = 0
    hero.vx = 0
  }
  if (hero.move !== "swing" || hero.struck.length > 0 || hero.isHigh) return
  const isAnswer = isRiposte(hero)
  if (!hero.isGrounded && !isAnswer) return
  if (isHeldBack(hero, stats)) return
  const { windup, active } = blowStats(hero, stats)
  if (hero.moveSteps === windup + active) {
    hero.vx = hero.facing * PLANTED_SPEED
  } else if (swingPhase(hero, stats) === "active") {
    const speed = isAnswer ? RIPOSTE_SPEED : LUNGE_SPEED
    hero.vx = hero.facing * speed
    // A weapon that springs takes her up instead.
    if (!hero.isGrounded && stats.vault === 0) hero.vy = 0
  } else return
  if (hero.isGrounded && isLedgeAhead(hero, grid, hero.facing)) hero.vx = 0
}

const step = (now: Moving) => {
  const { hero, stats, grid } = now
  if (hero.moveSteps === 1) {
    // Whoever is alone skips along instead of back.
    const isAlone = hero.guard === 0 && hero.dashWay !== 0
    hero.dashWay = isAlone ? hero.dashWay : hero.facing > 0 ? -1 : 1
  }
  const way = hero.dashWay || 1
  hero.vx = way * stats.dashSpeed
  hero.vy = 0
  const isBack = way === -hero.facing
  if (isBack && hero.isGrounded && isLedgeAhead(hero, grid, way)) {
    hero.vx = 0
  }
  const isAnswering = hero.attackWait > 0 && hero.moveSteps >= RIPOSTE_FROM
  if (hero.moveSteps < stats.dashSteps && !isAnswering) return
  startMove(hero, "free")
  hero.vx = Math.sign(hero.vx) * Math.min(stats.speed, Math.abs(hero.vx))
  // It is from here on that she has time for it.
  if (canAnswer(hero)) mayAnswer(hero)
  if (isAnswering) tryAttack(now)
}

export const grandmother: Style = {
  attack: { press, during: carry, usual: USUAL_DAMAGE },
  dash: { step },
}
