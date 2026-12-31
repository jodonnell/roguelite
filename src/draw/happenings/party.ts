import { along, line, spot, wash } from "../glass/brush"
import { furOf } from "../folk/brushed"
import type { Glass } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung } from "./look"

const WOOD = { deep: "#5a2c60", high: "#ffdc98" }

const table: Glass = [
  brushed(limb([-42, 0, -38, -40], [4.6, 5]), "#c07c44", { outer: 3.6, painted: WOOD }),
  brushed(limb([42, 0, 38, -40], [4.6, 5]), "#c07c44", { outer: 3.6, painted: WOOD }),
  brushed(
    [-56, -62, 56, -62, 62, -30, 48, -22, 36, -30, 22, -20, 8, -29, -8, -20, -22, -29, -36, -21, -50, -29, -62, -28],
    "#fff0d8",
    {
      outer: 5,
      light: 1.1,
      painted: {
        deep: "#9c88d8",
        high: "#fffbe8",
        round: 10,
        strokes: [
          ...along([-50, -38, 52, -38], 9, (x, y) =>
            spot(ellipse(x, y, 3.4, 3.4, 8), "#7a9cf0"),
          ),
          wash([-50, -58, 50, -58], 9, 0.3),
        ],
      },
    },
  ),
] // prettier-ignore
const cake: Glass = [
  brushed([-32, 0, -33, -26, 33, -26, 32, 0], "#ffd8a0", {
    outer: 4.6,
    painted: { deep: "#b05c80", high: "#fff6c8", round: 8 },
  }),
  brushed(
    [-36, -24, -33, -36, 0, -40, 33, -36, 36, -24, 28, -14, 20, -22, 10, -10, 0, -21, -11, -12, -20, -22, -29, -13],
    "#ffb4d8",
    {
      outer: 4,
      light: 1.2,
      painted: { deep: "#a85cb0", high: "#fff6e8", round: 9 },
    },
  ),
] // prettier-ignore
const candle: Glass = [
  brushed(box(-4, -24, 8, 24), "#8ad0ff", {
    outer: 3,
    light: 1.25,
    painted: { strokes: [line([-3, -6, 3, -12], 3), line([-3, -14, 3, -20], 3)] },
  }),
] // prettier-ignore
const flame: Glass = [
  brushed([0, 2, -6, -5, -3, -14, 1, -24, 5, -13, 6, -5], "#ffb83a", {
    outer: 3,
    light: 1.55,
  }),
  brushed([0, -1, -3, -6, 0, -13, 3, -6], "#fff6c0", { outer: 0, light: 1.7 }),
]
const crumbs: Glass = [
  brushed([-34, 0, -30, -14, -12, -9, 0, -17, 14, -8, 28, -13, 34, 0], "#ffd8a0", {
    outer: 4,
    painted: { deep: "#b05c80", high: "#fff6c8" },
  }),
  brushed([-20, -9, -8, -17, 6, -14, 12, -7], "#ffb4d8", { outer: 3 }),
] // prettier-ignore

const cakeTable: ActorArt = {
  high: 150,
  create() {
    const light = hung(flame, 0, -126)
    const whole = group(hung(cake, 0, -62), hung(candle, 0, -100), light)
    const mess = hung(crumbs, 0, -62)
    return {
      view: group(hung(table), whole, mess),
      draw({ does, now, since }) {
        mess.visible = does === "smashed"
        whole.visible = !mess.visible
        light.visible = does !== "out"
        const isAsked = does === "ready"
        const flicker = 1 + 0.08 * Math.sin(now * 0.31) + 0.05 * Math.sin(now * 0.77)
        const swell = isAsked ? 1.3 + 0.16 * Math.sin(since * 0.12) : 1
        light.scale.set(swell, swell * flicker)
        light.rotation = 0.06 * Math.sin(now * 0.13)
      },
    }
  },
} // prettier-ignore

