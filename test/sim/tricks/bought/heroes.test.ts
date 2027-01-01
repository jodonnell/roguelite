import { describe, expect, it } from "vitest"
import type { HeroName } from "@/src/sim/heroes"
import { hearBought } from "@/src/sim/tricks/bought"
import type { UpgradeName } from "@/src/sim/upgrades"
import { heroOf } from "@/src/sim/upgrades/tree"
import { play } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const HEALTH = 10_000
const FLOOR = "#...@.c...c....#"

/** A run of the hero whose upgrade it is, and what comes of what its knack tells. */
const telling = (
  name: UpgradeName,
  level: number,
  whats: readonly string[],
  floor = FLOOR,
) => {
  const hero = heroOf(name) as HeroName
  const run = wearing(name, { hero, level, floor })
  play(run, {}, 2)
  const foes = [...foesOf(run)]
  for (const foe of foes) {
    foe.health = HEALTH
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  const done: string[] = []
  for (const what of whats) {
    const { x, y } = foes[0] ?? run.hero
    run.events = [{ type: "knack", hero, what, force: 0, x, y: y - 30 }]
    hearBought(run)
    done.push(...doneBy(run.events, name))
  }
  return { run, foes, done }
}
const lost = (foe: { health: number }) => HEALTH - foe.health

describe("the sixth bee", () => {
  it("brings a friend, so that there are two more at each level", () => {
    const bees = (level: number) => {
      const { knack } = telling("sixthBee", level, []).run.hero
      return knack?.of === "beekeeper" ? knack.bees.length : 0
    }
    expect(bees(1)).toBe(bees(0) + 2)
    expect(bees(2)).toBe(bees(0) + 4)
  })
})

describe("the second knock", () => {
  it("goes off once more after a burst, and at last twice", () => {
    const knock = (level: number) => {
      const { run, foes } = telling("doorKnocker", level, ["burst 2"])
      const events = play(run, {}, 80)
      return { count: doneBy(events, "doorKnocker").length, foe: foes[0] }
    }
    expect(knock(1).count).toBe(1)
    expect(knock(3).count).toBe(2)
    expect(lost(knock(2).foe)).toBeGreaterThan(lost(knock(1).foe))
  })
})

describe("thunder under the hooves", () => {
  it("leaves fire behind a gallop, and none behind a trot", () => {
    const run = wearing("thunderHooves", {
      hero: "warhorse",
      floor: "#.@............#",
    })
    expect(doneBy(play(run, { right: true }, 20), "thunderHooves")).toEqual([])
    const events = play(run, { right: true }, 90)
    expect(doneBy(events, "thunderHooves").length).toBeGreaterThan(1)
  })
})

describe("the second wave", () => {
  it("rolls to both sides", () => {
    const { run } = telling("secondWave", 1, ["surface"])
    expect(run.shots.map(({ vx }) => Math.sign(vx)).toSorted()).toEqual([-1, 1])
  })
})
