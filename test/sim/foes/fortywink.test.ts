import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { EYES, openEyes, SQUASHED, WINDUP } from "@/src/sim/foes/fortywink"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.....@....f...................#
################################
`
const pillowOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => pillowOf(run).mood

/** One swing, which hits nothing, and the time until the next can begin. */
const swing = (run: Run) => {
  play(run, { attack: true }, 1)
  play(run, {}, 30)
}
/** Each of its swings takes as long as the last. */
const PLAIN = { stats: { ownAttack: null } }
const wake = (run: Run) => {
  for (let i = 0; i < EYES; i += 1) swing(run)
  expect(mood(run)).toBe("windup")
}

describe("the fortywink", () => {
  it("sleeps for ever if nobody makes a noise, and harms nobody", () => {
    const run = runIn(ROOM)
    const { health } = run.hero
    run.hero.x = pillowOf(run).x
    play(run, {}, 1200)
    expect(mood(run)).toBe("idle")
    expect(run.hero.health).toBe(health)
  })

  it("opens an eye with each swing near it", () => {
    const run = runIn(ROOM)
    swing(run)
    expect(openEyes(pillowOf(run))).toBe(1)
    swing(run)
    expect(openEyes(pillowOf(run))).toBe(2)
  })

  it("doesn't hear what is far away", () => {
    const run = runIn(ROOM)
    run.hero.x = 28 * CELL
    swing(run)
    expect(openEyes(pillowOf(run))).toBe(0)
  })

  it("falls asleep again when it is quiet", () => {
    const run = runIn(ROOM)
    swing(run)
    playUntil(run, () => openEyes(pillowOf(run)) === 0)
  })

  it("tumbles at the hero once all its eyes are open", () => {
    const run = runIn(ROOM, PLAIN)
    wake(run)
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health, {}, 200)
  })

  it("comes back from the walls, and then sleeps again", () => {
    const run = runIn(ROOM, PLAIN)
    run.hero.safeSteps = 10_000
    run.hero.x = 3 * CELL
    pillowOf(run).x = 7.5 * CELL
    wake(run)
    const ways = new Set<number>()
    playUntil(run, () => {
      if (mood(run) === "strike") ways.add(Math.sign(pillowOf(run).vx))
      return mood(run) === "rest"
    })
    expect(ways).toContain(1)
    expect(ways).toContain(-1)
    playUntil(run, () => mood(run) === "idle")
    expect(openEyes(pillowOf(run))).toBe(0)
  })

  it("goes the way that it looked as it began to hold its breath", () => {
    const run = runIn(ROOM, PLAIN)
    run.hero.safeSteps = 10_000
    wake(run)
    const pillow = pillowOf(run)
    playUntil(run, () => pillow.moodSteps >= WINDUP.holds)
    const { facing } = pillow
    // The hero is past it before it lets go.
    run.hero.x = pillow.x + 3 * CELL * (run.hero.x < pillow.x ? 1 : -1)
    playUntil(run, () => mood(run) === "strike")
    play(run, {}, 3)
    expect(Math.sign(pillow.vx)).toBe(facing)
  })

  it("can be hit higher up while it is blown up", () => {
    const run = runIn(ROOM, PLAIN)
    const topOf = () =>
      Math.min(...boxesOf(pillowOf(run)).map(({ top }) => top))
    const asleep = topOf()
    wake(run)
    playUntil(run, () => pillowOf(run).moodSteps >= WINDUP.holds)
    expect(topOf()).toBeLessThan(asleep)
  })

  it("makes room for another that swells before it", () => {
    const run = runIn(ROOM, PLAIN)
    const { foes: all } = run.rooms[run.at]
    const near = pillowOf(run)
    const far = createFoe("fortywink", 90, near.x + near.width, near.y)
    all.push(far)
    for (const one of all) {
      Object.assign(one, { mood: "windup", moodSteps: 0, attack: `${EYES}` })
    }
    const { x } = near
    playUntil(run, () => far.moodSteps >= WINDUP.holds)
    expect(near.x).toBe(x)
    expect(far.x - near.x).toBeGreaterThan(1.5 * near.width)
  })

  it("stays on the floor for a moment each time that it lands", () => {
    const run = runIn(ROOM, PLAIN)
    run.hero.safeSteps = 10_000
    wake(run)
    playUntil(run, () => mood(run) === "strike")
    play(run, {}, 3)
    playUntil(run, () => pillowOf(run).isGrounded)
    const { x } = pillowOf(run)
    play(run, {}, SQUASHED - 1)
    expect(pillowOf(run).isGrounded).toBe(true)
    expect(pillowOf(run).x).toBe(x)
  })

  /** Hits it in its sleep, or as it lies there after a roll, and lets it get up. */
  const lostTo = (blow: number, isAsleep: boolean) => {
    const run = runIn(ROOM)
    const pillow = pillowOf(run)
    run.hero.safeSteps = 1000
    if (!isAsleep) Object.assign(pillow, { mood: "rest", attack: `${EYES}` })
    hurtFoe(run, pillow, blow, 1)
    play(run, {}, 40)
    return { run, damage: foes.fortywink.health - pillow.health }
  }

  it("takes three times as much in its sleep, and is wide awake then", () => {
    const { run, damage } = lostTo(3, true)
    expect(damage).toBe(3 * lostTo(3, false).damage)
    playUntil(run, () => mood(run) === "windup", {}, 40)
  })

  it("never wakes again from a good blow in its sleep", () => {
    const run = runIn(ROOM)
    hurtFoe(run, pillowOf(run), foes.fortywink.health / 2, 1)
    play(run, {}, 30)
    expect(run.rooms[run.at].foes).toEqual([])
  })
})
