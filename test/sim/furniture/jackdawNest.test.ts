import { expect, it } from "vitest"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

it("gives back the gold that a jackdaw has carried off, and only once", () => {
  const run = roomWith("jackdawNest", { 8: "1" })
  const { loot } = run.rooms[run.at]
  expect(loot).toHaveLength(0)
  strikeAt(run)
  const { length } = run.rooms[run.at].loot
  expect(length).toBeGreaterThan(0)
  expect(pieceOf(run).state).toBe("empty")
  strikeAt(run)
  expect(run.rooms[run.at].loot).toHaveLength(length)
})
