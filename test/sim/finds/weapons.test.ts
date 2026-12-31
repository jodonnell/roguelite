import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { statsOf } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import { newRun, play } from "../play"
import { fieldWith, lossOf, plungeDown, putFoe } from "./field"

const pressUp = (run: Run) => {
  play(run, {}, 5)
  play(run, { up: true }, 1)
  play(run, {}, 1)
}

/** A weapon and a bundle, each this far from the hero. */
const between = (weaponAt: number, bundleAt: number): Run => {
  const run = fieldWith([])
  const { x, y } = run.hero
  const { stands } = run.rooms[run.at]
  stands.push({ weapon: "woodpecker", x: x + weaponAt, y })
  run.finds.bundles.push({ room: run.at, x: x + bundleAt, y, age: 1000 })
  return run
}

describe("finds next to weapons", () => {
  it("keeps what a find does for a blow when a weapon is taken", () => {
    const [plain, crowned] = ([[], ["eggshellCrown"]] as FindName[][]).map(
      (finds) => {
        const run = fieldWith(finds)
        const { x, y } = run.hero
        run.rooms[run.at].stands.push({ weapon: "steeple", x, y })
        pressUp(run)
        expect(run.weapon).toBe("steeple")
        const foe = putFoe(run, 80)
        run.hero.facing = 1
        play(run, { attack: true }, 1)
        play(run, {}, 40)
        return lossOf(foe)
      },
    )
    expect(plain).toBeGreaterThan(0)
    expect(crowned).toBeCloseTo(2 * plain)
  })

  it("has finds hit no harder or softer for the weapon in the hand", () => {
    const losses = (["clapper", "woodpecker", null] as const).map((weapon) => {
      const run = fieldWith(["sockThunder"])
      run.stats = statsOf(run.heir, {})
      const { x, y } = run.hero
      if (weapon) {
        run.rooms[run.at].stands.push({ weapon, x, y })
        pressUp(run)
        expect(run.weapon).toBe(weapon)
      }
      // Too far away for the weapon itself.
      const foe = putFoe(run, 450)
      plungeDown(run)
      play(run, {}, 5)
      return lossOf(foe)
    })
    expect(losses[2]).toBeGreaterThan(0)
    expect(losses[0]).toBeCloseTo(losses[2])
    expect(losses[1]).toBeCloseTo(losses[2])
  })

  it("opens the bundle and leaves the weapon, if the bundle is nearer", () => {
    const run = between(40, -10)
    pressUp(run)
    expect(run.finds.offer).not.toBeNull()
    expect(run.weapon).toBeNull()
    // Nor is the weapon taken by the same press afterwards.
    run.finds.offer = null
    play(run, {}, 30)
    expect(run.weapon).toBeNull()
  })

  it("takes the weapon and leaves the bundle, if the weapon is nearer", () => {
    const run = between(10, -40)
    pressUp(run)
    expect(run.weapon).toBe("woodpecker")
    expect(run.finds.offer).toBeNull()
  })

  it("has the seller sit down away from weapons", () => {
    for (let seed = 1; seed <= 150; seed += 1) {
      const run = newRun({ seed })
      const { seller } = run.finds
      for (const { x, y } of seller ? run.rooms[seller.room].stands : []) {
        const isApart = y !== seller?.y || Math.abs(x - seller.x) > 80
        expect(isApart).toBe(true)
      }
    }
  })
})
