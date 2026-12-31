import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter, Glass } from "../sheet"
import type { Character } from "./character"

const MARBLE = ["#a9b9d0", "#9cadc8", "#b8c6d8", "#a4b0cc"]
const GOWN = ["#4f8f8c", "#3f7f86", "#5a9f94", "#47878f"]
const CLOAK = ["#7a5a90", "#6c4e84", "#88669c", "#624878"]
const HAIR = ["#b49c68", "#c4ae78", "#a48c5c"]
const GOLD = ["#b8924a", "#c8a258"]
const WOOD = ["#8a6a5a", "#7a5c50", "#9a7864"]
const ROOM = ["#6a6490", "#5e5a86", "#76709a", "#645e8a"]
/** From cells to pixels; her head was drawn at another place, and moved here. */
const cells = (points: readonly number[], aside = 0) =>
  points.map((value, i) => (i % 2 ? (17 + value) * 60 : (value + aside) * 60))
const HEAD = 5.5

/** Planks on poles, which the sculptors never took away. */
const scaffold = (
  cut: Cutter,
  poles: readonly (readonly [x: number, top: number, bottom: number])[],
  planks: readonly (readonly [row: number, from: number, to: number])[],
) => {
  const wood = { colors: WOOD, light: 0.6, unlit: 0.7 }
  for (const [x, top, bottom] of poles) {
    cut(limb([x * 60, bottom * 60, x * 60, top * 60], [9, 8]), {
      ...wood,
      cut: strips(Math.PI / 2, 98),
      lead: 5,
    })
  }
  for (const [row, from, to] of planks) {
    cut(box(from * 60, row * 60 + 16, (to - from) * 60, 15), {
      ...wood,
      cut: strips(0, 60),
    })
  }
}

