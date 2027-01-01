import { type FoeName, foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { NO_HELP } from "@/src/sim/help"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { awayFor, provoke } from "./foes/provoked"
import { newRun, play, playUntil, runIn } from "./play"

const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#..@.................c.......#
##############################
`

/** By then a foe has done all that it does. */
const LONG = 2000

/** How many steps go by until something is so. */
const stepsUntil = (run: Run, until: (run: Run) => boolean) => {
  let steps = 0
  playUntil(run, (now) => {
    steps += 1
    return until(now)
  })
  return steps
}

describe("help", () => {
  it("is none at first, and then a hit takes all that it takes", () => {
    const run = newRun()
    run.stats.tender = 1
    expect(run.help).toEqual(NO_HELP)
    const { health } = run.hero
    hurtHero(run, 21, 0)
    expect(run.hero.health).toBe(health - 21)
  })

  it("lets a hit take less, but never nothing", () => {
    const run = newRun()
    run.stats.tender = 1
    run.help = { ...NO_HELP, harm: 0.5 }
    const { health } = run.hero
    hurtHero(run, 21, 0)
    const lost = health - run.hero.health
    expect(lost).toBe(11)
    expect(run.events).toContainEqual(
      expect.objectContaining({ type: "heroHurt", damage: lost }),
    )
    run.hero.safeSteps = 0
    run.help = { ...NO_HELP, harm: 0.01 }
    hurtHero(run, 21, 0)
    expect(run.hero.health).toBe(health - lost - 1)
  })

  const beetleIn = (pace: number) => {
    const run = runIn(ROOM)
    run.help = { ...NO_HELP, pace }
    return { run, beetle: run.rooms[run.at].foes[0] }
  }

  it("makes foes slower in all that they do, on the same way", () => {
    const measure = (pace: number) => {
      const { run, beetle } = beetleIn(pace)
      const windup = stepsUntil(run, () => beetle.mood === "windup")
      const strike = stepsUntil(run, () => beetle.mood === "strike")
      const from = beetle.x
      const rest = stepsUntil(run, () => beetle.mood === "rest")
      return { windup, strike, rest, way: Math.abs(beetle.x - from) }
    }
    const [usual, slow] = [measure(1), measure(0.5)]
    expect(slow.strike / usual.strike).toBeCloseTo(2, 0)
    expect(slow.rest / usual.rest).toBeCloseTo(2, 0)
    expect(Math.abs(slow.way - usual.way)).toBeLessThan(CELL / 2)
  })

  it("moves slower foes a little in every step, so that they don't jerk", () => {
    const { run, beetle } = beetleIn(0.6)
    playUntil(run, () => beetle.mood === "strike")
    play(run, {}, 3)
    const ways = Array.from({ length: 12 }, () => {
      const from = beetle.x
      play(run, {}, 1)
      expect(beetle.isGrounded).toBe(true)
      return from - beetle.x
    })
    expect(Math.min(...ways)).toBeGreaterThan(0)
    expect(Math.max(...ways) - Math.min(...ways)).toBeLessThan(0.01)
  })

  it("throws a slower foe as far as any other", () => {
    const thrownBy = (pace: number) => {
      const { run, beetle } = beetleIn(pace)
      const from = beetle.x
      hurtFoe(run, beetle, 1, 1)
      playUntil(run, () => run.freeze === 0 && beetle.stunSteps === 0)
      return beetle.x - from
    }
    expect(thrownBy(0.5)).toBeCloseTo(thrownBy(1))
  })

  it("slows what foes throw, and nothing that is the hero's", () => {
    const flown = (pace: number, isFriendly: boolean) => {
      const { run } = beetleIn(pace)
      launch(run, {
        look: isFriendly ? "firefly" : "blot",
        damage: 1,
        size: 20,
        x: 400,
        y: 300,
        vx: -5,
        vy: 0,
        gravity: 0,
        isFriendly,
      })
      play(run, {}, 20)
      return { way: 400 - run.shots[0].x, age: run.shots[0].age }
    }
    expect(flown(0.5, false)).toEqual({
      way: flown(1, false).way / 2,
      age: 10,
    })
    expect(flown(0.5, true)).toEqual(flown(1, true))
  })

  it.each(Object.keys(foes) as FoeName[])("lets a slower %s strike", (name) => {
    const { run } = beetleIn(0.6)
    const foe = createFoe(name, 9, run.hero.x + awayFor(name), run.hero.y)
    run.rooms[run.at].foes = [foe]
    for (const mood of ["windup", "strike", "rest", "windup"] as const) {
      for (let i = 0; foe.mood !== mood; i += 1) {
        run.hero.safeSteps = 100
        expect(i).toBeLessThan(LONG)
        play(run, provoke(foe, i), 1)
      }
      // Its strike may have taken it far away.
      if (mood === "rest") foe.x = foe.homeX
    }
  })
})

it("gives more time to see a warning than the file of the foe says", () => {
  const run = runIn(ROOM)
  const [beetle] = run.rooms[run.at].foes
  playUntil(run, () => beetle.mood === "windup")
  let most = 0
  const seen = stepsUntil(run, () => {
    if (beetle.mood === "windup") most = Math.max(most, beetle.moodSteps)
    return beetle.mood === "strike"
  })
  expect(seen).toBeGreaterThan(1.2 * most)
})
