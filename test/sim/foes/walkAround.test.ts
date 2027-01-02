import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { play, runIn } from "../play"

/** The hero is on a shelf above, where nobody looks. */
const ROOM = `
######################
#.@..................#
#.---................#
#....................#
#....................#
#....................#
#....................#
#....................#
#....................#
######################
`

describe("who walks to and fro", () => {
  const pairs: readonly (readonly [FoeName, FoeName])[] = [
    ["candleback", "candleback"],
    ["candleback", "puddlewick"],
    ["puddlewick", "pewter"],
  ]
  it.each(pairs)("turns back at another: %s and %s", (left, right) => {
    const run = runIn(ROOM)
    const [one, other] = [left, right].map((kind, id) =>
      createFoe(kind, id, (id ? 14 : 7) * CELL, 9 * CELL),
    )
    one.facing = 1
    run.rooms[run.at].foes = [one, other]
    const apart = (one.width + other.width) / 2
    for (let step = 0; step < 900; step += 1) {
      play(run, {}, 1)
      expect(other.x - one.x).toBeGreaterThan(apart - CELL / 2)
    }
    expect(one.x).not.toBe(one.homeX)
  })
})
