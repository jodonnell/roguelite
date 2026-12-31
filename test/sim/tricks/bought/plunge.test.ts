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

  it("comes down with the hero, from as high as a jump goes", () => {
    expect(plunge(0, 3).lost).toBe(0)
    expect(plunge(1, 1).lost).toBe(0)
    const { lost, events } = plunge(1, 3)
    expect(lost).toBeGreaterThan(0)
    expect(doneBy(events, "fallingPiano")).toEqual(["lands"])
  })

  it("hits harder at each level, with more notes", () => {
    const [first, second, third] = [1, 2, 3].map((level) => plunge(level, 3))
    expect(second.lost).toBeGreaterThan(first.lost)
    expect(third.lost).toBeGreaterThan(second.lost)
    const notes = ({ run }: typeof first) => run.shots.length
    expect(notes(second)).toBeGreaterThan(notes(first))
    expect(notes(third)).toBeGreaterThan(notes(second))
  })

  it("holds those who are near with its last chord", () => {
    expect(plunge(2, 3).foe.heldSteps).toBe(0)
    expect(plunge(3, 3).foe.heldSteps).toBeGreaterThan(0)
  })
})
