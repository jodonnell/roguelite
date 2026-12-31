import { describe, expect, it } from "vitest"
import { CLANKS_STEPS } from "@/src/sim/furniture/visor"
import { play } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

describe("the visor of the empty knight", () => {
  it("is thrown open by a blow, and shut by the next", () => {
    const run = roomWith("visor", { 6: "1" })
    strikeAt(run)
    expect(pieceOf(run).state).toBe("open")
    play(run, {}, CLANKS_STEPS)
    strikeAt(run)
    expect(pieceOf(run).state).toBe("shut")
  })

  it("isn't shut again by the second blade of the same hero", () => {
    const run = roomWith("visor", { 6: "1" })
    strikeAt(run)
    play(run, {}, CLANKS_STEPS / 2)
    strikeAt(run)
    expect(pieceOf(run).state).toBe("open")
  })
})
