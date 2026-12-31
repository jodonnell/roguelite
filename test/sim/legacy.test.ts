import { describe, expect, it } from "vitest"
import {
  affordable,
  buy,
  costOf,
  createLegacy,
  endRun,
  goalOf,
  isOpen,
  startColorOf,
} from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { newRun } from "./play"

const names = Object.keys(upgrades) as UpgradeName[]

const ended = (ending: Run["ending"], gold = 0): Run =>
  Object.assign(newRun(), { ending, gold })

describe("what the family can long for", () => {
  const poor = () => createLegacy(1)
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
    endRun(legacy, ended("fallen", 30))
    endRun(legacy, ended("won", 50))
    expect(legacy.gold).toBe(80)
  })

  it("is a family that remembers each heir, in the order they went", () => {
    const legacy = createLegacy(1)
    const first = ended("fallen", 30)
    const second = ended("won", 50)
    endRun(legacy, first)
    endRun(legacy, second)
    expect(legacy.family).toEqual([
      { ...first.heir, gold: 30, rooms: 1, hasWon: false, felledBy: null },
      { ...second.heir, gold: 50, rooms: 1, hasWon: true, felledBy: null },
    ])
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
    const legacy = createLegacy(1)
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
