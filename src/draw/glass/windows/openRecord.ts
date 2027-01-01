import { along } from "../brush"
import { bricks, fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

/** The pages, from the fold in the middle, over the sill. */
const PAGE = { wide: 340, top: -500, bottom: -76 } as const

/** The lamp over the book shines even while he writes, from the middle of the window. */
export const LAMPLIGHT = [
  { x: 0, y: -156 },
  { x: -30, y: -140 },
  { x: 30, y: -140 },
]

/** Where the arch begins to be round, and how far from there the niches are. */
const SPRING = -370
const ROUND = 376
/** One for each of those who came to fight here, over the book: they are all in it. */
const NICHES = Array.from({ length: 9 }, (_, i) => {
  const turn = Math.PI * (1.09 + (0.82 * i) / 8)
  return {
    x: Math.cos(turn) * ROUND,
    y: SPRING + Math.sin(turn) * ROUND,
    turn: turn + Math.PI / 2,
  }
})

const LINES = 9

/** Some points, turned and put there. */
const placed = (
  points: readonly number[],
  { x, y, turn }: Readonly<{ x: number; y: number; turn: number }>,
) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  const found: number[] = []
  for (let i = 0; i < points.length; i += 2) {
    found.push(x + points[i] * c - points[i + 1] * s)
    found.push(y + points[i] * s + points[i + 1] * c)
  }
  return found
}

/** A page that sags from the fold to its outer edge. */
const page = (side: 1 | -1) => {
  const { wide, top, bottom } = PAGE
  return [
    0,
    top + 26,
    side * 60,
    top - 4,
    side * 170,
    top - 10,
    side * wide,
    top + 8,
    side * wide,
    bottom + 4,
    side * 170,
    bottom - 12,
    side * 60,
    bottom - 4,
    0,
    bottom + 24,
  ]
}

/** The book in which all is written down, and over it those whom it is about. */
export const openRecord: Picture = {
  shape: "arch",
  width: 860,
  height: 800,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#3a4a9a", "#5a4aa8", "#345a9a", "#6a50a0"],
      light: (x, y) =>
        0.42 + 0.4 * Math.exp(-(x * x * 0.6 + (y + 560) ** 2) / 50000),
      cut: fan(0, -370, 18, [250, 330, 420]),
      lead: 8,
    })
    // A lamp over it, as it is always late here.
    cut(ellipse(0, -556, 66, 60), {
      colors: ["#ffd070", "#ffb84a", "#ffe09a"],
      light: 1.3,
      cut: fan(0, -556, 9, [28]),
      lead: 6,
    })
    for (const niche of NICHES) {
      cut(
        placed(
          [-31, 40, -31, -10, -24, -30, 0, -42, 24, -30, 31, -10, 31, 40],
          niche,
        ),
        { colors: ["#2c6a8a", "#2a5a90"], light: 0.6, lead: 6 },
      )
      cut(
        placed(
          [
            -19, 38, -17, 8, -8, 0, -11, -14, 0, -24, 11, -14, 8, 0, 17, 8, 19,
            38,
          ],
          niche,
        ),
        { colors: ["#c08ac0"], light: 0.72, lead: 4 },
      )
    }
    // The boards that it is bound in.
    const { wide, top, bottom } = PAGE
    cut(
      [
        -wide - 22,
        top + 30,
        -wide - 22,
        bottom + 30,
        0,
        bottom + 52,
        wide + 22,
        bottom + 30,
        wide + 22,
        top + 30,
        0,
        top + 40,
      ],
      {
        colors: ["#a8543a", "#8a3f58", "#b86a3a"],
        light: 0.72,
        cut: strips(Math.PI / 2, 92),
        lead: 7,
      },
    )
    for (const side of [-1, 1] as const) {
      cut(page(side), {
        // He is as pale as a page, and has to be the paler of the two.
        colors: side < 0 ? ["#e4b878", "#d8aa6a"] : ["#ecc488", "#dcb072"],
        light: (x) => 0.52 + 0.26 * (Math.abs(x) / wide),
        cut: bricks(170, 212, 0),
        lead: 7,
      })
      // What is written there can't be read from here, but it goes on and on.
      for (let i = 0; i < LINES; i += 1) {
        const y = top + 62 + i * 40
        const long = 0.62 + 0.34 * Math.abs(Math.sin(i * 2.3 + side))
        const from = side < 0 ? -wide + 34 : 40
        const to = from + (wide - 78) * long
        const wave = along([from, y, to, y], 14, (x, at, _, n) => [
          x,
          at + (n % 2 ? 4 : -4),
        ]).flat()
        cut(limb(wave, [3.6]), {
          colors: ["#4a58b8"],
          light: 0.62,
          lead: 0,
        })
      }
    }
    // The ribbon that shows how far it is.
    cut(
      limb(
        [0, top + 24, 5, top + 160, -5, bottom - 90, 4, bottom + 44],
        [8, 8, 8, 9],
      ),
      {
        colors: ["#4ab8a8", "#3a9a9a"],
        light: 0.95,
        cut: strips(0, 70),
        lead: 5,
      },
    )
  },
}
