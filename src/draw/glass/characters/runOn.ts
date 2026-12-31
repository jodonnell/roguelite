import { fan, shards, strips } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

const PAPER = ["#7c6c50", "#87765a", "#716248", "#8f7d5e"]
const WORDS = ["#2c3a7c", "#34428a"]
const GOLD = ["#c89a44", "#d6aa52", "#b88a3c"]
/** The full stop that the line never got to. */
const STOP = { x: 47, y: 7.4, r: 3.7 }
/** From where to where each of its three pages goes. */
const PAGES = [
  [5, 32.6],
  [33.4, 62.6],
  [63.4, 91],
] as const

const light = (x: number, y: number) =>
  Math.max(
    glow(STOP.x, STOP.y, 13, 0.3, 0.56)(x, y),
    glow(12, 9, 9, 0.3, 0.44)(x, y),
    glow(84, 9, 9, 0.3, 0.44)(x, y),
  )

/** One line of it, which never comes to an end: words of a few round letters. */
const written = (
  cut: Cutter,
  row: number,
  [left, right]: readonly number[],
) => {
  const ink = { colors: WORDS, light: 0.5, unlit: 0.8, lead: 2 }
  let x = left + 1.3 + scatter(row, left) * 0.7
  for (let word = 0; x < right - 2.4; word += 1) {
    const letters = 3 + Math.floor(scatter(word + row * 9, 5) * 4)
    const to = Math.min(right - 1.1, x + letters * 0.42)
    const isByStop =
      Math.hypot((x + to) / 2 - STOP.x, row - STOP.y) < STOP.r + 1.7
    if (!isByStop) {
      const wavy = range(0, Math.round((to - x) / 0.21)).flatMap((i) => [
        x + i * 0.21,
        row + (i % 2 ? -0.17 : 0.13),
      ])
      beam(cut, wavy, 5.5, ink)
      // Some letters reach up, and some down.
      const [a, b] = [x + 0.21, x + 0.63]
      if (word % 2 === 0) beam(cut, [a, row, a + 0.08, row - 0.6], 5, ink)
      if (word % 3 === 0) beam(cut, [b, row, b - 0.12, row + 0.55], 5, ink)
    }
    x = to + 0.7
  }
}

/** The first letter of a page: a stem that has grown a leaf, and goes round itself. */
const initial = (cut: Cutter, x: number, y: number, way: number) => {
  slab(cut, [x - 2, y - 2.3, x + 2, y + 2.3], {
    colors: ["#2f5a56", "#376660", "#284e4c"],
    light: 0.44,
    cut: shards(90, 3),
    lead: 7,
  })
  const turned = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? y + value : x + way * value))
  const gold = { colors: GOLD, light: 0.6, lead: 5 }
  beam(
    cut,
    turned([-1, 1.7, -0.95, 0.3, -1.05, -1, -0.7, -1.75]),
    [12, 16, 13, 6],
    gold,
  )
  beam(
    cut,
    turned([
      -0.9, -0.5, 0.2, -1.4, 1.2, -0.6, 1.05, 0.7, 0.1, 1.2, -0.25, 0.35, 0.4,
      0.05,
    ]),
    [6, 13, 17, 15, 11, 7, 3],
    gold,
  )
}

/** Three pages that hang side by side, and one line that is written over all of them. */
export const runOn: Character = {
  hues: {
    wall: ["#2a3438", "#303c40", "#242e32"],
    column: ["#4c5a58", "#566462"],
    niche: ["#36464a", "#3e4e50"],
    deep: ["#182024", "#1e272b"],
  },
  stone: ["#30414a", "#384a52", "#293942", "#42525a"],
  window: null,
  shine: { x: at(STOP.x), y: at(STOP.y) },
  sun: { x: at(STOP.x), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  windowsAt: [],
  boards: ["#c0a46c", "#ccb078", "#b49860"],
  back(cut) {
    for (const [i, [left, right]] of PAGES.entries()) {
      // Each is a little uneven at its foot, where it curls up.
      cut(
        cells(
          left,
          1,
          right,
          1,
          right,
          15.2,
          (left + right) / 2,
          15.6,
          left,
          15.2,
        ),
        {
          colors: PAPER,
          light,
          unlit: 0.8,
          cut: shards(380, i + 2),
          lead: 8,
          inner: 1.6,
        },
      )
      for (const row of range(2.7, 14.6, 2.1)) written(cut, row, [left, right])
      const isLast = i === 2
      initial(
        cut,
        isLast ? right - 4 : left + 4,
        i === 1 ? 11 : 9.6,
        isLast ? -1 : 1,
      )
    }
    // They are sewn to each other.
    for (const x of [33, 63]) {
      slab(cut, [x - 0.4, 0.8, x + 0.4, 16], {
        colors: ["#22282e", "#282f35"],
        light: 0.34,
        cut: strips(Math.PI / 2, 80),
        lead: 6,
      })
      for (const y of range(1.8, 15, 1.5)) {
        beam(cut, [x - 0.75, y + 0.2, x + 0.75, y - 0.2], 5, {
          colors: GOLD,
          light: 0.5,
          lead: 3.4,
        })
      }
    }
    // Two lines rule off each margin: the ink comes no further.
    for (const x of [5, 5.32, 90.68, 91]) {
      beam(cut, [x, 1, x, 15.8], 4, {
        colors: ["#86b0c8"],
        light: 0.6,
        lead: 3,
      })
    }
    const [x, y, r] = [STOP.x, STOP.y, STOP.r].map(at)
    cut(ellipse(x, y, r + 26, r + 26, 40), {
      colors: GOLD,
      light: 0.55,
      cut: fan(x, y, 20),
      lead: 8,
      inner: 3,
    })
    cut(ellipse(x, y, r, r, 40), {
      colors: ["#5a74c8", "#6e8ad8", "#4c62b4", "#88a4e4", "#7a68c0"],
      light: glow(STOP.x + 0.8, STOP.y - 0.9, 4, 0.62, 1),
      unlit: 0.42,
      shines: true,
      cut: fan(x, y, 12, [at(1.3), at(2.6)]),
      lead: 7,
    })
    cut(ellipse(x, y, at(0.95), at(0.95), 24), {
      colors: ["#ffe09a", "#fff0c0"],
      light: 1,
      unlit: 0.5,
      shines: true,
      cut: fan(x, y, 5),
      lead: 5,
    })
  },
}
