import { Container } from "pixi.js"
import { FLIES_STEPS, toyOf } from "@/src/sim/furniture/toy"
import { smooth } from "../between"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { opalTint } from "../secrets/opal"
import type { FurnitureLook } from "./figure"
import { toyGlass } from "./toys"

/** Each is made to be about as large as the others, for a tray. */
const SIZES = { button: 0.33, coin: 0.38, cake: 0.36, door: 0.4 }
/** The house is over there. */
const HOUSE = { x: -520, y: -260 }

export const toy: FurnitureLook = {
  glasses: Object.values(toyGlass).flat(),
  create(piece, run) {
    const name = toyOf(piece, run)
    const thing = new Container({
      children: toyGlass[name].map((glass) => createPart(glass).view),
    })
    const shine = createHalo(toyGlass[name][0], 40)
    shine.blendMode = "add"
    const place = createHalo(toyGlass[name][0], 10)
    place.scale.set(SIZES[name])
    const body = new Container({ children: [shine, thing] })
    const view = new Container({ children: [place, body] })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw({ step }, alpha) {
        const time = step + alpha
        const isIn = piece.state === "in"
        const age = piece.steps + alpha
        const part = isIn ? smooth(age / FLIES_STEPS) : 0
        // One that has come out again drops back into its place.
        const drops = !isIn && age < 16 ? (1 - age / 16) ** 2 : 0
        body.position.set(
          HOUSE.x * part,
          HOUSE.y * part - Math.sin(part * Math.PI) * 190 - drops * 90,
        )
        body.rotation = -part * 6
        body.scale.set(SIZES[name] * (1 - part * 0.55))
        body.visible = part < 1
        // Where it was, its shape is left.
        place.tint = 0x8f86c4
        place.alpha = isIn ? 0.22 : 0
        shine.tint = opalTint(time + piece.id * 40)
        shine.alpha = 0.3 + 0.1 * Math.sin(time / 36 + piece.id)
      },
    }
  },
}
