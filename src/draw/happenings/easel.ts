import { along, line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung } from "./look"

const WOOD = { deep: "#5a2c60", high: "#ffe0a0" }

const frame: Glass = [
  brushed(limb([4, -96, -18, -40, -26, 0], [5, 5, 4]), "#a86c48", {
    outer: 3.8,
    painted: WOOD,
  }),
  brushed(limb([-8, -196, -34, -80, -52, 0], [5, 6, 5]), "#dc9c54", {
    outer: 4.2,
    painted: WOOD,
  }),
  brushed(limb([8, -196, 34, -80, 52, 0], [5, 6, 5]), "#dc9c54", {
    outer: 4.2,
    painted: WOOD,
  }),
  brushed(limb([-54, -50, 54, -50], [6, 6]), "#e8b060", {
    outer: 4.2,
    painted: WOOD,
  }),
]
/** Its beret, and its face between the two posts. */
const head: Glass = [
  brushed([-32, 8, -28, -16, 0, -22, 28, -16, 32, 8, 0, 14], "#dc9c54", {
    outer: 4.6,
    painted: { ...WOOD, round: 10 },
  }),
  brushed(ellipse(0, -3, 24, 9.5), "#2c1644", {
    outer: 2.4,
    light: 0.5,
    painted: {},
  }),
  brushed([-30, -14, -38, -26, -14, -40, 20, -38, 36, -24, 26, -14, 0, -18], "#4c9ce0", {
    outer: 4.6,
    painted: { deep: "#30308c", high: "#d8f8ff", round: 12 },
  }),
  brushed(ellipse(6, -41, 4, 5), "#ffd45a", { outer: 2.4 }),
] // prettier-ignore
const canvas: Glass = [
  brushed(box(-58, -150, 116, 98), "#fff0d0", {
    isSharp: true,
    outer: 5.4,
    light: 1.12,
    painted: {
      deep: "#a888c8",
      high: "#fffbe8",
      round: 7,
      relief: 0.5,
      strokes: [wash([-50, -60, 50, -60], 12, 0.25)],
    },
  }),
]
const brush: Glass = [
  brushed(limb([0, 0, 18, 8, 32, 0], [6, 6, 5]), "#dc9c54", {
    outer: 3.6,
    painted: WOOD,
  }),
  brushed(limb([30, 6, 48, -28], [3, 2.6]), "#e8b060", { outer: 2.8 }),
  brushed([44, -26, 45, -44, 56, -52, 57, -32, 52, -24], "#8ff0d0", {
    outer: 3,
    light: 1.25,
  }),
]

const BLUE = "#4058c8"
const person = (parts: readonly (readonly number[])[]): Glass =>
  parts.map((points) =>
    brushed(points, BLUE, {
      outer: 3,
      light: 1.05,
      painted: { deep: "#28206c", high: "#8ad0ff" },
    }),
  )
