import { describe, expect, it } from "vitest"
import type { RoomName } from "@/src/sim/rooms"
import { play, runIn } from "../sim/play"
import { earOn, only } from "./earOn"

const HILL = String.raw`
................................
................................
................................
................................
................................
................................
.......@......./##\.............
............../####\............
############/######\############
################################
`

/** The hero walks to the right over a hill, in a room with this kind of slopes. */
const setup = (template: RoomName) => {
  const run = runIn(HILL)
  Object.assign(run.castle.rooms[run.at], { template })
  run.rooms[run.at].foes = []
  play(run, {}, 60)
  return { run, ...earOn(run) }
}

describe("the feet of the hero", () => {
  it("are heard up and down the stairs, apart from those on the floor", () => {
    const { hear, cues } = setup("twoStairs")
    hear(150, undefined, { right: true })
    const steps = only(cues, "step").map(({ on, way }) => `${on} ${way}`)
    const kinds = steps.filter((step, i) => step !== steps[i - 1])
    expect(kinds.slice(0, 2)).toEqual(["flat 0", "stairs 1"])
    expect(kinds).toContain("stairs -1")
    expect(kinds.at(-1)).toBe("flat 0")
  })

  it("are silent in the air, and while the hero stands", () => {
    const { run, hear, cues } = setup("dryDock")
    hear(60)
    // Up it goes, and to the side.
    hear(1, undefined, { jump: true })
    hear(100, () => run.hero.isGrounded, { jump: true, right: true })
    expect(only(cues, "step")).toEqual([])
  })

  it("skid where they come down on a slope", () => {
    const { run, hear, cues } = setup("dryDock")
    const isOnSlope = () => run.hero.tilt !== 0
    hear(150, isOnSlope, { right: true })
    hear(40, () => only(cues, "land").length > 0, { jump: true })
    expect(only(cues, "land")).toMatchObject([{ on: "ramp" }])
  })
})
