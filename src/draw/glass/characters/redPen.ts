import { bricks, fan, shards } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import { scatter } from "../noise"
import type { Character } from "./character"
import { bookcase, OAK, pile } from "./library"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const LAMP = { x: 18, y: 24.5 }
const byLamp = glow(LAMP.x, LAMP.y, 17, 0.24, 0.6)
const PAPER = ["#8a7f70", "#94897a", "#807668", "#9a8e7a"]

/** Lines that nobody can read, and that are all wrong. */
const writing = (
  cut: Cutter,
  [left, right]: readonly [number, number],
  rows: readonly number[],
) => {
  for (const row of rows) {
    let x = left + scatter(row, 3) * 0.8
    for (let word = 0; x < right - 1; word += 1) {
      const wide = 0.7 + scatter(word + row * 9, 5) * 1.7
      const to = Math.min(right, x + wide)
      beam(cut, [x, row, (x + to) / 2, row - 0.12, to, row], [6, 9, 5], {
        colors: ["#3c3654", "#463e5e"],
        light: 0.44,
        lead: 2.6,
      })
      x = to + 0.45
    }
  }
}

/** The Proofreader's Study: one page for a wall, and a tower of what comes next. */
export const redPen: Character = {
  hues: {
    wall: ["#33314e", "#3b3858", "#2d2c48", "#443e5c"],
    column: ["#54506c", "#5e5a76"],
    niche: ["#3e3a5c", "#484466"],
    deep: ["#1f1d32", "#25233a"],
  },
  stone: ["#30344e", "#383c58", "#2a2e46", "#40425e"],
  window: null,
  shine: { x: at(47), y: at(10.5) },
  sun: { x: at(47), y: -400 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 64, 34], {
      colors: ["#34355a", "#3c3c62", "#2f3052", "#464266"],
      light: byLamp,
      unlit: 0.62,
      cut: bricks(140, 70, 4),
      inner: 2.4,
    })
    // The page, pinned up, with a corner turned down
    cut(cells(4, 20.6, 32, 20.6, 34.4, 23, 34.4, 33.4, 4, 33.4), {
      colors: PAPER,
      light: glow(LAMP.x, LAMP.y, 13, 0.36, 0.58),
      unlit: 0.62,
      cut: shards(300, 2),
      lead: 6,
      inner: 2,
    })
    cut(cells(32, 20.6, 34.4, 23, 32, 23), { colors: ["#a89c84"], light: 0.6 })
    writing(cut, [6, 32], range(23.6, 32, 1.4))
    // Steps to it are drawers that were left open
    for (const [left, right, row] of [
      [9, 15, 31],
      [17, 24, 28],
      [26, 32, 31],
    ]) {
      slab(cut, [left, row, right, row + 0.85], {
        colors: OAK,
        light: 0.52,
        cut: upright(140),
      })
      cut(ellipse(at((left + right) / 2), at(row + 0.56), 13, 8), {
        colors: ["#d8a848"],
        light: 0.6,
        lead: 3,
      })
      for (const x of [left + 0.6, right - 0.6]) {
        beam(cut, [x, row + 0.85, x, 34], 9, { colors: OAK, cut: level(110) })
      }
    }
    // The tower: a window like a drop of ink, and cases from top to bottom
    cut(
      cells(
        47,
        3.6,
        49.4,
        8.6,
        50.2,
        11.4,
        49,
        13.8,
        47,
        14.6,
        45,
        13.8,
        43.8,
        11.4,
        44.6,
        8.6,
      ),
      {
        colors: ["#5670b8", "#6482c4", "#4c64ac", "#7a94cc"],
        light: glow(47, 11, 4, 0.66, 1),
        unlit: 0.4,
        shines: true,
        isSoft: true,
        cut: fan(at(47), at(11), 11, [at(1.3), at(2.7)]),
        lead: 7,
      },
    )
    cut(ellipse(at(46.2), at(11.4), at(0.7), at(1)), {
      colors: ["#e8f0ff"],
      light: 1,
      unlit: 0.5,
      shines: true,
      lead: 4,
    })
    for (const [left, right, row, foot, seed] of [
      [38, 44, 31, 34, 3],
      [47, 53, 28, 34, 11],
      [38, 44, 25, 28, 19],
      [47, 57, 22, 25, 27],
      [38, 44, 19, 22, 35],
      [47, 53, 16, 19, 43],
      [38, 44, 13, 16, 51],
      [47, 53, 10, 13, 59],
    ])
      bookcase(cut, [left, row, right, foot], foot - row > 4 ? [31] : [], seed)
    // The cases stand on posts, or on each other
    for (const [x, from, to] of [
      [38.5, 16.4, 34],
      [43.5, 28.3, 34],
      [43.5, 16.4, 25],
      [47.6, 13.4, 28],
      [52.5, 13.4, 28],
      [56.5, 25.3, 34],
    ])
      beam(cut, [x, from, x, to], 9, { colors: OAK, cut: level(100) })
    pile(cut, [41, 7, 47, 8], 4)
    for (const x of [41.6, 43.4]) beam(cut, [x, 8, x, 13], 8, { colors: OAK })
    pile(cut, [45, 4, 49, 4.7], 1)
    for (const x of [45.4, 48.6]) beam(cut, [x, 0, x, 4.1], 6, { colors: OAK })
  },
  front(cut) {
    // An inkwell that is large enough to fall into, with round shoulders and a round
    // stopper, so that nobody tries to land on it
    cut(ellipse(at(59.6), at(30.9), 34, 40, 20), {
      colors: ["#8a6a3c"],
      light: 0.4,
      lead: 5,
    })
    cut(
      cells(
        57.6,
        34,
        57.2,
        32.6,
        58.2,
        31.7,
        59.6,
        31.3,
        61,
        31.7,
        62,
        32.6,
        61.6,
        34,
      ),
      {
        colors: ["#3c4c86", "#445694", "#35447a"],
        light: 0.4,
        unlit: 0.5,
        isSoft: true,
        cut: upright(60),
        lead: 6,
      },
    )
  },
}
