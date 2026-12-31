import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import { cast, deedsOf, EMPTY, HALL, holding, quietFoe, thingsOf } from "./cast"

const hatOn = (kind: "candleback" | "tollcrab" = "candleback") => {
  const run = holding("somebodyElsesHat", HALL)
  const { x, y } = run.hero
  const foe = createFoe(kind, 5, x + 6 * CELL, y)
  quietFoe(run, foe)
  const before = { hero: x, foe: foe.x }
  const events = cast(run)
  return { run, foe, before, events }
}
/** Another foe, which is awake. */
const addTo = (run: Run, x: number, kind: "candleback" | "sloshpot") => {
  const other = createFoe(kind, 9, x, run.hero.y)
  run.rooms[run.at].foes.push(other)
  return other
}

describe("Somebody Else's Hat", () => {
  it("has the hero and a foe change places", () => {
    const { run, foe, before } = hatOn()
    expect(run.hero.x).toBeCloseTo(before.foe, -1)
    expect(foe.x).toBeCloseTo(before.hero, -1)
    expect(run.hero.facing).toBe(-1)
    expect(thingsOf(run, "hat")).toHaveLength(1)
  })

  it("brings the hero behind one that is too heavy", () => {
    const { run, foe, before } = hatOn("tollcrab")
    expect(foe.x).toBe(before.foe)
    expect(run.hero.x).toBeGreaterThan(foe.x + foe.width / 2)
    expect(run.hero.facing).toBe(-1)
  })

  it("fools the others: they go for the one with the hat", () => {
    const { run, foe } = hatOn()
    const middle = (run.hero.x + foe.x) / 2
    const other = addTo(run, middle + CELL, "candleback")
    run.hero.safeSteps = 1000
    // It stands still, and leaves the turn to the other.
    Object.assign(foe, { mood: "idle", stunSteps: 1000 })
    playUntil(run, () => foe.health < 10_000, {}, 280)
    expect(Math.abs(other.x - foe.x)).toBeLessThan(
      Math.abs(other.x - run.hero.x),
    )
  })

  it("has it hit by what is thrown at the hero", () => {
    const { run, foe } = hatOn()
    const { health } = foe
    const [x, y] = [foe.x + 5 * CELL, foe.y - foe.height / 2]
    const ball = { look: "ball", size: 30, damage: 10, gravity: 0 } as const
    launch(run, { ...ball, x, y, vx: -9, vy: 0 })
    play(run, {}, 60)
    expect(foe.health).toBeLessThan(health)
    expect(run.shots).toEqual([])
  })

  it("comes off in the end", () => {
    const { run } = hatOn()
    playUntil(run, ({ conjured }) => conjured.length === 0)
  })

  it("costs nothing if nobody is there, or behind a wall", () => {
    const run = holding("somebodyElsesHat", EMPTY)
    expect(deedsOf(cast(run))).toEqual(["failed"])
    const walled = holding(
      "somebodyElsesHat",
      HALL.replace("@......c", "@..#...c").replaceAll(
        "#..............................#",
        "#............#.................#",
      ),
    )
    expect(deedsOf(cast(walled))).toEqual(["failed"])
  })
})
