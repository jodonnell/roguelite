import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play } from "@/test/sim/play"
import { apart, EMPTY, HALL, lostBy, wield } from "./wield"

const ringOf = (run: Run) => craftIn(run.hero, "chandelier")
const speedOf = (run: Run) => Math.abs(ringOf(run).spin)
const EVERY = 16
/** Pushes it again and again, this many times. */
const push = (run: Run, times: number, keys = {}) =>
  Array.from({ length: times }, () => [
    ...play(run, { attack: true, ...keys }, 1),
    ...play(run, keys, EVERY - 1),
  ]).flat()

describe("the runaway chandelier", () => {
  it("goes round, and faster with each push, up to a point", () => {
    const run = wield("chandelier", EMPTY)
    push(run, 1)
    const slow = speedOf(run)
    push(run, 3)
    const fast = speedOf(run)
    push(run, 20)
    const fastest = speedOf(run)
    push(run, 5)
    expect(slow).toBeGreaterThan(0)
    expect(fast).toBeGreaterThan(1.5 * slow)
    expect(speedOf(run)).toBeCloseTo(fastest, 1)
  })

  it("goes on by itself for a while, and comes to rest", () => {
    const run = wield("chandelier", EMPTY)
    push(run, 6)
    let turned = 0
    play(run, {}, 60, () => {
      const { angle, wasAngle } = ringOf(run)
      turned += Math.abs(angle - wasAngle)
      return false
    })
    expect(turned).toBeGreaterThan(Math.PI)
    play(run, {}, 1200)
    expect(speedOf(run)).toBe(0)
  })

  it("is slow to turn: a push the other way only brakes it", () => {
    const run = wield("chandelier", EMPTY)
    push(run, 6)
    const way = Math.sign(ringOf(run).spin)
    push(run, 1, { left: true })
    expect(Math.sign(ringOf(run).spin)).toBe(way)
    push(run, 8, { left: true })
    expect(Math.sign(ringOf(run).spin)).toBe(-way)
  })

  it("hits on both sides without another push, harder the faster it is", () => {
    const lost = (times: number, gap: number) => {
      const run = wield("chandelier", HALL)
      const foe = apart(run, 5000)
      push(run, times)
      foe.x = run.hero.x + gap
      foe.heldSteps = 10_000
      const events = play(run, {}, 60)
      const [hit] = events.filter(({ type }) => type === "foeHit")
      return hit?.type === "foeHit" ? hit.damage : 0
    }
    expect(lost(5, 170)).toBeGreaterThan(0)
    expect(lost(5, -170)).toBeGreaterThan(0)
    expect(lost(6, 170)).toBeGreaterThan(lost(2, 170))
    expect(lost(6, 400)).toBe(0)
  })

  it("loses speed by what it hits", () => {
    const [free, met] = [wield("chandelier", HALL), wield("chandelier", HALL)]
    for (const run of [free, met]) {
      const foe = apart(run, 5000)
      push(run, 6)
      if (run === met) foe.x = run.hero.x + 170
      foe.heldSteps = 10_000
      play(run, {}, 50)
    }
    expect(lostBy(met)).toBeGreaterThan(0)
    expect(speedOf(met)).toBeLessThan(speedOf(free))
  })

  it("never gets into a wall, which only takes some of its speed", () => {
    const run = wield("chandelier", EMPTY)
    run.hero.x = 3 * CELL
    const events = push(run, 6)
    const what = events.map((event) => event.type === "craft" && event.what)
    expect(what).toContain("wall")
    expect(speedOf(run)).toBeGreaterThan(0)
    const hits = events.flatMap((event) =>
      event.type === "craft" && event.what === "wall" ? [event.x] : [],
    )
    for (const x of hits) expect(x).toBeGreaterThan(CELL)
  })

  it("carries the hero as it falls, once it goes round fast", () => {
    const fall = (times: number) => {
      const run = wield("chandelier", EMPTY)
      push(run, times)
      run.hero.y -= 4 * CELL
      run.hero.isGrounded = false
      const { step } = run
      play(run, {}, 200, ({ hero }) => hero.isGrounded)
      return run.step - step
    }
    expect(fall(12)).toBeGreaterThan(fall(0))
  })
})
