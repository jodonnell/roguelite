import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const lordOf = (run: Run) => {
  const lord = run.rooms[run.at].foes.find(({ kind }) => kind === "dandelord")
  if (!lord) throw new Error("No lord here")
  return lord
}
const shotsOf = ({ shots }: Run, look: string) =>
  shots.filter((shot) => shot.look === look)
const isBald = (run: Run) =>
  lordOf(run).mood === "rest" && lordOf(run).attack === "blown"

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#..@.....${foes.dandelord.mark}.........#
####################
`
const FLOOR = 7 * CELL

describe("the dandelord", () => {
  it("throws its seeds all around after it has taken a breath", () => {
    const run = runIn(ROOM)
    playUntil(run, () => lordOf(run).mood === "strike")
    play(run, {}, 3)
    const seeds = shotsOf(run, "seed")
    expect(seeds.some(({ vx }) => vx < -1)).toBe(true)
    expect(seeds.some(({ vx }) => vx > 1)).toBe(true)
    expect(seeds.some(({ vy }) => vy < -1)).toBe(true)
    expect(seeds.every(({ isFriendly }) => !isFriendly)).toBe(true)
    // They don't fly forever.
    run.hero.safeSteps = 1e6
    playUntil(run, () => shotsOf(run, "seed").length === 0, {}, 120)
  })

  it("comes within reach by itself", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e6
    playUntil(run, () => Math.abs(lordOf(run).x - run.hero.x) < 3 * CELL)
    expect(lordOf(run).y - lordOf(run).height).toBeLessThan(run.hero.y)
  })

  it.each([1, -1] as const)(
    "loses all its seeds to a blow, the way of the blow: %i",
    (way) => {
      const run = runIn(ROOM)
      hurtFoe(run, lordOf(run), 1, way)
      const fluff = shotsOf(run, "fluff")
      expect(fluff.length).toBeGreaterThan(3)
      for (const { vx, isFriendly } of fluff) {
        expect(Math.sign(vx)).toBe(way)
        expect(isFriendly).toBe(true)
      }
      playUntil(run, isBald, {}, 60)
      expect(shotsOf(run, "seed")).toHaveLength(0)
    },
  )

  it("so hits those that stand behind it, but not itself", () => {
    const run = runIn(ROOM)
    const lord = lordOf(run)
    const { x, health } = lord
    const beetle = createFoe("candleback", 7, x + 4 * CELL, FLOOR)
    beetle.stunSteps = 1000
    run.rooms[run.at].foes.push(beetle)
    hurtFoe(run, lord, 1, 1)
    play(run, {}, 70)
    expect(beetle.health).toBeLessThan(foes.candleback.health)
    expect(lord.health).toBe(health - 1)
  })

  it("strews them down to the floor, also from up in the air", () => {
    const run = runIn(ROOM)
    const lord = lordOf(run)
    lord.y -= 2 * CELL
    const beetle = createFoe("candleback", 7, lord.x + 5 * CELL, FLOOR)
    beetle.stunSteps = 1000
    run.rooms[run.at].foes.push(beetle)
    hurtFoe(run, lord, 1, 1)
    play(run, {}, 70)
    expect(beetle.health).toBeLessThan(foes.candleback.health)
  })

  it("also does so with its last breath", () => {
    const run = runIn(ROOM)
    hurtFoe(run, lordOf(run), 1000, 1)
    expect(run.rooms[run.at].foes).toHaveLength(0)
    expect(shotsOf(run, "fluff").length).toBeGreaterThan(3)
  })

  it("is easy to hurt while it is bald, and has nothing to throw", () => {
    const run = runIn(ROOM)
    hurtFoe(run, lordOf(run), 1, 1)
    playUntil(run, isBald, {}, 60)
    run.shots = []
    const { health } = lordOf(run)
    hurtFoe(run, lordOf(run), 1, 1)
    expect(health - lordOf(run).health).toBeGreaterThan(1)
    expect(run.shots).toHaveLength(0)
    // Its hair grows again.
    playUntil(
      run,
      () => lordOf(run).attack === "" && lordOf(run).mood === "idle",
    )
  })
})

describe("a dandelord that wants to be looked at", () => {
  /** How long it takes it to begin, next to a hero that looks this way. */
  const waitFor = (facing: 1 | -1) => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e6
    const lord = lordOf(run)
    let steps = 0
    playUntil(run, () => {
      Object.assign(run.hero, {
        facing: lord.x < run.hero.x ? -facing : facing,
      })
      steps += 1
      return lord.mood === "windup"
    })
    return steps
  }

  it("preens for long while it is, and is offended if it isn't", () => {
    expect(waitFor(1)).toBeGreaterThan(1.5 * waitFor(-1))
  })

  it("shows that it preens", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e6
    playUntil(run, () => lordOf(run).attack === "preen")
    expect(lordOf(run).mood).toBe("idle")
    hurtFoe(run, lordOf(run), 1, 1)
    expect(shotsOf(run, "fluff").length).toBeGreaterThan(3)
  })
})
