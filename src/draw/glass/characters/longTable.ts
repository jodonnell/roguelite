import { strips } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, range, slab, upright } from "./tools"

const PANEL = ["#4c3458", "#543a5e", "#463052"]
const OAK = ["#6a465c", "#745066"]
const PLUSH = ["#6a3c64", "#74466a"]
const ICING = ["#9c8cac", "#a898b4"]
const GILT = ["#a87c50", "#b48a58"]

/** One of the chairs for the guests. In a hundred years nobody has sat down on it. */
const chair = (cut: Cutter, x: number) => {
  cut(arch(at(x), at(13), at(1.5), at(3)), { colors: OAK, light: 0.46 })
  cut(arch(at(x), at(13), at(1.02), at(2.6)), {
    colors: PLUSH,
    light: 0.42,
    lead: 4,
  })
  for (const side of [-0.58, 0.58]) {
    beam(cut, [x + side, 14.2, x + side, 16], 6, { colors: OAK, light: 0.4 })
  }
  slab(cut, [x - 0.78, 14, x + 0.78, 14.4], { colors: PLUSH, light: 0.42 })
}

/** The cake is still there, and so are the two on top of it. */
const cake = (cut: Cutter, x: number) => {
  const tiers = [
    [1.9, 8.2, 10],
    [1.4, 6.7, 8.2],
    [0.9, 5.4, 6.7],
  ] as const
  for (const [wide, top, bottom] of tiers) {
    slab(cut, [x - wide, top, x + wide, bottom], {
      colors: ICING,
      light: 0.44,
      cut: upright(46),
      inner: 2,
    })
    slab(cut, [x - wide - 0.1, top - 0.12, x + wide + 0.1, top + 0.2], {
      colors: GILT,
      light: 0.46,
      lead: 4,
    })
  }
  for (const side of [-0.28, 0.28]) {
    beam(cut, [x + side, 4.5, x + side, 5.3], [7, 11], {
      colors: side < 0 ? ["#584878"] : ICING,
      light: 0.5,
      lead: 4,
    })
    cut(ellipse(at(x + side), at(4.3), 10, 10), {
      colors: ICING,
      light: 0.5,
      lead: 4,
    })
  }
}

/** The dining hall. It was laid for a wedding, and has been ever since. */
export const longTable: Character = {
  hues: {
    wall: ["#3e2c4c", "#463254", "#382846", "#4c385a"],
    column: ["#705a80", "#7a6488"],
    niche: ["#503a62", "#58426a"],
    deep: ["#241830", "#2c1e3a"],
  },
  hasNave: false,
  back(cut) {
    for (const [left, right] of [
      [1, 8.2],
      [23.8, 31],
    ]) {
      slab(cut, [left, 4, right, 16], {
        colors: PANEL,
        light: 0.4,
        unlit: 0.7,
        cut: strips(0, 108),
        inner: 2.4,
      })
      slab(cut, [left - 0.1, 3.7, right + 0.1, 4.1], {
        colors: GILT,
        light: 0.4,
      })
    }
    cake(cut, 4.6)
    cake(cut, 27.4)
    for (const x of range(10, 22, 3)) chair(cut, x)
    // What the table stands on.
    for (const x of [8.5, 16, 23.5]) {
      beam(cut, [x, 13.5, x, 14.6, x, 16], [15, 9, 14], {
        colors: OAK,
        light: 0.56,
        lead: 5,
      })
    }
  },
}
