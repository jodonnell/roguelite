import { describe, expect, it } from "vitest"
import { mightOf } from "@/src/sim/finds/harm"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { statsOf } from "@/src/sim/heirs"
import { statsOf as grownStatsOf } from "../grown"
import { fieldWith } from "./field"

const mightWith = (stats: ReturnType<typeof statsOf>) => {
  const run = fieldWith([], { ownAttack: null })
  return mightOf({ ...run, heir: FIRST_HEIR, stats })
}

describe("how hard finds hit", () => {
  const grown = mightWith(grownStatsOf(FIRST_HEIR))

  it("is all of it for a family that has bought nothing yet", () => {
    expect(mightWith(statsOf(FIRST_HEIR, {}))).toBeCloseTo(grown)
  })

  it("grows with a family that is stronger than its heroes are", () => {
    const strong = grownStatsOf(FIRST_HEIR)
    strong.damage *= 2
    expect(mightWith(strong)).toBeCloseTo(2 * grown)
  })
})
