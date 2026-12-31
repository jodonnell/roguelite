import { fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells } from "./joinery"

const WOOD = { colors: ["#8a6248", "#966c50", "#7c563e"] }
const BRASS = { colors: ["#b08a44", "#a07c3a"], light: 0.54 }
const THREAD = { colors: ["#a89c7c"], light: 0.44 }
const HORN = [
  ["#7a5a48", "#86644f"],
  ["#4f6a80", "#5a768c"],
  ["#6a5480", "#765f8c"],
]

/** Cloth that is woven to and fro. */
const tweed = (x: number, y: number) => {
  const column = Math.floor(x / 66)
  const along = x - column * 66
  return (
    column * 90 +
    Math.floor((y + (column % 2 ? along : -along) * 0.7 + 200) / 40)
  )
}
/** Silk, quilted. */
const quilt = (x: number, y: number) =>
  Math.floor((x + y * 1.5) / 168) * 70 + Math.floor((x - y * 1.5 + 3000) / 168)

/** A button that lies flat, seen from its side. */
const button = (cut: Cutter, x: number, y: number, wide: number, i: number) => {
  cut(
    cells([
      x + 0.12,
      y,
      x + wide - 0.12,
      y,
      x + wide,
      y + 0.3,
      x + wide,
      y + 0.66,
      x + wide - 0.16,
      y + 0.94,
      x + 0.16,
      y + 0.94,
      x,
      y + 0.66,
      x,
      y + 0.3,
    ]),
    {
      colors: HORN[i % 3],
      light: 0.5,
      unlit: 0.66,
      cut: strips(0, 74),
      lead: 6.5,
    },
  )
}

/** Holes for his buttons, through which the day comes in. */
const buttonhole = (cut: Cutter, x: number, y: number, high: number) => {
  const lens = (grow: number) =>
    cells([
      x,
      y - high / 2 - grow,
      x + 0.55 + grow,
      y - high * 0.22,
      x + 0.62 + grow,
      y + high * 0.2,
      x,
      y + high / 2 + grow,
      x - 0.62 - grow,
      y + high * 0.2,
      x - 0.55 - grow,
      y - high * 0.22,
    ])
  cut(lens(0.42), {
    colors: ["#7c7050", "#887c5a"],
    light: 0.44,
    unlit: 0.66,
    // Stitches, all round
    cut: fan(at(x), at(y), 34),
    lead: 6,
    inner: 2.4,
  })
  cut(lens(0), {
    colors: ["#c8c08c", "#d6ce9c", "#b8b07c"],
    light: 0.8,
    unlit: 0.42,
    shines: true,
    cut: shards(46, Math.round(x)),
    lead: 5,
    inner: 2.6,
  })
}

const hanger = (cut: Cutter) => {
  // Its hook goes up through the hatch, and holds all of it.
  cut(limb(cells([32, 4, 32, 1.2, 32.2, -0.4, 33, -1]), [12, 11, 9]), {
    ...BRASS,
    lead: 6,
  })
  for (const way of [-1, 1]) {
    cut(
      limb(
        cells([32, 4.5, 32 + way * 3.6, 5, 32 + way * 7, 6.4]),
        [22, 20, 11],
      ),
      {
        ...WOOD,
        light: 0.5,
        cut: strips(way * 0.24, 130),
        lead: 6.5,
      },
    )
  }
  board(cut, [25, 6, 14, 0.42], { ...WOOD, light: 0.56 })
  cut(box(at(30), at(4), at(4), at(0.42)), {
    ...WOOD,
    light: 0.56,
    cut: strips(0, 90),
    lead: 6,
  })
}

/** Wash at thirty. Don't iron. Don't lose him. */
const label = (cut: Cutter) => {
  cut(cells([8.2, 3, 13.6, 2.7, 13.7, 5.5, 8.3, 5.8]), {
    colors: ["#b4ac90", "#beb69a"],
    light: 0.46,
    unlit: 0.64,
    cut: strips(-0.05, 104),
    lead: 6,
  })
  const INK = { colors: ["#4a4468"], light: 0.34, lead: 1 }
  // A tub, an iron that is crossed out, and a giant
  cut(limb(cells([8.9, 3.7, 9.1, 4.7, 10.1, 4.65, 10.3, 3.6]), [4]), INK)
  cut(limb(cells([8.9, 4.05, 9.3, 3.9, 9.7, 4.08, 10.2, 3.9]), [3]), INK)
  cut(
    limb(cells([10.8, 4.6, 11, 4, 11.7, 3.9, 11.85, 4.55, 10.8, 4.6]), [4]),
    INK,
  )
  cut(limb(cells([10.7, 3.5, 11.9, 4.9]), [3.4]), INK)
  cut(limb(cells([11.9, 3.5, 10.7, 4.95]), [3.4]), INK)
  cut(ellipse(at(12.8), at(3.6), 13, 13, 14), INK)
  cut(limb(cells([12.8, 3.8, 12.8, 4.3, 12.5, 4.85]), [4]), INK)
  cut(limb(cells([12.8, 4.3, 13.1, 4.82]), [4]), INK)
  cut(limb(cells([12.4, 4.05, 13.2, 4.05]), [4]), INK)
  for (const [x, y] of [
    [8.2, 3],
    [13.6, 2.7],
    [13.7, 5.5],
    [8.3, 5.8],
  ]) {
    beam(cut, [x - 0.3, y - 0.2, x + 0.3, y + 0.2], 0.09, THREAD)
  }
}

