import { describe, expect, it } from "vitest"
import { heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { weapons } from "@/src/sim/weapons"
import { woodpecker } from "@/src/sim/weapons/woodpecker"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, wield } from "./wield"

const peck = (run: Run, steps: number) => {
  // The foe is never thrown out of its reach.
  const foe = apart(run, 20)
  const hits: number[] = []
  for (let i = 0; i < steps; i += 1) {
    foe.x = run.hero.x + 20 + foe.width / 2
    for (const event of play(run, { attack: true }, 1)) {
      if (event.type === "foeHit") hits.push(event.damage)
    }
  }
  return hits
}

describe("the woodpecker", () => {
  it("has to be closer than anything else", () => {
    const others = [...Object.values(heroes), ...Object.values(weapons)]
    for (const other of others.filter((one) => one !== woodpecker)) {
      expect(woodpecker.stats.reach).toBeLessThan(other.stats.reach)
    }
  })

  it("goes on pecking while the key is held", () => {
    const run = wield("woodpecker", HALL)
    expect(peck(run, 60).length).toBeGreaterThan(4)
    const { swings } = run.hero
    playUntil(run, ({ hero }) => hero.move === "free")
    play(run, {}, 30)
    expect(run.hero.swings).toBe(swings)
  })

  it("doesn't carry the hero into what it pecks", () => {
    const run = wield("woodpecker", HALL)
    apart(run, run.hero.width)
    run.hero.safeSteps = 0
    const events = play(run, { attack: true }, 60)
    expect(events.map(({ type }) => type)).not.toContain("heroHurt")
  })

  it("gets angrier with every peck that hits, up to a point", () => {
    // All of his blows are alike.
    const run = wield("woodpecker", HALL, { hero: "doorward" })
    const hits = peck(run, 400)
    const most = Math.max(...hits)
    expect(hits[1]).toBeGreaterThan(hits[0])
    expect(most).toBeGreaterThan(2 * hits[0])
    expect(hits.at(-1)).toBe(most)
    expect(hits.at(-10)).toBe(most)
  })

  it("calms down when it hits nothing for a while", () => {
    const run = wield("woodpecker", HALL)
    const [first] = peck(run, 100)
    play(run, {}, run.stats.streakSteps + 40)
    expect(peck(run, 60)[0]).toBe(first)
  })

  it("calms down when the hero is hit", () => {
    const run = wield("woodpecker", HALL)
    const [first] = peck(run, 100)
    run.hero.safeSteps = 0
    run.rooms[run.at].foes[0].x = run.hero.x
    playUntil(run, ({ hero }) => hero.move === "hurt")
    run.hero.safeSteps = 10_000
    playUntil(run, ({ hero }) => hero.move === "free")
    expect(peck(run, 60)[0]).toBe(first)
  })
})
