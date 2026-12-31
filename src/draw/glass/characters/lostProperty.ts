import { scatter } from "../noise"
import { bricks, fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells } from "./joinery"

const WOOD = { colors: ["#8a5a48", "#7c4e44", "#96664e"], light: 0.5 }
const COATS = ["#4a6a8c", "#7a4a78", "#5c7a5a", "#94643c", "#54508a", "#8a4e5c"]
const HOLE = { x: at(9.8), y: at(9.1) }

/** What somebody hung up here, for a minute, a long time ago. */
const coat = (cut: Cutter, x: number, y: number, long: number, i: number) => {
  const wide = 0.62 + scatter(i, 2) * 0.2
  const color = COATS[i % COATS.length]
  cut(
    cells([
      x - 0.12, y, x + 0.12, y, x + wide * 0.8, y + 0.34, x + wide, y + long,
      x + 0.1, y + long + 0.12, x - wide, y + long - 0.05, x - wide * 0.8,
      y + 0.34,
    ]), // prettier-ignore
    {
      colors: [color],
      light: 0.46,
      unlit: 0.68,
      cut: strips(0.08, 27),
      lead: 5,
      inner: 2.2,
    },
  )
  cut(ellipse(at(x), at(y), 7, 7, 12), { colors: ["#c89a4a"], light: 0.6 })
}

/** Holes in the wall, each with a number and a thing that nobody has asked for. */
const pigeonholes = (cut: Cutter) => {
  board(cut, [19.4, 7.9, 4.9, 5.1], WOOD)
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const x = 19.6 + column * 1.17
      const y = 8.1 + row * 1.22
      const i = row * 4 + column
      cut(box(at(x), at(y), at(0.98), at(0.98)), {
        // Somebody left a lamp on behind the shelves.
        ...(i % 3 === 1
          ? { colors: ["#2c2240", "#332748"], light: 0.3 }
          : {
              colors: [["#f0a850", "#ffc870", "#ffdc98"][(i * 7) % 3]],
              light: 0.95 - Math.abs(row - 1.5) * 0.12,
              unlit: 0.26,
              shines: true,
            }),
        lead: 4,
      })
      const middle = at(x + 0.49)
      const floor = at(y + 0.96)
      const color = COATS[(i * 5 + 2) % COATS.length]
      if (i % 5 === 0) {
        cut(ellipse(middle, floor - 17, 19, 15, 16), {
          colors: [color],
          light: 0.54,
          cut: fan(middle, floor - 17, 5),
          lead: 3.6,
        })
      } else if (i % 5 === 1) {
        cut(box(middle - 12, floor - 36, 24, 34), {
          colors: [color],
          light: 0.52,
          lead: 3.6,
        })
      } else if (i % 5 === 3) {
        cut(limb([middle - 18, floor - 6, middle + 16, floor - 40], [5]), {
          colors: ["#c8a060"],
          light: 0.56,
          lead: 3.6,
        })
      }
    }
  }
}

/** A burrow behind a cloakroom. */
export const lostProperty: Character = {
  hues: {
    wall: ["#4e3148", "#5a3a50", "#452a42", "#644050"],
    column: ["#74505a", "#6a4854"],
    niche: ["#3a2a4a", "#423050"],
    deep: ["#2a1e38", "#31233e"],
  },
  stone: ["#4a3450", "#543c58", "#412c48", "#5c4458"],
  window: null,
  shine: HOLE,
  sun: { x: HOLE.x - at(3), y: 0 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, at(5), at(32), at(9)), {
      colors: ["#573850", "#614058", "#4c3048", "#6a4854"],
      light: (x, y) =>
        0.43 +
        0.26 *
          Math.exp(-((x - at(15)) ** 2 / 260000 + (y - at(10)) ** 2 / 90000)),
      unlit: 0.62,
      cut: bricks(96, 48, 3),
      inner: 2.2,
    })
    // The way in for whoever is a hedgehog
    cut(ellipse(HOLE.x, HOLE.y, 104, 104, 32), {
      colors: ["#8a6450", "#7c5848"],
      light: 0.52,
      cut: fan(HOLE.x, HOLE.y, 15),
      lead: 6,
    })
    cut(ellipse(HOLE.x, HOLE.y, 80, 80, 32), {
      colors: ["#ffc46a", "#f0a85a", "#ffd890", "#e8986a"],
      light: 1.1,
      unlit: 0.4,
      cut: fan(HOLE.x, HOLE.y + 60, 13, [44, 88]),
      shines: true,
      lead: 5,
    })
    pigeonholes(cut)
    // A rail of coats, and hats on it
    beam(cut, [11.8, 7.7, 19.2, 7.7], 0.22, WOOD)
    ;[12.4, 13.5, 14.7, 15.8, 17, 18.2].forEach((x, i) => {
      coat(cut, x, 7.95, 1.9 + scatter(i, 5) * 1.5, i)
    })
    for (const [x, i] of [
      [2.4, 7],
      [4.3, 9],
      [26.6, 8],
      [28.7, 10],
    ]) {
      beam(cut, [x - 0.6, 10.35, x + 0.6, 10.35], 0.16, WOOD)
      coat(cut, x, 10.5, 1.6, i)
    }
  },
}
