import { describe, expect, it } from "vitest"
import { HURT_STEPS, LATE_STEPS } from "@/src/sim/hero"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { CELL } from "@/src/sim/grid"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

/*
 * Two keys that are meant together seldom come in the same step, and some come while the
 * hero can't do anything yet.
 */

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............@...............#
#......------------------......#
#..............................#
#..............................#
#..............................#
################################
`
const PLATFORM = 8 * CELL
const names = Object.keys(heroes) as HeroName[]

const standing = (hero: HeroName = "bellguard") =>
  runIn(HALL, {
    heir: { name: "Wren", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
  })
const inTheAir = (hero?: HeroName) => {
  const run = standing(hero)
  play(run, { jump: true }, 14)
  expect(run.hero.isGrounded).toBe(false)
  return run
}
/** Plays one step with each of these. */
const keys = (run: Run, ...held: Partial<Input>[]) => {
  for (const one of held) play(run, one, 1)
}
const AWAY = { left: true }

describe("a way that is pressed just after a blow or a dash", () => {
  it("turns the blow", () => {
    const run = standing()
    keys(run, { attack: true }, { attack: true, ...AWAY })
    expect(run.hero.move).toBe("swing")
    expect(run.hero.facing).toBe(-1)
  })

  it("turns it for whoever has run the other way until then", () => {
    const run = standing()
    play(run, { right: true }, 14)
    keys(run, { right: true, attack: true }, { attack: true, ...AWAY })
    expect(run.hero.facing).toBe(-1)
  })

  it("leaves a blow as it is that one has just turned for", () => {
    const run = standing()
    play(run, AWAY, 30)
    keys(run, { right: true }, { right: true, attack: true }, AWAY)
    expect(run.hero.facing).toBe(1)
  })

  it("is too late once the blow is under way", () => {
    const run = standing()
    play(run, { attack: true }, LATE_STEPS + 1)
    keys(run, AWAY)
    expect(run.hero.facing).toBe(1)
  })

  it("doesn't turn what a mouse has aimed", () => {
    const run = standing()
    stepRun(run, { ...NO_INPUT, attack: true }, 1)
    stepRun(run, { ...NO_INPUT, left: true }, 1)
    expect(run.hero.facing).toBe(1)
  })

  const dashing = names.filter((name) => name !== "foxglove")
  it.each(dashing)("takes the %s there, as if it had come first", (name) => {
    const wayOf = (...held: Partial<Input>[]) => {
      const run = standing(name)
      keys(run, ...held)
      const { facing, vx } = run.hero
      return [facing, Math.sign(vx)]
    }
    const both = { dash: true, ...AWAY }
    const inTime = wayOf(both, both, both)
    expect(wayOf({ dash: true }, both, both)).toEqual(inTime)
    expect(wayOf({ dash: true }, { dash: true }, both)).toEqual(inTime)
  })
})

describe("down that is pressed with another key", () => {
  // She throws it down by holding the way, and the bees need no aim.
  const plunging = names.filter(
    (name) => !["foxglove", "beekeeper"].includes(name),
  )
  it.each(plunging)("still makes the %s plunge a little late", (name) => {
    const run = inTheAir(name)
    keys(run, { attack: true }, { attack: true, down: true })
    expect(run.hero.move).toBe("plunge")
  })

  it("still makes a plunge if both were only tapped while it was busy", () => {
    const run = inTheAir()
    run.hero.move = "hurt"
    run.hero.moveSteps = HURT_STEPS - 4
    keys(run, { attack: true, down: true })
    playUntil(run, ({ hero }) => hero.move !== "hurt")
    play(run, {}, 1)
    expect(run.hero.move).toBe("plunge")
  })

  const falls = (...held: Partial<Input>[]) => {
    const run = standing()
    play(run, {}, 4)
    expect(run.hero.y).toBe(PLATFORM)
    keys(run, ...held)
    play(run, {}, 60)
    return run.hero.y > PLATFORM
  }
  const both = { down: true, jump: true }

  it("drops through a floor if it comes a little before or after the jump", () => {
    expect(falls({ down: true }, both)).toBe(true)
    expect(falls({ down: true }, {}, { jump: true })).toBe(true)
    expect(falls({ jump: true }, both)).toBe(true)
    expect(falls({ jump: true }, { jump: true }, both)).toBe(true)
  })

  it("does no such thing later", () => {
    expect(falls({ jump: true })).toBe(false)
    const long = Array.from({ length: 9 }, () => ({}))
    expect(falls({ down: true }, ...long, { jump: true })).toBe(false)
    const jump = { jump: true }
    expect(falls(jump, jump, jump, jump, jump, jump, both)).toBe(false)
  })
})

describe("a key that is pressed while the hero is thrown back", () => {
  const thrownBack = () => {
    const run = standing()
    run.hero.move = "hurt"
    run.hero.moveSteps = 1
    return run
  }

  it("still dashes away after that", () => {
    const run = thrownBack()
    keys(run, { dash: true })
    playUntil(run, ({ hero }) => hero.move !== "hurt")
    play(run, {}, 1)
    expect(run.hero.move).toBe("dash")
  })

  it("is done after a dash as well", () => {
    const run = standing("magpie")
    keys(run, { dash: true }, {}, { jump: true })
    playUntil(run, ({ hero }) => hero.move !== "dash")
    play(run, { jump: true }, 1)
    expect(run.hero.vy).toBeLessThan(0)
  })
})
