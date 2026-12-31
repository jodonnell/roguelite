import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { nextIdIn } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import type { Champion } from "./champion"
import { createPage } from "./page"

/** It copies itself so often, and not while there are this many pages about. */
const MOST_TIMES = 3
const MOST_PAGES = 3
const STRIKE_STEPS = 16

const copy = (foe: Foe, run: Run, way: Direction) => {
  const room = run.rooms[run.at]
  room.foes.push(createPage(foe, nextIdIn(room), way))
  room.lostFoes += 1
}

/** It copies itself. The copies are worth nothing: keep to the one with the crown. */
export const leaflet: Champion = {
  name: "Page One",
  greeting: "Everybody quotes me.",
  size: 1.6,
  crown: 28,
  health: 9.5,
  chances: 3,
  gold: 40,
  wants({ reign }, run) {
    const pages = run.rooms[run.at].foes.filter(
      ({ kind }) => kind === "leaflet",
    )
    const isAble =
      pages.length < MOST_PAGES && (reign?.attacks ?? 0) < MOST_TIMES * 2
    return isAble ? null : false
  },
  trick: {
    windupSteps: 44,
    restSteps: 66,
    strike(foe, run) {
      foe.vx = 0
      if (foe.moodSteps === 1)
        for (const way of [1, -1] as const) copy(foe, run, way)
      return foe.moodSteps < STRIKE_STEPS ? "on" : "done"
    },
  },
}
