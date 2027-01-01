import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import type { WeaponName } from "@/src/sim/weapons"
import { weaponNames, weaponOf } from "@/src/sim/weapons/rack"
import { play } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const wayOf = (name: WeaponName) => wield(name, HALL).stats.way
/** How the rules tell of them. */
const TRICKS = ["craft", "serve"]
const pairs = weaponNames
  .filter((name) => wayOf(name) !== null)
  .map((name) => [name, weaponOf(name).hero] as const)

describe.each(pairs)("the trick of the %s, with the %s", (weapon) => {
  /** Strikes ahead, up and low, over and over, and jumps. */
  const fight = () => {
    const run = wield(weapon, HALL)
    // Nobody hits back here, so it was hit before.
    if (weapon === "gong") craftIn(run.hero, weapon).hum = 1
    /** What some of them need for it: an answer, or a blow that was held back. */
    const prepare = () => {
      if (weapon === "ladle") {
        Object.assign(run.hero, { soup: 2, chain: 1, chainLeft: 10 })
      }
      return weapon === "rollingPin" ? play(run, { attack: true }, 90) : []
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
      { jump: true },
      { up: true },
    ].flatMap((keys) => {
      apart(run, 60)
      // The horse turns its back on whoever it kicks.
      run.hero.facing = 1
      const seen = prepare()
      seen.push(...play(run, { attack: true, ...keys }, 1))
      seen.push(...play(run, keys, 55))
      lost += lostBy(run)
      return seen
    })
    return { lost, tricks: events.filter(({ type }) => TRICKS.includes(type)) }
  }

  it("is done, and hurts", () => {
    const { lost, tricks } = fight()
    expect(tricks.length).toBeGreaterThan(0)
    expect(lost).toBeGreaterThan(0)
  })
})
