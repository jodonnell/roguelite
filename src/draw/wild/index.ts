import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import type { Hands } from "../pages/page"
import { createAgainView } from "./again"
import { createHintsView } from "./hints"
import { createRibbonView } from "./ribbon"

/** What is seen of the ideas that are only tried out: see `src/sim/wild/`. */
export const createWildView = (hands: Hands) => {
  const ribbon = createRibbonView()
  const again = createAgainView()
  const hints = createHintsView(hands)
  return {
    /** Before the foes, and behind the hero. */
    behind: new Container({ children: [again.view, ribbon.view] }),
    before: hints.view,
    step(run: Run) {
      again.step(run)
      ribbon.step(run)
      hints.step(run)
    },
    draw(run: Run, alpha: number, seen: Corner) {
      again.draw(run, alpha)
      ribbon.draw(run, alpha)
      hints.place(seen)
    },
  }
}
