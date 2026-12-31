import { describe, expect, it } from "vitest"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("a cloud of one's own", () => {
  it("puts out what burns under it, and only that", () => {
    const run = runWith("ownCloud")
    calmFoe(run)
    play(run, {}, 1)
    for (const x of [run.hero.x + 90, run.hero.x + 900]) {
      launch(run, {
        look: "puddle",
        size: 30,
        damage: 5,
        gravity: 0,
        x,
        y: run.hero.y,
        vx: 0,
        vy: 0,
        lasts: 1000,
      })
    }
    const [, far] = run.shots
    const events = play(run, {}, 5)
    expect(run.shots).toEqual([far])
    expect(events.filter(({ type }) => type === "douse")).toHaveLength(1)
  })

  it("strikes the nearest foe back after its heir was hurt", () => {
    const run = runWith("ownCloud")
    const foe = calmFoe(run)
    foe.x = run.hero.x + 300
    foe.health = 1000
    play(run, {}, 1)
    foe.x = run.hero.x
    playUntil(run, ({ hero }) => hero.move === "hurt")
    foe.x = run.hero.x + 300
    const events = playUntil(run, () => foe.health < 1000)
    expect(events.some(({ type }) => type === "bolt")).toBe(true)
    expect(hurtHero(run, 1, 0)).toBe(false)
  })
})
