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
import { createGuild, endRun, type Guild, openParts } from "@/src/sim/guild"
import { newRun } from "./play"

const winWith = (guild: Guild, count: number) => {
  const run = newRun({ candles: candleNames.slice(0, count) })
  run.ending = "won"
  endRun(guild, run)
  return run
}

describe("the gate", () => {
  it("has no candles before the first win, and one after it", () => {
    const guild = createGuild(1)
    expect(hasGate(guild)).toBe(false)
    expect(openCandles(guild)).toEqual([])
    expect(toggleCandle(guild, "timidTaper")).toBe(false)
    winWith(guild, 0)
    expect(hasGate(guild)).toBe(true)
    expect(mostLit(guild)).toBe(1)
    expect(openCandles(guild).length).toBeGreaterThan(1)
  })

  it("has a door for each part that is open, before there are candles", () => {
    const guild = createGuild(1)
    guild.deepest = 2
    guild.bosses = 2
    expect(hasGate(guild)).toBe(true)
    expect(openCandles(guild)).toEqual([])
    expect(openParts(guild)).toEqual([0, 1, 2])
  })

  it("lets candles burn only for who comes in at the front", () => {
    const guild = createGuild(1)
    winWith(guild, 0)
    guild.lit = [candleNames[0]]
    expect(litFor(guild, 0)).toEqual(guild.lit)
    expect(litFor(guild, 1)).toEqual([])
  })

  it("lets a guild light one more each time it wins with all of them", () => {
    const guild = createGuild(1)
    for (let i = 0; i < candleNames.length; i += 1) {
      winWith(guild, i)
      expect(mostLit(guild)).toBe(i + 1)
    }
    winWith(guild, candleNames.length)
    expect(mostLit(guild)).toBe(candleNames.length)
    winWith(guild, 0)
    expect(mostLit(guild)).toBe(candleNames.length)
  })

  it("lights no more than it may, and puts out what burns", () => {
    const guild = createGuild(1)
    winWith(guild, 0)
    const [first, second] = openCandles(guild)
    expect(toggleCandle(guild, second)).toBe(true)
    expect(toggleCandle(guild, first)).toBe(false)
    expect(toggleCandle(guild, second)).toBe(true)
    expect(toggleCandle(guild, first)).toBe(true)
    expect(guild.lit).toEqual([first])
  })
})

describe("the end of the story", () => {
  it("is told in three parts: at the first win, with five and with ten", () => {
    const guild = createGuild(1)
    const told = [0, 1, 5, 6, 10, 10].map((count) => {
      const part = endingOf(guild, winWith(guild, count))
      if (part) guild.endings = part
      return part
    })
    expect(told).toEqual([1, null, 2, null, 3, null])
  })

  it("isn’t told to who falls", () => {
    const run = newRun()
    run.ending = "fallen"
    expect(endingOf(createGuild(1), run)).toBe(null)
  })
})