/** In the middle of the canvas: somebody who jumps, strikes, or stands. */
const jumps: Glass = [
  ...person([
    limb([0, 4, -13, 12, -18, 4], [5, 4.6, 4]),
    limb([5, 4, 17, 10, 14, 20], [5, 4.6, 4]),
    limb([-8, -10, -19, -22], [4.4, 3.6]),
    limb([8, -10, 20, -22], [4.4, 3.6]),
    [-12, 6, -9, -14, 9, -14, 12, 6],
    ellipse(0, -23, 9.5, 9.5),
  ]),
  brushed(limb([-20, 38, 0, 35, 20, 38], [1.6, 2.4, 1.6]), "#b088d0", { outer: 0 }),
  brushed([-34, 24, -34, 6, -40, 6, -31, -6, -22, 6, -28, 6, -28, 24], "#ffb03a", {
    isSharp: true,
    outer: 2.8,
    light: 1.3,
  }),
] // prettier-ignore
const strikes: Glass = [
  ...person([
    limb([-7, 14, -16, 25, -17, 37], [5.4, 4.6, 4.4]),
    limb([5, 14, 14, 24, 16, 37], [5.4, 4.6, 4.4]),
    [-15, 18, -13, -6, 6, -8, 9, 17],
    ellipse(-3, -16, 9.5, 9.5),
    limb([3, 0, 17, 0], [4.4, 3.6]),
  ]),
  brushed([14, 4, 14, -4, 42, -8, 48, -3, 42, 1], "#ffb03a", {
    isSharp: true,
    outer: 2.8,
    light: 1.3,
  }),
  brushed(limb([24, -28, 43, -24, 49, -14], [1, 3, 1]), "#b088d0", { outer: 0 }),
  brushed(limb([24, 22, 42, 18, 48, 8], [1, 3, 1]), "#b088d0", { outer: 0 }),
] // prettier-ignore
const stands: Glass = [
  ...person([
    limb([-6, 14, -7, 37], [5.4, 5]),
    limb([6, 14, 7, 37], [5.4, 5]),
    limb([-11, -4, -14, 14], [4, 3.6]),
    limb([11, -4, 14, 14], [4, 3.6]),
    [-12, 18, -11, -8, 11, -8, 12, 18],
    ellipse(0, -18, 10, 10),
  ]),
  // Not a hair of it moves.
  brushed(box(27, -26, 6, 20), "#ffb03a", { outer: 2.6, light: 1.3 }),
  brushed(box(38, -26, 6, 20), "#ffb03a", { outer: 2.6, light: 1.3 }),
]
/** What comes of it: one with a halo and a chin, and one with neither. */
const flattering: Glass = [
  brushed(ellipse(0, -2, 34, 38), "#ffd45a", {
    outer: 3.4,
    light: 1.2,
    painted: {
      deep: "#d08030",
      high: "#fffac0",
      strokes: along([-28, -26, 0, -37, 28, -26], 7, (x, y) =>
        line([x * 0.8, y * 0.8, x * 1.05, y * 1.05], 2.6, { strength: 0.5 }),
      ),
    },
  }),
  brushed([-30, 37, -22, 14, 0, 8, 22, 14, 30, 37], BLUE, { outer: 3.6 }),
  brushed([-17, -14, -12, 9, 0, 19, 12, 9, 17, -14, 0, -27], "#ffe0b8", {
    outer: 3.6,
    painted: {
      deep: "#c07890",
      strokes: [
        spot(ellipse(-6, -7, 3, 4, 8), "#28206c"),
        spot(ellipse(7, -7, 3, 4, 8), "#28206c"),
        line([-6, 5, 0, 8, 7, 4], 2.6),
      ],
    },
  }),
  brushed([-19, -10, -16, -28, 4, -32, 19, -22, 17, -10, 6, -20], "#c07840", {
    outer: 3,
  }),
]
const frightful: Glass = [
  brushed([-34, 37, -28, 12, 4, 16, 34, 6, 32, 37], "#5a4cb0", { outer: 3.6 }),
  brushed([-30, -20, -16, 14, 8, 22, 26, 4, 20, -24, -4, -32], "#b8e08a", {
    outer: 3.8,
    painted: {
      deep: "#3c7c7c",
      strokes: [
        spot(ellipse(-12, -10, 8, 9, 10), "#fff6dc"),
        spot(ellipse(-10, -9, 3, 3.6, 8), "#28206c"),
        spot(ellipse(11, -15, 5, 5, 10), "#fff6dc"),
        spot(ellipse(12, -17, 2.4, 2.4, 8), "#28206c"),
        spot([-14, 6, 16, -2, 14, 10, -4, 15], "#3c1c50"),
        line([-6, 4, -5, 9], 3, { paint: "#fff6dc" }),
        line([6, 1, 7, 8], 3, { paint: "#fff6dc" }),
      ],
    },
  }),
  brushed([-20, -28, -28, -40, -10, -33, -2, -43, 6, -33, 22, -39, 18, -24], "#e09a48", {
    isSharp: true,
    outer: 3,
  }),
] // prettier-ignore

const easel: ActorArt = {
  high: 262,
  create() {
    const gaze = createGaze([
      [-9, -3, 6.6],
      [11, -3, 6.6],
    ])
    const face = group(hung(head), gaze.view)
    face.y = -178
    const arm = hung(brush, 48, -88)
    const pictures = [jumps, strikes, stands].map((one) => hung(one, 0, -104))
    const good = hung(flattering, 0, -101)
    const bad = hung(frightful, 0, -101)
    const sheet = group(hung(canvas), ...pictures, good, bad)
    const body = group(hung(frame), sheet, face, arm)
    return {
      view: body,
      draw({ does, now, since, mouth, counts }) {
        const isShown = does === "shows"
        const isHeld = does === "holds"
        pictures.forEach((one, i) => {
          one.visible = isHeld && counts.pose === i
          // It moves a little, so that nobody takes it for a finished one.
          one.y = -104 + (i === 0 ? -Math.abs(Math.sin(now * 0.09)) * 9 : 0)
          one.rotation = i === 1 ? 0.08 * Math.sin(now * 0.14) : 0
        })
        good.visible = isShown && counts.isGood === 1
        bad.visible = isShown && counts.isGood !== 1
        const turn = isHeld || isShown ? Math.min(1, since / 9) : 1
        sheet.scale.x = Math.max(0.05, Math.abs(1 - 2 * turn))
        const isPainting = does === "paints"
        arm.rotation = isPainting
          ? -0.7 + 0.5 * Math.sin(now * 0.45)
          : 0.1 + 0.08 * breathe(now) - mouth * 0.2
        arm.x = isPainting ? 42 + 8 * Math.sin(now * 0.23) : 48
        face.rotation = 0.05 * Math.sin(now * 0.04) + mouth * 0.05
        face.y = -178 - mouth * 4
        gaze.draw(isPainting ? "sly" : isHeld ? "wide" : "calm", now)
      },
    }
  },
}
export const studio = { easel }
