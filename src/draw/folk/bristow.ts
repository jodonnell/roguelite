import { wareOf, type WareName } from "@/src/sim/folk/bristow"
import { Container } from "pixi.js"
import { starOf } from "../finds/look"
import { strips } from "../glass/cuts"
import { between, line, type Stroke } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { brushed, furOf } from "./brushed"
import { createEyes, createMouth } from "./face"
import type { FolkLook } from "./figure"

const QUILLS = ["#c07c3e"]
const FUR = "#ffdcae"
/** His glasses, in the light of the lamp that he reads by. */
const AMBER = "#ffbe5c"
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

/** Each quill is dark at its root and pale at its tip. */
const quillStrokes = (from: number, to: number, count: number): Stroke[] =>
  [0.42, 0.72, 0.98].flatMap((far, row) =>
    Array.from({ length: count }, (_, i) => {
      const part = (i + (row % 2 ? 0.5 : 0)) / count
      const turn = ((from + (to - from) * part) / 180) * Math.PI
      const [cos, sin] = [Math.cos(turn), Math.sin(turn) * 0.9]
      const at = (r: number) => [MIDDLE.x + cos * r, MIDDLE.y + sin * r]
      const root = 62 * far
      return line([...at(root - 12), ...at(root + 4), ...at(root + 20)], 3.4, {
        paint: row === 1 ? "light" : "ink",
        strength: row === 1 ? 0.5 : 0.7,
      })
    }),
  )
const back: Glass = [
  brushed([...quillsOf(62, 318, 15), 36, -98, 34, -34], QUILLS[0], {
    isSharp: true,
    outer: 5,
    light: 1.15,
    painted: {
      high: "#ffd48a",
      deep: "#5c2c40",
      round: 46,
      hatch: 0.1,
      strokes: quillStrokes(70, 312, 15),
    },
  }),
]
const rolled: Glass = [
  brushed(quillsOf(0, 360, 21), QUILLS[0], {
    isSharp: true,
    outer: 5,
    light: 1.15,
    painted: {
      high: "#ffd48a",
      deep: "#5c2c40",
      round: 60,
      strokes: quillStrokes(0, 360, 20),
    },
  }),
]
const front: Glass = [
  brushed(ellipse(18, -29, 31, 25), "#3fa890", {
    outer: 4.5,
    painted: {
      high: "#b4f0c0",
      deep: "#1c4a68",
      strokes: between(
        [-4, -46, -8, -28, 0, -10],
        [24, -53, 22, -28, 26, -5],
        5,
        (at) => line(at, 1.8, { strength: 0.6 }),
      ),
    },
  }),
  brushed(ellipse(38, -36, 3.4, 3.4), "#ffd45a", { outer: 2, light: 1.4 }),
  brushed(ellipse(41, -24, 3.4, 3.4), "#ffd45a", { outer: 2, light: 1.4 }),
  brushed(limb([4, -6, 4, -3, 20, -3], [9, 8, 5]), "#c88a58", { outer: 3.6 }),
  brushed(limb([30, -6, 30, -3, 46, -3], [9, 8, 5]), "#c88a58", { outer: 3.6 }),
]
const head: Glass = [
  brushed(ellipse(6, -100, 10, 12), "#e8a878", { outer: 3.6 }),
  brushed(
    [
      -2, -92, 10, -112, 32, -114, 50, -100, 68, -88, 84, -80, 82, -70, 60, -64,
      34, -58, 8, -66,
    ],
    FUR,
    {
      light: 1.25,
      outer: 4.6,
      painted: {
        deep: "#c87c6a",
        round: 22,
        strokes: furOf(
          [
            [4, -80],
            [2, -90],
            [10, -100],
            [20, -107],
            [30, -109],
            [18, -72],
            [30, -68],
            [42, -68],
            [54, -70],
            [8, -72],
          ],
          [-9, 5],
          { strength: 0.4 },
        ),
      },
    },
  ),
  // Glasses, without which he can't read what he wrote about you
  brushed(ellipse(26, -91, 13.5, 13.5), AMBER, { light: 1.2, outer: 3.4 }),
  brushed(ellipse(52, -89, 11, 12.5), AMBER, { light: 1.2, outer: 3.4 }),
  brushed(ellipse(84, -78, 8, 7), "#3c2440", { light: 0.6, outer: 2.4 }),
]
const paw: Glass = [
  brushed(limb([0, 0, 18, 8, 34, -4], [8, 8, 7]), "#3fa08c", { outer: 3.6 }),
  brushed(ellipse(38, -7, 7.5, 7), FUR, { outer: 3, light: 1.25 }),
]

