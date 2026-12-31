import { describe, expect, it } from "vitest"
import type { FurnitureName } from "@/src/sim/furniture"
import { type RoomName, rooms } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"

/** What foes can be lured to, again and again. */
const FIGHTERS: readonly FurnitureName[] = [
  "dinnerGong",
  "flatIron",
  "mouseTrap",
  "towerClock",
  "toyRam",
]
/** They are being built on elsewhere, and get theirs later. */
const NOT_YET: readonly RoomName[] = [
  "bellRopes",
  "bookStairs",
  "crookedClimb",
  "danceFloor",
  "flueClimb",
  "hangingLamps",
  "inkDrip",
]

const halls = (Object.keys(rooms) as RoomName[]).filter(
  (name) => rooms[name].kind === "hall" && !NOT_YET.includes(name),
)

describe("a hall", () => {
  it.each(halls)("has one thing to lure foes to: %s", (name) => {
    const { furniture = {} }: RoomTemplate = rooms[name]
    const here = Object.values(furniture).filter((one) =>
      FIGHTERS.includes(one),
    )
    expect(here).toHaveLength(1)
  })
})
