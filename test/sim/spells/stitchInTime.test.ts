import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import {
  cast,
  castNext,
  deedsOf,
  EMPTY,
  holding,
  LONG_HEALTH,
  quietFoe,
  thingsOf,
} from "./cast"

const isSewn = (run: Run) => thingsOf(run, "sewn").length > 0
const lossOf = ({ health }: { health: number }) => LONG_HEALTH - health

/** Foes of these kinds, four cells apart, all on one thread. */
const sewn = (...kinds: FoeName[]) => {
  const run = holding("stitchInTime", EMPTY)
  const { x, y } = run.hero
  const foes = kinds.map((kind, i) =>
    createFoe(kind, 5 + i, x + (3 + i * 4) * CELL, y),
  )
  quietFoe(run, ...foes)
  cast(run)
  playUntil(run, isSewn)
  play(run, {}, 30)
  return { run, foes }
}

describe("A Stitch in Time", () => {
  it("sews foes together: what hurts one hurts the others", () => {
    const { run, foes } = sewn("candleback", "candleback", "candleback")
    const before = foes.map(lossOf)
    hurtFoe(run, foes[1], 100, 1)
    play(run, {}, 30)
    const lost = foes.map((foe, i) => lossOf(foe) - before[i])
    expect(lost[1]).toBeCloseTo(100)
    expect(lost[0]).toBeGreaterThan(20)
    expect(lost[0]).toBeLessThan(100)
    expect(lost[2]).toBeCloseTo(lost[0])
  })

  it("goes on for the others when one has fallen", () => {
    const { run, foes } = sewn("candleback", "candleback")
    foes[0].health = 50
    play(run, {}, 1)
    const before = lossOf(foes[1])
    hurtFoe(run, foes[0], 1000, 1)
    play(run, {}, 30)
    // It can't pass on more than there was.
    expect(lossOf(foes[1]) - before).toBeGreaterThan(0)
    expect(lossOf(foes[1]) - before).toBeLessThan(50)
  })

  it("sews one that is alone to its own shadow", () => {
    const { run, foes } = sewn("tollcrab")
    const before = lossOf(foes[0])
    hurtFoe(run, foes[0], 100, 1)
    play(run, {}, 60)
    expect(lossOf(foes[0]) - before).toBeGreaterThan(110)
    expect(lossOf(foes[0]) - before).toBeLessThan(200)
  })

  it("holds all of them still in one picture", () => {
    const { run, foes } = sewn("candleback", "candleback")
    castNext(run, "stillLife")
    playUntil(run, () => foes[0].heldSteps > 0)
    play(run, {}, 2)
    expect(foes[1].heldSteps).toBeGreaterThan(0)
  })

  it("flings all of them up from one cabbage", () => {
    const { run, foes } = sewn("candleback", "candleback")
    castNext(run, "springCabbage")
    playUntil(run, () => thingsOf(run, "grown").length > 0)
    foes[0].x = thingsOf(run, "grown")[0].x
    playUntil(run, () => foes.every(({ y }) => y < run.hero.y - 2 * CELL))
  })

  it("comes undone in the end", () => {
    const { run } = sewn("candleback", "candleback")
    playUntil(run, ({ conjured }) => conjured.length === 0)
  })

  it("costs nothing if there is nobody to sew", () => {
    expect(deedsOf(cast(holding("stitchInTime", EMPTY)))).toEqual(["failed"])
  })
})
