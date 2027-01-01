import { describe, expect, it } from "vitest"
import { ownStats } from "@/src/sim/heirs"
import { heroes } from "@/src/sim/heroes"
import type { Stats } from "@/src/sim/stats"
import type { Levels } from "@/src/sim/upgrades"
import type { WeaponName } from "@/src/sim/weapons"
import { ownedWeapons, weaponOf, weaponsOf } from "@/src/sim/weapons/rack"
import { statsOf } from "@/test/sim/grown"
import { handsFor, HALL, wield } from "./wield"

const held = (weapon: WeaponName, levels: Levels = {}) => {
  const [hero] = handsFor(weapon)
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  return {
    own: heroes[hero].stats as Stats,
    now: statsOf(heir, levels, { weapon }),
  }
}
const stepsOf = ({ windup, recovery }: Stats) => windup + recovery

describe.each(ownedWeapons)("the hero with the %s", (weapon) => {
  it("stays who it is", () => {
    const { own, now } = held(weapon)
    for (const stat of [
      "health",
      "weight",
      "speed",
      "goldShare",
      "jumpSpeed",
      "ownAttack",
      "ownDash",
      "dashSpeed",
      "edge",
    ] as const) {
      expect([stat, now[stat]]).toEqual([stat, own[stat]])
    }
  })

  it("keeps about its reach", () => {
    const { own, now } = held(weapon)
    if (now.isThrown) return
    expect(now.reach).toBeGreaterThan(own.reach * 0.6)
    expect(now.reach).toBeLessThan(own.reach * 1.5)
  })

  it("has a knack as strong as ever, with all that was bought", () => {
    const levels = { whetstone: 2 }
    const run = wield(weapon, HALL, { levels })
    const plain = statsOf(run.heir, levels)
    const { damage, push, reach } = ownStats(run)
    expect(damage).toBeCloseTo(plain.damage)
    expect(push).toBeCloseTo(plain.push)
    expect(reach).toBeCloseTo(plain.reach)
  })

  it("gets better with upgrades", () => {
    const plain = held(weapon).now
    const better = held(weapon, { whetstone: 2, nimbleWrists: 2 }).now
    expect(better.damage).toBeGreaterThan(plain.damage)
    expect(stepsOf(better)).toBeLessThan(stepsOf(plain))
  })

  it("is told in at most eight words", () => {
    expect(weaponOf(weapon).blurb.split(" ").length).toBeLessThanOrEqual(8)
  })
})

describe("the weapons of a hero", () => {
  it("are found one after the other, each from a part of its own on", () => {
    for (const weapon of ownedWeapons) {
      const [hero] = handsFor(weapon)
      const tiers = weaponsOf(hero).map((name) => weaponOf(name).tier)
      expect(new Set(tiers).size).toBe(tiers.length)
    }
  })
})
