import { boxOf, middleOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { startMove } from "@/src/sim/hero"
import { letGo, isWhirled } from "./lift"
import { foeBehind } from "@/src/sim/feller"
import {
  type Bee,
  type BeekeeperKnack,
  hasHoney,
  lick,
  setTask,
  tell,
} from "./bee"

/*
 * Bees that have settled at home throw themselves between their keeper and a blow. Those
 * that it knocks out lie there until she picks them up. But if there is honey of hers on
 * whoever struck, they can smell who it was, and go for it as one.
 */

/** So many make a wall. With fewer that have settled she has to look out for herself. */
export const BEES_TO_GUARD = 3
/** Who has just come home still buzzes about, so whoever never rests goes without them. */
export const SETTLE_STEPS = 60
const SAFE_STEPS = 40
const GUARD_FREEZE = 6
const DOWN_STEPS = 270
/** They can't be caught before they lie somewhere. */
const TUMBLE_STEPS = 16
const GRAVITY = 1

/** In the hall of a lord, all that falls or swings is his doing. */
const lordBehind = (
  state: BeekeeperKnack,
  run: Run,
  by: Harm["by"],
): Foe | undefined => {
  const isOfHall = by === "other" || (typeof by === "object" && "piece" in by)
  if (!isOfHall) return undefined
  return run.rooms[run.at].foes.find(
    ({ id, kind }) => kindOf(kind).isBoss && hasHoney(state, run.step, id),
  )
}

/** Tells whether they know who it was. That takes all the honey there is on it. */
const rouse = (
  state: BeekeeperKnack,
  run: Run,
  all: readonly Bee[],
  { by }: Harm,
): boolean => {
  const foe = foeBehind(run, by) ?? lordBehind(state, run, by)
  if (!foe || !hasHoney(state, run.step, foe.id)) return false
  lick(state, foe)
  for (const bee of state.bees) {
    if (bee.task === "sting" && bee.foe === foe.id) setTask(bee, "home")
  }
  for (const bee of all) {
    setTask(bee, "out")
    Object.assign(bee, { foe: foe.id, isCross: true })
  }
  tell(run, "roused", middleOf(run.hero), 0.3)
  return true
}

/** Those that would throw themselves in the way now. The ones that carry her are home too. */
export const settledIn = ({ bees, lift }: BeekeeperKnack): Bee[] =>
  bees.filter(
    ({ task, taskSteps }) =>
      taskSteps >= SETTLE_STEPS &&
      (task === "home" || (task === "carry" && lift?.foe === null)),
  )

export const guard = (state: BeekeeperKnack, run: Run, harm: Harm): boolean => {
  const { hero } = run
  if (isWhirled(state) && harm.by !== "spikes") return true
  const settled = settledIn(state)
  // What she runs into herself, nobody can keep from her.
  if (harm.by === "spikes" || settled.length < BEES_TO_GUARD) return false
  // Who carries her lets go of her for it.
  if (state.lift?.foe === null) {
    letGo(state)
    startMove(hero, "free")
  }
  const all = settled.slice(0, BEES_TO_GUARD)
  if (!rouse(state, run, all, harm)) {
    const away = hero.x < harm.fromX ? -1 : 1
    all.forEach((bee, i) => {
      setTask(bee, "down")
      bee.vx = away * (5 + i * 3)
      bee.vy = -11 + i * 2
    })
  }
  hero.safeSteps = SAFE_STEPS
  run.freeze = Math.max(run.freeze, GUARD_FREEZE)
  tell(run, "guard", middleOf(hero), 0.3)
  return true
}

/** The shelf that it comes down on in this step, if there is one. */
const shelfUnder = (run: Run, bee: Bee): number | null => {
  const { grid } = run.rooms[run.at]
  const row = Math.ceil(bee.y / CELL)
  const isPast = bee.vy > 0 && bee.y + bee.vy >= row * CELL
  if (!isPast || !isThin(cellAt(grid, Math.floor(bee.x / CELL), row))) {
    return null
  }
  return row * CELL
}

export const lie = (run: Run, bee: Bee) => {
  const { grid } = run.rooms[run.at]
  const isStone = (x: number, y: number) => isStoneAt(grid, x, y)
  if (isStone(bee.x, bee.y)) {
    // It lies on top of what it fell into.
    if (!isStone(bee.x, bee.y - CELL)) {
      while (isStone(bee.x, bee.y - 1)) bee.y -= 1
    }
    bee.vx = 0
    bee.vy = 0
  } else {
    bee.vy += GRAVITY
    if (isStone(bee.x + bee.vx, bee.y - bee.height)) bee.vx *= -0.4
    bee.x += bee.vx
    const shelf = shelfUnder(run, bee)
    bee.y = shelf ?? bee.y + Math.min(bee.vy, CELL / 3)
    if (shelf !== null) {
      bee.vx = 0
      bee.vy = 0
    }
  }
  const isFound =
    bee.taskSteps > TUMBLE_STEPS && overlaps(boxOf(bee), boxOf(run.hero))
  if (isFound) tell(run, "picked", middleOf(bee))
  if (isFound || bee.taskSteps > DOWN_STEPS) setTask(bee, "home")
}
