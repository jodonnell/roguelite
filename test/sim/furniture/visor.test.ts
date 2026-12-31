import { describe, expect, it } from "vitest"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

describe("the visor of the empty knight", () => {
  it("is thrown open by a blow, and shut by the next", () => {
    const run = roomWith("visor", { 6: "1" })
    strikeAt(run)
    expect(pieceOf(run).state).toBe("open")
    strikeAt(run)
    expect(pieceOf(run).state).toBe("shut")
  })
})
