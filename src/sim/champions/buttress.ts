import { isLedgeAhead } from "@/src/sim/body"
import {
  FALL_SPEED,
  LANDS,
  STRIKE_STEPS,
  WINDUP_STEPS,
} from "@/src/sim/foes/buttress"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, isStoneAt } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Champion } from "./champion"

const BANGS = 3
/** After the first, it goes up again sooner. */
export const AGAIN_STEPS = 48

/** A stone hangs loose for so long before it falls. */
const LOOSE_STEPS = 42
const STONE = { look: "masonry", size: 70, damage: 14, gravity: 0.6 } as const
/** How far before its horns the first one falls, and how much farther the next. */
const FIRST = 2 * CELL
const FARTHER = 2.5 * CELL
/** The ceiling is looked for this high up. If it is higher, stones come from there. */
const CEILING = 16

const ceilingOver = (run: Run, x: number, y: number) => {
  const { grid } = run.rooms[run.at]
  const column = Math.floor(x / CELL)
  const row = Math.floor(y / CELL) - 1
  for (let up = 1; up < CEILING; up += 1) {
    if (cellAt(grid, column, row - up) === "solid") return (row - up + 1) * CELL
  }
  return (row - CEILING + 1) * CELL
}

/** Its bang has gone through all of the roof, and a stone comes loose before it. */
const shakeLoose = (foe: Foe, run: Run, beat: number) => {
  const { grid } = run.rooms[run.at]
  const far = foe.width / 2 + FIRST + beat * FARTHER
  const x = foe.x + foe.facing * far
  if (isStoneAt(grid, x, foe.y - CELL)) return
  const y = ceilingOver(run, x, foe.y) + STONE.size
  launch(run, { ...STONE, x, y, vx: 0, vy: 0, waits: LOOSE_STEPS })
}

/**
 * It rears and comes down three times, and the ceiling falls before it, farther and
 * farther away. Behind it nothing happens, and then its horns are stuck for long.
 */
export const buttress: Champion = {
  name: "Old Cornerstone",
  greeting: "I carry this castle. Alone. Every day.",
  // It still gets under what is six cells up.
  size: 1.12,
  crown: 24,
  health: 3,
  chances: 2,
  gold: 50,
  trick: {
    windupSteps: WINDUP_STEPS,
    againSteps: AGAIN_STEPS,
    restSteps: 150,
    prepare(foe) {
      foe.behindSteps = 0
      foe.vx = 0
    },
    strike(foe, run) {
      const { grid } = run.rooms[run.at]
      const beat = foe.reign?.beat ?? 0
      const isFalling =
        foe.moodSteps < LANDS && !isLedgeAhead(foe, grid, foe.facing)
      foe.vx = isFalling ? foe.facing * FALL_SPEED : 0
      if (foe.moodSteps === LANDS) {
        const x = foe.x + (foe.facing * foe.width) / 2
        run.events.push({ type: "thud", x, y: foe.y })
        shakeLoose(foe, run, beat)
      }
      if (foe.moodSteps < STRIKE_STEPS) return "on"
      return beat < BANGS - 1 ? "again" : "done"
    },
  },
}
