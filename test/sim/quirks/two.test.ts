import { describe, expect, it } from "vitest"
import { hurtHero } from "@/src/sim/hurt"
import { play } from "../play"
import { HALL, runWith } from "./odd"

describe("a ringer with two quirks", () => {
  it("has the stats of both", () => {
    const { stats } = runWith("holeInPocket", HALL, "mothFriend")
    expect(stats.goldDropped).toBeGreaterThan(0)
    expect(stats.moths).toBe(1)
  })

  it("does what both do", () => {
    const run = runWith("mothFriend", HALL, "hiccups")
    run.rooms[run.at].foes = []
    const events = play(run, {}, 1000)
    expect(events.some(({ type }) => type === "hiccup")).toBe(true)
    const { health } = run.hero
    hurtHero(run, 5, 0)
    expect(run.hero.health).toBe(health)
  })
})
