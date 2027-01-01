import { fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab, upright } from "./tools"

const PAPER = ["#b89a5c", "#c4a668", "#ac8e52"]
const LEATHER = ["#6a4a3c", "#765444", "#5e4034"]
const INK = { colors: ["#2c2a34"], light: 0.28, lead: 1.5 }
const GILT = ["#d8a840", "#e4b850", "#c89834"]
const VINE = ["#4a9a6c", "#58a878", "#3e8a5e"]
/** The first letter of all that is written in here. */
const LETTER = { x: 26.3, y: 5.9 }
/** What is written between the ledges: from where to where, and how far down. */
const LINES = [
  [7.4, 20.4, 5.3],
  [5.4, 21.6, 8.3],
  [5.4, 20.4, 11.3],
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
    cells(x - 4, y - 4.3, x + 3.9, y - 4.1, x + 4, y + 4.3, x - 3.9, y + 4.1),
    {
      colors: ["#3c4a8c", "#465498", "#34407c"],
      light: 0.5,
      unlit: 0.62,
      cut: shards(96, 3),
      inner: 2.4,
      lead: 6,
    },
  )
  cut(round(3.8), {
    colors: GILT,
    light: 0.62,
    unlit: 0.5,
    cut: fan(at(x), at(y), 26),
    lead: 6,
  })
  const evening = [
    { top: -2.9, colors: ["#5a6ad0", "#6a7cdc"], light: 0.7 },
    { top: -1.3, colors: ["#b478d0", "#a56ac4"], light: 0.78 },
    { top: 0, colors: ["#f2908c", "#f6a48e"], light: 0.86 },
    { top: 1.2, colors: ["#ffc86a", "#ffd98a"], light: 0.96 },
  ]
  for (const { top, colors, light } of evening) {
    const turn = Math.asin(top / 2.9)
    const edge = range(0, 16).flatMap((i) => {
      const way = turn + ((Math.PI - 2 * turn) * i) / 16
      return [x + Math.cos(way) * 2.72, y + Math.sin(way) * 2.9]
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
    [-1.2, 0.35, 1.5],
    [-0.35, 0.5, 2.3],
    [0.6, 0.36, 1.2],
  ]) {
    const [u, foot] = [x + aside, y + 2.45]
    cut(
      cells(
        u - half,
        foot,
        u - half,
        foot - high,
        u - half * 1.5,
        foot - high,
        u,
        foot - high - 0.95,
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
  slab(cut, [x - 0.48, y + 0.5, x - 0.2, y + 0.9], {
    colors: ["#ffe2a0"],
    light: 1,
    lead: 2,
  })
}

/** What grows out of a letter, if one leaves it alone for long enough. */
const vine = (cut: Cutter) => {
  const way = [
    23, 9.8, 22.4, 11.2, 23.4, 12.6, 25.4, 12.4, 27.4, 11.2, 29.2, 11.6, 30.2,
    10.4,
  ]
  beam(cut, way, [7, 6, 6, 5, 5, 4, 2], { colors: VINE, light: 0.5 })
  for (const [x, y, lean] of [
    [22.4, 11.3, -0.7],
    [24.4, 12.7, 0.9],
    [26.6, 11.6, -0.6],
    [29.3, 11.6, 0.9],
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
  cut(ellipse(u, v, at(1.55), at(1.45), 30), {
    colors: ["#c8743c", "#d48448", "#b86830"],
    light: 0.5,
    cut: fan(u, v, 11, [at(0.55), at(1.05)]),
    lead: 6,
  })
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
      light: glow(LETTER.x, LETTER.y, 15, 0.24, 0.44),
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
