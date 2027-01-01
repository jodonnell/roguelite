import { describe, expect, it } from "vitest"
import { champions } from "@/src/sim/champions"
import { TRICK } from "@/src/sim/champions/champion"
import { type FoeName, foes } from "@/src/sim/foes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createFoe } from "@/src/sim/stepFoes"
import { type TrapName, traps } from "@/src/sim/traps"
import { ownVoices, windUp } from "@/src/sound/foes"
import { trickVoices } from "@/src/sound/foes/tricks"
import { soundOfTrap } from "@/src/sound/traps"
import { newRun, play } from "../sim/play"
import { listenIn } from "./listenIn"
import { WINDUP_STEPS, WINDUPS } from "./windups"

/** How many seconds a foe really winds up for. */
const windupOf = (kind: FoeName, attack: string): number => {
  const known = WINDUP_STEPS[`${kind} ${attack}`]
  if (known) return known / STEPS_PER_SECOND
  const run = newRun()
  const { hero } = run
  hero.safeSteps = 10_000
  const foe = createFoe(kind, 900, hero.x + 200, hero.y)
  Object.assign(foe, { mood: "windup", attack, isGrounded: true })
  run.rooms[run.at].foes = [foe]
  play(run, {}, 600, () => foe.mood !== "windup")
  expect(foe.mood).toBe("strike")
  return run.step / STEPS_PER_SECOND
}

/** The last of it may ring on a little into the strike. */
const expectToLast = (ends: readonly number[], seconds: number) => {
  const heard = Math.max(...ends)
  expect(heard).toBeGreaterThan(seconds * 0.85)
  expect(heard).toBeLessThan(seconds * 1.25)
}

const names = Object.keys(foes) as FoeName[]

describe.each(names)("the warning of the %s", (kind) => {
  it("is its own", () => expect(ownVoices[kind]?.windup).toBeDefined())

  it.each(WINDUPS[kind] ?? [""])(
    "lasts as long as its wind-up %s",
    (attack) => {
      const { ends, synth } = listenIn()
      windUp(synth, { foe: kind, attack, turn: 0 })
      expectToLast(ends, windupOf(kind, attack))
    },
  )
})

describe.each(Object.keys(trickVoices) as (keyof typeof champions)[])(
  "the trick of the great %s",
  (kind) => {
    it("is heard for as long as it takes", () => {
      const { ends, synth } = listenIn()
      windUp(synth, { foe: kind, attack: TRICK, turn: 0 })
      const trick = champions[kind]?.trick
      // One that only does more than usual takes as long as usual.
      const seconds =
        trick && "windupSteps" in trick
          ? trick.windupSteps / STEPS_PER_SECOND
          : windupOf(kind, "")
      expectToLast(ends, seconds)
    })
  },
)

describe.each(Object.keys(traps) as TrapName[])("the trap %s", (trap) => {
  it("is heard for as long as it winds up", () => {
    const { ends, synth } = listenIn()
    soundOfTrap(synth, trap, "windup")
    expectToLast(ends, traps[trap].windup / STEPS_PER_SECOND)
  })
})
