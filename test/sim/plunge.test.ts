import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

const FLOOR = 8 * CELL
const highOver = (under: string) => {
  const run = runIn(`
################
#..............#
#..............#
#......@.......#
#..............#
#..............#
#..............#
${under}
################
`)
  run.hero.isGrounded = false
  for (const foe of run.rooms[run.at].foes) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
const plunge = (run: Run) => {
  play(run, {}, 1)
  play(run, { down: true, attack: true }, 1)
  expect(run.hero.move).toBe("plunge")
}
const typesOf = (events: ReturnType<typeof play>) =>
  events.map(({ type }) => type)
const isOver = ({ hero }: Run) => hero.move !== "plunge"

describe("a plunge", () => {
  it("hangs for a moment, then goes down faster than a fall", () => {
    const run = highOver("#..............#")
    plunge(run)
    const { y } = run.hero
    play(run, {}, 2)
    expect(run.hero.y - y).toBeLessThan(CELL / 6)
    const falling = highOver("#..............#")
    const stepsDown = (one: Run) => {
      let steps = 0
      while (!one.hero.isGrounded) {
        play(one, {}, 1)
        steps += 1
      }
      return steps
    }
    expect(stepsDown(run)).toBeLessThan(stepsDown(falling))
  })

  it("ends on the ground", () => {
    const run = highOver("#..............#")
    plunge(run)
    expect(typesOf(playUntil(run, isOver))).toContain("slam")
    expect(run.hero.y).toBe(FLOOR)
  })

  it("hits a foe and bounces off it unhurt", () => {
    const run = highOver("#......c.......#")
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    plunge(run)
    playUntil(run, isOver)
    expect(foe.health).toBeLessThan(health)
    expect(run.hero.vy).toBeLessThan(0)
    play(run, {}, 20)
    expect(run.hero.y).toBeLessThan(FLOOR - 2 * CELL)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("hits the same foe again with the next plunge", () => {
    const run = highOver("#......c.......#")
    const [foe] = run.rooms[run.at].foes
    foe.health = 1000
    plunge(run)
    playUntil(run, isOver)
    const { health } = foe
    playUntil(run, ({ hero }) => hero.vy > 0)
    foe.x = run.hero.x
    plunge(run)
    playUntil(run, isOver)
    expect(foe.health).toBeLessThan(health)
  })

  it("goes through a foe that nothing can hurt now", () => {
    const run = highOver("#......c.......#")
    const [foe] = run.rooms[run.at].foes
    foe.safeSteps = 1000
    plunge(run)
    const types = typesOf(playUntil(run, isOver))
    expect(types).not.toContain("bounce")
    expect(run.hero.isGrounded).toBe(true)
  })

  it("bounces off spikes unhurt, again and again", () => {
    const run = highOver("#^^^^^^^^^^^^^^#")
    for (let i = 0; i < 3; i += 1) {
      play(run, {}, 1)
      plunge(run)
      expect(typesOf(playUntil(run, isOver))).toContain("bounce")
      playUntil(run, ({ hero }) => hero.vy > 0)
    }
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("gives back the dash and the jump in the air", () => {
    const run = highOver("#^^^^^^^^^^^^^^#")
    Object.assign(run.stats, { dashes: 1, airJumps: 1 })
    plunge(run)
    playUntil(run, isOver)
    expect(run.hero).toMatchObject({ dashes: 1, airJumps: 1 })
  })
})

describe("spikes", () => {
  it("hurt a hero that falls on them", () => {
    const run = highOver("#^^^^^^^^^^^^^^#")
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
    expect(run.hero.move).toBe("hurt")
  })
})
