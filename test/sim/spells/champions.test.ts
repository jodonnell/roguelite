import { describe, expect, it } from "vitest"
import { crown } from "@/src/sim/champions/crown"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { SpellName } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { mayBegin } from "@/src/sim/turns"
import { play, playUntil } from "@/test/sim/play"
import { untilTrick } from "../champions/arena"
import { cast, deedsOf, EMPTY, foeOf, holding, thingsOf } from "./cast"

const LONG_HEALTH = 10_000

/** A hero with this spell, and foes that stand to its right. */
const facing = (spell: SpellName, ...foes: Foe[]) => {
  const run = holding(spell, EMPTY)
  run.rooms[run.at].foes = foes
  for (const foe of foes) {
    foe.x += run.hero.x
    Object.assign(foe, { y: run.hero.y, homeX: foe.x, isGrounded: true })
    foe.health = LONG_HEALTH
  }
  return run
}
const foe = (kind: FoeName, id: number, cells: number) =>
  createFoe(kind, id, cells * CELL, 0)
const quiet = (one: Foe) =>
  Object.assign(one, { mood: "rest", moodSteps: -LONG_HEALTH })
const isHeld = (one: Foe) => () => one.heldSteps > 0

describe("a frame around a champion", () => {
  const caught = () => {
    const lord = crown(foe("sloshpot", 5, 4))
    const run = facing("stillLife", lord)
    untilTrick(run, lord)
    cast(run)
    playUntil(run, isHeld(lord))
    return { run, lord }
  }

  it("holds it for a moment only", () => {
    const stepsOf = (one: Foe) => {
      const run = facing("stillLife", quiet(one))
      cast(run)
      playUntil(run, isHeld(one))
      return one.heldSteps
    }
    const [lord, other] = [
      crown(foe("candleback", 5, 4)),
      foe("candleback", 5, 4),
    ]
    expect(stepsOf(lord)).toBeLessThan(stepsOf(other) / 2)
  })

  it("puts off its trick, but doesn't break it off", () => {
    const { run, lord } = caught()
    const { moodSteps } = lord
    expect(lord).toMatchObject({ mood: "windup", attack: "trick" })
    playUntil(run, () => lord.heldSteps === 1)
    expect(lord.moodSteps).toBe(moodSteps)
    run.hero.safeSteps = LONG_HEALTH
    playUntil(run, ({ shots }) => shots.length > 0)
    expect(lord).toMatchObject({ mood: "strike", attack: "trick" })
  })
})

describe("foes that do something together", () => {
  const paired = (spell: SpellName) => {
    const [ram, wax] = [foe("candleback", 1, 5), foe("candleback", 2, -5)]
    const run = facing(spell, ram, wax)
    run.hero.safeSteps = LONG_HEALTH
    for (const one of [ram, wax]) one.moodSteps = 25
    playUntil(run, () => ram.mood === "windup" && !!ram.bond)
    return { run, ram, wax }
  }

  it("break it off when one of them is held", () => {
    const { run, ram, wax } = paired("stillLife")
    cast(run, { right: true })
    playUntil(run, isHeld(ram))
    play(run, {}, 1)
    expect([ram.bond, wax.bond]).toEqual([null, null])
    expect(wax.mood).toBe("idle")
  })

  it("break it off when one of them is flung", () => {
    const { run, ram, wax } = paired("springCabbage")
    cast(run)
    const [cabbage] = thingsOf(run, "sprout")
    cabbage.x = wax.x
    playUntil(run, () => wax.vy < 0)
    playUntil(run, ({ freeze }) => freeze === 0)
    play(run, {}, 1)
    expect([ram.bond, wax.bond]).toEqual([null, null])
  })

  it("don't begin as long as one is held", () => {
    const [ram, wax] = [foe("candleback", 1, 5), foe("candleback", 2, -5)]
    const run = facing("stillLife", ram, wax)
    for (const one of [ram, wax]) one.moodSteps = 25
    ram.heldSteps = 60
    play(run, {}, 30)
    expect(ram.bond).toBeNull()
  })
})

