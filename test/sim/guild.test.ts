import { heapsOf } from "@/src/sim/heaps"
import { describe, expect, it } from "vitest"
import { castleOf } from "@/src/sim/attractions"
import {
  leftOf,
  affordable,
  buy,
  costOf,
  createGuild,
  endRun,
  giveUp,
  learnedIn,
  goalOf,
  isOpen,
  openParts,
  runsFor,
  startColorOf,
} from "@/src/sim/guild"
import type { Run } from "@/src/sim/state"
import { FIRST_UPGRADE } from "@/src/sim/firstCastle"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { createOldGuild } from "./guild"
import { beginWay } from "@/src/sim/way"
import { comeInto, newRun } from "./play"

const names = Object.keys(upgrades) as UpgradeName[]

const ended = (ending: Run["ending"], gold = 0): Run =>
  Object.assign(newRun(), { ending, gold })

describe("what the guild can long for", () => {
  const poor = () => createOldGuild()
  const least = () => {
    const guild = poor()
    return Math.min(...names.flatMap((name) => costOf(guild, name) ?? Infinity))
  }

  it("is the cheapest upgrade that the gold isn't enough for", () => {
    const guild = poor()
    const goal = goalOf(guild)
    expect(goal?.missing).toBe(least())
    expect(goal && costOf(guild, goal.name)).toBe(least())
    guild.gold = least() - 1
    expect(goalOf(guild)).toEqual({ name: goal?.name, missing: 1 })
    guild.gold = least()
    expect(goalOf(guild)?.name).not.toBe(goal?.name)
    expect(goalOf(guild)?.missing).toBeGreaterThan(0)
  })

  /** The same, but the last ringers have brought home so much each. */
  const earning = (gold: number) => {
    const guild = poor()
    return { ...guild, ringers: guild.ringers.map((one) => ({ ...one, gold })) }
  }

  it("is rather something new, if one more run like the last ones can pay that", () => {
    const guild = earning(400)
    guild.levels = { porridge: 1, quiltedVest: 1, whetstone: 1 }
    const near = goalOf({ ...guild, ringers: poor().ringers })
    const goal = goalOf(guild)
    expect(near && guild.levels[near.name]).toBe(1)
    expect(goal && guild.levels[goal.name]).toBeUndefined()
    expect(goal?.missing).toBeLessThanOrEqual(400)
  })

  it("is so many runs away as it takes at what the last ringers brought home", () => {
    const guild = earning(100)
    expect(runsFor(guild, 1)).toBe(1)
    expect(runsFor(guild, 100)).toBe(1)
    expect(runsFor(guild, 101)).toBe(2)
    // What was long ago doesn't count.
    guild.ringers[0] = { ...guild.ringers[0], gold: 1e6 }
    expect(runsFor(guild, 101)).toBe(2)
    expect(runsFor(poor(), 100)).toBe(null)
    expect(runsFor(createGuild(1), 100)).toBe(null)
  })

  it("is nothing if there is gold enough for all", () => {
    expect(goalOf({ ...poor(), gold: 1_000_000 })).toBe(null)
  })

  it("is what can be lit now, too", () => {
    const guild = poor()
    expect(affordable(guild)).toEqual([])
    guild.gold = least()
    expect(affordable(guild)).not.toEqual([])
    guild.gold = 1_000_000
    expect(affordable(guild)).toEqual(
      names.filter((name) => isOpen(guild, name)),
    )
  })
})

