import { type Cut, bricks, fan, strips } from "../cuts"
import { box, ellipse, limb, type Points } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, cells } from "./joinery"

const WAX = ["#a05a34", "#ac643a", "#94502e"]
/** Old, cold wax. Gold is left to ledges, honey and coins: so one sees where to walk. */
const COLD = ["#3c2c7c", "#463488", "#342670", "#503c94"]
/** The far wall: dark and flat, and without gold, so that nobody takes it for the hive itself. */
const COMB = ["#5c2a80", "#662e8a", "#522474"]
/** Old honey is brown. What shines like gold is the floor, and the plug that can be struck. */
const HONEY = ["#c4601c", "#d06c24", "#b45418"]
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

/** The queen's cell shines on the comb around it. */
const fromQueen = (x: number, y: number) =>
  0.34 + 0.26 * Math.exp(-((Math.hypot(x - QUEEN.x, y - QUEEN.y) / at(8)) ** 2))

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
  [6.4, 11],
  [25.6, 11],
  [6.4, 21.6],
  [25.6, 21.6],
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
  [2, 5, 13, -1],
  [27, 30, 13, 1],
  [3, 6, 19, -1],
  [26, 29, 19, 1],
  [2, 5, 22, -1],
  [27, 30, 22, 1],
  [7, 10, 24, 1],
  [22, 25, 24, -1],
  [10, 13, 29, -1],
  [19, 22, 29, 1],
  [18, 21, 18, 1],
  [14, 17, 15, -1],
] as const

const bees = (cut: Cutter) => {
  // Portraits of the last three queens, in wax, all rather alike
  for (const [x, y, size] of [
    [25.6, 10, 1],
    [6.4, 10, 1],
    [16, 28.4, 1.1],
  ]) {
    const s = at(size)
    const [px, py] = [at(x), at(y)]
    cut(ellipse(px, py, s * 1.45, s * 1.7, 30), {
      colors: ["#2c8c98", "#3498a4"],
      light: 0.46,
      cut: fan(px, py, 14),
      lead: 6,
    })
    cut(ellipse(px, py, s * 1.15, s * 1.4, 30), {
      colors: ["#2c2c8c", "#343498"],
      light: 0.42,
      cut: bricks(60, 50, 3),
      lead: 5,
    })
    for (const way of [-1, 1]) {
      cut(ellipse(px + way * s * 0.62, py + s * 0.52, s * 0.42, s * 0.6, 18), {
        colors: ["#8cd0ff", "#7cc0f8"],
        light: 0.5,
        lead: 4,
      })
    }
    cut(ellipse(px, py + s * 0.72, s * 0.46, s * 0.62, 20), {
      colors: ["#f09838", "#54285c"],
      light: 0.52,
      cut: strips(Math.PI / 2, 17),
      lead: 4,
    })
    cut(ellipse(px, py - s * 0.12, s * 0.5, s * 0.46, 20), {
      colors: ["#f0a048"],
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
      { colors: ["#e4d4ff"], light: 0.6, lead: 4 },
    )
  }
}

export const honeyCellar: Character = {
  hues: {
    wall: ["#5c2a80", "#662e8a", "#522474", "#70348c"],
    column: ["#8a4a8c"],
    niche: ["#743c88"],
    deep: ["#2c1448", "#341850"],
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
      light: (px, py) => fromQueen(px, py) - 0.06,
      unlit: 0.36,
      cut: comb(94),
      inner: 2,
    })
    for (const [x, y] of ROOMS) {
      // Where each of the six is, hardly lighter than the wall around it
      cut(hexagon(x, y, 4.6), {
        colors: ["#8a3c94", "#96449c"],
        light: fromQueen,
        unlit: 0.36,
        cut: comb(94),
        lead: 5,
        inner: 2,
      })
    }
    bees(cut)
    // One of the plugs gave way long ago. What came out of it lies there still.
    cut(hexagon(4.6, 25.4, 0.62), {
      colors: ["#74505a", "#6a4852"],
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
      colors: ["#f08834", "#fc9c40", "#e0742c", "#ffb458"],
      light: (x, y) =>
        0.84 - 0.3 * (Math.hypot(x - QUEEN.x, y - QUEEN.y) / at(5)),
      unlit: 0.5,
      shines: true,
      cut: fan(QUEEN.x, QUEEN.y, 12, [at(1.5), at(3), at(4.2)]),
      lead: 8,
      inner: 3,
    })
    // She took her crown along. The wall remembers it.
    const crown = cells([
      14.6, 18.4, 14.2, 16.4, 15.2, 17.3, 16, 15.7, 16.8, 17.3, 17.8, 16.4,
      17.4, 18.4,
    ])
    cut(crown, {
      colors: ["#7c34a8", "#6c2c98"],
      light: 0.6,
      cut: strips(0, 40),
      lead: 6,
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
    for (const x of [4, 28]) ledge(cut, x - 2, x + 2, 16)
  },
  front(cut) {
    // Honey runs out of the walls, slowly, since the year she left.
    for (const [x, y, long, wide] of [
      [8.4, 7, 1.8, 12],
      [23.4, 7, 1.4, 11],
      [7.4, 17, 1.2, 11],
      [24.8, 17, 1.7, 12],
      [13, 24, 1.1, 10],
      [18.6, 24, 1.7, 12],
    ]) {
      const end = y + long
      cut(
        limb(cells([x, y + 0.5, x, y + 0.8, x, end]), [
          wide * 1.7,
          wide,
          wide * 0.7,
        ]),
        {
          colors: HONEY,
          light: 0.5,
          unlit: 0.5,
          lead: 4,
        },
      )
      cut(ellipse(at(x), at(end), wide * 1.1, wide * 1.4, 14), {
        colors: HONEY,
        light: 0.52,
        unlit: 0.5,
        lead: 4,
      })
    }
  },
}
