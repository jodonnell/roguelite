import { expect, it } from "vitest"
import { champions } from "@/src/sim/champions"
import { crown } from "@/src/sim/champions/crown"
import type { FoeName } from "@/src/sim/foes"
import { BEARS_BOUNCES, isFedUp } from "@/src/sim/foes/fedUp"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import { stepRun } from "@/src/sim/run"
import { createOneThing } from "@/test/bot/oneThing"
import { play, runIn } from "../play"

const WIDE = 32
const line = (what: string) => `#${what.repeat(WIDE - 2)}#`
const HALL = [
  line("#"),
  ...Array.from({ length: 12 }, () => line(".")),
  `#${".".repeat(12)}@${".".repeat(WIDE - 15)}#`,
  line("#"),
].join("\n")
const MOST_STEPS = 60 * 30

it.each(Object.keys(champions) as FoeName[])(
  "a champion %s bears only so many bounces, until the hero has stood",
  (name) => {
    const run = runIn(HALL)
    const { hero } = run
    const up = kindOf(name).flies ? 150 : 0
    const foe = crown(createFoe(name, 50, hero.x + 400, hero.y - up))
    if (foe.reign) foe.reign.pact = "refused"
    foe.health = 1e5
    run.rooms[run.at].foes = [foe]
    const hands = createOneThing(run, "bounces")
    for (let i = 0; i < MOST_STEPS && !isFedUp(foe); i += 1) {
      hero.health = run.stats.health
      hero.safeSteps = 9
      stepRun(run, hands.input())
      expect(foe.bounces).toBeLessThanOrEqual(BEARS_BOUNCES)
    }
    // Some are never long enough under the hero.
    if (!isFedUp(foe)) return
    for (let i = 0; i < 300 && !hero.isGrounded; i += 1) play(run, {}, 1)
    play(run, {}, 1)
    expect(isFedUp(foe)).toBe(false)
  },
)
