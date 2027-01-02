import { describe, expect, it } from "vitest"
import {
  type Body,
  createBody,
  dropThrough,
  isClear,
  isLedgeAhead,
  moveBody,
} from "@/src/sim/body"
import { CELL, type Grid } from "@/src/sim/grid"
import { createHero, stepHero } from "@/src/sim/hero"
import { heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { readPicture } from "@/src/sim/rooms/template"
import type { GameEvent } from "@/src/sim/events"

/** Two marks side by side rise by half a cell each, one alone by a whole one. */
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
#..............................#
#...........//####\............#
#.........//#######\...........#
#.......//##########\..........#
#.....//#############\.........#
#...//################\........#
################################
`
const { grid: hill } = readPicture(HILL)
const FLOOR = 17 * CELL
const TOP = 12 * CELL
const GENTLE = 4 * CELL
const CREST = 14 * CELL
const EDGE = 18 * CELL
const FOOT = 23 * CELL

/** How high the hill is under a place. */
const groundAt = (x: number) => {
  if (x < GENTLE || x > FOOT) return FLOOR
  if (x < CREST) return FLOOR - (x - GENTLE) / 2
  return x < EDGE ? TOP : TOP + (x - EDGE)
}

const { stats } = heroes.bellguard
const heroOn = (x: number, y = groundAt(x)) => {
  const hero = createHero(x, y, stats)
  hero.isGrounded = true
  return hero
}
const press = (keys: Partial<Input>): Input => ({ ...NO_INPUT, ...keys })

const BODIES = [
  ["narrow", 50, 46],
  ["as wide as a hero", 56, 126],
  ["wide", 108, 104],
  ["very wide", 230, 190],
] as const

/** Walks from one place to another, and checks each step. */
const walk = (body: Body, grid: Grid, to: number, speed: number) => {
  const way = Math.sign(to - body.x)
  let steps = 0
  while ((to - body.x) * way > 0) {
    body.vx = way * speed
    body.vy += 1.2
    const { hitWall } = moveBody(body, grid)
    expect(hitWall, `at ${body.x}`).toBe(false)
    expect(body.isGrounded, `at ${body.x}`).toBe(true)
    expect(body.y, `at ${body.x}`).toBeCloseTo(groundAt(body.x))
    steps += 1
    if (steps > 2000) throw new Error("It never got there")
  }
  return steps
}

describe("a slope", () => {
  describe.each(BODIES)("under a body that is %s", (_, width, height) => {
    it.each([1.5, 8.5, 23])(
      "is walked up and down without a hop or a stop at a speed of %d",
      (speed) => {
        const from = CELL + width / 2 + 1
        const to = 31 * CELL - width / 2 - 24
        const body = createBody(from, FLOOR, width, height)
        body.isGrounded = true
        const steps = walk(body, hill, to, speed)
        expect(steps).toBe(Math.ceil((to - from) / speed))
        expect(walk(body, hill, from, speed)).toBeLessThanOrEqual(steps + 1)
      },
    )

    it("holds it still where it stands", () => {
      for (const x of [8.3, 12, 14, 18, 20.4, 23]) {
        const body = createBody(x * CELL, groundAt(x * CELL), width, height)
        body.isGrounded = true
        for (let step = 0; step < 50; step += 1) {
          body.vy += 1.2
          moveBody(body, hill)
        }
        expect(body.isGrounded).toBe(true)
        expect(body.x).toBe(x * CELL)
        expect(body.y).toBeCloseTo(groundAt(body.x))
      }
    })

    it("catches it as it falls, however fast", () => {
      for (const [x, vx] of [
        [9, 0],
        [10, 23],
        [20.5, -23],
        [15, 15],
        [18, 9],
      ]) {
        const body = createBody(x * CELL, 8 * CELL, width, height)
        body.vx = vx
        for (let step = 0; step < 200 && !body.isGrounded; step += 1) {
          body.vy = Math.min(27, body.vy + 1.35)
          const { hitWall } = moveBody(body, hill)
          expect(hitWall).toBe(false)
          expect(body.y).toBeLessThanOrEqual(groundAt(body.x) + 0.01)
        }
        expect(body.y).toBeCloseTo(groundAt(body.x))
      }
    })
  })

  it("isn't flown through", () => {
    const body = createBody(6 * CELL, 14.5 * CELL, 72, 52)
    for (let step = 0; step < 120; step += 1) {
      Object.assign(body, { vx: 6, vy: 2 })
      moveBody(body, hill, true)
      expect(body.y).toBeLessThanOrEqual(groundAt(body.x) + 0.01)
    }
    expect(body.x).toBeGreaterThan(CREST)
  })

  it("has no room in it, from its foot up", () => {
    for (let x = FOOT - 30; x < FOOT; x += 5) {
      const isClearAt = (y: number) => isClear(createBody(x, y, 40, 50), hill)
      expect(isClearAt(groundAt(x))).toBe(true)
      expect(isClearAt(groundAt(x) - 10)).toBe(true)
      expect(isClearAt(groundAt(x) + 2)).toBe(false)
    }
  })

  it("isn't a ledge, but where it ends in the air is one", () => {
    const { grid } = readPicture(String.raw`
...............
...............
.......//#.....
.....//###.....
...//#####.....
###############
`)
    const at = (x: number, y: number) => createBody(x * CELL, y * CELL, 56, 126)
    expect(isLedgeAhead(at(2.8, 5), grid, 1)).toBe(false)
    expect(isLedgeAhead(at(5, 4), grid, 1)).toBe(false)
    expect(isLedgeAhead(at(5, 4), grid, -1)).toBe(false)
    expect(isLedgeAhead(at(9.2, 2), grid, -1)).toBe(false)
    expect(isLedgeAhead(at(9.8, 2), grid, 1)).toBe(true)
  })

  it("is a wall from its high end, and a ceiling from below", () => {
    const { grid } = readPicture(String.raw`
...............
...............
...............
...............
.........../...
........../....
###############
`)
    const beside = createBody(13 * CELL, 5.9 * CELL, 56, 126)
    beside.vx = -20
    for (let step = 0; step < 9; step += 1) {
      beside.vx = -20
      moveBody(beside, grid)
    }
    expect(beside.x).toBeCloseTo(12 * CELL + 28)

    const under = createBody(11.5 * CELL, 6 * CELL, 40, 30)
    under.vy = -20
    for (let step = 0; step < 9 && under.vy < 0; step += 1)
      moveBody(under, grid)
    expect(under.y - under.height).toBeCloseTo(5 * CELL)
  })

  it("has nobody in the ground behind it, however fast it comes over", () => {
    for (let speed = 10; speed <= CELL; speed += 7) {
      for (let gone = 0; gone < speed; gone += 3) {
        const x = CREST - 90 + gone
        const hero = heroOn(x)
        for (let step = 0; step < 12; step += 1) {
          Object.assign(hero, { vx: speed, vy: -0.85, isGrounded: false })
          moveBody(hero, hill, true)
          expect(hero.y).toBeLessThanOrEqual(groundAt(hero.x) + 0.01)
        }
      }
    }
  })

  it("holds who stands on its high end, over a drop", () => {
    const { grid } = readPicture(String.raw`
..........
..........
...../....
..../#....
##########
`)
    const body = createBody(6 * CELL + 10, 2 * CELL, 56, 40)
    body.isGrounded = true
    body.vy = 1.2
    moveBody(body, grid)
    expect(body.isGrounded).toBe(true)
    expect(body.y).toBe(2 * CELL)
  })

  describe.each(BODIES)("that ends at an edge", (_, width, height) => {
    const { grid } = readPicture(String.raw`
................................
................................
................................
................................
................................
.............####...............
...........//####\...............
.........//#######\..............
.........##########..............
.........##########..............
.........##########..............
.........##########..............
################################
`)
    const [LEFT, RIGHT, LIP] = [9 * CELL, 19 * CELL, 8 * CELL]

    it.each([1.5, 8.5, 23])(
      `is walked off by one ${width} wide without being thrown up, at %d`,
      (speed) => {
        for (const way of [1, -1]) {
          const body = createBody(15 * CELL, 5 * CELL, width, height)
          body.isGrounded = true
          for (let step = 0; step < 900 && body.y < 11 * CELL; step += 1) {
            const { y } = body
            body.vx = way * speed
            body.vy += 1.2
            const { hitWall } = moveBody(body, grid)
            expect(hitWall, `at ${body.x}`).toBe(false)
            expect(body.y, `at ${body.x}`).toBeGreaterThanOrEqual(y)
          }
          expect(body.y).toBeGreaterThan(11 * CELL)
        }
      },
    )

    it(`holds one ${width} wide that has only a corner on it`, () => {
      for (const over of [1, width / 4, width / 2 - 2]) {
        for (const x of [LEFT - over, RIGHT + over]) {
          const body = createBody(x, LIP - 90, width, height)
          for (let step = 0; step < 80; step += 1) {
            body.vy += 1.2
            moveBody(body, grid)
          }
          expect(body.isGrounded).toBe(true)
          expect(body.y).toBe(LIP)
        }
      }
    })

    it(`is a wall for one ${width} wide that comes from below its end`, () => {
      const body = createBody(24 * CELL, 12 * CELL, width, height)
      for (let step = 0; step < 90; step += 1) {
        body.vx = -8
        body.vy += 1.2
        moveBody(body, grid)
      }
      expect(body.x).toBeCloseTo(RIGHT + width / 2)
      expect(body.y).toBe(12 * CELL)
    })
  })

  it("goes on in a platform, and up from under a low ceiling only so far", () => {
    const { grid } = readPicture(String.raw`
..........
..........
..........
...../----
..../#....
##########
`)
    const body = createBody(6 * CELL, 3 * CELL, 40, 40)
    body.isGrounded = true
    for (const [to, way] of [
      [8 * CELL, 1],
      [5.3 * CELL, -1],
    ]) {
      for (let i = 0; i < 99 && (to - body.x) * way > 0; i += 1) {
        body.vx = way * 5
        body.vy += 1.2
        moveBody(body, grid)
        expect(body.isGrounded).toBe(true)
      }
    }
    expect(body.y).toBeCloseTo(9 * CELL - body.x)

    const low = readPicture(String.raw`
###############
#.............#
#######.......#
#......./######
#....../#######
###############
`).grid
    const tall = createBody(3 * CELL, 5 * CELL, 56, 110)
    tall.isGrounded = true
    for (let step = 0; step < 100; step += 1) {
      tall.vx = 9
      tall.vy += 1.2
      moveBody(tall, low)
      const column = Math.floor((tall.x - 28) / CELL)
      if (column < 7) expect(tall.y - 110).toBeGreaterThanOrEqual(3 * CELL)
    }
  })

  it("lets nobody drop through", () => {
    expect(dropThrough(heroOn(9.2 * CELL), hill)).toBe(false)
    expect(dropThrough(heroOn(20.2 * CELL), hill)).toBe(false)
  })
})

describe("a hero on a slope", () => {
  const playOn = (
    x: number,
    keys: (step: number) => Partial<Input>,
    steps: number,
  ) => {
    const hero = heroOn(x)
    const events: GameEvent[] = []
    const heights: number[] = []
    for (let step = 0; step < steps; step += 1) {
      stepHero(hero, { ...stats, dashes: 1 }, press(keys(step)), hill, events)
      heights.push(groundAt(hero.x) - hero.y)
    }
    return { hero, heights, types: events.map(({ type }) => type) }
  }

  it.each([
    ["swings", 9 * CELL, { attack: true, right: true }, "swing"],
    ["swings downhill", 19 * CELL, { attack: true, right: true }, "swing"],
    ["dashes up", 8 * CELL, { dash: true, right: true }, "dash"],
    ["dashes down", 12 * CELL, { dash: true, left: true }, "dash"],
    ["dashes over the top", 17 * CELL, { dash: true, right: true }, "dash"],
  ] as const)("%s without leaving it", (_, x, keys, type) => {
    const { heights, types } = playOn(x, () => keys, 14)
    // A dash ends with a landing on even ground too.
    expect(types.filter((one) => one !== "land")).toEqual([type])
    for (const height of heights) expect(height).toBeCloseTo(0)
  })

  it("jumps as high as from even ground, and lands on it", () => {
    const riseFrom = (x: number) => {
      const from = groundAt(x)
      const hero = heroOn(x)
      let top = from
      for (let step = 0; step < 60; step += 1) {
        stepHero(hero, stats, press({ jump: true }), hill, [])
        top = Math.min(top, hero.y)
      }
      expect(hero.isGrounded).toBe(true)
      expect(hero.y).toBeCloseTo(from)
      return from - top
    }
    expect(riseFrom(9 * CELL)).toBeCloseTo(riseFrom(2 * CELL))
    expect(riseFrom(20 * CELL)).toBeCloseTo(riseFrom(2 * CELL))
  })

  it("lands on it with a plunge", () => {
    const { hero, types } = playOn(
      20.3 * CELL,
      (step) => ({
        jump: step < 14,
        down: step > 16,
        attack: step === 18,
      }),
      60,
    )
    expect(types).toContain("slam")
    expect(hero.y).toBeCloseTo(groundAt(hero.x))
  })
})

describe("a picture with slopes", () => {
  it("needs two marks side by side, or one alone", () => {
    expect(() => readPicture("..///\n#####")).toThrow(/slope/)
  })
})
