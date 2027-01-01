import { describe, expect, it } from "vitest"
import type { FurnitureName } from "@/src/sim/furniture"
import { type RoomName, rooms } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"

/** What foes can be lured to, again and again. */
const FIGHTERS: readonly FurnitureName[] = [
  "airFerry",
  "bedWheel",
  "cannon",
  "cauldron",
  "chimneyPot",
  "countingBeads",
  "dinnerGong",
  "flatIron",
  "fuse",
  "mouseTrap",
  "oldVane",
  "saw",
  "seesaw",
  "toad",
  "towerClock",
  "toyRam",
  "typeKey",
  "weatherPair",
  "zip",
]

const halls = (Object.keys(rooms) as RoomName[]).filter(
  (name) => rooms[name].kind === "hall",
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
