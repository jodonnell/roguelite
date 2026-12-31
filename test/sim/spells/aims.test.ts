import { describe, expect, it } from "vitest"
import { aimsNow, freshSpell } from "@/src/sim/conjure"
import { CELL } from "@/src/sim/grid"
import { type SpellName, spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { cast, EMPTY, holding, lostBy, quietFoe } from "./cast"
import { play } from "@/test/sim/play"

const names = Object.keys(spells) as SpellName[]

/** A run with foes on the ground, so many cells ahead of the hero. */
const withFoes = (name: SpellName, ...ahead: number[]): Run => {
  const run = holding(name, EMPTY)
  const { x, y } = run.hero
  quietFoe(
    run,
    ...ahead.map((cells, i) =>
      createFoe("candleback", 5 + i, x + cells * CELL, y),
    ),
  )
  return run
}
const aimsOf = (run: Run, name: SpellName) => spells[name].aims(run)

describe("what a spell is good for right now", () => {
  it.each(names)("%s has no use if nobody is there", (name) => {
    expect(aimsOf(holding(name, EMPTY), name)).toEqual([])
  })

  it.each(names)("%s changes nothing by being asked", (name) => {
    const run = withFoes(name, 2, 4)
    const before = structuredClone(run)
    aimsOf(run, name)
    expect(run).toEqual(before)
  })

  it("tells whom the frame would catch, and nobody behind", () => {
    const run = withFoes("stillLife", 4, -3)
    const [ahead] = run.rooms[run.at].foes
    expect(aimsOf(run, "stillLife")).toEqual([{ x: ahead.x, y: ahead.y }])
  })

  it("tells whom the needle would sew, if there are two", () => {
    expect(aimsOf(withFoes("stitchInTime", 4), "stitchInTime")).toEqual([])
    const both = withFoes("stitchInTime", 4, 8)
    expect(aimsOf(both, "stitchInTime")).toHaveLength(2)
  })

  it("tells who would fall, if it is worth it", () => {
    expect(aimsOf(withFoes("wrongWayUp", 4), "wrongWayUp")).toEqual([])
    expect(aimsOf(withFoes("wrongWayUp", 4, 8), "wrongWayUp")).toHaveLength(2)
  })

  it("tells a boss apart, which is worth both of them alone", () => {
    for (const name of ["wrongWayUp", "stitchInTime"] as const) {
      const run = holding(name, EMPTY)
      const { x, y } = run.hero
      quietFoe(run, createFoe("tollcrab", 5, x + 6 * CELL, y))
      expect(aimsOf(run, name)).toHaveLength(1)
    }
  })

  it("keeps the candle until much health is lost, and then tells whom it reaches", () => {
    const run = withFoes("downToTheWick", 1, 6)
    expect(aimsOf(run, "downToTheWick")).toEqual([])
    run.hero.health = run.stats.health * 0.4
    expect(aimsOf(run, "downToTheWick")).toHaveLength(1)
    run.hero.health = 1
    expect(aimsOf(run, "downToTheWick")).toHaveLength(2)
  })

  it("tells where the bathtub would meet somebody", () => {
    const run = withFoes("somebodysBathtub", 3)
    expect(aimsOf(run, "somebodysBathtub")).toHaveLength(1)
    cast(run)
    play(run, {}, 90)
    expect(lostBy(run)).toBeGreaterThan(0)
    expect(
      aimsOf(withFoes("somebodysBathtub", -4), "somebodysBathtub"),
    ).toEqual([])
  })

  it("tells where the cabbage would go, once somebody comes that way", () => {
    const run = withFoes("springCabbage", 4)
    const [foe] = run.rooms[run.at].foes
    play(run, {}, 2)
    expect(aimsOf(run, "springCabbage")).toEqual([])
    foe.vx = -2
    const [place] = aimsOf(run, "springCabbage")
    expect(place.x).toBeGreaterThan(run.hero.x)
    expect(place.x).toBeLessThan(foe.x)
  })

  it("tells to fly when somebody is about to strike", () => {
    const run = withFoes("paperDart", 3)
    expect(aimsOf(run, "paperDart")).toEqual([])
    run.rooms[run.at].foes[0].mood = "windup"
    expect(aimsOf(run, "paperDart")).toHaveLength(1)
  })

  it("tells to take it back as long as the splinters hang there", () => {
    const run = withFoes("takeItBack", 3)
    run.events = [{ type: "heroHurt", damage: 20, x: 0, y: 0 }]
    spells.takeItBack.watch?.(run)
    expect(aimsOf(run, "takeItBack")).toHaveLength(1)
  })
})

describe("what the key would do now", () => {
  it("is told of the spell in the hand, if that can be cast", () => {
    const run = withFoes("stillLife", 4)
    expect(aimsNow(run)).toMatchObject({ name: "stillLife" })
    expect(aimsNow(run)?.places).toHaveLength(1)
    cast(run)
    expect(aimsNow(run)).toBeNull()
  })

  it("is told of the one in the pocket once that is due", () => {
    const run = withFoes("stillLife", 4)
    run.pocket = freshSpell("takeItBack")
    expect(aimsNow(run)?.name).toBe("stillLife")
    run.events = [{ type: "heroHurt", damage: 20, x: 0, y: 0 }]
    spells.takeItBack.watch?.(run)
    expect(aimsNow(run)?.name).toBe("takeItBack")
  })
})
