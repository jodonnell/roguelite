import { Container } from "pixi.js"
import { SECRET_NAMES, type SecretName } from "@/src/sim/secrets/names"
import { isWhole, type Panes } from "@/src/sim/secrets/window"
import { fan, strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { PICTURE, pictures } from "./chapters"
import { OPAL, opalTint } from "./opal"

/** How far the pictures are from the middle, and how large all of it is. */
const RING = 292
export const ROSE = RING + PICTURE + 22
const HEART = 200

const ring = (
  far: number,
  wide: number,
  colors: readonly string[],
  light: number,
): Shape[] =>
  Array.from({ length: 12 }, (_, i) => {
    const turns = Array.from(
      { length: 9 },
      (__, j) => ((i + j / 8) * Math.PI) / 6,
    )
    const at = (r: number, turn: number) => [
      Math.cos(turn) * r,
      Math.sin(turn) * r,
    ]
    return {
      points: [
        ...turns.flatMap((turn) => at(far + wide, turn)),
        ...turns.toReversed().flatMap((turn) => at(far, turn)),
      ],
      colors: [colors[i % colors.length]],
      isSharp: true,
      light,
      outer: 4,
    }
  })

/** What holds all the pictures. */
const tracery: Glass = [
  {
    points: ellipse(0, 0, ROSE - 4, ROSE - 4, 72),
    colors: ["#2a2a5e", "#30306a", "#262654"],
    light: 0.5,
    outer: 8,
    inner: 3,
    cut: fan(0, 0, 24, [HEART + 14, RING]),
  },
  ...ring(ROSE - 16, 18, ["#c9963a", "#b8852e", "#dcae54"], 0.76),
  ...ring(HEART, 14, ["#c9963a", "#b8852e", "#dcae54"], 0.76),
]

/** What one is known by from afar: shapes around the middle of its head, which is 15 high. */
type Mark = readonly (readonly [points: readonly number[], color: string])[]

/** Any of them may be out just now, so each kind stands for more than one. */
const MARKS = {
  bell: [
    [[-20, 0, -13, -8, -11, -24, 0, -34, 11, -24, 13, -8, 20, 0], "#ffc23e"],
    [[-9, 3, 9, 3, 9, 8, -9, 8], "#3a2c5e"],
  ],
  bun: [
    [ellipse(0, -21, 9, 8, 12), "#c8b8e8"],
    [[-15, -2, -12, -14, 0, -18, 12, -14, 15, -2, 0, -9], "#c8b8e8"],
  ],
  beak: [
    [[-15, 0, -12, -14, 2, -19, 14, -10, 14, 0, 0, -3], "#4a8ad8"],
    [[2, 0, 28, 7, 2, 11], "#ffa83e"],
  ],
  beard: [
    [[-14, 3, 14, 3, 11, 20, 0, 32, -11, 20], "#ffa83e"],
    [[-20, -6, -14, -20, 12, -22, 20, -6], "#8fd86a"],
  ],
  hat: [[[-26, -4, -12, -12, -2, -42, 14, -34, 12, -12, 26, -4], "#d86ad0"]],
} satisfies Record<string, Mark>

/** One of the family, whose feet are at x, y: a cloak, and a head over it. */
const relative = (
  x: number,
  y: number,
  size: number,
  colors: readonly string[],
  mark: Mark,
): Shape[] => [
  {
    points: [-20, 0, -22, -34, -13, -62, 0, -70, 13, -62, 22, -34, 20, 0].map(
      (v, i) => v * size + (i % 2 ? y : x),
    ),
    colors,
    light: 1,
    outer: 4,
    cut: (px, py) => (px < x ? 0 : 1) + (py > y - 30 * size ? 2 : 0),
  },
  {
    points: ellipse(x, y - 80 * size, 14 * size, 15 * size, 16),
    colors: ["#fff4d8"],
    light: 1.1,
    outer: 4,
  },
  ...mark.map(([points, color]): Shape => ({
    points: points.map((v, i) => v * size + (i % 2 ? y - 80 * size : x)),
    colors: [color],
    light: 1,
    outer: 3,
    isSharp: true,
  })),
]

/** In the middle they all come in again, and bring the soup. */
const heart = (isThere: boolean): Glass => {
  const picture: Glass = [
    {
      points: ellipse(0, 0, HEART, HEART, 56),
      colors: ["#ffd98a", "#ffc870", "#ffe6ac", "#ffb868"],
      light: 1.1,
      outer: 6,
      inner: 2.6,
      cut: fan(0, 52, 15, [70, 130]),
    },
    {
      points: [
        -178, 88, -110, 74, 0, 68, 110, 74, 178, 88, 134, 146, 60, 188, 0, 196,
        -60, 188, -134, 146,
      ],
      colors: ["#4a9a72", "#58a87e", "#3e8a66"],
      light: 0.92,
      outer: 5,
      cut: (x, y) => Math.floor((x + 200) / 58) + (y > 128 ? 9 : 0),
    },
    ...relative(-118, 92, 0.94, ["#c89aff", "#b484f0"], MARKS.hat),
    ...relative(-66, 104, 1.3, ["#6cc4e8", "#58b0d8"], MARKS.bun),
    ...relative(122, 92, 0.84, ["#8fd8b0", "#78c89c"], MARKS.beak),
    ...relative(68, 104, 1.14, ["#f0a0c8", "#e088b4"], MARKS.beard),
    ...relative(2, 112, 1.6, ["#8a9cf0", "#7488e0"], MARKS.bell),
    // The pot, carried by the two in the middle
    {
      points: [-34, 62, 38, 62, 32, 94, 16, 104, -12, 104, -28, 94],
      colors: ["#c9963a", "#dcae54"],
      light: 1,
      outer: 4,
      cut: strips(0, 24),
    },
    ...[-12, 8, 24].map((x): Shape => ({
      points: limb([x, 54, x - 7, 40, x + 5, 26, x - 2, 10], [3, 6, 5, 2]),
      colors: OPAL,
      light: 1.2,
      outer: 2.6,
    })),
  ]
  return isThere
    ? picture
    : picture.map((shape) => ({
        ...shape,
        colors: ["#363e60", "#3c4468", "#30385a"],
        light: 0.32,
      }))
}
const empty = heart(false)
const full = heart(true)

export const roseGlasses: readonly Glass[] = [
  tracery,
  empty,
  full,
  ...SECRET_NAMES.flatMap((name) => {
    const { ground, figure, missing } = pictures[name]
    return [missing, ground, figure]
  }),
]

/** Where a picture is in the window, from its middle. They go round as a clock does. */
export const placeInRose = (name: SecretName) => {
  const turn = (SECRET_NAMES.indexOf(name) / SECRET_NAMES.length) * Math.PI * 2
  return { x: Math.sin(turn) * RING, y: -Math.cos(turn) * RING }
}

/** The great window, as far as it is there, around its middle. */
export const createRose = () => {
  const places = SECRET_NAMES.map((name) => {
    const { ground, figure, missing } = pictures[name]
    const shown = [ground, figure].map((glass) => createPart(glass).view)
    const view = new Container({
      children: [createPart(missing).view, ...shown],
    })
    view.position.copyFrom(placeInRose(name))
    return { name, view, shown }
  })
  const none = createPart(empty).view
  const all = createPart(full).view
  const glow = createHalo(full.slice(0, 1), 90)
  glow.blendMode = "add"
  const view = new Container({
    children: [
      createPart(tracery).view,
      none,
      glow,
      all,
      ...places.map((one) => one.view),
    ],
  })
  return {
    view,
    show(panes: Panes, time: number) {
      for (const { name, shown } of places) {
        shown.forEach((one, i) => {
          one.visible = (panes[name] ?? 0) > i
        })
      }
      all.visible = isWhole(panes)
      none.visible = !all.visible
      glow.visible = all.visible
      glow.tint = opalTint(time)
      glow.alpha = 0.3 + 0.08 * Math.sin(time / 30)
    },
  }
}
