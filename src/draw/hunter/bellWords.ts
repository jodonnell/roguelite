import { atHand } from "@/src/sim/atHand"
import type { Run } from "@/src/sim/state"
import { createKeyWords } from "../keyWords"
import type { Hands } from "../pages/page"
import { turns } from "../turns"

/** What the bell of the hunter does is said at it, before anybody rings it. */
const RINGS = "Ring for the Vespergilt"
const WARNS = "It comes at once, and stays until one of you falls."
/** From the foot of its crook up to the words. */
const OVER = 262

export const createBellWords = (hands: Hands) => {
  const words = createKeyWords(hands)
  return {
    view: words.view,
    step(run: Run) {
      const { bell } = atHand(run)
      const isFree =
        !run.folk.talk && !run.finds.offer && run.hero.move === "free"
      const isShown =
        !!bell && isFree && turns.ask("bell", "hint", `${RINGS} ${WARNS}`)
      const said = isShown
        ? { key: RINGS, more: WARNS, by: bell, over: OVER }
        : null
      words.step(run, said)
    },
  }
}
