import { fan, strips } from "../cuts"
import { arch, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, board, cells } from "./joinery"

const WOOD = ["#4a4a98", "#5454a4", "#424290"]
const CURTAIN = ["#2c3488", "#343c96", "#262e7c"]
const SHEETS = ["#7088c8", "#7c94d2", "#667ebe"]
const GILT = ["#c89a48", "#d4a856"]
const MOON = { x: 18.4, y: 6.3, size: 3 }

/** All of the night, and a moon that looks as if it couldn't sleep either. */
const window = (cut: Cutter) => {
  const { x, y, size } = MOON
  cut(arch(at(16.6), at(13.4), at(17.4), at(12)), {
    colors: WOOD,
    light: 0.5,
    cut: fan(at(16.6), at(10), 26),
    lead: 8,
  })
  cut(arch(at(16.6), at(13.4), at(16.2), at(11.4)), {
    colors: ["#4c74d8", "#5a82e2", "#446acc"],
    light: (px, py) =>
      0.4 +
      0.6 * Math.exp(-((px - at(x)) ** 2 + (py - at(y)) ** 2) / at(5.2) ** 2),
    unlit: 0.5,
    shines: true,
    cut: fan(at(x), at(y), 14, [at(4.4), at(6.8)]),
    lead: 7,
  })
  cut(ellipse(at(x), at(y), at(size), at(size), 48), {
    colors: ["#ffe88c", "#fff0a0", "#f4dc84"],
    light: 1,
    unlit: 0.5,
    shines: true,
    cut: fan(at(x - 1), at(y + 4.4), 20, [at(3.4), at(5.6)]),
    lead: 7,
  })
  for (const [aside, lids] of [
    [-1.1, 0.34],
    [1.1, 0.34],
  ]) {
    // Wide open, with a bag under each
    cut(ellipse(at(x + aside), at(y - 0.25), at(0.42), at(0.5), 20), {
      colors: ["#22306c"],
      light: 0.5,
      lead: 4,
    })
    cut(
      limb(
        cells([
          x + aside - 0.6, y + 0.5, x + aside, y + 0.5 + lids, x + aside + 0.6,
          y + 0.5,
        ]), // prettier-ignore
        [3, 7, 3],
      ),
      { colors: ["#8a8ab0"], light: 0.6, lead: 3 },
    )
  }
}

/** One of its two curtains, tied back in case he comes. `way` is into the room. */
const curtain = (cut: Cutter, edge: number, way: 1 | -1) => {
  const to = (...points: readonly number[]) =>
    cells(points.map((value, i) => (i % 2 ? value : edge + way * value)))
  cut(
    to(
      0, 1, 7.6, 1, 6.4, 3.4, 4.2, 6, 1.8, 8.2, 0.9, 8.9, 1.5, 10.6, 1.9, 13, 2,
      15.4, 0, 15.4,
    ), // prettier-ignore
    {
      colors: CURTAIN,
      light: 0.52,
      cut: fan(at(edge - way * 0.4), at(8.8), 46),
      lead: 7,
    },
  )
  cut(limb(to(0, 9.2, 0.6, 9.3, 1.3, 8.7), [13, 15, 11]), {
    colors: GILT,
    light: 0.6,
    lead: 5,
  })
}

/**
 * The bed of the first king is as large as the hall, and one looks out of the window
 * through it. It was made three hundred years ago, and is still made. The place where he
 * lies down in the end is in `bedtime.ts`.
 */
const bed = (cut: Cutter) => {
  cut(arch(at(3.6), at(14), at(4.6), at(5)), {
    colors: WOOD,
    light: 0.56,
    cut: fan(at(3.6), at(13), 14),
    lead: 7,
  })
  cut(ellipse(at(3.8), at(11.9), at(1.9), at(0.95), 30), {
    colors: ["#b8c0e0", "#c4cce8"],
    light: 0.6,
    cut: fan(at(3.8), at(13.4), 9),
    lead: 6,
  })
  // A cover like hills, for somebody far larger than he is
  const hills = [
    4.4, 12.9, 6.4, 12.4, 8.8, 12.7, 11, 13.1, 13.6, 12.5, 16.4, 12.2, 19.4,
    12.9, 22, 13.2, 24.8, 12.5, 27.4, 12.1, 29.6, 12.8, 30.4, 13.6,
  ] // prettier-ignore
  cut(cells([...hills, 30.4, 15.4, 2, 15.4, 2, 13.4]), {
    colors: SHEETS,
    light: (_, y) => 0.62 - 0.1 * ((y - at(12)) / at(3.4)),
    unlit: 0.46,
    cut: strips(0.16, 236),
    lead: 7,
  })
  board(cut, [1, 15.1, 30, 0.9], { colors: WOOD, light: 0.5 })
  curtain(cut, 1, 1)
  curtain(cut, 31, -1)
  // The tester, with one wide scallop after the other
  for (let i = 0; i < 6; i += 1) {
    cut(ellipse(at(3.5 + i * 5), at(1.5), at(2.56), at(1.25), 30), {
      colors: [CURTAIN[i % 3]],
      light: 0.56,
      cut: fan(at(3.5 + i * 5), at(0.4), 16),
      lead: 7,
    })
  }
  board(cut, [1, 1, 30, 0.5], { colors: GILT, light: 0.5 })
}

export const wakingRoom: Character = {
  stone: ["#111a48", "#141f52", "#0f1740"],
  window: null,
  shine: { x: at(MOON.x), y: at(MOON.y) },
  sun: { x: at(MOON.x), y: -380 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  keepsWalls: true,
  back(cut) {
    window(cut)
    bed(cut)
  },
}
