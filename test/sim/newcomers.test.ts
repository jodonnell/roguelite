import { expect, it } from "vitest"
import { almanacFor, MANY_GONE } from "@/src/sim/almanac"
import { boxOf, isClear, overlaps } from "@/src/sim/body"
import { replaceClosed } from "@/src/sim/newcomers"
import { seedRandom } from "@/src/sim/random"
import { foes } from "@/src/sim/foes"
import { runIn } from "./play"

it("puts another where one that is open is too large for its place", () => {
  const run = runIn(`
####################
#..................#
#..................#
#############......#
#...........#......#
#.@......${foes.buttress.mark}..#......#
####################
`)
  const room = run.rooms[run.at]
  const roofs = almanacFor(MANY_GONE, 0)
  expect(room.foes.some((foe) => !isClear(foe, room.grid))).toBe(true)
  replaceClosed({ random: seedRandom(1) }, room, roofs)
  expect(room.foes).toHaveLength(1)
  expect(room.foes.every((foe) => isClear(foe, room.grid))).toBe(true)
})

it("doesn't put one that is large into another", () => {
  const { biter, candleback } = foes
  const picture = `
########################################
${`#${".".repeat(38)}#\n`.repeat(9)}#.@.......${biter.mark}.${candleback.mark}..........................#
########################################
`
  const roofs = almanacFor(MANY_GONE, 3)
  for (let seed = 1; seed <= 40; seed += 1) {
    const run = runIn(picture)
    const room = run.rooms[run.at]
    replaceClosed({ random: seedRandom(seed) }, room, roofs)
    const [one, other] = room.foes.map(boxOf)
    expect(other).toBeDefined()
    expect(overlaps(one, other)).toBe(false)
  }
})

it("puts no more of a kind into a room than are enough there", () => {
  const { biter, candleback, dustpanic } = foes
  const row = `#.@....${biter.mark}.......${biter.mark}.......${biter.mark}.....${candleback.mark}`
  const picture = `
########################################
${`#${".".repeat(38)}#\n`.repeat(9)}${row.padEnd(39, ".")}#
########################################
`
  const many = Array.from({ length: 20 }, (_, seed) => {
    const run = runIn(picture)
    const room = run.rooms[run.at]
    replaceClosed({ random: seedRandom(seed) }, room, almanacFor(2, 0))
    return room.foes.filter(({ kind }) => kind === "dustpanic").length
  })
  expect(Math.max(...many)).toBe(dustpanic.enough)
})
