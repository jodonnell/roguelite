import { describe, expect, it } from "vitest"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { hurtFoe } from "@/src/sim/hurt"
import { play } from "@/test/sim/play"
import { foesOf, wearing } from "./wearing"

describe("the duet for two hands", () => {
  const FLOOR = "#......@.c.c...#"
  const blows = (level: number, kinds: readonly BlowKind[], wait = 1) => {
    const run = wearing("duet", { level, floor: FLOOR })
    const [foe, other] = foesOf(run)
    foe.health = 1000
    other.health = 1000
    const lost = kinds.map((kind) => {
      const { health } = foe
      hurtFoe(run, foe, 10, 1, { kind })
      play(run, {}, wait)
      return health - foe.health
    })
    return { lost, other: 1000 - other.health }
  }

  it("makes a blow harder that follows on one from the other hand", () => {
    const { lost } = blows(1, ["swing", "swing", "knack", "knack", "plunge"])
    const [first, same, turned, again, back] = lost
    expect(same).toBe(first)
    expect(turned).toBeGreaterThan(first)
    expect(again).toBe(first)
    expect(back).toBe(turned)
    expect(blows(2, ["swing", "knack"]).lost[1]).toBeGreaterThan(turned)
    expect(blows(0, ["swing", "knack"]).lost[1]).toBe(first)
  })

  it("counts neither what does it by itself, nor what was long ago", () => {
    const [first, find] = blows(1, ["swing", "find"]).lost
    expect(find).toBe(first)
    expect(blows(1, ["swing", "knack"], 400).lost[1]).toBe(first)
  })

  it("is heard by all who stand around, at the last level", () => {
    expect(blows(2, ["swing", "knack"]).other).toBe(0)
    expect(blows(3, ["swing", "knack"]).other).toBeGreaterThan(0)
    expect(blows(3, ["swing", "swing"]).other).toBe(0)
  })
})
