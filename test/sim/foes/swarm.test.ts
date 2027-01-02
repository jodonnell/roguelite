import { describe, expect, it } from "vitest"
import { isClear } from "@/src/sim/body"
import { foes } from "@/src/sim/foes"
import { gatherSwarms } from "@/src/sim/foes/swarm"
import type { Run } from "@/src/sim/state"
import { runIn } from "../play"

const SWARM = foes.dingle.swarm ?? 1
const gathered = (marks: string) => {
  const run = runIn(`
####################
#..................#
#${marks.padEnd(18, ".")}#
#..................#
#..@...............#
####################
`)
  gatherSwarms(run.rooms[run.at])
  return run
}
const foesOf = (run: Run) => run.rooms[run.at].foes

describe("a swarm", () => {
  it("comes where one small foe is meant, and only then", () => {
    const run = gathered("....d.........z")
    const kinds = foesOf(run).map(({ kind }) => kind)
    expect(kinds.filter((kind) => kind === "dingle")).toHaveLength(SWARM)
    expect(kinds.filter((kind) => kind === "dandelord")).toHaveLength(1)
  })

  it("has a name for each, and a place outside of the walls", () => {
    const run = gathered("d")
    const ids = foesOf(run).map(({ id }) => id)
    expect(new Set(ids).size).toBe(SWARM)
    const { grid } = run.rooms[run.at]
    expect(foesOf(run).every((foe) => isClear(foe, grid))).toBe(true)
  })

  it("doesn't fill a room, however many are meant", () => {
    const run = gathered("..d...d...d...d")
    expect(foesOf(run).length).toBeLessThanOrEqual(SWARM * 2)
  })

  it("is counted whole by the room", () => {
    const run = gathered("....d")
    expect(run.rooms[run.at].lostFoes).toBe(SWARM)
  })
})
