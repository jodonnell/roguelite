import { bricks, fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

const BRONZE = ["#4a7a8a", "#3f6a86", "#588c90", "#46608a"]

/** Places along the crack, from the middle of the window. */
export const CRACK = [
  { x: 60, y: -20 },
  { x: 84, y: 100 },
  { x: 74, y: 214 },
]

/** A great bell. The light gets in where it is cracked. */
export const crackedBell: Picture = {
  shape: "arch",
  width: 780,
  height: 800,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#e0784a", "#f0a050", "#c8586a", "#a84a7a", "#f4bc64"],
      light: (x, y) =>
        0.46 + 0.36 * Math.exp(-(x * x + (y + 380) ** 2) / 90000),
      cut: fan(0, -380, 15, [250, 340, 450]),
      lead: 8,
    })
    // The beam that it hangs from
    cut([-400, -640, 400, -640, 400, -590, -400, -590], {
      colors: ["#7a4a5a", "#8a5a5a", "#6a3f5e"],
      light: 0.6,
      cut: strips(0, 118),
    })
    for (const x of [-58, 58]) {
      cut(limb([x, -640, x * 0.7, -560, x * 0.4, -510], [13, 13, 13]), {
        colors: ["#d8a048"],
        light: 0.8,
      })
    }
    cut(limb([0, -170, 6, -110, 0, -84], [14, 16, 16]), {
      colors: ["#a8643a"],
      light: 0.72,
    })
    cut(ellipse(0, -76, 46, 42), {
      colors: ["#e89a3a", "#f0ae50"],
      light: 0.95,
      cut: fan(0, -76, 6, [14]),
    })
    cut(
      [
        -268, -150, -236, -206, -204, -300, -184, -420, -128, -508, 0, -540,
        128, -508, 184, -420, 204, -300, 236, -206, 268, -150, 120, -132, -120,
        -132,
      ],
      {
        colors: BRONZE,
        light: (x, y) =>
          0.56 + 0.2 * Math.exp(-((x + 70) ** 2 + (y + 380) ** 2) / 30000),
        isSoft: true,
        cut: bricks(104, 74, 9),
        lead: 7,
      },
    )
    for (const [y, half] of [
      [-436, 176],
      [-196, 236],
    ]) {
      cut(limb([-half, y, 0, y + 15, half, y], [10, 11, 10]), {
        colors: ["#e0aa4a", "#f0c060"],
        light: 0.88,
        cut: strips(0, 62),
        lead: 5,
      })
    }
    // The crack, all light
    cut(
      [
        96, -140, 72, -214, 104, -262, 60, -330, 88, -372, 52, -452, 72, -376,
        40, -334, 76, -264, 46, -216, 58, -138,
      ],
      {
        colors: ["#fff0b0", "#ffe07a"],
        light: 1.5,
        cut: strips(Math.PI / 2, 66),
        lead: 6,
      },
    )
  },
}
