import type { Text } from "pixi.js"
import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { hasQuirk } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import { STAGE_WIDTH } from "./stage"
import { createTeller } from "./story/teller"
import { words } from "./words"

/** Everybody can read a line of so many letters in so many steps. */
const LEAST_STEPS = 80
const STEPS_PER_LETTER = 2.4
/** A line that has stood this long may give way to the next. */
const FINISHED = 0.7
const FADE_STEPS = 24

type Story = Readonly<{ view: Text; step: (run: Run) => void }>

const isBoss = (kind: FoeKind) => !!kind.isBoss

/** Tells the tale of an heir who is a storyteller. */
export const createStory = (): Story => {
  const view = words("", STAGE_WIDTH / 2, 1034, {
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
    step(run) {
      const { heir, rooms, at } = run
      if (!hasQuirk(heir, "storyteller")) {
        view.visible = false
        return
      }
      left = Math.max(0, left - 1)
      // It finishes a sentence before the next, unless it can't wait.
      const isFree = left < steps * (1 - FINISHED)
      const told = tell(run)
      if (told && (isFree || told.isUrgent)) {
        view.text = told.text
        steps = LEAST_STEPS + told.text.length * STEPS_PER_LETTER
        left = steps
      }
      const isBossHere = rooms[at].foes.some(({ kind }) => isBoss(foes[kind]))
      view.visible = left > 0 && !isBossHere
      view.alpha = Math.min(1, left / FADE_STEPS)
    },
  }
}
