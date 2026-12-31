import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { calm, foeOf, give, knackOf, magpieIn, pressKnack } from "./magpie"

describe("the flame", () => {
  const burning = () => {
    const run = magpieIn("#...@......c......#")
    calm(foeOf(run))
    give(run, "flame")
    pressKnack(run)
    playUntil(run, () => knackOf(run).lying.length > 0)
    // It may have been hit on the way.
    calm(foeOf(run))
    return run
  }

  it("burns on the floor, and hurts what stands in it, more than once", () => {
    const run = burning()
    const [fire] = knackOf(run).lying
    const foe = foeOf(run)
    foe.x = fire.x
    const before = foe.health
    playUntil(run, () => foe.health < before)
    const once = foe.health
    playUntil(run, () => foe.health < once)
  })

  it("stops no foe in what it does", () => {
    const run = burning()
    const foe = foeOf(run)
    foe.x = knackOf(run).lying[0].x
    foe.stunSteps = 0
    const { health } = foe
    playUntil(run, () => foe.health < health)
    expect(foe.stunSteps).toBe(0)
    expect(foe.mood).toBe("rest")
  })

  it("goes out", () => {
    const run = burning()
    playUntil(run, () => knackOf(run).lying.length === 0)
  })

  it("throws up again whoever plunges into it", () => {
    const run = burning()
    const { hero } = run
    run.rooms[run.at].foes = []
    hero.x = knackOf(run).lying[0].x
    play(run, { jump: true }, 1)
    playUntil(run, () => hero.vy > 0, { jump: true })
    play(run, { down: true, attack: true }, 1)
    const events = playUntil(run, () => hero.move !== "plunge")
    expect(events.map(({ type }) => type)).toContain("bounce")
  })
})
