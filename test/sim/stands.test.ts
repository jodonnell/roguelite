import { describe, expect, it } from "vitest"
import type { Box } from "@/src/sim/body"
import { overlaps } from "@/src/sim/body"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { createRoom } from "@/src/sim/room"
import { rooms, type RoomName } from "@/src/sim/rooms"
import { readPicture, type RoomTemplate } from "@/src/sim/rooms/template"
import { offerWeapon } from "@/src/sim/stands"
import { newRun } from "./play"

const withThings = (Object.keys(rooms) as RoomName[]).filter((name) => {
  const { furniture: own }: RoomTemplate = rooms[name]
  return own !== undefined
})

describe("a weapon that is offered", () => {
  it.each(withThings)(
    "stands clear of all that is played with in %s",
    (name) => {
      const template: RoomTemplate = rooms[name]
      const plan = readPicture(template)
      const run = newRun()
      // It is offered while the hero is in another room.
      const at = (run.at + 1) % run.rooms.length
      const room = createRoom(plan, plan.doors, 0, template.furniture)
      run.rooms[at] = room
      const things = room.pieces.flatMap((piece): readonly Box[] => {
        const kind: FurnitureKind = allFurniture()[piece.kind]
        return kind.boxes?.(piece, { ...run, at }) ?? []
      })
      for (const { x: left, y: foot } of room.pieces) {
        room.stands = []
        run.unfound = ["ladle"]
        offerWeapon(run, at, { x: left, y: foot })
        for (const { x, y } of room.stands) {
          const weapon = {
            left: x - CELL / 2,
            right: x + CELL / 2,
            top: y - 2 * CELL,
            bottom: y,
          }
          const isInFront = things.some((thing) => overlaps(weapon, thing))
          expect(isInFront, `at ${x / CELL}, ${y / CELL}`).toBe(false)
        }
      }
    },
  )
})
