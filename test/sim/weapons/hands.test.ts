import { describe, expect, it } from "vitest"
import { statsOf } from "@/test/sim/grown"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Levels } from "@/src/sim/upgrades"
import { type WeaponName, weapons } from "@/src/sim/weapons"

const names = Object.keys(weapons) as WeaponName[]
const everyone = Object.keys(heroes) as HeroName[]
const held = (hero: HeroName, weapon: WeaponName | null, levels: Levels = {}) =>
  statsOf({ name: "Wren", hero, quirk: "storyteller" }, levels, { weapon })
const stepsOf = ({ windup, recovery }: ReturnType<typeof held>) =>
  windup + recovery

describe("a hero with a weapon that was found", () => {
  it.each(everyone)("keeps its own body: the %s", (hero) => {
    for (const weapon of names) {
      const { health, weight, speed, goldShare, fireflies } = held(hero, weapon)
      const own = heroes[hero].stats
      expect({ health, weight, speed, goldShare, fireflies }).toEqual({
        health: own.health,
        weight: own.weight,
        speed: own.speed,
        goldShare: own.goldShare,
        fireflies: own.fireflies,
      })
    }
  })

  it.each(names)("stays heavy or quick with the %s", (weapon) => {
    const [miller, magpie] = [held("miller", weapon), held("magpie", weapon)]
    expect(miller.damage).toBeGreaterThan(1.5 * magpie.damage)
    expect(stepsOf(miller)).toBeGreaterThan(stepsOf(magpie))
    const others = everyone.filter((hero) => hero !== "grandmother")
    for (const hero of others) {
      expect(held("grandmother", weapon).reach).toBeGreaterThan(
        held(hero, weapon).reach,
      )
    }
  })

  it.each(names)(
    "leaves nothing of its own weapon behind with the %s",
    (weapon) => {
      expect(held("magpie", weapon).cuts).toBe(held("bellguard", weapon).cuts)
    },
  )

  it.each(names)("gets the better of the %s with upgrades", (weapon) => {
    const plain = held("bellguard", weapon)
    const better = held("bellguard", weapon, { whetstone: 2, nimbleWrists: 2 })
    expect(better.damage).toBeGreaterThan(plain.damage)
    expect(stepsOf(better)).toBeLessThan(stepsOf(plain))
    const heavier = held("bellguard", weapon, { heavyHeels: 2 })
    expect(heavier.plunge).toBeGreaterThan(plain.plunge)
    expect(heavier.slamReach).toBeGreaterThan(0)
  })
})
