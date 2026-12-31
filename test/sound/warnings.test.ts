import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { ATTACKS as WEIGHTY } from "@/src/sim/foes/hundredwightAttacks"
import { ATTACKS } from "@/src/sim/foes/tollcrabAttacks"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createFoe } from "@/src/sim/stepFoes"
import { ownVoices } from "@/src/sound/foes"
import { newRun, play } from "../sim/play"
import { listenIn } from "./listenIn"

/** How many seconds a foe really winds up for. */
const windupOf = (kind: FoeName, attack: string): number => {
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

const names = Object.keys(ownVoices) as FoeName[]
const expectToLast = (kind: FoeName, attack: string, seconds: number) => {
  const { ends, synth } = listenIn()
  ownVoices[kind]?.windup?.(synth, attack)
  const heard = Math.max(...ends)
  expect(heard).toBeGreaterThan(seconds * 0.85)
  // The last of it may ring on a little into the strike.
  expect(heard).toBeLessThan(seconds * 1.25)
}

const ATTACKS_OF: Partial<Record<FoeName, object>> = {
  hundredwight: WEIGHTY,
  tollcrab: ATTACKS,
}
const attacksOf = (kind: FoeName) => Object.keys(ATTACKS_OF[kind] ?? { "": 0 })

describe.each(names)("the warning of the %s", (kind) => {
  it.each(attacksOf(kind))("lasts as long as its wind-up %s", (attack) => {
    expectToLast(kind, attack, windupOf(kind, attack))
  })
})
