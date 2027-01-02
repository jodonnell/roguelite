import { bricks, fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, shelf } from "./joinery"

const WOOD = { colors: ["#7a5048", "#86584a", "#6c463f", "#90624e"] }
const DARK = { colors: ["#46303c", "#503640", "#3e2a38"], light: 0.34 }
const COPPER = ["#a8683c", "#b87a48", "#965a34"]
const CHINA = ["#8c9cc0", "#9aa8c8", "#7c8cb4"]
/** The middle of the stove, and that of the window, which hangs there as a piece. */
const STOVE = 4.6
const WINDOW = { x: 15.5, y: 8.5 }

/** The stove, which was never let go out, and the soup on it. */
const stove = (cut: Cutter) => {
  cut(cells([1.2, 16, 1.2, 11.2, 2, 10.5, 7.4, 10.5, 8, 11.2, 8, 16]), {
    colors: ["#a03c34", "#ac483e", "#90322c"],
    light: 0.42,
    unlit: 0.72,
    cut: bricks(66, 40, 3),
    lead: 6,
  })
  cut(cells([2.4, 16, 2.4, 13.3, 3.2, 12.4, 6, 12.4, 6.8, 13.3, 6.8, 16]), {
    colors: ["#c8863c", "#d8984a", "#b87634"],
    light: 0.62,
    unlit: 0.78,
    shines: true,
    cut: fan(at(STOVE), at(16.4), 17, [at(1.3), at(2.4)]),
    lead: 5,
  })
  // Three flames, which are in no hurry
  for (const [x, high] of [
    [3.6, 1.3],
    [4.7, 1.8],
    [5.7, 1.1],
  ]) {
    cut(
      cells([
        x - 0.4,
        16,
        x - 0.42,
        15.5,
        x,
        16 - high,
        x + 0.42,
        15.5,
        x + 0.4,
        16,
      ]),
      {
        colors: ["#f0c060", "#f8d484"],
        light: 0.8,
        unlit: 0.85,
        shines: true,
        lead: 4,
        isSoft: true,
      },
    )
  }
  beam(cut, [STOVE, 10.6, STOVE, 12.6], 0.12, DARK)
  cut(cells([3.5, 13, 5.7, 13, 5.5, 14.2, 5, 14.7, 4.2, 14.7, 3.7, 14.2]), {
    colors: COPPER,
    light: 0.52,
    unlit: 0.8,
    cut: strips(0, 42),
    lead: 5,
  })
  cut(ellipse(at(STOVE), at(13), at(1.15), at(0.2), 20), {
    colors: ["#e8c468"],
    light: 0.7,
    unlit: 0.8,
    lead: 4,
  })
}

/** All that hangs on hooks from a rail, and is polished on Sundays. */
const pans = (cut: Cutter, from: number, y: number) => {
  board(cut, [from, y, 5.4, 0.16], DARK)
  for (const [i, size] of [0.72, 0.55, 0.4].entries()) {
    const x = from + 0.9 + i * 1.75
    beam(cut, [x, y + 0.1, x, y + 1.5], 0.1, DARK)
    cut(ellipse(at(x), at(y + 1.5 + size), at(size), at(size), 22), {
      colors: COPPER,
      light: 0.5,
      unlit: 0.68,
      cut: fan(at(x), at(y + 1.5 + size), 7, [at(size * 0.62)]),
      lead: 4.4,
    })
  }
}

/** A dresser with plates that stand on edge. */
const dresser = (cut: Cutter) => {
  board(cut, [24.2, 11, 5.8, 5], DARK)
  for (const y of [12.6, 14.3]) {
    for (let x = 24.9; x < 29.8; x += 0.98) {
      cut(ellipse(at(x), at(y) - 25, 25, 25, 18), {
        colors: CHINA,
        light: 0.5,
        unlit: 0.66,
        cut: fan(at(x), at(y) - 25, 6, [15]),
        lead: 4,
      })
    }
    board(cut, [24.1, y, 6, 0.2], WOOD)
  }
  for (const x of [24.3, 26.3, 28.3]) {
    board(cut, [x, 14.7, 1.7, 1.2], { ...WOOD, light: 0.4 })
    cut(ellipse(at(x + 0.85), at(15.3), 7, 7, 10), {
      colors: ["#c8a04c"],
      light: 0.6,
      lead: 3,
    })
  }
}

/** A long table that is laid for everybody, on the evening of every day. */
const table = (cut: Cutter) => {
  for (const x of [10.4, 20.2]) beam(cut, [x, 14.6, x, 16], 0.34, WOOD)
  for (let x = 10.7; x < 20.5; x += 1.55) {
    cut(
      cells([x - 0.4, 14.05, x + 0.4, 14.05, x + 0.22, 14.45, x - 0.22, 14.45]),
      {
        colors: CHINA,
        light: 0.54,
        unlit: 0.7,
        cut: strips(0, 24),
        lead: 3.6,
      },
    )
    cut(limb(cells([x + 0.52, 14.44, x + 0.62, 13.9]), [3, 2]), {
      colors: ["#c8a04c"],
      light: 0.6,
      lead: 2.6,
    })
  }
  board(cut, [9.6, 14.44, 11.5, 0.3], { ...WOOD, light: 0.52 })
}

export const stillKitchen: Character = {
  hues: {
    wall: ["#c08a2c", "#cc9636", "#b07c24", "#d8a242"],
    column: ["#a87a3c", "#b48646"],
    niche: ["#a87830", "#b48438"],
    deep: ["#4a3420", "#543c26"],
  },
  stone: ["#6c5060", "#765866", "#604656", "#80605f"],
  stoneCut: bricks(150, 60, 4),
  window: null,
  windowsAt: [],
  shine: { x: at(WINDOW.x), y: at(WINDOW.y) },
  sun: { x: at(WINDOW.x), y: at(3) },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  back(cut) {
    // Whitewash that has seen a lot of steam, warm towards the stove
    cut(box(0, 0, at(32), at(16)), {
      colors: ["#c08a2c", "#cc9636", "#b07c24", "#d8a242"],
      light: (x, y) =>
        0.28 +
        0.24 * Math.exp(-((x - at(STOVE)) ** 2 + (y - at(14)) ** 2) / 180000) +
        0.14 *
          Math.exp(
            -((x - at(WINDOW.x)) ** 2 + (y - at(WINDOW.y)) ** 2) / 260000,
          ),
      unlit: 0.54,
      cut: bricks(174, 112, 6),
      inner: 2.6,
    })
    // Tiles behind all that splashes
    cut(box(at(1), at(13.1), at(30), at(2.9)), {
      colors: ["#1c7a9c", "#2686a8", "#146c8c", "#3092b4"],
      light: 0.34,
      unlit: 0.58,
      cut: bricks(58, 58, 2),
      lead: 5,
      inner: 2.4,
    })
    pans(cut, 1.5, 3.4)
    pans(cut, 24.6, 3.4)
    // The ladle, next to the soup
    beam(cut, [8.8, 11.4, 8.8, 12.6], 0.1, DARK)
    dresser(cut)
    stove(cut)
    table(cut)
    shelf(cut, 2, 8, 10, WOOD)
    shelf(cut, 24, 30, 10, WOOD)
    shelf(cut, 7, 10, 13, WOOD)
    shelf(cut, 22, 25, 13, WOOD)
  },
}
