import { countPanes } from "@/src/sim/secrets/window"
import { createRose, ROSE, roseGlasses } from "../secrets/rose"
import { opalLight } from "../secrets/opal"
import type { FurnitureLook } from "./figure"

/** How far over the floor its lowest pane is. */
const SILL = 112

/** The window by which the family left, in the only room that stayed where it was. */
export const greatWindow: FurnitureLook = {
  glasses: roseGlasses,
  create(piece) {
    const { view, show } = createRose()
    view.position.set(piece.x, piece.y - SILL - ROSE)
    let much = 0
    return {
      view,
      draw(run, alpha) {
        much = countPanes(run.panes) / 24
        show(run.panes, run.step + alpha)
      },
      lights: () => [
        opalLight(piece.x, piece.y - ROSE, 0.3 + much * 0.8, piece.steps, 900),
      ],
    }
  },
}
