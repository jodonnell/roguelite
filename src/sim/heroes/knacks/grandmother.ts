import { boxOf, middleOf } from "@/src/sim/body"
import {
  hasAnswered,
  leapOff,
  isElusive,
  isRiposte,
  mayAnswer,
} from "@/src/sim/heroes/styles/grandmother"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import { blowStats } from "@/src/sim/hero"
import { feed } from "@/src/sim/tricks/honey"
import type { Run } from "@/src/sim/state"
import type { BlowKind, Knack } from "./knack"
import { guardOf, isAtTip, shoveFor } from "./yarn/fencing"
import { isHeavy } from "./yarn/heavy"
import { callHome, stepLoose } from "./yarn/loose"
import {
  isMeantFor,
  stillDared,
  type Stood,
  stoodAt,
  windingUpAt,
} from "./yarn/opening"
import { isForNext, stepNeedle, throwNeedle } from "./yarn/needle"
import { kindOf } from "@/src/sim/stepFoes"
import { shareBlow, stepThread } from "./yarn/thread"
import { stepStitch } from "./yarn/stitch"
import { hangOn, stepSwing } from "./yarn/swing"
import { daze, stepPull, STUN_BRAKING, tug } from "./yarn/tug"
import {
  createYarn,
  handOf,
  isSewn,
  sew,
  sewnFoes,
  tear,
  tell,
  type Yarn,
} from "./yarn/yarn"

export type GrandmotherKnack = Yarn

/** How fast a plunge pulls down what flies on her thread. */
const HEM_SPEED = 20
const HEM_STEPS = 26
const HEM_STUN = 22
/** As in `hurt.ts`: what a blow throws back at. */
const THROW_BACK = 13

/** What an answer gives her back of all her health, however many it hits. */
export const MENDS = 0.04
/** From this level of the long look on, all on her thread feel all of an answer. */
const SHARED_FROM = 3

/** The weapon itself sews, whichever it is and however it gets there. */
const SEWS: ReadonlySet<BlowKind> = new Set(["swing", "plunge", "throw"])

/** Whether the button would throw a needle now, and not pull at the thread. */
export const willThrow = (run: Run, yarn: Yarn): boolean => {
  const { held, isGrounded } = run.hero
  // Up or down always throws, so that a foe can be sewn to a wall.
  const isAimed = held.up || (held.down && !isGrounded)
  return (
    yarn.balls > 0 &&
    (isAimed || yarn.knots.length === 0 || isForNext(run, yarn))
  )
}

/** A blow goes through where she has just stood, and she may answer it. */
const evade = (run: Run, { x, y }: Stood) => {
  mayAnswer(run.hero)
  tell(run, "evade", { x, y: y - run.hero.height / 2 })
}

/** A blow that she has answered does her good. */
const mend = (run: Run) => {
  const { hero, stats } = run
  const { health } = hero
  feed(run, Math.round(stats.health * MENDS))
  if (hero.health > health) tell(run, "mend", middleOf(hero))
}

/** What the button does: she throws, tugs, or calls her yarn home. */
const useYarn = (run: Run, yarn: Yarn) => {
  const { hero } = run
  if (hero.spellWait === 0 || yarn.needle || yarn.pull) return
  if (hero.move !== "free" && hero.move !== "swing") return
  hero.spellWait = 0
  if (willThrow(run, yarn)) throwNeedle(run, yarn)
  else if (yarn.knots.length > 0) tug(run, yarn)
  else callHome(run, yarn)
}

/** A second lunge at a foe that is sewn already gets into the wall behind. */
const sewToWall = (run: Run, yarn: Yarn) => {
  const { hero, stats } = run
  if (yarn.balls === 0 || yarn.knots.some(({ foe }) => foe === null)) return
  const { grid } = run.rooms[run.at]
  const { y } = handOf(run)
  for (let far = 0; far <= stats.reach; far += CELL / 4) {
    const x = hero.x + hero.facing * far
    if (!isStoneAt(grid, x, y)) continue
    sew(run, yarn, { x: x - (hero.facing * CELL) / 4, y }, null)
    return
  }
}

/** How far it is down to a platform. By itself, a flier goes through them. */
const farToPlatform = (run: Run, foe: Foe) => {
  const { grid } = run.rooms[run.at]
  const { left, right } = boxOf(foe)
  // It may lie there already, but for a hair.
  const row = Math.ceil((foe.y - 1) / CELL)
  const last = Math.floor((right - 1) / CELL)
  for (let column = Math.floor(left / CELL); column <= last; column += 1) {
    if (isThin(cellAt(grid, column, row)))
      return Math.max(0, row * CELL - foe.y)
  }
  return Infinity
}

