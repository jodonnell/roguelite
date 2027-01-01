import { expect, it } from "vitest"
import { isClear } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, runIn } from "./play"

/** Castles of families of all ages, some of which have a foe in a place too small for it. */
const RUNS = [3, 7, 322, 486, 1007, 1200].map((seed) =>
  newRun({ seed, gone: seed % 40, part: seed % 5 }),
)

it("every foe begins in its room, and in no wall of it", () => {
  for (const { rooms } of RUNS) {
    for (const { foes, grid } of rooms) {
      for (const foe of foes) {
        expect(foe.x).toBeGreaterThan(0)
        expect(foe.x).toBeLessThan(grid[0].length * CELL)
        expect(isClear(foe, grid)).toBe(true)
        expect(isStoneAt(grid, foe.x, foe.y - 1)).toBe(false)
      }
    }
  }
})

it("the small foes that a large one leaves have no home in a slope", () => {
  const run = runIn(String.raw`
################
#..............#
#..............#
#..............#
#//............#
####//@........#
################
`)
  const { grid, foes } = run.rooms[run.at]
  const { x, y } = run.hero
  const large = createFoe("omnibus", 1, x, y)
  // As near to the slope as it still fits.
  while (isClear({ ...large, x: large.x - 1 }, grid)) large.x -= 1
  large.homeX = large.x
  foes.push(large)
  hurtFoe(run, large, 1e6, 1)
  const small = run.rooms[run.at].foes
  expect(small.length).toBeGreaterThan(1)
  for (const foe of small) {
    const home = { ...foe, x: foe.homeX, y: foe.homeY }
    expect(isClear(home, grid)).toBe(true)
    expect(isStoneAt(grid, home.x, home.y - 1)).toBe(false)
  }
})
