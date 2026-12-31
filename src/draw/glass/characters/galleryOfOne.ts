import { fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, board } from "./joinery"

const ROOF = { x: at(16), y: at(3.55) }
const WALL = ["#2c5450", "#336058", "#274a48", "#3a6a60"]
const GILT = { colors: ["#b8924a", "#c8a258"], light: 0.6, lead: 4 }

/** A diamond pattern, as on paper that was dear. */
const damask = (x: number, y: number) =>
  Math.floor((x + y * 1.4) / 62) * 57 + Math.floor((x - y * 1.4) / 62) + 4000

/** The wall is paler where a picture hung, and the nail is still there. */
const ghost = (
  cut: Cutter,
  [x, y, wide, high]: readonly [number, number, number, number],
) => {
  cut(box(at(x - wide / 2), at(y), at(wide), at(high)), {
    colors: ["#4c7c6e", "#548678"],
    light: 0.52,
    unlit: 0.66,
    cut: damask,
    lead: 3,
    inner: 1.4,
  })
  cut(ellipse(at(x), at(y) - 16, 5, 5, 10), GILT)
}

/** A room for forty pictures. */
export const galleryOfOne: Character = {
  hues: {
    wall: WALL,
    column: ["#5a7a70", "#648478"],
    niche: ["#284a50", "#2e5458"],
    deep: ["#183230", "#1c3a38"],
  },
  stone: ["#34505c", "#3b5a66", "#2d4652", "#43626c"],
  window: null,
  shine: ROOF,
  sun: { x: ROOF.x, y: -420 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, 0, at(32), at(14)), {
      colors: WALL,
      light: (x, y) =>
        0.43 +
        0.24 *
          Math.exp(-((x - at(17)) ** 2 / 200000 + (y - at(8)) ** 2 / 130000)),
      unlit: 0.62,
      cut: damask,
      inner: 1.8,
    })
    // The skylight, so that nobody could say they hadn't seen
    cut(ellipse(ROOF.x, ROOF.y, 250, 58, 36), {
      colors: ["#8a9a90", "#7c8c84"],
      light: 0.56,
      cut: fan(ROOF.x, ROOF.y, 20),
      lead: 6,
    })
    cut(ellipse(ROOF.x, ROOF.y, 222, 42, 36), {
      colors: ["#c8f0f0", "#ffe8b0", "#a8e0e8", "#fff2cc"],
      light: 0.98,
      unlit: 0.45,
      cut: fan(ROOF.x, ROOF.y, 14, [90, 160]),
      shines: true,
      lead: 5,
    })
    for (const place of [
      [8.3, 6.9, 1.5, 2.1],
      [10.9, 6.2, 2, 2.9],
      [13.5, 7.2, 1.4, 1.8],
      [21.2, 6.6, 1.7, 2.4],
      [24, 7, 1.5, 2],
    ] as const) {
      ghost(cut, place)
    }
    // One that wouldn't come off
    cut(box(at(3.2), at(10.4), at(1.7), at(1.3)), GILT)
    cut(box(at(3.42), at(10.62), at(1.26), at(0.86)), {
      colors: ["#24384a"],
      light: 0.34,
      lead: 3.4,
    })
    // Paneling to the height of a hip
    for (let x = 0; x < 32; x += 1.6) {
      board(cut, [x, 11.7, 1.6, 1.3], {
        colors: ["#5a4a50", "#64545a", "#524248"],
        light: 0.44,
      })
      cut(box(at(x + 0.28), at(11.98), at(1.04), at(0.78)), {
        colors: ["#4a3c44"],
        light: 0.38,
        lead: 3.4,
      })
    }
    board(cut, [0, 11.54, 32, 0.22], { colors: GILT.colors, light: 0.52 })
    // A rope, to hold back the crowd
    for (const x of [13.9, 20.6]) {
      cut(limb([at(x), at(13), at(x), at(11.5)], [5, 4]), GILT)
      cut(ellipse(at(x), at(11.4), 10, 10, 14), GILT)
      cut(ellipse(at(x), at(12.95), 22, 7, 14), GILT)
    }
    const rope = [13.9, 11.6, 14.7, 12.3, 15.4, 12.45].map(at)
    cut(limb(rope, [6]), {
      colors: ["#8c5a98", "#7e4e8a"],
      light: 0.54,
      cut: strips(0.6, 24),
      lead: 3.6,
      inner: 1.6,
    })
    const other = [20.6, 11.6, 19.8, 12.3, 19.1, 12.45].map(at)
    cut(limb(other, [6]), {
      colors: ["#8c5a98", "#7e4e8a"],
      light: 0.54,
      cut: strips(-0.6, 24),
      lead: 3.6,
      inner: 1.6,
    })
  },
}
