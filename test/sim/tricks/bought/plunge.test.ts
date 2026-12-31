import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

describe("somebody's piano", () => {
  /** Plunges from so many cells up, next to a foe that a plunge itself doesn't reach. */
  const plunge = (level: number, cells: number) => {
    const run = wearing("fallingPiano", { level, floor: "#......@.c.....#" })
    const [foe] = foesOf(run)
    foe.health = 10_000
    run.hero.y -= cells * CELL
    run.hero.isGrounded = false
    play(run, {}, 1)
    const events = [
      ...play(run, { down: true, attack: true }, 1),
      ...playUntil(run, ({ hero }) => hero.isGrounded),
    ]
    return { run, foe, events, lost: 10_000 - foe.health }
  }

  it("comes down with the hero, but only from high up", () => {
    expect(plunge(0, 5.5).lost).toBe(0)
    expect(plunge(1, 3.5).lost).toBe(0)
    const { lost, events } = plunge(1, 5.5)
    expect(lost).toBeGreaterThan(0)
    expect(doneBy(events, "fallingPiano")).toEqual(["lands"])
  })

  it("comes from less high up at each level, with more notes", () => {
    expect(plunge(2, 4.5).lost).toBeGreaterThan(0)
    expect(plunge(3, 3.5).lost).toBeGreaterThan(0)
    const notes = (level: number) => plunge(level, 5.5).run.shots.length
    expect(notes(2)).toBeGreaterThan(notes(1))
    expect(notes(3)).toBeGreaterThan(notes(2))
  })

  it("holds those who are near with its last chord", () => {
    expect(plunge(2, 5.5).foe.heldSteps).toBe(0)
    expect(plunge(3, 5.5).foe.heldSteps).toBeGreaterThan(0)
  })
})
