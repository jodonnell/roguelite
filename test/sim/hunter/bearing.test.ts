import { describe, expect, it } from "vitest"
import { stun } from "@/src/sim/heroes/knacks/bell/light"
import { isRobbed } from "@/src/sim/trinkets/robbed"
import { createFoe } from "@/src/sim/stepFoes"
import { setMood } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import { holdFast } from "@/src/sim/tricks/honey"
import { heroes } from "@/src/sim/heroes"
import { play, playUntil, runIn } from "../play"

const HALL = `
########################
#......................#
#......................#
#......................#
#......................#
#..@...................#
########################
########################`

describe("the hunter bears what isn't a blow as a lord does", () => {
  it("can't be held fast", () => {
    expect(holdFast(createFoe("vespergilt", 1, 500, 300), 100)).toBe(false)
  })

  it("only holds its breath when a bell is rung at it", () => {
    const foe = createFoe("vespergilt", 1, 500, 300)
    foe.attack = "rush"
    setMood(foe, "windup")
    stun(foe, { x: 0, y: 0 }, 60)
    expect(foe.mood).toBe("windup")
  })

  it("is soon itself again when it was robbed", () => {
    const lastsFor = (kind: FoeName) => {
      const run = runIn(HALL, {
        ringer: { name: "Wren", hero: "magpie", quirk: "storyteller" },
        stats: heroes.magpie.stats,
      })
      const { hero } = run
      const foe = createFoe(kind, 1, hero.x + 130, hero.y - 20)
      foe.health = 1e6
      run.rooms[run.at].foes = [foe]
      hero.safeSteps = 1e9
      playUntil(run, () => isRobbed(run, foe), { spell: true, right: true })
      let steps = 0
      while (isRobbed(run, foe) && steps < 1000) {
        play(run, {}, 1)
        steps += 1
      }
      return steps
    }
    expect(lastsFor("vespergilt")).toBeLessThan(lastsFor("biter") / 2)
  })
})
