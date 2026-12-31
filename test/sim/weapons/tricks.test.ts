import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import type { Weapon } from "@/src/sim/weapons/weapon"
import { play } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const everyone = Object.keys(heroes) as HeroName[]
const names = Object.keys(weapons) as WeaponName[]
const wayOf = (name: WeaponName) => {
  const { stats }: Weapon = weapons[name]
  return stats.way ?? null
}
/** These want more than blows: a wall behind the foe, or a key that is held. */
const CHOOSY: readonly WeaponName[] = ["broom", "quill"]
const pairs = names
  .filter((name) => wayOf(name) !== null && !CHOOSY.includes(name))
  .flatMap((name) => everyone.map((hero) => [name, hero] as const))

describe.each(pairs)("the trick of the %s", (weapon, hero) => {
  /** Strikes ahead, up and low, over and over. */
  const fight = (hasOwnAttack: boolean) => {
    const run = wield(weapon, HALL, { hero })
    if (hasOwnAttack) {
      run.stats = { ...statsOf(run.heir, {}, null), way: wayOf(weapon) }
    }
    let lost = 0
    const events = [
      {},
      { up: true },
      { down: true },
      {},
      {},
      {},
      {},
      {},
    ].flatMap((keys) => {
      apart(run, 60)
      const seen = play(run, { attack: true, ...keys }, 1)
      seen.push(...play(run, keys, 40))
      lost += lostBy(run)
      return seen
    })
    return { lost, tricks: events.filter(({ type }) => type === "craft") }
  }

  it("is done by every hero, and hurts", () => {
    const { lost, tricks } = fight(false)
    expect(tricks.length).toBeGreaterThan(0)
    expect(lost).toBeGreaterThan(0)
  })

  it("goes along with an attack that is the hero's own", () => {
    const { lost, tricks } = fight(true)
    expect(tricks.length).toBeGreaterThan(0)
    expect(lost).toBeGreaterThan(0)
  })
})
