import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import { cast, EMPTY, foeOf, holding, lostBy, quietFoe, thingsOf } from "./cast"

const shadowed = (kind: FoeName = "candleback") => {
  const run = holding("afraidOfItsShadow", EMPTY)
  const { x, y } = run.hero
  quietFoe(run, createFoe(kind, 5, x + 6 * CELL, y))
  foeOf(run).isGrounded = true
  cast(run)
  return run
}
/** It attacks, and rests from that again. */
const attack = (run: Run) => {
  const foe = foeOf(run)
  const before = lostBy(run)
  playUntil(run, ({ freeze }) => freeze === 0)
  foe.stunSteps = 0
  setMood(foe, "strike")
  play(run, {}, 14)
  Object.assign(foe, { mood: "rest", moodSteps: -100_000 })
  play(run, {}, 40)
  return lostBy(run) - before
}

describe("Afraid of Its Shadow", () => {
  it("does nothing to a foe that keeps still", () => {
    const run = shadowed()
    play(run, {}, 120)
    expect(lostBy(run)).toBe(0)
  })

  it("hits the foe each time that it attacks, and then goes away", () => {
    const run = shadowed()
    play(run, {}, 40)
    expect(attack(run)).toBeGreaterThan(0)
    let count = 1
    while (thingsOf(run, "shadow").length > 0 && count < 20) {
      expect(attack(run)).toBeGreaterThan(0)
      count += 1
    }
    expect(count).toBeGreaterThan(1)
    expect(count).toBeLessThan(20)
    expect(attack(run)).toBe(0)
  })

  it("breaks off the attack of a light one", () => {
    const run = shadowed()
    setMood(foeOf(run), "strike")
    playUntil(run, () => lostBy(run) > 0)
    expect(foeOf(run).mood).toBe("idle")
  })

  it("is as strong as whoever it belongs to", () => {
    const hit = (kind: FoeName) => {
      const run = shadowed(kind)
      play(run, {}, 40)
      return attack(run)
    }
    expect(hit("candleback")).toBeGreaterThan(hit("slipsmith"))
  })

  it("throws it back, away from whom it meant to hit", () => {
    const run = shadowed()
    setMood(foeOf(run), "strike")
    playUntil(run, () => lostBy(run) > 0)
    const { x } = foeOf(run)
    Object.assign(foeOf(run), { mood: "rest", moodSteps: -100_000 })
    play(run, {}, 40)
    expect(foeOf(run).x).toBeGreaterThan(x)
  })

  it("minds no guard, as it has the same one", () => {
    const run = shadowed("pewter")
    play(run, {}, 40)
    foeOf(run).facing = -1
    expect(attack(run)).toBeGreaterThan(0)
  })

  it("has no use without anybody there, and is kept", () => {
    const run = holding("afraidOfItsShadow", EMPTY)
    const { effort } = run.spell ?? {}
    cast(run)
    expect(run.spell?.effort).toBe(effort)
  })

  it("asks to be cast when somebody winds up", () => {
    const run = holding("afraidOfItsShadow", EMPTY)
    const { x, y } = run.hero
    quietFoe(
      run,
      createFoe("candleback", 5, x + 3 * CELL, y),
      createFoe("candleback", 6, x + 6 * CELL, y),
    )
    const [, far] = run.rooms[run.at].foes
    expect(spells.afraidOfItsShadow.aims(run)).toEqual([])
    far.mood = "windup"
    expect(spells.afraidOfItsShadow.aims(run)).toEqual([{ x: far.x, y: far.y }])
    // And then it is that one whose shadow gets up.
    cast(run)
    expect(thingsOf(run, "shadow")[0].foe).toBe(far.id)
  })
})
