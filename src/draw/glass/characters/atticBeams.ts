import { bricks, fan, shards } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { ledge } from "./holding"
import {
  at,
  beam,
  cells,
  glow,
  level,
  range,
  slab,
  UNDER_LIP,
  upright,
} from "./tools"

const TIMBER = ["#5a4848", "#64504e", "#504044", "#6c5852"]
const BONE = ["#d8c49c", "#e4d2ac", "#ccb690"]
const FLESH = ["#2c6c84", "#34788e", "#26607c"]
const HEMP = ["#8a7450", "#947e58"]
const PORTHOLES = [27, 70]
const inAttic = (x: number, y: number) =>
  Math.max(...PORTHOLES.map((far) => glow(far, 6, 13, 0.27, 0.5)(x, y)))
/** Where the roof is over a place: it goes down by a cell every eight. */
const roofAt = (x: number) => Math.floor(Math.abs(x - 48) / 8) + 1

const rope = (cut: Cutter, x: number, foot: number) =>
  beam(cut, [x, roofAt(x) - 0.2, x, foot], 5, {
    colors: HEMP,
    light: 0.46,
    cut: level(24),
    lead: 3.4,
  })

/** So far under its back there is only air, as one jumps up through that. */
const GAP = 0.85

/** The spine: a small knob here and there, well under the edge that one stands on. */
const spine = (cut: Cutter, from: number, to: number, row: number) => {
  for (const x of range(from + 0.5, to - 0.5, 2)) {
    cut(ellipse(at(x), at(row + GAP + 0.18), 15, 10, 12), {
      colors: BONE,
      light: 0.56,
      unlit: 0.5,
      shines: true,
      lead: 4.4,
    })
  }
}

/** What is left of the whale by moonlight: as large as it was, and as blue. */
const shadow = (cut: Cutter) => {
  const flesh = {
    colors: FLESH,
    light: (x: number, y: number) =>
      0.16 + 0.34 * Math.max(0, 1 - Math.abs(y / at(1) - 11.4) / 6) + x / 4e5,
    unlit: 0.56,
    shines: true,
    isSoft: true,
    // Long waves, as if it still swam
    cut: (x: number, y: number) =>
      Math.floor((y + Math.sin(x / 240) * 34) / 74) * 31 +
      Math.floor((x + y) / 420),
    lead: 5,
    inner: 2.2,
  }
  // Its tail, held up at the far end
  cut(
    cells(
      69,
      11.6,
      73.6,
      10.3,
      75.2,
      8.8,
      73,
      7.6,
      72.4,
      5,
      75.4,
      6,
      76.6,
      7.6,
      78.4,
      7,
      81.6,
      7.6,
      79.8,
      9.4,
      77.2,
      9.8,
      75.4,
      12,
      69,
      14,
    ),
    { ...flesh, cut: fan(at(75.6), at(9), 22) },
  )
  cut(
    cells(
      14,
      10.9,
      24,
      9.8,
      40,
      9.4,
      56,
      10,
      70,
      11.2,
      71.4,
      12.3,
      70,
      13.4,
      58,
      15.4,
      42,
      16.4,
      24,
      16.2,
      15,
      14.6,
    ),
    flesh,
  )
  // A fin, where its arm was
  cut(cells(28, 14, 32, 13.8, 36.4, 15.9, 29.6, 15.8), {
    ...flesh,
    colors: ["#347e92", "#3c889a"],
    cut: fan(at(27), at(13.4), 26),
  })
}

const ribs = (cut: Cutter) => {
  for (const x of range(20, 64, 2.75)) {
    const row = (x > 30.5 && x < 53 ? 9 : 10) + GAP + 0.1
    // The middle ones are the longest.
    const long = 4.6 - ((x - 40) / 24) ** 2 * 2.2
    const bow = range(0, 6).flatMap((i) => [
      x - 1.15 * Math.sin((i / 6) * Math.PI * 0.92),
      row + (long * i) / 6,
    ])
    cut(limb(cells(...bow), [13, 13, 12, 11, 9, 7, 3]), {
      colors: BONE,
      light: 0.6,
      unlit: 0.5,
      shines: true,
      cut: level(110),
      lead: 5,
    })
  }
}