const FUR = { deep: "#7a3c5c", high: "#ffe8a8" }
const PLUSH = "#dc9450"
const seatedBear: Glass = [
  // The chair is too high for it.
  brushed(limb([-26, 0, -24, -34], [4.4, 4.4]), "#b87048", { outer: 3.4, painted: WOOD }),
  brushed(limb([18, 0, 16, -34], [4.4, 4.4]), "#b87048", { outer: 3.4, painted: WOOD }),
  brushed(limb([-30, -86, -28, -34], [4.6, 5]), "#b87048", { outer: 3.4, painted: WOOD }),
  brushed(box(-32, -40, 54, 9), "#d89050", { outer: 3.8, painted: WOOD }),
  brushed(ellipse(0, -62, 27, 27), PLUSH, {
    outer: 5,
    painted: {
      ...FUR,
      round: 18,
      strokes: [
        // Mended, more than once
        line([2, -82, 5, -62, 2, -42], 2.4, { strength: 0.6 }),
        ...along([2, -80, 5, -62, 2, -44], 6, (x, y) =>
          line([x - 4, y, x + 4, y + 1], 2.2, { strength: 0.7 }),
        ),
        ...furOf([[-16, -66], [-14, -54], [15, -56], [14, -70]], [-3, 7], { strength: 0.4 }),
      ],
    },
  }),
  brushed(limb([6, -44, 24, -38, 36, -28], [9.5, 9, 8.5]), PLUSH, {
    outer: 4.2,
    painted: FUR,
  }),
] // prettier-ignore
const bearHead: Glass = [
  brushed(ellipse(-20, -23, 11, 11), PLUSH, { outer: 4, painted: FUR }),
  brushed(ellipse(19, -24, 11, 11), PLUSH, { outer: 4, painted: FUR }),
  brushed(ellipse(0, 0, 30, 26), PLUSH, {
    outer: 5,
    light: 1.15,
    painted: { ...FUR, round: 18 },
  }),
  brushed(ellipse(9, 9, 15, 11.5), "#ffdca0", {
    outer: 3.4,
    light: 1.2,
    painted: {
      ...FUR,
      strokes: [line([10, 6, 10, 12, 4, 15], 2.4), line([10, 12, 16, 14], 2)],
    },
  }),
  brushed(ellipse(11, 2, 6, 4.4), "#3c1c44", { outer: 2, light: 0.6 }),
  // One of its eyes was a button for a while, and still is.
  brushed(ellipse(18, -9, 5.6, 5.6), "#7a9cf0", {
    outer: 2.8,
    light: 1.2,
    painted: { strokes: [line([16, -11, 20, -7], 2), line([20, -11, 16, -7], 2)] },
  }),
] // prettier-ignore
const hat = (color: string): Glass => [
  brushed([-15, 6, 0, -32, 15, 6, 0, 9], color, {
    isSharp: true,
    outer: 4,
    light: 1.15,
    painted: {
      deep: "#6c3c9c",
      high: "#fff6c8",
      strokes: [
        line([-9, -6, 6, -14], 3, { paint: "light" }),
        line([-12, 3, 11, -5], 3, { paint: "light" }),
      ],
    },
  }),
  brushed(ellipse(0, -34, 5, 5), "#ffd45a", { outer: 2.6, light: 1.35 }),
]
const paw: Glass = [
  brushed(limb([0, 0, 12, 10, 25, 8], [9, 8.6, 9]), PLUSH, {
    outer: 4,
    painted: FUR,
  }),
]

/** It has kept the chair for a long time. */
const bear: ActorArt = {
  high: 178,
  create() {
    const gaze = createGaze([[-9, -8, 7]])
    const paper = hung(hat("#8ff0d0"), -3, -28)
    paper.rotation = -0.16
    const head = group(hung(bearHead), gaze.view, paper)
    head.position.set(4, -103)
    const arm = hung(paw, 8, -70)
    return {
      view: group(hung(seatedBear), head, arm),
      draw({ does, now, mouth }) {
        const isSinging = does === "sings"
        const droop = does === "droops" ? 1 : 0
        const sway = isSinging ? Math.sin(now * 0.058) : 0
        head.rotation = sway * 0.12 + 0.02 * breathe(now) + droop * 0.22 + mouth * 0.04
        head.y = -103 - mouth * 3 + droop * 5
        arm.rotation = isSinging ? -0.5 + 0.35 * sway : 0.24 + 0.03 * breathe(now)
        gaze.draw(droop ? "tired" : isSinging ? "shut" : "calm", now)
      },
    }
  },
} // prettier-ignore

