import { describe, expect, it } from "vitest"
import { openCandles } from "@/src/sim/gate"
import { PRICES } from "@/src/sim/gear/wardrobe"
import { createGuild } from "@/src/sim/guild"
import { lookAt, newsAt } from "@/src/sim/news"

describe("what is new to a guild", () => {
  it("is each deed until the chronicle was looked at", () => {
    const guild = createGuild(5)
    expect(newsAt(guild, "chronicle")).toEqual([])
    guild.deeds.push("byAThread")
    expect(newsAt(guild, "chronicle")).toEqual(["byAThread"])
    lookAt(guild, "chronicle")
    expect(newsAt(guild, "chronicle")).toEqual([])
    guild.deeds.push("everyPane")
    expect(newsAt(guild, "chronicle")).toEqual(["everyPane"])
  })

  it("is each candle that it can choose for the first time", () => {
    const guild = createGuild(5)
    expect(newsAt(guild, "gate")).toEqual([])
    guild.bosses = 1
    const first = openCandles(guild)
    expect(newsAt(guild, "gate")).toEqual(first)
    lookAt(guild, "gate")
    guild.brightest = 1
    const next = openCandles(guild).filter((one) => !first.includes(one))
    expect(newsAt(guild, "gate")).toEqual(next)
  })

  it("is each blueprint that came home, and each that there is gold for by now", () => {
    const guild = createGuild(5)
    const { gear } = guild
    gear.prints = { knockerCap: [0] }
    expect(newsAt(guild, "wardrobe")).toHaveLength(1)
    lookAt(guild, "wardrobe")
    // One of something finer is as good as new.
    gear.prints = { knockerCap: [0, 1] }
    expect(newsAt(guild, "wardrobe")).toHaveLength(1)
    lookAt(guild, "wardrobe")
    const [lead] = PRICES
    guild.gold = lead
    expect(newsAt(guild, "wardrobe")).not.toEqual([])
    lookAt(guild, "wardrobe")
    // What was passed by once doesn't call again.
    guild.gold = 0
    lookAt(guild, "wardrobe")
    guild.gold = lead
    expect(newsAt(guild, "wardrobe")).toEqual([])
  })
})
