import { fan } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

/** Cloth of all kinds, but dusty, as nobody has shaken this for years. */
const CLOTH = [
  "#8a5878",
  "#5c6c9c",
  "#94765c",
  "#5e806c",
  "#745a96",
  "#86606c",
  "#50688c",
]
const CURTAIN = ["#3a3a7c", "#424288", "#343470", "#4a4892"]
const LAMP = { x: 50.6, y: 7 }

/** Patches that are sewn on by a slightly drunk hand. */
const patches = (x: number, y: number) => {
  const by = y + Math.sin(x / 190) * 24
  const row = Math.floor(by / 74)
  const column = Math.floor((x + Math.sin(by / 90) * 16 + (row % 2) * 34) / 78)
  return Math.floor(scatter(column, row) * 7) + 7 * (column + 200 + row * 97)
}

/** Long folds from a rail that is too high up to be seen. */
const curtain = (x: number, y: number) =>
  Math.floor((x + Math.sin(y / 210 + x / 400) * 30) / 62) * 3 +
  Math.floor((y + scatter(Math.floor(x / 62), 1) * 300) / 330)

const star = (cut: Cutter, x: number, y: number, size: number) =>
  cut(
    range(0, 9).flatMap((i) => {
      const far = i % 2 ? size * 0.44 : size
      const turn = (i / 10) * Math.PI * 2 - Math.PI / 2
      return [at(x) + Math.cos(turn) * far, at(y) + Math.sin(turn) * far]
    }),
    { colors: ["#c8a868"], light: 0.6, unlit: 0.8, lead: 3.6 },
  )

/** A bear as large as a chapel. It has one eye left, and keeps it on the door. */
const bear = (cut: Cutter, x: number, y: number) => {
  const FUR = ["#7a5c60", "#86666a", "#6e5258"]
  const round = (u: number, v: number, a: number, b: number, light = 0.44) =>
    cut(ellipse(at(x + u), at(y + v), at(a), at(b), 30), {
      colors: FUR,
      light,
      unlit: 0.8,
      cut: fan(at(x + u), at(y + v), 9, [at(a * 0.55)]),
      lead: 5,
      inner: 2,
    })
  round(-1.5, -5.6, 0.75, 0.75)
  round(1.5, -5.6, 0.75, 0.75)
  round(0, -1.4, 2.3, 2.4)
  round(0, -4.4, 1.85, 1.65, 0.5)
  cut(ellipse(at(x), at(y - 3.9), at(0.8), at(0.6), 22), {
    colors: ["#b8987c"],
    light: 0.52,
    lead: 4,
  })
  cut(ellipse(at(x), at(y - 4.15), 14, 10, 14), {
    colors: ["#3c2848"],
    light: 0.4,
    lead: 3,
  })
  cut(ellipse(at(x - 0.72), at(y - 4.85), 11, 11, 14), {
    colors: ["#e8c070"],
    light: 0.72,
    lead: 4,
  })
  // Where the other was, there are stitches.
  beam(cut, [x + 0.5, y - 5.05, x + 0.94, y - 4.65], 2.4, {
    colors: FUR,
    lead: 2.4,
  })
  beam(cut, [x + 0.94, y - 5.05, x + 0.5, y - 4.65], 2.4, {
    colors: FUR,
    lead: 2.4,
  })
}

/** A bed that is all there is, as far as one can see. */
export const quiltHills: Character = {
  hues: {
    wall: CURTAIN,
    column: ["#4c4a8c"],
    niche: ["#3a3a74"],
    deep: ["#1c1a44"],
  },
  stone: CLOTH,
  stoneCut: patches,
  window: null,
  shine: { x: at(LAMP.x), y: at(LAMP.y) },
  sun: { x: at(50), y: -340 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  boards: ["#c890a8", "#8ca4d0"],
  back(cut) {
    slab(cut, [0, 0, 64, 18], {
      colors: CURTAIN,
      light: glow(LAMP.x, LAMP.y, 15, 0.3, 0.6),
      unlit: 0.8,
      cut: curtain,
      lead: 5,
      inner: 2.6,
    })
    for (const [x, y, size] of [
      [3, 4, 20],
      [8.6, 2.6, 15],
      [13.5, 5.2, 24],
      [21, 3, 18],
      [35, 2.4, 22],
      [38.6, 5.6, 15],
      [44, 3.4, 26],
      [55, 2.8, 18],
      [60, 4.4, 22],
    ]) {
      star(cut, x, y, size)
    }
    // Hills behind the hills
    for (const [x, y, w, h] of [
      [6, 14, 9, 4.6],
      [22, 13.6, 8, 6],
      [47, 13, 10, 5.4],
    ]) {
      const points = range(0, 14).flatMap((i) => {
        const part = i / 14
        return [
          x + (part - 0.5) * 2 * w,
          y - Math.sin(part * Math.PI) ** 0.8 * h,
        ]
      })
      cut(cells(...points), {
        colors: ["#4c4680", "#565090", "#443e74", "#5a4a7c"],
        light: 0.42,
        unlit: 0.8,
        cut: (px, py) => patches(px * 1.25, py * 1.25),
        lead: 4.4,
        inner: 2,
      })
    }
    bear(cut, 33.4, 12)
    // The head of the bed, by a carver who was paid by the hour
    for (const [i, x] of range(55.4, 63.6, 1.64).entries()) {
      const top = 3.6 + Math.abs(i - 2.5) * 0.35
      slab(cut, [x, top, x + 1.44, 9], {
        colors: ["#6a4a78", "#785686", "#5e406c"],
        light: 0.46,
        unlit: 0.8,
        cut: (_, y) => Math.floor(y / 84),
        lead: 5,
      })
      cut(ellipse(at(x + 0.72), at(top), 24, 24, 20), {
        colors: ["#a8824c", "#b89058"],
        light: 0.52,
        cut: fan(at(x + 0.72), at(top), 5),
        lead: 4.6,
        inner: 1.8,
      })
    }
  },
}
