import { Container } from "pixi.js"
import { WALL } from "@/src/sim/furniture/knockingWall"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, limb } from "../glass/shapes"
import { opalLight } from "../secrets/opal"
import type { FurnitureLook } from "./figure"
import { createOsbertsDoor, osbertsGlasses } from "./osbertsDoor"

const crack = (...points: number[]): Glass[number] => ({
  points: limb(points, [1.2, 2.6, 0.8]),
  colors: ["#1c1836"],
  light: 0.3,
  outer: 0,
  painted: { deep: "#100c24", high: "#6c6890" },
})
/**
 * Nothing but some cracks around a few stones, as any old wall has them. Whoever
 * looks for opal here looks in vain: he is good at this.
 */
const stones: Glass = [
  crack(-50, -40, -58, -74, -46, -112, -52, -146),
  crack(-46, -112, -14, -106, 20, -118, 50, -108),
  crack(50, -108, 44, -72, 54, -38),
  crack(-14, -106, -20, -70, -8, -44),
  crack(20, -118, 14, -150, 26, -170),
]
const dust: Glass = [
  {
    points: arch(0, 0, 9, 11),
    colors: ["#c8c4e0"],
    light: 0.9,
    outer: 0,
    painted: { strokes: [line([0, -5, 1, -5], 2)] },
  },
]
const CRUMBS = 6
const FALL_STEPS = 46

export const knockingWall: FurnitureLook = {
  glasses: [stones, dust, ...osbertsGlasses],
  create(piece) {
    const wall = createPart(stones).view
    const crumbs = Array.from({ length: CRUMBS }, () => createPart(dust).view)
    const door = createOsbertsDoor()
    const view = new Container({ children: [wall, ...crumbs, door.view] })
    view.position.set(piece.x, piece.y)
    let since = FALL_STEPS
    return {
      view,
      trembling: [],
      step: () => void (since += 1),
      told({ what }) {
        if (what === "knocks" || what === "struck") since = 0
      },
      draw({ step }, alpha) {
        const isDoor = piece.state === "door"
        door.view.visible = isDoor
        wall.visible = !isDoor
        const age = since + alpha
        const jolt = Math.max(0, 1 - age / 9)
        wall.position.x = Math.sin(age * 2.4) * 3.4 * jolt
        crumbs.forEach((one, i) => {
          const part = age / FALL_STEPS - i * 0.05
          one.visible = !isDoor && part > 0 && part < 1
          one.position.set(
            Math.sin(i * 2.6) * 52,
            -WALL.height * (0.4 + (i % 3) * 0.17) + part * part * 120,
          )
          one.alpha = 1 - part
        })
        door.draw(piece.turn, step + alpha)
      },
      lights: () =>
        piece.state === "door"
          ? [opalLight(piece.x, piece.y - 90, 0.4 + piece.turn, piece.steps)]
          : [],
    }
  },
}
