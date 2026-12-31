import { floorUnder } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import { nextIdIn } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import { gridWith, readPicture } from "@/src/sim/rooms/template"
import type { Room, Run } from "@/src/sim/state"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

/** A lodger has only so much of the health of a lord in its own castle. */
const HEALTH_PART = 0.6

/** Its hall, and one storey more behind it, are built in `castle.ts`. */
export const lodger: Candle = {
  name: "The Lodger’s Candle",
  rule: "One more storey wakes. A second lord lodges on the way there, and sits on a hoard.",
  riches: 0.25,
  flame: "#7ad0ff",
}

export const moveIn = (room: Room) => {
  for (const lord of room.foes) {
    lord.health = Math.ceil(lord.health * HEALTH_PART)
  }
}

/** It has fallen. The way on is free, and its rent stands in the middle. */
export const moveOut = (run: Run) => {
  const { castle, at } = run
  const room = run.rooms[at]
  const { template, exits } = castle.rooms[at]
  const plan = readPicture(rooms[template])
  room.grid = gridWith(
    plan,
    exits.map(({ door }) => plan.doors[door]),
  )
  const x = (room.grid[0].length * CELL) / 2
  const y = floorUnder(room.grid, x, 2 * CELL)
  if (y === null) return
  room.props.push({ kind: "hoard", id: nextIdIn(room), x, y, hits: 4 })
  tellOf(run, "lodger", "leaves", { x, y })
}
