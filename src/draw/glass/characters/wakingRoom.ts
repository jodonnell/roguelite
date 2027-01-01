import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

const WOOD = { colors: ["#5c4470", "#664c7a", "#503a64"] }
const SHEETS = ["#8a9cc8", "#98a8d2", "#7c8ebc"]
const CURTAIN = ["#5a3c86", "#664694", "#4e3478"]
const GILT = ["#b8904c", "#c49c58"]
const FLOOR = 16

/** The night, and a moon that looks as if it couldn't sleep either. */
const window = (cut: Cutter) => {
  const x = 16
  cut(arch(at(x), at(10.6), at(6.6), at(8.8)), {
    ...WOOD,
    light: 0.46,
    cut: fan(at(x), at(6), 20),
    lead: 7,
  })
  cut(arch(at(x), at(10.3), at(5.7), at(8)), {
    colors: ["#3a5498", "#4460a6", "#324a8a"],
    light: 0.5,
    unlit: 0.7,
    shines: true,
    cut: shards(84, 4),
    lead: 5.5,
  })
  cut(ellipse(at(x + 0.5), at(5.4), at(1.5), at(1.5), 30), {
    colors: ["#e8dca8", "#f2e8bc"],
    light: 0.6,
    unlit: 0.8,
    shines: true,
    cut: fan(at(x + 0.5), at(5.4), 9),
    lead: 5,
  })
  for (const u of [-0.95, 0.95]) {
    beam(cut, [x + u, 2.8, x + u, 10.2], 0.13, WOOD)
  }
  beam(cut, [x - 2.8, 7.6, x + 2.8, 7.6], 0.13, WOOD)
  board(cut, [x - 3.8, 10.5, 7.6, 0.4], { ...WOOD, light: 0.52 })
}

/** His bed. It was made three hundred years ago, and is still made. */
const bed = (cut: Cutter) => {
  const [from, to, top] = [2, 11.4, 4.4]
  cut(box(at(from), at(top), at(to - from), at(FLOOR - top)), {
    colors: ["#3c2e62", "#45366e"],
    light: 0.42,
    unlit: 0.62,
    cut: strips(Math.PI / 2, 88),
    lead: 6,
  })
  // The headboard, with a moon that sleeps
  cut(arch(at(3.9), at(13), at(3.2), at(5)), {
    ...WOOD,
    light: 0.54,
    cut: fan(at(3.9), at(12), 12),
    lead: 6,
  })
  cut(ellipse(at(3.9), at(10), at(0.75), at(0.75), 22), {
    colors: GILT,
    light: 0.52,
    cut: fan(at(3.9), at(10), 7),
    lead: 5,
  })
  // Three mattresses, and a cover without one fold in it
  for (const [i, y] of [14.2, 13.5, 12.8].entries()) {
    cut(limb(cells([from + 0.6, y, to - 0.6, y]), [at(0.36)]), {
      colors: i % 2 ? CURTAIN : SHEETS,
      light: 0.54,
      cut: strips(0, 110),
      lead: 5,
    })
  }
  cut(
    cells([
      from + 2.6, 12.5, to - 0.5, 12.4, to - 0.3, 14.9, from + 2.9, 14.9,
    ]), // prettier-ignore
    {
      colors: SHEETS,
      light: 0.58,
      cut: bricks(76, 50, 2),
      lead: 5,
    },
  )
  cut(ellipse(at(from + 1.7), at(11.9), at(1.15), at(0.62), 24), {
    colors: ["#b8c0e0", "#c4cce8"],
    light: 0.54,
    cut: fan(at(from + 1.7), at(12.3), 6),
    lead: 5,
  })
  board(cut, [from, 14.9, to - from, 0.5], { ...WOOD, light: 0.5 })
  for (const x of [from, to - 0.42]) {
    board(cut, [x, top, 0.42, FLOOR - top], { ...WOOD, light: 0.5 })
  }
  // Its curtains are tied back, in case he comes.
  for (const way of [1, -1]) {
    const edge = way > 0 ? from + 0.4 : to - 0.4
    cut(
      limb(
        cells([
          edge + way * 0.9, top + 0.8, edge + way * 0.7, 8.4, edge + way * 0.3,
          10.4, edge + way * 0.5, 12.6,
        ]), // prettier-ignore
        [at(0.9), at(0.66), at(0.26), at(0.5)],
      ),
      { colors: CURTAIN, light: 0.55, cut: strips(Math.PI / 2, 34), lead: 5 },
    )
    cut(ellipse(at(edge + way * 0.3), at(10.4), 20, 11), {
      colors: GILT,
      light: 0.56,
      lead: 4,
    })
  }
  for (let i = 0; i < 9; i += 1) {
    const x = from + 0.55 + i * 1.04
    cut(arch(at(x), at(top + 0.3), at(1.02), at(-1.3)), {
      colors: [CURTAIN[i % 3], GILT[0]],
      light: 0.52,
      cut: (_, y) => (y > at(top + 1.2) ? 1 : 0),
      lead: 5,
    })
  }
  board(cut, [from - 0.4, top - 0.2, to - from + 0.8, 0.6], {
    ...WOOD,
    light: 0.54,
  })
  for (const x of [from, to]) {
    cut(ellipse(at(x), at(top - 0.55), 25, 29), {
      colors: GILT,
      light: 0.56,
      cut: fan(at(x), at(top), 5),
      lead: 5,
    })
  }
}

