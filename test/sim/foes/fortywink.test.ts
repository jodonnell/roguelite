import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { EYES, openEyes } from "@/src/sim/foes/fortywink"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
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
