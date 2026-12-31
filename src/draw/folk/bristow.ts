import { Container } from "pixi.js"
import { pane, starOf } from "../finds/look"
import { fan, strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { createEyes, createMouth } from "./face"
import type { FolkLook } from "./figure"

const QUILLS = ["#b8743a", "#8f5230", "#d8944a", "#a4623a", "#e8ae5c"]
const FUR = "#ffdcae"
const MIDDLE = { x: -10, y: -66 }

/** Quills from one way round to the other, in degrees with 0 to the right. */
const quillsOf = (from: number, to: number, count: number): number[] =>
  Array.from({ length: count * 2 + 1 }, (_, i) => {
    const turn = ((from + ((to - from) * i) / (count * 2)) / 180) * Math.PI
    const far = i % 2 ? 84 + ((i * 7) % 5) * 2.4 : 55
    return [
      MIDDLE.x + Math.cos(turn) * far,
      MIDDLE.y + Math.sin(turn) * far * 0.9,
    ]
  }).flat()

const back: Glass = [
  pane([...quillsOf(62, 318, 15), 36, -98, 34, -34], QUILLS, {
    isSharp: true,
    cut: fan(MIDDLE.x + 16, MIDDLE.y, 21, [46]),
    outer: 5,
    inner: 2.6,
  }),
]
const rolled: Glass = [
  pane(quillsOf(0, 360, 21), QUILLS, {
    isSharp: true,
    cut: fan(MIDDLE.x, MIDDLE.y, 19, [22, 48]),
    outer: 5,
    inner: 2.6,
  }),
]
const front: Glass = [
  pane(ellipse(18, -29, 31, 25), ["#3fa08c", "#57b89c", "#2f8a7c"], {
    cut: strips(0, 13),
    outer: 4.5,
    inner: 2.2,
  }),
  pane(ellipse(38, -36, 3.4, 3.4), "#ffd45a", { outer: 2, light: 1.4 }),
  pane(ellipse(41, -24, 3.4, 3.4), "#ffd45a", { outer: 2, light: 1.4 }),
  pane(limb([4, -6, 4, -3, 20, -3], [9, 8, 5]), "#c88a58", { outer: 3.6 }),
  pane(limb([30, -6, 30, -3, 46, -3], [9, 8, 5]), "#c88a58", { outer: 3.6 }),
]
const head: Glass = [
  pane(ellipse(6, -100, 10, 12), "#e8a878", { outer: 3.6 }),
  pane(
    [
      -2, -92, 10, -112, 32, -114, 50, -100, 68, -88, 84, -80, 82, -70, 60, -64,
      34, -58, 8, -66,
    ],
    [FUR, "#ffd09a"],
    { cut: strips(0.5, 40), light: 1.25, outer: 4.6, inner: 1.8 },
  ),
  // Glasses, without which he can't read what he wrote about you
  pane(ellipse(26, -91, 13.5, 13.5), "#e4f8ff", { light: 1.45, outer: 3.4 }),
  pane(ellipse(52, -89, 11, 12.5), "#e4f8ff", { light: 1.45, outer: 3.4 }),
  pane(ellipse(84, -78, 8, 7), "#3c2440", { light: 0.6, outer: 2.4 }),
]
const paw: Glass = [
  pane(limb([0, 0, 18, 8, 34, -4], [8, 8, 7]), "#3fa08c", { outer: 3.6 }),
  pane(ellipse(38, -7, 7.5, 7), FUR, { outer: 3, light: 1.25 }),
]

/** What heroes have left, each stuck on a quill of its own. */
const STOCK: readonly Readonly<{ glass: Glass; x: number; y: number }>[] = [
  {
    // A boot
    x: -72,
    y: -118,
    glass: [
      pane(
        [-9, -26, 9, -26, 9, -2, 24, 2, 26, 13, -9, 13],
        ["#8a6ae0", "#a084f0"],
        { isSharp: true, cut: strips(1.57, 18), outer: 4, inner: 2.2 },
      ),
    ],
  },
  {
    // A spoon
    x: -34,
    y: -150,
    glass: [
      pane(limb([0, 26, 0, -8], [3, 3]), "#c8d4e8", { outer: 3 }),
      pane(ellipse(0, -18, 9, 13), "#e4eefc", { outer: 3.4, light: 1.3 }),
    ],
  },
  {
    // A key
    x: -96,
    y: -70,
    glass: [
      pane(limb([24, 4, -4, 0], [3.4, 3.4]), "#ffcf5a", { outer: 3 }),
      pane(ellipse(-12, -1, 11, 11), "#ffcf5a", { outer: 3.6, light: 1.3 }),
      pane(ellipse(-12, -1, 4, 4), "#6a4a7c", { outer: 2, light: 0.7 }),
      pane(box(12, 4, 5, 9), "#ffcf5a", { outer: 2.4 }),
    ],
  },
  {
    // A hat that somebody thought was lucky
    x: 2,
    y: -148,
    glass: [
      pane([-17, 10, -13, -16, 13, -18, 17, 10], ["#4a8ad8", "#5c9cec"], {
        isSharp: true,
        cut: (_, y) => (y > 0 ? 1 : 0),
        outer: 3.8,
        inner: 2.4,
      }),
      pane(limb([-26, 11, 26, 9], [4.4, 4.4]), "#4a8ad8", { outer: 3.4 }),
    ],
  },
]
/** What he sells today: a breath in a bottle, an edge, and two moths in a lantern. */
const WARES: readonly Glass[] = [
  [
    pane([-14, 18, -15, -8, -6, -16, -6, -26, 6, -26, 6, -16, 15, -8, 14, 18], [
      "#8ae8e0",
      "#b8fff4",
    ], { isSharp: true, cut: strips(0.6, 13), light: 1.35, outer: 4, inner: 2 }),
    pane(box(-6, -34, 12, 9), "#c88a4a", { outer: 3 }),
  ],
  [
    pane([-5, 20, 5, 20, 7, -30, 0, -48, -7, -30], ["#f4fbff", "#c8e4ff"], {
      isSharp: true,
      cut: (x) => (x < 0 ? 0 : 1),
      light: 1.5,
      outer: 4,
      inner: 2,
    }),
  ],
  [
    pane(box(-16, -24, 32, 40), ["#ffe9a0", "#fff4c8"], {
      isSharp: true,
      cut: strips(0, 16),
      light: 1.35,
      outer: 4,
      inner: 2.6,
    }),
    pane([0, -4, -11, -14, -9, 0, -10, 9, 0, 0, 10, 9, 9, 0, 11, -14], "#9a78e8", {
      outer: 2.6,
    }),
    pane(limb([-8, -25, 0, -36, 8, -25], [2.4, 2.4]), "#c88a4a", { outer: 2.4 }),
  ],
] // prettier-ignore
const daisy: Glass = [
  pane(starOf(0, 0, 13, 6, 7), "#fff8e0", { light: 1.35, outer: 3 }),
  pane(ellipse(0, 0, 4.6, 4.6), "#ffc84a", { outer: 2, light: 1.4 }),
]

const receipt: Glass = [
  pane(
    [-40, -62, 42, -66, 46, 50, 30, 60, 16, 50, 0, 62, -14, 52, -30, 62, -44, 52],
    ["#fff0cc", "#ffe6b4"],
    { isSharp: true, cut: (_, y) => (y < -30 ? 0 : 1), light: 1.3 },
  ),
  ...[-44, -14, 4, 22].map((y, i) =>
    pane(box(-28, y, i ? 40 : 56, 7), i ? "#8a7a9c" : "#5a4a78", { outer: 0 }),
  ),
  pane(ellipse(26, 30, 17, 17), "#ffb45e", { light: 1.3, outer: 6 }),
] // prettier-ignore

/** A hedgehog with a shop on his back. */
export const bristow: FolkLook = {
  colors: ["#ffb45e", "#ffe0a0", "#c8783c"],
  high: 172,
  shy: 166,
  keepsake: receipt,
  create() {
    const eyes = createEyes({ apart: 13, across: 8, down: 9, lid: FUR })
    eyes.view.position.set(39, -90)
    const mouth = createMouth(9, 8)
    mouth.view.position.set(56, -67)
    const quills = createPart(back).view
    const ball = createPart(rolled).view
    const stock = STOCK.map(({ glass, x, y }) =>
      Object.assign(createPart(glass).view, { x, y }),
    )
    const flower = Object.assign(createPart(daisy).view, { x: 30, y: -122 })
    const wares = WARES.map((glass) =>
      Object.assign(createPart(glass).view, { x: 40, y: -30 }),
    )
    const arm = new Container({
      children: [...wares, createPart(paw).view],
      x: 22,
      y: -42,
    })
    const face = new Container({
      children: [createPart(head).view, flower, eyes.view, mouth.view],
    })
    const body = new Container({
      children: [quills, createPart(front).view, face, arm],
    })
    const view = new Container({ children: [...stock, body, ball] })
    return {
      view,
      draw(pose) {
        const { guest, now, since, mouth: open, jolt, isEnded } = pose
        const isBall = guest.state === "ball"
        body.visible = !isBall
        ball.visible = isBall
        flower.visible = isEnded
        const breath = Math.sin(now * 0.055)
        // He bristles at a blow, and rolls up at once.
        const bristle = 1 + jolt * 0.16
        quills.scale.set(bristle + breath * 0.012, bristle + breath * 0.018)
        const roll = Math.min(1, since / 14)
        ball.rotation = (1 - roll) * -1.6 + 0.02 * Math.sin(now * 0.03)
        ball.pivot.set(MIDDLE.x, MIDDLE.y)
        ball.position.set(MIDDLE.x, MIDDLE.y + 4 + breath)
        face.y = -breath * 1.6 - open * 3
        face.rotation = open * 0.03 - jolt * 0.12
        arm.rotation = 0.07 * Math.sin(now * 0.04) - open * 0.1
        const { ware } = guest.counts
        wares.forEach((one, i) => {
          one.visible = guest.state === "" && i === ware
        })
        stock.forEach((one, i) => {
          one.rotation =
            0.05 * Math.sin(now * 0.045 + i * 1.9) +
            jolt * 0.3 * Math.sin(now * 0.9 + i)
          one.scale.set(1 + jolt * 0.1)
        })
        eyes.draw(pose)
        mouth.draw(pose)
      },
    }
  },
}
