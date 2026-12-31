import { describe, expect, it } from "vitest"
import { castleOf } from "@/src/sim/attractions"
import { parts } from "@/src/sim/parts"
import {
  leftOf,
  affordable,
  buy,
  costOf,
  createLegacy,
  endRun,
  gainedIn,
  goalOf,
  isOpen,
  openParts,
  startColorOf,
} from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { createOldFamily } from "./family"
import { beginWay } from "@/src/sim/way"
import { comeInto, newRun } from "./play"

const names = Object.keys(upgrades) as UpgradeName[]

const ended = (ending: Run["ending"], gold = 0): Run =>
  Object.assign(newRun(), { ending, gold })

describe("what the family can long for", () => {
  const poor = () => createOldFamily()
  const least = () => {
    const legacy = poor()
    return Math.min(
      ...names.flatMap((name) => costOf(legacy, name) ?? Infinity),
    )
  }

  it("is the cheapest upgrade that the gold isn't enough for", () => {
    const legacy = poor()
    const goal = goalOf(legacy)
    expect(goal?.missing).toBe(least())
    expect(goal && costOf(legacy, goal.name)).toBe(least())
    legacy.gold = least() - 1
    expect(goalOf(legacy)).toEqual({ name: goal?.name, missing: 1 })
    legacy.gold = least()
    expect(goalOf(legacy)?.name).not.toBe(goal?.name)
    expect(goalOf(legacy)?.missing).toBeGreaterThan(0)
  })

  it("is nothing if there is gold enough for all", () => {
    expect(goalOf({ ...poor(), gold: 1_000_000 })).toBe(null)
  })

  it("is what can be lit now, too", () => {
    const legacy = poor()
    expect(affordable(legacy)).toEqual([])
    legacy.gold = least()
    expect(affordable(legacy)).not.toEqual([])
    legacy.gold = 1_000_000
    expect(affordable(legacy)).toEqual(
      names.filter((name) => isOpen(legacy, name)),
    )
  })
})

