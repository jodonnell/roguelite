import { describe, expect, it } from "vitest"
import { seesHeroAhead } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"
import { foeOf } from "./look"

const FLOOR = 17 * CELL
/** A gentle hill that rises to the right, and ends in a wall. */
const HILL = String.raw`
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#............................?.#
#.........................//####
#.......................//######
#.....................//########
#...................//##########
#...@.............//############
################################
`
const FOOT = 18 * CELL
const groundAt = (x: number) =>
  Math.max(12 * CELL, Math.min(FLOOR, FLOOR - (x - FOOT) / 2))

/** Both stand on the hill, so many cells from the left wall. */
const onHill = (mark: string, heroAt: number, foeAt: number): Run => {
  const run = runIn(HILL.replace("?", mark))
  const [foe] = run.rooms[run.at].foes
  for (const [body, at] of [
    [run.hero, heroAt],
    [foe, foeAt],
  ] as const) {
    if (!body) continue
    const x = at * CELL
    Object.assign(body, { x, y: groundAt(x), isGrounded: true })
  }
  run.hero.facing = heroAt < foeAt ? 1 : -1
  if (foe) foe.facing = heroAt < foeAt ? -1 : 1
  return run
}

describe("a fight on a slope", () => {
  it.each([
    ["up", 27, 20],
    ["down", 20, 27],
  ])("a foe sees the hero further %s", (_, heroAt, foeAt) => {
    const run = onHill("c", heroAt, foeAt)
    expect(seesHeroAhead(foeOf(run), run, 10 * CELL)).toBe(true)
    expect(seesHeroAhead(foeOf(run), run, 5 * CELL)).toBe(false)
    run.hero.y -= 5 * CELL
    expect(seesHeroAhead(foeOf(run), run, 10 * CELL)).toBe(false)
  })

  it.each([
    ["up", 21, 22.5],
    ["down", 22.5, 21],
  ])("a swing hits a foe further %s", (_, heroAt, foeAt) => {
    const run = onHill("c", heroAt, foeAt)
    const { health } = foeOf(run)
    foeOf(run).mood = "rest"
    play(run, { attack: true }, 20)
    expect(foeOf(run).health).toBeLessThan(health)
  })

  it("a foe charges up it, and gets to the hero", () => {
    const run = onHill("c", 27, 20)
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health)
    expect(foeOf(run).y).toBeCloseTo(groundAt(foeOf(run).x))
  })

  it("wax runs along it", () => {
    const run = onHill("w", 27, 20)
    playUntil(run, () => run.shots.length > 0)
    const [wave] = run.shots
    const from = wave.x
    while (run.shots.includes(wave)) {
      expect(wave.y).toBeCloseTo(groundAt(wave.x))
      play(run, {}, 1)
    }
    expect(Math.abs(wave.x - from)).toBeGreaterThan(CELL)
  })

  it("a shot bursts on it", () => {
    const run = onHill("X", 2, 2)
    run.rooms[run.at].foes = []
    launch(run, {
      look: "firefly",
      size: 20,
      damage: 1,
      gravity: 0,
      x: 16 * CELL,
      y: FLOOR - 20,
      vx: 12,
      vy: 0,
    })
    playUntil(run, () => run.shots.length === 0)
    const [{ x }] = run.events.filter(({ type }) => type === "burst")
    expect(x).toBeLessThan(FOOT + 2 * CELL)
  })
})