/** Pulls down all that flies on the thread, until it lies on the floor. */
const stepHem = (run: Run, yarn: Yarn) => {
  if (yarn.hemSteps === 0) return
  yarn.hemSteps -= 1
  for (const foe of sewnFoes(run, yarn)) {
    if (isHeavy(foe) || foe.isGrounded) continue
    foe.stunSteps = Math.max(foe.stunSteps, HEM_STUN)
    foe.vy = Math.min(HEM_SPEED, farToPlatform(run, foe) / STUN_BRAKING)
  }
}

/**
 * Yarn. All that her weapon hits is sewn onto one thread, and the button pulls at it:
 * foes fly together or to her, and she flies to walls and to what is heavy. With
 * nothing on the thread it throws a knitting needle.
 */
export const grandmother: Knack<GrandmotherKnack> = {
  create: createYarn,
  step(yarn, run) {
    const { hero } = run
    const { foes, grid } = run.rooms[run.at]
    if (hero.move === "hurt" && yarn.pull) yarn.pull = null
    yarn.stood = stoodAt(hero, yarn.stood)
    yarn.dared = stillDared(yarn.dared, foes)
    const { stood } = yarn
    if (stood && isMeantFor(hero, stood, foes, run.shots)) {
      yarn.stood = null
      evade(run, stood)
    } else if (stood) {
      // She needn't wait for the blow, but it still counts if she does.
      const winding = windingUpAt(stood, foes, yarn.dared)
      yarn.dared.push(...winding)
      if (winding.length > 0) evade(run, stood)
    }
    if (!hero.held.spell) yarn.isHeld = false
    hero.guard = guardOf(hero, foes, grid)
    stepThread(run, yarn)
    stepHem(run, yarn)
    useYarn(run, yarn)
    stepNeedle(run, yarn)
    hangOn(run, yarn)
    stepSwing(run, yarn)
    yarn.laid = []
    stepStitch(run, yarn)
    stepPull(run, yarn)
    stepLoose(run, yarn)
  },
  /** Her answer gets through all. */
  strike(yarn, run, blow) {
    const { hero, stats } = run
    if (blow.kind !== "swing" || stats.ownAttack !== "grandmother") return
    const { foe } = blow
    if (!isRiposte(hero)) {
      if (isAtTip(hero, stats, foe)) return
      const { push } = blowStats(hero, stats)
      const { weight } = kindOf(foe.kind)
      const plain = (THROW_BACK * push) / weight
      blow.push = Math.max(1, shoveFor(hero, stats, foe) / plain)
      return
    }
    blow.isMighty = true
    for (const loose of yarn.loose) loose.isComing = true
    tell(run, "riposte", { x: foe.x, y: foe.y - foe.height / 2 })
  },
  hit(yarn, run, { foe, kind, damage, isLight }) {
    if (kind === "knack") return
    const { hero, stats } = run
    const isLunge = kind === "swing" && stats.ownAttack === "grandmother"
    const isShove = isLunge && !isRiposte(hero) && !isAtTip(hero, stats, foe)
    if (kind === "swing" && isRiposte(hero)) {
      if (hero.struck.length === 1) mend(run)
      hasAnswered(hero, isHeavy(foe))
      if (!isHeavy(foe)) daze(foe)
    } else if (isLunge) {
      const { x, y, height } = foe
      const at = { x: x - hero.facing * foe.width * 0.34, y: y - height / 2 }
      if (isShove && isHeavy(foe)) leapOff(hero)
      tell(run, isShove ? "shove" : "tip", at)
    }
    const isFeltByAll =
      isRiposte(hero) && (run.levels.longLook ?? 0) >= SHARED_FROM
    shareBlow(run, yarn, foe, damage, isFeltByAll ? 1 : undefined)
    if (kind === "plunge") {
      yarn.hemSteps = HEM_STEPS
      if (!run.weapon) tell(run, "tip", { x: foe.x, y: foe.y - foe.height })
    }
    if (!SEWS.has(kind) || isLight || foe.health <= 0) return
    if (isSewn(yarn, foe)) {
      if (kind === "swing") sewToWall(run, yarn)
    } else if (yarn.balls > 0 && !isShove) {
      sew(run, yarn, { x: foe.x, y: foe.y - foe.height / 2 }, foe.id)
    }
  },
  landed(yarn, run) {
    if (run.hero.hasSlammed) yarn.hemSteps = HEM_STEPS
  },
  takes(yarn, run, { by }) {
    const { hero, stats } = run
    if (hero.move === "knack") return !!yarn.pull && yarn.pull.kind !== "swing"
    if (by === "spikes" || !isElusive(hero, stats)) return false
    if (hero.move === "dash" && yarn.stood) {
      evade(run, yarn.stood)
      yarn.stood = null
    }
    return true
  },
  hurt: (yarn, run) => tear(run, yarn),
  enteredRoom(yarn) {
    Object.assign(yarn, createYarn())
  },
}
