import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Stats } from "@/src/sim/stats"
import { play, playUntil, runIn } from "./play"

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.......@......................#
################################
`
const hall = (stats: Partial<Stats> = {}) => {
  const run = runIn(HALL, { stats })
  run.hero.safeSteps = 1e6
  return run
}

describe("how each hero moves", () => {
  const heightOf = (stats: Partial<Stats>) => {
    const run = hall(stats)
    const { y } = run.hero
    playUntil(run, ({ hero }) => hero.vy > 0, { jump: true })
    return y - run.hero.y
  }
  const stepsToFall = (stats: Partial<Stats>) => {
    const run = hall(stats)
    run.hero.y -= 6 * CELL
    run.hero.isGrounded = false
    const { step } = run
    playUntil(run, ({ hero }) => hero.isGrounded)
    return run.step - step
  }
  const dashOf = (stats: Partial<Stats>) => {
    const run = hall(stats)
    const { x } = run.hero
    play(run, { dash: true }, 1)
    const { step } = run
    playUntil(run, ({ hero }) => hero.move !== "dash")
    return { far: run.hero.x - x, steps: run.step - step }
  }

  it("jumps higher the faster it leaves the ground", () => {
    expect(heightOf({ jumpSpeed: 24 })).toBeGreaterThan(heightOf({}) + CELL / 2)
  })

  it("jumps lower and falls sooner with more gravity", () => {
    expect(heightOf({ gravity: 1.3 })).toBeLessThan(heightOf({}))
    expect(stepsToFall({ gravity: 1.3 })).toBeLessThan(stepsToFall({}))
  })

  it("falls no faster than it can", () => {
    const run = hall({ fallSpeed: 8 })
    run.hero.y -= 6 * CELL
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded, {}, 600)
    expect(stepsToFall({ fallSpeed: 8 })).toBeGreaterThan(stepsToFall({}))
  })

  it("turns sooner in the air the better it can steer there", () => {
    const speedAfter = (airControl: number) => {
      const run = hall({ airControl })
      play(run, { jump: true }, 4)
      play(run, { jump: true, right: true }, 3)
      return run.hero.vx
    }
    expect(speedAfter(0.4)).toBeGreaterThan(0)
    expect(speedAfter(0.4)).toBeLessThan(speedAfter(1))
  })

  it("dashes as fast and as long as it can, and rests after it", () => {
    const plain = dashOf({})
    expect(dashOf({ dashSpeed: 30 }).far).toBeGreaterThan(plain.far)
    expect(dashOf({ dashSteps: 20 }).steps).toBe(plain.steps + 8)

    const dashesIn = (dashRest: number) => {
      const run = hall({ dashRest })
      let dashes = 0
      for (let i = 0; i < 60; i += 1) {
        const events = play(run, { dash: i % 2 === 0 }, 1)
        dashes += events.filter(({ type }) => type === "dash").length
      }
      return dashes
    }
    expect(dashesIn(60)).toBeLessThan(dashesIn(20))
  })
})
