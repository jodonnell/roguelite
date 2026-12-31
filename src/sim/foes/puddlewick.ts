import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, patrol, seesHeroAhead, setMood } from "./foe"

const WADDLE_SPEED = 1.5
const SIGHT = 560
const IDLE_STEPS = 40
const WINDUP_STEPS = 44
const REST_STEPS = 80

const PUDDLES = 7
/** One more puddle after so many steps, this far from the last. */
const SPILL_EVERY = 5
const PUDDLE_STEP = 58
const PUDDLE_SIZE = 44
const PUDDLE_STEPS = 210

const placeOfPuddle = (foe: Foe, i: number) =>
  foe.x + foe.facing * (foe.width / 2 + PUDDLE_SIZE / 2 + i * PUDDLE_STEP)

const spill = (foe: Foe, run: Run, count: number) => {
  const { grid } = run.rooms[run.at]
  const x = placeOfPuddle(foe, count)
  // Wax runs along the floor: it doesn't get past where one place has none.
  const y = walkTo(grid, foe, x)
  if (y === null) return
  launch(run, {
    look: "puddle",
    size: PUDDLE_SIZE,
    damage: 16,
    gravity: 0,
    x,
    y,
    vx: 0,
    vy: 0,
    lasts: PUDDLE_STEPS,
  })
}

/** A candle melted out of shape. It tips over, and the floor burns for a while. */
export const puddlewick: FoeKind = {
  name: "Puddlewick",
  mark: "w",
  width: 78,
  height: 104,
  health: 30,
  weight: 1.6,
  touch: 16,
  gold: 11,
  // They come from above, while the floor burns.
  goesWith: ["overdue", "biter"],
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    switch (foe.mood) {
      case "idle":
        patrol(foe, grid, WADDLE_SPEED)
        if (foe.moodSteps > IDLE_STEPS && seesHeroAhead(foe, run, SIGHT)) {
          setMood(foe, "windup")
        }
        break
      case "windup":
        foe.vx = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike": {
        foe.vx = 0
        const count = foe.moodSteps / SPILL_EVERY - 1
        if (count >= PUDDLES) setMood(foe, "rest")
        else if (Number.isInteger(count)) spill(foe, run, count)
        break
      }
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
