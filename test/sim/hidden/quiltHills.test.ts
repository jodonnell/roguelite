import { describe, expect, it } from "vitest"
import { BED } from "@/src/sim/furniture/warmBed"
import { play, playUntil } from "../play"
import { goTo, standAt, told } from "../secrets/hide"
import { castleWith, inside, thing, wayPiece } from "./find"

describe("a warm bed", () => {
  it("swallows whoever stands on it and does nothing", () => {
    const { run, way } = castleWith("quiltHills")
    goTo(run, way.room)
    const { x, y } = wayPiece(run, way)
    standAt(run, x, y - BED.height)
    for (let i = 0; i < 12; i += 1) {
      play(run, { left: i % 2 === 0, right: i % 2 > 0 }, 20)
    }
    expect(run.at).toBe(way.room)
    standAt(run, x, y - BED.height)
    playUntil(run, ({ at }) => at === way.to, {}, 300)
  })

  it("does nothing to who stands beside it", () => {
    const { run, way } = castleWith("quiltHills")
    goTo(run, way.room)
    const { x, y } = wayPiece(run, way)
    standAt(run, x + BED.width / 2 + 40, y)
    play(run, {}, 400)
    expect(run.at).toBe(way.room)
  })
})

describe("the sleeper", () => {
  it("turns over when there is too much noise, and one is where one was", () => {
    const { run, way } = inside("quiltHills")
    play(run, {}, 90)
    const { health } = run.hero
    const events = []
    for (let i = 0; i < 12 && run.at === way.to; i += 1) {
      events.push(...play(run, { attack: true }, 20))
      events.push(...play(run, {}, 15))
    }
    expect(told(events, "soundSleeper", "listens")).toBe(true)
    playUntil(run, ({ at }) => at === way.room, {}, 200)
    expect(run.hero.health).toBe(health)
    // He sleeps on, and one can come again.
    play(run, {}, 30)
    const bed = wayPiece(run, way)
    standAt(run, bed.x, bed.y - BED.height)
    playUntil(run, ({ at }) => at === way.to, {}, 300)
    play(run, {}, 120)
    expect(run.at).toBe(way.to)
  })

  it("calms down again when nothing more is heard", () => {
    const { run } = inside("quiltHills")
    play(run, {}, 90)
    play(run, { attack: true }, 4)
    play(run, {}, 30)
    const noise = thing(run, "soundSleeper").turn
    expect(noise).toBeGreaterThan(0)
    play(run, {}, 500)
    expect(thing(run, "soundSleeper").turn).toBe(0)
  })

  it("has drops beside his bed that heal, once", () => {
    const { run } = inside("quiltHills")
    const { x, y } = thing(run, "nightstand")
    run.hero.health = 5
    standAt(run, x, y)
    play(run, {}, 3)
    expect(run.hero.health).toBe(run.stats.health)
    run.hero.health = 5
    play(run, {}, 60)
    expect(run.hero.health).toBe(5)
  })
})
