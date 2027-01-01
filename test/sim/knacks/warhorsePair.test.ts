import { describe, expect, it } from "vitest"
import { setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import {
  isGalloping,
  RUN_UP_STEPS,
  type WarhorseKnack,
} from "@/src/sim/heroes/knacks/warhorse"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { inFight, pairOf, placeHero } from "../foes/duetStage"

/** Huffkin and Dame Treble, and a horse that comes at them. */
const RIGHT = { right: true }
const knackOf = ({ hero }: Run) => hero.knack as WarhorseKnack

/** They only look on, so that nothing but the horse does anything. */
const facing = (apart = 4 * CELL) => {
  const run = inFight(1, "warhorse")
  const [bellows, pipe] = pairOf(run)
  for (const foe of [bellows, pipe]) {
    setMood(foe, "idle")
    Object.assign(foe, { attack: "ready", moodSteps: -10_000, wary: "" })
  }
  bellows.x = 18 * CELL
  pipe.x = bellows.x + apart
  placeHero(run, 3 * CELL)
  return { run, bellows, pipe }
}
/** Rides through both, and out behind them. */
const rideThrough = ({ run, pipe }: ReturnType<typeof facing>) =>
  playUntil(
    run,
    ({ hero }) => hero.x > pipe.x + 2 * CELL,
    RIGHT,
    RUN_UP_STEPS * 4,
  )

describe("a gallop through both of the pair", () => {
  it("knocks their heads together: they quarrel, and both are open", () => {
    const now = facing()
    const events = rideThrough(now)
    expect(events.map(({ type }) => type)).toContain("quarrel")
    for (const foe of pairOf(now.run)) {
      expect(foe.attack).toBe("quarrel")
      expect(foe.mood).toBe("rest")
    }
    expect(
      events.some((e) => e.type === "knack" && e.what === "headsTogether"),
    ).toBe(true)
  })

  it("hits the second of them in full, as that is what opens them", () => {
    const { run, bellows, pipe } = facing()
    const [first, second] = [bellows.health, pipe.health]
    rideThrough({ run, bellows, pipe })
    expect(second - pipe.health).toBeGreaterThan(3 * (first - bellows.health))
  })

  it("goes on, and comes back at both while they are still at it", () => {
    const now = facing()
    const { run, bellows, pipe } = now
    rideThrough(now)
    const before = bellows.health + pipe.health
    play(run, { left: true, dash: true }, 1)
    const isMet = () => bellows.health + pipe.health < before
    playUntil(run, isMet, { left: true })
    expect(pipe.attack).toBe("quarrel")
    playUntil(
      run,
      ({ hero }) => hero.x < bellows.x - 2 * CELL,
      { left: true },
      RUN_UP_STEPS * 3,
    )
    expect(isGalloping(knackOf(run))).toBe(true)
    const took = before - bellows.health - pipe.health
    expect(took).toBeGreaterThan(run.stats.damage * 6)
  })

  it("does nothing of the kind when it only meets one", () => {
    const now = facing()
    now.pipe.x = 29 * CELL
    const { run, bellows } = now
    playUntil(run, ({ hero }) => hero.x > bellows.x + 2 * CELL, RIGHT)
    expect(bellows.attack).not.toBe("quarrel")
  })

  it("isn't fallen for twice in a row", () => {
    const now = facing()
    rideThrough(now)
    for (const foe of pairOf(now.run)) {
      setMood(foe, "idle")
      Object.assign(foe, { attack: "ready", moodSteps: -10_000 })
    }
    placeHero(now.run, 3 * CELL)
    knackOf(now.run).ridden = []
    rideThrough(now)
    expect(pairOf(now.run)[0].attack).not.toBe("quarrel")
  })
})
