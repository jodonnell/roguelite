import { WISH_FALLS } from "@/src/sim/furniture/wishStar"
import { easeIn } from "../pose"
import { opalLight } from "../secrets/opal"
import { createComet, star } from "./fallingStar"
import type { FurnitureLook } from "./figure"

const FROM = { x: -330, y: -620 }

/** The star that was caught, on its way down to a foe. It is bright, fight or not. */
export const wishStar: FurnitureLook = {
  glasses: [star],
  create(piece) {
    const comet = createComet()
    let at = { x: piece.x, y: piece.y }
    return {
      view: comet.view,
      trembling: [],
      draw({ step }, alpha) {
        const isOn = piece.state === "falls"
        comet.view.visible = isOn
        if (!isOn) return
        const left = 1 - easeIn(Math.min(1, (piece.steps + alpha) / WISH_FALLS))
        at = { x: piece.x + FROM.x * left, y: piece.y + FROM.y * left }
        comet.place(at.x, at.y, { x: -FROM.x, y: -FROM.y }, step + alpha, 1)
      },
      lights: () =>
        piece.state === "falls"
          ? [opalLight(at.x, at.y, 0.7, piece.steps * 3, 360)]
          : [],
    }
  },
}
