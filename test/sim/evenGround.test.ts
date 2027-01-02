import { describe, expect, it } from "vitest"
import { createBody, moveBody } from "@/src/sim/body"
import { CELL, type Grid } from "@/src/sim/grid"
import { createHero, stepHero } from "@/src/sim/hero"
import type { Input } from "@/src/sim/input"
import { draw, type Keeper, seedRandom } from "@/src/sim/random"
import { readPicture } from "@/src/sim/rooms/template"
import { PLAIN_STATS, type Stats } from "@/src/sim/stats"

/*
 * How the hero moves is approved. These runs were recorded before there was any
 * ground but even ground, and must stay the same to the last digit. Those of the hero
 * were recorded anew when keys could come a little too early or too late. With that taken
 * out again they were the same as before.
 */

const { grid } = readPicture(`
################################
#..............................#
#..............................#
#.......-----..................#
#..............................#
#...-----........####....~~~...#
#................####..........#
#..............................#
#.......-------.......-----....#
#..............................#
#...###..............#.........#
#...###....----......#.........#
#...........................####
#......###.......----.......####
#......###..................####
#....######...........##.......#
#....######...^^......##.......#
################################
`)

/** Turns a long list of numbers into one short word. */
const digest = (values: readonly number[]) => {
  let hash = 0x811c9dc5
  for (const value of values) {
    for (const letter of `${value};`) {
      hash = Math.imul(hash ^ letter.charCodeAt(0), 0x01000193) >>> 0
    }
  }
  return hash.toString(36)
}

const KEYS = ["left", "right", "jump", "down", "attack", "dash"] as const

/** Presses this and that, for a while each. */
const fumble = (keeper: Keeper, input: Input): Input => {
  const key = KEYS[draw(keeper, KEYS.length)]
  if (draw(keeper, 5) > 0) return input
  return { ...input, [key]: !input[key] }
}

const STEPS = 6000
const PART = 1500

const recordHero = (seed: number, speed: number, over: Grid) => {
  const keeper = { random: seedRandom(seed) }
  const stats: Stats = {
    ...PLAIN_STATS,
    health: 100,
    damage: 10,
    reach: 120,
    windup: 5,
    active: 5,
    recovery: 9,
    speed,
    airJumps: seed % 2,
    dashes: 1,
  }
  const hero = createHero(3 * CELL, 9 * CELL, stats)
  let input: Input = { ...hero.held }
  const words: string[] = []
  let values: number[] = []
  for (let step = 1; step <= STEPS; step += 1) {
    input = fumble(keeper, input)
    stepHero(hero, stats, input, over, [])
    values.push(hero.x, hero.y, hero.vx, hero.vy, Number(hero.isGrounded))
    if (step % PART > 0) continue
    words.push(digest(values))
    values = []
  }
  return words.join(" ")
}

/** Something heavy that hops, or flies, to and fro. */
const recordFoe = (width: number, height: number, isFlying: boolean) => {
  const keeper = { random: seedRandom(width) }
  const body = createBody(10 * CELL, 8 * CELL, width, height)
  const values: number[] = []
  for (let step = 0; step < STEPS; step += 1) {
    if (draw(keeper, 40) === 0) body.vx = draw(keeper, 25) - 12
    if (draw(keeper, 40) === 0) body.vy = -draw(keeper, 25)
    if (!isFlying) body.vy = Math.min(20, body.vy + 1.2)
    else if (draw(keeper, 60) === 0) body.vy = draw(keeper, 12)
    const { hitWall } = moveBody(body, grid, isFlying)
    values.push(body.x, body.y, body.vx, body.vy)
    values.push(Number(hitWall), Number(body.isGrounded))
  }
  return digest(values)
}

describe("on even ground", () => {
  it.each([
    [1, 8.5, "19ixpx 1qd6uf8 1p7apxi ns4quf"],
    [2, 9, "o64bzt pdz333 txq4v3 7q84x9"],
    [3, 9.5, "12m5d0r 1kspjnk 10gkuen x4jhfq"],
    [4, 10.5, "8wcpuw 5k41my mizpbq qt0rqx"],
    [5, 11.5, "1rzbf5n pfl4f9 107hqij byvxyb"],
  ])(
    "a hero moves as it did when it was approved (%i)",
    (seed, speed, expected) => {
      expect(recordHero(seed, speed, grid)).toBe(expected)
    },
  )

  it.each([
    [96, 64, false, "285lq5"],
    [108, 104, false, "jeba5g"],
    [50, 46, false, "mp3vgc"],
    [72, 52, true, "gfd33h"],
    [230, 190, false, "8btm7w"],
  ])(
    "a foe of %i by %i moves as it did",
    (width, height, isFlying, expected) => {
      expect(recordFoe(width, height, isFlying)).toBe(expected)
    },
  )
})
