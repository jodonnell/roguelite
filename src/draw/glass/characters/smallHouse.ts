import { fan } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab } from "./tools"

const PAPER = ["#6c5c94", "#7868a0", "#625288", "#7a6090"]
const TIMBER = ["#7c5a48", "#8a6652", "#6e4e3e"]
const LAMP = { x: 25.4, y: 7.4 }

/** Wallpaper, from behind and from close up: its flowers are as large as cartwheels. */
const paper = (x: number, y: number) => {
  const row = Math.floor(y / 118)
  const column = Math.floor((x + (row % 2) * 80) / 160)
  const inX = x + (row % 2) * 80 - column * 160 - 80
  const inY = y - row * 118 - 59
  const far = Math.hypot(inX, inY * 1.1)
  const petal = Math.floor((Math.atan2(inY, inX) / (Math.PI * 2) + 1) * 5)
  return (
    (row * 40 + column + 60) * 12 + (far < 15 ? 0 : far < 44 ? 1 + petal : 7)
  )
}

const reel = (cut: Cutter, x: number, y: number) => {
  for (const v of [0, 1.5]) {
    slab(cut, [x, y - 0.28 - v, x + 1.7, y - v], {
      colors: TIMBER,
      light: 0.52,
    })
  }
  slab(cut, [x + 0.24, y - 1.5, x + 1.46, y - 0.28], {
    colors: ["#4c8c84", "#589a92", "#427c76"],
    light: 0.5,
    unlit: 0.8,
    cut: (px, py) => Math.floor((py + px * 0.16) / 11),
    lead: 4.4,
    inner: 1.7,
  })
}

/** Where the small house is kept: behind the skirting, among what has rolled there. */
export const smallHouse: Character = {
  hues: { wall: PAPER, column: TIMBER, niche: PAPER, deep: ["#2c2248"] },
  stone: ["#6a5058", "#745a62", "#5e464e", "#7c626a"],
  stoneCut: level(48),
  window: null,
  shine: { x: at(LAMP.x), y: at(LAMP.y) },
  sun: { x: at(26), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  back(cut) {
    slab(cut, [0, 0, 32, 18], {
      colors: PAPER,
      light: glow(LAMP.x, LAMP.y, 11, 0.3, 0.6),
      unlit: 0.8,
      cut: paper,
      lead: 4.4,
      inner: 2.4,
    })
    for (const x of [0.9, 23.6]) {
      slab(cut, [x, 0, x + 0.8, 18], {
        colors: TIMBER,
        light: 0.44,
        unlit: 0.8,
        cut: level(150),
      })
    }
    // A match for a lamp, in a thimble
    beam(cut, [LAMP.x, 9.4, LAMP.x + 0.1, 7.8], 6, {
      colors: ["#e8d0a0"],
      light: 0.56,
    })
    cut(
      cells(
        LAMP.x + 0.1,
        6.5,
        LAMP.x + 0.42,
        7.3,
        LAMP.x + 0.1,
        7.9,
        LAMP.x - 0.22,
        7.3,
      ),
      {
        colors: ["#ffd880", "#ffe8b0"],
        light: 0.88,
        unlit: 0.9,
        shines: true,
        cut: (_, y) => (y > at(7.3) ? 0 : 1),
        lead: 4.4,
        inner: 1.8,
      },
    )
    cut(
      cells(
        LAMP.x - 0.6,
        9.2,
        LAMP.x + 0.7,
        9.2,
        LAMP.x + 0.86,
        10.3,
        LAMP.x - 0.76,
        10.3,
      ),
      {
        colors: ["#8c94b8", "#9ca4c6"],
        light: 0.54,
        cut: (x, y) =>
          Math.floor(y / 17) * 9 +
          Math.floor((x + Math.floor(y / 17) * 8) / 16),
        lead: 4.6,
        inner: 1.7,
      },
    )
    slab(cut, [LAMP.x - 1.4, 10.3, LAMP.x + 1.5, 10.62], {
      colors: TIMBER,
      light: 0.5,
    })
    reel(cut, 28.6, 10.62)
    slab(cut, [28.3, 10.62, 30.8, 10.94], { colors: TIMBER, light: 0.5 })
    // A pin as long as a lance, and a crumb that is somebody's winter
    beam(cut, [29.9, 4.9, 28.1, 8.6], [3, 2], {
      colors: ["#a8b0cc"],
      light: 0.58,
    })
    cut(ellipse(at(29.95), at(4.8), 17, 17, 20), {
      colors: ["#4c9cc0"],
      light: 0.66,
      cut: fan(at(29.9), at(4.7), 4),
      lead: 4,
      inner: 1.6,
    })
    // What the house stands on is a book.
    slab(cut, [1, 13.9, 23.2, 14.2], { colors: ["#8c4c6c"], light: 0.5 })
    for (const i of range(0, 11)) {
      const x = 2 + scatter(i, 3) * 20
      const y = 2.2 + scatter(i, 4) * 1.6
      cut(cells(x, y, x + 0.12, y + 0.16, x, y + 0.32, x - 0.12, y + 0.16), {
        colors: ["#d8c890"],
        light: 0.6,
        lead: 2.6,
      })
    }
  },
}
