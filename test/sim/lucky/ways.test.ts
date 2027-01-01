import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { netOf, pathOut, type Spot, waysFrom } from "@/src/sim/lucky/ways"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { type Door, readPicture } from "@/src/sim/rooms/template"
import { PLAIN_STATS } from "@/src/sim/stats"
import { ledgesOf } from "@/src/sim/stepFurniture"
import { newRun } from "../play"

const halls = (Object.keys(rooms) as RoomName[]).filter(
  (name) => rooms[name].kind === "hall",
)
const inside = ({ side, box }: Door): Spot => {
  const x = (box.left + box.right) / 2
  if (side === "left") return { x: x + CELL, y: box.bottom }
  if (side === "right") return { x: x - CELL, y: box.bottom }
  return { x, y: side === "bottom" ? box.top - CELL : box.bottom }
}
/** So high gets a jump with nothing found or bought. */
const BASIC_JUMP = PLAIN_STATS.jumpSpeed ** 2 / 2

describe("the ways on feet", () => {
  it.each(halls)("lead on from each door of %s, as a hero jumps", (name) => {
    const plan = readPicture(rooms[name])
    const run = newRun()
    const room = createRoom(plan, plan.doors, 0, rooms[name].furniture)
    run.rooms[run.at] = room
    const net = netOf(room.grid, ledgesOf(run))
    for (const door of plan.doors) {
      const ways = waysFrom(net, inside(door))
      const others = plan.doors.filter((other) => other !== door)
      const paths = others.flatMap((other) => pathOut(ways, other)?.path ?? [])
      expect(paths.length, door.side).toBeGreaterThan(0)
      for (const { rise } of paths) expect(rise).toBeLessThan(BASIC_JUMP)
    }
  })

  it("are none through stone", () => {
    const room = `
########
#...#..#
#...#..#
#...#..#
########`
    const plan = readPicture(room)
    const net = netOf(plan.grid)
    const ways = waysFrom(net, { x: 1.5 * CELL, y: 4 * CELL })
    expect([...ways.steps.keys()].map((at) => net.places[at].column)).toEqual(
      expect.arrayContaining([1, 2, 3]),
    )
    expect(ways.steps.size).toBe(3)
  })
})
