import { Container } from "pixi.js"
import { BUBBLE } from "@/src/sim/furniture/bubble"
import { fan } from "../glass/cuts"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

/** All the colors of soap, around a middle that is nearly clear. */
const film = cutGlass((cut) => {
  cut(ellipse(0, 0, BUBBLE, BUBBLE, 32), {
    colors: ["#9fd8f0", "#c8b4f0", "#f4c0dc", "#f8e4b0", "#b4ecd0"],
    light: 0.86,
    cut: fan(6, 6, 9, [BUBBLE * 0.7]),
    lead: 4,
    inner: 2,
  })
  cut(limb([-29, -8, -22, -24, -8, -31], [2, 5, 2]), {
    colors: ["#ffffff"],
    light: 1.3,
    lead: 1,
  })
})

export const bubble: FurnitureLook = {
  glasses: [film],
  create(piece) {
    const view = new Container({ children: [createPart(film).view] })
    let time = piece.id * 31
    let size = 0
    return {
      view,
      step() {
        time += 1
        const { state, steps } = piece
        size = state === "" ? 0 : state === "swells" ? steps / 60 : 1
      },
      draw(_, alpha) {
        const wobble = Math.sin(time / 9) * 0.05
        view.visible = size > 0.04
        view.scale.set(size * (1 + wobble), size * (1 - wobble))
        view.position.set(
          piece.wasX + (piece.x - piece.wasX) * alpha,
          piece.wasY + (piece.y - piece.wasY) * alpha - BUBBLE * size,
        )
        view.rotation = Math.sin(time / 50) * 0.4
        view.alpha = 0.86
      },
    }
  },
}
