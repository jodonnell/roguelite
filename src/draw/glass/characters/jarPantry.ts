import { scatter } from "../noise"
import { bricks, fan, shards } from "../cuts"
import { box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, shelf } from "./joinery"

const WOOD = { colors: ["#6a4250", "#744a50", "#5e3a4c", "#7c5458"] }
const DARK = { colors: ["#3e2840", "#462c44", "#37243c"], light: 0.32 }
const JAM = ["#8a3a5c", "#96603a", "#4c7a5a", "#5a4a8c", "#3e6c86"]
const JAR = at(19.5)
/** So thick are the stairs over the pantry. */
const TREAD = 1.3

/** The underside of the stairs: from the left to the right, one step up in three cells. */
const ceilingAt = (column: number) =>
  1 + Math.max(0, Math.ceil((22 - column) / 3))

/** Small ones at the back of a shelf, which nobody can reach. */
const oldJars = (cut: Cutter, from: number, to: number, y: number) => {
  for (let x = from, i = 0; x < to; x += 0.86, i += 1) {
    const high = 34 + scatter(i, y) * 26
    const wide = 32 + scatter(i, y + 1) * 10
    cut(box(at(x), at(y) - high, wide, high), {
      colors: [JAM[Math.floor(scatter(i, y + 2) * JAM.length)]],
      light: 0.4,
      unlit: 0.62,
      cut: (_, row) => (row < at(y) - high * 0.72 ? 1 : 0),
      lead: 4,
    })
    cut(box(at(x) - 3, at(y) - high - 9, wide + 6, 11), {
      colors: ["#8c7a5c"],
      light: 0.42,
      lead: 3.4,
    })
  }
}

/** What was put up in a jar: how its glass is colored, and what is in there. */
type Preserve = Readonly<{
  glass: readonly string[]
  /** Around the middle of the jar, where it is 1 wide to each side. */
  paint: (
    disc: (x: number, y: number, a: number, b: number, glass: Shown) => void,
    form: (points: readonly number[], glass: Shown) => void,
  ) => void
}>
type Shown = Readonly<{ colors: readonly string[]; light: number }>

const PRESERVES = {
  /** The summer, with all of its field */
  summer: {
    glass: ["#3aa0dc", "#4cb0e8"],
    paint(disc, form) {
      disc(0.2, -0.3, 0.34, 0.34, { colors: ["#ffcc4a"], light: 1.15 })
      form([-0.8, 0.34, -0.1, 0.14, 0.8, 0.44, 0.8, 1, -0.8, 1], {
        colors: ["#58b848"],
        light: 0.9,
      })
    },
  },
  /** A good laugh, which is all mouth */
  laugh: {
    glass: ["#d8609c", "#e470a8"],
    paint(_, form) {
      form([-0.62, -0.1, 0.62, -0.1, 0.5, 0.38, 0, 0.66, -0.5, 0.38], {
        colors: ["#4a1454"],
        light: 0.5,
      })
      form([-0.5, -0.08, 0.5, -0.08, 0.42, 0.14, -0.42, 0.14], {
        colors: ["#ffe8d0"],
        light: 0.95,
      })
    },
  },
  /** One night, with most of its moon */
  night: {
    glass: ["#5a48c8", "#6654d4"],
    paint(disc) {
      disc(-0.06, 0, 0.42, 0.42, { colors: ["#ffe6a8"], light: 1.05 })
      disc(0.16, -0.12, 0.34, 0.34, { colors: ["#5a48c8"], light: 0.7 })
    },
  },
  /** Somebody who likes it in there */
  fish: {
    glass: ["#1ea098", "#2cb0a6"],
    paint(disc, form) {
      form([0.2, 0.2, 0.68, -0.1, 0.58, 0.2, 0.68, 0.52], {
        colors: ["#f08a34"],
        light: 0.95,
      })
      disc(-0.12, 0.2, 0.42, 0.26, { colors: ["#ff9c40"], light: 1 })
      disc(-0.34, 0.14, 0.06, 0.06, { colors: ["#1c1440"], light: 0.2 })
    },
  },
} satisfies Record<string, Preserve>

/** One that is worth a look: so high in cells, with its foot on a shelf. */
const jar = (
  cut: Cutter,
  name: keyof typeof PRESERVES,
  x: number,
  foot: number,
  high: number,
) => {
  const { glass, paint }: Preserve = PRESERVES[name]
  const half = high * 0.37
  const place = (points: readonly number[]) =>
    cells(
      points.map((value, i) =>
        i % 2 ? foot - high * 0.44 + value * half : x + value * half,
      ),
    )
  cut(
    place([
      -0.88, 1.18, -1, 0.9, -1, -0.66, -0.7, -1, 0.7, -1, 1, -0.66, 1, 0.9,
      0.88, 1.18,
    ]),
    {
      colors: glass,
      light: 0.72,
      unlit: 0.5,
      cut: (px) => (px > at(x + half * 0.62) ? 1 : 0),
      lead: 6,
    },
  )
  const inside = { unlit: 0.5, shines: true, lead: 4, inner: 2.4 }
  paint(
    (cx, cy, a, b, shown) =>
      cut(
        ellipse(
          at(x + cx * half),
          at(foot - high * 0.44 + cy * half),
          at(a * half),
          at(b * half),
        ),
        { ...inside, ...shown },
      ),
    (points, shown) => cut(place(points), { ...inside, ...shown }),
  )
  // A cap of cloth, tied on, and no letter on any of them
  cut(
    place([
      -0.98, -0.86, -0.72, -1.14, -0.66, -1.4, 0, -1.5, 0.66, -1.4, 0.72, -1.14,
      0.98, -0.86, 0.5, -0.94, 0, -0.84, -0.5, -0.94,
    ]),
    {
      colors: ["#c89060", "#d49c6a"],
      light: 0.58,
      unlit: 0.6,
      cut: (px) => Math.floor((px - at(x)) / 26 + 0.5),
      isSoft: true,
      lead: 5,
    },
  )
}

