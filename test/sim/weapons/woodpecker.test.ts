import { describe, expect, it } from "vitest"
import { isBored } from "@/src/sim/weapons/ways/woodpecker"
import type { Run } from "@/src/sim/state"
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

  it("is through after some pecks, and then a front is as good as a back", () => {
    const run = wield("woodpecker", HALL)
    const [foe] = run.rooms[run.at].foes
    foe.facing = -1
    const hits = peck(run, 120)
    const { edge } = run.stats
    expect(hits[0]).toBeLessThan(hits.at(-1) ?? 0)
    expect(hits.at(-1)).toBeCloseTo(hits[0] * edge)
    // It doesn't take all day.
    expect(hits.filter((hit) => hit === hits[0]).length).toBeLessThan(8)
  })

  it("has to begin anew once the foe was left alone for a while", () => {
    const run = wield("woodpecker", HALL)
    const [foe] = run.rooms[run.at].foes
    foe.facing = -1
    const [first] = peck(run, 120)
    expect(isBored(run.hero, foe.id)).toBe(true)
    play(run, {}, 120)
    expect(isBored(run.hero, foe.id)).toBe(false)
    // It has had its own go meanwhile, and may have turned around.
    Object.assign(foe, { facing: -1, mood: "rest", moodSteps: 0 })
    expect(peck(run, 20)[0]).toBe(first)
  })
})
