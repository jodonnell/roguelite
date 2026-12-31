import { boxOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { BlowKind, Knack } from "./knack"
import { isHeavy } from "./yarn/heavy"
import { callHome, stepLoose } from "./yarn/loose"
import { stepNeedle, throwNeedle } from "./yarn/needle"
import { shareBlow, stepThread } from "./yarn/thread"
import { daze, goThrough, stepPull, STUN_BRAKING, tug } from "./yarn/tug"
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

const RIPOSTE_DAMAGE = 1.6
const RIPOSTE_FREEZE = 9
/** How fast a plunge pulls down what flies on her thread. */
const HEM_SPEED = 20
const HEM_STEPS = 26
const HEM_STUN = 22

/** The weapon itself sews, whichever it is and however it gets there. */
const SEWS: ReadonlySet<BlowKind> = new Set(["swing", "plunge", "throw"])

/** What the button does: she throws, tugs, or calls her yarn home. */
const useYarn = (run: Run, yarn: Yarn) => {
  const { hero } = run
  if (hero.spellWait === 0 || yarn.needle || yarn.pull) return
  if (hero.move !== "free" && hero.move !== "swing") return
  hero.spellWait = 0
  // Up or down always throws, so that a foe can be sewn to a wall.
  const isAimed = hero.held.up || (hero.held.down && !hero.isGrounded)
  if (yarn.balls > 0 && (isAimed || yarn.knots.length === 0)) {
    throwNeedle(run, yarn)
  } else if (yarn.knots.length > 0) tug(run, yarn)
  else callHome(run, yarn)
}

/** A lunge right through a foe that is sewn already gets into the wall behind. */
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
    if (run.hero.move === "hurt" && yarn.pull) yarn.pull = null
    stepThread(run, yarn)
    stepHem(run, yarn)
    useYarn(run, yarn)
    stepNeedle(run, yarn)
    stepPull(run, yarn)
    stepLoose(run, yarn)
  },
  /** She answers a foe in the middle of its strike by going through it. */
  strike(yarn, run, blow) {
    const { foe, kind } = blow
    if (kind !== "swing" || foe.mood !== "strike" || yarn.pull) return
    // What hangs in a frame only looks as if it struck.
    if (foe.heldSteps > 0) return
    // Nor does one strike at her that only stands there and throws or sings.
    if (kindOf(foe.kind).isHarmless?.(foe)) return
    blow.isMighty = true
    blow.damage *= RIPOSTE_DAMAGE
    blow.push = 0
    goThrough(run, yarn, foe)
    for (const loose of yarn.loose) loose.isComing = true
    run.freeze = Math.max(run.freeze, RIPOSTE_FREEZE)
    tell(run, "riposte", { x: foe.x, y: foe.y - foe.height / 2 })
  },
  hit(yarn, run, { foe, kind, damage }) {
    if (kind === "knack") return
    if (yarn.pull?.kind === "through" && yarn.pull.foe === foe.id) {
      if (!isHeavy(foe)) daze(foe)
    }
    shareBlow(run, yarn, foe, damage)
    if (kind === "plunge") yarn.hemSteps = HEM_STEPS
    if (!SEWS.has(kind) || foe.health <= 0) return
    if (isSewn(yarn, foe)) {
      if (kind === "swing") sewToWall(run, yarn)
    } else if (yarn.balls > 0) {
      sew(run, yarn, { x: foe.x, y: foe.y - foe.height / 2 }, foe.id)
    }
  },
  landed(yarn, run) {
    if (run.hero.hasSlammed) yarn.hemSteps = HEM_STEPS
  },
  takes: ({ pull }, { hero }) => !!pull && hero.move === "knack",
  hurt: (yarn, run) => tear(run, yarn),
  enteredRoom(yarn) {
    Object.assign(yarn, createYarn())
  },
}
