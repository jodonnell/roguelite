import { expect, it } from "vitest"
import { puffAt } from "@/src/draw/foes/steam"

it("has steam go out and up, and thin out", () => {
  const [first, last] = [puffAt(0, 0), puffAt(21, 0)]
  expect(last.x).toBeGreaterThan(first.x)
  expect(last.y).toBeLessThan(first.y)
  expect(last.thick).toBeLessThan(first.thick)
})
