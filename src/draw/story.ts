import type { PointData, Text } from "pixi.js"
import { hasQuirk } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import type { Corner } from "./hud/clear"
import { rumor } from "./lucky/lines"
import { STAGE_WIDTH } from "./stage"
import { createMoments } from "./story/moments"
import { createTeller } from "./story/teller"
import { turns } from "./turns"
import { boxAt, isClear, openWays } from "./ways"
import { words } from "./words"

/** Everybody can read a line of so many letters in so many steps. */
const LEAST_STEPS = 100
const STEPS_PER_LETTER = 2.6
const FADE_STEPS = 24
/** A line waits for its turn for so long, and is never told if it doesn't come. */
const WAITS_STEPS = 900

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

/** Tells who has the hat of the last ringer, and the tale of a ringer who is a storyteller. */
export const createStory = (): Story => {
  const view = words("", PLACES[0].x, PLACES[0].y, {
    size: 36,
    color: "#fff8e4",
    hasEdge: true,
  })
  view.alpha = 0
  const momentOf = createMoments(createTeller())
  let line = ""
  /** For how long it is still to be read, and to wait for its turn. */
  let left = 0
  let waits = 0
  let isRumor = false
  let heard: Run | null = null
  /** What everybody is told as they set out, if there is anything. */
  const rumorOf = (run: Run) => {
    if (heard === run) return ""
    heard = run
    const { lucky, past } = run
    if (!lucky || past) return ""
    return rumor({ ...lucky, kind: lucky.foe.kind }, lucky.random)
  }
  return {
    view,
    step(run, seen) {
      const heardNow = rumorOf(run)
      const isTeller = hasQuirk(run.ringer, "storyteller")
      const next = heardNow || (isTeller && momentOf(run))
      if (next) {
        isRumor = !!heardNow
        line = next
        left = LEAST_STEPS + line.length * STEPS_PER_LETTER
        waits = WAITS_STEPS
      }
      const isWaiting = left > 0 && waits > 0
      const isTold =
        isWaiting && turns.ask("story", isRumor ? "find" : "joke", line)
      const ways = openWays(run)
      const isFine = (place: PointData) =>
        isClear(boxAt(place, view), ways, seen)
      if (isTold && view.text !== line) {
        view.text = line
        view.alpha = 0
        view.position.copyFrom(PLACES.find(isFine) ?? PLACES[0])
      }
      if (isTold) left -= 1
      else waits -= 1
      const most = isFine(view) ? 1 : BEHIND
      const wanted = isTold ? Math.min(most, left / FADE_STEPS) : 0
      view.alpha += (wanted - view.alpha) * 0.2
      view.visible = view.alpha > 0.01
    },
  }
}
