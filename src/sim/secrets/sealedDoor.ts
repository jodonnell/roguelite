import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { faceOf } from "./open"
import { shuffled } from "./places"
import { laidWith, put, type SecretKind } from "./secret"
import { mapOf, placeKey, type Walled, walledDoors } from "./ways"

/** How far before the other door its pane waits. */
const BEFORE = CELL / 2
/** It leads past at least so many doors, or it wouldn't be worth much. */
const SHORTENS_BY = 3

/** How many doors there are between a room and each of the others. */
const doorsFrom = ({ castle }: Run, room: number) => {
  const found = new Map([[room, 0]])
  for (const [here, far] of found) {
    for (const { to } of castle.rooms[here].exits) {
      if (!found.has(to)) found.set(to, far + 1)
    }
  }
  return found
}

/**
 * A door that forgot where it leads: one goes in on one side of the castle, and comes
 * out on another. It has nothing next to it on the map, so it is in nobody's way.
 */
export const sealedDoor: SecretKind = {
  sign: "The outline of a door in a wall, and dust that blows out of it.",
  answer: "Dash through it, or strike it a few times. It leads far away.",
  lay(site) {
    const { run, keeper, rooms } = site
    const map = mapOf(run)
    const walled = rooms
      .flatMap((room) => walledDoors(run, room))
      .filter((one) => !map.has(placeKey(one)))
    const pairs = shuffled(keeper, walled).flatMap((one) => {
      const far = doorsFrom(run, one.room)
      const isFar = ({ room, side }: Walled) =>
        side !== one.side && (far.get(room) ?? 0) >= SHORTENS_BY
      const [back] = shuffled(keeper, walled.filter(isFar))
      return back ? [{ one, back }] : []
    })
    const [pair] = pairs
    if (!pair) return null
    const { one, back } = pair
    const [face, far] = [one, back].map(({ room, door }) =>
      faceOf(run, room, door),
    )
    const part = put(site, one.room, "sealedDoor", face, { vx: face.way })
    const mate = put(site, back.room, "farDoor", far, { vx: far.way })
    const keepsake = put(site, back.room, "keepsake", {
      x: far.x - far.way * BEFORE,
      y: far.y - 82,
    })
    return laidWith({
      kind: "sealedDoor",
      room: one.room,
      parts: [part],
      keepsake,
      keptIn: back.room,
      way: { door: one.door, to: back.room, by: back.door, mate },
    })
  },
}
