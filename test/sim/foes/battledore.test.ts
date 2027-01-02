import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, createFoe } from "@/src/sim/stepFoes"
import { cutShots } from "@/src/sim/stepShots"
import { play, playUntil, runIn } from "../play"

const racketOf = (run: Run) => {
  const racket = run.rooms[run.at].foes.find(
    ({ kind }) => kind === "battledore",
  )
  if (!racket) throw new Error("No battledore here")
  return racket
}
const chickOf = (run: Run) => run.shots.find(({ look }) => look === "chick")
const isOver = (run: Run) => racketOf(run).attack === "missed"

const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............${foes.battledore.mark}...............#
#............................#
#............................#
#......@.....................#
##############################
`
const FLOOR = 10 * CELL

/** So many steps later the chick has nearly come to the hero. */
const FLIGHT = 37

/** It has just served. */
const served = () => {
  const run = runIn(ROOM)
  playUntil(run, () => !!chickOf(run))
  return run
}
/** Strikes the chick where it is now. */
const hitBack = (run: Run) => {
  const chick = chickOf(run)
  if (!chick) throw new Error("No chick to hit")
  cutShots(run, boxOf(chick))
}

describe("the battledore", () => {
  it("winds up, and serves its chick at the hero", () => {
    const run = served()
    expect(racketOf(run).mood).toBe("strike")
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 90)
    expect(chickOf(run)?.isDown).toBe(true)
  })

  it("serves from as far as it is seen", () => {
    const run = runIn(ROOM)
    const racket = racketOf(run)
    racket.x = run.hero.x + 11.5 * CELL
    racket.homeX = racket.x
    playUntil(run, () => racket.mood === "windup", {}, 20)
  })

  it("goes too far with its serve, and hangs there where it can be hit", () => {
    const run = served()
    run.hero.safeSteps = 1000
    const racket = racketOf(run)
    playUntil(run, () => racket.mood === "rest")
    const { y } = racket
    playUntil(run, () => racket.mood !== "rest")
    expect(racket.y).toBeGreaterThan(y)
  })

  it("can be hit at its head, which is far behind it as it winds up", () => {
    const run = runIn(ROOM)
    const racket = racketOf(run)
    playUntil(run, () => racket.mood === "windup" && racket.moodSteps > 60)
    const behind = racket.x - racket.facing * racket.width * 0.8
    const isHead = boxesOf(racket).some(
      ({ left, right }) => left < behind && right > behind,
    )
    expect(isHead).toBe(true)
  })

  it("keeps aside of another one", () => {
    const run = runIn(ROOM)
    const racket = racketOf(run)
    const other = createFoe("battledore", 9, racket.x, racket.y)
    run.rooms[run.at].foes.push(other)
    run.hero.safeSteps = 1000
    play(run, {}, 120)
    expect(Math.abs(other.x - racket.x)).toBeGreaterThan(racket.width / 2)
  })

  it("gets a chick back that is hit, and returns it, faster", () => {
    const run = served()
    const speed = () => {
      const { vx = 0, vy = 0 } = chickOf(run) ?? {}
      return Math.hypot(vx, vy)
    }
    const first = speed()
    run.hero.safeSteps = 1000
    play(run, {}, FLIGHT)
    hitBack(run)
    expect(chickOf(run)?.isFriendly).toBe(true)
    playUntil(run, () => racketOf(run).mood === "windup")
    playUntil(run, () => chickOf(run)?.isFriendly === false, {}, 90)
    expect(isOver(run)).toBe(false)
    expect(racketOf(run).health).toBe(foes.battledore.health)
    expect(speed()).toBeGreaterThan(first)
  })

  it("misses it in the end, and is hurt by its own chick", () => {
    const run = served()
    for (let i = 0; i < 6 && !isOver(run); i += 1) {
      run.hero.safeSteps = 1000
      play(run, {}, FLIGHT)
      hitBack(run)
      playUntil(run, () => isOver(run) || chickOf(run)?.isFriendly === false)
    }
    expect(isOver(run)).toBe(true)
    expect(racketOf(run).health).toBeLessThan(foes.battledore.health)
    playUntil(run, () => racketOf(run).mood === "rest")
    playUntil(run, () => racketOf(run).y > FLOOR - CELL / 4)
  })

  it("has no time to return what is hit back from close by", () => {
    const run = served()
    const chick = chickOf(run)
    const { x, y } = racketOf(run)
    Object.assign(chick!, { x: x - 1.5 * CELL, y })
    hitBack(run)
    playUntil(run, () => isOver(run), {}, 30)
  })

  it("comes down to fetch a chick that hit nobody", () => {
    const run = served()
    run.hero.x += 9 * CELL
    playUntil(run, () => chickOf(run)?.isDown === true)
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, () => !chickOf(run))
    expect(racketOf(run).y).toBeGreaterThan(FLOOR - 1.5 * CELL)
    playUntil(run, () => racketOf(run).mood === "windup")
  })

  it("can be served to with its own chick, if that lies there", () => {
    const run = served()
    run.hero.x += 9 * CELL
    playUntil(run, () => chickOf(run)?.isDown === true)
    hitBack(run)
    expect(chickOf(run)?.isFriendly).toBe(true)
    expect(chickOf(run)?.isDown).toBe(false)
  })

  it("has its chick hit others that are in the way", () => {
    const run = served()
    const chick = chickOf(run)!
    const { hero } = run
    Object.assign(chick, { x: hero.x + 60, y: hero.y - 30 })
    const beetle = createFoe("candleback", 9, hero.x + 3 * CELL, hero.y)
    beetle.stunSteps = 100
    run.rooms[run.at].foes.push(beetle)
    Object.assign(racketOf(run), { x: hero.x + 8 * CELL, y: hero.y })
    hitBack(run)
    playUntil(run, () => beetle.health < foes.candleback.health, {}, 40)
    expect(chickOf(run)?.isDown).toBe(true)
  })

  it("lets its chick go when it falls", () => {
    const run = served()
    run.hero.safeSteps = 1000
    hurtFoe(run, racketOf(run), 1000, 1)
    play(run, {}, 20)
    expect(chickOf(run)?.isDown).toBe(true)
    const { health } = run.hero
    playUntil(run, () => !chickOf(run), {}, 300)
    expect(run.hero.health).toBe(health)
  })

  it("serves another chick if one falls out of the room", () => {
    const run = served()
    const chick = chickOf(run)
    const { length } = run.rooms[run.at].grid
    // As through a door in the floor.
    const under = { y: (length + 2) * CELL, isDown: true, isFriendly: false }
    Object.assign(chick ?? {}, { ...under, vx: 0, vy: 0, age: 0 })
    play(run, {}, 60)
    expect(run.shots).not.toContain(chick)
  })
})
