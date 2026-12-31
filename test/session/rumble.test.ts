import type { Screen } from "@/src/session/game"
import type { Pad } from "@/src/session/pads"
import { createRumble, shakeOf } from "@/src/session/rumble"
import type { GameEvent } from "@/src/sim/events"
import { hurtHero } from "@/src/sim/hurt"
import { newRun, play } from "../sim/play"

const at = { x: 0, y: 0 }
const HIT: GameEvent = {
  type: "foeHit",
  ...at,
  foe: 1,
  damage: 5,
  direction: 1,
}
const HURT: GameEvent = { type: "heroHurt", ...at, damage: 5 }

const setup = (rumble = 1) => {
  const playEffect = vi.fn(() => Promise.resolve())
  const pad: Pad = { axes: [], buttons: [] }
  const withMotors = Object.assign(pad, { vibrationActuator: { playEffect } })
  let held: typeof withMotors | null = withMotors
  const made = createRumble({ comfort: { rumble }, pad: () => held })
  const run = newRun()
  const step = (events: GameEvent[], isPaused = false) => {
    run.events = events
    const screen: Screen = { name: "run", run, isPaused, bought: [] }
    made.step({ screen })
  }
  return { playEffect, step, letGo: () => (held = null) }
}

describe("the rumble", () => {
  it("is that of the strongest blow, and most when the hero is hurt", () => {
    expect(shakeOf([{ type: "jump", ...at }])).toBe(null)
    expect(shakeOf([HIT, HURT, HIT])).toEqual(shakeOf([HURT]))
    expect(shakeOf([HURT])?.heavy).toBeGreaterThan(shakeOf([HIT])?.heavy ?? 1)
  })

  it("is short", () => {
    expect(shakeOf([HURT])?.ms).toBeLessThanOrEqual(250)
    expect(shakeOf([HIT])?.ms).toBeLessThanOrEqual(80)
  })

  it("comes once for each blow, and not again while the game is paused", () => {
    const { step, playEffect } = setup()
    const events = [HURT]
    step(events)
    for (let i = 0; i < 60; i += 1) step(events, true)
    step(events)
    expect(playEffect).toHaveBeenCalledOnce()
  })

  it("isn't broken off by a lighter one", () => {
    const { step, playEffect } = setup()
    step([HURT])
    step([HIT])
    expect(playEffect).toHaveBeenCalledOnce()
    for (let i = 0; i < 60; i += 1) step([])
    step([HIT])
    expect(playEffect).toHaveBeenCalledTimes(2)
  })

  it("can be turned off, and isn't there for the keys", () => {
    const off = setup(0)
    off.step([HURT])
    expect(off.playEffect).not.toHaveBeenCalled()
    const { step, playEffect, letGo } = setup()
    letGo()
    step([HURT])
    expect(playEffect).not.toHaveBeenCalled()
  })

  it("comes from what really happens in a run", () => {
    const run = newRun()
    play(run, {}, 1)
    hurtHero(run, 5, 0)
    expect(shakeOf(run.events)).toEqual(shakeOf([HURT]))
  })
})
