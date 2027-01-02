import type { Direction } from "@/src/sim/body"
import type { Foe, Part } from "@/src/sim/foes/foe"
import { unfolded } from "@/src/sim/foes/leaflet"
import { nextIdIn } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { type Champion, HAIL, TRICK } from "./champion"
import { createPage } from "./page"

/** It copies itself so often, and not while there are this many pages about. */
const MOST_TIMES = 3
const MOST_PAGES = 3
const STRIKE_STEPS = 16
/**
 * How it copies itself, in steps of its wind-up: it starts, folds up small, throws itself
 * open as large as it gets, and in the last of these stands on its edge.
 */
export const COPIES = { folds: 6, opens: 18, thins: 46, tears: 58 }
export const LIMP_FOR = 66

/** How far it is seen over its body and to each side of it, as it opens and is torn. */
const spreadOf = ({ attack, mood }: Foe) => {
  if (attack === HAIL) return [20, 20]
  if (mood === "windup") return [80, 72]
  return mood === "strike" ? [0, 56] : [0, 12]
}

/** All of that can be struck, and harms nobody. */
const spread = (foe: Foe): readonly Part[] => {
  if (foe.attack !== HAIL && foe.attack !== TRICK) return unfolded(foe)
  const { x, y, width, height } = foe
  const [up, aside] = spreadOf(foe)
  const far = width / 2 + aside
  const box = { left: x - far, right: x + far, top: y - height - up, bottom: y }
  return [{ box, hurts: false }]
}

const copy = (foe: Foe, run: Run, way: Direction) => {
  const room = run.rooms[run.at]
  room.foes.push(createPage(foe, nextIdIn(room), way))
  room.lostFoes += 1
}

/** It copies itself. The copies are worth nothing: keep to the one with the crown. */
export const leaflet: Champion = {
  name: "Page One",
  greeting: "Everybody quotes me.",
  size: 2.2,
  crown: 28,
  health: 14,
  chances: 3,
  gold: 40,
  traits: { parts: spread },
  wants({ reign }, run) {
    const pages = run.rooms[run.at].foes.filter(
      ({ kind }) => kind === "leaflet",
    )
    const isAble =
      pages.length < MOST_PAGES && (reign?.attacks ?? 0) < MOST_TIMES * 2
    return isAble ? null : false
  },
  trick: {
    windupSteps: COPIES.tears,
    restSteps: LIMP_FOR,
    strike(foe, run) {
      foe.vx = 0
      if (foe.moodSteps === 1)
        for (const way of [1, -1] as const) copy(foe, run, way)
      return foe.moodSteps < STRIKE_STEPS ? "on" : "done"
    },
  },
}
