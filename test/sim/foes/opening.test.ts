import { describe, expect, it } from "vitest"
import { kindOf } from "@/src/sim/stepFoes"
import { stepRun } from "@/src/sim/run"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import { isOpen, openingOf } from "@/src/sim/foes/opening"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "@/test/bot/bot"
import { walkIn } from "@/test/bot/unhurt"

/*
 * Those that lie open soon in a fight. What the others need for it is played in
 * tests of their own, and is asked for there.
 */
const LORDS: readonly FoeName[] = [
  "tollcrab",
  "eiderdowager",
  "tallboyar",
  "hundredwight",
  "bridegone",
  "stenotaph",
  "notarantula",
  "huffkin",
]
const LONGEST = 1500

const lordIn = ({ rooms, at }: Run, name: FoeName) => {
  const foe = rooms[at].foes.find(({ kind }) => kind === name)
  if (!foe) throw new Error(`No ${name} is there`)
  return foe
}

describe("a lord that lies open", () => {
  it.each(LORDS)("is %s, for a while that runs out", (name) => {
    const run = walkIn(name, "bellguard", 3)
    const foe = lordIn(run, name)
    const bot = createBot(run, LEVELS.decent, { random: 9 })
    const play = (until: () => boolean) => {
      for (let i = 0; i < LONGEST && !until(); i += 1) {
        run.hero.health = run.stats.health
        stepRun(run, bot.input())
      }
      expect(until()).toBe(true)
    }
    // Nobody lies open who has only just been met.
    expect(isOpen(foe, run)).toBe(false)
    play(() => isOpen(foe, run))

    let least = 1
    play(() => {
      const opening = openingOf(foe, run)
      if (!opening) return true
      // It does no harm then, and nothing keeps a blow off.
      expect(foe.mood).not.toBe("strike")
      expect(kindOf(name).guards?.(foe, run, run.hero.facing) ?? false).toBe(
        false,
      )
      expect(opening.left).toBeLessThanOrEqual(opening.of)
      least = Math.min(least, opening.left / opening.of)
      return false
    })
    // What is left of it is seen to go by.
    expect(least).toBeLessThan(0.5)
  })

  it("tells of no blow at a tollcrab that it did little", () => {
    const blowIn = (mood: Foe["mood"]) => {
      const run = walkIn("tollcrab", "bellguard", 3)
      const foe = lordIn(run, "tollcrab")
      Object.assign(foe, { attack: "clapper", mood, moodSteps: 0 })
      foe.safeSteps = 0
      hurtFoe(run, foe, 10, 1, { kind: "swing" })
      return run.events.find(({ type }) => type === "foeHit")
    }
    for (const mood of ["idle", "windup", "strike", "rest"] as const) {
      expect(blowIn(mood)).toBeDefined()
      expect(blowIn(mood)).not.toHaveProperty("isDull")
    }
  })

  it("isn't open to somebody whose blows it can't feel", () => {
    const run = walkIn("tollcrab", "bellguard", 3)
    const foe = lordIn(run, "tollcrab")
    Object.assign(foe, {
      attack: "stars",
      mood: "rest",
      moodSteps: 0,
      safeSteps: 0,
    })
    expect(isOpen(foe, run)).toBe(true)
    foe.safeSteps = 2
    expect(isOpen(foe, run)).toBe(false)
  })
})
