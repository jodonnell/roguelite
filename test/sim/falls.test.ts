import { describe, expect, it } from "vitest"
import { crown } from "@/src/sim/champions/crown"
import { CELL, hasSpikes } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "./play"

/** Two roofs with nothing between them. */
const roofs = (foes = "") =>
  runIn(
    `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..@............${foes.padEnd(15, ".")}#
##########......################
##########......################
##########^^^^^^################
################################
`,
    { isHigh: true },
  )
const EDGE = 10 * CELL
const here = (run: Run) => run.rooms[run.at]
const walkOff = (run: Run) =>
  playUntil(run, () => run.events.some(({ type }) => type === "fellOff"), {
    right: true,
  })

describe("the edge of a roof", () => {
  it("costs who falls off some health, and not more than spikes do", () => {
    const run = roofs("m")
    const { health } = run.hero
    walkOff(run)
    expect(run.hero.health).toBeLessThan(health)
    expect(run.hero.health).toBeGreaterThan(health / 2)
  })

  it("has the hero back where it last stood firmly, and standing still", () => {
    const run = roofs("m")
    walkOff(run)
    const { x, y } = run.hero
    expect(x).toBeLessThan(EDGE)
    expect(x).toBeGreaterThan(EDGE - 4 * CELL)
    expect(y).toBe(7 * CELL)
    play(run, {}, 60)
    expect(run.hero.x).toBeCloseTo(x)
  })

  it("has the hero back also if nothing can hurt it", () => {
    const run = roofs("m")
    run.hero.safeSteps = 10_000
    const { health } = run.hero
    walkOff(run)
    expect(run.hero.health).toBe(health)
    expect(run.hero.x).toBeLessThan(EDGE)
  })

  it("costs nothing any more once the room is won, but is there still", () => {
    const run = roofs()
    const { health } = run.hero
    walkOff(run)
    expect(run.hero.health).toBe(health)
    expect(run.hero.x).toBeLessThan(EDGE)
  })

  it("is the end of any foe that comes over it, whatever its health", () => {
    for (const kind of ["rodomontade", "omnibus", "buttress"] as FoeName[]) {
      const run = roofs()
      const foe = createFoe(kind, 50, EDGE + 3 * CELL, 8 * CELL)
      here(run).foes.push(foe)
      const events = playUntil(run, () => !here(run).foes.includes(foe))
      expect(events.map(({ type }) => type)).toContain("foeFell")
      // It is shown how much that was, so it has to be a number that there is.
      const harms = events.flatMap((event) =>
        event.type === "foeHit" ? [event.damage] : [],
      )
      expect(harms.length).toBeGreaterThan(0)
      for (const harm of harms) expect(harm).toBeLessThan(1e4)
    }
  })

  it("lets the gold of whoever fell come back up", () => {
    const run = roofs("m")
    const foe = createFoe("omnibus", 50, EDGE + 3 * CELL, 8 * CELL)
    here(run).foes.push(foe)
    playUntil(run, () => !here(run).foes.includes(foe))
    expect(here(run).loot.length).toBeGreaterThan(0)
    play(run, {}, 240)
    const { grid, loot } = here(run)
    expect(loot.filter(({ x, y }) => hasSpikes(grid, x, x, y - 1))).toEqual([])
  })

  it("has a champion climb up again, hurt and dazed", () => {
    const run = roofs()
    const foe = crown(createFoe("omnibus", 50, 20 * CELL, 7 * CELL))
    here(run).foes.push(foe)
    Object.assign(foe, { x: EDGE + 3 * CELL, y: 9 * CELL })
    const { health } = foe
    playUntil(run, () => foe.health < health)
    expect(here(run).foes).toContain(foe)
    expect(foe.x).toBeGreaterThan(EDGE + 6 * CELL)
  })

  it("takes nobody who flies", () => {
    const run = roofs()
    const foe = createFoe("biter", 50, EDGE + 3 * CELL, 9 * CELL + 20)
    here(run).foes.push(foe)
    play(run, {}, 20)
    expect(here(run).foes).toContain(foe)
  })

  it("is one a blow can throw somebody over", () => {
    const run = roofs()
    const foe = createFoe("slipsmith", 50, EDGE - 10, 7 * CELL)
    here(run).foes.push(foe)
    run.hero.x = EDGE - 110
    hurtFoe(run, foe, 1, 1, { push: 1 })
    playUntil(run, () => !here(run).foes.includes(foe), {}, 120)
  })
})