describe("what is handed down", () => {
  it("is what felled an heir, but not what once nearly did", () => {
    const legacy = createLegacy(1)
    const felledBy = { type: "spikes" } as const
    endRun(legacy, Object.assign(ended("fallen"), { felledBy }))
    endRun(legacy, Object.assign(ended("won"), { felledBy }))
    expect(legacy.family.map((one) => one.felledBy)).toEqual([felledBy, null])
  })

  it("is the gold of a run, however it ended", () => {
    const legacy = createLegacy(1)
    endRun(legacy, ended("fallen", 300))
    endRun(legacy, ended("won", 500))
    expect(legacy.gold).toBe(800)
  })

  it("is every pane of the great window that was found, however it ended", () => {
    const legacy = createLegacy(1)
    const run = ended("fallen")
    run.panes = { inTurn: 1 }
    endRun(legacy, run)
    expect(legacy.panes).toEqual({ inTurn: 1 })
  })

  it("is every line of the soup that was found", () => {
    const legacy = createLegacy(1)
    const run = ended("fallen")
    run.recipe = ["hatTree"]
    endRun(legacy, run)
    expect(legacy.recipe).toEqual(["hatTree"])
  })

  it("is a family that remembers each heir, in the order they went", () => {
    const legacy = createLegacy(1)
    const first = ended("fallen", 300)
    const second = ended("won", 500)
    endRun(legacy, first)
    endRun(legacy, second)
    expect(legacy.family).toEqual([
      {
        ...first.heir,
        gold: 300,
        rooms: 1,
        part: 0,
        lords: 0,
        hasWon: false,
        weapon: null,
        felledBy: null,
        castle: castleOf(first),
        beaten: [],
      },
      {
        ...second.heir,
        gold: 500,
        rooms: 1,
        part: 0,
        lords: 1,
        hasWon: true,
        weapon: null,
        felledBy: null,
        castle: castleOf(second),
        beaten: [parts[0].boss],
      },
    ])
  })

  it("counts the lords that fell on the way, though the heir did too", () => {
    const legacy = createLegacy(1)
    const run = Object.assign(newRun({ part: 1, last: 2 }), { from: 0 })
    endRun(legacy, Object.assign(run, { ending: "fallen" }))
    expect(legacy.bosses).toBe(1)
    expect(legacy.wins).toBe(0)
    expect(legacy.family[0]).toMatchObject({ part: 1, lords: 1, hasWon: false })
  })

  it("is the way behind each lord that fell, also in a run that goes on", () => {
    const legacy = createLegacy(1)
    expect(openParts(legacy)).toEqual([0])
    const run = newRun({ part: 0, last: 2 })
    expect(openParts(gainedIn(legacy, run))).toEqual([0])
    comeInto(run, run.castle.boss)
    beginWay(run)
    const gained = gainedIn(legacy, run)
    expect(openParts(gained)).toEqual([0, 1])
    expect(gained.bosses).toBe(1)
    endRun(legacy, Object.assign(run, { ending: "fallen" }))
    expect(openParts(legacy)).toEqual([0, 1])
    endRun(legacy, newRun({ part: 0, last: 2 }))
    expect(openParts(legacy)).toEqual([0, 1])
  })

  it("is the weapon that the last heir had found", () => {
    const legacy = createLegacy(1)
    expect(leftOf(legacy)).toBeUndefined()
    const run = { ...ended("fallen"), weapon: "ladle" as const }
    endRun(legacy, run)
    const { name } = run.heir
    const castle = castleOf(run)
    const lost = { weapon: "ladle", of: name, far: castle.far }
    expect(leftOf(legacy)).toMatchObject({ hasWon: false, castle, lost })
    endRun(legacy, ended("won"))
    expect(leftOf(legacy)).toMatchObject({ hasWon: true, lost: null })
  })

  it("is a weapon that waits for the next castle that has any", () => {
    const legacy = createLegacy(1)
    const without = (weapon: "clapper" | null = null) => ({
      ...ended("won"),
      holds: ["siege"] as const,
      weapon,
    })
    endRun(legacy, { ...ended("fallen"), weapon: "ladle" as const })
    endRun(legacy, without())
    endRun(legacy, without())
    expect(leftOf(legacy)?.lost?.weapon).toBe("ladle")
    // Somebody was there, and has left it lying.
    endRun(legacy, ended("fallen"))
    expect(leftOf(legacy)?.lost).toBeNull()
  })

  it("is enough for a first upgrade, however little the first heir found", () => {
    const legacy = createLegacy(1)
    endRun(legacy, ended("fallen", 3))
    expect(affordable(legacy)).not.toEqual([])
  })

  it("is enough for one more upgrade, as long as the family is young", () => {
    const legacy = createLegacy(1)
    for (let gone = 1; gone < 12; gone += 1) {
      legacy.gold = 0
      endRun(legacy, ended("fallen", 3))
      expect(affordable(legacy), `after ${gone}`).not.toEqual([])
      // Whoever has bought the cheap ones finds that the next cost more.
      for (const name of affordable(legacy)) buy(legacy, name)
    }
  })

  it("is only what was found, once upgrades have become dear", () => {
    const legacy = createLegacy(1)
    endRun(legacy, ended("fallen"))
    for (const name of names) legacy.levels[name] = 3
    legacy.gold = 0
    endRun(legacy, ended("fallen", 3))
    expect(legacy.gold).toBe(3)
  })

  it("has no color at first, nor from an heir that only fell", () => {
    const legacy = createLegacy(1)
    endRun(legacy, ended("fallen"))
    expect(startColorOf(legacy)).toBe(0)
  })

  it("has more color with each boss that is beaten", () => {
    const legacy = createLegacy(1)
    let last = 0
    for (let i = 0; i < 5; i += 1) {
      endRun(legacy, ended("won"))
      expect(startColorOf(legacy)).toBeGreaterThan(last)
      last = startColorOf(legacy)
    }
  })

  it("has more color with each upgrade, but always much left to restore", () => {
    const legacy = createOldFamily()
    let last = 0
    for (const name of Object.keys(upgrades) as UpgradeName[]) {
      while (costOf(legacy, name) !== null) {
        legacy.gold = 1_000_000
        buy(legacy, name)
        expect(startColorOf(legacy)).toBeGreaterThan(last)
        last = startColorOf(legacy)
      }
    }
    const won = ended("won")
    for (let i = 0; i < 1000; i += 1) endRun(legacy, won)
    expect(startColorOf(legacy)).toBeLessThan(0.5)
  })
})
