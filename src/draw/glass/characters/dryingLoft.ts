import { fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, level, range, slab, upright } from "./tools"

const TIMBER = ["#6a5248", "#785c4e", "#5e4842"]
/** What was over of all that was ever worn in the family. */
const PATCHES = [
  ["#6a8cc8", "#7a9ad2"],
  ["#c89a58", "#d4a868"],
  ["#8a6ab8", "#987ac4"],
  ["#5aa08c", "#6aae9a"],
  ["#c4c0dc", "#d0cce4"],
]
const SIZE = 1.18

/** A quilt over a beam. Each patch is a pane, and no two that are alike touch. */
const quilt = (cut: Cutter, left: number, top: number, seed: number) => {
  slab(cut, [left - 0.16, top, left + 5 * SIZE + 0.16, top + 7 * SIZE + 0.16], {
    colors: ["#e0d0c0", "#d4c4b8"],
    light: 0.5,
    unlit: 0.4,
    cut: level(80),
  })
  for (const row of range(0, 6)) {
    for (const column of range(0, 4)) {
      const [x, y] = [left + column * SIZE, top + row * SIZE]
      const [cx, cy] = [x + SIZE / 2, y + SIZE / 2]
      slab(cut, [x, y, x + SIZE, y + SIZE], {
        colors: PATCHES[(column + row * 2 + seed) % PATCHES.length],
        light: 0.42,
        // She wears one herself, so theirs are dark as long as she is there.
        unlit: 0.36,
        shines: true,
        // Some are sewn from four corners, and some from two
        cut:
          (row + column) % 2
            ? strips(0.785, at(SIZE) * 0.75)
            : fan(at(cx), at(cy), 4),
        lead: 5,
      })
      if ((row + column) % 2) continue
      cut(ellipse(at(cx), at(cy), 20, 20, (row + seed) % 2 ? 4 : 10), {
        colors: PATCHES[(column + row * 2 + seed + 2) % PATCHES.length],
        light: 0.48,
        unlit: 0.4,
        shines: true,
        lead: 4,
      })
    }
  }
}

/** A sack of down, tied at its neck. It leaks. */
const sack = (cut: Cutter, x: number, wide: number, high: number) => {
  const half = wide / 2
  cut(
    cells(
      ...[
        [-0.3, 1],
        [0.3, 1],
        [0.18, 0.84],
        [0.8, 0.62],
        [1, 0.25],
        [0.86, 0],
        [-0.86, 0],
        [-1, 0.25],
        [-0.8, 0.62],
        [-0.18, 0.84],
      ].flatMap(([aside, up]) => [x + aside * half, 16 - up * high]),
    ),
    {
      colors: ["#a89cb4", "#b4a8be", "#9a8ea8"],
      light: 0.48,
      cut: fan(at(x), at(16 - high * 0.84), 12),
      lead: 6,
    },
  )
  beam(
    cut,
    [x - half * 0.24, 16 - high * 0.84, x + half * 0.24, 16 - high * 0.84],
    5,
    { colors: PATCHES[1], light: 0.5 },
  )
}

/** Under the roof, where the down of the castle dries, and the quilts are aired. */
export const dryingLoft: Character = {
  hues: {
    wall: ["#2c3058", "#333862", "#282a50", "#3a3e68"],
    column: ["#565c88", "#606694"],
    niche: ["#444a74", "#4c527e"],
    deep: ["#1c1e3a", "#222444"],
  },
  hasNave: false,
  back(cut) {
    // Only beside the great window
    for (const [left, right] of [
      [1, 8.8],
      [23.2, 31],
    ]) {
      slab(cut, [left, 1, right, 16], {
        colors: ["#30345c", "#383c66", "#2a2e54"],
        light: 0.4,
        unlit: 0.72,
        cut: upright(132),
        inner: 2,
      })
    }
    for (const side of [-1, 1] as const) {
      const to = (far: number) => (side < 0 ? far : 32 - far)
      // The roof comes down to the wall here
      beam(cut, [to(1), 5.6, to(6.2), 1], 15, { colors: TIMBER, light: 0.42 })
      beam(cut, [to(8.7), 1, to(8.7), 16], 14, {
        colors: TIMBER,
        light: 0.42,
        cut: level(180),
      })
      quilt(cut, side < 0 ? 1.7 : 24.4, 4.1, side < 0 ? 0 : 3)
      slab(cut, [side < 0 ? 1 : 23, 3.75, side < 0 ? 9 : 31, 4.2], {
        colors: TIMBER,
        light: 0.48,
        cut: upright(140),
      })
      sack(cut, to(2.4), 2.5, 2.6)
      sack(cut, to(4.7), 2.1, 2)
    }
  },
}
