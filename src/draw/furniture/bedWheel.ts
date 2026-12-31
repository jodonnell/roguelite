import { Container } from "pixi.js"
import {
  BED_DEPTH,
  BED_END,
  BED_WIDTH,
  bedsOf,
  HUB_WIDTH,
  WHEEL_REACH,
} from "@/src/sim/furniture/bedWheel"
import { mix } from "../between"
import { strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, oval, slices } from "../things/shapes"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const WOOD = ["#8a6244", "#7c563c", "#986e4c"]
const RIMS = 12
const SPOKES = 6
const [OUT, IN] = [WHEEL_REACH - 26, WHEEL_REACH - 74]

const arc = (from: number, to: number, far: number, count = 5) =>
  Array.from({ length: count }, (_, i) => {
    const way = from + ((to - from) * i) / (count - 1)
    return [Math.sin(way) * far, -Math.cos(way) * far] as const
  })

/** One of the staves that its rim is made of, with a paddle on it. */
const half = Math.PI / RIMS
const stave: Glass = [
  {
    points: box(-13, -OUT - 24, 26, 40),
    colors: ["#6a4a3a", "#765242"],
    isSharp: true,
    light: 0.5,
    outer: 5,
  },
  {
    points: [
      ...arc(-half, half, OUT),
      ...arc(-half, half, IN).toReversed(),
    ].flat(),
    colors: WOOD,
    isSharp: true,
    light: 0.6,
    outer: 5.5,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: oval(0, -(OUT + IN) / 2, 8),
    colors: ["#e0a83c"],
    light: 0.8,
    outer: 3.6,
  },
]
const spoke: Glass = [
  {
    points: [-13, -30, -9, -IN - 8, 9, -IN - 8, 13, -30],
    colors: ["#7a553c", "#886044"],
    isSharp: true,
    light: 0.52,
    outer: 5,
    cut: (_, y) => Math.floor(y / 96),
  },
]
const hub: Glass = [
  {
    points: oval(0, 0, 62, 62, 16),
    colors: WOOD,
    light: 0.62,
    outer: 6,
    cut: slices(8),
  },
  {
    points: oval(0, 0, 30, 30, 12),
    colors: ["#ffcf4a", "#e0a838"],
    light: 0.86,
    outer: 5.5,
    cut: slices(6),
  },
]
const landing: Glass = [
  {
    points: box(-HUB_WIDTH / 2 + 10, 12, HUB_WIDTH - 20, 26),
    colors: WOOD,
    isSharp: true,
    light: 0.56,
    outer: 5,
    cut: strips(0, 50),
  },
  lip(-HUB_WIDTH / 2, HUB_WIDTH / 2),
]

const HALF = BED_WIDTH / 2
/** Each sister has a color, and a cap to match it. */
const SISTERS = [
  { quilt: ["#3fa89a", "#5abcae", "#e8dcb0"], cap: "#2f8f96" },
  { quilt: ["#8a6ac8", "#a084d8", "#e4c8e8"], cap: "#6c50b0" },
  { quilt: ["#e09a48", "#eab060", "#f4e0b4"], cap: "#c87c34" },
]
const post = (side: number): Shape[] => [
  {
    points: box(
      side * (HALF - BED_END.wide / 2) - BED_END.wide / 2 + 6,
      -BED_END.high + 14,
      BED_END.wide - 12,
      BED_END.high + BED_DEPTH - 8,
    ),
    colors: ["#b07c4c", "#9c6c42"],
    isSharp: true,
    light: 0.68,
    outer: 5.5,
    cut: (_, y) => Math.floor(y / 34),
  },
  {
    points: oval(side * (HALF - BED_END.wide / 2), -BED_END.high + 6, 14),
    colors: ["#ffcf4a"],
    light: 0.95,
    outer: 4.6,
  },
]
const bed = (quilt: readonly string[]): Glass => [
  {
    points: box(-HALF + 8, BED_DEPTH - 20, BED_WIDTH - 16, 24),
    colors: WOOD,
    isSharp: true,
    light: 0.6,
    outer: 5,
    cut: strips(0, 60),
  },
  {
    points: [
      -HALF + 34,
      10,
      HALF - 34,
      10,
      HALF - 34,
      40,
      ...Array.from({ length: 6 }, (_, i) => {
        const wide = (BED_WIDTH - 68) / 6
        const x = HALF - 34 - i * wide
        return [x - wide / 2, 58, x - wide, 40]
      }).flat(),
    ],
    colors: quilt,
    isSharp: true,
    light: 0.76,
    outer: 5,
    cut: (x, y) => Math.floor(x / 39 + 20) * 3 + Math.floor((y + x / 6) / 24),
  },
  lip(-HALF, HALF),
  ...post(-1),
  ...post(1),
]

