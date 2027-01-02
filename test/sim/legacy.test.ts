import { heapsOf } from "@/src/sim/heaps"
import { describe, expect, it } from "vitest"
import { castleOf } from "@/src/sim/attractions"
import {
  leftOf,
  affordable,
  buy,
  costOf,
  createLegacy,
  endRun,
  giveUp,
  learnedIn,
  goalOf,
  isOpen,
  openParts,
  runsFor,
  startColorOf,
} from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { FIRST_UPGRADE } from "@/src/sim/firstCastle"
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

  /** The same, but the last heirs have brought home so much each. */
  const earning = (gold: number) => {
    const legacy = poor()
    return { ...legacy, family: legacy.family.map((one) => ({ ...one, gold })) }
  }

  it("is rather something new, if one more run like the last ones can pay that", () => {
    const legacy = earning(400)
    legacy.levels = { porridge: 1, quiltedVest: 1, whetstone: 1 }
    const near = goalOf({ ...legacy, family: poor().family })
    const goal = goalOf(legacy)
    expect(near && legacy.levels[near.name]).toBe(1)
    expect(goal && legacy.levels[goal.name]).toBeUndefined()
    expect(goal?.missing).toBeLessThanOrEqual(400)
  })

  it("is so many runs away as it takes at what the last heirs brought home", () => {
    const legacy = earning(100)
    expect(runsFor(legacy, 1)).toBe(1)
    expect(runsFor(legacy, 100)).toBe(1)
    expect(runsFor(legacy, 101)).toBe(2)
    // What was long ago doesn't count.
    legacy.family[0] = { ...legacy.family[0], gold: 1e6 }
    expect(runsFor(legacy, 101)).toBe(2)
    expect(runsFor(poor(), 100)).toBe(null)
    expect(runsFor(createLegacy(1), 100)).toBe(null)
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
  it("has what was found elsewhere while a run was kept", () => {
    const legacy = createOldFamily()
    const run = newRun({ panes: { inTurn: 1 }, recipe: ["shyPot"] })
    Object.assign(legacy, {
      panes: { inTurn: 1, strayKey: 1 },
      recipe: ["hatTree"],
    })
    run.panes = { inTurn: 2 }
    expect(learnedIn(legacy, run).panes).toEqual({ inTurn: 2, strayKey: 1 })
    expect(new Set(learnedIn(legacy, run).recipe)).toEqual(
      new Set(["hatTree", "shyPot"]),
    )
  })

  it("is the same for whoever is given up as for one that fell", () => {
    const legacy = createOldFamily()
    const run = Object.assign(newRun(), { gold: 70 })
    giveUp(run)
    endRun(legacy, run)
    const other = createOldFamily()
    const fallen = Object.assign(newRun(), { gold: 70 })
    endRun(other, Object.assign(fallen, { ending: "fallen" }))
    expect(legacy.gold).toBe(other.gold)
    expect(legacy.family.at(-1)).toMatchObject({
      lost: 70,
      hasWon: false,
      cameHome: false,
      felledBy: null,
    })
  })

  it("is what felled an heir, but not what once nearly did", () => {
    const legacy = createLegacy(1)
    const felledBy = { type: "spikes" } as const
    endRun(legacy, Object.assign(ended("fallen"), { felledBy }))
    endRun(legacy, Object.assign(ended("won"), { felledBy }))
    expect(legacy.family.map((one) => one.felledBy)).toEqual([felledBy, null])
  })

  it("is the gold of whoever came home, or beat the last lord", () => {
    const legacy = createOldFamily()
    endRun(legacy, ended("home", 300))
    endRun(legacy, ended("won", 500))
    expect(legacy.gold).toBe(800)
  })

  it("is a quarter of the gold that the others carried, and nothing else", () => {
    const legacy = createOldFamily()
    const run = ended("fallen", 300)
    run.gear.prints.push({ piece: "knockerCap", tier: 1 })
    endRun(legacy, run)
    expect(legacy.gold).toBe(75)
    expect(legacy.gear.prints).toEqual({})
    expect(legacy.family.at(-1)).toMatchObject({ gold: 75, lost: 300 })
  })

  it("is all that whoever came home had on it", () => {
    const legacy = createOldFamily()
    const run = ended("home", 300)
    run.gear.prints.push({ piece: "knockerCap", tier: 1 })
    endRun(legacy, run)
    expect(legacy.gear.prints).toEqual({ knockerCap: [1] })
  })

  it("is somebody who is alive, though it isn't a win", () => {
    const legacy = createLegacy(1)
    const felledBy = { type: "spikes" } as const
    endRun(legacy, Object.assign(ended("home"), { felledBy }))
    expect(legacy.family[0]).toMatchObject({
      hasWon: false,
      cameHome: true,
      felledBy: null,
      lost: 0,
    })
    expect([legacy.wins, legacy.bosses, legacy.brightest]).toEqual([0, 0, 0])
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
        ...second.heir,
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
    expect(openParts(learnedIn(legacy, run))).toEqual([0])
    comeInto(run, run.castle.boss)
    beginWay(run)
    const gained = learnedIn(legacy, run)
    expect(openParts(gained)).toEqual([0, 1])
    expect(gained.bosses).toBe(1)
    endRun(legacy, Object.assign(run, { ending: "fallen" }))
    expect(openParts(legacy)).toEqual([0, 1])
    endRun(legacy, newRun({ part: 0, last: 2 }))
    expect(openParts(legacy)).toEqual([0, 1])
  })

  it("is the castle as the last heir has left it", () => {
    const legacy = createLegacy(1)
    expect(leftOf(legacy)).toBeUndefined()
    const run = ended("fallen")
    endRun(legacy, run)
    const castle = castleOf(run)
    expect(leftOf(legacy)).toMatchObject({ hasWon: false, castle })
    endRun(legacy, ended("won"))
    expect(leftOf(legacy)).toMatchObject({ hasWon: true })
  })

  it("is enough for a first upgrade, however little the first heir found", () => {
    const legacy = createLegacy(1)
    endRun(legacy, ended("fallen", 3))
    expect(affordable(legacy)).not.toEqual([])
  })

  it("is that only once: the second heir has nothing in its boots", () => {
    const legacy = createLegacy(1)
    endRun(legacy, ended("fallen", 3))
    legacy.gold = 0
    endRun(legacy, ended("fallen", 3))
    expect(legacy.gold).toBe(0)
  })

  it("is what is learned, but no gold, as long as a run goes on", () => {
    const legacy = createLegacy(1)
    const run = Object.assign(newRun(), { gold: 90, panes: { inTurn: 1 } })
    expect(learnedIn(legacy, run)).toMatchObject({
      gold: 0,
      panes: { inTurn: 1 },
    })
  })

  it("is every meeting with a lord, in turn, also with the same one again", () => {
    const legacy = createLegacy(1)
    for (const lord of ["bellChamber", "bellChamber", "longTable"] as const) {
      const run = newRun({ met: legacy.met })
      run.met = [...run.met, lord]
      // It is asked for more than once while a run goes on.
      expect(learnedIn(legacy, run).met).toEqual([...legacy.met, lord])
      endRun(legacy, Object.assign(run, { ending: "fallen" }))
      expect(legacy.met.at(-1)).toBe(lord)
    }
    expect(legacy.met).toHaveLength(3)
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
