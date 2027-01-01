import { describe, expect, it } from "vitest"
import { createCrowds } from "@/src/sound/crowds"
import type { Cue } from "@/src/sound/cues"

const coin: Cue = { type: "coin", side: 0, row: 0 }
const warning: Cue = {
  type: "foeWindup",
  side: 0,
  foe: "biter",
  attack: "",
  pace: 1,
  turn: 0,
  voices: [1],
}
const MANY = 20

describe("many at once", () => {
  it("are together only a little louder than one", () => {
    const crowds = createCrowds()
    const shares = Array.from({ length: MANY }, () => crowds.share(coin, 1))
    expect(shares[0]).toBe(1)
    const together = Math.hypot(...shares)
    expect(together).toBeLessThan(Math.SQRT2)
  })

  it("leave out what comes on top, and come back later", () => {
    const crowds = createCrowds()
    for (let i = 0; i < MANY; i += 1) crowds.share(coin, 1)
    expect(crowds.share(coin, 1)).toBe(0)
    expect(crowds.share(coin, 2)).toBe(1)
  })

  it("never make a warning softer", () => {
    const crowds = createCrowds()
    for (let i = 0; i < MANY; i += 1) expect(crowds.share(warning, 1)).toBe(1)
  })
})
