import { expect, it } from "vitest"
import { almanacFor, MANY_GONE } from "@/src/sim/almanac"
import { isClear } from "@/src/sim/body"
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
