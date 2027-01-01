import { expect, it } from "vitest"
import { acosOf, atan2Of, cosOf, sinOf } from "@/src/sim/angles"

/** Far less than a pixel, also over the whole of the largest room. */
const DIGITS = 14
const turns = Array.from({ length: 4001 }, (_, i) => (i - 2000) / 61)
/** Where a clock that only counts up has got to after hours. */
const late = [1e4 + 0.3, 123_456.7]

it("knows the sine and the cosine of any turn", () => {
  for (const turn of [...turns, ...late]) {
    expect(sinOf(turn)).toBeCloseTo(Math.sin(turn), DIGITS - 3)
    expect(cosOf(turn)).toBeCloseTo(Math.cos(turn), DIGITS - 3)
  }
})

it("knows which way any spot is", () => {
  for (const turn of turns) {
    for (const far of [0.001, 1, 5000]) {
      const [y, x] = [Math.sin(turn) * far, Math.cos(turn) * far]
      expect(atan2Of(y, x)).toBeCloseTo(Math.atan2(y, x), DIGITS)
    }
  }
})

it("knows the turn that has a cosine", () => {
  for (let i = -100; i <= 100; i += 1) {
    expect(acosOf(i / 100)).toBeCloseTo(Math.acos(i / 100), DIGITS)
  }
})

it("is exact straight ahead, straight up and straight back", () => {
  expect([sinOf(0), cosOf(0)]).toEqual([0, 1])
  expect([sinOf(Math.PI / 2), cosOf(Math.PI)]).toEqual([1, -1])
  expect([atan2Of(0, 1), atan2Of(0, 0)]).toEqual([0, 0])
  expect([atan2Of(0, -1), atan2Of(1, 0), atan2Of(-1, 0)]).toEqual([
    Math.PI,
    Math.PI / 2,
    -Math.PI / 2,
  ])
  expect([acosOf(1), acosOf(-1)]).toEqual([0, Math.PI])
})
