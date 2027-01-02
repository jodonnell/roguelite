import { bricks, fan } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { mouse } from "./smallLife"
import { at, beam, cells, glow, level, slab, upright } from "./tools"

const NIGHT = ["#1a5cae", "#2268bc", "#164e9c", "#2c74c4"]
const STONE = ["#3a86c8", "#4692d2"]
const OAK = ["#a8602c", "#b86c34", "#985428"]
const IRON = ["#3a4c78", "#445884"]
const BRASS = ["#d89a3c", "#e4a84a"]
/** The head of the great cask, which is as good as a window. */
const GREAT = { x: 50, y: 24.3, size: 8.1 }
const byCask = glow(GREAT.x, GREAT.y, 17, 0.3, 0.62)

/** The ones along the gallery, each older and larger than the last. */
const CASKS = [
  { x: 4.9, y: 13.3, size: 1.6 },
  { x: 11.3, y: 11.9, size: 1.9 },
  { x: 17.8, y: 10.2, size: 2.2 },
  { x: 25.6, y: 8.3, size: 2.5 },
  { x: 34.2, y: 7.6, size: 3.1 },
]

/** Shut eyes, and so far below them the tap for a nose. */
const sleeper = (
  cut: Cutter,
  x: number,
  y: number,
  size: number,
  below = 0.26,
) => {
  for (const way of [-1, 1]) {
    const lid = [-0.19, -0.03, -0.11, 0.06, 0, 0.09, 0.11, 0.06, 0.19, -0.03]
    const middle = [x + way * size * 0.38, y]
    cut(
      limb(
        lid.map((value, i) => at(middle[i % 2] + value * size)),
        [0.5, 1.5, 1.9, 1.5, 0.5].map((wide) => wide * (1 + size)),
      ),
      { colors: IRON, light: 0.24, lead: 3.4 },
    )
  }
  const nose = (points: readonly number[]) =>
    cells(...points.map((v, i) => (i % 2 ? y + below * size : x) + v * size))
  const brass = { colors: BRASS, light: 0.8, lead: 4 }
  cut(nose([-0.05, 0.04, 0.05, 0.04, 0.07, 0.24, -0.07, 0.24]), brass)
  cut(nose([-0.13, 0, 0.13, 0, 0.11, 0.07, -0.11, 0.07]), brass)
}

const cask = (
  cut: Cutter,
  { x, y, size }: Readonly<{ x: number; y: number; size: number }>,
) => {
  // Two wedges keep it from rolling down to the door.
  for (const way of [-1, 1]) {
    const foot = [0.95, 0.62, 1.25, 1.06, 0.35, 1.06].map(
      (value, i) => (i % 2 ? y : x) + value * size * (i % 2 ? 1 : way),
    )
    cut(cells(...foot), { colors: OAK, light: 0.34, lead: 5 })
  }
  cut(ellipse(at(x), at(y), at(size), at(size), 36), {
    colors: IRON,
    light: 0.5,
    cut: fan(at(x), at(y), 18),
    lead: 6,
  })
  cut(ellipse(at(x), at(y), at(size * 0.86), at(size * 0.86), 36), {
    colors: OAK,
    light: 0.6,
    unlit: 0.66,
    cut: upright(at(size * 0.3)),
    lead: 5,
  })
  sleeper(cut, x, y - size * 0.2, size * 0.9)
}

/** The oldest of them, with a light in it. All of the cellar sleeps as long as it does. */
const greatCask = (cut: Cutter) => {
  const { x, y, size } = GREAT
  const disc = (part: number) =>
    ellipse(at(x), at(y), at(size * part), at(size * part), 64)
  cut(disc(1.1), {
    colors: STONE,
    light: 0.5,
    cut: fan(at(x), at(y), 30),
    lead: 7,
  })
  cut(disc(1), {
    colors: IRON,
    light: 0.5,
    cut: fan(at(x), at(y), 20),
    lead: 6,
  })
  cut(disc(0.92), {
    colors: ["#e07a2c", "#f09038", "#d06a30", "#f8a848"],
    light: (px, py) =>
      0.54 +
      0.38 *
        Math.exp(-((px - at(x)) ** 2 + (py - at(y + 1)) ** 2) / at(5) ** 2),
    unlit: 0.5,
    shines: true,
    // Staves, each sawn through somewhere else
    cut: (px, py) => {
      const stave = Math.floor((px - at(x)) / 96 + 0.5)
      return (
        (stave + 20) * 9 + Math.floor((py + ((stave + 20) % 3) * 130) / 400)
      )
    },
    lead: 6,
    inner: 4.4,
  })
  // A board holds the staves together, as it does on every old cask.
  slab(cut, [x - size * 0.9, y + 4.1, x + size * 0.9, y + 4.9], {
    colors: OAK,
    light: 0.5,
    cut: upright(210),
    lead: 5,
  })
  sleeper(cut, x, 19.9, size, 0.38)
}

/** Ribs of a vault, which spring from the wall and meet over the middle. */
const rib = (
  cut: Cutter,
  from: number,
  foot: number,
  to: number,
  top: number,
) =>
  beam(
    cut,
    [from, foot, from, top + 4, from + (to - from) * 0.3, top + 1.4, to, top],
    [17, 17, 14, 11],
    { colors: STONE, light: 0.42, cut: level(110), lead: 5 },
  )

/** A cellar where everything that was ever put by is still asleep. */
export const cellarBend: Character = {
  hues: {
    wall: NIGHT,
    column: STONE,
    niche: ["#34608a", "#3c6a94"],
    deep: ["#142c4c", "#183456"],
  },
  stone: ["#3a3a66", "#443f70", "#33345c", "#4c4678"],
  window: null,
  windowsAt: [
    { x: 41.2, y: 9 },
    { x: 58.2, y: 9 },
  ],
  shine: { x: at(GREAT.x), y: at(GREAT.y) },
  sun: { x: at(GREAT.x), y: at(8) },
  hasNave: false,
  hasSlabs: false,
  back(cut) {
    slab(cut, [0, 0, 64, 35], {
      colors: NIGHT,
      light: byCask,
      unlit: 0.66,
      cut: bricks(168, 96, 5),
      inner: 2.6,
    })
    for (const [from, foot, to, top] of [
      [1.6, 14, 9, 4],
      [14.6, 13, 21, 1],
      [29.9, 11, 21, 1],
      [29.9, 11, 38, 1],
    ])
      rib(cut, from, foot, to, top)
    for (const one of CASKS) cask(cut, one)
    greatCask(cut)
    // What drips from the tap is not lost.
    slab(cut, [43.9, 33.2, 45.4, 34], {
      colors: IRON,
      light: 0.6,
      cut: upright(30),
      lead: 4,
    })
    mouse(cut, at(46.3), at(34), -1)
    mouse(cut, at(53.6), at(34), 1)
  },
}