/** What heroes have left, each stuck on a quill of its own. */
const STOCK: readonly Readonly<{ glass: Glass; x: number; y: number }>[] = [
  {
    // A boot
    x: -72,
    y: -118,
    glass: [
      brushed(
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
      brushed(limb([0, 26, 0, -8], [3, 3]), "#c8d4e8", { outer: 3 }),
      brushed(ellipse(0, -18, 9, 13), "#e4eefc", { outer: 3.4, light: 1.3 }),
    ],
  },
  {
    // A key
    x: -96,
    y: -70,
    glass: [
      brushed(limb([24, 4, -4, 0], [3.4, 3.4]), "#ffcf5a", { outer: 3 }),
      brushed(ellipse(-12, -1, 11, 11), "#ffcf5a", { outer: 3.6, light: 1.3 }),
      brushed(ellipse(-12, -1, 4, 4), "#6a4a7c", { outer: 2, light: 0.7 }),
      brushed(box(12, 4, 5, 9), "#ffcf5a", { outer: 2.4 }),
    ],
  },
  {
    // A hat that somebody thought was lucky
    x: 2,
    y: -148,
    glass: [
      brushed([-17, 10, -13, -16, 13, -18, 17, 10], ["#4a8ad8", "#5c9cec"], {
        isSharp: true,
        cut: (_, y) => (y > 0 ? 1 : 0),
        outer: 3.8,
        inner: 2.4,
      }),
      brushed(limb([-26, 11, 26, 9], [4.4, 4.4]), "#4a8ad8", { outer: 3.4 }),
    ],
  },
]
/** What he sells today: a breath in a bottle, an edge, and two moths in a lantern. */
const WARES: Readonly<Record<WareName, Glass>> = {
  breath: [
    brushed([-14, 18, -15, -8, -6, -16, -6, -26, 6, -26, 6, -16, 15, -8, 14, 18], [
      "#8ae8e0",
      "#b8fff4",
    ], { isSharp: true, cut: strips(0.6, 13), light: 1.35, outer: 4, inner: 2 }),
    brushed(box(-6, -34, 12, 9), "#c88a4a", { outer: 3 }),
  ],
  edge: [
    brushed([-5, 20, 5, 20, 7, -30, 0, -48, -7, -30], ["#f4fbff", "#c8e4ff"], {
      isSharp: true,
      cut: (x) => (x < 0 ? 0 : 1),
      light: 1.5,
      outer: 4,
      inner: 2,
    }),
  ],
  moths: [
    brushed(box(-16, -24, 32, 40), ["#ffe9a0", "#fff4c8"], {
      isSharp: true,
      cut: strips(0, 16),
      light: 1.35,
      outer: 4,
      inner: 2.6,
    }),
    brushed([0, -4, -11, -14, -9, 0, -10, 9, 0, 0, 10, 9, 9, 0, 11, -14], "#9a78e8", {
      outer: 2.6,
    }),
    brushed(limb([-8, -25, 0, -36, 8, -25], [2.4, 2.4]), "#c88a4a", { outer: 2.4 }),
  ],
} // prettier-ignore
const daisy: Glass = [
  brushed(starOf(0, 0, 13, 6, 7), "#fff8e0", { light: 1.35, outer: 3 }),
  brushed(ellipse(0, 0, 4.6, 4.6), "#ffc84a", { outer: 2, light: 1.4 }),
]

const receipt: Glass = [
  brushed(
    [-40, -62, 42, -66, 46, 50, 30, 60, 16, 50, 0, 62, -14, 52, -30, 62, -44, 52],
    ["#fff0cc", "#ffe6b4"],
    { isSharp: true, cut: (_, y) => (y < -30 ? 0 : 1), light: 1.3 },
  ),
  ...[-44, -14, 4, 22].map((y, i) =>
    brushed(box(-28, y, i ? 40 : 56, 7), i ? "#8a7a9c" : "#5a4a78", { outer: 0 }),
  ),
  brushed(ellipse(26, 30, 17, 17), "#ffb45e", { light: 1.3, outer: 6 }),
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
    const wares = (Object.keys(WARES) as WareName[]).map((name) => ({
      name,
      view: Object.assign(createPart(WARES[name]).view, { x: 40, y: -30 }),
    }))
    const arm = new Container({
      children: [...wares.map(({ view }) => view), createPart(paw).view],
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
        for (const { name, view: ware } of wares) {
          ware.visible = guest.state === "" && name === wareOf(guest)
        }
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
