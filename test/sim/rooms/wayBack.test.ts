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

const WAYS = ROOMS.flatMap((name) => [
  { name, from: 0, to: 1 },
  { name, from: 1, to: 0 },
])

describe("the way back through a won room", () => {
  it.each(WAYS)(
    "is no slower in $name from door $from to $to, and misses no landing",
    ({ name, from, to }) => {
      const run = comeIn(name, "bellguard", from)
      const legs = waysBack(run, to).get(to)
      if (!legs) throw new Error("There is no way")
      const inFight = legs.reduce((sum, { keys }) => sum + keys.length, 0)
      const { isThere, steps, missed } = goBack(run, to, legs)
      expect({ isThere, missed }).toEqual({ isThere: true, missed: 0 })
      expect(steps).toBeLessThanOrEqual(inFight)
    },
  )
})
