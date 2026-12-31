import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { play } from "../play"
import { answer, listen, meet } from "./meet"

const RICH = 1000
const seeds = Array.from({ length: 30 }, (_, seed) => seed)
const priceIn = (run: Run) => {
  const before = run.gold
  answer(run, "pay")
  return before - run.gold
}
/** Asks for less until he sniffs. Tells how often that was. */
const askUntilSniff = (run: Run) => {
  for (let asks = 1; asks < 10; asks += 1) {
    if (answer(run, "less").said.join().includes("*Sniff.*")) return asks
  }
  throw new Error("He never sniffs")
}

describe("Bristow Tack", () => {
  it("sells what he has for its price, once", () => {
    const { run } = meet("bristow", { gold: RICH })
    expect(priceIn(run)).toBeGreaterThan(0)
    expect(listen(run).offers).toEqual([])
  })

  it("asks less each time that he is asked to", () => {
    const { run: first } = meet("bristow", { gold: RICH })
    const { run: second } = meet("bristow", { gold: RICH })
    answer(second, "less")
    expect(priceIn(second)).toBeLessThan(priceIn(first))
  })

  it("sniffs at his last price, which still holds, in every castle", () => {
    const asked = seeds.map((seed) => {
      const { run } = meet("bristow", { gold: RICH, seed })
      const asks = askUntilSniff(run)
      expect(priceIn(run)).toBeGreaterThan(0)
      return asks
    })
    expect(new Set(asked).size).toBeGreaterThan(1)
  })

  it("rolls up if he is asked after that, and sells nothing", () => {
    const { run, guest } = meet("bristow", { gold: RICH })
    askUntilSniff(run)
    answer(run, "less")
    expect(guest.state).toBe("ball")
    expect(listen(run).offers).toEqual([])
    expect(run.gold).toBe(RICH)
  })

  it("gives nothing on credit", () => {
    const { run } = meet("bristow", { gold: 1 })
    answer(run, "pay")
    expect(run.gold).toBe(1)
    expect(run.folk.guests[0].did).not.toBe("bought")
  })

  it("has something that helps, whichever it is", () => {
    const wares = seeds.map((seed) => {
      const { run } = meet("bristow", { gold: RICH, seed })
      const { stats, folk } = run
      const before = [stats.health, stats.damage, folk.wards]
      priceIn(run)
      const after = [stats.health, stats.damage, run.folk.wards]
      const gained = after.map((now, i) => now > before[i])
      expect(gained.filter(Boolean)).toHaveLength(1)
      return gained.indexOf(true)
    })
    expect(new Set(wares).size).toBe(3)
  })

  it("lets what he sold last when another weapon is taken", () => {
    for (const seed of seeds) {
      const { run } = meet("bristow", { gold: RICH, seed })
      priceIn(run)
      const { health, damage } = run.stats
      run.stats = { ...run.stats, health: 100, damage: 10 }
      const fresh = { health: 100, damage: 10 }
      const { run: plain } = meet("bristow")
      const gainsHealth = health > plain.stats.health
      const gainsDamage = damage > plain.stats.damage
      play(run, {}, 1)
      expect(run.stats.health > fresh.health).toBe(gainsHealth)
      expect(run.stats.damage > fresh.damage).toBe(gainsDamage)
    }
  })
})
