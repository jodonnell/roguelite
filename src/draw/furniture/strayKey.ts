import { Container } from "pixi.js"
import { secretOf } from "@/src/sim/secrets/secret"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { keyGlasses } from "../secrets/keys"
import { opalLight, opalTint, secretLook } from "../secrets/opal"

/** A key that hangs in the air by itself, and turns, as if it looked for its door. */
export const strayKey = secretLook({
  glasses: keyGlasses,
  create(piece, run) {
    const glass =
      keyGlasses[(secretOf(run, piece)?.answer ?? 0) % keyGlasses.length]
    const halo = createHalo(glass, 40)
    halo.blendMode = "add"
    const view = new Container({ children: [halo, createPart(glass).view] })
    return {
      view,
      draw({ step }, alpha) {
        const time = step + alpha
        view.visible = piece.state === ""
        view.position.set(piece.x, piece.y - 24 + Math.sin(time / 24) * 7)
        view.rotation = Math.sin(time / 31) * 0.22
        view.scale.set(1.15)
        view.scale.x *= Math.cos(time / 45) * 0.2 + 0.8
        halo.tint = opalTint(time)
        halo.alpha = 0.55 + 0.15 * Math.sin(time / 24)
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y,
          piece.state === "" ? 0.6 : 0,
          piece.steps,
          340,
        ),
      ],
    }
  },
})
