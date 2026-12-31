import { describe, expect, it } from "vitest"
import { launch } from "@/src/sim/shots"
import { play, playUntil } from "../play"
import { calm, foesOf, give, knackOf, magpieIn, pressKnack } from "./magpie"

describe("the moon", () => {
  const rise = (floor: string) => {
    const run = magpieIn(floor)
    const foes = foesOf(run)
    run.rooms[run.at].foes = []
    run.hero.safeSteps = 10_000
    give(run, "moon")
    pressKnack(run)
    playUntil(run, () => knackOf(run).lying.length > 0)
    run.rooms[run.at].foes = foes
    for (const foe of foes) calm(foe)
    return run
  }

  it("draws foes together from both sides", () => {
    const run = rise("#...@......c......c.#")
    const [{ x }] = knackOf(run).lying
    const [left, right] = foesOf(run)
    left.x = x - 300
    right.x = x + 300
    play(run, {}, 60)
    expect(right.x - left.x).toBeLessThan(200)
  })

  it("swallows what is thrown at the magpie", () => {
    const run = rise("#...@.............#")
    const [{ x, y }] = knackOf(run).lying
    const shape = { size: 30, damage: 1, gravity: 0 }
    launch(run, { look: "wave", x: x + 300, y, vx: -10, vy: 0, ...shape })
    playUntil(run, () => run.shots.length === 0)
    expect(run.hero.x).toBeLessThan(x - 100)
    expect(run.events.map(({ type }) => type)).toContain("burst")
  })
})
