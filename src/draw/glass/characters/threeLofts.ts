import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

const WOOD = { colors: ["#5c4a5e", "#665268", "#524256"] }
const HAY = ["#9a7a3c", "#a88644", "#8a6c36", "#b49250"]
const MOON = { x: at(16), y: at(5.4) }
const HUB = { x: 16, y: 20 }

/** Straws that stick out of whatever hay there is. */
const straws = (cut: Cutter, from: number, to: number, y: number) => {
  for (let i = 0; from + i * 0.62 < to; i += 1) {
    const x = from + i * 0.62
    const lean = ((i * 7) % 5) / 5 - 0.4
    cut(
      limb(
        cells([x, y + 0.5, x + lean, y - 0.2 - ((i * 3) % 4) * 0.1]),
        [5, 2],
      ),
      {
        colors: HAY,
        light: 0.46,
        unlit: 0.64,
        lead: 3,
      },
    )
  }
}

const gable = (cut: Cutter) => {
  // Planks under the roof, and what was put up to hold them
  cut(box(0, 0, at(32), at(14)), {
    colors: ["#2a2a58", "#30305f", "#262650", "#343266"],
    light: (x, y) =>
      0.3 +
      0.2 * Math.exp(-((Math.hypot(x - MOON.x, y - MOON.y) / at(8)) ** 2)),
    unlit: 0.62,
    cut: strips(0, 84),
    inner: 2.6,
  })
  cut(ellipse(MOON.x, MOON.y, at(3.3), at(3.3), 40), {
    ...WOOD,
    light: 0.46,
    cut: fan(MOON.x, MOON.y, 18),
    lead: 7,
  })
  cut(ellipse(MOON.x, MOON.y, at(2.85), at(2.85), 40), {
    colors: ["#3c5ca4", "#4668b0", "#345296", "#5074b8"],
    light: 0.72,
    unlit: 0.4,
    shines: true,
    cut: shards(74, 3),
    lead: 5,
    inner: 3.2,
  })
  // The moon, with its own cap on: it is as tired as they are.
  const [x, y] = [MOON.x + 16, MOON.y + 24]
  cut(ellipse(x, y, at(1.4), at(1.4), 30), {
    colors: ["#f0e4b4", "#e8d8a0", "#f6ecc8"],
    light: 0.92,
    unlit: 0.46,
    shines: true,
    cut: shards(56, 6),
    lead: 5,
    inner: 2.6,
  })
  cut(
    [
      x - 78,
      y - 36,
      x - 34,
      y - 104,
      x + 40,
      y - 118,
      x + 112,
      y - 60,
      x + 118,
      y - 18,
      x + 96,
      y - 40,
      x + 74,
      y - 34,
    ],
    {
      colors: ["#8a78c0", "#9886cc"],
      light: 0.7,
      unlit: 0.46,
      shines: true,
      cut: strips(0.3, 36),
      lead: 5,
    },
  )
  for (const u of [-22, 26]) {
    cut(limb([x + u - 13, y + 2, x + u, y + 9, x + u + 13, y + 2], [3]), {
      colors: ["#6a5a50"],
      light: 0.4,
      lead: 1,
    })
  }
}

/** Two legs and a board: what the wheel turns on. */
const stand = (cut: Cutter) => {
  for (const way of [-1, 1]) {
    beam(cut, [HUB.x + way * 6.4, 34, HUB.x + way * 0.5, 16.4], 0.6, {
      ...WOOD,
      light: 0.46,
    })
  }
  beam(cut, [HUB.x - 4.6, 30.4, HUB.x + 4.2, 28.2], 0.4, WOOD)
  board(cut, [HUB.x - 2, 17, 4, 0.46], { ...WOOD, light: 0.56 })
  // A drop of lamp oil, a book and a glass of water, for the one on top
  cut(cells([14.4, 17, 14.55, 16.2, 14.95, 16.2, 15.1, 17]), {
    colors: ["#5a86a8"],
    light: 0.5,
    lead: 4,
  })
  board(cut, [16.6, 16.72, 1.1, 0.26], { colors: ["#7a5a9a"], light: 0.5 })
}

