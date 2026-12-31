import { describe, expect, it } from "vitest"
import { BURN_STEPS, ignite } from "@/src/sim/finds/burn"
import type { FindName } from "@/src/sim/finds"
import { play } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const burnt = (finds: readonly FindName[]) => {
  const run = fieldWith(finds)
  const foe = putFoe(run, 900, { isStill: false })
  foe.stunSteps = 0
  ignite(run, foe)
  play(run, {}, BURN_STEPS * 2)
  return { run, foe, loss: lossOf(foe) }
}

describe("fire", () => {
  it("takes health again and again, and then goes out", () => {
    const { run, foe, loss } = burnt([])
    expect(loss).toBeGreaterThan(0)
    expect(run.finds.burning).toHaveLength(0)
    play(run, {}, BURN_STEPS)
    expect(lossOf(foe)).toBe(loss)
  })

  it("burns harder with each find that has to do with it", () => {
    expect(burnt(["pottersApology"]).loss).toBe(burnt([]).loss)
    expect(burnt(["pottersApology", "quarrelsomeKettle"]).loss).toBeGreaterThan(
      burnt([]).loss,
    )
  })

  it("is fed, and not lit twice", () => {
    const run = fieldWith([])
    const foe = putFoe(run, 400)
    ignite(run, foe)
    play(run, {}, BURN_STEPS / 2)
    ignite(run, foe)
    expect(run.finds.burning).toHaveLength(1)
    play(run, {}, BURN_STEPS * 0.75)
    expect(run.finds.burning).toHaveLength(1)
  })

  it("stops at no guard", () => {
    const run = fieldWith([])
    const foe = putFoe(run, 300, { kind: "tollcrab", isStill: false })
    foe.safeSteps = 0
    ignite(run, foe)
    play(run, {}, BURN_STEPS)
    expect(lossOf(foe)).toBeGreaterThan(0)
  })

  it("stays behind in the room where it was lit", () => {
    const run = fieldWith([])
    ignite(run, putFoe(run, 300))
    run.finds.at = -1
    play(run, {}, 1)
    expect(run.finds.burning).toHaveLength(0)
  })
})
