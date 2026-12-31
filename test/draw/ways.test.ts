import { expect, it } from "vitest"
import { openWays } from "@/src/draw/ways"
import type { Siege } from "@/src/sim/siege"
import type { Run } from "@/src/sim/state"
import { newRun } from "../sim/play"

const siegeIn = (state: Siege["state"], hasGates: boolean): Run => {
  const run = newRun({ seed: 3 })
  const room = run.rooms[run.at]
  const boxes = room.doors.map(({ box }) => box)
  room.siege = {
    state,
    gates: hasGates ? boxes : [],
    doors: boxes,
    count: 2,
    waves: [],
    hasLord: false,
    homes: [],
    coming: [],
    steps: 0,
    bars: [],
  }
  return run
}

it("shows no way out while the gates are shut", () => {
  expect(openWays(siegeIn("shut", true))).toEqual([])
  expect(openWays(siegeIn("won", true))).not.toEqual([])
})

it("shows the ways out while a second group comes, which has no gates", () => {
  expect(openWays(siegeIn("shut", false))).not.toEqual([])
})
