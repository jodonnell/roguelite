import { bricks, fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

/** Where the moon has sunk to, and how large it is, from the middle of the sill. */
export const SUNKEN = { x: 214, y: -196, size: 118 }
/** What it is behind. */
export const HORIZON = -214

/** What the moon still lights, from the middle of the window. */
export const MOONSHINE = [
  { x: SUNKEN.x, y: 90 },
  { x: SUNKEN.x - 90, y: 120 },
  { x: SUNKEN.x + 90, y: 120 },
]

const wheel = (x: number, y: number, size: number) => ({ x, y, size }) as const
const WHEELS = [wheel(214, -596, 58), wheel(-214, -596, 58)]

const STARS = [
  [-316, -420, 15],
  [-92, -486, 18],
  [66, -404, 13],
  [336, -430, 14],
  [-20, -690, 16],
  [118, -500, 10],
  [-126, -330, 12],
] as const
const star = (x: number, y: number, size: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const turn = (i / 8) * Math.PI * 2 - Math.PI / 2
    const far = i % 2 ? size * 0.42 : size
    return [x + Math.cos(turn) * far, y + Math.sin(turn) * far]
  }).flat()

/**
 * How the moon goes up and down: it hangs on a line over two wheels. At the other end
 * of that there is an empty hook, and so it has sunk down behind the roofs.
 */
export const moonLine: Picture = {
  shape: "arch",
  width: 860,
  height: 800,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#2c4c9c", "#384098", "#26609e", "#4848a8", "#2c70a8"],
      light: (x, y) =>
        0.42 +
        0.5 * Math.exp(-((x - SUNKEN.x) ** 2 + (y - SUNKEN.y) ** 2) / 42000),
      cut: fan(SUNKEN.x, SUNKEN.y, 13, [180, 290, 400, 520]),
      lead: 8,
    })
    for (const [x, y, size] of STARS) {
      cut(star(x, y, size), { colors: ["#ffe9a0"], light: 1.1, lead: 4 })
    }
    const line = { colors: ["#e8c890"], light: 0.95, lead: 3.4 }
    const [right, left] = WHEELS
    cut(limb([left.x, -652, 0, -660, right.x, -652], [3, 3, 3]), line)
    cut(
      limb([right.x + 56, -596, right.x + 30, -440, SUNKEN.x, -308], [3, 3, 3]),
      line,
    )
    cut(
      limb(
        [left.x - 56, -596, left.x - 58, -480, left.x - 56, -372],
        [3, 3, 3],
      ),
      line,
    )
    // The hook that nobody hangs on.
    cut(
      limb(
        [
          left.x - 56,
          -376,
          left.x - 54,
          -350,
          left.x - 32,
          -334,
          left.x - 36,
          -306,
          left.x - 62,
          -300,
          left.x - 76,
          -320,
        ],
        [6, 8, 9, 10, 8, 3],
      ),
      { colors: ["#e8a838"], light: 1, lead: 5 },
    )
    for (const { x, y, size } of WHEELS) {
      cut(ellipse(x, y, size), {
        colors: ["#c8842e", "#e0a23a"],
        light: 0.86,
        cut: fan(x, y, 8, [16, 44]),
        lead: 6,
      })
      cut(ellipse(x, y, 13), { colors: ["#ffe9a0"], light: 1.1, lead: 4 })
    }
    // It is asleep, as there is nothing else to do down there.
    cut(ellipse(SUNKEN.x, SUNKEN.y, SUNKEN.size, SUNKEN.size, 40), {
      colors: ["#ffeaa8", "#ffdc80", "#fff4cc"],
      light: 1.1,
      cut: fan(SUNKEN.x - 30, SUNKEN.y + 160, 22, [150, 230]),
      lead: 7,
    })
    for (const x of [-38, 38]) {
      cut(
        limb(
          [
            SUNKEN.x + x - 17,
            -246,
            SUNKEN.x + x,
            -236,
            SUNKEN.x + x + 17,
            -246,
          ],
          [3, 5, 3],
        ),
        { colors: ["#8a5a8a"], light: 0.5, lead: 3 },
      )
    }
    // Roofs behind roofs.
    cut(
      [
        -460,
        -196,
        -380,
        -262,
        -300,
        -196,
        -214,
        -284,
        -130,
        -204,
        -50,
        -250,
        20,
        -206,
        92,
        -226,
        150,
        HORIZON,
        280,
        HORIZON,
        330,
        -252,
        400,
        -202,
        460,
        -230,
        460,
        20,
        -460,
        20,
      ],
      {
        colors: ["#4a3a88", "#3a4a94", "#5a3f86"],
        light: 0.56,
        cut: strips(0.9, 58),
        lead: 6,
      },
    )
    cut(
      [
        -460, -96, -340, -176, -230, -96, -120, -150, -20, -92, 110, -168, 226,
        -100, 330, -142, 460, -80, 460, 20, -460, 20,
      ],
      {
        colors: ["#2a6a86", "#3a5a92", "#2f7a86"],
        light: 0.6,
        cut: bricks(66, 38),
        lead: 6,
      },
    )
    for (const [x, y] of [
      [-340, -96],
      [-110, -84],
      [112, -98],
      [330, -76],
    ]) {
      cut([x - 11, y, x - 11, y - 26, x + 11, y - 26, x + 11, y], {
        colors: ["#ffc85a"],
        light: 1.1,
        lead: 4,
      })
    }
  },
}
