import type { Box } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import { isInside, tell, type Trap, type TrapKind, turnTo } from "./trap"

const CALM_STEPS = 30
const WINDUP_STEPS = 44
const HASTE_STEPS = 16
const REST_STEPS = 150
/** A little slower than the slowest hero runs. */
const FALL_SPEED = 6.8
/** It hurries by as much as this while the hero is far ahead of it. */
const HURRY = 9
/** From here on it is at the heels of whoever runs, and hurries no more. */
const HEELS = 260
const FAR_AHEAD = 200
/** A hero this far in has books falling behind it. */
const DEEP = 190
/** A book that falls hurts a little behind its foot, and as far ahead as it is high. */
const BEHIND = 26
const AHEAD = 84
const HIGH = 140

const widthOf = ({ box }: Trap) => box.right - box.left

/** How far it comes down in a step. A long row is a race that way, and a fair one. */
const speedOf = ({ box, at, way }: Trap, run: Run) => {
  const start = way > 0 ? box.left : box.right
  const ahead = (run.hero.x - start) * way - at
  const part = Math.max(0, Math.min(1, (ahead - HEELS) / FAR_AHEAD))
  return FALL_SPEED + HURRY * part
}

/**
 * A row of books, each higher than a hero. When somebody is well past the first, it
 * tips, and all of them come down one by one behind him. A swing tips them ahead.
 */
export const tomes: TrapKind = {
  name: "Tumbling Tomes",
  damage: 14,
  foeDamage: 28,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps, box } = trap
    switch (mood) {
      case "idle": {
        const { x } = run.hero
        const isDeep = Math.min(x - box.left, box.right - x) > DEEP
        if (moodSteps < CALM_STEPS || !isInside(run, box) || !isDeep) break
        // Those that he has just come by.
        trap.way = x - box.left < box.right - x ? 1 : -1
        trap.goal = 0
        trap.at = 0
        turnTo(trap, run, "windup")
        break
      }
      case "windup":
        if (moodSteps >= WINDUP_STEPS) {
          const x = (trap.way > 0 ? box.left : box.right) + trap.way * trap.at
          turnTo(trap, run, "strike", 0, { x, y: box.bottom - 70 })
        }
        break
      case "strike":
        trap.at += speedOf(trap, run)
        if (trap.at >= widthOf(trap)) turnTo(trap, run, "rest")
        break
      case "rest":
        if (moodSteps < REST_STEPS) break
        trap.at = trap.goal = 0
        turnTo(trap, run, "idle")
        break
    }
  },
  /** `at` is how far the row has come down, from the side it began at. */
  harms({ box, at, way }) {
    const [from, to] = [at - BEHIND, at + AHEAD]
    const start = way > 0 ? box.left : box.right
    const [a, b] = [start + way * from, start + way * to].sort((p, q) => p - q)
    return [
      {
        left: Math.max(box.left, a),
        right: Math.min(box.right, b),
        top: box.bottom - HIGH,
        bottom: box.bottom,
      },
    ]
  },
  handles: ({ mood, box }): Box[] =>
    mood === "idle" ? [{ ...box, top: box.bottom - HIGH }] : [],
  onBlow(trap, run, { direction, isPlunge }) {
    if (isPlunge) return false
    const { hero, stats } = run
    const { box } = trap
    const tip = hero.x + direction * Math.min(stats.reach, AHEAD + BEHIND)
    const at = direction > 0 ? tip - box.left : box.right - tip
    if (at > widthOf(trap)) return false
    trap.way = direction
    trap.at = trap.goal = Math.max(0, at)
    turnTo(trap, run, "windup", WINDUP_STEPS - HASTE_STEPS)
    tell(trap, run, "blow", { x: tip, y: hero.y - hero.height / 2 })
    // They give way, so it is no blow that throws one back.
    return false
  },
}
