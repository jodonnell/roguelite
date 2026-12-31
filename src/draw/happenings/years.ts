import { line, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung, stride } from "./look"

const GLASS = { deep: "#5a64c8", high: "#fffbe0" }
const PALE = ["#a8d4ff", "#d4ecff", "#8cbcf4", "#c0dcff"]

/** Pieces of a mirror, that sit like a cat. */
const body: Glass = [
  brushed([-28, 0, -32, -24, -18, -46, 6, -54, 24, -38, 28, 0], PALE, {
    isSharp: true,
    outer: 5,
    inner: 3.4,
    light: 1.16,
    cut: (x, y) => (y < -30 + x * 0.3 ? 0 : x < -8 ? 1 : y > -14 - x * 0.2 ? 2 : 3),
    painted: { ...GLASS, round: 10, strokes: [line([-20, -8, -10, -30], 3, { paint: "light" })] },
  }),
] // prettier-ignore
const head: Glass = [
  brushed([-26, 10, -30, -8, -25, -38, -10, -20, 8, -20, 24, -36, 28, -6, 20, 12, 2, 18], PALE, {
    isSharp: true,
    outer: 5,
    inner: 3.2,
    light: 1.2,
    cut: (x, y) => (y < -16 ? (x < 0 ? 0 : 1) : x > y * 0.7 + 6 ? 3 : 2),
    painted: { ...GLASS, round: 9 },
  }),
  // Where the stone hit it
  brushed(ellipse(2, -4, 2, 2), "#3c2c7c", { outer: 0, light: 0.6 }),
] // prettier-ignore
const tail: Glass = [
  brushed([0, 4, -16, -4, -14, -14, 2, -6], "#a8d4ff", {
    isSharp: true,
    outer: 3.8,
    painted: GLASS,
  }),
  brushed([-16, -10, -30, -24, -24, -32, -13, -18], "#d4ecff", {
    isSharp: true,
    outer: 3.6,
    painted: GLASS,
  }),
  brushed([-28, -32, -34, -50, -24, -40], "#fff4d0", {
    isSharp: true,
    outer: 3.4,
    light: 1.3,
  }),
]
const paw: Glass = [
  brushed([-8, 0, -6, -13, 7, -13, 10, 0], "#d4ecff", {
    isSharp: true,
    outer: 3.6,
    painted: GLASS,
  }),
]
export const sevenYears: ActorArt = {
  high: 132,
  create() {
    const paws = [-13, 13].map((x) => hung(paw, x, 0))
    const back = hung(tail, -22, -10)
    const gaze = createGaze(
      [
        [-11, 0, 7],
        [12, 0, 7],
      ],
      { dark: "#3c2c7c" },
    )
    const face = group(hung(head), gaze.view)
    face.position.set(6, -58)
    const whole = group(back, hung(body), face)
    return {
      view: group(whole, ...paws),
      draw({ does, now, since, mouth, pace }) {
        const { swing, lift } = stride(now, pace, 0.6)
        paws.forEach((one, i) => {
          one.y = -Math.max(0, i ? swing : -swing) * 12
        })
        const isGlad = does === "beams"
        const droop = does === "droops" ? Math.min(1, since / 18) : 0
        whole.y = -lift * 6 - (isGlad ? Math.abs(Math.sin(now * 0.2)) * 12 : 0)
        back.rotation = (isGlad ? 0.35 : 0.12) * Math.sin(now * (isGlad ? 0.3 : 0.05))
        face.rotation = 0.03 * breathe(now) + droop * 0.24 + (isGlad ? 0.06 : 0)
        face.y = -58 + droop * 7 - mouth * 3
        gaze.draw(droop ? "tired" : isGlad ? "wide" : "calm", now)
      },
    }
  },
} // prettier-ignore

/** Its bottom is at 0, 0, as that is what it hits with. */
export const potGlass: Glass = [
  brushed(limb([0, -52, -2, -66], [2.6, 2]), "#5cb878", { outer: 2.6 }),
  brushed([-2, -56, -18, -66, -12, -52], "#5cb878", { outer: 2.8 }),
  ...[0, 1.26, 2.51, 3.77, 5.03].map((turn) =>
    brushed(ellipse(-2 + Math.cos(turn) * 9, -74 + Math.sin(turn) * 9, 6.4, 6.4), "#fff4e0", {
      outer: 2.6,
      light: 1.3,
    }),
  ),
  brushed(ellipse(-2, -74, 5, 5), "#ffc84a", { outer: 2.2, light: 1.4 }),
  brushed([-17, 0, -22, -36, 22, -36, 17, 0], "#e88a50", {
    outer: 4.8,
    light: 1.12,
    painted: {
      deep: "#8c3868",
      high: "#ffe8a8",
      round: 11,
      strokes: [spot([-4, -30, 2, -18, -3, -8, 0, -18, -6, -30], "#5c2850")],
    },
  }),
  brushed([-26, -34, -26, -48, 26, -48, 26, -34], "#f4a060", {
    isSharp: true,
    outer: 4.6,
    light: 1.15,
    painted: { deep: "#8c3868", high: "#ffe8a8", round: 6 },
  }),
] // prettier-ignore
