import { Container } from "pixi.js"
import type { Legacy } from "@/src/sim/legacy"
import { homeNear, wayHomeIn } from "@/src/sim/homeward"
import type { Run } from "@/src/sim/state"
import { createHints } from "./pages/keys"
import type { Hands } from "./pages/page"
import { PALE, say } from "./pages/text"
import { turns } from "./turns"

/*
 * What is said at a way home: the key, and what comes along. Until somebody of the
 * family has taken one, it says too what else would become of all that.
 */

/** From the foot of the basket up to the words, which are over its knot. */
const OVER = 318
const HIGHEST = 74
const TEACHES = "What comes home is kept. Who falls loses it all."
const STAYS = "Stay in it until the fourth ring. A hit would end it."

/** What the hero would take home, in few words. */
const offerOf = ({ gold }: Run) =>
  gold > 0 ? `Go home with ${gold} gold` : "Go home"

export const createHomewardWords = (hands: Hands) => {
  const hint = createHints(0, 0, 27)
  const more = say("", 0, 44, { size: 24, color: PALE })
  const view = new Container({ children: [hint.view, more], alpha: 0 })
  /** Whether nobody of the family has ever come home so. */
  let isNew = true
  return {
    view,
    know({ family }: Pick<Legacy, "family">) {
      isNew = !family.some(({ cameHome }) => cameHome)
    },
    step(run: Run) {
      const near = homeNear(run)
      const { ride } = run.homeward
      const isFree = !run.folk.talk && !run.finds.offer && !run.ending
      const offers = near && isFree && run.hero.move === "free"
      const says = offers ? offerOf(run) : ""
      const adds = ride ? STAYS : TEACHES
      const isWanted = offers || (ride && isNew)
      const isShown =
        isWanted &&
        turns.ask("homeward", "hint", isNew ? `${says} ${adds}` : says)
      if (isShown) {
        const basket = wayHomeIn(run)
        hint.view.visible = !!offers
        if (offers) hint.draw([["take", says]], hands.device())
        more.visible = isNew
        more.text = adds
        if (basket) {
          view.position.set(basket.x, Math.max(HIGHEST, basket.y - OVER))
        }
      }
      const { alpha } = view
      view.alpha = Math.max(0, Math.min(1, alpha + (isShown ? 0.12 : -0.2)))
      view.visible = view.alpha > 0
    },
  }
}
