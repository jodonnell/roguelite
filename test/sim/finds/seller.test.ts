import { describe, expect, it } from "vitest"
import { rooms } from "@/src/sim/rooms"
import { CELL, cellAt } from "@/src/sim/grid"
import type { Seller } from "@/src/sim/finds/find"
import { priceOf } from "@/src/sim/finds/offers"
import { type Input, UP_HEARS_STEPS } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { newRun, play } from "../play"

const runs = Array.from({ length: 120 }, (_, seed) => newRun({ seed }))
const press = (run: Run, key: keyof Input) => {
  play(run, {}, 40)
  play(run, { [key]: true }, 1)
  play(run, {}, UP_HEARS_STEPS)
}
/** A hero with this much gold beside her, in the room as it is when it is won. */
const beside = (gold: number): { run: Run; seller: Seller } => {
  const run = newRun({ seed: runs.findIndex(({ finds }) => finds.seller) })
  const { seller } = run.finds
  if (!seller) throw new Error("She isn't there")
  run.at = seller.room
  Object.assign(run.hero, { x: seller.x, y: seller.y, isGrounded: true })
  run.gold = gold
  return { run, seller }
}
const clear = (run: Run) => {
  // Nor do any come after them.
  Object.assign(run.rooms[run.at], { foes: [], siege: null })
  play(run, {}, 60)
}

describe("Auntie Drizzle", () => {
  it("is in every castle that has her, in a hall, on firm ground", () => {
    const there = runs.filter(({ finds }) => finds.seller)
    expect(there.length).toBeGreaterThan(runs.length * 0.9)
    expect(newRun({ holds: ["siege"] }).finds.seller).toBeNull()
    for (const { finds, castle, rooms: all } of there) {
      const { room, x, y } = finds.seller as Seller
      expect(rooms[castle.rooms[room].template].kind).toBe("hall")
      const below = cellAt(all[room].grid, Math.floor(x / CELL), y / CELL)
      expect(["solid", "platform"]).toContain(below)
    }
  })

  it("hides while there are foes, and comes out when they are gone", () => {
    const { run, seller } = beside(500)
    run.hero.safeSteps = Infinity
    if (run.rooms[run.at].foes.length === 0) throw new Error("No foes there")
    press(run, "up")
    expect(run.finds.offer).toBeNull()
    clear(run)
    Object.assign(run.hero, { x: seller.x, y: seller.y, isGrounded: true })
    press(run, "up")
    expect(run.finds.offer?.isShop).toBe(true)
  })

  it("sells a find for its price, and the next one for more", () => {
    const { run } = beside(500)
    clear(run)
    press(run, "up")
    const [first] = run.finds.offer?.cards ?? []
    const price = priceOf(run)
    press(run, "attack")
    expect(run.finds.has).toEqual([first])
    expect(run.gold).toBe(500 - price)
    expect(priceOf(run)).toBeGreaterThan(price)
  })

  it("gives nothing on credit, and lets one go without buying", () => {
    const { run } = beside(1)
    clear(run)
    press(run, "up")
    press(run, "attack")
    expect(run.finds.has).toHaveLength(0)
    expect(run.gold).toBe(1)
    expect(run.finds.offer).not.toBeNull()
    press(run, "down")
    press(run, "attack")
    expect(run.finds.offer).toBeNull()
    press(run, "up")
    expect(run.finds.offer).not.toBeNull()
  })

  it("has sold enough after two", () => {
    const { run } = beside(5000)
    clear(run)
    if (!run.finds.seller) throw new Error("She isn't there")
    run.finds.seller.stock = ["lateClock", "pickledBees", "sockThunder"]
    press(run, "up")
    press(run, "attack")
    press(run, "attack")
    expect(run.finds.has).toHaveLength(2)
    expect(run.finds.offer).toBeNull()
    press(run, "up")
    expect(run.finds.offer).toBeNull()
  })

  it("has the same things when one comes back to her", () => {
    const { run } = beside(1)
    clear(run)
    press(run, "up")
    const cards = run.finds.offer?.cards
    press(run, "down")
    press(run, "attack")
    press(run, "up")
    expect(run.finds.offer?.cards).toEqual(cards)
  })
})
