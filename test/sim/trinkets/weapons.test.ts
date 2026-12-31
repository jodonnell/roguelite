import { describe, expect, it } from "vitest"
import { weapons, type WeaponName } from "@/src/sim/weapons"
import { playUntil } from "@/test/sim/play"
import { wield } from "@/test/sim/weapons/wield"
import { calm, collarOf, foeOf, knackOf, pressKnack } from "./magpie"

const HALL = `
####################
#..................#
#..................#
#..................#
#..................#
#....@..g..........#
####################
`
const names = Object.keys(weapons) as WeaponName[]

describe("the magpie with a found weapon", () => {
  it.each(names)("steals, throws and clings with the %s", (name) => {
    const run = wield(name, HALL, { hero: "magpie" })
    calm(foeOf(run))
    pressKnack(run)
    playUntil(run, () => collarOf(run).length === 1)
    playUntil(
      run,
      // A landing may be a blow of its own, which stops everything for a moment.
      ({ hero, freeze }) =>
        hero.move === "free" && hero.isGrounded && freeze === 0,
    )
    pressKnack(run, { left: true })
    expect(knackOf(run).thrown).toHaveLength(1)
    playUntil(run, ({ hero }) => hero.x > 17 * 60, { right: true })
    const { x, y } = run.hero
    playUntil(run, ({ hero }) => hero.cling !== 0, { right: true, jump: true })
    expect(run.hero.x).toBeGreaterThan(x)
    expect(run.hero.y).toBeLessThan(y)
  })

  it.each(names)(
    "gets past the guard of who was robbed with the %s",
    (name) => {
      const run = wield(name, HALL, { hero: "magpie" })
      const foe = foeOf(run)
      calm(foe)
      // It looks at the magpie, with its brass between them.
      foe.facing = -1
      knackOf(run).robbed[foe.id] = { steps: 999, lasts: 999, until: 999 }
      const { health } = foe
      let step = 0
      playUntil(run, () => {
        step += 1
        run.hero.x = foe.x - foe.width / 2 - 60
        run.hero.facing = 1
        // Pressed again and again, whatever the weapon makes of that.
        run.hero.attackWait = step % 20 === 0 ? 5 : 0
        foe.facing = -1
        return foe.health < health
      })
      expect(foe.health).toBeLessThan(health)
    },
  )
})