const drake: Glass = [
  brushed(ellipse(-20, -9, 9, 9), "#ffc850", {
    outer: 3.4,
    painted: { deep: "#b0603c", strokes: [line([-25, -9, -15, -9], 2)] },
  }),
  brushed(ellipse(16, -9, 9, 9), "#ffc850", {
    outer: 3.4,
    painted: { deep: "#b0603c", strokes: [line([11, -9, 21, -9], 2)] },
  }),
  brushed([-42, -34, -28, -18, 6, -13, 28, -20, 26, -36, 4, -36, -16, -34, -34, -44], "#58c8a8", {
    outer: 4.6,
    painted: {
      deep: "#205880",
      high: "#f4ffc0",
      round: 12,
      strokes: [
        line([-22, -28, -6, -22, 8, -28], 2.6, { strength: 0.6 }),
        line([-16, -33, -4, -28, 6, -33], 2.2, { strength: 0.5 }),
      ],
    },
  }),
] // prettier-ignore
const drakeHead: Glass = [
  brushed([12, 2, 30, 1, 32, 8, 12, 9], "#ffb040", { outer: 3.2, light: 1.2 }),
  brushed(ellipse(2, 0, 16, 15), "#58c8a8", {
    outer: 4.2,
    light: 1.12,
    painted: { deep: "#205880", high: "#f4ffc0", round: 9 },
  }),
]
/** It is made of wood, and says what it thinks. */
const duck: ActorArt = {
  high: 128,
  create() {
    const gaze = createGaze([[5, -3, 5.6]])
    const paper = hung(hat("#ffb0d8"), -1, -14)
    paper.scale.set(0.7)
    const head = group(hung(drakeHead), gaze.view, paper)
    head.position.set(18, -48)
    const body = group(hung(drake), head)
    return {
      view: body,
      draw({ does, now, mouth }) {
        const isSinging = does === "sings"
        const nod = isSinging ? Math.sin(now * 0.116) : 0
        head.y = -48 - mouth * 7 + nod * 3
        head.rotation = nod * 0.1 - mouth * 0.14
        body.rotation = nod * 0.03
        gaze.draw("calm", now + 77)
      },
    }
  },
}

const kept: Glass = [
  brushed(limb([-24, 0, -20, -36], [4.4, 4.6]), "#b87048", { outer: 3.4, painted: WOOD }),
  brushed(limb([24, 0, 20, -36], [4.4, 4.6]), "#b87048", { outer: 3.4, painted: WOOD }),
  brushed(limb([-23, -40, -25, -90], [4.6, 4.6]), "#d08a4c", { outer: 3.8, painted: WOOD }),
  brushed(limb([-25, -84, -10, -88], [6, 5]), "#d08a4c", { outer: 3.6, painted: WOOD }),
  brushed([-29, -34, -27, -47, 28, -47, 30, -34], "#ffc070", {
    outer: 4.4,
    painted: { deep: "#a04c70", high: "#fff4b8", round: 7 },
  }),
] // prettier-ignore
const crown: Glass = [
  brushed(
    [-17, 0, -20, -20, -9, -11, 0, -25, 9, -11, 20, -20, 17, 0],
    "#ffd45a",
    {
      isSharp: true,
      outer: 4,
      light: 1.3,
      painted: { deep: "#d08038", high: "#fffac8" },
    },
  ),
]
const chair: ActorArt = {
  high: 100,
  create() {
    const gold = hung(crown, 4, -48)
    return {
      view: group(hung(kept), gold),
      draw({ does, now, since }) {
        // Whoever sits there wears it. Then it is on nobody's head but theirs.
        const up = does === "taken" ? Math.min(1, since / 18) : 0
        gold.y = -48 - up * 118 + up * breathe(now) * 3
        gold.x = 4 - up * 4
      },
    }
  },
}
export const party = { cakeTable, bear, duck, chair }
