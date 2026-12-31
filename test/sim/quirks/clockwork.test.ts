import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("someone who goes by clockwork", () => {
  const withSpring = (wound: number) => {
    const run = runWith("clockwork")
    const foe = calmFoe(run)
    run.odd.wound = wound
    return { run, foe }
  }
  const wayIn = (wound: number) => {
    const { run } = withSpring(wound)
    const { x } = run.hero
    play(run, { right: true }, 60)
    return run.hero.x - x
  }

  it("runs faster while it is wound up, and never slower than others", () => {
    const other = runWith("storyteller")
    const { x } = other.hero
    calmFoe(other)
    play(other, { right: true }, 60)
    expect(wayIn(1)).toBeGreaterThan(wayIn(0))
    expect(wayIn(0)).toBeCloseTo(other.hero.x - x)
  })

  it("runs down, which is told once", () => {
    const { run } = withSpring(1)
    const events = play(run, {}, 2000)
    expect(run.odd.wound).toBe(0)
    expect(events.filter(({ type }) => type === "ranDown")).toHaveLength(1)
  })

  it("is wound up by a blow", () => {
    const { run, foe } = withSpring(0.2)
    foe.x = run.hero.x + 120
    play(run, { attack: true }, 1)
    playUntil(run, () => (run.odd.wound ?? 0) > 0.2)
  })
})
