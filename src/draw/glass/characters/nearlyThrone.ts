import { fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, board, cells } from "./joinery"

const SUN = { x: at(9.6), y: at(8.1) }
const MARBLE = { colors: ["#8a86a8", "#7e7a9e", "#9692b2"], light: 0.5 }
const VELVET = ["#6a3c8c", "#5e347e", "#76469a"]
const CRATE = { colors: ["#8a6444", "#7c583c", "#98704c"], light: 0.5 }

/** A column that was painted on, until the paint ran out. */
const column = (cut: Cutter, x: number, top: number) => {
  cut(box(at(x - 0.45), at(top), at(0.9), at(13 - top)), {
    ...MARBLE,
    unlit: 0.68,
    cut: shards(46, 5),
    lead: 5,
    inner: 1.8,
  })
  cut(box(at(x - 0.68), at(top), at(1.36), at(0.34)), {
    ...MARBLE,
    light: 0.58,
    lead: 5,
  })
  // It ran.
  for (const [by, long] of [
    [-0.28, 0.8],
    [0.06, 0.45],
    [0.32, 1.1],
  ]) {
    cut(limb(cells([x + by, top + 0.3, x + by, top + 0.4 + long]), [5, 4]), {
      colors: ["#a8a4c4"],
      light: 0.58,
      lead: 3,
    })
  }
}

/** A curtain that is missing some of its velvet. */
const curtain = (cut: Cutter) => {
  cut(
    cells([
      17.2, 5.5, 25.6, 5.5, 25.4, 8, 24.7, 11.6, 24, 12.9, 23.6, 9.4, 21.4, 7.6,
      19, 9.2, 18.4, 12.9, 17.6, 11.8, 17, 8,
    ]),
    {
      colors: VELVET,
      light: 0.46,
      unlit: 0.66,
      cut: strips(0.12, 38),
      lead: 6,
      inner: 2.4,
    },
  )
  for (const [x, y] of [
    [18.1, 7.2],
    [24.4, 7.4],
    [20, 6.7],
    [22.8, 6.6],
    [18, 10],
    [24.5, 10],
  ]) {
    cut(ellipse(at(x), at(y), 9, 9, 5), {
      colors: ["#d8b45a"],
      light: 0.6,
      lead: 3,
    })
  }
}

/** A kitchen chair, on a crate, and proud of it. */
const throne = (cut: Cutter) => {
  board(cut, [20.5, 12, 2.7, 1], CRATE)
  board(cut, [20.7, 12.36, 2.3, 0.14], { ...CRATE, light: 0.38 })
  const wood = { colors: ["#c89a4a", "#b88a40"], light: 0.58, lead: 4.6 }
  cut(cells([20.9, 8.6, 22.8, 8.6, 22.6, 11, 21.1, 11]), {
    ...wood,
    cut: strips(0, 26),
    inner: 2.4,
  })
  cut(cells([20.7, 8.7, 20.6, 7.6, 21.3, 8.2, 21.85, 7.3, 22.4, 8.2, 23.1, 7.6, 23, 8.7]), wood) // prettier-ignore
  cut(box(at(20.8), at(10.9), at(2.1), at(0.3)), wood)
  for (const x of [20.95, 22.6]) {
    cut(box(at(x), at(11.2), at(0.18), at(0.8)), wood)
  }
  cut(ellipse(at(21.85), at(10.78), 48, 13, 18), {
    colors: VELVET,
    light: 0.58,
    lead: 4,
  })
}

/** A hall that is mostly paint. */
export const nearlyThrone: Character = {
  hues: {
    wall: ["#4a3a6a", "#524172", "#423260", "#5a487a"],
    column: ["#74688e", "#7c7096"],
    niche: ["#3c3264", "#43386c"],
    deep: ["#2a2148", "#302650"],
  },
  stone: ["#463a64", "#4e426e", "#3e325a", "#564a76"],
  window: null,
  shine: SUN,
  sun: { x: SUN.x, y: -200 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, at(4), at(32), at(10)), {
      colors: ["#4e3e6e", "#574678", "#463664", "#5f4e80"],
      light: (x) => 0.43 + 0.22 * Math.exp(-((x - at(15)) ** 2) / 300000),
      unlit: 0.62,
      cut: (x, y) => Math.floor(x / 120) * 31 + Math.floor(y / 120) + 900,
      inner: 2.2,
    })
    // A sun over his lands. The window is real, and the lands are not.
    cut(box(SUN.x - 200, SUN.y - 128, 400, 256), {
      colors: ["#d8b45a", "#c8a44e"],
      light: 0.6,
      cut: strips(0, 80),
      lead: 6,
    })
    cut(box(SUN.x - 180, SUN.y - 108, 360, 216), {
      colors: ["#ffdc8a", "#ffc8a0", "#ffe8b0", "#f8b48c"],
      light: 0.94,
      unlit: 0.45,
      cut: fan(SUN.x + 50, SUN.y + 34, 15, [58]),
      shines: true,
      lead: 5,
    })
    cut(
      [
        SUN.x - 180, SUN.y + 108, SUN.x - 180, SUN.y + 50, SUN.x - 90,
        SUN.y + 24, SUN.x + 10, SUN.y + 62, SUN.x + 90, SUN.y + 38,
        SUN.x + 180, SUN.y + 66, SUN.x + 180, SUN.y + 108,
      ], // prettier-ignore
      {
        colors: ["#6ab488", "#7cc498", "#5ca47c"],
        light: 0.7,
        unlit: 0.5,
        cut: strips(0.5, 60),
        lead: 5,
      },
    )
    for (const [x, top] of [
      [2.6, 10],
      [5.2, 10],
      [13.7, 5.5],
      [16.2, 5],
      [27, 10],
      [29.4, 10],
    ]) {
      column(cut, x, top)
    }
    curtain(cut)
    throne(cut)
    // The pot that it was all done with
    cut(box(at(14.8), at(12.3), 40, 42), {
      colors: ["#a8a4c4", "#8c88aa"],
      light: 0.56,
      cut: (_, y) => (y < at(12.5) ? 1 : 0),
      lead: 4,
    })
    cut(limb([at(15.4), at(12.4), at(15.75), at(11.7)], [4, 4]), CRATE)
  },
}
