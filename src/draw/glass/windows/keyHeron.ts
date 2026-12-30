import { bricks, fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

const SUN = { x: 120, y: -470 }
const FEATHERS = ["#7aa8d0", "#94bcdc", "#6a90c4", "#a8cce0"]

/** A heron that has found the key to the pond. */
export const keyHeron: Picture = {
  shape: "arch",
  width: 740,
  height: 770,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#e8c070", "#f0a86a", "#d88a7a", "#f4d490", "#c87a8a"],
      light: (x, y) =>
        0.5 + 0.3 * Math.exp(-((x - SUN.x) ** 2 + (y - SUN.y) ** 2) / 60000),
      cut: fan(SUN.x, SUN.y, 13, [170, 280, 400]),
      lead: 8,
    })
    cut(ellipse(SUN.x, SUN.y, 128, 128, 40), {
      colors: ["#fff2c4", "#ffe8a4"],
      light: 1.1,
      cut: fan(SUN.x, SUN.y, 9, [56]),
    })
    cut([-400, 20, -400, -200, 400, -200, 400, 20], {
      colors: ["#2f8a9a", "#3a9eaa", "#2a7494", "#4ab0ac"],
      light: 0.62,
      cut: bricks(190, 34, 6),
    })
    // The sun lies on the water in pieces.
    for (let i = 0; i < 5; i += 1) {
      const wide = 104 - i * 15
      const x = SUN.x + (i % 2 ? 14 : -10)
      cut(ellipse(x, -180 + i * 34, wide, 9, 18), {
        colors: ["#ffe6a0"],
        light: 0.95,
        lead: 4,
      })
    }
    // Reeds, some of them with a lamp for a head
    for (const [x, high, lean, isLit] of [
      [-330, 330, 16, 0],
      [-292, 430, -12, 1],
      [-250, 270, 22, 0],
      [262, 330, -20, 1],
      [300, 440, 10, 0],
      [336, 300, -10, 1],
    ]) {
      cut(
        limb([x, 20, x + lean * 0.4, -high / 2, x + lean, -high], [9, 7, 4]),
        {
          colors: ["#3f8a5a", "#58a060"],
          light: 0.62,
          cut: strips(Math.PI / 2, 90),
          lead: 4,
        },
      )
      cut(ellipse(x + lean, -high - 26, 12, 34, 16), {
        colors: isLit ? ["#ffc04a"] : ["#8a4a4a"],
        light: isLit ? 1.15 : 0.66,
        lead: 4.4,
      })
    }
    // Legs, body, neck and head
    const leg = { colors: ["#c8644a"], light: 0.76, lead: 4.4 }
    cut(limb([-120, -300, -128, -170, -116, -60], [7, 7, 6]), leg)
    cut(limb([-60, -300, -20, -220, -66, -160], [7, 7, 6]), leg)
    cut(
      [
        -296, -262, -200, -380, -90, -420, 0, -386, 12, -326, -40, -282, -140,
        -268,
      ],
      {
        colors: FEATHERS,
        light: 0.86,
        isSoft: true,
        cut: strips(1.9, 48),
      },
    )
    cut([-250, -290, -150, -366, -60, -376, -20, -340, -90, -300], {
      colors: ["#4a68a8", "#5a7cb8", "#3f5a9c"],
      light: 0.78,
      isSoft: true,
      cut: strips(0.9, 40),
    })
    cut(
      limb(
        [-30, -350, 34, -400, 10, -470, -46, -530, -20, -600, 20, -622],
        [30, 26, 20, 17, 17, 18],
      ),
      {
        colors: ["#e4ecf0", "#d0e0ea"],
        light: 0.9,
        isSoft: true,
        cut: strips(1.5, 52),
      },
    )
    cut([-14, -640, 20, -660, 66, -642, 78, -620, 40, -596, -4, -604], {
      colors: ["#eef4f4"],
      light: 0.95,
      isSoft: true,
    })
    cut(limb([6, -650, -60, -676, -120, -664], [9, 8, 2]), {
      colors: ["#2f3f78"],
      light: 0.6,
      lead: 4,
    })
    cut([66, -638, 196, -606, 68, -606], {
      colors: ["#ffb84a", "#f09a3a"],
      light: 1,
      cut: (_, y) => (y < -618 ? 0 : 1),
      lead: 4.4,
    })
    cut(ellipse(44, -628, 7, 8, 12), {
      colors: ["#24163a"],
      light: 0.4,
      lead: 3,
    })
    // The key hangs from its beak.
    const brass = { colors: ["#ffd24a", "#ffe07a"], light: 1.2, lead: 4.4 }
    cut([146, -606, 160, -606, 160, -480, 146, -480], brass)
    cut([158, -512, 188, -512, 188, -498, 158, -498], brass)
    cut([158, -490, 180, -490, 180, -476, 158, -476], brass)
    cut(ellipse(153, -612, 26, 25, 20), { ...brass, cut: fan(153, -612, 4) })
    cut(ellipse(153, -612, 10, 10, 12), {
      colors: ["#8a5a4a"],
      light: 0.5,
      lead: 3,
    })
  },
}
