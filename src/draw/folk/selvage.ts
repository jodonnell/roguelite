import { Container, Graphics } from "pixi.js"
import { fan, strips } from "../glass/cuts"
import { along, line, ring, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { brushed } from "./brushed"
import { createEyes, createMouth } from "./face"
import type { FolkLook } from "./figure"

const SKIN = ["#a878f0", "#b88aff", "#9868dc"]
const LEG = "#7a50c8"
/** She hangs with her middle so high. */
const HANGS = -128

const abdomen: Glass = [
  brushed(ellipse(-32, -14, 50, 47, 30), "#7c52cc", {
    light: 1.1,
    outer: 5,
    painted: {
      high: "#dcb0ff",
      deep: "#2c1870",
      hatch: 0.16,
      strokes: along(ring(-32, -14, 43, 40), 26, (x, y, way) =>
        line([x, y, x + Math.sin(way) * 7, y - Math.cos(way) * 7], 2, {
          strength: 0.5,
        }),
      ),
    },
  }),
  // A herringbone, as on a good coat
  ...[-26, -2, 22].map((y) =>
    brushed(
      [-62, y - 9, -34, y + 5, -8, y - 9, -8, y, -34, y + 15, -62, y],
      "#ff9ad8",
      { isSharp: true, light: 1.25, outer: 2.8 },
    ),
  ),
]
const head: Glass = [
  brushed(ellipse(22, 6, 33, 29), SKIN[0], {
    light: 1.2,
    outer: 4.8,
    painted: {
      high: "#f0d0ff",
      deep: "#4c2c9c",
      strokes: [
        wash([0, 16, 3, 18], 9, 0.45, "#ff9ad8"),
        line([4, 27, 20, 32, 38, 28], 2, { strength: 0.5 }),
      ],
    },
  }),
  // The other eyes, which only look after the pins
  ...[
    [2, -14, 4.6],
    [15, -20, 5],
    [31, -19, 4.6],
    [44, -11, 4],
  ].flatMap(([x, y, wide]) => [
    brushed(ellipse(x, y, wide, wide), "#fff8ea", { light: 1.4, outer: 2 }),
    brushed(ellipse(x + 1, y, wide * 0.42, wide * 0.42), "#1a1030", {
      light: 0.3,
      outer: 0,
    }),
  ]),
]
const pins: Glass = [
  ...[
    [-14, -30, "#4fd8c4"],
    [0, -37, "#ffd45a"],
    [15, -30, "#8ad0ff"],
  ].flatMap(([x, y, color]) => [
    brushed(limb([Number(x) * 0.5, -6, Number(x), Number(y)], [1.6, 1.6]), "#dce6f4", {
      outer: 2,
    }),
    brushed(ellipse(Number(x), Number(y), 4.6, 4.6), String(color), {
      outer: 2.4,
      light: 1.4,
    }),
  ]),
  brushed(
    [-28, 4, -24, -10, 0, -17, 24, -10, 28, 4, 0, 9],
    ["#ffa04e", "#ffb868", "#f08c3c"],
    { cut: fan(0, 12, 9), light: 1.2, outer: 4, inner: 2 },
  ),
] // prettier-ignore
const tape: Glass = [
  brushed(
    limb([-6, 28, 18, 38, 40, 32, 48, 50, 45, 78], [4.6, 4.6, 4.6, 4.6, 4.6]),
    ["#ffe06a", "#ffd04a"],
    { cut: strips(0.9, 9), light: 1.25, outer: 3, inner: 1.6 },
  ),
]
/** A leg goes up from the body, over a knee and down. */
const legTo = (kneeX: number, kneeY: number, x: number, y: number): Glass => [
  brushed(limb([0, 0, kneeX, kneeY, x, y], [5, 4.6, 2.6]), LEG, {
    outer: 3.4,
    light: 1.15,
  }),
]
const LEGS: readonly Readonly<{ glass: Glass; x: number; y: number }>[] = [
  { glass: legTo(-46, -46, -84, 26), x: -40, y: 8 },
  { glass: legTo(-34, -56, -62, 52), x: -30, y: 14 },
  { glass: legTo(-20, -34, -36, 62), x: -20, y: 20 },
  { glass: legTo(36, -44, 60, 34), x: 26, y: 18 },
  { glass: legTo(24, -26, 34, 56), x: 16, y: 22 },
]
const scissors: Glass = [
  brushed(limb([0, 0, 40, -34, 58, 0], [5.4, 5, 4]), LEG, { outer: 3.4 }),
  brushed(ellipse(56, 3, 7, 6), "#4fd8c4", { outer: 3 }),
  brushed(ellipse(66, 11, 7, 6), "#4fd8c4", { outer: 3 }),
  brushed([62, -4, 90, -30, 70, 4], "#eef6ff", {
    isSharp: true,
    light: 1.4,
    outer: 3,
  }),
  brushed([68, 4, 98, -14, 74, 12], "#d4e2f6", {
    isSharp: true,
    light: 1.3,
    outer: 3,
  }),
]
const PATCHES = [
  "#5a98f0",
  "#ffb45a",
  "#3fbca4",
  "#ff9ad8",
  "#a878f0",
  "#ffd45a",
]
const patchwork = (seed: number) => ({
  cut: (x: number, y: number) =>
    (Math.floor((x + y * 0.3 + 300) / 23) * 7 +
      Math.floor((y - x * 0.2 + 300) / 23) * 13 +
      seed) %
    97,
  light: 0.92,
  outer: 4.6,
  inner: 2.4,
})
const sleeve = (points: readonly number[], seed: number) =>
  brushed(limb(points, [14, 12, 11]), PATCHES, patchwork(seed))
/** The coat, as far as it is each time. It wants more sleeves. */
const stand: Glass = [
  brushed(limb([0, 0, 0, -60], [5, 4]), "#a8643c", { outer: 3.4, light: 0.9 }),
  brushed(limb([-30, 0, 0, -9, 30, 0], [4.6, 6, 4.6]), "#a8643c", {
    outer: 3.4,
    light: 0.9,
  }),
]
const dummy = brushed(
  [-22, -56, -28, -92, -20, -132, 20, -132, 28, -92, 22, -56],
  ["#c8a888", "#b89878"],
  { cut: strips(0, 23), light: 0.8, outer: 4.4, inner: 2 },
)
const knob = brushed(ellipse(0, -142, 9, 9), "#a8643c", {
  outer: 3.4,
  light: 0.9,
})
const body = (hem: number) =>
  brushed(
    [-24, -134, 24, -134, 36, -92, 40, hem, 0, hem + 9, -40, hem, -36, -92],
    PATCHES,
    patchwork(3),
  )
const COATS: readonly Glass[] = [
  [...stand, dummy, knob],
  [...stand, dummy, body(-92), knob],
  [
    ...stand,
    sleeve([-26, -120, -52, -92, -58, -58], 5),
    dummy,
    body(-46),
    knob,
    sleeve([26, -120, 52, -92, 58, -58], 9),
  ],
  [
    ...stand,
    sleeve([-26, -100, -66, -104, -90, -70], 2),
    sleeve([26, -100, 66, -104, 90, -70], 4),
    sleeve([-26, -122, -54, -84, -62, -46], 5),
    body(-24),
    knob,
    sleeve([26, -122, 54, -84, 62, -46], 9),
    sleeve([14, -84, 36, -52, 30, -26], 11),
  ],
]
const coat: Glass = [
  brushed(limb([-22, -40, -58, -14, -72, 34], [17, 16, 14]), PATCHES, {
    ...patchwork(5),
    light: 1.15,
    outer: 7,
    inner: 4,
  }),
  brushed(limb([22, -40, 58, -14, 72, 34], [17, 16, 14]), PATCHES, {
    ...patchwork(8),
    light: 1.15,
    outer: 7,
    inner: 4,
  }),
  brushed(
    [-28, -60, 0, -48, 28, -60, 40, -20, 44, 66, 0, 74, -44, 66, -40, -20],
    PATCHES,
    { ...patchwork(3), light: 1.2, outer: 8, inner: 4 },
  ),
  ...[-18, 8, 34].map((y) =>
    brushed(ellipse(0, y, 6, 6), "#fff2c8", { outer: 4, light: 1.4 }),
  ),
]

/** A spider who sews, upright on her own thread. */
export const selvage: FolkLook = {
  colors: ["#c69aff", "#ffc4f0", "#7a4fc8"],
  high: 208,
  shy: 166,
  keepsake: coat,
  create() {
    const eyes = createEyes({ apart: 13, across: 10, down: 11, lid: SKIN[1] })
    eyes.view.position.set(26, 2)
    const mouth = createMouth(9, 6)
    mouth.view.position.set(28, 22)
    const cushion = Object.assign(createPart(pins).view, { x: 20, y: -24 })
    cushion.rotation = 0.08
    const face = new Container({
      children: [createPart(head).view, eyes.view, mouth.view, cushion],
    })
    const legs = LEGS.map(({ glass, x, y }) =>
      Object.assign(createPart(glass).view, { x, y }),
    )
    const snips = Object.assign(createPart(scissors).view, { x: 34, y: 24 })
    const measure = createPart(tape).view
    const her = new Container({
      children: [
        ...legs.slice(0, 3),
        createPart(abdomen).view,
        ...legs.slice(3),
        face,
        measure,
        snips,
      ],
    })
    const thread = new Graphics()
    let spun = 0
    const swinging = new Container({ children: [thread, her] })
    const coats = COATS.map((glass) => createPart(glass).view)
    const work = new Container({ children: coats })
    const view = new Container({ children: [work, swinging] })
    return {
      view,
      draw(pose) {
        const { now, mouth: open, jolt, chapter, isEnded, guest } = pose
        const { side, roof } = pose
        work.visible = guest.state !== "supper"
        const shown = isEnded ? 0 : Math.min(COATS.length - 1, chapter)
        coats.forEach((one, i) => {
          one.visible = i === shown
        })
        // Her thread is as long as the room is high, and she swings from its end.
        const long = roof + HANGS
        if (spun !== long) {
          spun = long
          thread
            .clear()
            .moveTo(0, 0)
            .lineTo(0, long)
            .stroke({ color: "#e8dcff", width: 2.4, alpha: 0.75 })
        }
        const bob = 7 * Math.sin(now * 0.034) - jolt * 34 - open * 2
        swinging.position.set(-14, -roof)
        thread.scale.y = (long + bob) / long
        her.position.set(14, long + bob)
        work.scale.x = side
        work.x = -(320 + pose.aside) * side
        swinging.rotation =
          0.02 * Math.sin(now * 0.021) + jolt * 0.1 * Math.sin(now * 0.4)
        her.rotation = 0.03 * Math.sin(now * 0.034 + 0.8)
        legs.forEach((one, i) => {
          one.rotation =
            0.07 * Math.sin(now * 0.05 + i * 1.3) +
            jolt * 0.4 * Math.sin(now * 0.8 + i)
        })
        // Snip, snip, and a pause
        const beat = (now % 150) / 12
        const snip = beat < 2 ? Math.abs(Math.sin(beat * Math.PI)) : 0
        snips.rotation =
          0.06 * Math.sin(now * 0.045) - snip * 0.12 - open * 0.08
        face.rotation = 0.04 * Math.sin(now * 0.039) + open * 0.04
        measure.rotation = 0.03 * Math.sin(now * 0.05)
        eyes.draw(pose)
        mouth.draw(pose)
      },
    }
  },
}
