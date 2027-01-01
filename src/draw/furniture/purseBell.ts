import { Container, Graphics } from "pixi.js"
import { PURSE_BELL } from "@/src/sim/furniture/purseBell"
import { mix } from "../between"
import { along, line, ring, spot, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { INK } from "../look"
import type { FurnitureLook } from "./figure"

const GILT = { deep: "#7a3a3c", high: "#fff0a0", round: 7 }
const PLUM = { deep: "#140836", high: "#a873e6" }

/** A crook of gilt iron that it hangs from, in the floor behind it. */
const crook: Glass = [
  {
    points: limb(
      [54, 0, 56, -70, 54, -134, 34, -166, 4, -166, 0, -150],
      [9, 8, 8, 8, 7, 5],
    ),
    colors: ["#5a2c94"],
    light: 1.3,
    outer: 5,
    painted: { ...PLUM, round: 6 },
  },
  {
    points: [34, 0, 38, -12, 54, -17, 70, -12, 74, 0],
    colors: ["#e2a22e"],
    light: 1.3,
    outer: 5,
    painted: GILT,
  },
]

/** From where it hangs: a purse that is shut with a cord, with a brim like a bell. */
const TOP = -148
const body: Glass = [
  // Its gathered neck stands up around the cord.
  {
    points: [-22, 20, -25, 2, -12, 9, -5, -2, 4, 8, 14, -1, 24, 6, 20, 20],
    colors: ["#6a34a8"],
    light: 1.35,
    outer: 4.5,
    painted: { ...PLUM, round: 8 },
  },
  {
    points: [
      -15, 24, 15, 24, 32, 44, 40, 70, 44, 92, 0, 98, -44, 92, -40, 70, -32, 44,
    ],
    colors: ["#4d2182", "#5f2a9c", "#4d2182"],
    light: 1.35,
    outer: 6,
    inner: 3,
    cut: (x) => (x < -13 ? 0 : x < 15 ? 1 : 2),
    painted: {
      ...PLUM,
      round: 20,
      hatch: 0.12,
      strokes: [wash([24, 42, 30, 62, 32, 84], 7, 0.5, "light")],
    },
  },
  {
    points: [-50, 88, 0, 94, 50, 88, 52, 100, 0, 106, -52, 100],
    colors: ["#e2a22e"],
    light: 1.35,
    outer: 5,
    painted: {
      ...GILT,
      strokes: [-34, -17, 0, 17, 34].map((x) =>
        spot(ring(x, 97, 3, 3).slice(0, 24), "#7a3a24", { strength: 0.8 }),
      ),
    },
  },
  {
    points: [-19, 18, 0, 22, 19, 18, 20, 27, 0, 31, -20, 27],
    colors: ["#e2a22e"],
    light: 1.35,
    outer: 3.4,
    painted: {
      ...GILT,
      strokes: along([-17, 23, 0, 27, 17, 23], 7, (x, y) =>
        line([x - 2, y - 4, x + 2, y + 4], 1.8, { strength: 0.6 }),
      ),
    },
  },
  // It has the face of the one that it calls.
  ...lampEye(
    { x: -13, y: 62, size: 9, color: "#ffc02e", high: "#fff8b8", inward: 1 },
    "sly",
  ),
  ...lampEye(
    { x: 13, y: 62, size: 9, color: "#ffc02e", high: "#fff8b8", inward: -1 },
    "sly",
  ),
  ...[-5, 6].map((x) => ({
    points: [x - 4, 76, x + 4, 76, x, 86],
    colors: [x < 0 ? "#fffbe6" : "#ffc62e"],
    isSharp: true,
    light: 1.6,
    outer: 2.4,
  })),
]
/** Its clapper is a coin. */
const clapper: Glass = [
  {
    points: ring(0, 0, 12, 12).slice(0, 24),
    colors: ["#ffc42e"],
    light: 1.55,
    outer: 4,
    painted: {
      ...GILT,
      strokes: [line(ring(0, 0, 6.5, 6.5), 2, { width: [2] })],
    },
  },
]
const RINGS = 60

/** The bell of the hunter. It hangs there only as long as it holds something. */
export const purseBell: FurnitureLook = {
  glasses: [crook, body, clapper],
  create(piece) {
    const glow = new Graphics()
    const tongue = createPart(clapper).view
    const bell = new Container({
      children: [glow, tongue, createPart(body).view],
    })
    bell.position.set(0, TOP)
    const cord = new Graphics()
      .moveTo(0, -3)
      .lineTo(0, 20)
      .stroke({ color: INK, width: 8, cap: "round" })
      .moveTo(0, -3)
      .lineTo(0, 20)
      .stroke({ color: "#e2a22e", width: 3.4, cap: "round" })
    bell.addChildAt(cord, 0)
    for (const [reach, part] of [
      [84, 0.1],
      [62, 0.16],
    ]) {
      glow.circle(0, 60, reach).fill({ color: "#ffc04a", alpha: part })
    }
    const view = new Container({ children: [createPart(crook).view, bell] })
    let rung = 0
    return {
      view,
      step() {
        rung = Math.max(0, rung - 1)
      },
      told({ what }) {
        rung = what === "rings" ? RINGS : 12
      },
      draw(_, alpha) {
        const time = piece.steps + alpha
        view.position.set(piece.x, mix(piece.wasY, piece.y, alpha))
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        const left = Math.max(0, rung - alpha)
        bell.rotation =
          turn +
          Math.sin(left * 0.7) * 0.005 * left +
          Math.sin(time * 0.03) * 0.02
        tongue.position.set(-Math.sin(bell.rotation * 3) * 18, 108)
        glow.alpha = 0.75 + Math.sin(time * 0.06) * 0.25 + left / 30
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - PURSE_BELL.high,
          reach: 210,
          color: [1, 0.72, 0.3],
          strength: rung > 0 ? 1 : 0.5,
        },
      ],
    }
  },
}
