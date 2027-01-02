import { describe, expect, it } from "vitest"
import type { RoomName } from "@/src/sim/rooms"
import { comeIn, goBack, waysBack } from "./wayBack"

/** Long shelves, a tower of ledges, a long ramp, slopes, beams, and a hall on even ground. */
const ROOMS: readonly RoomName[] = [
  "longShelves",
  "tornDays",
  "mendingRoom",
  "bookStairs",
  "atticBeams",
  "longTable",
]

describe("the way back through a won room", () => {
  it.each(ROOMS)(
    "is no slower in %s, both ways, and misses no landing",
    (name) => {
      for (const [from, to] of [
        [0, 1],
        [1, 0],
      ]) {
        const run = comeIn(name, "bellguard", from)
        const legs = waysBack(run, to).get(to)
        if (!legs) throw new Error("There is no way")
        const inFight = legs.reduce((sum, { keys }) => sum + keys.length, 0)
        const { isThere, steps, missed } = goBack(run, to, legs)
        expect({ isThere, missed }).toEqual({ isThere: true, missed: 0 })
        expect(steps).toBeLessThanOrEqual(inFight)
      }
    },
  )
})
