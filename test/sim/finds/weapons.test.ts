import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { statsOf } from "@/src/sim/ringers"
import { play } from "../play"
import { takeUp } from "../weapons/wield"
import { fieldWith, lossOf, plungeDown, putFoe } from "./field"

describe("finds next to weapons", () => {
  it("does for a blow what it does, with any weapon", () => {
    const [plain, crowned] = ([[], ["eggshellCrown"]] as FindName[][]).map(
      (finds) => {
        const run = fieldWith(finds)
        takeUp(run, "steeple")
        const foe = putFoe(run, 80)
        run.hero.facing = 1
        play(run, { attack: true }, 1)
        play(run, {}, 40)
        return lossOf(foe)
      },
    )
    expect(plain).toBeGreaterThan(0)
    expect(crowned).toBeCloseTo(2 * plain)
  })

  it("has finds hit no harder or softer for the weapon in the hand", () => {
    const losses = (["clapper", "woodpecker", null] as const).map((weapon) => {
      const run = fieldWith(["sockThunder"])
      run.stats = statsOf(run.ringer, {})
      if (weapon) takeUp(run, weapon)
      // Too far away for the weapon itself.
      const foe = putFoe(run, 450)
      plungeDown(run)
      play(run, {}, 5)
      return lossOf(foe)
    })
    expect(losses[2]).toBeGreaterThan(0)
    expect(losses[0]).toBeCloseTo(losses[2])
    expect(losses[1]).toBeCloseTo(losses[2])
  })
})