/** She lies on the pillow at the one end, and is all nose and nightcap. */
const pillow: Glass = [
  {
    points: [-34, 4, -30, -22, 0, -28, 32, -22, 36, 4],
    colors: ["#f0e6cc", "#e4d8bc"],
    light: 0.78,
    outer: 5,
    cut: strips(0.4, 30),
  },
]
const face = (cap: string): Glass => [
  {
    points: oval(0, 0, 24, 22, 14),
    colors: ["#f0c8a0"],
    light: 0.86,
    outer: 5,
  },
  {
    points: [
      -26, -4, -16, -26, 12, -34, 44, -22, 52, -2, 36, -10, 20, -12, 4, -8,
    ],
    colors: [cap],
    light: 0.8,
    outer: 5,
    cut: (x) => Math.floor(x / 18),
  },
  { points: oval(52, 2, 9), colors: ["#fff4d8"], light: 0.95, outer: 4 },
  { points: oval(4, 7, 7, 6), colors: ["#e8a088"], light: 0.86, outer: 3 },
]
const lids: Glass = [-10, 14].map((x) => ({
  points: [x - 7, 0, x, 4, x + 7, 0, x + 6, 3, x, 7, x - 6, 3],
  colors: ["#4a2c40"],
  isSharp: true,
  light: 0.4,
  outer: 0,
}))
const eyes: Glass = [-10, 14].flatMap((x) => [
  { points: oval(x, 0, 8, 9), colors: ["#ffffff"], light: 1, outer: 3 },
  { points: oval(x, 1, 3.4), colors: ["#241a3c"], light: 0.3, outer: 0 },
])
const beds = SISTERS.map(({ quilt }) => bed(quilt))
const faces = SISTERS.map(({ cap }) => face(cap))

export const bedWheel: FurnitureLook = withEyes({
  glasses: [...beds, ...faces, pillow, stave, spoke, hub, landing, lids, eyes],
  create(piece) {
    const wheel = new Container()
    for (let i = 0; i < SPOKES; i += 1) {
      const one = createPart(spoke).view
      one.rotation = (i / SPOKES) * Math.PI * 2
      wheel.addChild(one)
    }
    for (let i = 0; i < RIMS; i += 1) {
      const one = createPart(stave).view
      one.rotation = (i / RIMS) * Math.PI * 2 + half
      wheel.addChild(one)
    }
    wheel.addChild(createPart(hub).view)
    const stand = createPart(landing).view
    const sleepers = SISTERS.map((_, i) => {
      const head = new Container()
      const [asleep, awake] = [lids, eyes].map((one) => createPart(one).view)
      head.addChild(createPart(faces[i]).view, asleep, awake)
      const cushion = createPart(pillow).view
      const x = -HALF + 82
      cushion.position.set(x, -2)
      head.position.set(x, -28)
      const view = new Container({
        children: [cushion, head, createPart(beds[i]).view],
      })
      return { view, head, asleep, awake }
    })
    const view = new Container({
      children: [wheel, stand, ...sleepers.map((one) => one.view)],
    })
    for (const one of [wheel, stand]) {
      one.position.set(piece.homeX, piece.homeY)
    }
    let sway = 0
    let speed = 0
    let wakes = 0
    return {
      view,
      step() {
        const turned = piece.turn - piece.wasTurn
        speed = (speed - sway * 0.05 - turned * 0.12) * 0.94
        sway += speed
        wakes = piece.state === "turns" ? 90 : Math.max(0, wakes - 1)
      },
      draw(run, alpha) {
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        wheel.rotation = turn
        bedsOf(piece, turn).forEach(({ x, y }, i) => {
          const { view: one, head, asleep, awake } = sleepers[i]
          one.position.set(x, y)
          one.rotation = sway * 0.12
          const breath = Math.sin((run.step + alpha) / 38 + i * 2)
          const isUp = wakes > 0
          asleep.visible = !isUp
          awake.visible = isUp
          head.y = -28 + (isUp ? -6 : breath * 2)
          head.rotation = isUp ? Math.sin(run.step * 0.7 + i) * 0.05 : -0.08
        })
      },
    }
  },
})
