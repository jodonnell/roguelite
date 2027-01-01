import { describe, expect, it } from "vitest"
import {
  buyWeapon,
  createArms,
  drawWeapon,
  isOfWeapon,
  takeOwn,
  takeWeapon,
  weaponFor,
  weaponPrice,
} from "@/src/sim/gear/arms"
import { PIECE_FALLS, placePieces } from "@/src/sim/gear/ground"
import { createLegacy, endRun } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { weaponNames, tierOf, weaponOf } from "@/src/sim/weapons/rack"
import { newRun, play } from "@/test/sim/play"
import { inField, lie } from "./dress"

const FINDS = 2000
const LAST_PART = 3

/** What so many finds of gear in this part have shaken loose. */
const foundIn = (part: number) => {
  const keeper = { random: 5 }
  return Array.from({ length: FINDS }, () =>
    drawWeapon(keeper, { part, hero: "bellguard", levels: {}, known: [] }),
  ).flatMap((print) => (print ? [print.weapon] : []))
}

describe("the blueprint of a weapon", () => {
  it("comes loose about every other time, and mostly for who is there", () => {
    const found = foundIn(0)
    expect(found.length).toBeGreaterThan(FINDS / 3)
    expect(found.length).toBeLessThan((2 * FINDS) / 3)
    for (const weapon of new Set(found)) {
      const { hero } = weaponOf(weapon)
      expect(tierOf(weapon)).toBe(0)
      const times = found.filter((one) => one === weapon).length
      const gongs = found.filter((one) => one === "gong").length
      if (hero !== "bellguard") expect(times).toBeLessThan(gongs)
    }
  })

  it("is only for heroes that the family has, and not for what it knows", () => {
    for (const weapon of new Set(foundIn(LAST_PART))) {
      expect(weaponOf(weapon).hero).not.toBe("angler")
    }
    const keeper = { random: 5 }
    for (let i = 0; i < 50; i += 1) {
      const known = weaponNames
      const finder = { part: LAST_PART, levels: {}, known }
      expect(drawWeapon(keeper, { ...finder, hero: "bellguard" })).toBe(null)
    }
  })

  /** What a hero has who takes one blueprint of gear. */
  const taken = (seed: number): Run => {
    const run = inField("latePost", 0)
    Object.assign(run.gear, { due: null, random: seed })
    lie(run, "knockerCap")
    play(run, {}, 3 * PIECE_FALLS)
    return run
  }

  it("comes after the one of gear, and not instead of it", () => {
    const runs = Array.from({ length: 24 }, (_, i) => taken(i + 1))
    const both = runs.filter(({ gear }) => gear.prints.length > 1)
    expect(runs.every(({ gear }) => !isOfWeapon(gear.prints[0]))).toBe(true)
    expect(both.length).toBeGreaterThan(0)
    expect(both.length).toBeLessThan(runs.length / 2)
    expect(both.every(({ gear }) => isOfWeapon(gear.prints[1]))).toBe(true)
  })

  it("is the family's once it is home, and lost with who falls", () => {
    for (const ending of ["home", "fallen"] as const) {
      const legacy = createLegacy(1)
      const run = newRun()
      run.gear.prints = [{ weapon: "gong", tier: 0 }]
      run.ending = ending
      endRun(legacy, run)
      expect(legacy.arms.prints).toEqual(ending === "home" ? ["gong"] : [])
      expect(legacy.arms.has).toEqual([])
    }
  })

  it("changes nothing about where gear is", () => {
    const run = newRun({ seed: 4 })
    const { random } = run
    placePieces(run)
    expect(run.random).toBe(random)
  })
})

describe("a weapon that is made", () => {
  const family = (gold: number) => ({
    gold,
    arms: { ...createArms(), prints: ["gong" as const] },
  })

  it("is paid for, and then its hero sets out with it", () => {
    const rich = family(weaponPrice("gong"))
    expect(buyWeapon(rich, "gong")).toBe(true)
    expect(rich.gold).toBe(0)
    expect(weaponFor(rich.arms, "bellguard")).toBe("gong")
    expect(weaponFor(rich.arms, "miller")).toBe(null)
    expect(buyWeapon(rich, "gong")).toBe(false)
  })

  it("has to be found, and there has to be gold enough", () => {
    expect(buyWeapon(family(weaponPrice("gong") - 1), "gong")).toBe(false)
    expect(buyWeapon(family(100_000), "clapper")).toBe(false)
  })

  it("can be laid down and taken up again", () => {
    const { arms, ...rest } = family(100_000)
    expect(takeWeapon(arms, "gong")).toBe(false)
    buyWeapon({ ...rest, arms }, "gong")
    takeOwn(arms, "bellguard")
    expect(weaponFor(arms, "bellguard")).toBe(null)
    expect(takeWeapon(arms, "gong")).toBe(true)
    expect(weaponFor(arms, "bellguard")).toBe("gong")
  })
})
