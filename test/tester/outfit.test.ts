import { expect, it } from "vitest"
import { outfitFor } from "../bot/measure"

it("dresses a ringer better the more gold the family has spent", () => {
  const levelsFor = (gold: number) =>
    Object.values(outfitFor(gold, 5)).reduce((sum, level) => sum + level, 0)
  expect(levelsFor(0)).toBe(0)
  expect(levelsFor(700)).toBeGreaterThan(0)
  expect(levelsFor(8000)).toBeGreaterThan(levelsFor(700))
})
