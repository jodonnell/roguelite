import type { PointData, Text } from "pixi.js"
import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { hasQuirk } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import type { Corner } from "./hud/clear"
import { STAGE_WIDTH } from "./stage"
import { createTeller } from "./story/teller"
import { boxAt, isClear, openWays } from "./ways"
import { words } from "./words"

/** Everybody can read a line of so many letters in so many steps. */
const LEAST_STEPS = 80
const STEPS_PER_LETTER = 2.4
/** A line that has stood this long may give way to the next. */
const FINISHED = 0.7
const FADE_STEPS = 24

/** Where a line is told: the first of these that no way out is behind. */
const PLACES = [
  { x: STAGE_WIDTH / 2, y: 1034 },
  { x: STAGE_WIDTH * 0.32, y: 1034 },
  { x: STAGE_WIDTH * 0.68, y: 1034 },
  { x: STAGE_WIDTH / 2, y: 140 },
]
/** What is left of a line once a way out has come behind it. */
const BEHIND = 0.25

type Story = Readonly<{
  view: Text
  /** `seen` is the corner of the part of the room that is seen. */
  step: (run: Run, seen: Corner) => void
}>

const isBoss = (kind: FoeKind) => !!kind.isBoss

/** Tells the tale of an heir who is a storyteller. */
export const createStory = (): Story => {
  const view = words("", PLACES[0].x, PLACES[0].y, {
    size: 36,
    color: "#fff8e4",
    hasEdge: true,
  })
  view.visible = false
  const tell = createTeller()
  let left = 0
  let steps = 1
  return {
    view,
    step(run, seen) {
      const { heir, rooms, at } = run
      if (!hasQuirk(heir, "storyteller")) {
        view.visible = false
        return
      }
      left = Math.max(0, left - 1)
      // It finishes a sentence before the next, unless it can't wait.
      const isFree = left < steps * (1 - FINISHED)
      const told = tell(run)
      const ways = openWays(run)
      const isFine = (place: PointData) =>
        isClear(boxAt(place, view), ways, seen)
      if (told && (isFree || told.isUrgent)) {
        view.text = told.text
        steps = LEAST_STEPS + told.text.length * STEPS_PER_LETTER
        left = steps
        view.position.copyFrom(PLACES.find(isFine) ?? PLACES[0])
      }
      const isBossHere = rooms[at].foes.some(({ kind }) => isBoss(foes[kind]))
      view.visible = left > 0 && !isBossHere
      if (!view.visible) return
      const most = isFine(view) ? 1 : BEHIND
      view.alpha += (most - view.alpha) * 0.2
      view.alpha = Math.min(view.alpha, left / FADE_STEPS)
    },
  }
}
