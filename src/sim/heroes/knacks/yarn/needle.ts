import { acosOf } from "@/src/sim/angles"
import { middleOf } from "@/src/sim/body"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import { ownStats } from "@/src/sim/ringers"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { isInLunge, isOpen } from "./fencing"
import { isHeavy } from "./heavy"
import {
  farBetween,
  handOf,
  isSewn,
  type Needle,
  type Place,
  sew,
  tell,
  type Yarn,
} from "./yarn"

/** She throws a knitting needle, with the thread behind it. */
const SPEED = 36
const FAR_STEPS = 22
/** It is looked at so many times in a step, so that it goes through nothing. */
const LOOKS = 4
const BACK_SPEED = 52
const BACK_WITHIN = 60
/** It finds a foe that is this near to where she aims, as an angle. */
const FORGIVES = 0.34
const FOE_MARGIN = 10
/** What its point takes, as a part of a swing. */
const PRICK = 0.5
const DIAGONAL = Math.SQRT1_2

/** Which way she throws, by the keys that are held. */
const aimOf = ({ hero }: Run) => {
  const { up, down, left, right } = hero.held
  const isAside = left !== right
  if (up) {
    return isAside
      ? { x: hero.facing * DIAGONAL, y: -DIAGONAL }
      : { x: 0, y: -1 }
  }
  if (down && !hero.isGrounded)
    return { x: hero.facing * DIAGONAL, y: DIAGONAL }
  return { x: hero.facing, y: 0 }
}

/** The foe that is nearest to the way she aims, and which way that is. */
const targetOf = (run: Run, yarn: Yarn) => {
  const aim = aimOf(run)
  const hand = handOf(run)
  let best = FORGIVES
  let found: { foe: Foe; way: { x: number; y: number } } | null = null
  for (const foe of run.rooms[run.at].foes) {
    if (isSewn(yarn, foe)) continue
    const at = middleOf(foe)
    const far = farBetween(at, hand)
    if (far < 1 || far > SPEED * FAR_STEPS) continue
    const way = { x: (at.x - hand.x) / far, y: (at.y - hand.y) / far }
    const off = acosOf(Math.min(1, way.x * aim.x + way.y * aim.y))
    if (off >= best) continue
    best = off
    found = { foe, way }
  }
  return found
}

/** One of a pair, which only crashes if it is sewn to the other. */
const isOfPair = ({ kind }: Foe) => !!kindOf(kind).isTugged

/**
 * There is another one to be sewn to the only foe on the thread: that stands at her tip
 * already, so that a tug would do nothing for her, or it is one of a pair.
 */
export const isForNext = (run: Run, yarn: Yarn): boolean => {
  if (yarn.balls === 0 || yarn.knots.length !== 1) return false
  const { hero, stats } = run
  const sewn = foeWith(run, yarn.knots[0].foe)
  const isAtHand = (foe: Foe) => !isHeavy(foe) && isInLunge(hero, stats, foe)
  if (!sewn || !(isOfPair(sewn) || isAtHand(sewn))) return false
  const next = targetOf(run, yarn)
  return !!next && isOpen(run.rooms[run.at].grid, hero, next.foe)
}

export const throwNeedle = (run: Run, yarn: Yarn) => {
  // Helps a little.
  const way = targetOf(run, yarn)?.way ?? aimOf(run)
  const { x, y } = handOf(run)
  yarn.needle = {
    x,
    y,
    wasX: x,
    wasY: y,
    vx: way.x * SPEED,
    vy: way.y * SPEED,
    steps: 0,
    isBack: false,
    through: [],
  }
  yarn.isHeld = true
  tell(run, "throw", { x, y })
}

const isOn = (foe: Foe, { x, y }: Needle) =>
  boxesOf(foe).some(
    ({ left, right, top, bottom }) =>
      x > left - FOE_MARGIN &&
      x < right + FOE_MARGIN &&
      y > top - FOE_MARGIN &&
      y < bottom + FOE_MARGIN,
  )

/** Whether it is stuck in a wall, or in a platform that it has come up to. */
const isStuck = (run: Run, needle: Place, fromY: number) => {
  const { grid } = run.rooms[run.at]
  const column = Math.floor(needle.x / CELL)
  const row = Math.floor(needle.y / CELL)
  if (isStoneAt(grid, needle.x, needle.y)) return true
  const edge = Math.max(row, Math.floor(fromY / CELL))
  const hasCrossed = Math.floor(fromY / CELL) !== row
  return hasCrossed && isThin(cellAt(grid, column, edge))
}

/**
 * Where a needle would hold over her if she threw it now, or null. She swings from
 * there if she holds on.
 */
export const holdAbove = (run: Run, yarn: Yarn): Place | null => {
  if (!run.hero.held.up || yarn.balls === 0) return null
  // It would fly at that instead.
  if (targetOf(run, yarn)) return null
  const way = aimOf(run)
  const needle = handOf(run)
  for (let i = 1; i < (FAR_STEPS - 1) * LOOKS; i += 1) {
    const fromY = needle.y
    needle.x += (way.x * SPEED) / LOOKS
    needle.y += (way.y * SPEED) / LOOKS
    if (isStuck(run, needle, fromY)) return needle
  }
  return null
}

const reelIn = (run: Run, yarn: Yarn, needle: Needle) => {
  const hand = handOf(run)
  const far = farBetween(hand, needle)
  if (far < BACK_WITHIN) {
    yarn.needle = null
    return
  }
  needle.x += ((hand.x - needle.x) / far) * Math.min(far, BACK_SPEED)
  needle.y += ((hand.y - needle.y) / far) * Math.min(far, BACK_SPEED)
}

/** Wire goes through everybody, and holds on to the last if there is no wall. */
const isWire = ({ finds }: Run) => finds.has.includes("cheeseWire")

const holdOnToLast = (run: Run, yarn: Yarn, { through }: Needle) => {
  const last = foeWith(run, through.at(-1) ?? null)
  if (!last || last.isCopy || yarn.balls === 0) return
  yarn.needle = null
  sew(run, yarn, middleOf(last), last.id)
}

export const stepNeedle = (run: Run, yarn: Yarn) => {
  const { needle } = yarn
  if (!needle) return
  needle.wasX = needle.x
  needle.wasY = needle.y
  needle.steps += 1
  if (needle.isBack) {
    reelIn(run, yarn, needle)
    return
  }
  // Whatever it meets needs a ball, and a lunge may have taken the last one.
  needle.isBack = needle.steps >= FAR_STEPS || yarn.balls === 0
  if (needle.isBack) {
    holdOnToLast(run, yarn, needle)
    return
  }
  for (let i = 0; i < LOOKS; i += 1) {
    const { x, y } = needle
    needle.x += needle.vx / LOOKS
    needle.y += needle.vy / LOOKS
    const foe = run.rooms[run.at].foes.find(
      (one) =>
        isOn(one, needle) &&
        !isSewn(yarn, one) &&
        !needle.through.includes(one.id),
    )
    if (foe) {
      // It goes right through the copy of a page, which nothing holds in.
      const isStopped = !foe.isCopy && !isWire(run)
      if (isWire(run)) needle.through.push(foe.id)
      if (isStopped) {
        yarn.needle = null
        sew(run, yarn, middleOf(foe), foe.id)
      }
      const way = needle.vx === 0 ? run.hero.facing : needle.vx < 0 ? -1 : 1
      hurtFoe(run, foe, ownStats(run).damage * PRICK, way, { kind: "knack" })
      if (isStopped) return
    }
    if (isStuck(run, needle, y)) {
      yarn.needle = null
      sew(run, yarn, { x, y }, null)
      return
    }
  }
}
