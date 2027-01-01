import { debugPlaces, type Strength } from "@/src/sim/debug"
import { onward } from "@/src/sim/descent"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { stepRun } from "@/src/sim/run"
import { beginDebug } from "../sim/debugRuns"
import { HANDS } from "./hands"
import { watchAll } from "./onwards"

const MINUTE = 60 * STEPS_PER_SECOND
/** Whoever is before a great door goes in first, as somebody would. */
const GOES_IN = 5

/** Plays a minute from each place of the debug page, with each hero of this strength. */
export const testEveryPlace = (strength: Strength) =>
  describe.each(Object.keys(heroes) as HeroName[])("the %s", (hero) => {
    it.each(debugPlaces.flat())("plays for a minute from $id", (place) => {
      const seed = 1 + Object.keys(heroes).indexOf(hero)
      let run = beginDebug({ place, hero, strength, seed, cannotFall: true })
      const hands = HANDS.wandering({ random: seed })
      const watcher = watchAll(run)
      let steps = 0
      while (steps < MINUTE && !run.ending) {
        const isGoingIn = steps < GOES_IN && place.beginsAt === "greatDoor"
        stepRun(run, isGoingIn ? { ...NO_INPUT, up: true } : hands(run))
        watcher.look()
        steps += 1
        const next = onward(run)
        if (next !== run) watcher.goOn((run = next))
      }
      expect(watcher.troubles()).toEqual([])
      expect(run.ending).not.toBe("fallen")
      if (!run.ending) expect(steps).toBe(MINUTE)
    })
  })
