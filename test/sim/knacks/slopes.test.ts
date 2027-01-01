import { describe, expect, it } from "vitest"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { FoxgloveKnack } from "@/src/sim/heroes/knacks/foxglove"
import type { MagpieKnack } from "@/src/sim/heroes/knacks/magpie"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import type { Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { FIRE_REACH } from "@/src/sim/trinkets/flame"
import type { TrinketName } from "@/src/sim/trinkets"
import { play, playUntil, runIn } from "../play"

/*
 * What a knack throws lands on a slope as it does on a floor, in a room that is
 * larger than a screen.
 */

const HILL = `
################################################################
${"#..............................................................#\n".repeat(10)}#.....................................................#########
#....................................................######....#
#.................................................../#######...#
#................................................../########...#
#................................................./#########...#
#...........................................@..../##########...#
################################################################
################################################################
`
  .split("\n")
  .map((row) => row && row.padEnd(64, "#").slice(0, 64))
  .join("\n")

const onHill = (hero: HeroName): Run =>
  runIn(HILL, {
    ringer: { name: "Wren", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
  })
const gridOf = (run: Run) => run.rooms[run.at].grid
/** Whether something lies on the ground here, to a pixel. */
const isOnGround = (run: Run, { x, y }: { x: number; y: number }) =>
  isStoneAt(gridOf(run), x, y + 1) && !isStoneAt(gridOf(run), x, y - 1)
/** Higher than the floor on which the hero stands at first. */
const isOnSlope = ({ y }: { y: number }) => y < 17 * CELL - 5

const press = (run: Run) => {
  play(run, { spell: true }, 1)
  play(run, {}, 1)
}

describe("on a slope", () => {
  it("a foxglove takes root, and the witch can go there", () => {
    const run = onHill("foxglove")
    const knack = run.hero.knack as FoxgloveKnack
    run.hero.x += 2 * CELL
    press(run)
    playUntil(run, () => knack.flowers.length > 0, {}, 200)
    const [flower] = knack.flowers
    expect(isOnGround(run, flower)).toBe(true)
    expect(isOnSlope(flower)).toBe(true)
    expect(flower.upY).toBe(-1)
    play(run, {}, 60)
    expect(knack.flowers).toEqual([flower])

    playUntil(run, ({ hero }) => hero.x > flower.x - 10, { spell: true }, 60)
    expect(run.hero.x).toBeCloseTo(flower.x, -1)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(isOnGround(run, run.hero)).toBe(true)
    expect(isOnSlope(run.hero)).toBe(true)
  })

  it("a needle sticks where it gets into the ground", () => {
    const run = onHill("grandmother")
    const yarn = run.hero.knack as Yarn
    press(run)
    playUntil(run, () => yarn.knots.length > 0, {}, 200)
    const [{ x, y }] = yarn.knots
    expect(isStoneAt(gridOf(run), x, y)).toBe(false)
    expect(isStoneAt(gridOf(run), x + CELL / 2, y)).toBe(true)
  })

  it("flour stays out of the ground", () => {
    const run = onHill("miller")
    const knack = run.hero.knack as MillerKnack
    run.hero.x += 4 * CELL
    press(run)
    for (let i = 0; i < 60; i += 1) {
      play(run, {}, 1)
      for (const { x, y } of knack.clouds) {
        expect(isStoneAt(gridOf(run), x, y)).toBe(false)
      }
    }
    expect(knack.clouds).toHaveLength(1)
  })

  it.each(["flame", "ink"] as const)("%s lies on the ground", (trinket) => {
    const run = onHill("magpie")
    const knack = holding(run, trinket)
    press(run)
    playUntil(run, () => knack.lying.length > 0, {}, 200)
    expect(isOnGround(run, knack.lying[0])).toBe(true)
    expect(isOnSlope(knack.lying[0])).toBe(true)
  })
})

/** A foe that does nothing. */
const standing = (x: number, y: number) =>
  Object.assign(createFoe("candleback", 1, x, y), {
    isGrounded: true,
    mood: "rest",
    moodSteps: -10_000,
  })

const holding = (run: Run, trinket: TrinketName): MagpieKnack => {
  const knack = run.hero.knack as MagpieKnack
  knack.collar.push({ trinket, thrown: 0 })
  return knack
}

it("fire burns along the slope, as far up as down", () => {
  const run = onHill("magpie")
  run.hero.safeSteps = 10_000
  const knack = holding(run, "flame")
  press(run)
  playUntil(run, () => knack.lying.length > 0, {}, 200)
  const [fire] = knack.lying
  const aside = FIRE_REACH - 20
  for (const way of [-1, 1]) {
    const foe = standing(fire.x + way * aside, fire.y - way * aside)
    run.rooms[run.at].foes = [foe]
    const { health } = foe
    play(run, {}, 40)
    expect(isOnGround(run, foe)).toBe(true)
    expect(foe.health).toBeLessThan(health)
  }
})

it("the magpie throws as far in a large room as in a small one", () => {
  const run = onHill("magpie")
  run.hero.x = 36 * CELL
  const knack = holding(run, "moon")
  press(run)
  playUntil(run, () => knack.lying.length > 0, {}, 200)
  expect(knack.lying[0].x).toBeGreaterThan(run.hero.x + 3 * CELL)
})

it("the magpie's moon draws a foe up a slope", () => {
  const run = onHill("magpie")
  const foe = standing(49.2 * CELL, 16.8 * CELL)
  run.rooms[run.at].foes = [foe]
  run.hero.safeSteps = 10_000
  const knack = run.hero.knack as MagpieKnack
  play(run, {}, 5)
  knack.lying.push({ trinket: "moon", x: 52.5 * CELL, y: 13 * CELL, age: 0 })
  play(run, {}, 90)
  expect(foe.x).toBeGreaterThan(50 * CELL)
  expect(isOnGround(run, foe)).toBe(true)
})
