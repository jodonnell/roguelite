import { fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab, upright } from "./tools"

const PAPER = ["#dcb886", "#e6c698", "#d0a876"]
const LEATHER = ["#6a4a3c", "#765444", "#5e4034"]
const INK = { colors: ["#2c2a34"], light: 0.28, lead: 1.5 }
const GILT = ["#d8a840", "#e4b850", "#c89834"]
const VINE = ["#4a9a6c", "#58a878", "#3e8a5e"]
/** The first letter of all that is written in here. */
const LETTER = { x: 25.5, y: 6.5 }
/** What is written between the ledges: from where to where, and how far down. */
const LINES = [
  [7.4, 20, 5.3],
  [5.4, 20, 8.3],
  [5.4, 20, 11.3],
  [5.4, 14, 14],
] as const

/** Words in a quick hand. Nobody can read them, and he neither. */
const writing = (
  cut: Cutter,
  [from, to, y]: readonly [number, number, number],
  seed: number,
) => {
  let x = from
  for (let i = seed; x < to - 0.8; i += 1) {
    const long = 0.9 + ((i * 5) % 4) * 0.45
    const count = Math.round(long / 0.24)
    beam(
      cut,
      range(0, count).flatMap((n) => [
        x + n * 0.24,
        y + (n % 2 ? 0.17 : -0.12) - (n === 1 && i % 2 ? 0.3 : 0),
      ]),
      [2, 3.4, 2.4, 3.2],
      INK,
    )
    x += long + 0.55
  }
}

/** A great O full of evening, with a small castle at its foot and gold around it. */
const initial = (cut: Cutter) => {
  const { x, y } = LETTER
  const round = (reach: number) =>
    ellipse(at(x), at(y), at(reach * 0.94), at(reach), 44)
  // The field that it stands on, a little askew
  cut(
    cells(x - 5.1, y - 5.3, x + 5, y - 5.1, x + 5.1, y + 5.3, x - 5, y + 5.1),
    {
      colors: ["#4450c0", "#7a48b8", "#b04890", "#3c6cc4"],
      light: 0.62,
      unlit: 0.42,
      shines: true,
      cut: shards(96, 3),
      inner: 2.4,
      lead: 6,
    },
  )
  cut(round(4.9), {
    colors: GILT,
    light: 0.8,
    unlit: 0.4,
    cut: fan(at(x), at(y), 26),
    lead: 6,
  })
  const evening = [
    { top: -3.8, colors: ["#5a6ad0", "#6a7cdc"], light: 0.7 },
    { top: -1.7, colors: ["#b478d0", "#a56ac4"], light: 0.78 },
    { top: 0, colors: ["#f2908c", "#f6a48e"], light: 0.86 },
    { top: 1.6, colors: ["#ffc86a", "#ffd98a"], light: 0.96 },
  ]
  for (const { top, colors, light } of evening) {
    const turn = Math.asin(top / 3.8)
    const edge = range(0, 16).flatMap((i) => {
      const way = turn + ((Math.PI - 2 * turn) * i) / 16
      return [x + Math.cos(way) * 3.57, y + Math.sin(way) * 3.8]
    })
    cut(cells(...edge), {
      colors,
      light,
      unlit: 0.42,
      shines: true,
      cut: upright(74),
      lead: 4.6,
    })
  }
  const dark = { colors: ["#3a2c66", "#443474"], light: 0.34, lead: 4 }
  for (const [aside, half, high] of [
    [-1.25, 0.34, 0.95],
    [-0.15, 0.52, 1.5],
    [0.95, 0.36, 0.75],
  ]) {
    const [u, foot] = [x + aside, y + 3.2]
    cut(
      cells(
        u - half,
        foot,
        u - half,
        foot - high,
        u - half * 1.5,
        foot - high,
        u,
        foot - high - 0.9,
        u + half * 1.5,
        foot - high,
        u + half,
        foot - high,
        u + half,
        foot,
      ),
      dark,
    )
  }
  slab(cut, [x - 0.3, y + 2, x, y + 2.45], {
    colors: ["#ffe2a0"],
    light: 1,
    lead: 2,
  })
}

