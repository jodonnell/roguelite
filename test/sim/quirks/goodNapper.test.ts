import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { runWith } from "./odd"

describe("a gifted napper", () => {
  const asleep = () => {
    const run = runWith("goodNapper")
    run.rooms[run.at].foes = []
    run.hero.health = 10
    playUntil(run, ({ odd }) => odd.nap?.isAsleep === true)
    return run
  }

  it("falls asleep where it stands, and gets better", () => {
    const run = asleep()
    play(run, {}, 120)
    expect(run.hero.health).toBeGreaterThan(10)
  })

  it("doesn't get all of its health back in one room", () => {
    const run = asleep()
    play(run, {}, 3000)
    const { health } = run.hero
    expect(health).toBeLessThan(run.stats.health / 2)
    play(run, { right: true }, 60)
    play(run, {}, 1000)
    expect(run.hero.health).toBe(health)
  })

  it("takes a moment to wake up", () => {
    const run = asleep()
    const { x } = run.hero
    const events = play(run, { right: true }, 8)
    expect(events.some(({ type }) => type === "wake")).toBe(true)
    expect(run.hero.x).toBeLessThan(x + 20)
    playUntil(run, ({ hero }) => hero.x > x + 100, { right: true }, 60)
  })
})