/** A gallery with one statue in it. She was made standing. */
export const lowGallery: Character = {
  hues: {
    wall: ROOM,
    column: ["#8a84a8", "#948eb0"],
    niche: ["#3c3a70", "#44427a"],
    deep: ["#2e2e60", "#36366a"],
  },
  stone: ["#564f78", "#4c466c", "#625a84", "#524c74"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  shine: { x: 3240, y: 250 },
  sun: { x: 3000, y: -560 },
  back(cut) {
    cut(box(60, 60, 5640, 960), {
      colors: ROOM,
      light: 0.4,
      unlit: 0.6,
      cut: bricks(200, 100, 3),
      inner: 2.2,
    })
    // Windows high up, one after the other, and empty stands between them
    for (let i = 0; i < 9; i += 1) {
      const x = 420 + i * 620
      cut(arch(x, 560, 250, 440), {
        colors: ["#8a84a8", "#948eb0"],
        light: 0.5,
        cut: fan(x, 300, 16),
        lead: 7,
      })
      cut(arch(x, 540, 194, 396), {
        colors: ["#c4d8ec", "#a8c4e4", "#d8dcec", "#b4b8e0"],
        light: 0.7,
        unlit: 0.42,
        cut: (px, py) =>
          Math.floor((px - x + 97) / 65) * 9 +
          Math.floor((py + (px - x) * 0.2) / 84),
        shines: true,
        lead: 5,
      })
    }
    // The inside of her cloak, hung in folds over the way below
    cut(cells([12, 0, 13, -5, 74, -5, 76, 0]), {
      colors: CLOAK,
      light: 0.42,
      unlit: 0.62,
      cut: (x, y) => Math.floor((x + Math.sin(y / 46 + x / 300) * 22) / 88),
      lead: 7,
    })
    for (let i = 0; i < 15; i += 1) {
      const x = 900 + i * 242
      cut(limb([x, 800, x + 16, 900, x - 6, 1018], [5, 7, 3]), {
        colors: GOLD,
        light: 0.5,
        cut: strips(1.5, 38),
        lead: 4,
      })
    }
    // Her head, on her hand
    const marble: Glass = {
      colors: MARBLE,
      light: 0.54,
      unlit: 0.64,
      isSoft: true,
      lead: 7,
    }
    const at = (points: readonly number[]) => cells(points, HEAD)
    const round = (x: number, y: number, wide: number, high = wide) =>
      ellipse((x + HEAD) * 60, (17 + y) * 60, wide * 60, high * 60, 40)
    cut(
      at([
        67, -10.4, 66.6, -12.4, 68.4, -14.2, 72, -14.9, 76, -14, 78, -11.6, 78,
        -8.6, 76.4, -5.6, 75, -7.4, 75, -10, 73.4, -12, 70, -12.2, 68.4, -11.4,
      ]),
      {
        ...marble,
        colors: HAIR,
        cut: fan((72 + HEAD) * 60, 8 * 60, 18, [210, 290]),
      },
    )
    cut(round(77.8, -12.4, 1.5), {
      ...marble,
      colors: HAIR,
      cut: fan((77.8 + HEAD) * 60, 4.6 * 60, 7, [48]),
      isSoft: false,
    })
    cut(
      at([
        64, -8, 67, -7, 69.6, -2.4, 71.6, -0.1, 74.4, -0.1, 74.8, -5, 75.6,
        -6.4, 74, -7, 72.4, -6, 71.6, -3.4, 69, -8, 65, -9,
      ]),
      {
        ...marble,
        cut: strips(1, 118),
      },
    )
    cut(
      at([
        67.4, -8.6, 67, -10.6, 68.6, -12.6, 71.6, -13.2, 74.4, -12, 75.4, -9.6,
        74.6, -7, 72, -5.6, 69, -6.4,
      ]),
      {
        ...marble,
        light: 0.6,
        cut: (x, y) => {
          const turn = Math.atan2(y - 7.8 * 60, x - (71.2 + HEAD) * 60)
          const far = Math.hypot(y - 7.8 * 60, x - (71.2 + HEAD) * 60)
          return far < 120
            ? Math.floor(turn + 4)
            : 20 + Math.floor((turn + 4) * 1.9)
        },
      },
    )
    cut(at([70.6, -9.6, 70.1, -8.3, 70.7, -7.9, 71.4, -8.2, 71.1, -9.4]), {
      ...marble,
      light: 0.6,
      lead: 5,
    })
    cut(round(75.6, -8.9, 0.55, 0.85), {
      ...marble,
      cut: strips(0, 40),
      lead: 5,
    })
    cut(round(75.6, -7.6, 0.4), {
      colors: GOLD,
      light: 0.6,
      cut: fan((75.6 + HEAD) * 60, 9.4 * 60, 4),
      lead: 4,
    })
  },
  front(cut) {
    const part = { light: 0.6, unlit: 0.7, isSoft: false, lead: 7 }
    // From her knees to her hip she wears a gown. The stone is all hers.
    const gown: number[] = [
      14, -4.74, 16, -4.74, 26, -9.74, 36, -9.74, 44, -5.74, 45, -5.74, 45, -4,
      14, -4,
    ]
    cut(cells(gown), {
      ...part,
      colors: GOWN,
      cut: (x, y) => {
        const fold = x + (y - 720) * (x < 1860 ? 1.6 : -1.5)
        return (
          Math.floor(fold / 118) +
          Math.floor((y - Math.abs(x - 1860) * 0.1) / 190) * 60
        )
      },
    })
    cut(cells([44.6, -5.74, 48, -5.74, 48.6, -4, 45, -4]), {
      ...part,
      colors: GOLD,
      cut: strips(0.2, 54),
    })
    cut(cells([48, -5.74, 66, -5.74, 69, -8.74, 73, -8.74, 73, -4, 48.6, -4]), {
      ...part,
      colors: GOWN,
      cut: (x, y) =>
        x > 3930
          ? 900 +
            Math.floor(Math.atan2(y - 760, x - 4180) * 3.2) +
            Math.floor(Math.hypot(y - 760, x - 4180) / 130) * 20
          : Math.floor((x + (y - 720) * 0.7) / 148) * 2 + (y > 700 ? 1 : 0),
    })
    // The hem of the cloak hangs down from her, over the way below.
    for (let i = 0; i < 30; i += 1) {
      const x = 14 + i * 1.966
      const long = 0.55 + ((i * 7) % 5) * 0.07
      cut(
        cells([
          x,
          -4.05,
          x + 1.966,
          -4.05,
          x + 1.7,
          -4 + long * 0.8,
          x + 0.98,
          -4 + long,
          x + 0.26,
          -4 + long * 0.8,
        ]),
        {
          ...part,
          colors: CLOAK,
          cut: strips(0, 60),
          lead: 5,
        },
      )
    }
    // Her feet: the soles look at whoever comes in.
    cut(
      cells([
        14, -4.74, 14, -2.4, 11.6, -1, 8.6, -0.5, 7, -1, 6.7, -3.2, 7.2, -4.5,
        9.2, -5, 11.4, -5.4,
      ]),
      {
        ...part,
        colors: MARBLE,
        isSoft: true,
        cut: shards(120, 2),
      },
    )
    cut(
      cells([
        7.05, -0.9, 6.8, -3.1, 7.3, -4.4, 8.2, -4.2, 8.3, -2.6, 8.1, -0.9,
      ]),
      {
        ...part,
        colors: ["#c8a8b8", "#bc9cb0"],
        isSoft: true,
        cut: strips(Math.PI / 2, 70),
        lead: 5,
      },
    )
    for (let i = 0; i < 5; i += 1) {
      const [x, y] = [7.35 + i * 0.52, -4.95 - i * 0.13]
      const size = 0.43 - i * 0.035
      cut(ellipse(x * 60, (17 + y) * 60, size * 54, size * 78, 20), {
        ...part,
        colors: MARBLE,
        lead: 5,
      })
    }
    scaffold(
      cut,
      [
        [9.4, 14, 17],
        [12.7, 14, 17],
        [12.6, 6.4, 11.4],
        [14.6, 3.4, 12],
        [20.6, 3.4, 9.7],
      ],
      [
        [14, 9, 13],
        [10, 8, 13],
        [7, 10, 15],
        [4, 14, 21],
      ],
    )
    scaffold(
      cut,
      [
        [33.4, 1, 4.2],
        [40.6, 1, 4.2],
      ],
      [[4, 33, 41]],
    )
    scaffold(
      cut,
      [
        [52.5, 8, 11],
        [57.3, 4.2, 11],
        [63.4, 4.2, 11],
      ],
      [
        [8, 52, 58],
        [5, 56, 64],
      ],
    )
    scaffold(
      cut,
      [
        [76.5, 11, 17],
        [81.6, 11, 17],
        [86.5, 10.4, 17],
        [91.4, 4.4, 17],
        [94.4, 4.4, 17],
      ],
      [
        [11, 76, 82],
        [14, 80, 87],
        [11, 86, 92],
        [8, 88, 94],
        [5, 90, 95],
      ],
    )
  },
}