/** What grows out of a letter, if one leaves it alone for long enough. */
const vine = (cut: Cutter) => {
  const way = [
    21, 11.6, 20.2, 13, 18.8, 12.8, 17.4, 13.8, 15.8, 13.4, 14.8, 12.4,
  ]
  beam(cut, way, [7, 6, 6, 5, 4, 2], { colors: VINE, light: 0.5 })
  for (const [x, y, lean] of [
    [20.2, 13.1, 0.9],
    [18.6, 12.9, -0.8],
    [17.4, 13.9, 0.8],
    [15.7, 13.4, -0.8],
  ]) {
    cut(
      cells(
        x,
        y,
        x + lean * 0.3,
        y + 0.75,
        x + lean * 1.3,
        y + 0.6,
        x + lean,
        y,
      ),
      { colors: VINE, light: 0.54, lead: 4, isSoft: true },
    )
  }
}

/** In the margins of old books knights fight with snails, and the snails win. */
const snail = (cut: Cutter, x: number, foot: number) => {
  cut(
    cells(
      x - 2.6,
      foot,
      x - 2.5,
      foot - 0.35,
      x + 1,
      foot - 0.6,
      x + 1.6,
      foot - 2,
      x + 2.5,
      foot - 2,
      x + 2.4,
      foot - 0.7,
      x + 1.7,
      foot,
    ),
    {
      colors: ["#8a7a9a", "#968aa6"],
      light: 0.48,
      cut: strips(0.3, 60),
      isSoft: true,
      lead: 5,
    },
  )
  for (const aside of [1.8, 2.4]) {
    beam(cut, [x + aside, foot - 1.9, x + aside + 0.3, foot - 2.9], [4, 3], {
      colors: ["#968aa6"],
    })
  }
  const [u, v] = [at(x - 0.5), at(foot - 1.55)]
  // Its house goes round and round, each turn in a color of its own
  for (const [reach, colors] of [
    [1.6, ["#f0954c", "#e07c3c"]],
    [1.1, ["#e06a9c", "#c8588c"]],
    [0.6, ["#ffd070"]],
  ] as const) {
    const aside = at((1.6 - reach) * 0.25)
    cut(ellipse(u + aside, v + aside, at(reach), at(reach * 0.94), 30), {
      colors,
      light: 0.72,
      unlit: 0.46,
      shines: true,
      cut: fan(u + aside, v + aside, reach > 1.5 ? 11 : 7),
      lead: 5,
    })
  }
}

export const margin: Character = {
  hues: {
    wall: ["#4a4434", "#544c3a", "#403a2e"],
    column: ["#84744e", "#907f56"],
    niche: ["#5e5640", "#685f46"],
    deep: ["#2c261e", "#342c22"],
  },
  stone: ["#403a36", "#4a423c", "#36302e", "#524a42"],
  window: null,
  windowsAt: [],
  shine: { x: at(LETTER.x), y: at(LETTER.y) },
  hasNave: false,
  hasSlabs: false,
  hasLamps: false,
  hasRoses: false,
  boards: ["#b89c60", "#c4a86c", "#ac9056"],
  back(cut) {
    // The cover of the book, and its page, which has curled up at the corner
    slab(cut, [1, 0, 31, 16], {
      colors: LEATHER,
      light: 0.34,
      cut: shards(180, 7),
      inner: 2.4,
    })
    cut(cells(2, 0, 31, 0, 31, 15.2, 16, 15.5, 4.2, 15.3, 2.9, 13.6, 2.2, 8), {
      colors: PAPER,
      light: glow(LETTER.x, LETTER.y, 18, 0.24, 0.38),
      unlit: 0.56,
      cut: shards(230, 2),
      inner: 1.6,
      lead: 6,
    })
    // Two lines that nobody was to write beyond
    for (const x of [4.3, 4.7]) {
      beam(cut, [x, 0, x + 0.1, 15.3], 2.4, {
        colors: ["#7a5aa0"],
        light: 0.5,
        lead: 1.6,
      })
    }
    for (const [i, line] of LINES.entries()) writing(cut, line, i * 3 + 1)
    initial(cut)
    vine(cut)
    snail(cut, 26.6, 15.7)
  },
}
