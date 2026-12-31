import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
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
/** How the rules tell of them. */
const TRICKS = ["craft", "serve"]
const pairs = names
  .filter((name) => wayOf(name) !== null)
  .flatMap((name) => everyone.map((hero) => [name, hero] as const))

describe.each(pairs)("the trick of the %s, with the %s", (weapon, hero) => {
  /** Strikes ahead, up and low, over and over, and jumps. */
  const fight = () => {
    const run = wield(weapon, HALL, { hero })
    // Nobody hits back here, so it was hit before.
    if (weapon === "gong") craftIn(run.hero, weapon).hum = 1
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
      { jump: true },
      { up: true },
    ].flatMap((keys) => {
      apart(run, 60)
      // The horse turns its back on whoever it kicks.
      run.hero.facing = 1
      const seen = play(run, { attack: true, ...keys }, 1)
      seen.push(...play(run, keys, 55))
      lost += lostBy(run)
      return seen
    })
    return { lost, tricks: events.filter(({ type }) => TRICKS.includes(type)) }
  }

  it("is done by every hero, and hurts", () => {
    const { lost, tricks } = fight()
    expect(tricks.length).toBeGreaterThan(0)
    expect(lost).toBeGreaterThan(0)
  })
})
