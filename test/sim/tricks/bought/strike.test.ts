import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const sturdy = (run: Run) => {
  const foes = [...foesOf(run)]
  for (const foe of foes) foe.health = 10_000
  return foes
}
const lost = (foe: { health: number }) => 10_000 - foe.health

describe("the blade that gossips", () => {
  const strikeInTurn = (level: number, floor = "#.@.c.....c..c.#") => {
    const run = wearing("gossip", { level, floor })
    const foes = sturdy(run)
    for (const foe of foes) hurtFoe(run, foe, 10, 1, { kind: "swing" })
    return foes.map(lost)
  }

  it("tells the last foe of the blow that the next one gets", () => {
    expect(strikeInTurn(0)).toEqual([10, 10, 10])
    const [first, second, third] = strikeInTurn(1)
    expect(first).toBeGreaterThan(10)
    expect(second).toBeGreaterThan(10)
    expect(third).toBe(10)
  })

  it("tells more of it, and at last goes round", () => {
    expect(strikeInTurn(2)[0]).toBeGreaterThan(strikeInTurn(1)[0])
    expect(strikeInTurn(3)[0]).toBeGreaterThan(strikeInTurn(2)[0])
  })

  it("doesn't tell a foe of its own blows, nor go on without end", () => {
    const run = wearing("gossip", { level: 3, floor: "#.@.c.....c....#" })
    const [foe] = sturdy(run)
    for (let i = 0; i < 3; i += 1) hurtFoe(run, foe, 10, 1, { kind: "swing" })
    expect(lost(foe)).toBe(30)
    expect(doneBy(run.events, "gossip")).toEqual([])
  })
})

describe("the giant's butter knife", () => {
  const FLOOR = "#.@..c..c......#"
  /** Strikes the first foe until the knife is on its way, or so many times. */
  const summon = (level: number, most = 40) => {
    const run = wearing("butterKnife", { level, floor: FLOOR })
    const foes = sturdy(run)
    let blows = 0
    const isCalled = () => doneBy(run.events, "butterKnife").includes("shadow")
    while (!isCalled() && blows < most) {
      hurtFoe(run, foes[0], 10, 1, { kind: "swing", isLight: true })
      blows += 1
    }
    return { run, foes, blows }
  }

  it("comes down after enough blows, and is seen before that", () => {
    const { run, foes } = summon(1)
    const before = lost(foes[0])
    const events = playUntil(run, (now) =>
      doneBy(now.events, "butterKnife").includes("falls"),
    )
    expect(events.length).toBeGreaterThan(0)
    expect(lost(foes[0])).toBeGreaterThan(before)
  })

  it("needs fewer of them at each level", () => {
    const [one, two, three] = [1, 2, 3].map((level) => summon(level).blows)
    expect(two).toBeLessThan(one)
    expect(three).toBeLessThan(two)
  })

  it("is forgotten when the hero is hit", () => {
    const { blows } = summon(1)
    const run = wearing("butterKnife", { level: 1, floor: FLOOR })
    const [foe] = sturdy(run)
    const strike = () => hurtFoe(run, foe, 10, 1, { kind: "swing" })
    for (let i = 1; i < blows; i += 1) strike()
    hurtHero(run, 1, 0)
    strike()
    expect(doneBy(run.events, "butterKnife")).toEqual([])
  })

  it("scrapes along through those behind, at last", () => {
    const hitsFar = (level: number) => {
      const { run, foes } = summon(level)
      foes[1].x = foes[0].x + 6 * CELL
      play(run, {}, 120)
      return lost(foes[1])
    }
    expect(hitsFar(1)).toBe(0)
    expect(hitsFar(3)).toBeGreaterThan(0)
  })
})
