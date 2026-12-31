import { describe, expect, it } from "vitest"
import { type Heir, statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import { type play, runIn } from "./play"

/*
 * What the upgrades do that change how one fights, and not only numbers.
 */

const foesOf = (run: Run) => run.rooms[run.at].foes
const typesOf = (events: ReturnType<typeof play>) =>
  events.map(({ type }) => type)

type Outfit = Readonly<{ hero?: HeroName; level?: number; floor?: string }>

/** A run with an upgrade, among foes that do nothing. */
const wearing = (
  name: UpgradeName,
  { hero = "bellguard", level = 1, floor = "#......@.......#" }: Outfit = {},
): Run => {
  const heir: Heir = { name: "Wren", hero, quirk: "storyteller" }
  const run = runIn(
    `
################
#..............#
#..............#
#..............#
#..............#
#..............#
#..............#
${floor}
################
`,
    { heir, stats: statsOf(heir, { [name]: level }) },
  )
  for (const foe of foesOf(run)) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}

describe("the spare egg", () => {
  const fall = (run: Run) => {
    run.hero.safeSteps = 0
    hurtHero(run, 10_000, 0)
  }

  it("hatches where the hero would fall, once in a run", () => {
    const run = wearing("spareEgg")
    fall(run)
    expect(run.ending).toBe(null)
    expect(run.hero.health).toBeGreaterThan(0)
    expect(run.hero.health).toBeLessThan(run.stats.health)
    expect(typesOf(run.events)).toContain("hatch")
    // What felled the hero can't do so again at once.
    expect(hurtHero(run, 10_000, 0)).toBe(false)
    fall(run)
    expect(run.ending).toBe("fallen")
  })

  it("has more health in it at the next level", () => {
    const healthAfter = (level: number) => {
      const run = wearing("spareEgg", { level })
      fall(run)
      return run.hero.health
    }
    expect(healthAfter(2)).toBeGreaterThan(healthAfter(1))
  })
})