/** One of the babies of the family. Each was painted as it was: awake. */
const baby = (cut: Cutter, x: number, y: number, size: number, i: number) => {
  const wide = size * 1.24
  cut(box(at(x - wide), at(y - size * 1.3), at(wide * 2), at(size * 2.6)), {
    colors: GILT,
    light: 0.46,
    unlit: 0.66,
    cut: bricks(54, 40, i),
    lead: 6,
  })
  cut(
    box(
      at(x - wide + 0.24),
      at(y - size * 1.3 + 0.24),
      at(wide * 2 - 0.48),
      at(size * 2.6 - 0.48),
    ),
    {
      colors: [["#3a5a80", "#5a3c70", "#3c6a6c"][i % 3]],
      light: 0.42,
      cut: shards(60, i),
      lead: 5,
    },
  )
  const r = size * 0.66
  cut(ellipse(at(x), at(y + 0.06), at(r * 1.16), at(r), 24), {
    colors: ["#c08c94", "#cc98a0"],
    light: 0.5,
    unlit: 0.7,
    cut: fan(at(x), at(y - 0.1), 6, [at(r * 0.5)]),
    lead: 5,
  })
  cut(ellipse(at(x), at(y + r * 0.42), at(r * 0.56), at(r * 0.4), 18), {
    colors: ["#43203e"],
    light: 0.4,
    lead: 4,
  })
  for (const way of [-1, 1]) {
    beam(
      cut,
      [x + way * r * 0.72, y - r * 0.3, x + way * r * 0.24, y - r * 0.16],
      0.1,
      { colors: ["#43203e"], light: 0.4 },
    )
    cut(ellipse(at(x + way * r * 0.82), at(y + r * 0.2), 6, 12), {
      colors: ["#9cc4e8"],
      light: 0.6,
      lead: 3,
    })
  }
  // One curl
  cut(
    limb(
      cells([x, y - r, x + 0.12, y - r - 0.2, x - 0.1, y - r - 0.24]),
      [5, 3],
    ),
    {
      colors: GILT,
      light: 0.54,
      lead: 3,
    },
  )
}

/** All the glasses of warm milk that he was brought. */
const nightstand = (cut: Cutter) => {
  board(cut, [12.4, 13.2, 2.6, 0.36], { ...WOOD, light: 0.52 })
  board(cut, [12.7, 13.5, 2, 2.5], { ...WOOD, light: 0.42 })
  for (const [i, x] of [12.6, 13.2, 13.8, 14.4].entries()) {
    const high = 0.62 + (i % 2) * 0.16
    cut(box(at(x), at(13.2 - high), at(0.44), at(high)), {
      colors: ["#8aa4d0", "#c8cce0"],
      light: 0.56,
      unlit: 0.7,
      cut: (_, y) => (y > at(13.2 - high * 0.72) ? 1 : 0),
      lead: 4,
    })
  }
}

export const wakingRoom: Character = {
  hues: {
    wall: ["#2c3468", "#333c74", "#262e5c"],
    column: ["#4c4488"],
    niche: ["#343a70"],
    deep: ["#1a1c42"],
  },
  stone: ["#4a4274", "#544a80", "#403866", "#5c5088"],
  window: null,
  shine: { x: at(16.5), y: at(5.4) },
  sun: { x: at(17), y: -380 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  back: waking((cut) => {
    // Paper on the wall, with stripes to count
    cut(box(at(1), at(1), at(30), at(FLOOR - 1)), {
      colors: ["#2c3468", "#343d76", "#29305f", "#39427c"],
      light: (_, y) => 0.42 - (y / at(FLOOR)) * 0.06,
      unlit: 0.62,
      cut: bricks(66, 178, 2),
      lead: 6,
      inner: 2.6,
    })
    window(cut)
    for (const [i, [x, y, size]] of [
      [21.6, 4.7, 1.05],
      [24.9, 3.9, 0.9],
      [28.3, 4.9, 1.15],
      [22.7, 8.7, 1.2],
      [25.9, 7.4, 0.95],
      [21.3, 11.8, 0.85],
      [24, 11.9, 0.9],
    ].entries()) {
      baby(cut, x, y, size, i)
    }
    // The panels below them
    for (let i = 0; i < 9; i += 1) {
      cut(box(at(15.4 + i * 1.74), at(13.3), at(1.66), at(2.7)), {
        ...WOOD,
        light: 0.38,
        unlit: 0.66,
        cut: strips(Math.PI / 2, 60),
        lead: 5.5,
      })
    }
    board(cut, [15.2, 12.95, 15.9, 0.34], { ...WOOD, light: 0.5 })
    nightstand(cut)
    bed(cut)
  }),
}
