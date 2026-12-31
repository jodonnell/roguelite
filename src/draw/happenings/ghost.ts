import { along, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung, stride } from "./look"

const LINEN = { deep: "#7a84d8", high: "#fffbe4" }

/** Corners like ears, and a hem that hasn't been ironed. */
const sack: Glass = [
  brushed(
    [-40, 0, -45, -44, -46, -84, -50, -104, -34, -100, 0, -104, 34, -100, 50, -104,
     46, -84, 45, -44, 40, 0, 28, -8, 16, 2, 2, -6, -12, 2, -26, -7],
    "#e4ecff",
    {
      light: 1.2,
      outer: 5.4,
      painted: {
        ...LINEN,
        round: 26,
        strokes: [
          line([-34, -86, -26, -50, -30, -14], 3, { strength: 0.4 }),
          line([33, -84, 28, -48, 31, -18], 2.6, { strength: 0.35 }),
          line([-8, -30, -12, -18, -11, -6], 2.4, { strength: 0.35 }),
          wash([-36, -30, -30, -8], 14, 0.35),
          ...along([-34, -15, 0, -13, 34, -16], 9, (x, y) =>
            line([x - 3, y, x + 3, y], 2.2, { strength: 0.65 }),
          ),
        ],
      },
    },
  ),
  // A patch, where it was afraid of a nail.
  brushed([17, -44, 34, -46, 35, -29, 19, -28], "#ffc070", {
    isSharp: true,
    outer: 3,
    painted: {
      deep: "#c06a70",
      strokes: [line([20, -41, 32, -42], 2), line([21, -31, 33, -32], 2)],
    },
  }),
] // prettier-ignore
const boot: Glass = [
  brushed([-8, -10, 7, -10, 8, 0, 18, 5, 18, 13, -9, 13], "#d89050", {
    outer: 3.6,
    painted: { deep: "#6a3060", high: "#ffe0a0" },
  }),
]
const hand: Glass = [
  brushed(ellipse(0, -14, 11, 19), "#e4ecff", {
    light: 1.2,
    outer: 4,
    painted: LINEN,
  }),
]
const mouthGlass: Glass = [
  brushed(ellipse(0, 0, 9, 12), "#2c1644", { light: 0.5, outer: 2.6 }),
]

/** Somebody small in a pillowcase, who takes this seriously. */
export const pillowcase: ActorArt = {
  high: 152,
  create() {
    const boots = [-15, 15].map((x) => hung(boot, x, -13))
    const gaze = createGaze([
      [-14, -70, 9.5],
      [16, -70, 9.5],
    ])
    const mouth = hung(mouthGlass, 1, -44)
    const hands = [-1, 1].map((side) => hung(hand, side * 40, -52))
    const face = group(gaze.view, mouth)
    const body = group(...hands, hung(sack), face)
    return {
      view: group(...boots, body),
      draw({ does, now, since, mouth: open, pace }) {
        const { swing, lift } = stride(now, pace, 0.6)
        boots.forEach((one, i) => {
          one.rotation = swing * (i ? 0.5 : -0.5)
        })
        const isBig = does === "boo"
        const crouch =
          does === "crouches" ? Math.min(1, since / 34) : isBig ? 0 : 0
        const leap = isBig ? Math.max(0, 1 - since / 60) : 0
        const spring = isBig ? Math.sin(Math.min(1, since / 7) * 1.57) : 0
        const droop = does === "droops" ? Math.min(1, since / 20) : 0
        // It trembles as it gathers all the terror that it has.
        const shiver = crouch * Math.sin(now * 1.3) * 0.02
        body.scale.set(
          1 + crouch * 0.16 + spring * 0.1 - lift * 0.02,
          1 - crouch * 0.3 + spring * 0.16 + leap * 0.06 - droop * 0.08,
        )
        body.rotation = shiver + swing * 0.07 + (does === "flees" ? 0.16 : 0)
        body.y = -8 - lift * 7 - (does === "beams" ? Math.abs(Math.sin(now * 0.2)) * 16 : 0)
        const up = Math.max(spring, does === "beams" ? 1 : 0, does === "flees" ? 0.8 : 0)
        hands.forEach((one, i) => {
          const side = i ? 1 : -1
          one.rotation = side * (0.5 + up * 0.75 - droop * 0.9 + 0.08 * breathe(now))
          one.y = -52 - up * 14
        })
        face.y = crouch * 12 + droop * 6
        mouth.scale.set(0.9 + spring * 0.4, isBig ? 1.3 : 0.18 + open * 0.8)
        gaze.draw(
          isBig || does === "flees" ? "wide" : droop ? "tired" : crouch ? "sly" : "calm",
          now,
        )
      },
    }
  },
} // prettier-ignore
