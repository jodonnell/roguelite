import { bricks } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

const RUBBLE = ["#5c566e", "#665f7a", "#524c62", "#6c6270"]
const TIMBER = ["#7c5a48", "#8a6652", "#6e4e3e"]
const FIRE = { x: 15.6, y: 8.4 }

/** One stroke for each week, by somebody who has nothing else to write with. */
const tally = (cut: Cutter, x: number, y: number, count: number) => {
  for (const i of range(0, count - 1)) {
    const u = x + i * 0.17 + Math.floor(i / 4) * 0.22
    const by = scatter(i, Math.round(x * 3 + y)) * 0.06
    beam(cut, [u, y, u + by, y + 0.44], 2.4, {
      colors: ["#c8bcd8"],
      light: 0.56,
      lead: 2,
    })
  }
  for (const i of range(0, Math.floor(count / 4) - 1)) {
    const u = x + i * 0.9 - 0.08
    beam(cut, [u, y + 0.34, u + 0.68, y + 0.12], 2.2, {
      colors: ["#c8bcd8"],
      light: 0.56,
      lead: 2,
    })
  }
}

/** A drawing of the family, with everybody who hasn't found him. */
const drawing = (cut: Cutter, x: number, y: number) => {
  slab(cut, [x, y, x + 2.1, y + 1.5], {
    colors: ["#d0c0a0", "#dcccae"],
    light: 0.54,
    cut: (px) => Math.floor(px / 60),
    lead: 4.4,
    inner: 1.6,
  })
  for (const [u, h] of [
    [0.4, 0.62],
    [0.86, 0.84],
    [1.3, 0.5],
    [1.72, 0.74],
  ]) {
    beam(cut, [x + u, y + 1.3, x + u, y + 1.3 - h], 3, {
      colors: ["#5c3c68"],
      light: 0.4,
      lead: 2,
    })
    cut(ellipse(at(x + u), at(y + 1.2 - h), 8, 8, 12), {
      colors: ["#5c3c68"],
      light: 0.42,
      lead: 2.4,
    })
  }
}

/** The inside of a wall, where somebody has lived for longer than was planned. */
export const otherSide: Character = {
  hues: { wall: RUBBLE, column: TIMBER, niche: RUBBLE, deep: ["#28223c"] },
  stone: ["#544e6a", "#5e5876", "#4a445e", "#665e7c"],
  stoneCut: bricks(96, 48, 5),
  window: null,
  shine: { x: at(FIRE.x), y: at(FIRE.y) },
  sun: { x: at(15), y: -400 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  boards: TIMBER,
  back(cut) {
    slab(cut, [0, 0, 32, 18], {
      colors: RUBBLE,
      light: glow(FIRE.x, FIRE.y, 8, 0.28, 0.6),
      unlit: 0.8,
      cut: bricks(74, 40, 2),
      lead: 4.4,
      inner: 2.4,
    })
    // A chandelier of spoons, with one candle that is worth it
    beam(cut, [15.6, 2, 15.6, 5.2], 3, { colors: ["#a88c5c"], light: 0.5 })
    for (const i of range(-3, 3)) {
      const x = 15.6 + i * 0.52
      beam(cut, [15.6, 5.1, x, 5.7], 2.4, { colors: ["#a88c5c"], light: 0.5 })
      beam(cut, [x, 5.7, x, 6.5], 2.6, { colors: ["#98a0c0"], light: 0.54 })
      cut(ellipse(at(x), at(6.7), 9, 14, 14), {
        colors: ["#a8b0cc"],
        light: 0.6,
        lead: 3,
      })
    }
    cut(cells(15.6, 4, 15.86, 4.6, 15.6, 5, 15.34, 4.6), {
      colors: ["#ffd880", "#ffe8b0"],
      light: 0.88,
      unlit: 0.9,
      shines: true,
      cut: (_, y) => (y > at(4.6) ? 0 : 1),
      lead: 4,
      inner: 1.6,
    })
    // His bed is a drawer, and the blanket was once a flag.
    slab(cut, [22.2, 11.5, 26.6, 12.9], {
      colors: TIMBER,
      light: 0.48,
      cut: (x) => Math.floor(x / 88),
      inner: 2,
    })
    cut(cells(22.4, 11.5, 22.8, 10.9, 25, 11, 26.2, 10.8, 26.4, 11.5), {
      colors: ["#4c7cac", "#c8b070", "#4c7cac"],
      light: 0.52,
      cut: (x) => Math.floor(x / 60),
      lead: 4.6,
      inner: 2,
    })
    for (const x of [24.4]) {
      cut(ellipse(at(x), at(12.2), 9, 9, 12), {
        colors: ["#c8a860"],
        light: 0.6,
        lead: 3,
      })
    }
    tally(cut, 21.4, 8.4, 20)
    tally(cut, 21.8, 9.2, 16)
    tally(cut, 5.8, 10.2, 12)
    tally(cut, 8.2, 8, 8)
    drawing(cut, 16.2, 8)
    // A periscope, to see whether they are still looking
    beam(cut, [9.6, 10.9, 9.6, 8.2, 9.2, 6.8, 9.2, 4.2], 10, {
      colors: ["#9c7c4c", "#ac8c58"],
      light: 0.52,
      cut: (_, y) => Math.floor(y / 52),
      inner: 2,
    })
    cut(ellipse(at(9.9), at(9.1), 14, 14, 16), {
      colors: ["#a8dcf0"],
      light: 0.72,
      lead: 4,
    })
  },
}
