import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import type { Hands } from "../pages/page"
import { createAgainView } from "./again"
import { createHintsView } from "./hints"

/** What is seen of the ideas that are only tried out: see `src/sim/wild/`. */
export const createWildView = (hands: Hands) => {
  const again = createAgainView()
  const hints = createHintsView(hands)
  return {
    /** Before the foes, and behind the hero. */
    behind: new Container({ children: [again.view] }),
    before: hints.view,
    step(run: Run) {
      again.step(run)
      hints.step(run)
    },
    draw(run: Run, alpha: number, seen: Corner) {
      again.draw(run, alpha)
      hints.place(seen)
    },
  }
}