/** It smiles, as all of them do. */
const skull = (cut: Cutter) => {
  const bone = {
    colors: BONE,
    light: 0.66,
    unlit: 0.28,
    shines: true,
    lead: 6,
  }
  // The lower jaw rests on the floor.
  cut(
    cells(
      5.6,
      13.7,
      8.2,
      14.3,
      11,
      14.5,
      14.4,
      14.1,
      17.2,
      12.9,
      18.4,
      12.5,
      18.6,
      13.1,
      16,
      14.8,
      10,
      15.6,
      6.4,
      14.8,
    ),
    { ...bone, light: 0.56, isSoft: true, cut: upright(100) },
  )
  cut(
    cells(
      3.6,
      12.2,
      6.8,
      11.3,
      9.4,
      11.2,
      12.4,
      11.3,
      14.2,
      10 + GAP,
      15.9,
      10 + GAP,
      18.2,
      11.2,
      19.6,
      11.6,
      18.8,
      12.2,
      14.6,
      12.1,
      9,
      12.8,
      5,
      12.9,
    ),
    {
      ...bone,
      isSoft: true,
      cut: fan(at(17), at(12), 26, [at(2.6), at(6), at(9)]),
    },
  )
  cut(ellipse(at(15.4), at(11.5), 34, 25), {
    colors: ["#2a3450", "#30405c"],
    light: 0.34,
    lead: 6,
  })
  cut(ellipse(at(15.5), at(11.45), 13), {
    colors: ["#7ab0c4"],
    light: 0.6,
    lead: 4,
  })
  range(7, 13).forEach((x) =>
    beam(cut, [x, 14.6, x + 0.1, 14.1], [4, 7], {
      colors: BONE,
      light: 0.5,
      lead: 3,
    }),
  )
}

/** Round windows, as a ship has them, with the sea in them that isn't there. */
const porthole = (cut: Cutter, x: number) => {
  cut(ellipse(at(x), at(6.6), at(1.9)), {
    colors: ["#7a7058", "#847a60"],
    light: 0.46,
    cut: fan(at(x), at(6.6), 14),
    lead: 6,
  })
  cut(ellipse(at(x), at(6.6), at(1.55)), {
    colors: ["#4f94ac", "#5ca2b6", "#4486a2", "#70b0be"],
    light: 0.62,
    unlit: 0.58,
    shines: true,
    cut: (px, py) =>
      Math.floor((py + Math.sin(px / 34) * 9) / 30) * 9 + Math.floor(px / 90),
    lead: 5,
  })
}

const trunk = (
  cut: Cutter,
  [left, top, right]: readonly [number, number, number],
  colors: readonly string[],
) => {
  slab(cut, [left, top + UNDER_LIP, right, 16], {
    colors,
    light: 0.48,
    cut: level(36),
    lead: 6,
  })
  for (const x of [left + 0.7, right - 0.7]) {
    slab(cut, [x - 0.2, top + UNDER_LIP, x + 0.2, 16], {
      colors: HEMP,
      light: 0.5,
    })
  }
}

