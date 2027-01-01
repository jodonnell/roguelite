import { describe, expect, it } from "vitest"
import { candleNames } from "@/src/sim/candles"
import { dailyOf, endDaily } from "@/src/sim/daily"
import { createGuild } from "@/src/sim/guild"
import { parts } from "@/src/sim/parts"
import { newRun } from "./play"

describe("the castle of the day", () => {
  it("is the same for everybody on a day, and another on the next", () => {
    expect(dailyOf("2031-04-09")).toEqual(dailyOf("2031-04-09"))
    expect(dailyOf("2031-04-09").random).not.toBe(dailyOf("2031-04-10").random)
  })

  it("always has a candle, and now and then each of them", () => {
    const days = Array.from({ length: 200 }, (_, i) => dailyOf(`day ${i}`))
    expect(days.every(({ candles }) => candles.length > 0)).toBe(true)
    expect(new Set(days.flatMap(({ candles }) => candles)).size).toBe(
      candleNames.length,
    )
  })

  it("is one part of the castle, and now and then each of them", () => {
    const days = Array.from({ length: 60 }, (_, i) => dailyOf(`day ${i}`))
    const seen = new Set(days.map(({ part }) => part))
    expect([...seen].sort()).toEqual(parts.map((_, part) => part))
  })

  it("keeps the best of a day, and pays the guild once, if one comes home", () => {
    const guild = createGuild(1)
    const visit = (ending: "won" | "fallen" | "home", step: number) => {
      const run = Object.assign(newRun(), { ending, step, gold: 50 })
      endDaily(guild, "today", run)
    }
    visit("fallen", 100)
    expect(guild.gold).toBe(0)
    visit("home", 100)
    expect(guild.gold).toBe(50)
    visit("won", 900)
    visit("won", 700)
    visit("won", 800)
    visit("fallen", 10)
    expect(guild.gold).toBe(50)
    expect(guild.days).toHaveLength(1)
    expect(guild.days[0]).toMatchObject({ hasWon: true, steps: 700, tries: 6 })
    expect(guild.ringers).toEqual([])
    expect(guild.bosses).toBe(0)
  })

  it("brings home the panes that the guild didn't have yet", () => {
    const guild = createGuild(1)
    guild.panes = { thinWall: 2, inTurn: 1 }
    const panes = { thinWall: 1, inTurn: 1, strayKey: 1 }
    endDaily(guild, "today", Object.assign(newRun(), { panes }))
    expect(guild.panes).toEqual({ thinWall: 2, inTurn: 1, strayKey: 1 })
  })

  it("brings home the lines of the soup, and loses none that were there", () => {
    const guild = createGuild(1)
    guild.recipe = ["shyPot"]
    const run = Object.assign(newRun(), { recipe: ["hatTree"] })
    endDaily(guild, "today", run)
    expect([...guild.recipe].sort()).toEqual(["hatTree", "shyPot"])
  })
})
