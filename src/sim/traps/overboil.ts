import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { RISE_GRAVITY, startMove } from "@/src/sim/hero"
import { around, farOf, type Trap, type TrapKind, turnTo } from "./trap"

const IDLE_STEPS = 170
const WINDUP_STEPS = 90
const REST_STEPS = 60
/** After somebody has turned it off, it takes longer to boil again. */
const COOLED_STEPS = 420
/** How fast it rises and sinks, and for how long it stays up. */
const RISE = 2.6
const SINK = 4
const DRAIN = 9
const FULL_STEPS = 80
/** Whom it burns it spits out, to so high over its brim. */
const SPIT_OVER = 2.5 * CELL
/** Only what is deeper than this burns: a wet toe does no harm. */
const SKIN = 14
const TAP = 34

const isTurnedOff = ({ count }: Trap) => count < 0

/**
 * A pot that boils over, and fills the room below it with hot soup. One can climb
 * ahead of it, or turn off the tap. Whom it catches it burns once, and spits out. Then what was in there with the foes sinks.
 */
export const overboil: TrapKind = {
  name: "Overboil",
  damage: 10,
  foeDamage: 14,
  windup: WINDUP_STEPS,
  again: 50,
  tosses: 13,
  act(trap, run) {
    const { mood, moodSteps, box } = trap
    const high = box.bottom - box.top
    switch (mood) {
      case "idle":
        if (moodSteps >= (isTurnedOff(trap) ? COOLED_STEPS : IDLE_STEPS)) {
          trap.count = 0
          turnTo(trap, run, "windup")
        }
        break
      case "windup":
        if (moodSteps < WINDUP_STEPS) break
        trap.way = 1
        trap.count = 0
        turnTo(trap, run, "strike")
        break
      case "strike":
        if (trap.way > 0) {
          trap.at = Math.min(high, trap.at + RISE)
          if (trap.at === high) trap.count += 1
          if (trap.count > FULL_STEPS) trap.way = -1
          break
        }
        trap.at = Math.max(0, trap.at - (isTurnedOff(trap) ? DRAIN : SINK))
        if (trap.at === 0) turnTo(trap, run, "rest")
        break
      case "rest":
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  // It is faster than any climber, so nobody has to fight their way up through it.
  onCatch({ box }, { hero, stats }) {
    if (stats.dashIsSafe && hero.move === "dash") return
    if (hero.move === "plunge") startMove(hero, "free")
    const high = Math.max(0, hero.y - box.top + SPIT_OVER)
    hero.vy = -Math.sqrt(2 * RISE_GRAVITY * stats.gravity * high)
    hero.isGrounded = false
    hero.isJumping = false
  },
  harms: ({ box, at }) =>
    at > SKIN ? [{ ...box, top: box.bottom - at + SKIN }] : [],
  handles(trap): Box[] {
    const { x, y } = farOf(trap)
    return [around(x, y, TAP)]
  },
  onBlow(trap, run) {
    if (trap.mood === "strike") {
      trap.way = -1
      trap.count = -1
    } else if (trap.mood === "windup" || !isTurnedOff(trap)) {
      turnTo(trap, run, "idle")
      trap.count = -1
    }
    return true
  },
  states: ({ plan }) => [
    (grid) => {
      const { column, row, columns, rows } = plan
      for (const cells of grid.slice(row, row + rows)) {
        for (let at = column; at < column + columns; at += 1) {
          if (cells[at] !== "solid") cells[at] = "spikes"
        }
      }
    },
  ],
}
