import type { Box } from "@/src/sim/body"
import type { Side } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"

/** A way out of the room that one is in, for all that has to leave it clear. */
export type OpenWay = Readonly<{
  side: Side
  box: Box
  /** The number of the room beyond. */
  to: number
  isVisited: boolean
}>

/** The ways out that are open now. The last room of a castle has none. */
export const openWays = ({ castle, rooms, at }: Run): OpenWay[] => {
  const { doors, siege } = rooms[at]
  if (at === castle.boss || siege?.state === "shut") return []
  return doors.map(({ side, box }, i) => {
    const { to } = castle.rooms[at].exits[i]
    return { side, box, to, isVisited: rooms[to].isVisited }
  })
}
