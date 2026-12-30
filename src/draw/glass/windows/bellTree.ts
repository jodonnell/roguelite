import { bricks, fan, shards, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Picture } from "./picture"

const LEAF = ["#4fae5a", "#86c04a", "#2f9a6e", "#b8cc4a"]
const BARK = {
  colors: ["#8a4a7a", "#a85a72", "#74407e"],
  light: 0.8,
  isSoft: true,
}
const SUN = -520

const cutBell = (cut: Cutter, x: number, y: number, size: number) => {
  cut(
    [x - 1.5, y - 65 * size, x + 1.5, y - 65 * size, x + 1.5, y, x - 1.5, y],
    {
      colors: ["#ffcf4a"],
      lead: 2,
    },
  )
  const half = [20, 0, 15, -7, 12, -26, 7, -36, 0, -39]
  const outline = [
    ...half,
    ...[7, -36, 12, -26, 15, -7, 20, 0].map((v, i) => (i % 2 ? v : -v)),
  ]
  cut(
    outline.map((value, i) => value * size + (i % 2 ? y : x)),
    {
      colors: ["#f2b236", "#ffcc55", "#e89a28"],
      light: 1.15,
      cut: (px, py) => (px < x - 3 ? 0 : 1) + (py > y - 9 * size ? 2 : 0),
      inner: 2.6,
      lead: 5,
      isSoft: true,
    },
  )
  cut(ellipse(x, y + 5 * size, 5 * size, 5 * size, 10), {
    colors: ["#e8566a"],
    light: 1,
    lead: 2.6,
  })
}

/** A tree that grows bells. */
export const bellTree: Picture = {
  shape: "lancet",
  width: 760,
  height: 790,
  draw(cut, outline) {
    cut(outline, {
      colors: [
        "#58c4d8",
        "#7ad2d2",
        "#4aa6d8",
        "#9adcc8",
        "#f2d68a",
        "#ffc98a",
      ],
      light: (x, y) => 0.72 + 0.4 * Math.exp(-(x * x + (y - SUN) ** 2) / 52000),
      cut: fan(0, SUN, 14, [96, 190, 290, 400, 520]),
      lead: 8,
    })
    cut(ellipse(0, SUN, 96), {
      colors: ["#ffe9a0"],
      light: 1.25,
      cut: fan(0, SUN, 10, [40]),
    })
    cut(
      [
        -400, 20, -400, -150, -250, -200, -120, -160, 0, -210, 150, -160, 270,
        -210, 400, -150, 400, 20,
      ],
      { colors: LEAF, light: 0.66, cut: shards(82, 8) },
    )
    cut(
      [
        -76, -40, -34, -150, -30, -290, -20, -420, 22, -420, 32, -290, 38, -150,
        84, -40, 20, -60, -20, -60,
      ],
      { ...BARK, cut: bricks(4000, 58) },
    )
    const limbs: readonly (readonly [number[], number[]])[] = [
      [
        [0, -290, -90, -380, -190, -410, -270, -380],
        [22, 18, 12, 5],
      ],
      [
        [0, -370, -80, -490, -170, -560, -210, -620],
        [20, 16, 11, 5],
      ],
      [
        [4, -290, 100, -370, 200, -398, 280, -364],
        [22, 18, 12, 5],
      ],
      [
        [4, -380, 86, -490, 170, -550, 214, -614],
        [20, 16, 11, 5],
      ],
      [
        [0, -410, -14, -520, 14, -620, 4, -680],
        [20, 15, 10, 4],
      ],
    ]
    for (const [points, widths] of limbs) {
      cut(limb(points, widths), { ...BARK, cut: strips(0.6, 70) })
    }
    const crowns = [
      [-262, -430, 58],
      [-206, -588, 58],
      [-112, -674, 52],
      [4, -710, 52],
      [118, -672, 52],
      [212, -584, 58],
      [272, -420, 58],
      [-120, -550, 42],
      [126, -544, 42],
      [-196, -494, 36],
      [204, -484, 36],
    ]
    for (const [x, y, size] of crowns) {
      cut(ellipse(x, y, size * 1.25, size), {
        colors: LEAF,
        light: 0.8,
        cut: fan(x, y + size * 0.2, 6, [size * 0.3]),
        lead: 5,
      })
    }
    const bells = [
      [-268, -290, 1.7],
      [-176, -380, 1.3],
      [-92, -290, 1.5],
      [106, -270, 1.6],
      [186, -370, 1.3],
      [278, -276, 1.7],
      [-206, -550, 1],
      [212, -544, 1],
      [0, -588, 1.1],
    ]
    for (const [x, y, size] of bells) cutBell(cut, x, y, size)
  },
}
