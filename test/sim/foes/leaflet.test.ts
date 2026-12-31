import { describe, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { play, playUntil, runIn } from "../play"

const TWO_PITS = `
################################
#..............................#
#..............................#
#..............l...............#
########^^^^^######^^^^^########
################################
`

describe("the leaflet", () => {
  it.each([-1, 1])("hops out of a pit, on the side of the hero (%i)", (way) => {
    const run = runIn(`
##############
#............#
#............#
#............#
#......l.....#
#####^^^^#####
##############
`)
    const [leaflet] = run.rooms[run.at].foes
    leaflet.x = 7 * CELL + way * CELL
    Object.assign(run.hero, { x: 7 * CELL + way * 4 * CELL, y: 5 * CELL })
    run.hero.safeSteps = 100_000
    playUntil(run, () => leaflet.y > 5 * CELL && leaflet.isGrounded)
    playUntil(run, () => leaflet.y === 5 * CELL && leaflet.isGrounded)
  })

  it("gets out of each of two pits", () => {
    for (const pit of [10, 21]) {
      const run = runIn(TWO_PITS)
      const room = run.rooms[run.at]
      const leaflet = room.foes.find(({ kind }) => kind === "leaflet")
      if (!leaflet) throw new Error("No leaflet here")
      room.foes = [leaflet]
      Object.assign(leaflet, { x: pit * CELL, y: 5 * CELL })
      Object.assign(run.hero, { x: 16 * CELL, y: 4 * CELL })
      run.hero.safeSteps = 100_000
      play(run, {}, 1)
      playUntil(run, () => leaflet.y <= 4 * CELL && leaflet.isGrounded)
    }
  })
})
