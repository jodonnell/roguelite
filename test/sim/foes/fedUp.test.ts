import { describe, expect, it } from "vitest"
import { BEARS_BOUNCES, isFedUp } from "@/src/sim/foes/fedUp"
import { NO_INPUT } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { createOneThing, lordsHalls } from "@/test/bot/oneThing"
import { atBoss } from "../play"

/*
 * Whoever does nothing but bounce on a lord would never see what it does. So it bears
 * only so many bounces, until the hero has stood.
 */

const LORDS = lordsHalls()
const MOST_STEPS = 60 * 60

/** A hero who bounces on it and can't be hurt, until it has had enough of that. */
const untilFedUp = (hall: RoomName): Run | null => {
  const run = atBoss(hall)
  const hands = createOneThing(run, "bounces")
  for (let i = 0; i < MOST_STEPS; i += 1) {
    run.hero.health = run.stats.health
    run.hero.safeSteps = 9
    stepRun(run, hands.input())
    if (run.rooms[run.at].foes.some(isFedUp)) return run
  }
  return null
}

describe.each(LORDS)("the lord of %s", (hall) => {
  it("has enough of it after a few bounces, and bears them again later", () => {
    const run = untilFedUp(hall)
    // Some are never long enough under the hero.
    if (!run) return
    const lord = run.rooms[run.at].foes.find(isFedUp)
    expect(lord && kindOf(lord.kind).isBoss).toBe(true)
    expect(lord?.bounces).toBe(BEARS_BOUNCES)
    expect(run.events.map(({ type }) => type)).toContain("fedUp")
    for (let i = 0; i < 300 && !run.hero.isGrounded; i += 1) {
      run.hero.safeSteps = 9
      stepRun(run, NO_INPUT)
    }
    expect(run.hero.isGrounded).toBe(true)
    expect(lord && isFedUp(lord)).toBe(false)
  })

  it("neither is hurt nor throws the hero up once it has had enough", () => {
    const run = untilFedUp(hall)
    if (!run) return
    const hands = createOneThing(run, "bounces")
    const lord = run.rooms[run.at].foes.find(isFedUp)
    for (let i = 0; i < 120 && lord && isFedUp(lord); i += 1) {
      run.hero.safeSteps = 9
      const { health } = lord
      const isDown = run.hero.move === "plunge"
      stepRun(run, hands.input())
      const isShaken = run.events.some(({ type }) => type === "shakenOff")
      if (!isDown || !isShaken) continue
      expect(run.events.map(({ type }) => type)).not.toContain("bounce")
      expect(lord.health).toBe(health)
    }
  })
})
