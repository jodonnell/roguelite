import { clamp } from "@/src/sim/between"
import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import {
  around,
  farOf,
  isInside,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

/** Each sleeper is so many cells long. */
export const LONG = 3
/** From one yawn to that of the next in the row. */
const CATCHES_STEPS = 14
/** How long a mouth opens, and for how long it snaps. */
const YAWN_STEPS = 44
const SNAP_STEPS = 18
const HASTE_STEPS = 22
/** They have to be asleep for so long before they yawn again. */
const SLEEP_STEPS = 24
const REST_STEPS = 40
export const HIGH = 80
const SEAM = 8
const PILLOW = 40

export const sleepersIn = ({ plan }: Pick<Trap, "plan">) =>
  Math.floor(plan.columns / LONG)

/** For how long a sleeper has yawned. Before that, it is less than 0. */
const yawnOf = ({ count, goal }: Trap, i: number) =>
  count - Math.abs(i - goal) * CATCHES_STEPS

const isSnapping = (trap: Trap, i: number) => {
  const since = yawnOf(trap, i) - YAWN_STEPS
  return since >= 0 && since < SNAP_STEPS
}

/** How far a mouth is open, from 0 to 1, and for how long it has snapped, if it has. */
export const mouthOf = (trap: Trap, i: number) => {
  const isAwake = trap.mood === "windup" || trap.mood === "strike"
  const yawned = isAwake ? yawnOf(trap, i) : -1
  if (yawned < 0) return { open: 0, snapped: null }
  if (yawned < YAWN_STEPS) return { open: yawned / YAWN_STEPS, snapped: null }
  const snapped = yawned - YAWN_STEPS
  return { open: 0, snapped: snapped < SNAP_STEPS ? snapped : null }
}

const begin = (trap: Trap, run: Run, x: number, from = 0) => {
  const i = Math.floor((x - trap.box.left) / (LONG * CELL))
  trap.goal = clamp(i, 0, sleepersIn(trap) - 1)
  trap.count = from
  const at = trap.box.left + (trap.goal + 0.5) * LONG * CELL
  turnTo(trap, run, "windup", from, { x: at, y: trap.box.bottom })
}

/** The next row in the room catches it, from its end that is nearer. */
const passOn = (trap: Trap, run: Run) => {
  const next = run.rooms[run.at].traps.find(
    ({ kind, id }) => kind === trap.kind && id > trap.id,
  )
  if (next?.mood !== "idle") return
  begin(
    next,
    run,
    clamp((trap.box.left + trap.box.right) / 2, next.box.left, next.box.right),
  )
}

/**
 * A row of stone sleepers with their mouths up. Whoever treads on one has it yawn, and
 * yawning is catching: it goes along the row both ways, and each mouth snaps shut. So
 * one runs ahead of it, or jumps it. `goal` is who began, and `count` since when.
 */
export const yawn: TrapKind = {
  name: "Catching Yawn",
  damage: 12,
  foeDamage: 26,
  windup: YAWN_STEPS,
  tosses: 12,
  act(trap, run) {
    const { hero } = run
    const { mood, moodSteps, box } = trap
    const all = Array.from({ length: sleepersIn(trap) }, (_, i) => i)
    trap.count += 1
    switch (mood) {
      case "idle": {
        const isOn =
          isInside(run, box) && hero.isGrounded && hero.y === box.bottom
        if (moodSteps > SLEEP_STEPS && isOn) begin(trap, run, hero.x)
        break
      }
      case "windup":
        if (trap.count < YAWN_STEPS) break
        turnTo(trap, run, "strike", 0, {
          x: box.left + (trap.goal + 0.5) * LONG * CELL,
          y: box.bottom,
        })
        break
      case "strike":
        if (all.some((i) => yawnOf(trap, i) < YAWN_STEPS + SNAP_STEPS)) break
        turnTo(trap, run, "rest")
        passOn(trap, run)
        break
      case "rest":
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  harms(trap) {
    const { box } = trap
    return Array.from({ length: sleepersIn(trap) }, (_, i) => i)
      .filter((i) => isSnapping(trap, i))
      .map((i) => ({
        left: box.left + i * LONG * CELL + SEAM,
        right: box.left + (i + 1) * LONG * CELL - SEAM,
        top: box.bottom - HIGH,
        bottom: box.bottom,
      }))
  },
  /** The alarm clock of the row, which wakes the end that is nearer. */
  handles(trap): Box[] {
    const { x, y } = farOf(trap)
    return trap.plan.far ? [around(x, y, PILLOW)] : []
  },
  onBlow(trap, run) {
    if (trap.mood === "idle" || trap.mood === "rest")
      begin(trap, run, farOf(trap).x, YAWN_STEPS - HASTE_STEPS)
    return true
  },
}
