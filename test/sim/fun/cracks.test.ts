import { describe, expect, it } from "vitest"
import { CRACK_LASTS, harmOfBreak } from "@/src/sim/fun/cracks"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { cracksOf, foesIn, press, trying } from "./play"

const TOUGH = 10_000

/** Hits it with the hero's own weapon until there are so many cracks. */
const crackAll = (run: Run, count: number) => {
  const [foe] = foesIn(run)
  const { x, y } = foe
  const { x: stand, y: floor } = run.hero
  for (let i = 0; i < 2400 && cracksOf(run).cracks.length < count; i += 1) {
    Object.assign(foe, { x, y, health: TOUGH, heldSteps: 9 })
    run.hero.health = run.stats.health
    // A kick throws the horse far off, and it comes back.
    if (i % 60 === 0) Object.assign(run.hero, { x: stand, y: floor, facing: 1 })
    press(run, { attack: i % 30 < 15 })
  }
  expect(cracksOf(run).cracks.length).toBeGreaterThanOrEqual(count)
}

const names = Object.keys(heroes) as HeroName[]

describe("the window", () => {
  it.each(names)("cracks where a blow of this hero lands: %s", (hero) => {
    const run = trying("crack", hero, [["candleback", 110]])
    crackAll(run, 2)
  })

  it("cracks for each hero in a way of its own", () => {
    const looks = names.map((hero) => {
      const run = trying("crack", hero, [["candleback", 110]])
      crackAll(run, 1)
      const [{ lines }] = cracksOf(run).cracks
      return lines.map((line) => line.length).join()
    })
    expect(new Set(looks).size).toBeGreaterThan(names.length / 2)
  })

  it("is whole again after a while", () => {
    const run = trying("crack", "bellguard", [["candleback", 110]])
    crackAll(run, 1)
    run.rooms[run.at].foes = []
    press(run, {}, CRACK_LASTS + 1)
    expect(cracksOf(run).cracks).toEqual([])
  })

  it("breaks where one dashes through a crack, and cuts who stands there", () => {
    const run = trying("crack", "bellguard", [["candleback", 110]])
    crackAll(run, 3)
    press(run, {}, 60)
    const [foe] = foesIn(run)
    Object.assign(foe, { health: TOUGH, stunSteps: 200, heldSteps: 200 })
    press(run, { dash: true }, 40)
    expect(foe.health).toBeLessThan(TOUGH)
    expect(cracksOf(run).broke).toBe(1)
  })

  it("stays whole where only few cracks are", () => {
    const run = trying("crack", "bellguard", [["candleback", 110]])
    crackAll(run, 1)
    press(run, {}, 60)
    press(run, { dash: true }, 40)
    expect(cracksOf(run).broke).toBe(0)
  })

  it("cuts harder, the more cracks hang together", () => {
    const run = trying("crack", "bellguard")
    expect(harmOfBreak(run, 5)).toBeGreaterThan(2 * harmOfBreak(run, 1))
  })
})
