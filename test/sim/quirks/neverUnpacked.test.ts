import { describe, expect, it } from "vitest"
import { hurtHero } from "@/src/sim/hurt"
import { MOST_CASES, neverUnpacked } from "@/src/sim/quirks/neverUnpacked"
import type { Run } from "@/src/sim/state"
import { play } from "../play"
import { calmFoe, goldAround, runWith } from "./odd"

describe("who never unpacked", () => {
  const packed = () => {
    const run = runWith("neverUnpacked")
    const foe = calmFoe(run)
    play(run, {}, 1)
    return { run, foe }
  }
  /** Is hurt, and has the case with this in it burst. */
  const lose = (run: Run, holds: "purse" | "picnic" | "laundry") => {
    run.odd.cases?.splice(-1, 1, holds)
    run.events = []
    run.hero.safeSteps = 0
    hurtHero(run, 5, 0)
    neverUnpacked.react?.(run)
    return run.events
  }

  it("carries a tower of suitcases from the start", () => {
    expect(packed().run.odd.cases?.length).toBe(MOST_CASES)
  })

  it("loses one with each wound", () => {
    const { run } = packed()
    const events = lose(run, "purse")
    expect(events.some(({ type }) => type === "caseBurst")).toBe(true)
    expect(run.odd.cases?.length).toBe(MOST_CASES - 1)
    expect(goldAround(run)).toBeGreaterThan(0)
  })

  it("has a picnic in one of them", () => {
    const { run } = packed()
    lose(run, "picnic")
    expect(run.rooms[run.at].loot.some(({ look }) => look === "cake")).toBe(
      true,
    )
  })

  it("has its laundry fly over the eyes of those around it", () => {
    const { run, foe } = packed()
    foe.x = run.hero.x + 250
    lose(run, "laundry")
    expect(foe.dazedSteps).toBeGreaterThan(0)
  })

  it("has nothing more to lose once all are gone", () => {
    const { run } = packed()
    run.odd.cases = []
    run.events = []
    hurtHero(run, 5, 0)
    neverUnpacked.react?.(run)
    expect(run.events.some(({ type }) => type === "caseBurst")).toBe(false)
  })

  it("packs one again when it has won a room, and only once there", () => {
    const { run } = packed()
    lose(run, "purse")
    lose(run, "purse")
    run.rooms[run.at].foes = []
    play(run, {}, 30)
    expect(run.odd.cases?.length).toBe(MOST_CASES - 1)
  })
})
