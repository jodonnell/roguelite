import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { FREES, leanOf, WINDUP } from "@/src/sim/foes/gavelkind"
import { hurtFoe } from "@/src/sim/hurt"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { boxesOf, createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#...............u..............#
#..............................#
#..............................#
#.....------...................#
#..............................#
#..............................#
#..@...........................#
################################
`
/** The same without the shelf, and higher. */
const HALL = ROOM.replace("------", "......").replace(
  `#..@`,
  `${`#${".".repeat(30)}#\n`.repeat(4)}#..@`,
)
const FLOOR = 9 * CELL
const judgeOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => judgeOf(run).mood
const hasMadeUpItsMind = (run: Run) =>
  mood(run) === "windup" && judgeOf(run).moodSteps > WINDUP.aimed

describe("the gavelkind", () => {
  it("is never on the floor but to strike it", () => {
    const run = runIn(ROOM)
    playUntil(run, () => {
      if (mood(run) !== "strike")
        expect(judgeOf(run).y).toBeLessThan(run.hero.y - run.hero.height)
      return mood(run) === "strike"
    })
  })

  it("comes down on who stays where it is", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 40)
    playUntil(run, () => mood(run) === "rest", {}, 20)
    expect(judgeOf(run).y).toBe(FLOOR)
  })

  it("has its head up over its handle before it comes down, and its handle up after", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "idle")
    const { top } = boxesOf(judgeOf(run))[1]
    expect(top).toBeLessThan(judgeOf(run).y - judgeOf(run).height)
    playUntil(
      run,
      () => mood(run) === "windup" && judgeOf(run).moodSteps === WINDUP.cocks,
    )
    const { head, handle } = leanOf(judgeOf(run))
    expect(head.bottom).toBeLessThan((handle.top + handle.bottom) / 2)
    playUntil(run, () => mood(run) === "strike")
    const falling = leanOf(judgeOf(run))
    expect(falling.head.top).toBeGreaterThanOrEqual(falling.handle.bottom)
  })

  it("hangs over the heads of those who stand there, not in them", () => {
    const run = runIn(HALL)
    run.hero.safeSteps = 1e6
    const foe = judgeOf(run)
    const other = createFoe("circumspect", 9, run.hero.x + 2 * CELL, run.hero.y)
    run.rooms[run.at].foes.push(other)
    // It has just struck the floor.
    Object.assign(foe, { x: other.x, y: other.y - CELL })
    for (let step = 0; step < 200; step += 1) {
      // Neither of them gets to an attack.
      for (const one of [foe, other]) one.moodSteps = 0
      play(run, {}, 1)
    }
    expect(Math.abs(foe.x - other.x)).toBeLessThan(foe.width)
    expect(foe.y).toBeLessThanOrEqual(other.y - other.height)
  })

  it("can be hit at its head while it holds that up", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hasMadeUpItsMind(run))
    const foe = judgeOf(run)
    const { head } = leanOf(foe)
    expect(Math.min(...boxesOf(foe).map(({ top }) => top))).toBe(head.top)
  })

  it("comes down a little under a low ceiling, so that its head has room over it", () => {
    const run = runIn(ROOM)
    playUntil(
      run,
      () => mood(run) === "windup" && judgeOf(run).moodSteps === WINDUP.cocks,
    )
    const { head, handle } = leanOf(judgeOf(run))
    expect(head.top).toBeGreaterThanOrEqual(CELL)
    expect(handle.bottom).toBeLessThan(run.hero.y - run.hero.height)
  })

  it("doesn't turn to and fro over who stands right under it", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10000
    playUntil(run, () => mood(run) === "windup")
    const { facing } = judgeOf(run)
    playUntil(run, () => {
      expect(judgeOf(run).facing).toBe(facing)
      return mood(run) === "rest"
    })
  })

  it("misses who walks away once it has made up its mind", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hasMadeUpItsMind(run))
    playUntil(run, () => mood(run) === "rest", { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("sticks in the floor, where a blow gets at it", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hasMadeUpItsMind(run))
    playUntil(run, () => mood(run) === "rest", { right: true })
    const { health } = judgeOf(run)
    const way = judgeOf(run).x < run.hero.x ? { left: true } : { right: true }
    playUntil(
      run,
      ({ hero }) => Math.abs(judgeOf(run).x - hero.x) < 2.5 * CELL,
      way,
      60,
    )
    playUntil(run, () => judgeOf(run).health < health, { attack: true }, 20)
  })

  it("pulls itself out before it goes on", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "rest", {}, 400)
    const { y } = judgeOf(run)
    playUntil(run, () => mood(run) === "idle", {}, 200)
    expect(judgeOf(run).y).toBeLessThan(y)
  })

  it("stays stuck when it is hit, until it has pulled itself out", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "rest", {}, 400)
    const foe = judgeOf(run)
    foe.health = 1000
    hurtFoe(run, foe, 1, 1)
    play(run, {}, FREES / 2)
    expect(mood(run)).toBe("rest")
    expect(foe.y).toBe(FLOOR)
  })

  it("waits beside another one that has the floor, and not in the same place", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10000
    const other = createFoe("gavelkind", 9, judgeOf(run).x + 5, judgeOf(run).y)
    run.rooms[run.at].foes.push(other)
    const both = run.rooms[run.at].foes
    playUntil(run, () => both.some((foe) => foe.mood === "strike"))
    const [one, two] = both
    expect(Math.abs(one.x - two.x)).toBeGreaterThan(one.width)
    // Then it is for the other one to judge.
    playUntil(run, () => both.every(({ strikes }) => strikes === 1))
  })

  it("gets at who stands on a platform, and stops there", () => {
    const run = runIn(ROOM)
    Object.assign(run.hero, { x: 9 * CELL, y: 5 * CELL })
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
    playUntil(run, () => mood(run) === "rest", {}, 20)
    expect(judgeOf(run).y).toBe(5 * CELL)
  })

  it("hurts and tosses its own friends, if they are under it", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "strike")
    const friend = createFoe("candleback", 9, run.hero.x, FLOOR)
    run.rooms[run.at].foes.push(friend)
    playUntil(run, () => friend.health < foes.candleback.health, {}, 40)
    playUntil(run, () => friend.y < FLOOR, {}, 30)
  })
})
