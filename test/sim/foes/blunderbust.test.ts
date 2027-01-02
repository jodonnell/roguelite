import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { SHUTS_EYES_AT, WINDUP_STEPS } from "@/src/sim/foes/blunderbust"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#..................#
#..@..........ß....#
####################
`
const bustOf = (run: Run) => run.rooms[run.at].foes[0]
const isFlying = ({ shots }: Run) => shots.length > 0

const spat = (picture = ROOM) => {
  const run = runIn(picture)
  playUntil(run, isFlying)
  return run
}

describe("the blunderbust", () => {
  it("warns for most of a second, and spits one marble", () => {
    expect(WINDUP_STEPS / STEPS_PER_SECOND).toBeGreaterThanOrEqual(0.8)
    expect(spat().shots).toHaveLength(1)
  })

  it("hits whoever stands there, in one straight line", () => {
    const run = spat()
    const [{ vx, vy }] = run.shots
    playUntil(run, ({ hero, shots, stats }) => {
      for (const shot of shots) expect([shot.vx, shot.vy]).toEqual([vx, vy])
      return hero.health < stats.health
    })
  })

  it("is jumped, with a key held for a moment", () => {
    const run = spat()
    playUntil(run, ({ hero, shots }) =>
      shots.some(({ x }) => Math.abs(x - hero.x) < 2.2 * CELL),
    )
    play(run, { jump: true }, 14)
    playUntil(run, (now) => !isFlying(now))
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("aims no more once it has shut its eyes", () => {
    const run = runIn(ROOM)
    const bust = bustOf(run)
    playUntil(run, () => bust.mood === "windup")
    playUntil(run, () => bust.moodSteps > SHUTS_EYES_AT)
    const { aimX, aimY } = bust
    run.hero.y -= 3 * CELL
    playUntil(run, isFlying)
    const [{ vx, vy }] = run.shots
    expect(vx * aimY - vy * aimX).toBeCloseTo(0)
  })

  it("aims up at a ledge too", () => {
    const run = spat(`
####################
#..................#
#..................#
#..................#
#..@...............#
#.---..............#
#..................#
#.............ß....#
####################
`)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
  })

  it("spits at nobody through a wall", () => {
    const run = runIn(`
####################
#..................#
#..................#
#.......##.........#
#.......##.........#
#.......##.........#
#..@....##....ß....#
####################
`)
    play(run, {}, 5 * STEPS_PER_SECOND)
    expect(bustOf(run).strikes).toBe(0)
  })

  it("stays where it is, and is empty for a while after each", () => {
    const run = runIn(ROOM)
    const bust = bustOf(run)
    const { x } = bust
    run.hero.safeSteps = 1e5
    playUntil(run, () => bust.mood === "rest")
    play(run, {}, STEPS_PER_SECOND)
    expect(bust.mood).toBe("rest")
    expect(bust.x).toBe(x)
  })

  it("stands so firmly that no blow stops or moves it as it winds up", () => {
    const run = runIn(ROOM)
    const one = bustOf(run)
    playUntil(run, () => one.mood === "windup")
    const { x } = one
    hurtFoe(run, one, 1, 1, { isMighty: true })
    play(run, {}, 5)
    expect(one.mood).toBe("windup")
    expect(one.x).toBeCloseTo(x, -1)
  })

  it("is no harder to fell than others of its size", () => {
    expect(foes.blunderbust.health).toBeLessThanOrEqual(foes.biter.health + 10)
  })
})
