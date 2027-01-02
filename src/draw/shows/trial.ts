import { isAtBeginning } from "@/src/sim/entrance"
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
 * Whoever is sent for the first time finds what it can do in three windows of the room
 * that it begins in, with the keys for it. In the first part that is the Fitting Room,
 * where two easy foes are to try it on, and further in it is the entrance.
 */

type Hook = Readonly<{ x: number; y: number; size?: number }>
/** An entrance has ledges, and room for smaller ones between them. */
const SMALL = 0.72
const small = (x: number, y: number): Hook => ({ x, y, size: SMALL })
/** Where they hang, in cells: the first is right before whoever comes in. */
const HOOKS: Partial<Record<RoomName, readonly Hook[]>> = {
  fittingRoom: [7, 15.6, 24.2].map((x) => ({ x, y: 13.4 })),
  landing: [small(16, 9), small(26.4, 11.9), small(5.6, 11.9)],
  dumbwaiter: [small(14, 11.6), small(5, 11.6), small(21.4, 9.8)],
  ridge: [small(27.4, 12.6), small(16, 9), small(4.4, 12.6)],
  margin: [small(17.4, 13), small(23.4, 13), small(28, 6.6)],
}

const SCALE = BROAD / (SEEN_WIDE * CELL)

export type Trial = Hook &
  Pick<Lesson, "keys" | "isDone"> &
  Readonly<{ create: () => Scenery }>

/** The windows of the room that this run is in. */
export const trialsIn = (run: Run): readonly Trial[] => {
  if (!run.isNew || !isAtBeginning(run, run.at)) return []
  const hooks = HOOKS[run.castle.rooms[run.at].template]
  if (!hooks) return []
  const { hero } = run.heir
  return PARTS.map((part, i) => {
    const scene = shows[hero][part]
    return {
      ...hooks[i],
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
