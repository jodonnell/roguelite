import { along, between, line, wash } from "../glass/brush"
import { alongLines } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung } from "./look"

const STEEL = { deep: "#5a58b0", high: "#fff8dc" }

/** The worm of a corkscrew, with which he stands in the floor. */
const worm: Glass = [
  brushed(
    limb(
      [0, -50, 11, -44, -10, -36, 10, -28, -8, -20, 7, -13, -4, -7, 0, 0],
      [4.4, 4.8, 4.8, 4.6, 4.4, 4, 3, 1.6],
    ),
    "#ccd8f8",
    { outer: 4, light: 1.2, painted: STEEL },
  ),
]
const cassock: Glass = [
  brushed(
    [-17, -44, -23, -70, -18, -104, -8, -112, 8, -112, 18, -104, 23, -70, 17, -44],
    ["#7a6cd8", "#8f82ea"],
    {
      outer: 5.2,
      inner: 2.6,
      cut: alongLines([0, -114, 2, -80, 0, -40]),
      painted: {
        deep: "#362a80",
        high: "#d8e4ff",
        round: 16,
        strokes: along([5, -98, 5, -52], 5, (x, y) =>
          line([x - 1.5, y, x + 2, y + 1], 3, {
            paint: "light",
            strength: 0.9,
          }),
        ),
      },
    },
  ),
  brushed([-15, -103, 0, -98, 15, -103, 13, -114, -13, -114], "#fff6e0", {
    outer: 3.4,
    light: 1.3,
    painted: { deep: "#a898d8", high: "#fffbe8" },
  }),
] // prettier-ignore
const wing: Glass = [
  brushed(
    limb([0, 0, 16, 12, 34, 34, 40, 52], [8, 7, 6, 9]),
    "#c0ccf4",
    {
      outer: 4,
      light: 1.15,
      painted: {
        ...STEEL,
        strokes: along([6, 4, 18, 15, 32, 32], 5, (x, y) =>
          line([x - 4, y + 3, x + 3, y - 4], 2, { strength: 0.6 }),
        ),
      },
    },
  ),
] // prettier-ignore
/** The ring by which he is held, with his face in it. */
const ringHead: Glass = [
  brushed(ellipse(0, -22, 27, 25), "#d4defa", {
    outer: 5,
    light: 1.2,
    painted: { ...STEEL, round: 10 },
  }),
  brushed(ellipse(0, -21, 18.5, 16.5), "#2c1644", {
    outer: 3,
    light: 0.5,
    painted: {},
  }),
]

/** It has waited for an objection for eleven years. */
const vicar: ActorArt = {
  high: 178,
  create() {
    const gaze = createGaze([
      [-7, -22, 6.4],
      [8, -22, 6.4],
    ])
    const head = group(hung(ringHead), gaze.view)
    head.y = -112
    const arms = [-1, 1].map((side) => {
      const arm = hung(wing, side * 15, -98)
      arm.scale.x = side
      return arm
    })
    const body = group(...arms, hung(cassock), head)
    return {
      view: group(hung(worm), body),
      draw({ does, now, mouth }) {
        // As every corkscrew of this kind: his arms go up when he means it.
        const isGlad = does === "beams"
        const up = isGlad ? 1.7 + 0.15 * Math.sin(now * 0.3) : does === "looks" ? 0.15 : 0.5 + mouth * 0.4
        arms.forEach((arm, i) => {
          arm.rotation = (i ? -1 : 1) * up
        })
        body.y = breathe(now) * 1.2 - (isGlad ? Math.abs(Math.sin(now * 0.18)) * 10 : 0)
        head.rotation = 0.05 * Math.sin(now * 0.03) - mouth * 0.06
        head.scale.y = 1 + mouth * 0.05
        gaze.draw(isGlad ? "wide" : does === "looks" ? "sly" : "calm", now)
      },
    }
  },
} // prettier-ignore

