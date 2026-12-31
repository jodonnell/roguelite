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

/** What the shelves are built into: posts from the floor to the stairs. */
const post = (cut: Cutter, x: number) => {
  const top = ceilingAt(Math.floor(x))
  board(cut, [x, top, 0.42, 16 - top], DARK)
}

export const jarPantry: Character = {
  hues: {
    wall: ["#28344e", "#2c3a56", "#243048", "#303c50"],
    column: ["#4a4a66", "#54506c"],
    niche: ["#34466a", "#3a4c66"],
    deep: ["#1c2440", "#202846"],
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
      colors: ["#2a3a58", "#304262", "#263450", "#344460"],
      light: (x, y) =>
        0.25 +
        0.26 *
          Math.exp(-((x - JAR) ** 2 / 200000 + (y - at(11)) ** 2 / 160000)),
      unlit: 0.62,
      cut: bricks(84, 84, 2),
      inner: 2.4,
    })
    // A glow round the storm
    cut(ellipse(JAR, at(12), at(5.6), at(4.9), 40), {
      colors: ["#4a5c9c", "#5468a8", "#42548e", "#6070b0"],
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
    oldJars(cut, 2.2, 9.6, 15.98)
    oldJars(cut, 6.3, 9.8, 12.98)
    for (const [from, y] of [
      [25, 13],
      [26, 10],
      [25, 7],
      [26, 4],
    ]) {
      shelf(cut, from, 31, y, WOOD)
    }
    oldJars(cut, 25.3, 30.6, 15.98)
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
          light: 0.38,
        })
      }
      board(cut, [from - 0.12, top, 3.24, 0.34], { ...WOOD, light: 0.56 })
      board(cut, [from, y - 0.3, 3, 0.3], { ...WOOD, light: 0.48 })
    }
    beam(cut, [-2, 6.9 + 0.42, 19, 0.35], 0.36, { ...WOOD, light: 0.54 })
  },
}
