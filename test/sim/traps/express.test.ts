import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hitTraps, trapKind } from "@/src/sim/stepTraps"
import { carsOf, CARS } from "@/src/sim/traps/express"
import { play, playUntil } from "../play"
import { FLOOR, hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.express)
  putHero(run, trap.box.left - 60)
  run.hero.safeSteps = 0
  return { run, box: trap.box }
}
/** Hits one of its cars, wherever that is. */
const hitCar = (run: Run, car: number, direction: 1 | -1) => {
  const trap = trapIn(run)
  const box = trapKind("express").handles!(trap)[car]
  hitTraps(run, box, { direction, isPlunge: false, struck: [] })
}
const running = () => {
  const { run, box } = start()
  hitCar(run, 0, 1)
  playUntil(run, () => trapIn(run).mood === "strike")
  play(run, {}, 60)
  return { run, box }
}

describe("the express", () => {
  it("waits in its station until somebody stands on the line", () => {
    const { run, box } = start()
    play(run, {}, 400)
    expect(trapIn(run).mood).toBe("idle")
    putHero(run, box.left + 10 * CELL)
    playUntil(run, () => trapIn(run).mood === "strike")
    playUntil(run, isHurt)
  })

  it("goes round once, over all foes on the line, and is back in its station", () => {
    const { run, box } = start()
    const foe = putFoe(run, box.right - 4 * CELL, FLOOR * CELL, "dingle")
    const { health } = foe
    const [first] = carsOf(trapIn(run), trapIn(run).at)
    hitCar(run, 0, 1)
    playUntil(run, () => foe.health < health)
    playUntil(run, () => trapIn(run).mood === "rest")
    const [last] = carsOf(trapIn(run), trapIn(run).at)
    expect(last.x).toBeCloseTo(first.x)
    expect(last.y).toBeCloseTo(first.y)
    expect(isHurt(run)).toBe(false)
  })

  it("turns round when its front is struck", () => {
    const { run } = running()
    const { way } = trapIn(run)
    hitCar(run, way > 0 ? 0 : CARS - 1, -1)
    expect(trapIn(run).way).toBe(-way)
  })

  it("loses the silver from its wagons, but only so much of it", () => {
    const { run } = running()
    const lootNow = () => run.rooms[run.at].loot.length
    hitCar(run, 1, 1)
    const once = lootNow()
    expect(once).toBeGreaterThan(0)
    for (let i = 0; i < 12; i += 1) hitCar(run, 1, 1)
    const all = lootNow()
    expect(trapIn(run).isSpent).toBe(true)
    hitCar(run, 1, 1)
    expect(lootNow()).toBe(all)
  })
})
