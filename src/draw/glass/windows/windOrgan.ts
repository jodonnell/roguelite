import { bricks, fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

/** The pipes that are left, each with its place, its width and its height. */
const PIPES = [
  [-268, 84, 330],
  [-172, 88, 420],
  [172, 88, 420],
  [268, 84, 330],
] as const
const TIN = ["#6a92b4", "#7ca4bc", "#5c7eaa", "#86a8c8"]
/** Where the longest pipe stood, there is only light now. */
const GAP = { half: 58, top: -590 }

/** From the side it comes up to the middle, and curls in on itself. */
const CURL = Array.from({ length: 22 }, (_, i) => {
  const turn = 1.35 + i * 0.3
  const reach = 88 - i * 3.1
  return [170 + Math.cos(turn) * reach, -650 + Math.sin(turn) * reach]
}).flat()
const GUST = [392, -440, 345, -500, 285, -538, 232, -556, ...CURL]
const GUST_WIDTHS = GUST.filter((_, i) => i % 2).map((_, i) =>
  i < 4 ? 8 + i * 5 : Math.max(6, 25 - (i - 4) * 0.95),
)

/** An organ with a hole in the middle, and the wind that still goes through it. */
export const windOrgan: Picture = {
  shape: "arch",
  width: 780,
  height: 800,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#2c4aa4", "#3658b4", "#4468c4", "#2a50a0", "#3c60bc"],
      light: (x, y) =>
        0.42 + 0.34 * Math.exp(-(x * x + (y + 420) ** 2) / 70000),
      cut: fan(0, -420, 16, [210, 320, 430]),
      lead: 8,
    })
    // Two gusts, that curl up at their ends
    for (const way of [-1, 1]) {
      const gust = GUST.map((value, i) => (i % 2 ? value : value * way))
      cut(limb(gust, GUST_WIDTHS), {
        colors: ["#8ac8d0", "#a8dcd8", "#74b0c8"],
        light: 0.82,
        cut: strips(0.4 * way, 70),
        lead: 6,
      })
    }
    // The case
    cut([-350, 0, 350, 0, 350, -118, -350, -118], {
      colors: ["#2c4690", "#263e84", "#34509c"],
      light: 0.62,
      cut: bricks(118, 60, 5),
      lead: 7,
    })
    cut(ellipse(0, -480, 118, 118), {
      colors: ["#f0b850", "#f4c868"],
      light: 0.95,
      cut: fan(0, -480, 12, [70]),
      lead: 6,
    })
    cut(
      [
        -GAP.half,
        -118,
        -GAP.half,
        GAP.top + 60,
        0,
        GAP.top,
        GAP.half,
        GAP.top + 60,
        GAP.half,
        -118,
      ],
      {
        colors: ["#ffe9a8", "#fff2c8", "#ffdc88"],
        light: (_, y) => 1.05 + 0.3 * Math.exp(-((y + 420) ** 2) / 20000),
        cut: strips(Math.PI / 2, 84),
        lead: 8,
      },
    )
    for (const [x, wide, tall] of PIPES) {
      const half = wide / 2
      const top = -118 - tall
      cut(
        [
          x - 12,
          -112,
          x - half,
          -200,
          x - half,
          top,
          x + half,
          top,
          x + half,
          -200,
          x + 12,
          -112,
        ],
        {
          colors: TIN,
          light: 0.66,
          isSoft: true,
          cut: bricks(wide * 0.52, 96, x),
          lead: 7,
        },
      )
      cut([x, -318, x + half * 0.62, -236, x, -226, x - half * 0.62, -236], {
        colors: ["#d8a648"],
        light: 0.86,
        lead: 5,
      })
      cut(ellipse(x, -216, half * 0.6, 11), {
        colors: ["#101a48"],
        light: 0.4,
        lead: 4,
      })
      cut(limb([x - half, top + 16, x + half, top + 16], [9, 9]), {
        colors: ["#d8a648"],
        light: 0.8,
        lead: 4,
      })
    }
    // Its keys, a few of which are gone
    for (let i = 0; i < 15; i += 1) {
      if (i === 4 || i === 11) continue
      const x = -210 + i * 28
      cut([x, -40, x + 26, -40, x + 26, -84, x, -84], {
        colors: [i % 3 === 1 ? "#22387c" : "#f0e2c0"],
        light: 0.8,
        lead: 4,
      })
    }
  },
}
