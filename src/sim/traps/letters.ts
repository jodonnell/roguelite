import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  around,
  isInside,
  tell,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

const WINDUP_STEPS = 64
const REST_STEPS = 34
const SPEED = 11
/** So many fly in a row, this far behind each other. */
export const LETTERS = 7
const APART = 62
const HALF = 24
/** One that is struck has a little money in it, as letters from aunts do. */
const MONEY = 6
const MOST_PAID = 12

/** Its row now: from where to where, how many have paid, and those struck in this flight. */
const rowOf = ({ order, box }: Pick<Trap, "order" | "box">) => {
  const [from = box.left, to = box.right, paid = 0, ...gone] = order
  return { from, to, paid, gone }
}

/** From wall to wall, at the height where it flies. */
export const pathOf = (trap: Pick<Trap, "order" | "box">) => {
  const { from, to } = rowOf(trap)
  return { from, to }
}

/** How far the letter of this number is, and whether it is still on its way. */
export const letterAt = (
  trap: Pick<Trap, "order" | "box" | "way" | "goal">,
  at: number,
  which: number,
) => {
  const { from, to, gone } = rowOf(trap)
  const far = at - which * APART
  return {
    x: trap.way > 0 ? from + far : to - far,
    y: trap.goal,
    flies: far > HALF && far < to - from - HALF && !gone.includes(which),
  }
}

const flying = (trap: Trap) =>
  trap.mood !== "strike"
    ? []
    : Array.from({ length: LETTERS }, (_, which) => ({
        which,
        ...letterAt(trap, trap.at, which),
      })).filter(({ flies }) => flies)

/** Where there are letters in the air now. */
export const lettersOf = (trap: Trap): readonly Box[] =>
  flying(trap).map(({ x, y }) => around(x, y, HALF))

/** Up to the next stone to this side of the hero, as high up as it is. */
const wallFrom = (trap: Trap, run: Run, way: 1 | -1) => {
  const { box, goal } = trap
  const row = run.rooms[run.at].grid[Math.floor(goal / CELL)]
  let column = Math.floor(run.hero.x / CELL)
  while (row[column + way] !== undefined && row[column + way] !== "solid")
    column += way
  return way > 0
    ? Math.min(box.right, (column + 1) * CELL)
    : Math.max(box.left, column * CELL)
}

const aim = (trap: Trap, run: Run) => {
  const { hero } = run
  const { top, bottom } = trap.box
  trap.goal = Math.max(
    top + HALF,
    Math.min(bottom - HALF, hero.y - hero.height / 2),
  )
  trap.way = trap.way > 0 ? -1 : 1
  trap.at = trap.wasAt = 0
  const { paid } = rowOf(trap)
  trap.order = [wallFrom(trap, run, -1), wallFrom(trap, run, 1), paid]
}

/**
 * Letters that nobody answered. They rustle in the row of nests that is as high up as the
 * hero, and then all of that row flies across. Who goes up or down meanwhile is out of
 * their way, and a blow opens one.
 */
export const letters: TrapKind = {
  name: "The Unanswered",
  damage: 9,
  foeDamage: 16,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps } = trap
    const { from, to } = rowOf(trap)
    const nest = { x: trap.way > 0 ? from : to, y: trap.goal }
    switch (mood) {
      case "idle":
        if (moodSteps < 0 || !isInside(run, trap.box)) break
        aim(trap, run)
        turnTo(trap, run, "windup", 0, {
          x: pathOf(trap)[trap.way > 0 ? "from" : "to"],
          y: trap.goal,
        })
        break
      case "windup":
        if (moodSteps >= WINDUP_STEPS) turnTo(trap, run, "strike", 0, nest)
        break
      case "strike":
        trap.at += SPEED
        if (trap.at - (LETTERS - 1) * APART < to - from) break
        turnTo(trap, run, "rest", 0, nest)
        break
      case "rest":
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle", 0, nest)
        break
    }
  },
  harms: lettersOf,
  handles: lettersOf,
  onBlow(trap, run, { handle }) {
    const letter = flying(trap)[handle]
    if (!letter) return false
    trap.order.push(letter.which)
    const { paid } = rowOf(trap)
    if (paid >= MOST_PAID) return true
    trap.order[2] = paid + 1
    scatterGold(run, MONEY, letter.x, letter.y)
    tell(trap, run, "prize", letter)
    return true
  },
}
