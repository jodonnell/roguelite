import { describe, expect, it } from "vitest"
import { STEAM_REACH } from "@/src/sim/finds/quarrelsomeKettle"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const dashAway = (finds: Parameters<typeof fieldWith>[0]) => {
  const run = fieldWith(finds)
  const near = putFoe(run, -STEAM_REACH / 2)
  const far = putFoe(run, -STEAM_REACH * 3)
  play(run, { right: true, dash: true }, 1)
  play(run, { right: true }, 60)
  return { run, near, far }
}

describe("the quarrelsome kettle", () => {
  it("teaches a hero to dash who can't", () => {
    const { run } = dashAway(["quarrelsomeKettle"])
    expect(run.stats.dashes).toBeGreaterThan(0)
    expect(run.finds.things.length).toBeGreaterThan(0)
  })

  it("leaves steam where a dash began, which hurts who is in it", () => {
    const { near, far } = dashAway(["quarrelsomeKettle"])
    expect(lossOf(near)).toBeGreaterThan(0)
    expect(lossOf(far)).toBe(0)
    expect(lossOf(dashAway([]).near)).toBe(0)
  })

  it("lets the steam blow over", () => {
    const { run, near } = dashAway(["quarrelsomeKettle"])
    playUntil(run, ({ finds }) => finds.things.length === 0)
    const { health } = near
    play(run, {}, 100)
    expect(near.health).toBe(health)
  })

  it("neither throws nor stops those in it", () => {
    const run = fieldWith(["quarrelsomeKettle"])
    const foe = putFoe(run, -STEAM_REACH / 2)
    foe.stunSteps = 0
    play(run, { right: true, dash: true }, 1)
    playUntil(run, () => foe.health < 10_000, { right: true })
    expect(foe.stunSteps).toBe(0)
  })
})
