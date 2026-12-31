import { Container, Graphics } from "pixi.js"
import { disc } from "../foes/pieces"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { glowing, popIn, type SpellLook } from "./look"

const GOLD = ["#f5b02e", "#ffc94a", "#e0922a"]
const PLUM = "#8a4fb8"

/** Four bars around an opening this wide and high, that meet at a slant. */
const bars = (wide: number, high: number, thick: number): Shape[] => {
  const [x, y] = [wide / 2, high / 2]
  const [right, down] = [x + thick, y + thick]
  const bar = (points: number[], isUpright: boolean): Shape => ({
    points,
    colors: GOLD,
    isSharp: true,
    light: 1.05,
    outer: 4.5,
    cut: (px, py) => Math.floor(((isUpright ? py : px) + 400) / 34),
  })
  return [
    bar([-right, -down, right, -down, x, -y, -x, -y], false),
    bar([right, -down, right, down, x, y, x, -y], true),
    bar([right, down, -right, down, -x, y, x, y], false),
    bar([-right, down, -right, -down, -x, -y, -x, y], true),
  ]
}

/** A knob on each corner. */
const knobs = (x: number, y: number, size: number): Shape[] =>
  [
    [-x, -y],
    [x, -y],
    [x, y],
    [-x, y],
  ].map(([px, py]) =>
    disc(px, py, size, size, "#ffe08a", { light: 1.2, outer: 4 }),
  )

const framed = (wide: number, high: number, thick: number): Glass => [
  ...bars(wide, high, thick),
  ...knobs((wide + thick) / 2, (high + thick) / 2, thick * 0.72),
]

/** A pear that keeps quite still, for as long as nobody else is in the picture. */
const pearAt = (y: number, size: number): Shape[] => [
  {
    points: [
      0, -26, 9, -20, 11, -8, 20, 6, 16, 22, 0, 27, -16, 22, -20, 6, -11, -8,
      -9, -20,
    ].map((value, i) => value * size + (i % 2 ? y : 0)),
    colors: ["#d8e05a", "#f0c23a"],
    light: 1.25,
    outer: 3,
    cut: (x) => (x < 3 ? 0 : 1),
  },
  {
    points: limb([0, y - 25 * size, 5 * size, y - 36 * size], [2, 2.6]),
    colors: ["#7a4a2a"],
    light: 0.7,
    outer: 1.4,
  },
]
const canvas = (wide: number, high: number): Shape => ({
  points: [-wide, -high, wide, -high, wide, high, -wide, high].map(
    (value) => value / 2,
  ),
  colors: [PLUM, "#6a3a9a", "#a064c8"],
  isSharp: true,
  light: 0.95,
  outer: 2,
  cut: (x, y) => (y > high * 0.2 ? 2 : x < -6 ? 0 : 1),
})
const emblem: Glass = [
  canvas(50, 58),
  ...pearAt(4, 0.72),
  ...framed(50, 58, 12),
]
const thrown: Glass = [
  canvas(64, 82),
  ...pearAt(6, 1.05),
  ...framed(64, 82, 15),
]

/** For whoever is held there are frames of several sizes, so none is stretched far. */
const SIZES = [
  { wide: 96, high: 104, thick: 14 },
  { wide: 170, high: 130, thick: 15 },
  { wide: 290, high: 250, thick: 17 },
].map((size) => ({ ...size, glass: framed(size.wide, size.high, size.thick) }))
/** What is seen of a foe goes beyond where it can be hit, but not by much. */
const AROUND = 12

export const stillLife: SpellLook = {
  emblem,
  colors: [...GOLD, PLUM],
  light: [1, 0.8, 0.35],
  pictures: [thrown, ...SIZES.map(({ glass }) => glass)],
  create() {
    const flying = glowing(thrown, "#ffc94a", 20)
    const pane = new Graphics()
    const held = new Container()
    held.addChild(pane)
    const view = new Container({ children: [flying, held] })
    let fitted = 0
    const fit = (width: number, height: number) => {
      const [wide, high] = [width + AROUND, height + AROUND]
      const size =
        SIZES.find((one) => one.wide >= wide && one.high >= high) ?? SIZES[2]
      const around = glowing(size.glass, "#ffc94a", 12)
      around.scale.set(wide / size.wide, high / size.high)
      pane.rect(-wide / 2, -high / 2, wide, high)
      pane.fill({ color: PLUM, alpha: 0.08 })
      // Light falls onto the glass over it, at a slant.
      pane.poly(
        [-0.5, 0.1, 0, -0.5, 0.18, -0.5, -0.5, 0.32].map((value, i) =>
          i % 2 ? value * high : value * wide,
        ),
      )
      pane.fill({ color: "#ffffff", alpha: 0.16 })
      held.addChild(around)
      fitted = width
    }
    return {
      view,
      draw({ look, width, height, way, reach }, time) {
        const isHeld = look === "held"
        flying.visible = !isHeld
        held.visible = isHeld
        if (!isHeld) {
          flying.y = -height / 2
          flying.rotation = Math.sin(time * 0.5) * 0.14 + Math.sin(way) * 0.3
          // It turns about itself as it flies.
          const turn = Math.cos(time * 0.42)
          const big = 0.9 * popIn(time, 5)
          flying.scale.set(big * (0.35 + 0.65 * Math.abs(turn)), big)
          return
        }
        if (fitted !== width) fit(width, height)
        held.y = -height / 2
        held.scale.set(1.5 - 0.5 * popIn(time, 8))
        // It hangs crooked, as they all do, and rattles before it breaks.
        const left = reach - time
        const rattle = left < 30 ? Math.sin(time * 1.9) * 0.05 : 0
        held.rotation = 0.045 + rattle
      },
    }
  },
}