const shaker: Glass = [
  brushed(
    [-24, 0, -29, -14, -21, -50, 21, -50, 29, -14, 24, 0],
    ["#a8d8f4", "#d0ecff", "#b8e2fa"],
    {
      outer: 4.6,
      inner: 2.2,
      light: 1.15,
      cut: alongLines([-9, 4, -7, -54], [9, 4, 7, -54]),
      painted: { deep: "#5a78d0", high: "#fffbe8", round: 14 },
    },
  ),
  // What is left in her
  brushed([-21, -4, -22, -16, -4, -21, 12, -15, 22, -18, 21, -4], "#fffaf0", {
    outer: 0,
    light: 1.35,
    painted: { deep: "#b8b0e8" },
  }),
]
const dome: Glass = [
  brushed([-23, 0, -20, -17, 0, -26, 20, -17, 23, 0], "#d8dcf0", {
    outer: 4.2,
    light: 1.2,
    painted: {
      ...STEEL,
      round: 10,
      strokes: [
        [-9, -14],
        [0, -19],
        [9, -14],
      ].map(([x, y]) => line([x - 1, y, x + 1.6, y], 4.4)),
    },
  }),
]
const veil: Glass = [
  brushed(
    [-2, -24, 14, -18, 2, -6, -12, 10, -26, 40, -40, 58, -44, 40, -36, 10, -20, -14],
    "#f4f8ff",
    {
      outer: 3.4,
      light: 1.25,
      painted: {
        deep: "#a0a8ec",
        strokes: between([-8, -16, -24, 10, -40, 48], [4, -12, -12, 8, -30, 44], 3, (at) =>
          line(at, 1.8, { strength: 0.4 }),
        ),
      },
    },
  ),
  ...[
    [-8, -23],
    [2, -26],
    [11, -21],
  ].map(([x, y]) => brushed(ellipse(x, y, 5, 5), "#ffd45a", { outer: 2.2 })),
] // prettier-ignore

const createShaker = (
  bodyGlass: Glass,
  topGlass: Glass,
  extra: Glass | null,
  seed: number,
): ActorArt => ({
  high: 118,
  create() {
    const gaze = createGaze([
      [-7, -34, 6.6],
      [9, -34, 6.6],
    ])
    const top = group(hung(topGlass), ...(extra ? [hung(extra)] : []))
    top.y = -49
    const body = group(hung(bodyGlass), gaze.view, top)
    return {
      view: body,
      draw({ does, now, since, mouth }) {
        const isGlad = does === "beams"
        const sneeze = seed && mouth > 0 ? Math.max(0, 1 - since / 14) : 0
        const hop = isGlad ? Math.abs(Math.sin(now * 0.19 + seed)) * 13 : 0
        body.y = -hop
        body.rotation = 0.03 * breathe(now, seed) + sneeze * 0.3
        top.y = -49 - mouth * 7
        top.rotation = mouth * 0.1
        const look = isGlad ? "wide" : does === "droops" ? "tired" : "calm"
        gaze.draw(look, now + seed * 47)
      },
    }
  },
})

const mill: Glass = [
  brushed(
    [-23, 0, -26, -9, -15, -24, -18, -40, -22, -50, 22, -50, 18, -40, 15, -24, 26, -9, 23, 0],
    "#c0705c",
    {
      outer: 4.8,
      painted: {
        deep: "#4c2468",
        high: "#ffcc98",
        round: 13,
        strokes: [
          line([-20, -9, 0, -5, 20, -9], 2.6, { strength: 0.6 }),
          wash([-14, -24, 14, -24], 8, 0.4),
        ],
      },
    },
  ),
  brushed([-13, -12, -2, -17, -13, -23], "#8ff0d0", { outer: 2.6 }),
  brushed([13, -12, 2, -17, 13, -23], "#8ff0d0", { outer: 2.6 }),
] // prettier-ignore
const cap: Glass = [
  brushed([-22, 0, -24, -11, -10, -22, 10, -22, 24, -11, 22, 0], "#ffc850", {
    outer: 4.2,
    light: 1.2,
    painted: { deep: "#c06a40", high: "#fffac0", round: 9 },
  }),
  brushed(ellipse(0, -27, 7.5, 7), "#ffdc70", { outer: 3.2, light: 1.3 }),
]

export const wedding = {
  vicar,
  salt: createShaker(shaker, dome, veil, 0),
  pepper: createShaker(mill, cap, null, 1),
}
/** She rides on a shoulder, without her veil. */
export const saltGlass: Glass = [
  ...shaker,
  ...dome.map((one) => ({
    ...one,
    points: one.points.map((value, i) => (i % 2 ? value - 49 : value)),
    painted: { ...one.painted, strokes: [] },
  })),
]
