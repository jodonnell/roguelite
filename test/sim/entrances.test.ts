import { describe, expect, it } from "vitest"
import { lordNames, lords } from "@/src/sim/lords"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss } from "./play"

/** Those that have a great door, so that one can know who is behind it. */
const halls = [
  ...new Set(
    lordNames.flatMap((name) =>
      lords[name].hall === lords.nobody.hall ? [] : [lords[name].hall],
    ),
  ),
]
/** So long one has to find one's way in, however well one knows who lives there. */
const TO_LOOK_AROUND = 40

/** When a lord first warns, and for how long, if the hero only stands there. */
const firstWarning = (hall: (typeof halls)[number], isKnown: boolean) => {
  const run = atBoss(hall)
  run.lordDoors = run.lordDoors.map((door) => ({ ...door, isKnown }))
  const isWarning = () =>
    run.rooms[run.at].foes.some(
      ({ kind, mood }) => kindOf(kind).isBoss && mood === "windup",
    )
  let [from, steps] = [0, 0]
  for (let i = 1; i < 1500; i += 1) {
    run.hero.safeSteps = 100
    stepRun(run, NO_INPUT)
    if (isWarning()) {
      from ||= i
      steps += 1
    } else if (from) break
  }
  return { from, steps }
}

/** It only comes down from where it hangs, and is there as soon as it lands. */
const DROPS_IN = lords.tollcrab.hall

describe("the entrance of a lord", () => {
  it.each(halls.filter((hall) => hall !== DROPS_IN))(
    "is shorter in %s once one has seen it",
    (hall) => {
      const first = firstWarning(hall, false)
      const again = firstWarning(hall, true)
      expect(again.from).toBeLessThan(first.from)
      expect(again.from).toBeGreaterThan(TO_LOOK_AROUND)
      // What comes then warns at its own pace.
      expect(again.steps).toBeGreaterThan(10)
    },
  )
})
