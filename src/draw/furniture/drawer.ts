import { Container } from "pixi.js"
import {
  DRAWER_HEIGHT,
  DRAWER_WIDTH,
  SLIDE_STEPS,
} from "@/src/sim/furniture/drawer"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box, oval } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const HALF = DRAWER_WIDTH / 2

/** The front of a drawer, hung from the middle of its upper edge. */
const front = (wood: readonly string[], panel: readonly string[]): Glass => [
  {
    points: box(-HALF + 3, 3, HALF * 2 - 6, DRAWER_HEIGHT - 6),
    colors: wood,
    isSharp: true,
    light: 0.62,
    outer: 6,
    cut: (x) => Math.floor((x + HALF) / 40),
  },
  {
    points: box(-HALF + 20, 18, HALF * 2 - 40, DRAWER_HEIGHT - 36),
    colors: panel,
    isSharp: true,
    light: 0.7,
    outer: 4,
    cut: (x, y) => Math.floor((x + HALF) / 50) + (y > 36 ? 8 : 0),
  },
  { points: oval(0, 37, 13), colors: ["#ffcf4a"], light: 1.05, outer: 4.4 },
]
const plain = front(["#8a4a3c", "#7c4038", "#96543f"], ["#a8643e", "#b06c46"])
const stuck = front(["#6e4a7e", "#623f74", "#7a5488"], ["#94649c", "#8a5a96"])
/** What comes to be seen over the front as it slides out: the box behind it. */
const inside: Glass = [
  {
    points: [-HALF + 16, -16, HALF - 16, -16, HALF, 4, -HALF, 4],
    colors: ["#4a2838", "#542e3c"],
    isSharp: true,
    light: 0.5,
    outer: 5,
    cut: (x) => Math.floor((x + HALF) / 60),
  },
  lip(-HALF - 4, HALF + 4),
]
/** How much larger it is when it has come out towards us. */
const NEARER = 0.07
const SHAKES = 14

const lookOf = (glass: Glass): FurnitureLook => ({
  glasses: [glass, inside],
  create(piece) {
    const box = createPart(inside).view
    const view = new Container({ children: [createPart(glass).view, box] })
    let shaking = 0
    return {
      view,
      step() {
        shaking = Math.max(0, shaking - 1)
      },
      told({ what }) {
        if (what === "sticks") shaking = SHAKES
      },
      draw(run, alpha) {
        const part = Math.min(
          1,
          (piece.steps + (run.freeze > 0 ? 0 : alpha)) / SLIDE_STEPS,
        )
        const eased = 1 - (1 - part) ** 3
        const isFirst = piece.state === ""
        const out = piece.state === "out" ? eased : isFirst ? 0 : 1 - eased
        view.position.set(
          piece.x + Math.sin(shaking * 1.9) * shaking * 0.45,
          piece.y,
        )
        view.scale.set(1 + out * NEARER, 1 + out * NEARER * 1.4)
        box.visible = out > 0.03
        box.scale.y = out
      },
    }
  },
})
export const drawer = lookOf(plain)
export const stuckDrawer = lookOf(stuck)
