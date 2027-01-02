import { bricks, fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab, upright } from "./tools"

const STEEL = ["#4c5c50", "#56685a", "#425246"]
const BRASS = ["#a88c50", "#b4985a", "#9a7e46"]
const PAPER = ["#dcc68c", "#e6d29a", "#d0b87c"]
const INK = { colors: ["#2c2a34"], light: 0.26, lead: 1.5 }
/** How long the words are in each line, before it thought better of it. */
const LINES = [
  [2, 1.4, 0.8, 2.4],
  [1.6, 3, 1.2],
  [0.9, 0.9, 2.2, 1.6],
  [3.2, 1.1],
]

export const writingMachine: Character = {
  hues: {
    wall: ["#36443a", "#3e4e42", "#2e3c32"],
    column: ["#7c7450", "#887e5a"],
    niche: ["#4e5e50", "#586858"],
    deep: ["#1e2820", "#242e26"],
  },
  stone: ["#364038", "#3e4a40", "#2e3830", "#465248"],
  window: null,
  shine: { x: at(16), y: at(5) },
  hasNave: false,
  hasSlabs: false,
  hasLamps: false,
  hasRoses: false,
  boards: ["#b89c60", "#c4a86c", "#ac9056"],
  back(cut) {
    slab(cut, [1, 0, 31, 17], {
      colors: ["#36483c", "#3e5244", "#2e4034"],
      light: glow(16, 6, 13, 0.24, 0.44),
      unlit: 0.62,
      cut: bricks(200, 110, 4),
      inner: 2.4,
    })
    // The letter, as far as it has got
    slab(cut, [7.4, 0, 24.6, 9.6], {
      colors: PAPER,
      light: glow(16, 3, 10, 0.24, 0.38),
      unlit: 0.56,
      cut: strips(Math.PI / 2, 74),
      inner: 1.6,
    })
    for (const [i, words] of LINES.entries()) {
      let x = 8.6 + (i === 0 ? 0 : 0.6)
      for (const word of words) {
        beam(cut, [x, 1.5 + i * 1.6, x + word, 1.5 + i * 1.6], 5, INK)
        x += word + 0.6
      }
    }
    // Everything after the third word was struck out.
    beam(cut, [13.6, 4.5, 17.4, 4.8], 3, INK)
    // The roller, and the wheels to turn it by
    slab(cut, [3.4, 8.8, 28.6, 10.2], {
      colors: STEEL,
      light: 0.5,
      cut: strips(Math.PI / 2, 26),
    })
    for (const x of [2.6, 29.4]) {
      cut(ellipse(at(x), at(9.5), at(0.95), at(1.25), 24), {
        colors: BRASS,
        light: 0.52,
        cut: fan(at(x), at(9.5), 14),
      })
    }
    // The basket of all the letters that it hasn't got to yet
    for (const i of range(0, 14)) {
      const turn = Math.PI * (0.06 + (0.88 * i) / 14)
      const [u, v] = [Math.cos(turn), -Math.sin(turn)]
      beam(cut, [16 + u * 2.4, 16.6 + v * 1.6, 16 + u * 8, 16.6 + v * 5.6], 5, {
        colors: STEEL,
        light: 0.46,
        lead: 4,
      })
      slab(
        cut,
        [
          16 + u * 8 - 0.28,
          16.6 + v * 5.6 - 0.28,
          16 + u * 8 + 0.28,
          16.6 + v * 5.6 + 0.28,
        ],
        { colors: BRASS, light: 0.62, lead: 3 },
      )
    }
    for (const side of [-1, 1]) {
      const x = (far: number) => 16 + side * far
      cut(cells(x(15), 10.6, x(11.6), 10.6, x(9.8), 16, x(15), 16), {
        colors: STEEL,
        light: 0.4,
        unlit: 0.68,
        cut: upright(86),
        lead: 6,
      })
      // The spools of the ribbon
      const [u, v] = [at(x(12.6)), at(12.2)]
      cut(ellipse(u, v, at(2.15), at(2.15), 36), {
        colors: BRASS,
        light: 0.5,
        cut: fan(u, v, 20),
        lead: 6,
      })
      // One is full of ink still, and the other has given all that it had.
      cut(ellipse(u, v, at(1.75), at(1.75), 32), {
        colors:
          side < 0
            ? ["#7a8cf4", "#9a7cec", "#68a4f8"]
            : ["#ffc45a", "#ffd680", "#f8a84e"],
        light: 0.9,
        unlit: 0.4,
        shines: true,
        cut: fan(u, v, 9, [at(0.9)]),
        lead: 5,
        inner: 3,
      })
      cut(ellipse(u, v, at(0.5), at(0.5), 16), {
        colors: STEEL,
        light: 0.5,
        cut: fan(u, v, 3),
        lead: 4,
      })
    }
    // The bell at the end of the line
    cut(ellipse(at(26.6), at(7.9), at(0.8), at(0.75), 20), {
      colors: BRASS,
      light: 0.56,
      cut: fan(at(26.6), at(7.4), 8),
    })
  },
}
