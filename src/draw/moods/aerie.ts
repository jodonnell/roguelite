import { fan, strips } from "@/src/draw/glass/cuts"
import { limb, type Points } from "@/src/draw/glass/shapes"
import type { Cutter } from "@/src/draw/glass/sheet"
import type { Mood } from "./mood"
import { cloud, fillSky, ridge, tower } from "./shapes"

const CLOUD = ["#e8eef4", "#d8e2ee", "#f4f2ea", "#c8d6e6"]

const placed = (points: Points, x: number, y: number, size: number) =>
  points.map((value, i) => value * size + (i % 2 ? y : x))

/** A kite with a long face, which got away. */
const kite = (
  cut: Cutter,
  x: number,
  y: number,
  size: number,
  colors: readonly string[],
) => {
  cut(
    limb(
      [
        x,
        y + size,
        x - size * 0.5,
        y + size * 1.8,
        x + size * 0.3,
        y + size * 2.5,
        x - size * 0.2,
        y + size * 3.3,
      ],
      [4, 4, 3, 3],
    ),
    {
      colors: ["#8a94a8"],
      light: 0.6,
      lead: 3,
    },
  )
  cut(placed([0, -1.2, 0.8, -0.2, 0, 1.2, -0.8, -0.2], x, y, size), {
    colors,
    light: 0.8,
    cut: (px, py) => (px < x ? 0 : 1) + (py < y - size * 0.2 ? 0 : 2),
  })
  for (const side of [-1, 1]) {
    const bow = placed(
      [0, 0, 0.26, -0.16, 0.26, 0.16],
      x - size * 0.1 * side,
      y + size * 2.1,
      size * side,
    )
    cut(bow, { colors, light: 0.8, lead: 3 })
  }
}

/**
 * The attics are so high up that clouds come in to dry. A bright forenoon, all
 * slate and pearl.
 */
export const aerie: Mood = {
  wall: ["#4c5a70", "#566680", "#465468", "#5e6c80", "#505c78"],
  column: ["#8492a6", "#909cac", "#7886a0", "#9aa2ac"],
  niche: ["#6c7e98", "#7888a0", "#64748c", "#808ea0"],
  deep: ["#39445a", "#414e64"],
  stone: ["#39414f", "#434c5a", "#333b4b", "#4b5260"],
  rim: ["#a8b4c4", "#9caabc", "#b4bcc4"],
  deck: ["#7a7468", "#8a8272", "#6c685e"],
  prop: ["#66686c", "#727272", "#5a5e66"],
  trinket: ["#9ab0c4", "#c0b498", "#84a0b0", "#b0b8bc"],
  way: ["#b8d4e8", "#c8dce8", "#a8c8e0"],
  light: 0.32,
  outline: "flat",
  nave: "planks",
  edge: "eaves",
  furniture: ["stairs", "shelf", "clock", "barrels"],
  weather: "feathers",
  sky(cut) {
    fillSky(
      cut,
      ["#8ab8dc", "#98c4e4", "#7cacd4", "#a8cce4", "#84b4e0"],
      { x: 700, y: 120, glow: 0.36 },
      280,
    )
    for (const [x, y, size] of [
      [340, 420, 230],
      [1180, 300, 260],
      [1960, 460, 280],
      [2440, 240, 170],
      [800, 640, 200],
    ]) {
      cloud(cut, x, y, size, CLOUD, 0.72)
    }
  },
  land(cut) {
    for (const [x, y, size] of [
      [200, 900, 330],
      [900, 950, 380],
      [1650, 930, 360],
      [2380, 910, 320],
    ]) {
      cloud(cut, x, y, size, ["#b8c8dc", "#c4d0e0", "#acbed4"], 0.62)
    }
    // Only the tips of the towers reach up to here.
    for (const [x, width, height, roof] of [
      [480, 110, 420, "cone"],
      [640, 72, 300, "hat"],
      [1400, 130, 520, "cone"],
      [1560, 80, 340, "cone"],
      [2140, 110, 430, "hat"],
    ] as const) {
      tower(cut, {
        x,
        y: 1130,
        width,
        height,
        roof,
        wall: ["#a4aebc", "#98a4b6", "#b0b6bc"],
        tile: ["#6484a8", "#5a789e", "#7090b0"],
        light: 0.6,
      })
      // A pennant, all to one side
      const top = 1130 - height - 22 - width * 1.7
      cut(
        [
          x,
          top - 40,
          x + 100,
          top - 22,
          x + 60,
          top - 8,
          x + 104,
          top + 12,
          x,
          top + 14,
        ],
        {
          colors: ["#d8b468", "#c8a45c"],
          light: 0.72,
          cut: strips(0, 40),
          lead: 4,
        },
      )
    }
    kite(cut, 960, 380, 74, ["#d8a85c", "#6a98b8", "#e8dcc0", "#8a7cb0"])
    kite(cut, 1860, 300, 56, ["#7ab0a0", "#e8dcc0", "#c89c60", "#7c94bc"])
    kite(cut, 250, 560, 46, ["#8a7cb0", "#e0c080", "#7ab0a0", "#e8dcc0"])
    ridge(
      cut,
      [1080, 1010, 1090, 1030, 1100, 1020, 1080, 1010, 1070],
      CLOUD,
      0.66,
      190,
    )
    cut(
      limb(
        [1500, 130, 1530, 118, 1556, 134, 1584, 116, 1612, 126],
        [3, 6, 4, 6, 3],
      ),
      {
        colors: ["#e8eef4"],
        light: 0.8,
        cut: fan(1556, 200, 5),
        lead: 3,
      },
    )
  },
}
