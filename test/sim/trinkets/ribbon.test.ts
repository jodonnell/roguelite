import { describe, expect, it } from "vitest"
import { playUntil } from "../play"
import {
  calm,
  collarOf,
  foeOf,
  give,
  knackOf,
  magpieIn,
  magpieInRoom,
  pressKnack,
} from "./magpie"

describe("the ribbon", () => {
  it("pulls the magpie to the foe that it hits, unhurt", () => {
    const run = magpieIn("#...@.......c.....#")
    const foe = foeOf(run)
    calm(foe)
    const { hero } = run
    const before = foe.x - hero.x
    give(run, "ribbon")
    pressKnack(run)
    playUntil(run, () => hero.move === "knack")
    playUntil(run, () => hero.move === "free")
    expect(foe.x - hero.x).toBeLessThan(before / 2)
    expect(hero.health).toBe(run.stats.health)
  })

  it("pulls it to a wall", () => {
    const run = magpieIn("#...@.....#.......#")
    give(run, "ribbon")
    const from = run.hero.x
    pressKnack(run)
    playUntil(run, () => run.hero.x > from + 200, {}, 60)
    playUntil(run, () => run.hero.move === "free")
  })

  it("pulls it up onto a platform", () => {
    const run = magpieInRoom(`
###################
#.................#
#.................#
#.................#
#..-----..........#
#.................#
#.................#
#.................#
#.................#
#....@............#
###################
`)
    const floor = run.hero.y
    give(run, "ribbon")
    pressKnack(run, { up: true })
    playUntil(run, ({ hero }) => hero.isGrounded && hero.y < floor, {}, 120)
  })

  it("comes back when there is nothing in reach", () => {
    const run = magpieIn(`#...@${".".repeat(25)}#`)
    give(run, "ribbon")
    pressKnack(run)
    playUntil(run, () => knackOf(run).thrown.length === 0)
    expect(collarOf(run)).toEqual(["ribbon"])
  })
})
