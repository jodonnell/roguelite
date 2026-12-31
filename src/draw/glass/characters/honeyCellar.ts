import { type Cut, bricks, fan, strips } from "../cuts"
import { box, ellipse, limb, type Points } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, board, cells } from "./joinery"

const WAX = ["#9a6a2c", "#a87632", "#8c5e2a", "#b4823a"]
/** Old, cold wax. Gold is left to ledges, honey and coins: so one sees where to walk. */
const COLD = ["#46325e", "#523a68", "#3c2c54", "#5c426c"]
const COMB = ["#6a4424", "#764c28", "#5e3c24", "#805430"]
const HONEY = ["#d8932c", "#e4a53a", "#c88228"]
const QUEEN = { x: at(16), y: at(18) }

/** Cells of a comb, `size` pixels from the middle of one to its edge. */
const comb =
  (size: number): Cut =>
  (x, y) => {
    const wide = size * Math.sqrt(3)
    const high = size * 1.5
    let best = Infinity
    let found = 0
    const row = Math.round(y / high)
    for (let r = row - 1; r <= row + 1; r += 1) {
      const aside = r & 1 ? wide / 2 : 0
      const column = Math.round((x - aside) / wide)
      const far = (x - aside - column * wide) ** 2 + (y - r * high) ** 2
      if (far >= best) continue
      best = far
      found = (r + 60) * 191 + column + 60
    }
    return found
  }

/** Six corners round a middle, flat at the top, as the rooms of the hive are. */
const hexagon = (x: number, y: number, size: number): Points =>
  cells(
    [0, 1, 2, 3, 4, 5].flatMap((i) => {
      const turn = (i * Math.PI) / 3
      const up = Math.sin(turn) * size * 0.98
      return [x + Math.cos(turn) * size * 1.02, y + up]
    }),
  )

const ROOMS = [
  [16, 6.5],
  [7, 12.2],
  [25, 12.2],
  [7, 23],
  [25, 23],
  [16, 29],
] as const

/** Wax that somebody began to build with, out from the wall: thick there, thin here. */
const ledge = (cut: Cutter, from: number, to: number, y: number) => {
  // It hangs from a string of wax, and is joined to the wall on the nearer side.
  const middle = (from + to) / 2
  const drops = Array.from({ length: Math.round(to - from) }, (_, i) => {
    const x = from + i + 0.5
    const long = 0.55 + ((i * 7 + y) % 4) * 0.24
    return [x + 0.5, y + 0.34, x, y + long, x - 0.5, y + 0.34]
  })
  for (const points of drops) {
    cut(cells(points), {
      colors: HONEY,
      light: 0.5,
      unlit: 0.66,
      lead: 4,
      isSoft: true,
    })
  }
  cut(
    cells([
      from,
      y,
      to,
      y,
      to - 0.2,
      y + 0.55,
      middle,
      y + 0.75,
      from + 0.2,
      y + 0.55,
    ]),
    {
      colors: WAX,
      light: 0.54,
      unlit: 0.7,
      cut: strips(0, 58),
      lead: 5.5,
    },
  )
}
/** The ledges, and to which side of them the wall is that they grow from. */
const LEDGES = [
  [18, 21, 8, 1],
  [11, 14, 6, -1],
  [3, 6, 14, -1],
  [26, 29, 14, 1],
  [8, 11, 25, 1],
  [21, 24, 25, -1],
  [3, 6, 22, -1],
  [26, 29, 22, 1],
  [8, 11, 20, 1],
  [21, 24, 20, -1],
  [10, 13, 31, -1],
  [19, 22, 31, 1],
  [12, 14, 20, -1],
  [18, 20, 17, 1],
  [14, 16, 15, -1],
] as const

const bees = (cut: Cutter) => {
  // Portraits of the last three queens, in wax, all rather alike
  for (const [x, y, size] of [
    [25, 10.6, 1],
    [7, 10.4, 1],
    [16, 27, 1.1],
  ]) {
    const s = at(size)
    const [px, py] = [at(x), at(y)]
    cut(ellipse(px, py, s * 1.45, s * 1.7, 30), {
      colors: ["#7a5028", "#86582c"],
      light: 0.46,
      cut: fan(px, py, 14),
      lead: 6,
    })
    cut(ellipse(px, py, s * 1.15, s * 1.4, 30), {
      colors: ["#4c3a6c", "#564274"],
      light: 0.42,
      cut: bricks(60, 50, 3),
      lead: 5,
    })
    for (const way of [-1, 1]) {
      cut(ellipse(px + way * s * 0.62, py + s * 0.52, s * 0.42, s * 0.6, 18), {
        colors: ["#8a9ac0", "#7c8cb4"],
        light: 0.5,
        lead: 4,
      })
    }
    cut(ellipse(px, py + s * 0.72, s * 0.46, s * 0.62, 20), {
      colors: ["#c08a34", "#4a3040"],
      light: 0.52,
      cut: strips(Math.PI / 2, 17),
      lead: 4,
    })
    cut(ellipse(px, py - s * 0.12, s * 0.5, s * 0.46, 20), {
      colors: ["#c8923c"],
      light: 0.56,
      lead: 4,
    })
    for (const way of [-1, 1]) {
      cut(ellipse(px + way * s * 0.2, py - s * 0.14, 7, 10, 10), {
        colors: ["#22142c"],
        light: 0.2,
        lead: 1,
      })
    }
    const top = py - s * 0.5
    cut(
      [
        px - 28,
        top + 4,
        px - 34,
        top - 24,
        px - 13,
        top - 10,

        px,
        top - 34,
        px + 13,
        top - 10,
        px + 34,
        top - 24,
        px + 28,
        top + 4,
      ],
      { colors: ["#e0b448"], light: 0.6, lead: 4 },
    )
  }
}

