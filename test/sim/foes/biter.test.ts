import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { OPENS } from "@/src/sim/foes/biter"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const biterOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => biterOf(run).mood

const ROOM = `
##############################
#............................#
#............................#
#..........b.................#
#..........----..............#
#............................#
#............................#
#..@.........................#
##############################
`

const HIGH_ROOM = `
########################################
${`#${".".repeat(38)}#\n`.repeat(10)}#.......@.......${foes.biter.mark}......................#
########################################
`

describe("the biter", () => {
  it("stays in the air, and leaves alone who is far away", () => {
    const run = runIn(ROOM.replace("b.................", ".................b"))
    for (let i = 0; i < 200; i += 1) {
      play(run, {}, 1)
      expect(biterOf(run).y).toBeLessThan(6 * CELL)
      expect(mood(run)).toBe("idle")
    }
  })

  it("comes near, winds up, and lunges at the hero", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 60)
  })

  it("lunges from where no sword gets to it", () => {
    const run = runIn(HIGH_ROOM)
    playUntil(run, () => mood(run) === "strike")
    const { x, y } = biterOf(run)
    expect(Math.abs(x - run.hero.x)).toBeGreaterThan(4 * CELL)
    expect(run.hero.y - y).toBeGreaterThan(2 * CELL)
  })

  it("is thrown out of reach by a blow up there", () => {
    const run = runIn(HIGH_ROOM)
    const biter = biterOf(run)
    play(run, {}, 5)
    biter.y = run.hero.y - 3 * CELL
    biter.health = 1e5
    hurtFoe(run, biter, 5, 1, { kind: "swing" })
    const { y } = biter
    play(run, {}, 24)
    expect(y - biter.y).toBeGreaterThan(CELL)
  })

  it("misses a hero that has moved away since it took aim", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    run.hero.x += 6 * CELL * (run.hero.x < 15 * CELL ? 1 : -1)
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, () => mood(run) === "idle")
  })

  it("goes where the hero was as it snapped open all the way", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const { hero } = run
    play(run, {}, OPENS.snaps + 1)
    const { aimX, aimY } = biterOf(run)
    hero.x += 6 * CELL
    playUntil(run, () => mood(run) === "strike")
    expect(biterOf(run)).toMatchObject({ aimX, aimY })
  })

  it("isn't lost when it winds up just where the hero is", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const { hero } = run
    hero.safeSteps = 1000
    const biter = biterOf(run)
    biter.x = hero.x
    biter.y = hero.y - hero.height / 2 + biter.height / 2
    Object.assign(biter, { vx: 0, vy: 0 })
    play(run, {}, 1)
    expect(biter.x).toBeCloseTo(hero.x, -1)
  })
})

describe("a biter that has missed", () => {
  it("is stuck in the floor by its teeth", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    run.hero.x += 6 * CELL * (run.hero.x < 15 * CELL ? 1 : -1)
    playUntil(run, () => mood(run) === "rest")
    expect(biterOf(run).attack).toBe("stuck")
    expect(biterOf(run).y).toBe(8 * CELL)
  })
})

describe("a biter that hits a wall", () => {
  const strikeAtWall = () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e6
    const biter = biterOf(run)
    playUntil(run, () => mood(run) === "strike")
    Object.assign(biter, { x: 28 * CELL, y: 5 * CELL, aimX: 1, aimY: 0 })
    biter.facing = 1
    playUntil(run, () => mood(run) === "rest", {}, 40)
    return { run, biter }
  }

  it("hangs there by its teeth, and is easy to hurt", () => {
    const { run, biter } = strikeAtWall()
    expect(biter.attack).toBe("stuck")
    const { x, y } = biter
    play(run, {}, 30)
    expect(biter.x).toBeCloseTo(x, 0)
    expect(biter.y).toBeCloseTo(y, 0)
    expect(biter.mood).toBe("rest")
    const { health } = biter
    hurtFoe(run, biter, 4, 1)
    expect(health - biter.health).toBeGreaterThan(4)
  })

  it("gets loose in the end", () => {
    const { run, biter } = strikeAtWall()
    playUntil(run, () => mood(run) === "idle")
    expect(biter.attack).toBe("")
  })
})

describe("a biter with an inkpot near", () => {
  const POT = `
##############################
#............................#
#............................#
#..........b.................#
#............................#
#............................#
#............................#
#.......@.........s..........#
##############################
`
  const quiet = () => {
    const run = runIn(POT)
    run.hero.safeSteps = 1e6
    run.pairRest = 1e6
    return run
  }
  const isInked = (run: Run) => biterOf(run).isInked

  it("dips its jaws, and strews drops of ink in its next lunge", () => {
    const run = quiet()
    playUntil(run, isInked)
    expect(mood(run)).toBe("idle")
    run.rooms[run.at].foes = [biterOf(run)]
    run.shots = []
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest")
    const { shots } = run
    expect(shots.length).toBeGreaterThan(1)
    for (const { look, vx } of shots) {
      expect(look).toBe("blot")
      expect(vx).toBe(0)
    }
    expect(isInked(run)).toBe(false)
  })

  it("loses the ink to a blow", () => {
    const run = quiet()
    playUntil(run, isInked)
    hurtFoe(run, biterOf(run), 1, 1)
    expect(isInked(run)).toBe(false)
  })
})
