import { describe, expect, it } from "vitest"
import { candleNames } from "@/src/sim/candles"
import { endingOf } from "@/src/sim/endings"
import {
  hasGate,
  litFor,
  mostLit,
  openCandles,
  toggleCandle,
} from "@/src/sim/gate"
import { createLegacy, endRun, type Legacy, openParts } from "@/src/sim/legacy"
import { newRun } from "./play"

const winWith = (legacy: Legacy, count: number) => {
  const run = newRun({ candles: candleNames.slice(0, count) })
  run.ending = "won"
  endRun(legacy, run)
  return run
}

describe("the gate", () => {
  it("has no candles before the first win, and one after it", () => {
    const legacy = createLegacy(1)
    expect(hasGate(legacy)).toBe(false)
    expect(openCandles(legacy)).toEqual([])
    expect(toggleCandle(legacy, "timidTaper")).toBe(false)
    winWith(legacy, 0)
    expect(hasGate(legacy)).toBe(true)
    expect(mostLit(legacy)).toBe(1)
    expect(openCandles(legacy).length).toBeGreaterThan(1)
  })

  it("has a door for each part that is open, before there are candles", () => {
    const legacy = createLegacy(1)
    legacy.deepest = 2
    legacy.bosses = 2
    expect(hasGate(legacy)).toBe(true)
    expect(openCandles(legacy)).toEqual([])
    expect(openParts(legacy)).toEqual([0, 1, 2])
  })

  it("lets candles burn only for who comes in at the front", () => {
    const legacy = createLegacy(1)
    winWith(legacy, 0)
    legacy.lit = [candleNames[0]]
    expect(litFor(legacy, 0)).toEqual(legacy.lit)
    expect(litFor(legacy, 1)).toEqual([])
  })

  it("lets a family light one more each time it wins with all of them", () => {
    const legacy = createLegacy(1)
    for (let i = 0; i < candleNames.length; i += 1) {
      winWith(legacy, i)
      expect(mostLit(legacy)).toBe(i + 1)
    }
    winWith(legacy, candleNames.length)
    expect(mostLit(legacy)).toBe(candleNames.length)
    winWith(legacy, 0)
    expect(mostLit(legacy)).toBe(candleNames.length)
  })

  it("lights no more than it may, and puts out what burns", () => {
    const legacy = createLegacy(1)
    winWith(legacy, 0)
    const [first, second] = openCandles(legacy)
    expect(toggleCandle(legacy, second)).toBe(true)
    expect(toggleCandle(legacy, first)).toBe(false)
    expect(toggleCandle(legacy, second)).toBe(true)
    expect(toggleCandle(legacy, first)).toBe(true)
    expect(legacy.lit).toEqual([first])
  })
})

describe("the end of the story", () => {
  it("is told in three parts: at the first win, with five and with ten", () => {
    const legacy = createLegacy(1)
    const told = [0, 1, 5, 6, 10, 10].map((count) => {
      const part = endingOf(legacy, winWith(legacy, count))
      if (part) legacy.endings = part
      return part
    })
    expect(told).toEqual([1, null, 2, null, 3, null])
  })

  it("isn’t told to who falls", () => {
    const run = newRun()
    run.ending = "fallen"
    expect(endingOf(createLegacy(1), run)).toBe(null)
  })
})
