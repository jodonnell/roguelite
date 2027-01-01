import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/ringers"
import { play, runIn } from "../play"
import { calmFoe, HALL, runWith } from "./odd"
// After all others: a quirk that is read first is not yet in the list of quirks.
import { SHADOW_LATE } from "@/src/sim/quirks/lateShadow"

describe("a late shadow", () => {
  it("strikes where its ringer did, a little later", () => {
    const run = runWith("lateShadow")
    const foe = calmFoe(run)
    foe.x = run.hero.x + 90
    foe.health = 1000
    play(run, { attack: true }, 1)
    play(run, {}, 20)
    const { health } = foe
    foe.x = run.hero.x + 90
    // The ringer has walked off, but not the shadow.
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

  it("strikes once for a blow that is held back, and as hard as that was", () => {
    const ringer = {
      name: "Wren",
      hero: "bellguard",
      quirk: "lateShadow",
    } as const
    const echoOf = (held: number) => {
      const run = runIn(HALL, {
        ringer,
        stats: statsOf(ringer, {}, { weapon: "clapper" }),
      })
      run.weapon = "clapper"
      const foe = calmFoe(run)
      foe.x = run.hero.x + 90
      foe.health = 10_000
      play(run, { attack: true }, held)
      const echoes: number[] = []
      for (let i = 0; i < 4 * SHADOW_LATE; i += 1) {
        const { health } = foe
        const events = play(run, {}, 1)
        foe.x = run.hero.x + 90
        if (events.some(({ type }) => type === "echo")) {
          echoes.push(health - foe.health)
        }
      }
      return echoes
    }
    const quick = echoOf(1)
    const slow = echoOf(100)
    expect(quick).toHaveLength(1)
    expect(slow).toHaveLength(1)
    expect(slow[0]).toBeGreaterThan(quick[0])
  })
})
