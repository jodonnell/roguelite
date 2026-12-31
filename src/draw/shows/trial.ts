import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { OVER_SILL } from "../lessons/ghost"
import type { Lesson } from "../lessons/lesson"
import { BROAD, type Scenery } from "../lessons/window"
import { shows } from "./index"
import { isDone, PARTS } from "./scene"
import { createShow, SEEN_WIDE } from "./view"

/*
 * Whoever is sent for the first time finds what it can do in three windows of the Fitting
 * Room, with the keys for it. Two easy foes are there to try it on.
 */

const ROOM: RoomName = "fittingRoom"
/** Where they hang, in cells: the first is right before whoever comes in. */
const HOOKS = [7, 15.6, 24.2].map((x) => ({ x, y: 13.4 }))

const SCALE = BROAD / (SEEN_WIDE * CELL)

export type Trial = Pick<Lesson, "x" | "y" | "keys" | "isDone"> &
  Readonly<{ create: () => Scenery }>

/** The windows of the room that this run is in. */
export const trialsIn = (run: Run): readonly Trial[] => {
  if (run.castle.rooms[run.at].template !== ROOM) return []
  const { hero } = run.heir
  return PARTS.map((part, i) => {
    const scene = shows[hero][part]
    return {
      ...HOOKS[i],
      keys: scene.keys,
      isDone: (now) => isDone(scene, now),
      create() {
        const show = createShow(hero, scene)
        show.view.scale.set(SCALE)
        show.view.y = -OVER_SILL
        return show
      },
    }
  })
}