export const honeyCellar: Character = {
  hues: {
    wall: ["#4c3040", "#563644", "#442c3e", "#5e3c42"],
    column: ["#6a4a4c"],
    niche: ["#5a3c4c"],
    deep: ["#2c1c30", "#342236"],
  },
  stone: COLD,
  stoneCut: comb(47),
  window: null,
  shine: QUEEN,
  sun: { x: at(16), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  boards: ["#e0c890", "#ead49e", "#d4ba82"],
  hasRoses: false,
  back(cut) {
    cut(box(0, 0, at(32), at(36)), {
      colors: COMB,
      light: 0.3,
      unlit: 0.62,
      cut: comb(47),
      inner: 3,
    })
    for (const [i, [x, y]] of ROOMS.entries()) {
      // A round of comb in the back wall of each, some of it sealed and some full
      cut(hexagon(x, y, 5.1), {
        colors: ["#5c3a34", "#66423a", "#523436"],
        light: 0.38,
        unlit: 0.64,
        cut: comb(33),
        lead: 7,
        inner: 2.6,
      })
      cut(hexagon(x, y, 3.3), {
        colors: [...COMB, "#a8702c", "#b87e30"],
        light: (px, py) =>
          0.34 +
          0.2 *
            (((Math.floor(px / 57) * 7 + Math.floor(py / 50) * 3 + i) % 5) / 5),
        unlit: 0.62,
        cut: comb(33),
        lead: 6,
        inner: 2.6,
      })
    }
    bees(cut)
    // One of the plugs gave way long ago. What came out of it lies there still.
    cut(hexagon(4.6, 25.4, 0.62), {
      colors: ["#e8a83a", "#d8942c"],
      light: 0.6,
      unlit: 0.8,
      cut: fan(at(4.6), at(25.4), 6),
      lead: 6,
    })
    cut(hexagon(4.6, 25.4, 0.36), {
      colors: ["#4a2a24"],
      light: 0.3,
      lead: 4,
    })
    cut(limb(cells([4.6, 25.6, 4.65, 26.8, 4.6, 27.9]), [13, 9, 16]), {
      colors: HONEY,
      light: 0.6,
      unlit: 0.76,
      lead: 4,
    })
    cut(ellipse(at(4.6), at(27.95), 128, 14, 24), {
      colors: HONEY,
      light: 0.58,
      unlit: 0.76,
      lead: 4,
    })
    // The queen's cell shines through its wax to all sides.
    cut(hexagon(16, 18, 5.2), {
      colors: ["#e0a038", "#ecb44c", "#d49030", "#f0c468"],
      light: (x, y) =>
        0.84 - 0.3 * (Math.hypot(x - QUEEN.x, y - QUEEN.y) / at(5)),
      unlit: 0.5,
      shines: true,
      cut: fan(QUEEN.x, QUEEN.y, 12, [at(1.5), at(3), at(4.2)]),
      lead: 8,
      inner: 3,
    })
    // Her bed, much too short for the crown
    const crown = cells([
      14.6, 18.4, 14.2, 16.4, 15.2, 17.3, 16, 15.7, 16.8, 17.3, 17.8, 16.4,
      17.4, 18.4,
    ])
    cut(crown, {
      colors: ["#b8743a", "#a8683c"],
      light: 0.6,
      cut: strips(0, 40),
      lead: 6,
    })
    board(cut, [13, 21.9, 6, 0.4], { colors: WAX, light: 0.56 })
    cut(cells([13.3, 21.9, 13.7, 20.9, 15, 20.9, 15.3, 21.9]), {
      colors: ["#c88a94", "#b87c8c"],
      light: 0.56,
      lead: 5,
      isSoft: true,
    })
    for (const [from, to, y, way] of LEDGES) {
      const root = way < 0 ? from : to
      cut(
        limb(
          cells([root - way * 0.9, y + 0.5, root + way * 0.6, y + 1.7]),
          [20, 34],
        ),
        { colors: WAX, light: 0.42, unlit: 0.7, lead: 5 },
      )
      ledge(cut, from, to, y)
    }
    for (const x of [7, 25]) ledge(cut, x - 2, x + 2, 17)
  },
  front(cut) {
    // Honey runs out of the walls, slowly, since the year she left.
    for (const [x, y, long, wide] of [
      [9.4, 7.6, 2.2, 13],
      [4.5, 8, 1.2, 10],
      [22.8, 7.8, 1.7, 12],
      [27.6, 8, 2.6, 13],
      [13.2, 2, 1.3, 10],
      [19.4, 2, 2, 12],
      [21.6, 18.6, 1.4, 11],
      [28.4, 19, 2.2, 12],
      [4.2, 19, 1.8, 12],
      [13.4, 24.7, 1.2, 10],
      [18.8, 24.8, 1.9, 12],
    ]) {
      const end = y + long
      cut(
        limb(cells([x, y - 0.8, x, y, x, end]), [wide * 1.7, wide, wide * 0.7]),
        {
          colors: HONEY,
          light: 0.56,
          unlit: 0.66,
          lead: 4,
        },
      )
      cut(ellipse(at(x), at(end), wide * 1.1, wide * 1.4, 14), {
        colors: HONEY,
        light: 0.6,
        unlit: 0.66,
        lead: 4,
      })
    }
  },
}
