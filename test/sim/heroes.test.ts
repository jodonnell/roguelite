import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "./play"

const names = Object.keys(heroes) as HeroName[]

const facing = (name: HeroName, floor = "#..@.c...........#") => {
  const run = runIn(
    `
##################
#................#
#................#
#................#
#................#
${floor}
##################
`,
    {
      heir: { name: "Wren", hero: name, quirk: "storyteller" },
      stats: heroes[name].stats,
    },
  )
  run.hero.safeSteps = 10_000
  for (const foe of run.rooms[run.at].foes) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
const foeOf = (run: Run) => run.rooms[run.at].foes[0]

/** The health that one press of a button takes from the foe. */
const taken = (
  name: HeroName,
  key: "attack" | "spell",
  floor?: string,
): number => {
  const run = facing(name, floor)
  const foe = foeOf(run)
  const { health } = foe
  play(run, { [key]: true }, 1)
  play(run, {}, 90)
  return health - foe.health
}

describe("the heroes", () => {
  it.each(names)("%s hurts a foe that is before it", (name) => {
    expect(taken(name, "attack")).toBeGreaterThan(0)
  })

  it("has a thief who stabs more often than anybody else", () => {
    const hitsOf = (name: HeroName) =>
      play(facing(name), { attack: true }, 90).filter(
        ({ type }) => type === "foeHit",
      ).length
    for (const name of names.filter((other) => other !== "magpie")) {
      expect(hitsOf("magpie")).toBeGreaterThan(2 * hitsOf(name))
    }
  })

  it("has a grandmother who reaches farthest, a miller who hits hardest, and four who take a lot", () => {
    const ranked = (stat: "reach" | "damage" | "health") =>
      [...names].sort((a, b) => heroes[b].stats[stat] - heroes[a].stats[stat])
    const most = (stat: "reach" | "damage") => ranked(stat)[0]
    expect(most("reach")).toBe("grandmother")
    expect(most("damage")).toBe("miller")
    const heavy = ["bellguard", "doorward", "miller", "warhorse"]
    expect(ranked("health").slice(0, 4).sort()).toEqual(heavy)
    expect(ranked("health")[0]).toBe("miller")
  })
})