export const atticBeams: Character = {
  hues: {
    wall: ["#2a4854", "#30505a", "#26424e", "#385660"],
    column: ["#527480", "#5c7e88"],
    niche: ["#3c606c", "#466a74"],
    deep: ["#1e3440", "#243a46"],
  },
  stone: ["#3c3440", "#463c46", "#342e3c", "#4c424a"],
  window: null,
  windowsAt: [{ x: 84, y: 7.4 }],
  shine: { x: at(48), y: at(7) },
  sun: { x: at(48), y: -460 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  boards: ["#9c8468", "#a89074", "#907a60"],
  hasRoses: false,
  back(cut) {
    slab(cut, [1, 0, 95, 16], {
      colors: ["#34565f", "#375962", "#31535d"],
      light: inAttic,
      unlit: 0.62,
      cut: bricks(330, 62, 2),
      inner: 2.4,
    })
    for (const x of PORTHOLES) porthole(cut, x)
    // Rafters, and the posts they stand on
    for (const x of range(8, 88, 8)) {
      if (x === 48) continue
      const foot = x > 79 ? 11 : 16
      beam(cut, [x, roofAt(x) - 0.4, x, foot], 12, {
        colors: TIMBER,
        light: 0.38,
        cut: level(210),
      })
      if (Math.abs(x - 48) < 20) continue
      const lean = x < 48 ? 2 : -2
      beam(cut, [x, roofAt(x) + 2.4, x + lean, roofAt(x + lean) - 0.4], 8, {
        colors: TIMBER,
        light: 0.38,
      })
    }
    // The beam in the ridge, and the little one under the hatch
    for (const x of [41, 54.6]) {
      beam(cut, [x, roofAt(x) - 0.3, x, 7.3], 9, {
        colors: TIMBER,
        light: 0.46,
      })
    }
    slab(cut, [39.8, 7.2, 56.2, 7.7], {
      colors: TIMBER,
      light: 0.5,
      cut: upright(170),
    })
    for (const x of [46.3, 49.7]) {
      beam(cut, [x, 4.3, x, 7.4], 7, { colors: TIMBER, light: 0.46 })
    }
    slab(cut, [45.8, 4.2, 50.2, 4.55], {
      colors: TIMBER,
      light: 0.5,
      cut: upright(80),
    })
    // Uncle's things, along the wall
    cut(cells(83, 16, 82.7, 13.4, 85, 12.6, 87.3, 13.4, 87, 16), {
      colors: ["#4a5a78", "#546482"],
      light: 0.42,
      isSoft: true,
      cut: upright(50),
      lead: 5,
    })
    beam(cut, [88.8, 16, 91, 13], 6, { colors: HEMP, light: 0.46 })
    cut(cells(91.5, 12.3, 90.2, 12.9, 91.4, 13.7), {
      colors: ["#8a98a8"],
      light: 0.5,
      lead: 3.6,
    })
    for (const x of [19.4, 25, 32.4, 38.6, 58, 65.4]) {
      rope(cut, x, x > 30.5 && x < 53 ? 9.4 : 10.4)
    }
    shadow(cut)
    ribs(cut)
    skull(cut)
    spine(cut, 18, 31, 10)
    spine(cut, 31, 53, 9)
    spine(cut, 53, 68, 10)
    for (const x of [80, 88]) {
      beam(cut, [x, 11.6, x, 16], 12, {
        colors: TIMBER,
        light: 0.42,
        cut: level(150),
      })
    }
  },
  holds(cut) {
    // The spine of the whale is the way through, and so is its tongue.
    for (const run of [
      [12, 31, 10],
      [31, 53, 9],
      [53, 68, 10],
      [7, 15, 13],
    ] as const) {
      ledge(cut, run, {
        colors: ["#d0c4a4", "#dcd0b0", "#c2b698"],
      })
    }
  },
  front(cut) {
    trunk(cut, [22, 14, 27], ["#5a6a54", "#64745c", "#50604e"])
    // A bed that is much too short for anybody, under a quilt
    slab(cut, [56, 14 + UNDER_LIP, 63, 15.3], {
      colors: ["#6a7a9c", "#8a7a94", "#5c8a8c", "#9a8a78"],
      light: 0.5,
      cut: (x, y) => Math.floor(x / 34) + 3 * Math.floor(y / 30) + 100,
      lead: 6,
    })
    slab(cut, [56, 15.3, 63, 16], {
      colors: TIMBER,
      light: 0.48,
      cut: upright(140),
    })
    slab(cut, [79, 11 + UNDER_LIP, 95, 12], {
      colors: TIMBER,
      light: 0.46,
      cut: upright(150),
      lead: 6,
    })
    cut(ellipse(at(84), at(15.4), 26, 26), {
      colors: ["#7a8ea0"],
      light: 0.5,
      cut: shards(24),
      lead: 4,
    })
  },
}
