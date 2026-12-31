import { type Body, type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { bounce, isPlunging } from "@/src/sim/hero"
import type { Grid } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { floorUnder } from "./ground"
import { lay, tellOf, type Trinket } from "./trinket"

/** How far the fire gets to each side, and how high. */
export const FIRE_REACH = 110
const FIRE_HEIGHT = 74
export const FIRE_STEPS = 210
const BURNS_EVERY = 21
const BURN = 3

/** How high the floor is under a part of the fire: it follows slopes. */
export const groundOfFire = (
  grid: Grid,
  fire: Readonly<{ x: number; y: number }>,
  x: number,
): number => walkTo(grid, fire, x) ?? fire.y

/** Burns a foe that goes on with what it does: fire doesn't stop anybody. */
const burn = (run: Run, foe: Foe) => {
  const { vx, vy, mood, moodSteps, stunSteps } = foe
  // Fire gets in from behind, where nobody has a guard.
  if (kindOf(foe.kind).guards?.(foe, run, foe.facing)) return
  const { freeze } = run
  hurtFoe(run, foe, BURN, foe.facing, { kind: "knack" })
  if (foe.health <= 0) return
  run.freeze = freeze
  Object.assign(foe, { vx, vy, mood, moodSteps, stunSteps })
}

/**
 * It is lobbed, and burns on the floor where it comes down. What stands in it burns,
 * and a plunge into it is thrown up again by the hot air.
 */
export const flame: Trinket = {
  name: "Flame",
  speed: 18,
  gravity: 0.55,
  up: 5.5,
  size: 40,
  damage: 4,
  lasts: 120,
  meets(run, things, one, what) {
    // Off a wall it falls down in front of it.
    const x = what === "wall" ? one.wasX : one.x
    const y = what === "wall" ? one.wasY : one.y
    const floor = floorUnder(run, { x, y: y - one.height / 2 })
    if (floor !== null) lay(things, "flame", x, floor)
    tellOf(run, "flame", 0.2, { x, y: floor ?? y })
    return false
  },
  lies: {
    steps: FIRE_STEPS,
    step(run, _, { x, y, age }) {
      const { hero, stats, events } = run
      const { grid, foes } = run.rooms[run.at]
      const isIn = (body: Body) => {
        const far = Math.max(-FIRE_REACH, Math.min(FIRE_REACH, body.x - x))
        const ground = groundOfFire(grid, { x, y }, x + far)
        const fire: Box = {
          left: x - FIRE_REACH,
          right: x + FIRE_REACH,
          top: ground - FIRE_HEIGHT,
          bottom: ground + 4,
        }
        return overlaps(fire, boxOf(body))
      }
      if (isPlunging(hero) && isIn(hero)) {
        bounce(hero, stats, events)
      }
      if (age % BURNS_EVERY !== 0) return true
      for (const foe of foes) if (isIn(foe)) burn(run, foe)
      return true
    },
  },
}