/** What the shelves are built into: posts from the floor to the stairs. */
const post = (cut: Cutter, x: number) => {
  const top = ceilingAt(Math.floor(x))
  board(cut, [x, top, 0.42, 16 - top], DARK)
}

export const jarPantry: Character = {
  hues: {
    wall: ["#1c5c68", "#226874", "#18525e", "#2a7280"],
    column: ["#3a7c88", "#448692"],
    niche: ["#266a78", "#2e7482"],
    deep: ["#103840", "#14424a"],
  },
  stone: ["#5c3c4c", "#664450", "#523648", "#6e4a50"],
  stoneCut: bricks(180, 60, 9),
  window: null,
  shine: { x: JAR, y: at(11.5) },
  sun: { x: JAR, y: -260 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    // Whitewash up to the height of a hand, and tiles over that
    cut(box(0, 0, at(32), at(16)), {
      colors: ["#168090", "#1e8c9c", "#107484", "#2898a8"],
      light: (x, y) =>
        0.34 +
        0.26 *
          Math.exp(-((x - JAR) ** 2 / 200000 + (y - at(11)) ** 2 / 160000)),
      unlit: 0.62,
      cut: bricks(84, 84, 2),
      inner: 2.4,
    })
    // A glow round the storm
    cut(ellipse(JAR, at(12), at(5.6), at(4.9), 40), {
      colors: ["#c8703c", "#d47c44", "#b86434", "#dc8a50"],
      light: 0.62,
      unlit: 0.7,
      shines: true,
      cut: fan(JAR, at(12), 17, [at(3.4), at(4.3)]),
      lead: 3,
    })
    for (const x of [1.6, 5.7, 10.2, 13.8, 24.6]) post(cut, x)
    for (const [from, to, y] of [
      [2, 10, 13],
      [6, 14, 10],
    ]) {
      shelf(cut, from, to, y, WOOD)
    }
    jar(cut, "summer", 3.9, 15.98, 2.5)
    jar(cut, "night", 7.9, 15.98, 2.1)
    oldJars(cut, 2.3, 5, 12.98)
    jar(cut, "fish", 8, 12.98, 2.3)
    jar(cut, "laugh", 8.7, 9.98, 2.5)
    oldJars(cut, 11.4, 13.6, 9.98)
    for (const [from, y] of [
      [25, 13],
      [26, 10],
      [25, 7],
      [26, 4],
    ]) {
      shelf(cut, from, 31, y, WOOD)
    }
    jar(cut, "laugh", 27.2, 15.98, 2.2)
    jar(cut, "fish", 29.9, 15.98, 1.9)
    oldJars(cut, 25.3, 27.2, 12.98)
    jar(cut, "night", 29, 12.98, 2.3)
    jar(cut, "summer", 27.7, 9.98, 2.3)
    oldJars(cut, 27.6, 30.4, 6.98)
    jar(cut, "fish", 29, 3.98, 2.2)
    // The board that the great jar stands on, and garlic from the stairs
    board(cut, [16.4, 15.7, 6.2, 0.3], { ...WOOD, light: 0.5 })
    for (const [x, long] of [
      [15.4, 1.5],
      [16.3, 2.3],
      [23.2, 1.9],
    ]) {
      const top = ceilingAt(Math.floor(x))
      beam(cut, [x, top, x, top + long], 0.09, DARK)
      for (let i = 0; i < 4; i += 1) {
        cut(
          ellipse(
            at(x) + (i % 2 ? 13 : -13),
            at(top + long) + i * 19 - 14,
            19,
            17,
            14,
          ),
          { colors: ["#9a8a8c", "#8a7a86"], light: 0.44, lead: 4 },
        )
      }
    }
  },
  front(cut) {
    // Over the stairs it is night, and nobody is up but the banisters.
    const dark = {
      colors: ["#1a1838", "#201c40", "#181a34"],
      light: 0.24,
      unlit: 0.8,
      cut: shards(130, 3),
      lead: 7,
    }
    const outline = Array.from({ length: 9 }, (_, i) => {
      const y = ceilingAt(i * 3 - 1) - TREAD
      return [i * 3 - 2, y, i * 3 + 1, y]
    }).flat()
    cut(cells([-2, -3, ...outline.slice(0, 32), 22, -3]), dark)
    for (let i = 0; i < 8; i += 1) {
      const from = i * 3 - 2
      const y = ceilingAt(i * 3 - 1)
      const top = y - TREAD
      for (const x of [from + 0.9, from + 2.3]) {
        board(cut, [x, top - 1.5 - (x - from) / 3, 0.2, 2.5], {
          colors: WOOD.colors,
          light: 0.2,
        })
      }
      board(cut, [from - 0.12, top, 3.24, 0.34], { ...WOOD, light: 0.3 })
      board(cut, [from, y - 0.3, 3, 0.3], { ...WOOD, light: 0.4 })
    }
    beam(cut, [-2, 6.9 + 0.42, 19, 0.35], 0.36, { ...WOOD, light: 0.28 })
  },
}
