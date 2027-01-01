import { describe, expect, it } from "vitest"
import { accountOf } from "@/src/draw/pages/account"
import type { FoeName } from "@/src/sim/foes"
import { takeFrom } from "@/src/sim/hunter/hoard"
import { createGuild, endRun } from "@/src/sim/guild"
import { newRun } from "../../sim/play"

/** The first ringer of a guild falls to this foe, with so much gold on it. */
const fall = (gold: number, kind: FoeName = "candleback") => {
  const run = newRun({ gone: 0 })
  const felledBy = { type: "foe", kind, isChampion: false } as const
  Object.assign(run, { ending: "fallen", felledBy, gold })
  if (kind === "vespergilt") {
    const { hero, name } = run.ringer
    run.hoard = takeFrom(run.hoard, { hero, name, gold })
    run.gold = 0
  }
  const guild = createGuild(1)
  endRun(guild, run)
  return { guild, account: accountOf(guild.ringers[0]) }
}

describe("what the page after a fall tells of the gold", () => {
  it.each([
    [0, "candleback"],
    [161, "candleback"],
    [5000, "candleback"],
    [161, "vespergilt"],
  ] as const)("adds up, for %i lost to a %s", (gold, kind) => {
    const { guild, account } = fall(gold, kind)
    const { lost, home, lucky, hunter, boots } = account
    expect(lost).toBe(gold)
    expect(home + lucky + hunter).toBe(gold)
    // And the next page has just that in its purse.
    expect(home + boots).toBe(guild.gold)
    expect(hunter).toBe(guild.hoard.gold)
  })

  it("has something in the boots only if too little came home", () => {
    expect(fall(161).account.boots).toBeGreaterThan(0)
    expect(fall(5000).account.boots).toBe(0)
  })
})
