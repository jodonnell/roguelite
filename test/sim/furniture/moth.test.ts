import { describe, expect, it } from "vitest"
import { furniture } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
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
    const [box] = furniture.nightLamp.boxes?.(lamp, run) ?? []
    run.hero.struck = []
    strikeFurniture(run, box)
    play(run, {}, 1)
  }
  return { run, high, low, moth, light }
}
const backOf = (moth: Piece, run: Run) => {
  const [ledge] = furniture.moth.ledges?.(moth, run) ?? []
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