const pocket = (cut: Cutter) => {
  cut(box(at(17.6), at(9.6), at(29), at(7)), {
    colors: ["#4a4438", "#544e40", "#403a30"],
    light: 0.34,
    unlit: 0.62,
    cut: tweed,
    lead: 5,
    inner: 2.4,
  })
  // A tin of mints, as big as a cart
  cut(box(at(36), at(13.3), at(6), at(2.7)), {
    colors: ["#4a8288", "#548e94", "#40767c"],
    light: 0.42,
    unlit: 0.62,
    cut: strips(0, 118),
    lead: 7,
  })
  cut(box(at(35.8), at(12.9), at(6.4), at(0.7)), {
    colors: ["#5a949a", "#4e868c"],
    light: 0.48,
    unlit: 0.62,
    cut: strips(0, 140),
    lead: 6,
  })
  cut(ellipse(at(39), at(14.75), at(0.9), at(0.8), 20), {
    colors: ["#b8b494", "#a8a484"],
    light: 0.46,
    cut: fan(at(39), at(14.75), 8),
    lead: 5,
  })
  // His handkerchief, not a clean one
  cut(
    cells([
      18, 16, 18.2, 13.6, 19.4, 12.2, 20.4, 13, 21.8, 12.6, 22.8, 14.3, 24.4,
      14.8, 25.2, 16,
    ]),
    {
      colors: ["#8a88a4", "#9694b0", "#7e7c98"],
      light: 0.4,
      unlit: 0.62,
      cut: fan(at(20.6), at(17.4), 15),
      lead: 6,
    },
  )
  // The other half of the ticket, that he looked for everywhere else
  cut(
    cells([
      30.6, 16, 30.9, 12.7, 33.6, 12.95, 33.5, 13.6, 33.9, 14, 33.3, 14.5, 33.7,
      15.1, 33.2, 16,
    ]),
    {
      colors: ["#b8a878", "#c2b284"],
      light: 0.48,
      unlit: 0.64,
      cut: strips(0.09, 96),
      lead: 6,
    },
  )
  const INK = { colors: ["#4a4468"], light: 0.34, lead: 1 }
  cut(limb(cells([31.6, 13.7, 31.4, 15.1]), [6]), INK)
  cut(
    limb(
      cells([32.3, 13.75, 32.9, 13.85, 32.6, 14.35, 32.8, 14.9, 32.1, 15]),
      [6],
    ),
    INK,
  )
}

/** Frayed threads round the hole in it. */
const hole = (cut: Cutter) => {
  cut(box(at(45.8), at(12.6), at(18), at(4)), {
    colors: ["#2c2a4a", "#322f52", "#262442"],
    light: 0.34,
    unlit: 0.62,
    cut: quilt,
    lead: 5,
    inner: 2.4,
  })
  for (let i = 0; i < 7; i += 1) {
    const y = 13.05 + i * 0.44
    const far = 0.7 + ((i * 3) % 4) * 0.28
    cut(
      limb(
        cells([
          45.7,
          y,
          45.7 + far * 0.6,
          y + (i % 2 ? 0.2 : -0.1),
          45.7 + far,
          y + 0.24,
        ]),
        [5, 4, 2],
      ),
      {
        ...THREAD,
        lead: 3,
      },
    )
  }
}

const buttons = (cut: Cutter) => {
  // They came off, one by one, and nobody sewed them on.
  for (let i = 0; i < 6; i += 1) {
    const lean = i === 0 ? 0 : ((i * 7) % 5) * 0.08 - 0.16
    button(cut, 64 + lean, 10 + i, i % 2 ? 3.8 : 4, i)
  }
  for (let i = 0; i < 3; i += 1)
    button(cut, 69 + (i % 2) * 0.12, 13 + i, 3.9, i + 1)
  // One of them still hangs by a thread.
  beam(cut, [79.4, 5.8, 79.9, 9.4], 0.1, THREAD)
  cut(ellipse(at(80), at(10.5), at(1.2), at(1.2), 26), {
    colors: HORN[2],
    light: 0.48,
    unlit: 0.64,
    cut: fan(at(80), at(10.5), 10),
    lead: 6.5,
  })
  for (const [u, v] of [
    [-0.3, -0.3],
    [0.3, -0.3],
    [-0.3, 0.3],
    [0.3, 0.3],
  ]) {
    cut(ellipse(at(80 + u), at(10.5 + v), 9, 9, 10), {
      colors: ["#241f3a"],
      light: 0.24,
      lead: 2,
    })
  }
}

export const toothyPassage: Character = {
  hues: {
    wall: ["#44306a", "#4a3672", "#3e2c60"],
    column: ["#6a5488"],
    niche: ["#4e4282"],
    deep: ["#241c44"],
  },
  stone: ["#54503e", "#5e5a46", "#4a4636", "#686250"],
  stoneCut: tweed,
  window: null,
  shine: { x: at(56), y: at(7) },
  sun: { x: at(40), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, 0, at(96), at(18)), {
      colors: ["#472f66", "#4f356f", "#3f2a5c", "#553b78"],
      light: 0.4,
      unlit: 0.62,
      cut: quilt,
      inner: 3,
    })
    // Seams, where the back meets the sleeve
    for (const [x, way] of [
      [17.4, 1],
      [48.6, -1],
      [73.4, 1],
    ]) {
      cut(
        limb(cells([x, -0.5, x + way * 0.5, 4, x, 9, x - way * 0.4, 18]), [11]),
        {
          colors: ["#6a5290", "#5e4882"],
          light: 0.46,
          cut: (_, y) => Math.floor(y / 30),
          lead: 5,
          inner: 2.4,
        },
      )
    }
    for (const x of [20.6, 43.6, 56.6])
      buttonhole(cut, x, x > 50 ? 6.9 : 5.4, x > 50 ? 2.6 : 4)
    buttonhole(cut, 88.4, 10.6, 3.2)
    label(cut)
    hanger(cut)
    pocket(cut)
    hole(cut)
    buttons(cut)
  },
}