describe("the turns of foes", () => {
  it("pass a foe by that is held", () => {
    const [held, next] = [foe("candleback", 1, 4), foe("candleback", 2, 6)]
    const run = facing("stillLife", held, next)
    // It would have been next, or is in the middle of it.
    held.waited = 100
    expect(mayBegin(next, run)).toBe(false)
    held.heldSteps = 50
    expect(mayBegin(next, run)).toBe(true)
    Object.assign(held, { waited: 0, mood: "windup", moodSteps: 30 })
    expect(mayBegin(next, run)).toBe(true)
  })
})

describe("a champion that is thrown", () => {
  const highest = (run: Run, one: Foe) => {
    let top = one.y
    play(run, {}, 90, () => {
      top = Math.min(top, one.y)
      return false
    })
    return run.hero.y - top
  }
  const flung = (one: Foe) => {
    const run = facing("springCabbage", quiet(one))
    cast(run)
    playUntil(run, () => thingsOf(run, "grown").length > 0)
    one.x = thingsOf(run, "grown")[0].x
    run.hero.x -= 4 * CELL
    return { run, high: highest(run, one) }
  }

  it("flies less high from a cabbage, but it flies", () => {
    const lord = flung(crown(foe("candleback", 5, 8))).high
    const other = flung(foe("candleback", 5, 8)).high
    expect(lord).toBeLessThan(other / 2)
    expect(lord).toBeGreaterThan(CELL / 2)
  })

  it("stays down in the middle of its trick, and is hurt", () => {
    const lord = crown(foe("sloshpot", 5, 5))
    const run = facing("springCabbage", lord)
    untilTrick(run, lord)
    run.hero.safeSteps = LONG_HEALTH
    const health = lord.health
    cast(run)
    thingsOf(run, "sprout")[0].x = lord.x
    playUntil(run, () => lord.health < health)
    expect(lord).toMatchObject({ mood: "windup", stunSteps: 0 })
    expect(lord.vy).toBeGreaterThanOrEqual(0)
  })

  it("is pushed less far by a bathtub", () => {
    const pushed = (one: Foe) => {
      const run = facing("somebodysBathtub", quiet(one))
      const { x } = one
      cast(run)
      playUntil(run, () => one.health < LONG_HEALTH)
      play(run, {}, 60)
      return Math.abs(one.x - x)
    }
    const lord = pushed(crown(foe("candleback", 5, 3)))
    expect(lord).toBeGreaterThan(0)
    expect(lord).toBeLessThan(pushed(foe("candleback", 5, 3)))
  })
})

describe("a shot that can be hit back", () => {
  const spit = (run: Run) => {
    const { x, y } = run.hero
    const flies = { gravity: 0, x: x + 110, y: y - 20, vx: -5, vy: 0 }
    launch(run, { look: "ball", size: 64, damage: 16, ...flies })
  }

  it("hurts the hero or goes back, and never both", () => {
    const run = facing("takeItBack", quiet(foe("candleback", 5, 8)))
    spit(run)
    playUntil(run, ({ hero }) => hero.health < run.stats.health)
    expect(run.shots).toEqual([])
    expect(thingsOf(run, "splinters")).toHaveLength(1)
    playUntil(run, ({ freeze }) => freeze === 0)
    const events = cast(run)
    playUntil(run, ({ conjured }) => conjured.length === 0)
    expect(deedsOf(events)).toContain("cast")
    // The one bolt is all that comes of it.
    expect(run.shots).toEqual([])
  })

  it("brings nothing for the next cast, nor anything to take back", () => {
    const run = facing("takeItBack", quiet(foe("candleback", 5, 8)))
    spit(run)
    const events = play(run, { attack: true }, 1)
    if (run.spell) run.spell.effort = 1
    events.push(...playUntil(run, () => foeOf(run).health < LONG_HEALTH))
    expect(events.some(({ type }) => type === "sentBack")).toBe(true)
    expect(run.spell?.effort).toBe(1)
    expect(run.conjured).toEqual([])
  })
})