describe("what is handed down", () => {
  it("has what was found elsewhere while a run was kept", () => {
    const guild = createOldGuild()
    const run = newRun({ panes: { inTurn: 1 }, recipe: ["shyPot"] })
    Object.assign(guild, {
      panes: { inTurn: 1, strayKey: 1 },
      recipe: ["hatTree"],
    })
    run.panes = { inTurn: 2 }
    expect(learnedIn(guild, run).panes).toEqual({ inTurn: 2, strayKey: 1 })
    expect(new Set(learnedIn(guild, run).recipe)).toEqual(
      new Set(["hatTree", "shyPot"]),
    )
  })

  it("is the same for whoever is given up as for one that fell", () => {
    const guild = createOldGuild()
    const run = Object.assign(newRun(), { gold: 70 })
    giveUp(run)
    endRun(guild, run)
    const other = createOldGuild()
    const fallen = Object.assign(newRun(), { gold: 70 })
    endRun(other, Object.assign(fallen, { ending: "fallen" }))
    expect(guild.gold).toBe(other.gold)
    expect(guild.ringers.at(-1)).toMatchObject({
      lost: 70,
      hasWon: false,
      cameHome: false,
      felledBy: null,
    })
  })

  it("is what felled a ringer, but not what once nearly did", () => {
    const guild = createGuild(1)
    const felledBy = { type: "spikes" } as const
    endRun(guild, Object.assign(ended("fallen"), { felledBy }))
    endRun(guild, Object.assign(ended("won"), { felledBy }))
    expect(guild.ringers.map((one) => one.felledBy)).toEqual([felledBy, null])
  })

  it("is the gold of whoever came home, or beat the last lord", () => {
    const guild = createOldGuild()
    endRun(guild, ended("home", 300))
    endRun(guild, ended("won", 500))
    expect(guild.gold).toBe(800)
  })

  it("is a quarter of the gold that the others carried, and nothing else", () => {
    const guild = createOldGuild()
    const run = ended("fallen", 300)
    run.gear.prints.push({ piece: "knockerCap", tier: 1 })
    endRun(guild, run)
    expect(guild.gold).toBe(75)
    expect(guild.gear.prints).toEqual({})
    expect(guild.ringers.at(-1)).toMatchObject({ gold: 75, lost: 300 })
  })

  it("is all that whoever came home had on it", () => {
    const guild = createOldGuild()
    const run = ended("home", 300)
    run.gear.prints.push({ piece: "knockerCap", tier: 1 })
    endRun(guild, run)
    expect(guild.gear.prints).toEqual({ knockerCap: [1] })
  })

  it("is somebody who is alive, though it isn't a win", () => {
    const guild = createGuild(1)
    const felledBy = { type: "spikes" } as const
    endRun(guild, Object.assign(ended("home"), { felledBy }))
    expect(guild.ringers[0]).toMatchObject({
      hasWon: false,
      cameHome: true,
      felledBy: null,
      lost: 0,
    })
    expect([guild.wins, guild.bosses, guild.brightest]).toEqual([0, 0, 0])
  })

  it("is every pane of the great window that was found, however it ended", () => {
    const guild = createGuild(1)
    const run = ended("fallen")
    run.panes = { inTurn: 1 }
    endRun(guild, run)
    expect(guild.panes).toEqual({ inTurn: 1 })
  })

  it("is every line of the soup that was found", () => {
    const guild = createGuild(1)
    const run = ended("fallen")
    run.recipe = ["hatTree"]
    endRun(guild, run)
    expect(guild.recipe).toEqual(["hatTree"])
  })

  it("is a guild that remembers each ringer, in the order they went", () => {
    const guild = createGuild(1)
    const first = ended("fallen", 300)
    const second = ended("won", 500)
    endRun(guild, first)
    endRun(guild, second)
    expect(guild.ringers).toEqual([
      {
        ...first.ringer,
        gold: upgrades[FIRST_UPGRADE].cost,
        lost: 300,
        heaps: { ...heapsOf(first), home: upgrades[FIRST_UPGRADE].cost },
        rooms: 0,
        part: 0,
        lords: 0,
        hasWon: false,
        cameHome: false,
        felledBy: null,
        castle: castleOf(first),
      },
      {
        ...second.ringer,
        gold: 500,
        lost: 0,
        rooms: 0,
        part: 0,
        lords: 1,
        hasWon: true,
        cameHome: false,
        felledBy: null,
        castle: castleOf(second),
      },
    ])
  })

  it("counts the lords that fell on the way, though the ringer did too", () => {
    const guild = createGuild(1)
    const run = Object.assign(newRun({ part: 1, last: 2 }), { from: 0 })
    endRun(guild, Object.assign(run, { ending: "fallen" }))
    expect(guild.bosses).toBe(1)
    expect(guild.wins).toBe(0)
    expect(guild.ringers[0]).toMatchObject({ part: 1, lords: 1, hasWon: false })
  })

  it("is the way behind each lord that fell, also in a run that goes on", () => {
    const guild = createGuild(1)
    expect(openParts(guild)).toEqual([0])
    const run = newRun({ part: 0, last: 2 })
    expect(openParts(learnedIn(guild, run))).toEqual([0])
    comeInto(run, run.castle.boss)
    beginWay(run)
    const gained = learnedIn(guild, run)
    expect(openParts(gained)).toEqual([0, 1])
    expect(gained.bosses).toBe(1)
    endRun(guild, Object.assign(run, { ending: "fallen" }))
    expect(openParts(guild)).toEqual([0, 1])
    endRun(guild, newRun({ part: 0, last: 2 }))
    expect(openParts(guild)).toEqual([0, 1])
  })

  it("is the castle as the last ringer has left it", () => {
    const guild = createGuild(1)
    expect(leftOf(guild)).toBeUndefined()
    const run = ended("fallen")
    endRun(guild, run)
    const castle = castleOf(run)
    expect(leftOf(guild)).toMatchObject({ hasWon: false, castle })
    endRun(guild, ended("won"))
    expect(leftOf(guild)).toMatchObject({ hasWon: true })
  })

  it("is enough for a first upgrade, however little the first ringer found", () => {
    const guild = createGuild(1)
    endRun(guild, ended("fallen", 3))
    expect(affordable(guild)).not.toEqual([])
  })

  it("is that only once: the second ringer has nothing in its boots", () => {
    const guild = createGuild(1)
    endRun(guild, ended("fallen", 3))
    guild.gold = 0
    endRun(guild, ended("fallen", 3))
    expect(guild.gold).toBe(0)
  })

  it("is what is learned, but no gold, as long as a run goes on", () => {
    const guild = createGuild(1)
    const run = Object.assign(newRun(), { gold: 90, panes: { inTurn: 1 } })
    expect(learnedIn(guild, run)).toMatchObject({
      gold: 0,
      panes: { inTurn: 1 },
    })
  })

  it("has no color at first, nor from a ringer that only fell", () => {
    const guild = createGuild(1)
    endRun(guild, ended("fallen"))
    expect(startColorOf(guild)).toBe(0)
  })

  it("has more color with each boss that is beaten", () => {
    const guild = createGuild(1)
    let last = 0
    for (let i = 0; i < 5; i += 1) {
      endRun(guild, ended("won"))
      expect(startColorOf(guild)).toBeGreaterThan(last)
      last = startColorOf(guild)
    }
  })

  it("has more color with each upgrade, but always much left to restore", () => {
    const guild = createOldGuild()
    let last = 0
    for (const name of Object.keys(upgrades) as UpgradeName[]) {
      while (costOf(guild, name) !== null) {
        guild.gold = 1_000_000
        buy(guild, name)
        expect(startColorOf(guild)).toBeGreaterThan(last)
        last = startColorOf(guild)
      }
    }
    const won = ended("won")
    for (let i = 0; i < 1000; i += 1) endRun(guild, won)
    expect(startColorOf(guild)).toBeLessThan(0.5)
  })
})