/** The blankets of all three, with a drawer for each */
const chest = (cut: Cutter) => {
  for (const [i, y] of [31.36, 32.24, 33.12].entries()) {
    board(cut, [24.2, y, 3.6, 0.84], { ...WOOD, light: 0.44 + i * 0.02 })
    cut(ellipse(at(26), at(y + 0.42), 7, 7, 10), {
      colors: ["#c8a04c"],
      light: 0.6,
      lead: 4,
    })
    // Nobody ever folds them.
    cut(
      cells([24.7 + i * 0.7, y, 25.7 + i * 0.7, y, 25.5 + i * 0.7, y + 0.4]),
      {
        colors: [["#5a9698"], ["#b49a5c"], ["#8a78b8"]][i],
        light: 0.52,
        lead: 4,
      },
    )
  }
  board(cut, [24, 31, 4, 0.4], { ...WOOD, light: 0.54 })
}

/** How a loft is held: posts at its edge, or a slanting prop to the wall. */
const loft = (cut: Cutter, from: number, to: number, y: number) => {
  const isLeft = from < 16
  const wall = isLeft ? 1 : 31
  const edge = isLeft ? to - 0.9 : from + 0.9
  beam(cut, [wall, y + 2.7, edge, y + 0.4], 0.34, { ...WOOD, light: 0.44 })
  for (let x = from + 0.4; x < to - 0.2; x += 1.1) {
    board(cut, [x, y + 0.42, 0.5, 0.5], { ...WOOD, light: 0.42 })
  }
  board(cut, [from, y, to - from, 0.46], { ...WOOD, light: 0.54 })
}

const windowsBelow = (cut: Cutter) => {
  for (const x of [6.2, 25.8]) {
    cut(arch(at(x), at(20.6), at(3), at(4.8)), {
      ...WOOD,
      light: 0.42,
      cut: fan(at(x), at(17), 16),
      lead: 6,
    })
    cut(arch(at(x), at(20.3), at(2.4), at(4.2)), {
      colors: ["#34508c", "#3c5a98", "#2e4880"],
      light: 0.62,
      unlit: 0.42,
      shines: true,
      cut: bricks(48, 62, Math.round(x)),
      lead: 5,
      inner: 3,
    })
  }
  // Slippers, in three sizes, by the hay
  for (const [i, x] of [11.2, 12.5, 13.6].entries()) {
    const big = 0.55 - i * 0.09
    cut(
      cells([
        x,
        34,
        x,
        34 - big,
        x + big * 0.9,
        34 - big * 0.7,
        x + big * 1.7,
        34,
      ]),
      {
        colors: [["#5a9a90", "#8068b4", "#b8803c"][i]],
        light: 0.5,
        lead: 4,
      },
    )
  }
}

export const threeLofts: Character = {
  hues: {
    wall: ["#2a2c5a", "#303262", "#262852"],
    column: ["#524c80"],
    niche: ["#3a4078"],
    deep: ["#1c1e44"],
  },
  stone: ["#544460", "#5e4c6a", "#4a3c56", "#665470"],
  window: null,
  windowsAt: [{ x: 27.6, y: 24 }],
  shine: MOON,
  sun: { x: at(13), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back: waking((cut) => {
    cut(box(0, at(12), at(32), at(24)), {
      colors: ["#26305c", "#2c3664", "#222a54", "#303a6a"],
      light: 0.36,
      unlit: 0.62,
      cut: bricks(132, 70, 4),
      inner: 2.6,
    })
    gable(cut)
    windowsBelow(cut)
    stand(cut)
    loft(cut, 1, 8, 25)
    loft(cut, 25, 31, 28)
    chest(cut)
    for (const [x, high] of [
      [2.2, 8.4],
      [29.8, 8.4],
    ]) {
      beam(cut, [x, 11, x, high], 0.5, { ...WOOD, light: 0.44 })
    }
    straws(cut, 1.2, 7.8, 25)
    straws(cut, 21, 26, 11)
  }),
  front: waking((cut) => {
    // The heap at the wall is hay, as deep as one likes.
    cut(cells([1, 28.27, 3, 28.27, 3, 29.2, 7.8, 34, 1, 34]), {
      colors: HAY,
      light: 0.3,
      unlit: 0.56,
      cut: (x, y) => {
        const layer = Math.floor((y + Math.sin(x / 90) * 14) / 46)
        const lean = layer % 2 ? 0.7 : -0.6
        return layer * 60 + Math.floor((x + y * lean) / 30) + 900
      },
      lead: 6,
      inner: 2.4,
    })
  }),
}
