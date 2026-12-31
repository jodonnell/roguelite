import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import {
  AIMED_STEPS,
  middleOfCircle,
  SWEEP_STEPS,
} from "@/src/sim/foes/circumspect"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#........@.....A...............#
################################
`
const compassOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => compassOf(run).mood
const farOf = (run: Run) => Math.abs(run.hero.x - compassOf(run).x)
const isSet = (run: Run) =>
  mood(run) === "windup" && compassOf(run).moodSteps > AIMED_STEPS
const isClosed = (run: Run) =>
  mood(run) === "strike" && compassOf(run).moodSteps > SWEEP_STEPS

/** The hero has gone this far to it, or from it, before the circle is closed. */
const closedWith = (cells: number) => {
  const run = runIn(ROOM)
  playUntil(run, () => isSet(run))
  run.hero.x = compassOf(run).x - cells * CELL
  playUntil(run, () => isClosed(run))
  return run
}

describe("the circumspect", () => {
  it("draws its circle right through whoever keeps the distance", () => {
    const run = runIn(ROOM)
    const { health } = run.hero
    playUntil(run, () => isClosed(run))
    expect(run.hero.health).toBeLessThan(health)
  })

  it("does nothing to who has come nearer, or gone away", () => {
    for (const cells of [2, 12]) {
      const run = closedWith(cells)
      expect(run.hero.health).toBe(bodyOf(run))
    }
  })

  it("keeps in who is in, and hurts who runs over the line", () => {
    const run = closedWith(2)
    playUntil(run, () => run.hero.health < bodyOf(run), { left: true }, 60)
    expect(farOf(run)).toBeGreaterThan(2 * CELL)
    expect(mood(run)).toBe("strike")
  })

  it("lets the line go after a while", () => {
    const run = closedWith(2)
    playUntil(run, () => mood(run) === "idle")
    play(run, { left: true }, 60)
    expect(run.hero.health).toBe(bodyOf(run))
  })

  it("is giddy once it has turned, and then easy to hurt", () => {
    const harm = (run: Run) => {
      const foe = compassOf(run)
      const { health } = foe
      hurtFoe(run, foe, 2, 1)
      return health - foe.health
    }
    const usual = harm(runIn(ROOM))
    expect(harm(closedWith(2))).toBeGreaterThan(usual)
  })

  it("loses its circle when it is hit", () => {
    const run = closedWith(2)
    hurtFoe(run, compassOf(run), 1, 1)
    play(run, {}, 1)
    expect(foes.circumspect.parts?.(compassOf(run))).toEqual([])
  })

  it("cuts its friends too, if they are on the line", () => {
    const run = closedWith(2)
    const foe = compassOf(run)
    run.hero.safeSteps = 1000
    const { x, y } = middleOfCircle(foe)
    const along = Math.sqrt(foe.aimX ** 2 - (foe.y - 30 - y) ** 2)
    const friend = createFoe("candleback", 9, x + along, foe.y)
    run.rooms[run.at].foes.push(friend)
    playUntil(run, () => friend.health < foes.candleback.health, {}, 5)
  })
})

/** What the hero of these runs has when nothing has hurt it. */
const bodyOf = (run: Run) => run.stats.health
