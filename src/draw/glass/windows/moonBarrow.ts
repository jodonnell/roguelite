import { fan, shards, strips } from "../cuts"
import { ellipse, limb, type Points } from "../shapes"
import type { Picture } from "./picture"

const star = (x: number, y: number, size: number): Points =>
  Array.from({ length: 8 }, (_, i) => {
    const turn = (i / 8) * Math.PI * 2 - Math.PI / 2
    const far = i % 2 ? size * 0.42 : size
    return [x + Math.cos(turn) * far, y + Math.sin(turn) * far]
  }).flat()

const FUR = {
  colors: ["#d8c0a8", "#ecd8c0", "#c8a890"],
  light: 0.86,
  isSoft: true,
}
const MOON = { x: 92, y: -386, size: 142 }

/** A hare that takes the moon home in a barrow. */
export const moonBarrow: Picture = {
  shape: "rose",
  width: 750,
  height: 750,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#2f56a8", "#3a48a4", "#2a6ab0", "#4a52b4", "#2f7ab4"],
      light: (x, y) =>
        0.5 + 0.36 * Math.exp(-((x - MOON.x) ** 2 + (y - MOON.y) ** 2) / 60000),
      cut: fan(MOON.x, MOON.y, 12, [190, 270, 360, 460]),
      lead: 8,
    })
    for (const [x, y, size] of [
      [-190, -600, 24],
      [-60, -668, 16],
      [-292, -470, 18],
      [258, -580, 20],
      [120, -690, 13],
      [318, -430, 14],
      [-120, -540, 12],
    ]) {
      cut(star(x, y, size), { colors: ["#ffe9a0"], light: 1.15, lead: 4 })
    }
    cut(
      [
        -400, 20, -400, -196, -250, -214, -60, -178, 120, -166, 400, -230, 400,
        20,
      ],
      {
        colors: ["#2f8a7a", "#46a07a", "#2a7088", "#5aae74"],
        light: 0.58,
        cut: shards(92, 5),
      },
    )
    // The moon, with a face that sleeps
    cut(ellipse(MOON.x, MOON.y, MOON.size, MOON.size, 40), {
      colors: ["#fff0b8", "#ffe08a", "#fff6d8"],
      light: 1.12,
      cut: fan(MOON.x - 40, MOON.y - 210, 26, [150, 240, 310]),
    })
    for (const x of [44, 140]) {
      cut(limb([x - 22, -406, x, -392, x + 22, -406], [4, 5, 4]), {
        colors: ["#8a5a8a"],
        light: 0.5,
        lead: 3,
      })
    }
    cut(limb([68, -340, 94, -326, 122, -342], [3, 5, 3]), {
      colors: ["#c8607a"],
      light: 0.7,
      lead: 3,
    })
    // The barrow
    cut([-66, -300, 256, -300, 206, -206, 0, -206], {
      colors: ["#b8543a", "#c86a44", "#a84646"],
      light: 0.86,
      cut: strips(0, 54),
      lead: 6,
    })
    cut(limb([-190, -292, -60, -272, 20, -240], [8, 9, 9]), {
      colors: ["#8a4a3a"],
      light: 0.8,
    })
    cut(ellipse(188, -164, 54), {
      colors: ["#d8923a", "#e8aa4a"],
      light: 0.86,
      cut: fan(188, -164, 8, [16]),
    })
    // The hare leans into it.
    cut(limb([-262, -192, -286, -150, -330, -128], [26, 18, 10]), FUR)
    cut(limb([-226, -200, -196, -150, -160, -126], [30, 20, 10]), FUR)
    cut(
      [
        -300, -200, -306, -280, -268, -350, -214, -372, -178, -330, -186, -250,
        -210, -186, -256, -172,
      ],
      {
        colors: ["#c84a62", "#d85c6a", "#b03c5c"],
        light: 0.82,
        isSoft: true,
        cut: strips(1.1, 56),
      },
    )
    cut(limb([-226, -330, -200, -292, -166, -286], [17, 15, 12]), FUR)
    cut(limb([-238, -440, -290, -500, -356, -520], [17, 21, 7]), FUR)
    cut(limb([-214, -446, -238, -520, -290, -578], [17, 21, 7]), FUR)
    cut(
      [
        -256, -404, -236, -452, -192, -456, -154, -414, -150, -386, -190, -362,
        -236, -366,
      ],
      FUR,
    )
    cut(ellipse(-192, -416, 8, 10, 12), {
      colors: ["#2a1838"],
      light: 0.4,
      lead: 3,
    })
    cut(ellipse(-310, -204, 21, 20, 14), {
      colors: ["#fff4e4"],
      light: 0.95,
      lead: 4.4,
    })
  },
}
