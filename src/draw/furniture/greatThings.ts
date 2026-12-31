import { Container } from "pixi.js"
import { BUTTON, CAKE, COIN, DOOR } from "@/src/sim/furniture/greatThings"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { opalLight, opalTint } from "../secrets/opal"
import { createSpring } from "../spring"
import type { FurnitureLook } from "./figure"
import {
  crumbs,
  doorFrame,
  doorLeaf,
  doorStep,
  doorway,
  mark,
  toyGlass,
} from "./toys"

/** Something of opal at its foot tells that it isn't from here. */
const createThing = (
  toy: "button" | "coin" | "cake",
  high: number,
  left?: typeof crumbs,
): FurnitureLook => ({
  glasses: [...toyGlass[toy], ...(left ? [left] : [])],
  create(piece) {
    const [glass] = toyGlass[toy]
    const whole = createPart(glass).view
    const shine = createHalo(glass, 40)
    shine.blendMode = "add"
    const rest = left ? createPart(left).view : null
    const view = new Container({
      children: [shine, whole, ...(rest ? [rest] : [])],
    })
    view.position.set(piece.x, piece.y)
    const lean = createSpring(0, { stiffness: 0.08, damping: 0.86 })
    return {
      view,
      step: () => lean.step(0),
      told({ what }, run) {
        const way = run.hero.x < piece.x ? 1 : -1
        lean.kick(way * (what === "rings" ? 0.012 : 0.03))
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isGone = piece.state === "gone"
        whole.visible = !isGone
        if (rest) rest.visible = isGone
        whole.rotation = lean.now()
        // Each blow has taken some of it.
        const worn = isGone ? 0 : 1 - piece.hits * 0.09
        whole.scale.set(1, worn)
        shine.tint = opalTint(time)
        shine.alpha = isGone ? 0 : 0.3 + 0.08 * Math.sin(time / 41)
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - high / 2,
          piece.state === "gone" ? 0 : 0.5,
          piece.steps,
          360,
        ),
      ],
    }
  },
})

export const greatButton = createThing("button", BUTTON.height)
export const greatCoin = createThing("coin", COIN.height, mark)
export const greatCake = createThing("cake", CAKE.height, crumbs)

export const greatDoor: FurnitureLook = {
  glasses: [doorFrame, doorLeaf, doorStep, doorway],
  create(piece) {
    const leaf = createPart(doorLeaf).view
    const hinge = DOOR.width / 2 - 13
    leaf.pivot.x = -hinge
    leaf.position.set(-hinge, -8)
    const within = createPart(doorway).view
    within.y = -8
    const shine = createHalo(doorFrame, 50)
    shine.blendMode = "add"
    const view = new Container({
      children: [
        shine,
        createPart(doorFrame).view,
        within,
        leaf,
        createPart(doorStep).view,
      ],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw({ step }, alpha) {
        const time = step + alpha
        const open = piece.turn
        leaf.scale.x = 1 - open * 0.8
        leaf.skew.y = -open * 0.16
        shine.tint = opalTint(time)
        shine.alpha = 0.34 + open * 0.5 + 0.08 * Math.sin(time / 33)
      },
      lights: () => [
        opalLight(piece.x, piece.y - 100, 0.6 + piece.turn, piece.steps, 460),
      ],
    }
  },
}
