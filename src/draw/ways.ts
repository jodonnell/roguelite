import type { PointData } from "pixi.js"
import type { Box } from "@/src/sim/body"
import type { Side } from "@/src/sim/rooms/template"
import type { Room, Run } from "@/src/sim/state"
import type { Corner } from "./hud/clear"

/** A way out of the room that one is in, for all that has to leave it clear. */
export type OpenWay = Readonly<{
  side: Side
  box: Box
  /** The number of the room beyond, or null if that is in another part. */
  to: number | null
  isVisited: boolean
}>

/** Whether gates are down. A second group of foes comes without any. */
export const isLocked = ({ siege }: Room): boolean =>
  siege?.state === "shut" && siege.gates.length > 0

/**
 * The ways out that are open now. The hall of a lord has only the one that leads
 * deeper, and only once that lord has fallen.
 */
export const openWays = ({ castle, rooms, at, way }: Run): OpenWay[] => {
  const { doors } = rooms[at]
  if (at === castle.boss) {
    return way?.isOpen
      ? [{ side: way.side, box: way.box, to: null, isVisited: false }]
      : []
  }
  if (isLocked(rooms[at])) return []
  return doors.map(({ side, box }, i) => {
    const { to } = castle.rooms[at].exits[i]
    return { side, box, to, isVisited: rooms[to].isVisited }
  })
}

/** What something covers of the stage, by its middle. */
export const boxAt = (
  { x, y }: PointData,
  { width, height }: Readonly<{ width: number; height: number }>,
): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - height / 2,
  bottom: y + height / 2,
})

/** Whether no way out is seen behind that part of the stage. */
export const isClear = (
  at: Box,
  ways: readonly OpenWay[],
  { x, y, scale }: Corner,
): boolean =>
  !ways.some(
    ({ box }) =>
      (box.right - x) * scale > at.left &&
      (box.left - x) * scale < at.right &&
      (box.bottom - y) * scale > at.top &&
      (box.top - y) * scale < at.bottom,
  )
