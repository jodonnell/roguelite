import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { newRun, play } from "../play"
import { fieldWith } from "./field"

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
  it("keeps what a find has changed when a weapon is taken", () => {
    const plain = fieldWith([])
    const crowned = fieldWith(["eggshellCrown"])
    for (const run of [plain, crowned]) {
      const { x, y } = run.hero
      run.rooms[run.at].stands.push({ weapon: "woodpecker", x, y })
      pressUp(run)
      expect(run.weapon).toBe("woodpecker")
    }
    expect(crowned.stats.damage).toBeGreaterThan(plain.stats.damage)
    expect(crowned.stats.health).toBeLessThan(plain.stats.health)
    expect(crowned.hero.health).toBeLessThanOrEqual(crowned.stats.health)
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
