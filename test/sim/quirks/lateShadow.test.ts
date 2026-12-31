import { describe, expect, it } from "vitest"
import { SHADOW_LATE } from "@/src/sim/quirks/lateShadow"
import { play } from "../play"
import { calmFoe, runWith } from "./odd"

describe("a late shadow", () => {
  it("strikes where its heir did, a little later", () => {
    const run = runWith("lateShadow")
    const foe = calmFoe(run)
    foe.x = run.hero.x + 90
    foe.health = 1000
    play(run, { attack: true }, 1)
    play(run, {}, 20)
    const { health } = foe
    foe.x = run.hero.x + 90
    // The heir has walked off, but not the shadow.
    run.hero.x -= 400
    play(run, {}, SHADOW_LATE + 10)
    expect(foe.health).toBeLessThan(health)
    const after = foe.health
    play(run, {}, 2 * SHADOW_LATE)
    expect(foe.health).toBe(after)
  })

  it("hits nobody who has gone away meanwhile", () => {
    const run = runWith("lateShadow")
    const foe = calmFoe(run)
    foe.x = run.hero.x + 600
    const { health } = foe
    play(run, { attack: true }, 1)
    play(run, {}, 2 * SHADOW_LATE)
    expect(foe.health).toBe(health)
  })
})
