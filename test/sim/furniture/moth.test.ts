import { describe, expect, it } from "vitest"
import { allFurniture } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

/** A shaft with a lamp at the top, on the left, and one at the bottom. */
const shaft = (floor = "......................") => {
  const run = runIn(
    `
########################
#......................#
#......................#
#......................#
#.......1..............#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#..............1.......#
#......................#
#..........2...........#
#......................#
#${floor}#
########################
`,
    { furniture: { 1: "nightLamp", 2: "moth" } },
  )
  const { pieces } = run.rooms[run.at]
  const [high, low, moth] = pieces
  const light = (lamp: Piece) => {
    const [box] = allFurniture().nightLamp.boxes?.(lamp, run) ?? []
    strikeFurniture(run, box, [])
    play(run, {}, 1)
  }
  return { run, high, low, moth, light }
}
const backOf = (moth: Piece, run: Run) => {
  const [ledge] = allFurniture().moth.ledges?.(moth, run) ?? []
  return ledge
}
const far = (a: Piece, b: Piece) => Math.hypot(a.x - b.x, a.y - b.y)

describe("the moth", () => {
  it("flies to the lamp that was lit last, and rests there", () => {
    const { run, high, low, moth, light } = shaft()
    for (const [lamp, other] of [
      [low, high],
      [high, low],
      [low, high],
    ]) {
      light(lamp)
      playUntil(run, () => moth.state === "rests")
      expect(far(moth, lamp)).toBeLessThan(far(moth, other))
    }
  })

  it("has only one lamp burn at a time", () => {
    const { run, high, low, light } = shaft()
    light(low)
    light(high)
    play(run, {}, 1)
    expect([low.state, high.state]).toEqual(["", "lit"])
  })

  it("carries whoever stands on its back all the way", () => {
    const { run, high, low, moth, light } = shaft()
    light(low)
    playUntil(run, () => moth.state === "rests")
    const { left, right, y } = backOf(moth, run)
    Object.assign(run.hero, {
      x: (left + right) / 2,
      y: y - 1,
      vy: 1,
      isGrounded: false,
    })
    play(run, {}, 2)
    light(high)
    const from = run.hero.y
    playUntil(run, () => moth.state === "rests")
    expect(run.hero.y).toBeCloseTo(backOf(moth, run).y)
    expect(from - run.hero.y).toBeGreaterThan(5 * 60)
  })

  it("catches a hero that comes down while it goes up", () => {
    for (const above of [2, 5, 8, 11, 14, 17]) {
      const { run, high, low, moth, light } = shaft()
      light(low)
      playUntil(run, () => moth.state === "rests")
      const from = moth.y
      light(high)
      playUntil(run, () => moth.vy < -6)
      expect(moth.y).toBeLessThan(from)
      Object.assign(run.hero, {
        x: moth.x,
        y: moth.y - above,
        vy: 3,
        isGrounded: false,
      })
      play(run, {}, 4)
      expect(run.hero.y, `from ${above}`).toBeCloseTo(backOf(moth, run).y)
    }
  })

  it("tires of its lamp once somebody rides it, and goes on to the next one up", () => {
    const { run, high, low, moth, light } = shaft()
    const ride = () => {
      const { left, right, y } = backOf(moth, run)
      const x = (left + right) / 2
      Object.assign(run.hero, { x, y: y - 1, vy: 1, isGrounded: false })
      play(run, {}, 2)
    }
    // Down in a corner, away from the moth
    Object.assign(run.hero, { x: 2 * CELL, y: 20 * CELL })
    light(low)
    playUntil(run, () => moth.state === "rests")
    play(run, {}, 200)
    expect(low.state).toBe("lit")
    ride()
    playUntil(run, () => high.state === "lit")
    play(run, {}, 1)
    playUntil(run, () => moth.state === "rests")
    expect(far(moth, high)).toBeLessThan(far(moth, low))
    expect(run.hero.y).toBeCloseTo(backOf(moth, run).y)
    // From the last one it goes down again to the first.
    playUntil(run, () => low.state === "lit")
  })

  it("sheds gold at each lamp that it carries somebody to, but only once", () => {
    const { run, high, low, moth, light } = shaft()
    const lie = () => run.gold + run.rooms[run.at].loot.length
    // Down in a corner, away from the moth
    Object.assign(run.hero, { x: 2 * CELL, y: 20 * CELL })
    light(low)
    playUntil(run, () => moth.state === "rests")
    expect(lie()).toBe(0)
    const { left, right, y } = backOf(moth, run)
    const x = (left + right) / 2
    Object.assign(run.hero, { x, y: y - 1, vy: 1, isGrounded: false })
    playUntil(run, () => high.state === "lit")
    play(run, {}, 1)
    playUntil(run, () => moth.state === "rests")
    const first = lie()
    expect(first).toBeGreaterThan(0)
    playUntil(run, () => low.state === "lit")
    play(run, {}, 1)
    playUntil(run, () => moth.state === "rests")
    playUntil(run, () => high.state === "lit")
    play(run, {}, 1)
    const all = lie()
    playUntil(run, () => moth.state === "rests")
    expect(lie()).toBe(all)
  })

  it("knocks over a foe that is in its way", () => {
    const { run, high, low, moth, light } = shaft("..............c.......")
    light(high)
    playUntil(run, () => moth.state === "rests")
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    const from = moth.y
    light(low)
    playUntil(run, () => {
      const place = { x: moth.x, y: (from + low.y) / 2, vx: 0, vy: 0 }
      if (foe.stunSteps === 0) Object.assign(foe, place)
      return moth.state === "rests"
    })
    expect(foe.health).toBeLessThan(health)
  })
})
