import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "@/test/sim/play"
import { foesOf, wearing } from "./wearing"

describe("the hopscotch chalk", () => {
  /** Bounces on a foe so many times, and tells what each plunge took. */
  const hop = (level: number, times: number) => {
    const run = wearing("hopscotch", { level, floor: "#......c.......#" })
    const [foe] = foesOf(run)
    const lost: number[] = []
    Object.assign(run.hero, { x: foe.x, y: foe.y - foe.height - 3 * CELL })
    run.hero.isGrounded = false
    play(run, {}, 1)
    const events = []
    while (lost.length < times) {
      Object.assign(foe, { health: 1000, x: run.hero.x, stunSteps: 0 })
      const { length } = lost
      events.push(...play(run, { down: true, attack: true }, 1))
      events.push(
        ...playUntil(run, ({ hero }) => hero.move === "free", { down: true }),
      )
      lost.push(1000 - foe.health)
      expect(lost).toHaveLength(length + 1)
      events.push(...play(run, {}, 6))
    }
    return { run, lost, events }
  }

  it("makes each plunge harder until the hero is on the ground", () => {
    const { run, lost } = hop(1, 3)
    expect(lost[1]).toBeGreaterThan(lost[0])
    expect(lost[2]).toBeGreaterThan(lost[1])
    expect(run.hero.hops).toBe(3)
    foesOf(run)[0].x = 3 * CELL
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, {}, 1)
    expect(run.hero.hops).toBe(0)
    const [first, second] = hop(0, 2).lost
    expect(second).toBe(first)
  })

  it("counts up to a few, and to more at the next level", () => {
    const { lost } = hop(1, 6)
    expect(lost[5]).toBe(lost[4])
    expect(hop(2, 6).lost[5]).toBeGreaterThan(lost[5])
  })

  it("sends a gust both ways after enough hops, at the last level", () => {
    const land = (level: number, times: number) => {
      const { run } = hop(level, times)
      foesOf(run)[0].x = 2 * CELL
      foesOf(run)[0].health = 1000
      playUntil(run, ({ hero }) => hero.isGrounded)
      play(run, {}, 1)
      const ways = run.shots.map(({ vx }) => Math.sign(vx))
      const lost = 1000 - foesOf(run)[0].health
      playUntil(run, ({ shots }) => shots.length === 0)
      return { ways, lost, after: 1000 - foesOf(run)[0].health }
    }
    expect(land(2, 4).ways).toEqual([])
    expect(land(3, 1).ways).toEqual([])
    const { ways, after } = land(3, 4)
    expect(ways.toSorted()).toEqual([-1, 1])
    expect(after).toBeGreaterThan(0)
  })
})
